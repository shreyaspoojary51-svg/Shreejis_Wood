type IncomingLead = {
  id?: unknown;
  createdAt?: unknown;
  channel?: unknown;
  name?: unknown;
  phone?: unknown;
  localityOrPincode?: unknown;
  summary?: unknown;
  preferredSlot?: unknown;
  route?: unknown;
  userAgent?: unknown;
  website?: unknown;
  companyWebsite?: unknown;
};

type CleanLead = {
  requestId: string;
  submittedAt: string;
  channel: 'Budget Estimator' | 'Measurement Booking' | '2-Hour Callback' | 'Trade Desk';
  contact: {
    name: string;
    phone: string;
  };
  project: {
    localityOrPincode: string;
    summary: string;
    preferredSlot?: string;
  };
  page: {
    route: string;
    userAgent?: string;
  };
};

const CHANNELS = new Set<CleanLead['channel']>([
  'Budget Estimator',
  'Measurement Booking',
  '2-Hour Callback',
  'Trade Desk',
]);

const MAX_BODY_BYTES = 16_000;

function readString(value: unknown, maxLength: number): string {
  if (typeof value !== 'string') return '';
  return value
    .replace(/[<>\u0000-\u001F\u007F]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLength);
}

function normalizePhone(value: unknown): string {
  const raw = readString(value, 32);
  const cleaned = raw.replace(/[^+\d]/g, '');
  return cleaned.length >= 7 && cleaned.length <= 16 ? cleaned : '';
}

function isHoneypotLead(lead: IncomingLead): boolean {
  return Boolean(readString(lead.website, 120) || readString(lead.companyWebsite, 120));
}

function cleanLead(input: IncomingLead): CleanLead | null {
  const channel = readString(input.channel, 40) as CleanLead['channel'];
  const name = readString(input.name, 80);
  const phone = normalizePhone(input.phone);
  const localityOrPincode = readString(input.localityOrPincode, 100);
  const summary = readString(input.summary, 1200);
  const preferredSlot = readString(input.preferredSlot, 120);
  const route = readString(input.route, 80) || 'unknown';
  const requestId = readString(input.id, 40) || `SW-REQ-${Date.now()}`;
  const submittedAt = readString(input.createdAt, 80) || new Date().toISOString();
  const userAgent = readString(input.userAgent, 180);

  if (!CHANNELS.has(channel)) return null;
  if (name.length < 2 || !phone || localityOrPincode.length < 2 || summary.length < 8) {
    return null;
  }

  return {
    requestId,
    submittedAt,
    channel,
    contact: { name, phone },
    project: {
      localityOrPincode,
      summary,
      ...(preferredSlot ? { preferredSlot } : {}),
    },
    page: {
      route,
      ...(userAgent ? { userAgent } : {}),
    },
  };
}

function configuredDestinations(): string[] {
  return [process.env.CRM_WEBHOOK_URL, process.env.LEAD_EMAIL_WEBHOOK_URL].filter(
    (url): url is string => Boolean(url && /^https:\/\//i.test(url))
  );
}

// Public, non-secret launch status. VITE_* values are already shipped in the
// client bundle, so reporting whether they are set exposes nothing private.
function launchStatus() {
  const ga4 = process.env.VITE_GA4_MEASUREMENT_ID || '';
  const siteUrl = (process.env.VITE_SITE_URL || '').replace(/\/$/, '');
  let siteOrigin = '';
  try {
    siteOrigin = siteUrl ? new URL(siteUrl).origin : '';
  } catch {
    siteOrigin = '';
  }
  return {
    analyticsConfigured: /^G-[A-Z0-9]{4,}$/i.test(ga4),
    siteUrlConfigured: Boolean(siteOrigin),
    siteOrigin,
  };
}

async function postJson(url: string, payload: CleanLead): Promise<Response> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 7000);
  try {
    return await fetch(url, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'user-agent': 'shreejis-wood-lead-intake/1.1',
      },
      body: JSON.stringify({
        source: 'shreejis_wood_website',
        lead: payload,
      }),
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timeout);
  }
}

function sendJson(res: { status: (code: number) => { json: (body: unknown) => void } }, status: number, body: unknown) {
  res.status(status).json(body);
}

export default async function handler(req: any, res: any) {
  res.setHeader('Cache-Control', 'no-store');

  if (req.method === 'OPTIONS') {
    res.setHeader('Allow', 'GET, POST, OPTIONS');
    res.status(204).end();
    return;
  }

  // Health check for launch verification. Reports only whether delivery is
  // configured, never the webhook URLs themselves.
  if (req.method === 'GET') {
    const count = configuredDestinations().length;
    sendJson(res, 200, {
      ok: true,
      service: 'lead-intake',
      deliveryConfigured: count > 0,
      destinations: count,
      ...launchStatus(),
    });
    return;
  }

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'GET, POST, OPTIONS');
    sendJson(res, 405, { ok: false, error: 'method_not_allowed' });
    return;
  }

  let body: IncomingLead;
  try {
    if (typeof req.body === 'string') {
      if (req.body.length > MAX_BODY_BYTES) {
        sendJson(res, 413, { ok: false, error: 'payload_too_large' });
        return;
      }
      body = JSON.parse(req.body || '{}');
    } else {
      body = req.body || {};
    }
  } catch {
    sendJson(res, 400, { ok: false, error: 'invalid_json' });
    return;
  }

  if (!body || typeof body !== 'object') {
    sendJson(res, 400, { ok: false, error: 'invalid_lead' });
    return;
  }

  if (isHoneypotLead(body)) {
    sendJson(res, 202, { ok: true, accepted: false, reason: 'spam_filtered' });
    return;
  }

  const lead = cleanLead(body);
  if (!lead) {
    sendJson(res, 400, { ok: false, error: 'invalid_lead' });
    return;
  }

  const destinations = configuredDestinations();

  if (destinations.length === 0) {
    sendJson(res, 503, {
      ok: false,
      error: 'lead_destination_not_configured',
      message: 'Set CRM_WEBHOOK_URL or LEAD_EMAIL_WEBHOOK_URL in the hosting environment.',
      requestId: lead.requestId,
    });
    return;
  }

  const settled = await Promise.allSettled(destinations.map((url) => postJson(url, lead)));
  const delivered = settled.filter(
    (result) => result.status === 'fulfilled' && result.value.ok
  ).length;

  if (delivered === 0) {
    sendJson(res, 502, {
      ok: false,
      error: 'lead_delivery_failed',
      requestId: lead.requestId,
    });
    return;
  }

  sendJson(res, 202, {
    ok: true,
    requestId: lead.requestId,
    delivered,
    destinations: destinations.length,
  });
}

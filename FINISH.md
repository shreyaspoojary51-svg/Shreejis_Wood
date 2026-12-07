# Shreeji's Wood — Production Finish Checklist

The premium upgrade is live on `main`. The demo now includes a first-party lead intake endpoint, browser retry outbox, consent-aware analytics queue, optional GA4 loading after consent, SEO/schema, PWA shell, offline handling and update notices.

---

## 1. Configure lead delivery before paid traffic

The website now posts every submitted enquiry to `/api/lead`. The serverless endpoint validates the lead and forwards it to one or both secure server-side destinations:

```bash
CRM_WEBHOOK_URL="https://your-crm-webhook.example/lead"
LEAD_EMAIL_WEBHOOK_URL="https://your-email-automation-webhook.example/lead"
```

Set at least one of these in Vercel project environment variables before running ads. If neither is configured, the endpoint returns a retryable error and the browser stores the enquiry in a capped local outbox, shows a visible “saved locally” notice, and retries on reconnect, tab focus and every 60 seconds while the page is open.

Important: no private webhook URL is exposed through `VITE_*` variables.

---

## 2. Configure analytics destination

Privacy-safe conversion events already fire with no names, phone numbers, notes or order codes. To send them to GA4 after consent, set:

```bash
VITE_GA4_MEASUREMENT_ID="G-XXXXXXXXXX"
```

The GA4 script is injected only after the visitor chooses “Allow analytics.” Consent Mode defaults to denied for ads and analytics until that choice is made.

---

## 3. Switch on lazy 3D loading (the main remaining performance win)

The Three.js atelier still loads with the homepage because `HomePage.tsx` imports `WoodJoineryAtelier3D` directly. `ViewportAtelier3D.tsx` already exists on `main` and loads the scene only when the user scrolls near it, then releases the WebGL context when the section leaves the viewport or the tab is hidden.

Open `src/components/HomePage.tsx`:

```ts
// Near the top, replace this import:
import { WoodJoineryAtelier3D } from './WoodJoineryAtelier3D';
// with:
import { ViewportAtelier3D } from './ViewportAtelier3D';
```

Then find the single JSX tag in the “ACT IV” block and rename `<WoodJoineryAtelier3D ... />` to `<ViewportAtelier3D ... />`. The props are identical (`onQuoteSelection`), so nothing else changes.

Then run:

```bash
bun run check
```

Why this was not done remotely: `HomePage.tsx` is about 31 KB and the remote editing tools truncate reads at 30 KB, so a full-file rewrite could not be guaranteed byte-perfect.

---

## 4. Generate responsive image variants

The six source JPEGs in `src/assets/images/` are 838–907 KB each. `ResilientImage.tsx` already supports `<picture>`, `srcSet`, AVIF/WebP and explicit dimensions; it needs real derivative files.

```bash
# Example with sharp-cli (install first: bun add -d sharp-cli)
for w in 480 768 1200 1600; do
  for f in src/assets/images/*.jpg; do
    sharp -i "$f" -o "src/assets/images/$(basename "${f%.jpg}")-${w}.avif" resize $w
    sharp -i "$f" -o "src/assets/images/$(basename "${f%.jpg}")-${w}.webp" resize $w
  done
done
```

Then pass the generated sources and intrinsic width/height at each `ResilientImage` call site.

---

## 5. Remove unused scaffold dependencies

`@google/genai`, `express`, `dotenv` and `@types/express` are leftovers from the AI Studio scaffold; the app is a Vite frontend plus Vercel serverless function.

```bash
bun remove @google/genai express dotenv @types/express
```

Use `bun remove`, not a manual `package.json` edit, so `bun.lock` regenerates. CI runs `bun install --frozen-lockfile` and fails on a mismatched lockfile.

---

## 6. PWA + social assets

- Export `public/icon-192.png` and `public/icon-512.png`, plus a maskable variant, from `public/favicon.svg` and reference them in the web manifest.
- Create a dedicated 1200×630 share image and point the Open Graph/Twitter image meta at it in `RouteMetadata`.

---

## 7. Production domain

Set `VITE_SITE_URL` to the final custom domain before the production build. `robots.txt`, `sitemap.xml` and canonical URLs are generated from it at build time. It currently defaults to the Vercel preview domain.

---

## 8. Client sign-off on public claims

Use `docs/CLAIMS-SIGNOFF.md` before launch. Confirm or rewrite:

- Establishment year (2000)
- Rating and review count (4.0, about 145)
- 5-year structural warranty wording
- Business hours
- Full public address
- Portfolio projects and order/tracker records
- Turnaround timelines and free-measurement conditions

---

## 9. Final pre-launch testing

- Real-device pass on iOS Safari and Android Chrome: hero, 3D atelier, estimator, drawers, footer.
- Production Lighthouse run: performance and accessibility.
- Keyboard-only and screen-reader pass on estimator and booking drawer.

---

## Housekeeping

- Close PR #2 manually. It is the abandoned rewrite and must not be merged.
- Delete stale branches once confirmed merged: `upgrade/*`, `finalize/*`.

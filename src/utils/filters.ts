import {
  DEMO_ORDERS,
  DemoOrderRecord,
  PortfolioProject,
  RoomCategory,
  WoodSpeciesId,
} from '../data/catalog';
import { ConversionEventName, trackConversionEvent } from './analytics';

export interface PortfolioFilterCriteria {
  room: RoomCategory;
  wood: WoodSpeciesId | 'all';
  query: string;
}

export function filterPortfolioProjects(
  projects: PortfolioProject[],
  criteria: PortfolioFilterCriteria
): PortfolioProject[] {
  const q = criteria.query.trim().toLowerCase();
  return projects.filter((project) => {
    if (criteria.room !== 'All' && project.room !== criteria.room) return false;
    if (criteria.wood !== 'all' && project.wood !== criteria.wood) return false;
    if (q.length > 0) {
      const haystack = `${project.title} ${project.location} ${project.room} ${project.woodLabel} ${project.materialDisclosure}`.toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });
}

export function lookupOrderByCode(rawCode: string): DemoOrderRecord | null {
  const normalized = rawCode.trim().toUpperCase().replace(/\s+/g, '');
  if (!normalized) return null;
  return (
    DEMO_ORDERS.find(
      (order) =>
        order.orderCode.toUpperCase() === normalized ||
        order.orderCode.toUpperCase().endsWith(normalized)
    ) ?? null
  );
}

export interface SubmittedEnquiry {
  id: string;
  createdAt: string;
  channel: 'Budget Estimator' | 'Measurement Booking' | '2-Hour Callback' | 'Trade Desk';
  name: string;
  phone: string;
  localityOrPincode: string;
  summary: string;
  preferredSlot?: string;
}

const STORAGE_KEY = 'shreejis_wood_enquiries_v1';
const EVENT_BY_CHANNEL: Record<SubmittedEnquiry['channel'], ConversionEventName> = {
  'Budget Estimator': 'estimate_saved',
  'Measurement Booking': 'measurement_requested',
  '2-Hour Callback': 'callback_requested',
  'Trade Desk': 'trade_enquiry_saved',
};

function generalizeLocality(value: string): string {
  return value
    .replace(/\b\d{6}\b/g, '')
    .replace(/[()+]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 80) || 'Service area';
}

export function loadSavedEnquiries(): SubmittedEnquiry[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveEnquiryRecord(
  record: Omit<SubmittedEnquiry, 'id' | 'createdAt'>
): SubmittedEnquiry {
  const next: SubmittedEnquiry = {
    ...record,
    id: `SW-REQ-${Math.floor(1000 + Math.random() * 9000)}`,
    createdAt: new Date().toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
    }),
  };

  if (typeof window !== 'undefined') {
    const existing = loadSavedEnquiries();
    const updated = [next, ...existing].slice(0, 20);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // The success screen still works in restricted browsers.
    }

    trackConversionEvent(EVENT_BY_CHANNEL[next.channel], {
      placement: 'enquiry-form-submit',
      projectType: next.channel,
      locality: generalizeLocality(next.localityOrPincode),
    });
  }

  return next;
}

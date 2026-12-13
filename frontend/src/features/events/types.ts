export const EVENT_CATEGORIES = [
  'CONCERT',
  'CONFERENCE',
  'SPORTS',
  'THEATER',
  'WORKSHOP',
  'OTHER',
] as const;

export type EventCategory = (typeof EVENT_CATEGORIES)[number];

export interface EventItem {
  id: string;
  eventCode: string;
  name: string;
  venue: string;
  category: EventCategory;
  startTime: string;
  ticketPrice: number | string;
  seatsAvailable: number;
  createdAt: string;
  updatedAt: string;
}

export interface EventFilterState {
  name: string;
  venue: string;
  category: EventCategory | '';
  startFrom: string;
  startTo: string;
  minPrice: string;
  maxPrice: string;
}

export const INITIAL_EVENT_FILTERS: EventFilterState = {
  name: '',
  venue: '',
  category: '',
  startFrom: '',
  startTo: '',
  minPrice: '',
  maxPrice: '',
};

export interface SearchEventsQuery {
  name?: string;
  venue?: string;
  category?: EventCategory;
  startFrom?: string;
  startTo?: string;
  minPrice?: number;
  maxPrice?: number;
}

export interface CreateEventRequest {
  eventCode: string;
  name: string;
  venue: string;
  category: EventCategory;
  startTime: string;
  ticketPrice: number;
  seatsAvailable: number;
}

export type UpdateEventRequest = Partial<CreateEventRequest>;

export interface AddSeatsRequest {
  id: string;
  seats: number;
}

export function toNumericPrice(value: number | string): number {
  const num = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(num) ? num : 0;
}

export function formatCurrency(value: number | string): string {
  return `$${toNumericPrice(value).toFixed(2)}`;
}

export function buildSearchQuery(filters: EventFilterState): SearchEventsQuery {
  const query: SearchEventsQuery = {};

  if (filters.name.trim()) query.name = filters.name.trim();
  if (filters.venue.trim()) query.venue = filters.venue.trim();
  if (filters.category) query.category = filters.category;
  if (filters.startFrom) {
    query.startFrom = new Date(`${filters.startFrom}T00:00:00.000Z`).toISOString();
  }
  if (filters.startTo) {
    query.startTo = new Date(`${filters.startTo}T23:59:59.999Z`).toISOString();
  }
  if (filters.minPrice !== '' && !Number.isNaN(Number(filters.minPrice))) {
    query.minPrice = Number(filters.minPrice);
  }
  if (filters.maxPrice !== '' && !Number.isNaN(Number(filters.maxPrice))) {
    query.maxPrice = Number(filters.maxPrice);
  }

  return query;
}

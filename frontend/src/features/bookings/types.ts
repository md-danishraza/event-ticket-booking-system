import type { EventCategory } from '@/features/events/types';

export type BookingStatus = 'CONFIRMED' | 'CANCELLED';

export interface BookingEventSummary {
  id: string;
  eventCode: string;
  name: string;
  venue: string;
  category: EventCategory;
  startTime: string;
  ticketPrice: number;
}

export interface BookingItem {
  id: string;
  userId: string;
  eventId: string;
  tickets: number;
  totalPrice: number;
  bookedAt: string;
  status: BookingStatus;
  event?: BookingEventSummary;
}

export interface BookTicketsRequest {
  eventId: string;
  tickets: number;
}

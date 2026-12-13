export type BookingStatusValue = 'CONFIRMED' | 'CANCELLED';

export interface CancellationPolicyInput {
  bookingUserId: string;
  requesterUserId: string;
  status: BookingStatusValue;
  eventStartTime: Date;
  now?: Date;
}

export class BookingOwnershipError extends Error {
  constructor() {
    super('Only the booking owner can cancel this booking');
    this.name = 'BookingOwnershipError';
  }
}

export class BookingAlreadyCancelledError extends Error {
  constructor() {
    super('Booking is already cancelled');
    this.name = 'BookingAlreadyCancelledError';
  }
}

export class CancellationWindowClosedError extends Error {
  constructor() {
    super('Cannot cancel booking after the event has started');
    this.name = 'CancellationWindowClosedError';
  }
}

export function assertCanCancelBooking(_input: CancellationPolicyInput): void {}

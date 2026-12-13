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

export function isBookingOwner(
  bookingUserId: string,
  requesterUserId: string,
): boolean {
  return bookingUserId === requesterUserId;
}

export function isAlreadyCancelled(status: BookingStatusValue): boolean {
  return status === 'CANCELLED';
}

export function hasEventStarted(
  eventStartTime: Date,
  now: Date = new Date(),
): boolean {
  return now.getTime() >= eventStartTime.getTime();
}

export function assertCanCancelBooking(input: CancellationPolicyInput): void {
  if (!isBookingOwner(input.bookingUserId, input.requesterUserId)) {
    throw new BookingOwnershipError();
  }

  if (isAlreadyCancelled(input.status)) {
    throw new BookingAlreadyCancelledError();
  }

  if (hasEventStarted(input.eventStartTime, input.now)) {
    throw new CancellationWindowClosedError();
  }
}

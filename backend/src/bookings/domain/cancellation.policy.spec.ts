import {
  assertCanCancelBooking,
  BookingAlreadyCancelledError,
  BookingOwnershipError,
  CancellationWindowClosedError,
} from './cancellation.policy.js';

describe('assertCanCancelBooking (domain)', () => {
  const now = new Date('2026-12-15T10:00:00.000Z');
  const futureStart = new Date('2026-12-20T18:00:00.000Z');

  it('allows owner to cancel CONFIRMED booking before event startTime', () => {
    expect(() =>
      assertCanCancelBooking({
        bookingUserId: 'user-1',
        requesterUserId: 'user-1',
        status: 'CONFIRMED',
        eventStartTime: futureStart,
        now,
      }),
    ).not.toThrow();
  });

  it('rejects cancellation by a non-owner', () => {
    expect(() =>
      assertCanCancelBooking({
        bookingUserId: 'user-1',
        requesterUserId: 'user-2',
        status: 'CONFIRMED',
        eventStartTime: futureStart,
        now,
      }),
    ).toThrow(BookingOwnershipError);
  });

  it('rejects cancellation when booking is already CANCELLED', () => {
    expect(() =>
      assertCanCancelBooking({
        bookingUserId: 'user-1',
        requesterUserId: 'user-1',
        status: 'CANCELLED',
        eventStartTime: futureStart,
        now,
      }),
    ).toThrow(BookingAlreadyCancelledError);
  });

  it('rejects cancellation when now >= event.startTime', () => {
    expect(() =>
      assertCanCancelBooking({
        bookingUserId: 'user-1',
        requesterUserId: 'user-1',
        status: 'CONFIRMED',
        eventStartTime: now,
        now,
      }),
    ).toThrow(CancellationWindowClosedError);

    expect(() =>
      assertCanCancelBooking({
        bookingUserId: 'user-1',
        requesterUserId: 'user-1',
        status: 'CONFIRMED',
        eventStartTime: new Date('2026-12-10T10:00:00.000Z'),
        now,
      }),
    ).toThrow(CancellationWindowClosedError);
  });
});

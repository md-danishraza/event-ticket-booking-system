export class InvalidBookingPriceError extends Error {
  constructor(message = 'Ticket price must be a non-negative finite number') {
    super(message);
    this.name = 'InvalidBookingPriceError';
  }
}

export function roundToCents(amount: number): number {
  return (
    Math.round((amount + Number.EPSILON * (Math.abs(amount) + 1)) * 100) / 100
  );
}

export function calculateBookingTotal(
  ticketPrice: number,
  tickets: number,
): number {
  if (!Number.isFinite(ticketPrice) || ticketPrice < 0) {
    throw new InvalidBookingPriceError();
  }

  if (!Number.isInteger(tickets) || tickets < 1) {
    throw new InvalidBookingPriceError(
      'Ticket count must be an integer greater than or equal to 1',
    );
  }

  return roundToCents(ticketPrice * tickets);
}

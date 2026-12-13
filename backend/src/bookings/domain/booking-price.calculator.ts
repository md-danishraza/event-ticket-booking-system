export class InvalidBookingPriceError extends Error {
  constructor(message = 'Ticket price must be a non-negative finite number') {
    super(message);
    this.name = 'InvalidBookingPriceError';
  }
}

export function calculateBookingTotal(
  _ticketPrice: number,
  _tickets: number,
): number {
  return -1;
}

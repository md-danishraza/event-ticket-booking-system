export class InvalidSeatCountError extends Error {
  constructor(message = 'Seats to add must be an integer greater than or equal to 1') {
    super(message);
    this.name = 'InvalidSeatCountError';
  }
}

export function assertValidSeatIncrement(seatsToAdd: number): void {
  if (!Number.isInteger(seatsToAdd) || seatsToAdd < 1) {
    throw new InvalidSeatCountError();
  }
}
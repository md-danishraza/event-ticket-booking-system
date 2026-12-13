export class InvalidTicketCountError extends Error {
  constructor(
    message = 'Ticket count must be an integer greater than or equal to 1',
  ) {
    super(message);
    this.name = 'InvalidTicketCountError';
  }
}

export class InsufficientSeatsError extends Error {
  constructor(requested: number, available: number) {
    super(
      `Requested ${requested} ticket(s), but only ${available} seat(s) available`,
    );
    this.name = 'InsufficientSeatsError';
  }
}

export function assertValidTicketCount(
  tickets: number,
  seatsAvailable: number,
): void {
  if (!Number.isInteger(tickets) || tickets < 1) {
    throw new InvalidTicketCountError();
  }

  if (tickets > seatsAvailable) {
    throw new InsufficientSeatsError(tickets, seatsAvailable);
  }
}

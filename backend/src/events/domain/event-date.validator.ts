export class InvalidEventDateError extends Error {
  constructor() {
    super('Event start time must be a valid date');
    this.name = 'InvalidEventDateError';
  }
}

export class PastEventDateError extends Error {
  constructor() {
    super('Event start time must not be in the past');
    this.name = 'PastEventDateError';
  }
}

export function assertFutureEventDate(
  startTime: Date,
  now: Date = new Date(),
): void {
  if (!(startTime instanceof Date) || Number.isNaN(startTime.getTime())) {
    throw new InvalidEventDateError();
  }

  if (startTime.getTime() <= now.getTime()) {
    throw new PastEventDateError();
  }
}

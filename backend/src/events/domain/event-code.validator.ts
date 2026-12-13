export type EventCodeExistsFn = (eventCode: string) => Promise<boolean> | boolean;

export class DuplicateEventCodeError extends Error {
  constructor(eventCode: string) {
    super(`Event code "${eventCode}" already exists`);
    this.name = 'DuplicateEventCodeError';
  }
}

export class InvalidEventCodeError extends Error {
  constructor() {
    super('Event code must be a non-empty string');
    this.name = 'InvalidEventCodeError';
  }
}

export async function assertUniqueEventCode(
  eventCode: string,
  codeExists: EventCodeExistsFn,
): Promise<void> {
  const normalized = eventCode.trim();
  if (!normalized) {
    throw new InvalidEventCodeError();
  }

  const alreadyTaken = await codeExists(normalized);
  if (alreadyTaken) {
    throw new DuplicateEventCodeError(normalized);
  }
}
import { assertFutureEventDate } from './event-date.validator.js';

describe('assertFutureEventDate (domain)', () => {
  const now = new Date('2026-12-15T10:00:00.000Z');

  it('accepts a startTime in the future', () => {
    const future = new Date('2026-12-20T18:00:00.000Z');

    expect(() => assertFutureEventDate(future, now)).not.toThrow();
  });

  it('rejects a startTime in the past', () => {
    const past = new Date('2026-12-10T18:00:00.000Z');

    expect(() => assertFutureEventDate(past, now)).toThrow(/past/i);
  });

  it('rejects a startTime equal to current time', () => {
    const sameTime = new Date('2026-12-15T10:00:00.000Z');

    expect(() => assertFutureEventDate(sameTime, now)).toThrow(/past/i);
  });

  it('rejects an invalid Date', () => {
    const invalid = new Date('not-a-date');

    expect(() => assertFutureEventDate(invalid, now)).toThrow(/valid date/i);
  });
});

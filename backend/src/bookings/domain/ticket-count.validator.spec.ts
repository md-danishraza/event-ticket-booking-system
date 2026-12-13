import {
  assertValidTicketCount,
  InsufficientSeatsError,
  InvalidTicketCountError,
} from './ticket-count.validator.js';

describe('assertValidTicketCount (domain)', () => {
  it('accepts integer tickets >= 1 within seatsAvailable', () => {
    expect(() => assertValidTicketCount(1, 10)).not.toThrow();
    expect(() => assertValidTicketCount(5, 5)).not.toThrow();
  });

  it('rejects 0, negative, or non-integer ticket counts', () => {
    expect(() => assertValidTicketCount(0, 10)).toThrow(
      InvalidTicketCountError,
    );
    expect(() => assertValidTicketCount(-2, 10)).toThrow(
      InvalidTicketCountError,
    );
    expect(() => assertValidTicketCount(1.5, 10)).toThrow(
      InvalidTicketCountError,
    );
    expect(() => assertValidTicketCount(Number.NaN, 10)).toThrow(
      InvalidTicketCountError,
    );
  });

  it('rejects when tickets exceed seatsAvailable', () => {
    expect(() => assertValidTicketCount(6, 5)).toThrow(InsufficientSeatsError);
    expect(() => assertValidTicketCount(1, 0)).toThrow(InsufficientSeatsError);
  });
});

import { assertValidSeatIncrement } from './seat.validator.js';

describe('assertValidSeatIncrement (domain)', () => {
  it('accepts an integer greater than or equal to 1', () => {
    expect(() => assertValidSeatIncrement(1)).not.toThrow();
    expect(() => assertValidSeatIncrement(50)).not.toThrow();
  });

  it('rejects zero, negative, or non-integer seat counts', () => {
    expect(() => assertValidSeatIncrement(0)).toThrow(/integer/i);
    expect(() => assertValidSeatIncrement(-5)).toThrow(/integer/i);
    expect(() => assertValidSeatIncrement(2.5)).toThrow(/integer/i);
    expect(() => assertValidSeatIncrement(NaN)).toThrow(/integer/i);
  });
});
import {
  calculateBookingTotal,
  InvalidBookingPriceError,
} from './booking-price.calculator.js';

describe('calculateBookingTotal (domain)', () => {
  it('computes ticketPrice * tickets for whole numbers', () => {
    expect(calculateBookingTotal(50, 3)).toBe(150);
    expect(calculateBookingTotal(0, 4)).toBe(0);
  });

  it('rounds currency cleanly without binary floating-point drift', () => {
    expect(calculateBookingTotal(19.99, 3)).toBe(59.97);
    expect(calculateBookingTotal(0.1, 3)).toBe(0.3);
    expect(calculateBookingTotal(12.345, 2)).toBe(24.69);
    expect(calculateBookingTotal(10.005, 1)).toBe(10.01);
  });

  it('rejects negative or non-finite ticketPrice and invalid ticket counts', () => {
    expect(() => calculateBookingTotal(-1, 2)).toThrow(
      InvalidBookingPriceError,
    );
    expect(() => calculateBookingTotal(Number.NaN, 2)).toThrow(
      InvalidBookingPriceError,
    );
    expect(() => calculateBookingTotal(25, 0)).toThrow(
      InvalidBookingPriceError,
    );
    expect(() => calculateBookingTotal(25, 1.5)).toThrow(
      InvalidBookingPriceError,
    );
  });
});

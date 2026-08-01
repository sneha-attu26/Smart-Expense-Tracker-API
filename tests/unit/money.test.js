const { toCents, toDollars } = require('../../src/utils/money');

describe('money utils', () => {
  describe('toCents', () => {
    it('converts a whole dollar amount', () => {
      expect(toCents(5)).toBe(500);
    });

    it('converts an amount with cents', () => {
      expect(toCents(4.5)).toBe(450);
    });

    it('handles classic floating point drift correctly', () => {
      // 19.99 * 100 in raw JS float math can drift to 1998.9999999999998
      expect(toCents(19.99)).toBe(1999);
    });

    it('accepts numeric strings', () => {
      expect(toCents('19.99')).toBe(1999);
    });

    it('throws on non-numeric input', () => {
      expect(() => toCents('abc')).toThrow('Invalid amount: not a number');
    });
  });

  describe('toDollars', () => {
    it('converts cents back to a dollar number', () => {
      expect(toDollars(1999)).toBe(19.99);
    });

    it('handles zero', () => {
      expect(toDollars(0)).toBe(0);
    });
  });

  describe('round-trip conversion', () => {
    it('preserves value through toCents -> toDollars', () => {
      const amounts = [5, 4.5, 19.99, 100.01, 0.99];
      amounts.forEach((amount) => {
        expect(toDollars(toCents(amount))).toBe(amount);
      });
    });
  });
});
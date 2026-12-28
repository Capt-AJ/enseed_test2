import { describe, expect, it } from 'vitest';
import { allocate, formatAmount, money, percentUsed, sum, toDbAmount } from './money';

describe('money', () => {
  it('adds decimals exactly', () => expect(sum([money('0.1'), money('0.2')]).toString()).toBe('0.3'));
  it('returns zero for empty sum', () => expect(sum([]).toString()).toBe('0'));
  it('keeps a 0.01 bank difference visible', () =>
    expect(formatAmount(money('55000').minus(money('54999.99')))).toBe('0.01'));
  it('keeps negatives', () => expect(formatAmount(money('-1000'))).toBe('-1,000.00'));
  it('never shows negative zero', () => {
    expect(formatAmount(money('-0.001'))).toBe('0.00');
    expect(formatAmount(money('-0'))).toBe('0.00');
  });
  it('uses ROUND_HALF_UP for ties', () => {
    expect(formatAmount(money('0.005'))).toBe('0.01');
    expect(formatAmount(money('-0.005'))).toBe('-0.01');
  });
  it('reports a zero limit as unavailable', () => expect(percentUsed(money('5'), money('0'))).toBeNull());
  it('serializes numeric(19,4) without scientific notation and rejects overflow', () => {
    expect(toDbAmount(money('0.0000001'))).toBe('0.0000');
    expect(toDbAmount(money('999999999999999.9999'))).toBe('999999999999999.9999');
    expect(() => toDbAmount(money('1000000000000000'))).toThrow();
  });
  it('allocates splits so parts always equal the whole', () => {
    const parts = allocate(money('100'), [money('1'), money('1'), money('1')]);
    expect(parts.map((p) => p.toFixed(2))).toEqual(['33.33', '33.33', '33.34']);
    expect(sum(parts).toFixed(2)).toBe('100.00');
  });
  it('rejects junk inputs', () => {
    expect(() => money('1,000')).toThrow();
    expect(() => money('1e2')).toThrow();
    expect(() => money('')).toThrow();
    expect(() => money(' 10')).toThrow();
    expect(() => money(10 as unknown as string)).toThrow();
  });
});

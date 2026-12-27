import { describe, expect, it } from 'vitest';
import { formatAmount, money, percentUsed, sum } from './money';

describe('money', () => {
  it('adds decimals exactly', () => expect(sum([money('0.1'), money('0.2')]).toString()).toBe('0.3'));
  it('keeps a 0.01 bank difference visible', () =>
    expect(formatAmount(money('55000').minus(money('54999.99')))).toBe('0.01'));
  it('keeps negatives', () => expect(formatAmount(money('-1000'))).toBe('-1,000.00'));
  it('never shows negative zero', () => expect(formatAmount(money('-0.001'))).toBe('0.00'));
  it('reports a zero limit as unavailable', () => expect(percentUsed(money('5'), money('0'))).toBeNull());
  it('rejects junk', () => expect(() => money('1,000')).toThrow());
});

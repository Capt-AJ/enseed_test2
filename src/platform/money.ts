import Decimal from 'decimal.js';

const Exact = Decimal.clone({ precision: 40, rounding: Decimal.ROUND_HALF_UP });
export type Money = Decimal;

/** Amounts enter as strings. A JS number has already lost precision, so it is not accepted. */
export function money(value: string): Money {
  if (typeof value !== 'string' || !/^-?\d+(\.\d+)?$/.test(value)) throw new Error(`Not a decimal amount: ${value}`);
  return new Exact(value);
}

export const sum = (values: readonly Money[]): Money => values.reduce((a, b) => a.plus(b), money('0'));

/** null means "Percentage unavailable" (zero limit). */
export const percentUsed = (used: Money, limit: Money): Money | null =>
  limit.isZero() ? null : used.div(limit).times(100);

/** Display only: two decimals with thousands separators. Store and calculate at full precision. */
export function formatAmount(value: Money): string {
  const rounded = value.toDecimalPlaces(2);
  const [whole = '0', cents = '00'] = (rounded.isZero() ? money('0') : rounded).toFixed(2).split('.');
  return `${whole.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}.${cents}`;
}

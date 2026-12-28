import Decimal from 'decimal.js';

const Exact = Decimal.clone({ precision: 40, rounding: Decimal.ROUND_HALF_UP });
const MAX_DB_ABS = new Exact('999999999999999.9999');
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

/** Serialize for PostgreSQL numeric(19,4) without scientific notation or overflow. */
export function toDbAmount(value: Money): string {
  const scaled = value.toDecimalPlaces(4);
  if (scaled.abs().greaterThan(MAX_DB_ABS)) throw new Error(`Amount exceeds numeric(19,4): ${scaled.toFixed(4)}`);
  return (scaled.isZero() ? money('0') : scaled).toFixed(4);
}

/**
 * Split a total across positive weights at `scale` decimal places so parts always equal the whole
 * (Non-negotiable #11). Assigns any rounding remainder to the final part.
 */
export function allocate(total: Money, weights: readonly Money[], scale = 2): Money[] {
  if (!Number.isInteger(scale) || scale < 0 || scale > 4) throw new Error(`Invalid scale: ${scale}`);
  if (weights.length === 0) throw new Error('At least one weight is required');
  if (weights.some((w) => w.isNegative())) throw new Error('Weights must be non-negative');
  const weightSum = sum(weights);
  if (weightSum.isZero()) throw new Error('Weights must sum to more than zero');
  const target = total.toDecimalPlaces(scale);
  const parts = weights.slice(0, -1).map((w) => target.times(w).div(weightSum).toDecimalPlaces(scale));
  return [...parts, target.minus(sum(parts))];
}

/** Display only: two decimals with thousands separators. Store and calculate at full precision. */
export function formatAmount(value: Money): string {
  const rounded = value.toDecimalPlaces(2);
  const [whole = '0', cents = '00'] = (rounded.isZero() ? money('0') : rounded).toFixed(2).split('.');
  return `${whole.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}.${cents}`;
}

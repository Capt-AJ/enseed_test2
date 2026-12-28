/** Business dates are calendar days in the company's timezone, not instants. */
export type BusinessDate = string & { readonly __brand: 'BusinessDate' };
export interface Clock {
  now(): Date;
  today(): BusinessDate;
}

const DAY = 86_400_000;
const DUBAI_FORMATTER = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Dubai',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});
const toUtc = (date: string) => Date.parse(`${date}T00:00:00Z`);

export function businessDate(value: string): BusinessDate {
  const time = /^\d{4}-\d{2}-\d{2}$/.test(value) ? toUtc(value) : Number.NaN;
  if (Number.isNaN(time) || new Date(time).toISOString().slice(0, 10) !== value) throw new Error(`Bad date: ${value}`);
  return value as BusinessDate;
}

export function dubaiDate(instant: Date): BusinessDate {
  if (!(instant instanceof Date) || Number.isNaN(instant.getTime())) throw new Error('Invalid instant');
  const parts = DUBAI_FORMATTER.formatToParts(instant);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? '';
  return businessDate(`${get('year')}-${get('month')}-${get('day')}`);
}

export function addDays(date: BusinessDate, days: number): BusinessDate {
  if (!Number.isInteger(days)) throw new Error(`days must be an integer: ${days}`);
  return businessDate(new Date(toUtc(date) + days * DAY).toISOString().slice(0, 10));
}

export const daysOverdue = (due: BusinessDate, today: BusinessDate): number =>
  Math.max(0, Math.round((toUtc(today) - toUtc(due)) / DAY));

export const systemClock: Clock = { now: () => new Date(), today: () => dubaiDate(new Date()) };

/** For tests and practice data, which is dated 2027. */
export function fixedClock(date: string): Clock {
  const valid = businessDate(date);
  return {
    now: () => new Date(`${valid}T08:00:00Z`),
    today: () => valid,
  };
}

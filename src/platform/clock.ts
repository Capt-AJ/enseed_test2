/** Business dates are calendar days in the company's timezone, not instants. */
export type BusinessDate = string & { readonly __brand: 'BusinessDate' };
export interface Clock {
  now(): Date;
  today(): BusinessDate;
}

const DAY = 86_400_000;
const toUtc = (date: string) => Date.parse(`${date}T00:00:00Z`);

export function businessDate(value: string): BusinessDate {
  const time = /^\d{4}-\d{2}-\d{2}$/.test(value) ? toUtc(value) : Number.NaN;
  if (Number.isNaN(time) || new Date(time).toISOString().slice(0, 10) !== value) throw new Error(`Bad date: ${value}`);
  return value as BusinessDate;
}

export const dubaiDate = (instant: Date): BusinessDate =>
  businessDate(new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Dubai' }).format(instant));

export const addDays = (date: BusinessDate, days: number): BusinessDate =>
  businessDate(new Date(toUtc(date) + days * DAY).toISOString().slice(0, 10));

export const daysOverdue = (due: BusinessDate, today: BusinessDate): number =>
  Math.max(0, Math.round((toUtc(today) - toUtc(due)) / DAY));

export const systemClock: Clock = { now: () => new Date(), today: () => dubaiDate(new Date()) };

/** For tests and practice data, which is dated 2027. */
export const fixedClock = (date: string): Clock => ({
  now: () => new Date(`${date}T08:00:00Z`),
  today: () => businessDate(date),
});

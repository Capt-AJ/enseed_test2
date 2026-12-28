import { describe, expect, it } from 'vitest';
import { addDays, businessDate, daysOverdue, dubaiDate, fixedClock } from './clock';

describe('clock', () => {
  it('applies 14 day terms as in the spec', () => {
    expect(['2027-01-26', '2027-02-26', '2027-03-26'].map((d) => addDays(businessDate(d), 14))).toEqual([
      '2027-02-09',
      '2027-03-12',
      '2027-04-09',
    ]);
  });
  it('handles negative offsets and year rollover', () => {
    expect(addDays(businessDate('2027-01-01'), -1)).toBe('2026-12-31');
    expect(addDays(businessDate('2027-12-31'), 1)).toBe('2028-01-01');
  });
  it('is one day overdue on 10 February and zero on or before due date', () => {
    expect(daysOverdue(businessDate('2027-02-09'), businessDate('2027-02-10'))).toBe(1);
    expect(daysOverdue(businessDate('2027-02-09'), businessDate('2027-02-09'))).toBe(0);
    expect(daysOverdue(businessDate('2027-02-09'), businessDate('2027-02-08'))).toBe(0);
  });
  it('rolls over at the exact Dubai UTC+04:00 midnight boundary', () => {
    expect(dubaiDate(new Date('2027-01-31T19:59:59Z'))).toBe('2027-01-31');
    expect(dubaiDate(new Date('2027-01-31T20:00:00Z'))).toBe('2027-02-01');
  });
  it('validates leap years, non-integer offsets, and fixedClock input eagerly', () => {
    expect(businessDate('2028-02-29')).toBe('2028-02-29');
    expect(() => businessDate('2027-02-29')).toThrow();
    expect(() => businessDate('2027-02-30')).toThrow();
    expect(() => addDays(businessDate('2027-01-01'), 1.5)).toThrow();
    expect(() => fixedClock('bad')).toThrow();
    expect(() => dubaiDate(new Date('invalid'))).toThrow();
  });
});

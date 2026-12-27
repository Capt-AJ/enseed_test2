import { describe, expect, it } from 'vitest';
import { addDays, businessDate, daysOverdue, dubaiDate } from './clock';

describe('clock', () => {
  it('applies 14 day terms as in the spec', () => {
    expect(['2027-01-26', '2027-02-26', '2027-03-26'].map((d) => addDays(businessDate(d), 14))).toEqual([
      '2027-02-09',
      '2027-03-12',
      '2027-04-09',
    ]);
  });
  it('is one day overdue on 10 February', () =>
    expect(daysOverdue(businessDate('2027-02-09'), businessDate('2027-02-10'))).toBe(1));
  it('uses the Dubai calendar day', () => expect(dubaiDate(new Date('2027-01-31T21:00:00Z'))).toBe('2027-02-01'));
  it('rejects impossible dates', () => expect(() => businessDate('2027-02-30')).toThrow());
});

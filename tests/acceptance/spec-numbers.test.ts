// The oracle: the spec's numbers recomputed from the practice files. Feature tests must agree with these.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { addDays, businessDate } from '../../src/platform/clock';
import { type Money, money, sum } from '../../src/platform/money';

const read = (file: string) => readFileSync(`fixtures/practice/${file}`, 'utf8').trim();
const csv = (file: string) => {
  const [head = '', ...rows] = read(file).split('\n');
  return rows.map((r) => Object.fromEntries(r.split(',').map((v, i) => [head.split(',')[i] ?? '', v])));
};
const col = (rows: Record<string, string>[], name: string) => sum(rows.map((r) => money(r[name] ?? '')));
const text = (m: Money) => m.toString();

const project = JSON.parse(read('1_project/project.json'));
const rates = Object.fromEntries(csv('1_project/rates.csv').map((r) => [r.employee, money(r.hourly_rate ?? '')]));
const time = csv('1_project/timesheets.csv');
const approved = time.filter((t) => t.status === 'approved');
const labour = sum(approved.map((t) => money(t.hours ?? '').times(rates[t.employee ?? ''] ?? money('0'))));

describe('Phase 1 (p05-p10)', () => {
  it('splits the budget exactly', () => {
    const { total, ...parts } = project.budget;
    expect(text(sum(Object.values<string>(parts).map(money)))).toBe(total);
  });
  it('has 60 approved, 4 pending hours and 8000 labour', () => {
    expect(text(col(approved, 'hours'))).toBe('60');
    expect(
      text(
        col(
          time.filter((t) => t.status === 'pending'),
          'hours',
        ),
      ),
    ).toBe('4');
    expect(text(labour)).toBe('8000');
  });
  it('has 14000 cost and 26000 left', () => {
    const cost = labour.plus(col(csv('1_project/costs.csv'), 'amount'));
    expect(text(cost)).toBe('14000');
    expect(text(money(project.budget.total).minus(cost))).toBe('26000');
  });
  it('schedules 12000 / 30000 / 18000 on the right dates', () => {
    const plan = csv('1_project/milestones.csv').map((m) => [
      text(
        money(project.fee)
          .times(money(m.share_percent ?? ''))
          .div(100),
      ),
      addDays(businessDate(m.invoice_date ?? ''), project.termsDays),
    ]);
    expect(plan).toEqual([
      ['12000', '2027-02-09'],
      ['30000', '2027-03-12'],
      ['18000', '2027-04-09'],
    ]);
  });
});

describe('Phase 2 and 3 (p14-p19, p27)', () => {
  const balances = csv('2_company/statement_balances.csv');
  it.each([
    ['january', 0],
    ['february', 1],
  ] as const)('%s bank rows reach the printed close', (month, i) => {
    const close = money(balances[i]?.opening ?? '').plus(col(csv(`2_company/bank_${month}.csv`), 'signed_amount'));
    expect(close.equals(money(balances[i]?.closing ?? ''))).toBe(true);
  });
  const forecast = (receipts: string[]) => {
    const payments = csv('2_company/company_payments.csv');
    let cash = money(balances[0]?.closing ?? '');
    return ['02', '03', '04'].map((m, i) => {
      const bills = i === 0 ? money('4000') : money('0');
      cash = cash
        .plus(money(receipts[i] ?? '0'))
        .minus(bills)
        .minus(
          col(
            payments.filter((p) => p.month === `2027-${m}`),
            'amount',
          ),
        );
      return text(cash);
    });
  };
  it('forecasts 50000 / 67000 / 72000', () =>
    expect(forecast(['12000', '30000', '18000'])).toEqual(['50000', '67000', '72000']));
  it('previews a late 5000 as 45000 / 67000 / 72000', () =>
    expect(forecast(['7000', '35000', '18000'])).toEqual(['45000', '67000', '72000']));
});

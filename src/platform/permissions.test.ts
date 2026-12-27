import { describe, expect, it } from 'vitest';
import { can } from './permissions';

const maya = { id: 'maya', role: 'manager' } as const;
const director = { id: 'd', role: 'director' } as const;

describe('permissions', () => {
  it('limits a manager to assigned projects', () => {
    expect(can(maya, 'project.read', { managerId: 'maya' })).toBe(true);
    expect(can(maya, 'project.read', { managerId: 'other' })).toBe(false);
    expect(can(maya, 'project.read')).toBe(false);
  });
  it('gives a director totals, not bank rows or changes', () => {
    expect(can(director, 'company.readTotals')).toBe(true);
    expect(can(director, 'company.readBankRows')).toBe(false);
    expect(can(director, 'bank.import')).toBe(false);
  });
  it('keeps approvals with finance', () => expect(can(maya, 'cost.approve', { managerId: 'maya' })).toBe(false));
});

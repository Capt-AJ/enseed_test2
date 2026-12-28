import { describe, expect, it } from 'vitest';
import { can, type User } from './permissions';

const employee: User = { id: 'emp', roles: ['employee'] };
const maya: User = { id: 'maya', roles: ['manager'] };
const finance: User = { id: 'fin', roles: ['finance'] };
const director: User = { id: 'dir', roles: ['director'] };

describe('permissions (docs/05-access.md)', () => {
  it('denies disabled users everywhere', () => {
    expect(can({ ...finance, disabled: true }, 'month.close')).toBe(false);
  });

  it('lets employees submit own expenses only', () => {
    expect(can(employee, 'cost.submit')).toBe(true);
    expect(can(employee, 'project.read', { managerId: 'emp', approved: true })).toBe(false);
    expect(can(employee, 'company.readTotals')).toBe(false);
    expect(can(employee, 'cost.approve')).toBe(false);
  });

  it('limits managers to assigned projects and blocks approvals/bank/rates', () => {
    expect(can(maya, 'project.read', { managerId: 'maya' })).toBe(true);
    expect(can(maya, 'project.read', { managerId: 'other' })).toBe(false);
    expect(can(maya, 'project.read')).toBe(false);
    expect(can(maya, 'cost.submit')).toBe(true);
    expect(can(maya, 'cost.approve', { managerId: 'maya' })).toBe(false);
    expect(can(maya, 'bank.transactions.read')).toBe(false);
    expect(can(maya, 'rates.read')).toBe(false);
  });

  it('gives directors approved project totals and approval rights, not bank rows or rates', () => {
    expect(can(director, 'company.readTotals')).toBe(true);
    expect(can(director, 'project.read', { approved: true })).toBe(true);
    expect(can(director, 'project.read', { approved: false })).toBe(false);
    expect(can(director, 'cost.approve', { submitterId: 'maya' })).toBe(true);
    expect(can(director, 'budget.approve', { submitterId: 'maya' })).toBe(true);
    expect(can(director, 'bank.transactions.read')).toBe(false);
    expect(can(director, 'rates.read')).toBe(false);
    expect(can(director, 'bank.import')).toBe(false);
    expect(can(director, 'month.close')).toBe(false);
    expect(can(director, 'document.issue')).toBe(false);
  });

  it('enforces separation of bank transactions, rates, and self-approval for finance', () => {
    expect(can(finance, 'bank.transactions.read')).toBe(true);
    expect(can(finance, 'rates.read')).toBe(true);
    expect(can(finance, 'bank.import')).toBe(true);
    expect(can(finance, 'month.close')).toBe(true);
    expect(can(finance, 'document.issue')).toBe(true);
    expect(can(finance, 'cost.approve', { submitterId: 'maya' })).toBe(true);
    expect(can(finance, 'cost.approve', { submitterId: 'fin', reason: 'urgent' })).toBe(false);
    expect(can(finance, 'budget.approve', { submitterId: 'fin', reason: 'urgent' })).toBe(false);
  });

  it('allows director self-approval only with explicit action grant, selfApprovalGrant, and reason', () => {
    expect(can(director, 'cost.approve', { submitterId: 'dir', reason: 'approved' })).toBe(false);
    const partialGrant: User = { ...director, explicitGrants: ['cost.approve'] };
    expect(can(partialGrant, 'cost.approve', { submitterId: 'dir', reason: 'approved' })).toBe(false);
    const fullGrant: User = { ...director, explicitGrants: ['cost.approve'], selfApprovalGrant: true };
    expect(can(fullGrant, 'cost.approve', { submitterId: 'dir', reason: '   ' })).toBe(false);
    expect(can(fullGrant, 'cost.approve', { submitterId: 'dir', reason: 'CEO sign-off' })).toBe(true);
    expect(can(fullGrant, 'budget.approve', { submitterId: 'dir', reason: 'CEO sign-off' })).toBe(false);
  });

  it('does not let multiple roles bypass the self-approval check', () => {
    const dual: User = { id: 'dual', roles: ['finance', 'director'] };
    expect(can(dual, 'cost.approve', { submitterId: 'dual', reason: 'test' })).toBe(false);
  });
});

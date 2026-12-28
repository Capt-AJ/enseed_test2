/** Access control implementing docs/05-access.md. Default deny; no unconditional role bypass. */
export type Role = 'employee' | 'manager' | 'finance' | 'director';

export interface User {
  /** Immutable identity subject ID bound to the ENSEED Entra ID tenant. */
  id: string;
  roles: readonly Role[];
  disabled?: boolean;
  /** Explicit per-user action grants (must never be self-granted). */
  explicitGrants?: readonly Action[];
  /** Explicit exception grant allowing a Director to approve their own submission with a reason. */
  selfApprovalGrant?: boolean;
}

export interface ResourceContext {
  managerId?: string;
  submitterId?: string;
  approved?: boolean;
  reason?: string;
}

type Scope = 'own' | 'approved' | 'any';

/** Default deny. `own` = assigned project manager; `approved` = approved totals only. */
const rules = {
  'project.read': { manager: 'own', finance: 'any', director: 'approved' },
  'project.create': { manager: 'any', finance: 'any' },
  'project.edit': { manager: 'own', finance: 'any' },
  'project.activate': { finance: 'any' },
  'cost.submit': { employee: 'any', manager: 'any', finance: 'any', director: 'any' },
  'cost.approve': { finance: 'any', director: 'any' },
  'budget.propose': { manager: 'own', finance: 'any' },
  'budget.approve': { finance: 'any', director: 'any' },
  'milestone.accept': { manager: 'own', finance: 'any' },
  'cashPlan.submit': { manager: 'own', finance: 'any' },
  'cashPlan.approve': { finance: 'any' },
  'order.draft': { manager: 'own', finance: 'any' },
  'document.issue': { finance: 'any' },
  'rates.read': { finance: 'any' },
  'company.readTotals': { finance: 'any', director: 'any' },
  'bank.transactions.read': { finance: 'any' },
  'bank.import': { finance: 'any' },
  'month.close': { finance: 'any' },
} as const satisfies Record<string, Partial<Record<Role, Scope>>>;

export type Action = keyof typeof rules;

const SELF_APPROVAL_ACTIONS = new Set<Action>(['cost.approve', 'budget.approve', 'cashPlan.approve']);

function matchesScope(scope: Scope, user: User, resource?: ResourceContext): boolean {
  if (scope === 'any') return true;
  if (scope === 'own') return resource?.managerId === user.id;
  return resource?.approved === true;
}

export function can(user: User, action: Action, resource?: ResourceContext): boolean {
  if (user.disabled) return false;

  const isSelfSubmission = resource?.submitterId !== undefined && resource.submitterId === user.id;
  if (SELF_APPROVAL_ACTIONS.has(action) && isSelfSubmission) {
    // Per docs/05-access.md: Finance is denied self-approval; multiple roles cannot bypass the check.
    // Only a Director with the relevant action grant, explicit selfApprovalGrant, and a reason may self-approve.
    const hasReason = typeof resource?.reason === 'string' && resource.reason.trim().length > 0;
    if (!user.roles.includes('director') || !user.selfApprovalGrant || !hasReason) return false;
    return user.explicitGrants?.includes(action) === true;
  }

  if (user.explicitGrants?.includes(action)) return true;

  const actionRules = rules[action] as Partial<Record<Role, Scope>>;
  return user.roles.some((role) => {
    const scope = actionRules[role];
    return scope !== undefined && matchesScope(scope, user, resource);
  });
}

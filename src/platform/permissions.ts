export type Role = 'manager' | 'finance' | 'director';
export interface User {
  id: string;
  role: Role;
}

/** Default deny. `own` = only on projects this manager is assigned to. */
const rules = {
  'project.read': { manager: 'own', director: 'any' },
  'project.create': { manager: 'any' },
  'project.edit': { manager: 'own' },
  'project.activate': {},
  'cost.submit': { manager: 'own' },
  'cost.approve': {},
  'budget.propose': { manager: 'own' },
  'budget.approve': {},
  'milestone.accept': { manager: 'own' },
  'cashPlan.submit': { manager: 'own' },
  'cashPlan.approve': {},
  'order.draft': { manager: 'own' },
  'document.issue': {},
  'rates.read': {},
  'company.readTotals': { director: 'any' },
  'company.readBankRows': {},
  'bank.import': {},
  'month.close': {},
} as const satisfies Record<string, Partial<Record<Exclude<Role, 'finance'>, 'own' | 'any'>>>;

export type Action = keyof typeof rules;

export function can(user: User, action: Action, project?: { managerId: string }): boolean {
  if (user.role === 'finance') return true;
  const scope = (rules[action] as Partial<Record<Role, 'own' | 'any'>>)[user.role];
  if (scope === 'own') return project?.managerId === user.id;
  return scope === 'any';
}

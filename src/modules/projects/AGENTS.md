# projects: jobs, budgets, milestones (p04-p06, p11, p12)

- Imports no other module. Other modules read it through `api.ts` / `domain.ts` / `rules/`.
- Project code: unique ignoring case; locked once active.
- Drafts never appear in live totals. Activation stores budget v1 and the milestone plan together.
- Budget and schedule changes create a new version; old reports use the version in force then.
- Changing the fee never changes the cost budget.

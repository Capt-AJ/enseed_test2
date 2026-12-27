# platform: shared foundations (imports no module)

- `money.ts`, `clock.ts`, `permissions.ts` are the only way to do money, dates and access checks.
- Any change here affects everyone: it needs a task that owns `src/platform/**` or a lead branch.

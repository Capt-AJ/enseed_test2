---
name: finance-rules
description: Money, dates, idempotency, audit and permission patterns. Use before writing any use case that changes records.
---
Every write use case in `api.ts` follows this order, inside ONE database transaction:
1. Validate input with Zod. Money arrives as a string, converted with `money()`.
2. `can(user, action, resource)`; refuse with a reason the UI can show.
3. Claim the idempotency key; if it exists, return the stored result.
4. Lock the rows you depend on (`for update`), re-check the invariant in `domain.ts`.
5. Insert new rows. Never update or delete posted ones; write a reversal or new version.
6. Insert the audit row: actor, time, action, entity, reason, before, after.
Dates are `BusinessDate` (Asia/Dubai) and are separate from the recorded-at timestamp.
Test the happy path, the repeat call, the wrong role and the spec's edge case.

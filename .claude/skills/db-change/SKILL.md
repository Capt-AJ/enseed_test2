---
name: db-change
description: Safe database schema changes. Use whenever a table, column, index or constraint must change.
---
1. Your task must list `drizzle/**`. If not, run `pnpm task request` and stop. One migration author at a time.
2. `git fetch && git merge origin/main` first, so your migration number is the next one.
3. Edit `src/db/schema/<module>.ts`, run `pnpm db:generate`, read the SQL.
4. Never edit a merged migration. Never drop a column or table that holds posted records.
5. Constraints carry the invariants: unique, check, foreign key. Add a test that violates each.

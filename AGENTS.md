# AGENTS.md - rules for every AI coding tool and human in this repo

ENSEED financial dashboard: project budgets, company cash, orders and invoices. AED only.
Stack: TypeScript strict, Next.js App Router, PostgreSQL + Drizzle, Zod, decimal.js, Vitest, Playwright, pnpm.

## Session protocol (mandatory, in order)

1. `pnpm task brief`. No task? `pnpm task next`, then `pnpm task start T-xxx`. No claim = no code.
2. Read ONLY: the brief, docs/05-access.md, the `docs/spec/pNN.md` files it names, and the AGENTS.md of the module you edit.
3. Plan in 10 lines or fewer and get your human's OK. Write the failing test from the spec numbers first.
4. Edit ONLY the paths in the brief. Need anything else: `pnpm task request "..."` and stop that part.
5. Commit small (`T-xxx: what changed`). Before you stop for ANY reason:
   `pnpm task note "done" "next" "watch out"`. When the task is complete:
   `pnpm task finish "done" "next" "watch out"`, then open a PR titled `T-xxx: title`.

## Hard rules (full list: NON_NEGOTIABLES.md)

- Money: `money("12.50")` from `src/platform/money`. Never a JS number, never parseFloat. DB: numeric(19,4).
- Time: injected `Clock` and `BusinessDate` from `src/platform/clock`. Never `new Date()` in modules.
- Every read, write, download and direct link checks permission on the server.
- Posted records are never updated or deleted: reverse or version them, with a reason and audit row.
- Every approve / issue / import / refresh / match is idempotent, enforced by a database constraint.
- Never delete or weaken a test. Never force push, rebase, `--no-verify` or `reset --hard`.
- To update your branch: `git fetch && git merge origin/main`. Keep BOTH sides of others' work.
- If the spec is silent or contradicts itself: check docs/04-open-questions.md. Do not invent a rule.

## Layout

`src/modules/<projects|costs|cash|documents>/<feature>/`
`domain.ts` pure rules · `api.ts` use cases (other modules may import these two only)
`data.ts` queries (private) · `ui/` components (private) · `rules/` shared pure rules (importable) · `*.test.ts` next to the code
`src/app/` thin route files · `src/platform/` money, clock, permissions, audit · `src/ui/` shared controls
Dependency direction: projects <- costs <- cash <- documents (left never imports right).
No barrel `index.ts` files: they are merge-conflict magnets.

## Commands

`pnpm dev` · `pnpm verify` (lint, types, boundaries, tests) · `pnpm test <path>` · `pnpm board`

## Token discipline

One task per chat; clear the chat between tasks. Do not open docs/source/*.pdf or scan the repo.
Search before reading; read line ranges. Run the one test you need; show only failures.
Open a screen image (docs/spec/screens) only while building that screen's UI.

## Astra review

Read docs/05-access.md with the task brief. Astra owns decomposition and AI acceptance.
Delegate bounded, independent checks and routine implementation to smaller models inside the same claim.
Never delegate access policy, accounting judgments or merge authority. Return changed paths, CHECK results
and unresolved risks to Astra. Astra rejects scope creep, missing evidence or unsafe decisions.
A human approves the plan and independently reviews the PR. No automated merges.

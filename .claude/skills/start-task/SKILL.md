---
name: start-task
description: Claim the next task from the shared board and plan it. Use at the start of any coding work.
---
1. Run `pnpm task brief`. If you already hold a task, continue it.
2. Otherwise run `pnpm task next`, let the human choose, then `pnpm task start T-xxx`.
3. Read only `docs/05-access.md`, the spec files and module `AGENTS.md` named in the brief, and any `docs/04-open-questions.md` items it lists.
4. Reply with a plan of 10 lines or fewer: files, failing test to write first (with the spec's numbers), access/audit checks, risks. Wait for human OK (and Astra acceptance when applicable).

---
name: finish-task
description: Verify, review and hand off the current task. Use when work is complete or the session is ending.
---
If the task is NOT complete: commit, run `pnpm task note "done" "next" "watch out"`, stop.
If complete:
1. Confirm the task's CHECK line exists as a passing test.
2. Run `git fetch && git merge origin/main`.
3. Run the `reviewer` subagent; fix every blocking finding.
4. Commit, then run `pnpm task finish "done" "next" "watch out"` (runs `pnpm verify`, pushes, and writes the handoff to `STATUS.md` on `board`). Name exact files and functions in "next".
5. Open the PR (`gh pr create`) titled `T-xxx: title` using the template, including changed paths, CHECK results and unresolved risks for Astra and the human reviewer.

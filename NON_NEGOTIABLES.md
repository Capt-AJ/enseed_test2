# Non-negotiables

Break one and the PR is closed. No exceptions, no "just this once", no deadline excuses.
[M] = a machine blocks it. [R] = the reviewer must block it.

## Teamwork

1. [M] Claim before coding. One active task per person in the board CLI (`review` frees the active slot). CI checks review owner and branch. [R] Recheck current claims and prerequisites at merge. Direct board writers are trusted.
2. [M] Change only your task's paths (on `task/T-xxx-...`). Protected files change only on `lead/` branches.
3. [M] Never push to main. Every change is a PR with green CI and one human approval.
4. [M] Never force push, rebase shared work, skip hooks or delete tests.
5. [M] Finishing a task writes a handoff to `STATUS.md` on the `board` branch. [R] Stopping mid-task does too (`pnpm task note`).
6. [R] PRs stay under ~400 changed lines (tests excluded). Split anything bigger.
7. [R] You read and can explain every line your AI wrote. "The AI did it" is not an answer.
8. [R] A claim silent for 48 hours shows STALE; the lead may release it.
9. [R] No new dependency, tool or MCP server without the lead.

## Money and data

10. [R] No floating point for money. Decimal in code, numeric(19,4) in the database, strings on the wire.
11. [R] Budget categories equal the budget; milestones equal the fee; split parts equal the whole.
12. [R] Paying a bill never adds project cost. Matching never creates a bank movement.
13. [R] Repeating approve, issue, import, refresh or match changes nothing. A DB constraint proves it.
14. [R] Posted records are append-only. Closed months and issued documents are immutable.
15. [R] Every change stores who, when, why and version, in the same transaction.
16. [R] Permission is checked on the server for lists, details, direct links and downloads.
17. [R] Never hide a negative as zero, force a balance to agree, or guess a missing date or amount.
18. [M] CI scans for known secret patterns. [R] No secrets in git. [R] No real client, bank or payroll data in the repo, tests or AI chats.

## Quality

19. [R] A task is done only when its CHECK line from the spec is an automated test.
20. [R] Phase gates (T-112, T-208) pass before the next phase merges; T-306 is the final acceptance gate.
21. [R] Words as well as colour for status; everything works with the keyboard.
22. [R] A failed update keeps the last verified figures on screen with a warning and Retry.

## What the machines cannot stop

Local hooks can be bypassed by a person. Real enforcement is GitHub: the ruleset on `main`, CODEOWNERS
and CI. On a private repository this needs GitHub Team (organisation) or Pro; on Free it is NOT enforced.

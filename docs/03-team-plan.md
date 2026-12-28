# Five-developer launch and handoffs

Stage 1 prepares the repository. No feature work until Stage 2 clearance and T-001 merge.
Lanes indicate first responsibility. A reassignment still requires a valid board claim.

| Developer | First claim | Deliverable and boundary | Next eligible work |
|---|---|---|---|
| D1 lead | T-002 | Entra, access, audit and retry contracts. Own shared schema changes. | T-003 then T-110, T-200, T-300 |
| D2 projects | T-004 | Layouts and shared controls. Publish component usage for D3 and D5. | T-101 through T-103, T-109, T-108, T-206, T-207, T-306 |
| D3 costs | T-113 | Pure pricing under costs/rules. No imports from storage or UI. | T-104 through T-107, T-204, T-303 |
| D4 cash | T-201 | Pure cash calculations only. Verify January and forecast examples. | T-202, T-203, T-205, T-305 |
| D5 documents | T-301 | Pure reservation, billing and allocation rules only. | T-111, T-112, T-208, T-302, T-304 |

## Stage 2 clearance

1. Name two leads in both existing configuration files. Verify private repository settings, CODEOWNERS, required verify check, squash titles and independent approval. Bootstrap shared changes through reviewed lead setup. Placeholder handles cannot approve lead PRs.
2. Each developer uses a separate clone, Node 24, pinned pnpm, Docker and authenticated GitHub CLI. Follow README setup. Confirm a clean verification run.
3. Initialize the board once. Rehearse conflicting claims, wrong owner and path rejection, forbidden force release, secret detection and a missing gate in an isolated test repository. Reconcile any old display-name claims before switching identities.
4. Lead owns T-001 alone. Record remaining client questions and obtain authorization before sending them. Confirm five ready tasks after merge. Human lead authorizes kickoff after Astra review.

## Execution

Each developer runs pnpm task next, then pnpm task start with their ID. Read the brief, module rules and access policy. Get approval for a short plan, write the failing CHECK first and stay inside the task paths. Use pnpm task note for interruptions and pnpm task finish before the PR. Include inputs, outputs, tests and outstanding decisions in the handoff.

D1 serializes migrations. T-003 follows T-002. T-101 needs schema and shell. T-104 also needs T-113. T-111 needs only schema. T-201 and T-301 may start early but stay in review until T-112 and T-208 respectively under rule 20. Finish frees the active slot. CI requires the earlier gate on main. After the gate merges, merge origin/main and repeat finish for the new commit. Re-run CI if a push triggered checks before the board update. Close open PRs before releasing a review claim. Reviewers must recheck live board ownership immediately before merge because a board update alone does not invalidate green checks. Never branch dependent work from unmerged code.

If blocked, request the missing contract immediately, continue independent checks, then review another PR or prepare fictional test cases without editing outside scope. Hand off or release unfinished work before switching. A lead can assign a new scoped task if the ready list is empty. The board remains authoritative.

At T-112 configure Playwright webServer and fresh fictional test data. Gate suites must isolate their data and run on Chromium against the disposable CI database. T-208 and T-306 rerun earlier phases. Compare page 28 with the original practice pack when supplied. Document any remaining fixture assumptions.

## Rhythm
Daily 10 minutes: `pnpm board`, unblock, answer requests (`pnpm task resolve <n>`).
Review another person's PR before starting new work. Weekly: demo the spec CHECK lines on real screens.

## Done means
CHECK line automated, CI green, reviewer clean, one human approval, handoff written.

## Skills and tools
In this repo: `/start-task`, `/finish-task`, `/finance-rules`, `/db-change`, subagent `reviewer`.
Worth adding (each person, lead approves): a code-review plugin for a second opinion on PRs, an engineering
plugin for decision records and standups, and Anthropic's frontend-design skill for UI tasks.
No MCP servers by default (each one costs tokens); use the `gh` CLI for GitHub.
Human skills to assign: one person owns money/accounting questions with the client, one owns security review.

## Spending fewer tokens
One task per session, then `/clear`. Small spec files instead of PDFs. The session brief replaces exploring.
Stronger model for planning and review, a cheaper one for routine code. Targeted tests, short output.

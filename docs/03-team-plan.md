# Team plan for five

## Lanes (a default; anyone may claim any ready task)
| Lane | Person | Owns first | Then |
|---|---|---|---|
| L1 | Tech lead | repo, platform, schema, admin | reviews, Phase 2-3 schema |
| L2 | Dev 2 | projects, budgets, milestones | cash plan, forecast |
| L3 | Dev 3 | time, costs, bills, summary | bank review, supplier settlement |
| L4 | Dev 4 | cash rules (pure, from day one) | import, actuals, close, matching |
| L5 | Dev 5 | app shell, document rules, storage, gates | orders, invoices |

Appoint one backup lead. The lead reviews protected paths and should build less than the others.

## Order
- Wave 0: T-001, T-002, T-003, T-004, with T-201 and T-301 in parallel. Until T-001 merges only one person
  can claim, so do it together in the first sitting.
- Wave 1: T-101..T-111, then gate T-112. Wave 2: T-200..T-207, gate T-208. Wave 3: T-300..T-305, gate T-306.
- Schema and `drizzle/**` changes are serial by design: two migration authors at once always collide.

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

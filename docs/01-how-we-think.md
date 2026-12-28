# How to think this through before (and while) building

Run these nine steps for the whole product now, and again in miniature for every task.

| Step | Ask | Output |
|---|---|---|
| 1 Outcome | Which question does each screen answer? | one sentence per screen |
| 2 Actors | Who may see it, change it, approve it? | permission matrix |
| 3 Nouns | What records exist? Which is the source of truth? | data model |
| 4 Verbs | What moves a record from one state to another? | state machines |
| 5 Invariants | What must NEVER become false? | DB constraints + tests |
| 6 Numbers | Can I recompute every figure in the spec? | golden tests, written first |
| 7 Attack | Twice? Late? Wrong? Missing? Unauthorised? Out of order? | edge-case tests, open questions |
| 8 Boundaries | Which parts can be built without touching each other? | modules, tasks, file ownership |
| 9 Proof | How will a stranger verify the phase is done? | phase gate |

## Applied to this proposal
**1. Three questions, not one dashboard.** (a) How much may the team still spend? (b) What moved through
the bank and what may move next? (c) What did we order and has the client paid?

**The idea that prevents most bugs:** these are different numbers that must never be mixed.
| Fee 60,000 | price to client | Budget 40,000 | spending limit |
| Cost 14,000 | work consumed | Bank cash 55,000 | money held |
| Commitment | ordered, unbilled | Forecast | a plan, never a fact |

**2. Actors.** See [docs/05-access.md](05-access.md) for the authoritative matrix (4 roles: Employee, Project Manager, Finance, Director — including conditional Director self-approval and separated `bank.transactions.read`). Note: both source PDFs (p03) describe 3 roles with a read-only Director; confirm with the lead before launch if the policy changes.

**3-4. Records and states.**
- Project: draft > submitted > active > complete
- Cost/bill: draft > submitted > approved, or returned > draft; approved > replaced (never edited)
- Budget change: draft > submitted > new version, or returned; draft > discarded
- Milestone: planned <> on hold; planned > accepted
- Bank month: open > closed > reopened > closed (new version)
- Order: draft > submitted > returned, or issued > delivered > part billed > billed; unbilled balance cancellable
- Invoice: draft > issued > part paid > paid. "Overdue" is computed from due date and today, never stored.

**5. Invariants** are NON_NEGOTIABLES 10-18.

**6. Numbers** are already executable: `tests/acceptance/spec-numbers.test.ts`.

**7. Attack list** (apply to every write): run it twice; two people at once; wrong role by direct URL;
a correction after month close; a missing date; a 0.01 difference; an amount over the limit; a partial amount;
undo. Contradictions this found are in `04-open-questions.md`.

**8-9.** See `02-architecture.md` and `03-team-plan.md`.

## Per-task loop (human + AI)
Read the page's controls > restate them as tests > name the records and states touched > run the attack list
> plan in 10 lines > code until the tests pass > reviewer > handoff.

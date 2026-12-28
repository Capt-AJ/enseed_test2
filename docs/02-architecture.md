# Architecture and decisions

## Stack (decided; change only by lead with an entry in `docs/decisions/`, created on the first decision PR)
| Choice | Why | Rejected |
|---|---|---|
| One modular monolith, Next.js + TypeScript | one language, one deploy, transactions across money records | microservices; separate API + SPA |
| PostgreSQL + Drizzle | constraints and row locks carry the invariants; SQL stays visible | document DB; spreadsheet backend |
| Better Auth + single-tenant Microsoft Entra OIDC | no passwords of our own | hand-written auth |
| decimal.js + numeric(19,4) | exact | floats |
| @react-pdf/renderer | PDFs without a headless browser | Puppeteer |
| Vitest + Playwright, Biome, dependency-cruiser | fast checks AI can run cheaply | unchecked conventions |
| TypeScript 6 (baseline) / 7.0.2 (PR #1, pending runtime verification) | PR #1 bumped TS to 7.0.2; verify full toolchain compatibility (`next`, `depcruise`, `drizzle-kit`, `vitest`) or pin back to 6 before kickoff | |
| Files behind a storage interface | local disk in dev, object storage in production | files in the database |
| Container in a UAE cloud region | likely residency expectation (confirm Q16) | decide at Phase 1 gate |

## Modules
`projects <- costs <- cash <- documents`; all may use `platform`. Route files in `src/app` stay thin.
Request path: page/server action > `api.ts` (validate, authorise, transaction) > `domain.ts` (rules) + `data.ts`.

## Data model (core tables; all have id, created_at, created_by)
- platform: user(roles[], disabled, explicit_grants[], self_approval_grant), audit_event, idempotency_key(unique), file(sha256, storage_key; schema in `src/db/schema/files.ts`, T-111)
- projects: client, project(unique lower(code), status, manager, fee, terms_days), budget_version(effective_from,
  hours_limit), budget_line(category), budget_request, milestone(unique project+code, share, fee, dates, status),
  schedule_version
- costs: supplier, employee, staff_rate(effective_from), time_entry(unique project+employee+date+version),
  cost_document(unique supplier+lower(reference)), cost_allocation(project|overhead, category, amount), commitment
- cash: account, statement_import, bank_txn(unique account+bank_ref, immutable), allocation, settlement
  (bank_txn > bill|invoice, amount, reversed_by), transfer_pair, cash_item(unique source, expected_date),
  company_payment(unique month+kind), month_close(version), forecast_snapshot
- documents: service_order(unique number), order_revision, invoice(unique number), invoice_line(tax), credit_note

## Decisions that are easy to get wrong
1. **One obligation, one cash_item.** An invoice takes over its milestone's item. That is why nothing doubles.
2. **Settlement is a link, not a movement.** Paid/unpaid is derived from links; bank rows never change.
3. **Two dates everywhere:** business date (what the user means) and recorded_at (what happened in the system).
4. **Idempotency:** key from the client action plus a unique constraint on the business identity.
5. **Gapless numbers:** counter row locked in the issue transaction (not a database sequence).
6. **As-of reporting:** pick the budget version by effective date; include costs by cost date.
7. **Snapshots:** month close stores figures and forecast; later edits create a new version.
8. **E-invoicing port:** invoice data is structured with tax lines; delivery sits behind an interface (Q1).
9. **Clock is injected.** Practice data is in 2027; tests set "today".

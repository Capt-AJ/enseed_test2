# Client decisions and remaining questions

Use these working defaults for planning. Obtain explicit sign-off for live invoicing and hosting. See [access policy](05-access.md).

| # | Question (spec page) | Default | Blocks |
|---|---|---|---|
| Q1 | ENSEED issues official invoices. Which provider, mandate dates and delivery process apply? | Structured delivery interface. No live issuance until validated with accountant. | T-304 |
| Q2 | VAT: the example adds no tax (p23). Rate, tax registration numbers, required invoice fields, numbering rules? | Zero only in fictional examples. Require approved tax configuration for issuance. | T-304 |
| Q3 | Which system holds timesheets, and in what format (p08)? | CSV import adapter | T-104 |
| Q4 | Identity provider (decided: Microsoft) | Single-tenant Entra ID via OIDC (verify tenant, issuer, audience & MFA before launch) | T-002 (decided) |
| Q5 | Director visibility (p14, p26) | Verified totals only. Raw bank access is a separate permission, initially denied. | T-203 |
| Q6 | Drafts are private (p03) and finance activates (p06), but there is no Submit button. | add "Submit for activation" | T-103 |
| Q7 | Nothing marks a project Complete (p04). Who does, and when? | finance action (owned by T-107 alongside project home) | T-107 |
| Q8 | No screens for staff rates, clients, suppliers, users, bank accounts. | small finance admin screens (T-110: clients/suppliers/users; T-104: rates; bank accounts needs a scoped task before Phase 2) | T-110 |
| Q9 | Replaying p20-p22 issues an order after its bill is approved: 4,000 counts twice until linked. | issuing detects the bill and links it in the same step | T-302, T-303 |
| Q10 | Orders and invoices are dated in the past (5 and 26 Jan). Is back-dating allowed? | allowed, recorded in audit | T-302, T-304 |
| Q11 | Self-approval | Directors only with explicit permission, ordinary approval rights, reason and audit. | T-002, T-105, T-106, T-108, T-205, T-302, T-304 |
| Q12 | p17: close per account or for the whole month? | check per account, close the month | T-205 |
| Q13 | p15: are imported rows visible before close (guide and requirements differ in emphasis)? | visible, labelled Provisional | T-202 |
| Q14 | The practice pack and checks folder named on p28 were not supplied. Please send them. | rebuilt in `fixtures/` (including `3_documents/` and `checks/`) | T-112, T-208, T-306 |
| Q15 | Unpaid items whose date has passed, e.g. SW-15 before bank review (p13)? | Needs review, never moved automatically | T-206 |
| Q16 | Where may data be hosted, how long are records and evidence kept, who restores backups? | UAE region, keep everything, daily backup | before go-live |
| Q17 | Rounding mode for currency splits & displays (p06, p28)? | `ROUND_HALF_UP`; full precision in calc, 2 decimals in detailed records | T-113, T-201, T-301 |
| Q18 | Credit notes (p24, p26) and unbilled order balance cancellation (p21): numbering format, approver, tax effect? | linked reversal with Finance approval, reason and audit; confirm tax with accountant (Q2) | T-302, T-305 |
| Q19 | Overhead-only costs (p09) and schedule version change approvals (p12): standalone UI? | keep scoped in Costs / Milestones with Finance review until client confirms | T-105, T-109 |
| Q20 | How should incomplete totals from unpriced approved hours (p08) display on Summary/PDF/Actuals? | show explicit `Incomplete` label alongside partial total; never hide missing rate | T-104, T-107 |

Q1 and Q2 are tax and legal matters: confirm with the client's accountant or tax adviser.

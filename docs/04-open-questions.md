# Questions for the client (send in T-001). Until answered we build the default.

| # | Question (spec page) | Default | Blocks |
|---|---|---|---|
| Q1 | **UAE e-invoicing** is being phased in: 1 Jan 2027 for revenue of AED 50m+, 1 Jul 2027 for smaller firms. A downloaded PDF (p24) may not be a valid invoice. The larger firms' deadline to appoint a provider (30 Oct 2026) has passed. Which wave, which accredited provider, and does this app or the accounting system issue invoices? | structured invoice + delivery interface; no live use until answered | T-304 |
| Q2 | VAT: the example adds no tax (p23). Rate, tax registration numbers, required invoice fields, numbering rules? | tax lines at 0 | T-304 |
| Q3 | Which system holds timesheets, and in what format (p08)? | CSV import adapter | T-104 |
| Q4 | Which company sign-in: Microsoft Entra ID, Google, other (p03)? | generic OIDC | T-002 |
| Q5 | p14 lets directors open bank rows; p26 restricts raw rows to finance. Which? | directors see totals only | T-203 |
| Q6 | Drafts are private (p03) and finance activates (p06), but there is no Submit button. | add "Submit for activation" | T-103 |
| Q7 | Nothing marks a project Complete (p04). Who does, and when? | finance action | T-107 |
| Q8 | No screens for staff rates, clients, suppliers, users, bank accounts. | small finance admin screens | T-110 |
| Q9 | Replaying p20-p22 issues an order after its bill is approved: 4,000 counts twice until linked. | issuing detects the bill and links it in the same step | T-302, T-303 |
| Q10 | Orders and invoices are dated in the past (5 and 26 Jan). Is back-dating allowed? | allowed, recorded in audit | T-302, T-304 |
| Q11 | May one person both submit and approve? | no for costs and budgets | T-105 |
| Q12 | p17: close per account or for the whole month? | check per account, close the month | T-205 |
| Q13 | p15: are imported rows visible before close (guide and requirements differ in emphasis)? | visible, labelled Provisional | T-202 |
| Q14 | The practice pack and checks folder named on p28 were not supplied. Please send them. | rebuilt in `fixtures/` | gates |
| Q15 | Unpaid items whose date has passed, e.g. SW-15 before bank review (p13)? | Needs review, never moved automatically | T-206 |
| Q16 | Where may data be hosted, how long are records and evidence kept, who restores backups? | UAE region, keep everything, daily backup | before go-live |

Q1 and Q2 are tax and legal matters: confirm with the client's accountant or tax adviser.
Sources for Q1: https://www.deloitte.com/middle-east/en/services/tax/perspectives/release-of-uae-einvoicing-legislation.html
and https://taxadvisors.ae/e-invoicing/ (secondary; check the Ministry of Finance decisions themselves).

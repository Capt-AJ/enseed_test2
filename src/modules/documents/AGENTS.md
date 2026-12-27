# documents: service orders, client invoices, matching (p20-p26)

- May import projects, costs, cash. Nothing imports documents.
- Numbers (SO-001, INV-001) are allocated inside the issue transaction with a row lock.
- Issued documents and their PDF are frozen. Fix with a linked revision or credit note.
- An invoice REPLACES its milestone's expected receipt in cash; it never adds a second one.
- Never allocate more than the invoice balance or the unused deposit.

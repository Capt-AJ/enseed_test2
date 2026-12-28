# ENSEED access and financial controls

ENSEED only. T-002 must use Microsoft Entra ID with the configured tenant, issuer and audience. Validate the OIDC flow through the authentication library. Bind accounts to tenant and immutable subject IDs. Deny unassigned and disabled users. Revoke sessions on removal, refresh permissions on changes and verify company MFA policy before launch.

## Initial grants

| Action | Director | Finance | Project manager | Employee |
|---|---|---|---|---|
| Verified company totals | Read | Read | Deny | Deny |
| Project totals | Approved | All | Assigned only | Deny |
| Raw bank rows and individual rates | Deny | Read | Deny | Deny |
| Submit own expenses | Yes | Yes | Yes | Yes |
| Approve expenses or budget changes | Yes | Yes | Deny | Deny |
| Approve own submission | Conditional | Deny | Deny | Deny |
| Import bank files, close periods, issue invoices | Deny | Yes | Deny | Deny |

Use central permissions and resource checks. Default deny. Preserve private drafts and workflow restrictions. A director may self-approve only with the relevant action grant, Director role, explicit self-approval grant and a reason. Compare immutable submitter and approver IDs. Record the exception, actors, time, reason and version atomically. Make exceptions visible for independent review. Multiple roles cannot bypass the check.

Separate bank.transactions.read from totals and payroll access. Later changes require reviewed policy changes, audit and negative tests. No self-granting. Test revoked permissions, other projects, direct links, APIs, exports and evidence downloads. UI visibility never authorizes an operation.

## Release checks

- T-002 and each feature owner test denied requests and concurrent retries. Keep credentials and personal data out of logs, fixtures and model prompts.
- T-111 validates file type, content and size, isolates private objects and checks authorization on retrieval. Quarantine unsafe files.
- T-304 requires approved VAT, numbering, supplier details and delivery rules before live issuance. Freeze issued records and correct via linked credit notes.
- Lead verifies separate migration and runtime privileges, dependency review, hosting approval, retention, encrypted backups and a restore drill before production.

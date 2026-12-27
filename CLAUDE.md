@AGENTS.md

## Claude Code only

- Use plan mode for every new task. Skills: /start-task, /finish-task, /finance-rules, /db-change.
- Before `finish`, run the `reviewer` subagent and fix what it reports.
- A BLOCKED message from a hook is final. Never work around it with a shell command.

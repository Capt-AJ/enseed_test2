# ENSEED finance dashboard: team starter kit

Read in this order: `NON_NEGOTIABLES.md`, `docs/01-how-we-think.md`, `docs/02-architecture.md`,
`docs/03-team-plan.md`, `docs/04-open-questions.md`.

This kit is the operating system for the build plus a small tested skeleton. The product features are NOT
built yet: they are the 33 tasks in `tasks/tasks.json`.

## Lead: one-time setup (do in this order)

For this existing clone skip repository creation, initial commit and remote setup.
Install GitHub CLI and authenticate with gh auth login before board initialization.
Read [access decisions](docs/05-access.md) and [developer handoffs](docs/03-team-plan.md).
Stage 1 is local preparation only. Wait for lead clearance before claiming work.

1. Put two real GitHub handles in `.github/CODEOWNERS` and `tasks/tasks.json` ("leads").
2. Create a PRIVATE repo in a GitHub organisation on the **Team** plan (on Free, private-repo rules are not enforced).
3. ```
   git init -b main && git add -A
   git update-index --chmod=+x .githooks/pre-commit .githooks/pre-push
   git commit -m "T-000: starter kit"
   git remote add origin <repo-url> && git push -u origin main
   pnpm install          # installs git hooks
   pnpm task init        # creates the shared `board` branch
   ```
4. GitHub > Settings > Rules > Rulesets > Import `.github/main-ruleset.json`. Allow only squash merge,
   with "pull request title" as the commit title. Allow ordinary board updates by trusted writers only. Block deletion and force pushes.
5. Prove it works before anyone codes: push straight to main (must fail), and open a PR from
   `task/T-001-x` that edits `src/platform/money.ts` (CI must be red).

**Changing shared files later** (rules, tasks, dependencies, a teammate's request): use a `lead/<name>`
branch and a PR. CI accepts `lead/` PRs only from the handles in `tasks/tasks.json`; the other lead approves.

## Every developer: once

Install Node 24, Git (Git for Windows on Windows), Docker, pnpm (`npm i -g pnpm@10.34.10`).

```
git clone <repo-url> && cd <repo>
gh auth login                      # board uses your GitHub login
pnpm install && cp .env.example .env
pnpm db:up && pnpm verify
```

## Every day

```
pnpm board                         # who holds what, last handoffs  (this is STATUS.md)
pnpm task next                     # what you may start
pnpm task start T-101              # claim + branch + short brief
...work with your AI...
pnpm task note "done" "next" "watch out"     # stopping early
pnpm task finish "done" "next" "watch out"   # complete: verifies, pushes, hands off
```
Then open a PR titled `T-101: ...`. When it merges, dependent tasks unlock by themselves.

`STATUS.md` lives on the `board` branch, not on your branch. A file on a feature branch is invisible to the
team until it merges, so it cannot lock anything. Read it with `pnpm board`; never edit it by hand.

## Which tool does what

| Tool                           | Reads                                                   | Stops bad edits                          |
| ------------------------------ | ------------------------------------------------------- | ---------------------------------------- |
| Claude Code                    | CLAUDE.md (imports AGENTS.md), skills, reviewer         | before the edit (hook), at commit, in CI |
| Codex, Cursor, Copilot, others | AGENTS.md. Say: "Follow AGENTS.md; run pnpm task brief" | at commit and in CI                      |

Claude Code: update to the latest version, accept the folder trust prompt, check `/hooks` lists two hooks.
Shell commands can still write files past the edit hook; the commit check and CI catch those.




test
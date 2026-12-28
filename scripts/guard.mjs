#!/usr/bin/env node
// Scope guard. One self-contained file: used by Claude Code hooks, git hooks and CI.
// Modes: hook (stdin JSON) | staged | ci <baseRef> | prepush (stdin refs)
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, realpathSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const git = (args, cwd = process.cwd()) =>
  execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 1e8 }).trim();
const tryGit = (args, cwd) => {
  try {
    return git(args, cwd);
  } catch {
    return null;
  }
};

// Only lead/* branches may touch these, even if a task glob would cover them.
export const PROTECTED = [
  '.github/**',
  '.claude/**',
  '.githooks/**',
  'scripts/**',
  'tasks/**',
  'docs/spec/**',
  'docs/05-access.md',
  'tests/tooling/**',
  'docs/source/**',
  'fixtures/**',
  'tests/acceptance/**',
  'AGENTS.md',
  '**/AGENTS.md',
  'CLAUDE.md',
  '**/CLAUDE.md',
  'NON_NEGOTIABLES.md',
  'biome.json',
  '.dependency-cruiser.cjs',
  'tsconfig.json',
  'pnpm-workspace.yaml',
  'vitest.config.ts',
  'next.config.ts',
  'drizzle.config.ts',
  'docker-compose.yml',
  '.nvmrc',
  '.gitignore',
  '.gitattributes',
];

export function globToRegExp(glob) {
  let out = '';
  for (let i = 0; i < glob.length; i++) {
    if (glob.startsWith('**/', i)) {
      out += '(?:.*/)?';
      i += 2;
    } else if (glob.startsWith('**', i)) {
      out += '.*';
      i += 1;
    } else if (glob[i] === '*') out += '[^/]*';
    else out += glob[i].replace(/[.+?^${}()|[\]\\]/g, '\\$&'); // [code] and (auth) are literal
  }
  return new RegExp(`^${out}$`);
}
export const matches = (file, globs) => globs.some((g) => globToRegExp(g).test(file));

export function overlaps(a, b) {
  const ga = a.includes('*'),
    gb = b.includes('*');
  if (!ga && !gb) return a === b;
  if (!ga) return globToRegExp(b).test(a);
  if (!gb) return globToRegExp(a).test(b);
  const pa = a.slice(0, a.indexOf('*')),
    pb = b.slice(0, b.indexOf('*'));
  return pa.startsWith(pb) || pb.startsWith(pa);
}

export function loadTasks(cwd, ref = 'origin/main') {
  // Prefer the merged copy, so a branch cannot widen its own scope.
  const merged = tryGit(['show', `${ref}:tasks/tasks.json`], cwd);
  return JSON.parse(merged ?? readFileSync(path.join(cwd, 'tasks/tasks.json'), 'utf8'));
}
export const taskIdFromBranch = (branch) => /^task\/(T-\d{3})(?:-|$)/.exec(branch ?? '')?.[1] ?? null;
const currentBranch = (cwd) => tryGit(['symbolic-ref', '--short', 'HEAD'], cwd);

/** Returns a reason when `file` may not be changed on `branch`, otherwise null. */
export function denyReason(file, branch, tasks) {
  const normalized = file.replace(/\\/g, '/');
  if (normalized.split('/').includes('..')) return `${file}: path traversal is blocked`;
  if (/(^|\/)\.env(\.(?!example$)[^/]+)?$/.test(normalized))
    return `${file}: secrets are never committed or edited by AI`;
  if (branch?.startsWith('lead/')) return null;
  const id = taskIdFromBranch(branch);
  if (!id) return `no task claimed (branch "${branch}"). Run: pnpm task next, then pnpm task start T-xxx`;
  const task = tasks.tasks.find((t) => t.id === id);
  if (!task) return `${id} is not in tasks/tasks.json`;
  if (/^src\/modules\/.+\/index\.tsx?$/.test(normalized))
    return `${file}: barrel index files are banned (AGENTS.md)`;
  if (matches(normalized, PROTECTED)) return `${file} is protected. Run: pnpm task request "<what you need>"`;
  if (normalized.startsWith(`docs/decisions/${id}-`)) return null;
  if (matches(normalized, task.paths)) return null;
  return `${file} is outside ${id}. Another task may own it. Run: pnpm task request "<what you need>"`;
}

function contentProblems(diff) {
  const problems = [];
  let file = '';
  for (const line of diff.split('\n')) {
    if (line.startsWith('+++ ')) {
      file = line.slice(6);
      continue;
    }
    if (!line.startsWith('+') || !/\.(ts|tsx|js|jsx|mjs)$/.test(file)) continue;
    const add = (why) => problems.push(`${file}: ${why}`);
    if (/@ts-ignore|@ts-nocheck|biome-ignore/.test(line)) add('silencing the checker is banned');
    if (/\b(it|test|describe)(\.\w+)*\.(skip|only|skipIf)\s*\(|\b(xit|fit|xtest|xdescribe|fdescribe)\s*\(/.test(line))
      add('.skip/.only tests are banned');
    if (file.startsWith('src/') && !file.startsWith('src/platform/clock.ts') && !/\.test\.tsx?$/.test(file)) {
      if (/\bparseFloat\s*\(/.test(line)) add('parseFloat is banned; use money()');
      if (/\bnew\s+(?:globalThis\.)?Date\b|\bDate\.now\s*\(/.test(line)) add('read time from the injected Clock');
    }
  }
  return problems;
}

function checkChanges(nameStatus, diff, branch, tasks) {
  const problems = [];
  for (const row of nameStatus.split('\n').filter(Boolean)) {
    const [status, file] = row.split('\t');
    const reason = denyReason(file, branch, tasks);
    if (reason) problems.push(reason);
    if (status === 'D' && /\.(test|spec)\.tsx?$/.test(file) && !branch.startsWith('lead/'))
      problems.push(`${file}: deleting tests needs a lead`);
  }
  return [...problems, ...contentProblems(diff)];
}

function fail(problems) {
  console.error(`BLOCKED by scope guard:\n- ${[...new Set(problems)].join('\n- ')}`);
  process.exit(1);
}

const DANGEROUS = [
  [/\bgit\b[^;&|]*\bpush\b[^;&|]*(\s--force|\s-\w*f\b|\s--delete|\s\+\S|\s:\S)/, 'force push / remote delete'],
  [/\bgit\b[^;&|]*--no-verify/, 'skipping hooks'],
  [/\bgit\b[^;&|]*\bcommit\b[^;&|]*\s-\w*n\b/, 'skipping hooks'],
  [/\bgit\b[^;&|]*\breset\s+--hard/, 'git reset --hard destroys work'],
  [/\bgit\b[^;&|]*\bclean\s+-\w*f/, 'git clean deletes untracked work'],
  [/\bgit\b[^;&|]*\b(checkout\s+(--\s|\.)|restore\s+(?!--staged))/, 'discarding file changes'],
  [/\bgit\b[^;&|]*\brebase\b/, 'rebase rewrites history; merge origin/main instead'],
  [/\bgit\b[^;&|]*\b(stash\s+(drop|clear)|branch\s+-D)/, 'deleting saved work'],
  [/core\.hooksPath/, 'changing git hooks'],
  [/\brm\s+-\w*(r\w*f|f\w*r)|\brm\s+-r\s+-f\b|\brm\s+-f\s+-r\b/, 'rm -rf'],
  [/Remove-Item\b.*-Recurse/i, 'recursive delete'],
];

function runHook() {
  const block = (msg) => {
    console.error(`BLOCKED: ${msg}`);
    process.exit(2);
  };
  let input;
  try {
    input = JSON.parse(readFileSync(0, 'utf8'));
  } catch {
    block('guard could not read its input');
  }
  const t = input.tool_input ?? {};
  if (typeof t.command === 'string') {
    const hit = DANGEROUS.find(([re]) => re.test(t.command));
    if (hit) block(`${hit[1]}. Ask your human; never work around this.`);
    return;
  }
  const target = t.file_path ?? t.notebook_path;
  if (!target) return;
  const absTarget = path.resolve(input.cwd ?? process.cwd(), target);
  let dir = path.dirname(absTarget);
  while (!existsSync(dir) && dir !== path.dirname(dir)) dir = path.dirname(dir);
  const root = tryGit(['rev-parse', '--show-toplevel'], dir);
  if (!root) return; // outside any repository
  const real = existsSync(absTarget)
    ? realpathSync(absTarget)
    : path.join(realpathSync(dir), path.relative(dir, absTarget));
  const rel = path.relative(realpathSync(root), real).split(path.sep).join('/');
  const reason = denyReason(rel, currentBranch(root), loadTasks(root));
  if (reason) block(reason);
}

function runStaged() {
  const root = git(['rev-parse', '--show-toplevel']);
  if (!tryGit(['rev-parse', '--verify', 'HEAD'], root)) return; // very first commit
  const branch = currentBranch(root) ?? '';
  if (branch === 'main' || branch === 'board') fail([`never commit on ${branch}; use a task/ branch`]);
  // While merging main, compare with the incoming side: only YOUR differences are judged,
  // and a conflict resolution that drops someone else's change shows up here.
  const against = tryGit(['rev-parse', '--verify', 'MERGE_HEAD'], root) ? ['MERGE_HEAD'] : [];
  const base = ['diff', '--cached', '--no-renames', ...against];
  const problems = checkChanges(
    git([...base, '--name-status'], root),
    git([...base, '-U0'], root),
    branch,
    loadTasks(root),
  );
  if (problems.length) fail(problems);
}

export function claimProblem(board, task, actor, branch, sha, merged = []) {
  const claim = board.claims[task.id];
  if (!actor || claim?.who !== actor || claim.branch !== branch) return 'PR author or branch differs from claim';
  if (!sha || claim.sha !== sha) return 'repeat task finish for this commit';
  if (task.mergeAfter && !merged.includes(task.mergeAfter)) return 'previous phase gate has not merged';
  if (claim.state !== 'review') return 'run pnpm task finish before review';
  if (board.done.includes(task.id) || !task.deps.every((d) => board.done.includes(d)))
    return 'invalid task dependency state';
  return null;
}

function runCi(baseRef) {
  const { HEAD_REF: branch = '', ACTOR = '', PR_TITLE = '' } = process.env;
  const tasks = loadTasks(process.cwd(), baseRef);
  const range = ['diff', '--no-renames', `${baseRef}...HEAD`];
  if (ACTOR === 'dependabot[bot]') {
    const bad = git([...range, '--name-only'])
      .split('\n')
      .filter((f) => f && !/^(package\.json|pnpm-lock\.yaml)$/.test(f));
    return bad.length ? fail(bad) : undefined;
  }
  if (branch.startsWith('lead/') && !tasks.leads.includes(ACTOR))
    fail([`only leads may open lead/ branches (${ACTOR})`]);
  const id = taskIdFromBranch(branch);
  if (!id && !branch.startsWith('lead/')) fail([`branch "${branch}" must be task/T-xxx-name or lead/name`]);
  if (id && !PR_TITLE.startsWith(`${id}: `))
    fail([`PR title must start with "${id}: " (the board uses it to unlock dependants)`]);
  if (id) {
    const task = tasks.tasks.find((t) => t.id === id);
    if (!task) fail(['unknown task']);
    const board = JSON.parse(git(['show', 'origin/board:board.json']));
    const merged = git(['log', '--first-parent', '--format=%s', baseRef])
      .split('\n')
      .map((s) => s.split(': ')[0]);
    const problem = claimProblem(board, task, ACTOR, branch, process.env.PR_SHA, merged);
    if (problem) fail([problem]);
  }
  const problems = checkChanges(git([...range, '--name-status']), git([...range, '-U0']), branch, tasks);
  if (problems.length) fail(problems);
  console.log('scope guard: ok');
}

function runPrePush() {
  const problems = [];
  for (const line of readFileSync(0, 'utf8').split('\n').filter(Boolean)) {
    const [, localSha, remoteRef, remoteSha] = line.split(' ');
    const isNew = /^0+$/.test(remoteSha),
      isDelete = /^0+$/.test(localSha);
    if (isDelete && /refs\/heads\/(main|board)$/.test(remoteRef)) problems.push(`never delete ${remoteRef}`);
    else if (remoteRef === 'refs/heads/main' && !isNew) problems.push('never push to main; open a pull request');
    else if (!isDelete && !isNew && tryGit(['merge-base', '--is-ancestor', remoteSha, localSha]) === null)
      problems.push(`non-fast-forward push to ${remoteRef} would erase someone's commits; fetch and merge`);
  }
  if (problems.length) fail(problems);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href || process.argv[1]?.endsWith('guard.mjs')) {
  const [mode, arg] = process.argv.slice(2);
  if (mode === 'hook') runHook();
  else if (mode === 'staged') runStaged();
  else if (mode === 'ci') runCi(arg);
  else if (mode === 'prepush') runPrePush();
}

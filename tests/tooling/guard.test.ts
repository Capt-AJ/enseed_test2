import { describe, expect, it } from 'vitest';
// @ts-expect-error plain JS tool without types
import { claimProblem, denyReason } from '../../scripts/guard.mjs';

const tasks = { tasks: [{ id: 'T-101', paths: ['src/modules/projects/list/**', 'src/app/projects/[code]/page.tsx'] }] };
const deny = (file: string, branch = 'task/T-101-list') => denyReason(file, branch, tasks) as string | null;

describe('scope guard', () => {
  it('allows files inside the task, with literal [brackets]', () => {
    expect(deny('src/modules/projects/list/ui/table.tsx')).toBeNull();
    expect(deny('src/app/projects/[code]/page.tsx')).toBeNull();
    expect(deny('src/app/projects/c/page.tsx')).not.toBeNull();
  });
  it("blocks others' files, protected files, barrel files, traversal, secrets and unclaimed work", () => {
    expect(deny('src/modules/costs/time/api.ts')).toMatch(/outside/);
    expect(deny('src/modules/projects/list/AGENTS.md')).toMatch(/protected/);
    expect(deny('src/modules/projects/list/index.ts')).toMatch(/barrel/);
    expect(deny('vitest.config.ts')).toMatch(/protected/);
    expect(deny('../outside.ts')).toMatch(/traversal/);
    expect(deny('.env.local', 'lead/x')).toMatch(/secrets/);
    expect(deny('src/x.ts', 'main')).toMatch(/no task/);
  });
  it('lets a lead branch change shared files', () => expect(deny('package.json', 'lead/deps')).toBeNull());
});

it('requires a matching review claim and completed dependencies', () => {
  const task = { id: 'T-113', deps: ['T-001'] };
  const branch = 'task/T-113-time';
  const claim = { who: 'dev', sha: 'head', state: 'review', branch };
  const board = { claims: { 'T-113': claim }, done: ['T-001'] };
  expect(claimProblem(board, task, 'dev', branch, 'head')).toBeNull();
  expect(claimProblem(board, task, 'other', branch, 'head')).toBeTruthy();
  expect(claimProblem(board, task, 'dev', 'task/T-113-other', 'head')).toBeTruthy();
  expect(claimProblem({ ...board, claims: {} }, task, 'dev', branch, 'head')).toBeTruthy();
  expect(claimProblem({ ...board, done: [] }, task, 'dev', branch, 'head')).toBeTruthy();
  expect(claimProblem(board, task, 'dev', branch, 'older')).toBeTruthy();
  const gated = { ...task, mergeAfter: 'T-112' };
  expect(claimProblem(board, gated, 'dev', branch, 'head')).toBeTruthy();
  expect(claimProblem(board, gated, 'dev', branch, 'head', ['T-112'])).toBeNull();
  claim.state = 'active';
  expect(claimProblem(board, task, 'dev', branch, 'head')).toBeTruthy();
});

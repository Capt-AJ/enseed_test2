import { describe, expect, it } from 'vitest';
// @ts-expect-error plain JS tool without types
import { denyReason } from '../../scripts/guard.mjs';

const tasks = { tasks: [{ id: 'T-101', paths: ['src/modules/projects/list/**', 'src/app/projects/[code]/page.tsx'] }] };
const deny = (file: string, branch = 'task/T-101-list') => denyReason(file, branch, tasks) as string | null;

describe('scope guard', () => {
  it('allows files inside the task, with literal [brackets]', () => {
    expect(deny('src/modules/projects/list/ui/table.tsx')).toBeNull();
    expect(deny('src/app/projects/[code]/page.tsx')).toBeNull();
    expect(deny('src/app/projects/c/page.tsx')).not.toBeNull();
  });
  it("blocks others' files, protected files, secrets and unclaimed work", () => {
    expect(deny('src/modules/costs/time/api.ts')).toMatch(/outside/);
    expect(deny('src/modules/projects/list/AGENTS.md')).toMatch(/protected/);
    expect(deny('.env.local', 'lead/x')).toMatch(/secrets/);
    expect(deny('src/x.ts', 'main')).toMatch(/no task/);
  });
  it('lets a lead branch change shared files', () => expect(deny('package.json', 'lead/deps')).toBeNull());
});

import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
// @ts-expect-error plain JS tool without types
import { overlaps } from '../../scripts/guard.mjs';

interface Task {
  id: string;
  deps: string[];
  spec: string[];
  paths: string[];
}
const { tasks } = JSON.parse(readFileSync('tasks/tasks.json', 'utf8')) as { tasks: Task[] };
const byId = new Map(tasks.map((t) => [t.id, t]));
const ancestors = (id: string, seen = new Set<string>()): Set<string> => {
  for (const d of byId.get(id)?.deps ?? []) {
    if (d === id || seen.has(d)) continue;
    seen.add(d);
    ancestors(d, seen);
  }
  return seen;
};

describe('task graph', () => {
  it('has unique ids, real dependencies and real spec pages', () => {
    expect(byId.size).toBe(tasks.length);
    for (const t of tasks) {
      for (const d of t.deps) expect(byId.has(d), `${t.id} -> ${d}`).toBe(true);
      for (const s of t.spec) expect(existsSync(`docs/spec/${s}.md`), `${t.id} ${s}`).toBe(true);
      expect(ancestors(t.id).has(t.id), `${t.id} cycle`).toBe(false);
    }
  });
  it('never lets two tasks that can run together share a file', () => {
    const clashes: string[] = [];
    for (const a of tasks)
      for (const b of tasks) {
        if (a.id >= b.id || ancestors(a.id).has(b.id) || ancestors(b.id).has(a.id)) continue;
        if (a.paths.some((p) => b.paths.some((q) => overlaps(p, q)))) clashes.push(`${a.id}/${b.id}`);
      }
    expect(clashes).toEqual([]);
  });
});

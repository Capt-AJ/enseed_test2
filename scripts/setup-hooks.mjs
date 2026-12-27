import { execFileSync } from 'node:child_process';
import { chmodSync, readdirSync } from 'node:fs';

try {
  execFileSync('git', ['rev-parse', '--git-dir'], { stdio: 'ignore' });
  for (const f of readdirSync('.githooks')) chmodSync(`.githooks/${f}`, 0o755);
  execFileSync('git', ['config', 'core.hooksPath', '.githooks']);
  console.log('git hooks installed');
} catch {
  console.log('not a git repository yet: run "pnpm install" again after "git init"');
}

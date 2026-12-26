// Checks that the last release still works if this one has to be undone. Undoing brings back the old
// pages and code, but the database keeps its new tables, so the old code must work with those.
// Run `npm run test:undo`, or add the commit of the last release (origin/main if left out).
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const release = process.argv[2] ?? 'origin/main';
const old = mkdtempSync(join(tmpdir(), 'openacademy-undo-'));
const run = (command, args, options) => execFileSync(command, args, { stdio: 'inherit', ...options });
const migrations = (folder) =>
  new Map(existsSync(folder) ? readdirSync(folder).filter((f) => f.endsWith('.sql')).map((f) => [f, readFileSync(join(folder, f), 'utf8')]) : []);

function check() {
  const before = migrations(join(old, 'migrations'));
  const now = migrations('migrations');
  const changed = [...before].filter(([file, sql]) => now.get(file) !== sql).map(([file]) => file);
  if (changed.length) return `Put back ${changed.join(', ')} as it was. It has already run on the live site, so make the change in a new file.`;

  const added = [...now.keys()].filter((file) => !before.has(file));
  if (!added.length) {
    console.log('This release leaves the database as it is, so it can be undone.');
    return;
  }

  console.log(`Testing the last release with ${added.join(', ')}.`);
  cpSync('migrations', join(old, 'migrations'), { recursive: true });
  try {
    run('npm', ['ci', '--no-audit', '--no-fund'], { cwd: old });
    run('npm', ['run', 'test:site'], { cwd: old });
  } catch {
    return `The last release failed its tests with ${added.join(', ')}, so this release could not be undone. See "Undo a release" in docs/MAINTAINING.md.`;
  }
  console.log('The last release works with the new database, so this release can be undone.');
}

let problem;
run('git', ['worktree', 'add', '--detach', '--force', old, release], { stdio: 'pipe' });
try {
  problem = check();
} finally {
  run('git', ['worktree', 'remove', '--force', old], { stdio: 'pipe' });
  rmSync(old, { recursive: true, force: true });
}
if (problem) {
  console.error(problem);
  process.exitCode = 1;
}

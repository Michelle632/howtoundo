// Runs recipes for real, each in its own temporary folder: setup, the command, the undo steps, then the check.
// Usage: npm run prove [-- id-prefix]
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { lookup } from '../src/engine.js';
import { load } from './load.js';

const data = load();
const todo = data.recipes.filter((r) => r.proof && r.id.startsWith(process.argv[2] ?? ''));
let failed = 0;
for (const r of todo) {
  const root = mkdtempSync(join(tmpdir(), 'howtoundo-'));
  const home = join(root, 'home');
  const cwd = join(root, 'work');
  mkdirSync(home);
  mkdirSync(cwd);
  writeFileSync(join(home, '.gitconfig'), '[user]\n\tname = T\n\temail = t@example.com\n[init]\n\tdefaultBranch = main\n[pull]\n\trebase = false\n');
  const env = { PATH: process.env.PATH, HOME: home, LC_ALL: 'C', GIT_CONFIG_NOSYSTEM: '1', GIT_EDITOR: 'true' };
  const sh = (script) => spawnSync('bash', ['-euo', 'pipefail', '-c', script], { cwd, env, encoding: 'utf8', timeout: 30_000 });

  const steps = lookup(r.examples[0], data)[0].recipe.steps;
  const chosen = r.proof.steps ? r.proof.steps.map((n) => steps[n - 1]) : steps;
  const undone = sh(`${r.proof.setup}`).status === 0 && sh(r.examples[0]).status === 0;
  // The check must fail after the command, otherwise it would prove nothing.
  let problem = undone ? null : 'setup or the example command failed';
  if (!problem && sh(r.proof.check).status === 0) problem = 'the check already passes before the undo, so it proves nothing';
  for (const s of problem ? [] : chosen) {
    const res = sh(s.run);
    if (res.status !== 0) { problem = `step failed: ${s.run}\n${res.stderr}`; break; }
  }
  if (!problem) {
    const res = sh(r.proof.check);
    if (res.status !== 0) problem = `the check failed after the undo\n${res.stdout}${res.stderr}`;
  }
  console.log(`${problem ? 'FAIL' : 'ok  '} ${r.id}${problem ? `: ${problem}` : ''}`);
  if (problem) failed++;
  rmSync(root, { recursive: true, force: true });
}
console.log(`${todo.length - failed} of ${todo.length} proven.`);
process.exit(failed || !todo.length ? 1 : 0);

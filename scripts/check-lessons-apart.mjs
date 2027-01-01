// Runs the AI check of a pull request on GitHub without letting the pull request's code near the key to Claude.
//
//   node main/scripts/check-lessons-apart.mjs <folder of the pull request> <base>
//
// This is main's copy, with main's packages, and it holds the key. The pull request's own check-lessons.mjs, with the lesson plan and
// drawings that its lessons need, runs in a container that has no key, no network and no way to write. It is told the answers so far,
// and says what to ask next or what the result is. We take that as data only. The answers and the result go to .lesson-check/ in the
// current folder. Ends like check-lessons.mjs: with 0, or 1 if something must be fixed, or 2 if the check couldn't finish.
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { askChecker, questionId } from './claude.mjs';
import { image, locked } from './container.mjs';
import { onlyText } from './quiet.mjs';
import { approvable } from '../src/review/ai-check.ts';

onlyText();
const [pull, base] = process.argv.slice(2);
if (!base || !existsSync(`${pull}/.git`)) throw new Error('Name the folder of the pull request and the commit to compare with');
const folder = '.lesson-check';
const big = { encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 };
/** The checkers, then the approver, and once more for each if an answer can't be used. */
const rounds = 5;
/** Questions to Claude at the same time. */
const atOnce = 9;

mkdirSync(folder, { recursive: true });
for (const old of ['event', 'report.md']) rmSync(`${folder}/${old}`, { force: true });
const save = (event, body) => {
  writeFileSync(`${folder}/event`, event);
  writeFileSync(`${folder}/report.md`, body);
  console.log(`\n${body}`);
};

/** Answers by the name of their question. Those of earlier pushes come from the workflow's cache. */
const answers = {};
for (const file of readdirSync(folder).filter((f) => f.endsWith('.json'))) {
  try {
    answers[file.slice(0, -5)] = JSON.parse(readFileSync(`${folder}/${file}`, 'utf8'));
  } catch {
    // Cut short, so it is asked again.
  }
}

/** One run of the pull request's own check. */
function next() {
  const box = `lesson-check-${process.pid}`;
  const { status, signal, error, stdout, stderr } = spawnSync('docker', ['run', '--rm', '--init', '--interactive', '--name', box, ...locked, '--network', 'none', '--read-only', '--tmpfs', '/tmp',
    '--env', 'HOME=/tmp', '--env', 'GIT_OPTIONAL_LOCKS=0', '--env', 'LESSON_CHECK_MODEL',
    '--volume', `${resolve(pull)}:/work:ro`, '--volume', `${resolve(import.meta.dirname, '../node_modules')}:/node_modules:ro`, '--workdir', '/work', image,
    'node', 'scripts/check-lessons.mjs', '--prompts', '--base', base], { ...big, input: JSON.stringify(answers), timeout: 10 * 60_000, killSignal: 'SIGKILL' });
  // The time limit only ends Docker's own command. The code in the container could ignore a gentler signal and go on.
  spawnSync('docker', ['rm', '--force', box]);
  if (stderr) console.error(stderr.slice(-20_000));
  // EPIPE only says that it ended before it read all the answers. What it printed, or how it ended, says more.
  if (error && error.code !== 'EPIPE') throw error;
  try {
    return JSON.parse(stdout.trim().split('\n').at(-1));
  } catch {
    throw new Error(`The pull request's check ended with ${signal ?? status} and no result`);
  }
}

const asked = {};
async function answer({ id, checker, unit, prompt, schema, refused }) {
  if (typeof id !== 'string' || typeof prompt !== 'string' || !schema) throw new Error('The pull request\'s check asked something unusable');
  // The answer is kept for later pushes, so it must never go under the name of another question. The pull request's copy may name it in another way.
  const name = questionId({ checker, prompt, schema });
  asked[name] = (asked[name] ?? 0) + 1;
  if (asked[name] > 2) throw new Error(`${unit}: ${checker}: ${refused ?? 'asked again without a reason'}`);
  if (refused) console.log(`${unit}: asking ${checker} again: ${refused}`);
  let reply;
  while (!reply) {
    try {
      reply = await askChecker({ unit, checker, prompt, schema });
    } catch (error) {
      if (asked[name]++ >= 2) throw new Error(`${unit}: ${checker}: ${error.message}`);
    }
  }
  answers[id] = reply;
  writeFileSync(`${folder}/${name}.json`, JSON.stringify(reply, null, 2));
  console.log(`${unit}: ${checker} done`);
}

async function result() {
  for (let round = 1; round <= rounds; round++) {
    const step = next();
    if (!step.waiting) return step;
    const queue = [...step.waiting];
    const failures = [];
    await Promise.all(Array.from({ length: atOnce }, async () => {
      for (let task = queue.shift(); task; task = queue.shift()) await answer(task).catch((error) => failures.push(error.message));
    }));
    if (failures.length) throw new Error(failures.join('\n'));
  }
  throw new Error('The check still had questions after the last round');
}

try {
  const { event, body } = await result();
  // The code review posts under the same name and trusts its own earlier reports, so this one must never pass for one of those.
  if (!['APPROVE', 'COMMENT', 'REQUEST_CHANGES', 'SKIP'].includes(event) || typeof body !== 'string' || !body.startsWith('## AI check')) throw new Error('The pull request\'s check gave no usable result');
  // The pull request's own code said so, and it could be wrong about itself. Main decides what the AI may approve.
  const others = execFileSync('git', ['-C', pull, 'diff', '--name-only', '--no-renames', '-z', base, 'HEAD'], big).split('\0').filter((path) => path && !approvable.test(path));
  if (event === 'APPROVE' && others.length) throw new Error(`The check approved a pull request that also changes ${others.join(', ')}`);
  save(event, body);
  process.exitCode = body.startsWith('## AI check: not finished') ? 2 : event === 'REQUEST_CHANGES' ? 1 : 0;
} catch (error) {
  console.error(error.message);
  save('REQUEST_CHANGES', '## AI check: not finished\n\nThe AI check stopped before the end, so nothing here is approved. Run it again from the **Checks** tab. The reason is in its log.\n');
  process.exitCode = 2;
}

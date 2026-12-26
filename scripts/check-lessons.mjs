// Has AI checkers read the lessons and exams that a branch changes. Run `npm run check:lessons`.
//
//   npm run check:lessons                          what differs from origin/main
//   npm run check:lessons -- --base HEAD^1         what differs from another commit
//   npm run check:lessons -- grade-1/mathematics/count-to-100    these ones, changed or not
//   npm run check:lessons -- kindergarten/count-to-3             a Kindergarten lesson
//   npm run check:lessons -- --by-hand             write the prompts to files instead of asking Claude Code
//
// Every question and answer is kept in .lesson-check/ under a name made from the question, so a lesson that
// hasn't changed since is never checked twice. Ends with 0 if nothing must be fixed, 1 if something must,
// and 2 if the check couldn't finish.
import { execFileSync, spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { parseArgs } from 'node:util';
import { parse } from 'yaml';
import { getPictureBook } from '../src/kindergarten/plan.ts';
import { lists } from './curriculum.mjs';
import { approverTask, findingsFrom, firstTasks, judge, planOf, report, saysTheSame, unitIds, verdict } from '../src/review/ai-check.ts';

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: { base: { type: 'string', default: 'origin/main' }, 'by-hand': { type: 'boolean', default: false } },
});
const folder = '.lesson-check';
/** The answers are compared with the key by code, so a lighter model does, and it sees with other eyes than the writer's. */
const modelFor = (checker) => process.env.LESSON_CHECK_MODEL || (checker === 'answers' ? 'sonnet' : 'opus');

const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).split('\n').filter(Boolean);
/** Deleted files are changes too, but there is nothing left to check in them. */
const changed = positionals.length
  ? positionals.flatMap((id) => [`src/content/lessons/${id}.md`, `src/content/exams/${id}.yaml`, `src/content/${id}.yaml`].filter(existsSync))
  : [...new Set([...git('diff', '--name-only', '--no-renames', '--merge-base', values.base), ...git('ls-files', '--others', '--exclude-standard')])];
if (positionals.length && unitIds(changed).length !== new Set(positionals).size) throw new Error('Name each lesson like grade-1/mathematics/count-to-100');

mkdirSync(folder, { recursive: true });
for (const old of ['event', 'report.md']) rmSync(`${folder}/${old}`, { force: true });

const read = (path) => ({ path, text: readFileSync(path, 'utf8') });
function load(id) {
  if (id.startsWith('kindergarten/')) {
    const plan = getPictureBook(id.split('/')[1]);
    const goals = lists.filter((l) => l.level === 'kinder').flatMap((l) => l.competencies);
    return { id, plans: [], book: { ...plan, goalTexts: plan.goals.map((goal) => goals.find((c) => c.id === goal).text) }, lessons: [read(`src/content/${id}.yaml`)] };
  }
  const lesson = `src/content/lessons/${id}.md`;
  const examPath = `src/content/exams/${id}.yaml`;
  const exam = existsSync(examPath) ? { ...read(examPath), data: parse(readFileSync(examPath, 'utf8')) } : undefined;
  if (existsSync(lesson)) return { id, plans: [planOf(id.split('/').at(-1))], lessons: [read(lesson)], exam };
  const plans = [...new Set(exam.data.concepts.map((c) => c.plan ?? exam.data.plan))].map(planOf);
  return { id, plans, lessons: plans.map((p) => `src/content/lessons/${p.level}/${p.subject}/${p.id}.md`).filter(existsSync).map(read), exam };
}

/** One question to Claude Code. It gets no tools, no project settings and an empty folder, so it sees only the prompt. */
function askClaude({ checker, prompt, schema }) {
  const args = ['-p', '--model', modelFor(checker), '--output-format', 'json', '--json-schema', JSON.stringify(schema), '--tools', '', '--strict-mcp-config', '--setting-sources', '', '--no-session-persistence',
    '--system-prompt', 'You are a careful reviewer of school lessons. Answer only in the format asked for.'];
  return new Promise((resolve, reject) => {
    const claude = spawn('claude', args, { cwd: tmpdir(), stdio: ['pipe', 'pipe', 'inherit'], timeout: 10 * 60_000 });
    let out = '';
    claude.stdout.on('data', (data) => { out += data; });
    claude.on('error', reject);
    claude.on('close', () => {
      try {
        const reply = JSON.parse(out);
        if (reply.is_error || !reply.structured_output) throw new Error(reply.result || 'No answer');
        resolve(reply.structured_output);
      } catch (error) {
        reject(new Error(`Claude Code didn't answer: ${error.message}`));
      }
    });
    claude.stdin.end(prompt);
  });
}

const waiting = [];
/** Asks once, and once more if the answer is unusable. `use` throws for an incomplete answer. */
async function ask(unit, task, use) {
  const name = `${folder}/${createHash('sha256').update(JSON.stringify([task, values['by-hand'] ? '' : modelFor(task.checker)])).digest('hex').slice(0, 20)}`;
  const file = `${name}.json`;
  if (existsSync(file)) {
    try {
      return use(JSON.parse(readFileSync(file, 'utf8')));
    } catch (error) {
      if (values['by-hand']) throw new Error(`${file}: ${error.message}`);
    }
  }
  if (values['by-hand']) {
    writeFileSync(`${name}.md`, `${task.prompt}\n\nWrite your answer to ${process.cwd()}/${file} as JSON that fits this schema, and nothing else:\n${JSON.stringify(task.schema)}\n`);
    waiting.push({ checker: task.checker, unit: unit.id, prompt: `${name}.md` });
    return undefined;
  }
  for (let attempt = 1; ; attempt++) {
    try {
      const answer = await askClaude(task);
      const result = use(answer);
      writeFileSync(file, JSON.stringify(answer, null, 2));
      console.log(`${unit.id}: ${task.checker} done`);
      return result;
    } catch (error) {
      if (attempt === 2) throw new Error(`${task.checker}: ${error.message}`);
    }
  }
}

async function check(id) {
  const unit = load(id);
  const found = await Promise.all(firstTasks(unit).map((task) => ask(unit, task, (answer) => findingsFrom(unit, task.checker, answer))));
  if (found.includes(undefined)) return undefined;
  const findings = found.flat();
  const serious = findings.filter((f) => f.severity === 'must-fix');
  if (!serious.length) return { unit, findings };
  const judged = await ask(unit, approverTask(unit, serious), (answer) => judge(serious, answer));
  return judged && { unit, findings: [...judged, ...findings.filter((f) => f.severity === 'note')] };
}

/** The lesson as it was before this change, or nothing if it is new. */
function before(path) {
  try {
    return execFileSync('git', ['show', `${git('merge-base', values.base, 'HEAD')[0]}:${path}`], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
  } catch {
    return undefined;
  }
}
const worthReading = positionals.length ? changed : changed.filter((path) => {
  if (!/^src\/content\/(lessons|exams|kindergarten)\//.test(path) || !existsSync(path)) return true;
  const old = before(path);
  return old === undefined || !saysTheSame(old, readFileSync(path, 'utf8'));
});
const ids = unitIds(worthReading).filter((id) => ['lessons', 'exams', '.'].some((place) => existsSync(`src/content/${place}/${id}.${place === 'lessons' ? 'md' : 'yaml'}`)));
const save = (event, body) => {
  writeFileSync(`${folder}/event`, event);
  writeFileSync(`${folder}/report.md`, body);
  console.log(`\n${body}`);
};

const queue = [...ids];
const results = [];
const failures = [];
// A few lessons at a time, each with up to three checkers at once.
await Promise.all(Array.from({ length: 3 }, async () => {
  for (let id = queue.shift(); id; id = queue.shift()) {
    try {
      const result = await check(id);
      if (result) results.push(result);
    } catch (error) {
      failures.push(`${id}: ${error.message}`);
    }
  }
}));
results.sort((a, b) => a.unit.id.localeCompare(b.unit.id));

if (failures.length) {
  console.error(failures.join('\n'));
  save('REQUEST_CHANGES', `## AI check: not finished\n\nThe AI check stopped before the end, so nothing here is approved. Run it again from the **Checks** tab. The reason is in its log.\n`);
  process.exitCode = 2;
} else if (waiting.length) {
  console.log(`Give each prompt to a different agent that hasn't seen how the lesson was written. Then run this again.\n${waiting.map((w) => `${w.prompt}  ${w.checker}, ${w.unit}`).join('\n')}`);
  process.exitCode = 2;
} else if (!ids.length) {
  save('SKIP', '## AI check: nothing to read\n\nThis change leaves no new or edited lesson or exam to check.\n');
} else {
  const outcome = verdict(results, changed);
  save(outcome.toUpperCase().replace('-', '_'), report(results, changed));
  process.exitCode = outcome === 'request-changes' ? 1 : 0;
}

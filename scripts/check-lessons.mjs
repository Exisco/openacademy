// Has AI checkers read the lessons and exams that a branch changes. Run `npm run check:lessons`.
//
//   npm run check:lessons                          what differs from origin/main
//   npm run check:lessons -- --base HEAD^1         what differs from another commit
//   npm run check:lessons -- grade-1/mathematics/count-to-100    these ones, changed or not
//   npm run check:lessons -- kindergarten/count-to-3             a Kindergarten lesson
//   npm run check:lessons -- --by-hand             write the prompts to files instead of asking Claude Code
//   ... --prompts                                  for check-lessons-apart.mjs: takes the answers so far as JSON, and prints what to ask or the result
//
// Every question and answer is kept in .lesson-check/ under a name made from the question, so a lesson that
// hasn't changed since is never checked twice. Ends with 0 if nothing must be fixed, 1 if something must,
// and 2 if the check couldn't finish.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { parseArgs } from 'node:util';
import { parse } from 'yaml';
import { getPictureBook } from '../src/kindergarten/plan.ts';
import { askChecker, modelFor } from './claude.mjs';
import { lists } from './curriculum.mjs';
import { approverTask, findingsFrom, firstTasks, judge, planOf, report, saysTheSame, unitIds, verdict } from '../src/review/ai-check.ts';

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: { base: { type: 'string', default: 'origin/main' }, 'by-hand': { type: 'boolean', default: false }, prompts: { type: 'boolean', default: false } },
});
const folder = '.lesson-check';
/** With `--prompts` this has no key and may write no files, so the answers come in by name and everything goes out as one line. */
const given = values.prompts ? JSON.parse(readFileSync(0, 'utf8')) : undefined;

const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).split('\n').filter(Boolean);
/** Deleted files are changes too, but there is nothing left to check in them. */
const changed = positionals.length
  ? positionals.flatMap((id) => [`src/content/lessons/${id}.md`, `src/content/exams/${id}.yaml`, `src/content/${id}.yaml`].filter(existsSync))
  : [...new Set([...git('diff', '--name-only', '--no-renames', '--merge-base', values.base), ...git('ls-files', '--others', '--exclude-standard')])];
if (positionals.length && unitIds(changed).length !== new Set(positionals).size) throw new Error('Name each lesson like grade-1/mathematics/count-to-100');

if (!given) {
  mkdirSync(folder, { recursive: true });
  for (const old of ['event', 'report.md']) rmSync(`${folder}/${old}`, { force: true });
}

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

const waiting = [];
/** Asks once, and once more if the answer is unusable. `use` throws for an incomplete answer. */
async function ask(unit, task, use) {
  const id = createHash('sha256').update(JSON.stringify([task, values['by-hand'] ? '' : modelFor(task.checker)])).digest('hex').slice(0, 20);
  if (given) {
    let refused;
    if (Object.hasOwn(given, id)) {
      try {
        return use(given[id]);
      } catch (error) {
        refused = error.message;
      }
    }
    waiting.push({ ...task, unit: unit.id, id, refused });
    return undefined;
  }
  const name = `${folder}/${id}`;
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
      const answer = await askChecker(task);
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
  if (given) return console.log(JSON.stringify({ event, body }));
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
} else if (waiting.length && given) {
  console.log(JSON.stringify({ waiting }));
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

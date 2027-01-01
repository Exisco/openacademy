// Has AI read a pull request from someone else's copy of the repository, when a maintainer asks for it.
//
//   node scripts/check-outside.mjs fetch <number>    gets the pull request as text. Needs a sign-in to GitHub that can only read
//   node scripts/check-outside.mjs read              asks Claude. Holds the key to Claude, and no sign-in to GitHub
//   node scripts/check-outside.mjs post              posts the result as a comment, and fails if there is something to look at
//
// GitHub runs these from main: see .github/workflows/outside-check.yml. Nothing from the pull request is checked out or run. Its
// files are only ever text here: in questions to Claude, which gets no tools, and as lessons for main's own lesson check.
import { execFileSync, spawnSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { parse } from 'yaml';
import { getPictureBook } from '../src/kindergarten/plan.ts';
import { planOf, unitIds } from '../src/review/ai-check.ts';
import { lessonFiles, longest, outcomeOf, outsidePrompt, outsideReport, outsideSchema, outsideTitle, questionsFor, readReading } from '../src/review/outside.ts';
import { askClaude } from './claude.mjs';
import { fileAt, git, github, repository } from './github.mjs';
import { onlyText } from './quiet.mjs';

onlyText();

const folder = '.outside-check';
const big = { encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 };
const load = (name) => JSON.parse(readFileSync(`${folder}/${name}.json`, 'utf8'));
const keep = (name, value) => writeFileSync(`${folder}/${name}.json`, JSON.stringify(value));

/** No question or lesson check goes on after this, so that what was found is still saved before the workflow's own time limit. */
const stopAt = Date.now() + 100 * 60_000;
/** In milliseconds. Throws when it is used up. */
function timeLeft() {
  const left = stopAt - Date.now();
  if (left < 60_000) throw new Error('The check ran out of time');
  return left;
}

/** Throws for a pull request that this check isn't for, such as when someone mistyped the number. */
function openPull(number) {
  if (!/^[1-9]\d*$/.test(number ?? '')) throw new Error('Give the number of the pull request');
  const pull = github('GET', `pulls/${number}`);
  if (pull.state !== 'open' || pull.base.ref !== 'main') throw new Error('This pull request is closed, or isn\'t for main');
  return pull;
}

function fetch(number) {
  const pull = openPull(number);
  const { sha } = pull.head;
  git('fetch', '--quiet', '--no-tags', `https://github.com/${repository}.git`, `refs/pull/${number}/head`);
  if (git('rev-parse', 'FETCH_HEAD') !== sha) throw new Error('Someone pushed just now. Start the check again');
  const base = git('merge-base', 'HEAD', sha);
  // Neither the pull request's settings for Git nor a program of ours may change how a file is shown.
  const diff = (...args) => execFileSync('git', ['diff', '--no-ext-diff', '--no-textconv', '--no-renames', '--no-color', ...args], big);
  const binary = new Set(diff('--numstat', '-z', base, sha).split('\0').filter((row) => row.startsWith('-\t-\t')).map((row) => row.slice(4)));
  const paths = diff('--name-only', '-z', base, sha).split('\0').filter(Boolean);
  // With --text, .gitattributes can't pass code off as a binary file. What Git itself takes for one is read by a person.
  const parts = paths.map((path) => (binary.has(path) ? { path, diff: '', binary: true } : { path, diff: diff('--text', base, sha, '--', `:(literal)${path}`) }));
  const { usual, unusual } = lessonFiles(paths);
  const lessons = usual.map((path) => ({ path, text: fileAt(sha, path) ?? null }));
  rmSync(folder, { recursive: true, force: true });
  mkdirSync(folder);
  keep('pull', { pull: { number: Number(number), title: pull.title, body: pull.body ?? '', sha }, parts, lessons, unusual: unusual.filter((path) => fileAt(sha, path) !== undefined) });
  console.log(`#${number}, commit ${sha}: ${paths.length} files`);
}

const changedIds = (lessons) => unitIds(lessons.filter((l) => l.text !== null).map((l) => l.path));
/** Main's own lesson check on main's lessons with the pull request's text put over them, in a folder that holds no code. */
function checkLessons(lessons) {
  const ids = changedIds(lessons);
  if (!ids.length) return { withoutPlan: [] };
  const place = mkdtempSync(join(tmpdir(), 'lessons-'));
  try {
    for (const from of ['src/content', 'src/curriculum/competencies']) cpSync(from, join(place, from), { recursive: true });
    cpSync('src/curriculum/competencies.ts', join(place, 'src/curriculum/competencies.ts'));
    for (const { path, text } of lessons) {
      const to = join(place, path);
      if (text === null) rmSync(to, { force: true });
      else {
        mkdirSync(dirname(to), { recursive: true });
        writeFileSync(to, text);
      }
    }
    const planned = (id) => {
      try {
        if (id.startsWith('kindergarten/')) return !!getPictureBook(id.split('/')[1]);
        if (existsSync(join(place, `src/content/lessons/${id}.md`))) return !!planOf(id.split('/').at(-1));
        const exam = parse(readFileSync(join(place, `src/content/exams/${id}.yaml`), 'utf8'));
        return exam.concepts.every((c) => planOf(c.plan ?? exam.plan));
      } catch {
        return false;
      }
    };
    const known = ids.filter(planned);
    const withoutPlan = ids.filter((id) => !known.includes(id));
    if (!known.length) return { withoutPlan };
    const { status, error } = spawnSync(process.execPath, [resolve('scripts/check-lessons.mjs'), ...known], { cwd: place, stdio: 'inherit', timeout: Math.min(60 * 60_000, timeLeft()) });
    if (error || ![0, 1].includes(status)) throw new Error('The lesson check stopped before the end');
    const read = (name) => readFileSync(join(place, '.lesson-check', name), 'utf8');
    return { withoutPlan, lessons: { event: read('event'), report: read('report.md') } };
  } finally {
    rmSync(place, { recursive: true, force: true });
  }
}

async function read() {
  const { pull, parts, lessons, unusual } = load('pull');
  const { groups, unread } = questionsFor(parts);
  const rules = readFileSync('REVIEW.md', 'utf8');
  const reading = { problems: [], dangers: [] };
  const unanswered = [];
  let answers = 0;
  for (const group of groups) {
    for (let attempt = 1; ; attempt++) {
      try {
        // The stranger can't know this name, so nothing in the text can end the part that is theirs.
        const mark = `theirs-${randomBytes(8).toString('hex')}`;
        const answer = readReading(await askClaude({ name: `Question ${groups.indexOf(group) + 1} of ${groups.length}`, prompt: outsidePrompt(pull, parts.map((p) => p.path), group, rules, mark), schema: outsideSchema, minutes: Math.min(20, Math.floor(timeLeft() / 60_000)), system: 'You are a careful reviewer of code and school lessons. Answer only in the format asked for.' }));
        reading.problems.push(...answer.problems);
        reading.dangers.push(...answer.dangers);
        answers++;
        break;
      } catch (error) {
        console.log(`Try ${attempt} of 2 failed: ${error.message}`);
        if (attempt === 2) {
          // One question without an answer must not hide what the others found.
          unanswered.push(...group.map((p) => p.path));
          break;
        }
      }
    }
  }
  let checked;
  try {
    checked = checkLessons(lessons);
  } catch (error) {
    // A stranger's broken lesson must not hide what the reading found.
    console.error(error);
    checked = { lessons: 'unfinished', withoutPlan: changedIds(lessons) };
  }
  // With neither a reading nor a lesson report there is no result, and `post` says that the check didn't finish.
  if (groups.length && !answers && !checked.lessons?.report) throw new Error('Claude answered no question');
  const result = { pull, reading, unread, unanswered, ...checked, withoutPlan: [...checked.withoutPlan, ...unusual] };
  keep('result', { number: pull.number, outcome: outcomeOf(result), body: outsideReport(result) });
}

function post(number) {
  const done = existsSync(`${folder}/result.json`) && load('result');
  // This runs after `fetch` failed too, and what that refused must not get a comment.
  if (!done) openPull(number);
  const { outcome, body } = done || { outcome: 'unfinished', body: `${outsideTitle}: not finished\n\nThe check stopped before the end, so it says nothing about this change. The reason is in its log, under **Actions**.\n` };
  github('POST', `issues/${Number(number)}/comments`, { body: body.length > longest ? `${body.slice(0, longest)}\n\nThe rest is too long to show here.` : body });
  console.log(body);
  if (outcome !== 'clear') process.exitCode = 1;
}

const [command, number] = process.argv.slice(2);
if (command === 'fetch') fetch(number);
else if (command === 'read') await read();
else if (command === 'post' && Number(number) > 0) post(number);
else throw new Error('Say fetch <number>, read or post <number>');

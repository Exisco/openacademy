// Lessons that teachers wrote with their own AI and sent as GitHub issues. No AI runs in here.
//
//   npm run submissions                   what our agents may bring in today, at most five
//   npm run submissions -- take 123       writes the lesson, its exam and its writer's file, and says what to add by hand
//   npm run submissions -- check 123      whether this folder changes only what that lesson may change
//   node scripts/submissions.mjs answer 123   checks one, and answers its writer. GitHub runs it: see .github/workflows/approvals.yml
//   node scripts/submissions.mjs answer       every open one, for what was waiting for something
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { parseArgs } from 'node:util';
import { contributorSchema } from '../src/contributors/format.ts';
import { plannedLessons } from '../src/curriculum/catalogue.ts';
import { topics } from '../src/curriculum/topics.ts';
import { pathOf, readReviewers } from '../src/review/approvals.ts';
import { visible } from '../src/review/corrections.ts';
import { toFiles } from '../src/submit/document.ts';
import { announced, announcement, branchFor, fingerprint, judge, label, latestDocument, readForm, readyLabel, recall, remember, replies, strayFiles } from '../src/submit/issue.ts';
import { openSlots } from '../src/submit/slots.ts';
import { lists, pairs, written } from './curriculum.mjs';
import { all, checkedPreview, git, github, owner, repository } from './github.mjs';

const most = 5;
const { values, positionals: [command = 'list', argument] } = parseArgs({ allowPositionals: true, options: { id: { type: 'string' }, author: { type: 'string' } } });
const number = argument ? Number(argument) : undefined;
if (argument && !(Number.isInteger(number) && number > 0)) throw new Error('Give the number of an issue');

const reviewers = readReviewers(readFileSync('src/review/reviewers.yaml', 'utf8'));
const slots = openSlots({ lists, pairs, written });
const codes = new Set([...plannedLessons.map((p) => p.id), ...lists.flatMap((l) => l.competencies.map((c) => c.id))]);

function open(n) {
  const issue = github('GET', `issues/${n}`);
  const comments = all(`issues/${n}/comments`);
  return { issue, comments, has: (name) => issue.labels.some((l) => l.name === name), ...judge({ issue, comments, slots, known: (code) => codes.has(code), reviewers }), read: fingerprint(latestDocument(issue, comments)) };
}
const openIssues = () => all(`issues?state=open&labels=${encodeURIComponent(label)}`).filter((i) => !i.pull_request).map((i) => i.number).sort((a, b) => a - b);
const pullFor = (n, state) => github('GET', `pulls?state=${state}&head=${owner}:${branchFor(n)}`)[0];

/** Whether somebody we trust let this very text in. The label must be newer than our answer to it. */
function cleared({ issue, comments, read, outcome, has }) {
  const memory = recall(comments);
  if (!has(readyLabel) || !['ready', 'look'].includes(outcome) || memory?.read !== read) return false;
  const labeled = all(`issues/${issue.number}/events`).findLast((e) => e.event === 'labeled' && e.label.name === readyLabel);
  return !!labeled && labeled.created_at >= memory.at;
}

function answer(n) {
  const found = open(n);
  const { issue, comments, has, outcome, problems, read, trusted } = found;
  if (issue.pull_request || !has(label)) return 'not a lesson';
  if (issue.state !== 'open') return 'closed';
  const add = (name) => github('POST', `issues/${n}/labels`, { labels: [name] });
  const drop = (name) => { if (has(name)) github('DELETE', `issues/${n}/labels/${encodeURIComponent(name)}`); };
  const memory = recall(comments);
  if (memory?.read !== read || memory.outcome !== outcome) {
    // A new text needs a new go-ahead, so an older label never covers it.
    drop(readyLabel);
    drop('needs a look');
    github('POST', `issues/${n}/comments`, { body: `${replies[outcome](problems)}\n\n${remember({ read, outcome })}` });
    if (outcome === 'ready') add(readyLabel);
    if (outcome === 'look' || outcome === 'taken') add('needs a look');
    return outcome;
  }
  const last = comments.at(-1);
  if (number && outcome === 'look' && /^\s*\/add\b/i.test(last?.body ?? '') && trusted(last.user?.id)) {
    drop('needs a look');
    add(readyLabel);
    return 'cleared by a confirmed teacher';
  }
  // Words that aren't a new document are for a person to read.
  if (number && last?.user?.id === issue.user.id) {
    add('needs a look');
    return 'the writer said something';
  }
  const pull = pullFor(n, 'open');
  return pull ? announce(n, pull, comments) : `${outcome}, answered before`;
}

/** Shows the writer the preview, once every check is green and the AI check found nothing that must be fixed. */
function announce(n, pull, comments) {
  const { sha } = pull.head;
  if (pull.draft || comments.some((c) => c.user?.login === 'github-actions[bot]' && c.body.includes(announced(sha)))) return 'already announced';
  const paths = all(`pulls/${pull.number}/files`).map((f) => f.filename);
  const stray = strayFiles(paths);
  if (stray.length) {
    github('POST', `issues/${n}/labels`, { labels: ['needs a look'] });
    return `held back: ${stray.join(' ')}`;
  }
  // It can't approve a pull request that also adds the writer's file or a line in the plan, so a comment will do.
  const preview = checkedPreview(pull, 'APPROVED', 'COMMENTED');
  if (!preview) return 'not ready yet';
  const lesson = paths.map((p) => /^src\/content\/lessons\/(.+)\.md$/.exec(p)?.[1]).find(Boolean);
  github('POST', `issues/${n}/comments`, { body: announcement({ lesson, preview, sha, changes: `https://github.com/${repository}/pull/${pull.number}/files` }) });
  return 'announced';
}

const slug = (text) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60).replace(/-$/, '');

/** The writer's file. A name that is already here may be somebody else's, so only a confirmed teacher's own is used without asking. */
function writer({ issue }) {
  const known = reviewers.find((r) => r.githubId === issue.user.id)?.contributor;
  if (known || values.author) return { id: known ?? values.author };
  const { name } = contributorSchema.parse({ name: visible(readForm(issue.body ?? '').name) });
  const id = slug(name);
  if (!id) throw new Error(`Can't make a file name from "${name}". Choose one, make src/content/contributors/<it>.yaml, and add --author <it>.`);
  if (existsSync(`src/content/contributors/${id}.yaml`)) throw new Error(`"${name}" is already a contributor. Ask the owner whether this is the same person. If so, add --author ${id}. If not, ask them for another name.`);
  return { id, file: `name: ${JSON.stringify(name)}\n` };
}

function take(n) {
  const found = open(n);
  if (!cleared(found)) throw new Error(`#${n} isn't ready to add. Run \`npm run submissions\` for the ones that are.`);
  const { issue, found: lesson, slot } = found;
  const id = slot.title ? slot.code : values.id ?? slug(lesson.title);
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id)) throw new Error('Choose the lesson\'s permanent address, in small letters and dashes: --id <it>');
  if (!slot.title && plannedLessons.some((p) => p.id === id)) throw new Error(`"${id}" is another lesson. Choose a different address: --id <it>`);
  const by = writer(found);
  if (!existsSync(`src/content/contributors/${by.id}.yaml`) && !by.file) throw new Error(`There is no contributor "${by.id}".`);
  const plan = { ...slot, id };
  const files = toFiles(lesson, plan, { author: by.id, aiUse: readForm(issue.body ?? '').aiUse ?? 'drafted' });
  const paths = { [pathOf('lesson', plan)]: files.lesson, [pathOf('exam', plan)]: files.exam, ...(by.file && { [`src/content/contributors/${by.id}.yaml`]: by.file }) };
  for (const [path, text] of Object.entries(paths)) {
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, text);
  }
  console.log(`Saved:\n${Object.keys(paths).map((p) => `  ${p}`).join('\n')}\n`);
  if (slot.title) return;
  const near = topics.filter((t) => t.level === slot.level && t.subject === slot.subject);
  console.log(`Now add this lesson to the plan. Its title is the teacher's: ${JSON.stringify(lesson.title)}
- src/curriculum/catalogue.ts, in \`plannedLessons\`: ${slot.level}, ${slot.subject}, id '${id}', term ${slot.term}. It must teach: ${slot.text}
- src/curriculum/competencies.ts, in \`lessonCompetencies\`: '${id}': '${slot.code}',
- src/curriculum/catalogue.ts, in \`lessonTopics\`, with the topic that fits. Add one to src/curriculum/topics.ts if none does:
${near.map((t) => `    '${id}': '${t.id}',   // ${t.title}`).join('\n')}`);
}

function check() {
  const base = git('merge-base', 'origin/main', 'HEAD');
  const paths = [...new Set([...git('diff', '--name-only', '--no-renames', base).split('\n'), ...git('ls-files', '--others', '--exclude-standard').split('\n')])].filter(Boolean);
  const stray = strayFiles(paths);
  console.log(stray.length ? `This may not change here: ${stray.join(', ')}` : 'Only this lesson and its place in the plan changed.');
  process.exitCode = stray.length ? 1 : 0;
}

function list() {
  const work = [];
  for (const n of openIssues()) {
    const found = open(n);
    if (!cleared(found)) { console.log(`#${n} waits: ${found.outcome === 'look' ? 'a person must read it first' : found.outcome === 'ready' ? 'the check on GitHub hasn\'t answered yet' : found.outcome}.`); continue; }
    const pull = pullFor(n, 'all');
    const at = pull && github('GET', `commits/${pull.head.sha}`).commit.committer.date;
    if (pull && (pull.state !== 'open' || at >= recall(found.comments).at)) { console.log(`#${n} already has a pull request, #${pull.number}.`); continue; }
    work.push({ n, ...found, pull });
  }
  for (const { n, slot, pull } of work.slice(0, most)) {
    console.log(`\n== Issue #${n} ==\n${slot.level}, ${slot.subject}, ${slot.language}, ${slot.code}\nBranch: ${branchFor(n)}${pull ? `, which has pull request #${pull.number}. The writer has sent a new version since.` : ', new from main'}\nNext: npm run submissions -- take ${n}`);
  }
  console.log(work.length ? `\n${Math.min(work.length, most)} to bring in${work.length > most ? `, and ${work.length - most} more for tomorrow` : ''}.` : '\nNothing to bring in.');
}

if (command === 'answer') {
  for (const n of number ? [number] : openIssues()) {
    try {
      console.log(`#${n}: ${answer(n)}`);
    } catch (error) {
      // One broken issue must not hold up the others.
      console.error(`#${n}: ${error.stderr || error.stack}`);
      process.exitCode = 1;
    }
  }
} else if (command === 'take' && number) take(number);
else if (command === 'check') check();
else if (command === 'list') list();
else throw new Error('Say list, take <issue> or check <issue>');

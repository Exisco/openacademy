// Looks after teachers' issues, with no AI. GitHub runs it: see .github/workflows/approvals.yml.
//
// - Tells a teacher when the correction they asked for is ready, with a link to its preview.
// - Tells the teacher who wrote a lesson when someone reports a correction to it.
// - Puts teachers' names on the lessons they approved, in a pull request for a person to merge.
// - Labels a report that a person or a confirmed teacher must clear before the AI may act on it.
//
//   node scripts/approvals.mjs 123    one issue
//   node scripts/approvals.mjs        every open one, for what was waiting for something
import { readFileSync, writeFileSync } from 'node:fs';
import { parse } from 'yaml';
import { addReviewer, approvesInComment, decide, fingerprint, labelFor, latestApproval, pathOf, readForm, readReviewers, recall, remember, replies } from '../src/review/approvals.ts';
import { planOf } from '../src/review/ai-check.ts';
import { announced, announcement, askWriter, branchFor, changeAsked, coversPlan, fixProblems, thank, writerAsked } from '../src/review/corrections.ts';
import { all, checkedPreview, fileAt, git, github, owner, repository } from './github.mjs';
import { writerOf } from './writers.mjs';

const main = git('rev-parse', 'HEAD');
const only = process.argv[2] && Number(process.argv[2]);
const mapParts = (parts, make) => Object.fromEntries(parts.map((part) => [part, make(part)]));

/** Our own open pull requests that change what someone reads in these files. Ones from forks don't count, because anyone can open those. */
let ours;
function corrections(plan, parts) {
  ours ??= all('pulls?state=open').filter((p) => p.head.repo?.full_name === repository && !p.head.ref.startsWith('credit/'));
  const paths = parts.map((part) => pathOf(part, plan));
  return ours.filter((pull) => {
    pull.files ??= all(`pulls/${pull.number}/files`).map((f) => f.filename);
    const touched = paths.filter((path) => pull.files.includes(path));
    if (!touched.length) return false;
    git('fetch', '--quiet', 'origin', pull.head.sha);
    return touched.some((path) => {
      const [before, after] = [main, pull.head.sha].map((commit) => fileAt(commit, path));
      return !before || !after || fingerprint(before) !== fingerprint(after);
    });
  });
}

const reviewers = readReviewers(readFileSync('src/review/reviewers.yaml', 'utf8'));
const label = (number, ...labels) => github('POST', `issues/${number}/labels`, { labels });
function unlabel(issue, ...names) {
  for (const { name } of issue.labels) if (names.includes(name)) github('DELETE', `issues/${issue.number}/labels/${encodeURIComponent(name)}`);
}

function handle(number) {
  const issue = github('GET', `issues/${number}`);
  const has = (name) => issue.labels.some((l) => l.name === name);
  if (issue.pull_request || !(has('review') || has('mistake'))) return 'not a review or report';
  const comments = all(`issues/${number}/comments`);
  if (issue.state !== 'open') {
    // "Close with comment" is right beside "Comment", so a teacher can close their review with the approval itself.
    const last = comments.at(-1);
    const slipped = only && has('review') && issue.closed_by?.id === issue.user.id && last?.user?.id === issue.user.id && approvesInComment(last.body ?? '');
    if (!slipped) return 'closed';
    github('PATCH', `issues/${number}`, { state: 'open' });
  }
  const { plan, aboutGame, wantsChanges } = readForm(issue.body ?? '');
  const fix = github('GET', `pulls?state=open&head=${owner}:${branchFor(number)}`)[0];
  const done = [];
  if (fix) done.push(announce({ issue, comments, plan, fix, review: has('review') }));
  // Only for a new issue or comment, so that a label a person took off stays off.
  else if (only && plan && (wantsChanges || has('mistake')) && !has('fix it') && !coversPlan(reviewers, issue.user.id, plan)) {
    const last = comments.at(-1);
    const cleared = last && /^\s*\/fix\b/i.test(last.body ?? '') && coversPlan(reviewers, last.user?.id, plan);
    if (cleared) unlabel(issue, 'needs a look');
    if (cleared || !comments.length) label(number, cleared ? 'fix it' : 'needs a look');
    done.push(cleared ? 'cleared by a confirmed teacher' : 'waits for a go-ahead');
  }
  // The daily run corrects only lessons and exams, so a person answers a report about a game.
  else if (only && !plan && aboutGame && has('mistake') && !comments.length) {
    label(number, 'needs a look');
    done.push('about a game');
  }
  if (!fix && tellWriter(issue, comments)) done.push('told the writer');
  if (has('review')) done.push(approve(issue, comments));
  return done.join(', ') || 'nothing to do';
}

/** Once for each report, unless it is the writer's own. */
function tellWriter(issue, comments) {
  const asked = changeAsked(issue);
  if (typeof asked === 'string' || comments.some((c) => c.user?.login === 'github-actions[bot]' && c.body.includes(writerAsked))) return false;
  const writer = writerOf(asked.plan);
  if (!writer || writer.id === issue.user.id) return false;
  github('POST', `issues/${issue.number}/comments`, { body: askWriter({ login: writer.login, ...asked }) });
  return true;
}

/** Tells the person that their correction can be read, once every check is green and the AI check approved it. */
function announce({ issue, comments, plan, fix, review }) {
  const { sha } = fix.head;
  if (fix.draft || comments.some((c) => c.user?.login === 'github-actions[bot]' && c.body.includes(announced(sha)))) return 'correction already announced';
  git('fetch', '--quiet', 'origin', sha);
  const base = git('merge-base', main, sha);
  const problems = plan ? fixProblems({ plan, paths: all(`pulls/${fix.number}/files`).map((f) => f.filename), before: (path) => fileAt(base, path), after: (path) => fileAt(sha, path) }) : ['No lesson that we know.'];
  if (problems.length) {
    label(issue.number, 'needs a look');
    return `correction held back: ${problems.join(' ')}`;
  }
  const preview = checkedPreview(fix, 'APPROVED');
  if (!preview) return 'correction not ready yet';
  github('POST', `issues/${issue.number}/comments`, { body: announcement({ plan, preview, sha, changes: `https://github.com/${repository}/pull/${fix.number}/files`, review }) });
  unlabel(issue, 'fix it', 'needs a look', 'approved');
  if (review) label(issue.number, 'teacher to check');
  return 'correction announced';
}

/** What an approval leads to. */
function approve(issue, comments) {
  const { number } = issue;
  const approval = latestApproval(issue, comments);
  if (!approval) {
    if (!readForm(issue.body ?? '').unclear) return 'no approval';
    label(number, 'needs a look');
    return 'unclear result';
  }

  const before = recall(comments);
  const saved = before?.at === approval.at ? before : undefined;
  const plan = saved ? planOf(saved.plan) : readForm(issue.body ?? '').plan;
  if (!plan) {
    label(number, 'needs a look');
    return 'no lesson that we know';
  }
  const parts = saved ? Object.keys(saved.read) : approval.parts;
  const open = corrections(plan, parts);
  // After a correction, the teacher read its preview. Otherwise they read the site as it was when they wrote.
  const preview = approval.from === 'comment' && open.length === 1 && git('show', '-s', '--format=%cI', open[0].head.sha);
  const source = preview && new Date(preview) < new Date(approval.at)
    ? open[0].head.sha
    : git('rev-list', '-1', '--first-parent', `--before=${approval.at}`, main);
  const read = saved?.read ?? mapParts(parts, (part) => fingerprint(fileAt(source, pathOf(part, plan)) ?? ''));

  const now = mapParts(parts, (part) => fileAt(main, pathOf(part, plan)));
  const reviewer = reviewers.find((r) => r.githubId === issue.user.id);
  const outcome = decide({ reviewer, plan, read, now, correction: open.length > 0 });
  const pull = outcome === 'credit' ? credit({ issue, plan, now, reviewer, approval }) : open[0]?.number;
  if (outcome === 'credit' && !pull) return 'already done';

  if (saved?.outcome !== outcome) {
    github('POST', `issues/${number}/comments`, { body: `${replies[outcome](pull)}\n\n${remember({ at: approval.at, plan: plan.id, read, outcome })}` });
    unlabel(issue, ...['needs a look', 'teacher to check', 'approved'].filter((name) => name !== labelFor[outcome]));
    label(number, labelFor[outcome]);
    // Shows the person who merges that the teacher agrees with this correction.
    if (outcome === 'waiting' && open.length === 1) label(open[0].number, 'approved');
  }
  return outcome;
}

/** Opens or renews the pull request that adds the name. Gives its number, or nothing if there is nothing left to add. */
function credit({ issue, plan, now, reviewer, approval }) {
  const { number } = issue;
  // They also get thanks for the corrections they asked for here, now that those are on the site.
  const changed = new Set(github('GET', `pulls?state=all&head=${owner}:${branchFor(number)}`).filter((p) => p.merged_at)
    .flatMap((p) => all(`pulls/${p.number}/files`).map((f) => f.filename)));
  const helped = Object.keys(now).filter((part) => changed.has(pathOf(part, plan)))
    .map((part) => ({ lesson: plan.id, part, did: 'asked-for-changes', date: issue.created_at.slice(0, 10), issue: number }));
  const profile = `src/content/contributors/${reviewer.contributor}.yaml`;
  const person = readFileSync(profile, 'utf8');
  const wanted = Object.entries(now)
    .map(([part, text]) => ({ path: pathOf(part, plan), before: text, after: addReviewer(text, reviewer.contributor, approval.at.slice(0, 10)) }))
    .concat({ path: profile, before: person, after: thank(person, helped) })
    .filter(({ before, after }) => before !== after);
  if (!wanted.length) return undefined;

  const branch = `credit/issue-${number}`;
  const pulls = github('GET', `pulls?state=all&head=${owner}:${branch}`);
  const current = pulls.find((p) => p.state === 'open');
  // Someone closed it without merging after this approval, so they decided against it.
  if (!current && pulls.some((p) => !p.merged_at && p.closed_at > approval.at)) return undefined;
  if (current) {
    git('fetch', '--quiet', 'origin', current.head.sha);
    if (wanted.every(({ path, after }) => fileAt(current.head.sha, path) === after)) return current.number;
  }

  const { name } = parse(person);
  const what = Object.keys(now).map((part) => (part === 'exam' ? 'practice exam' : part)).join(' and ');
  const title = `Add ${name} as a reviewer of "${plan.title}"`;
  git('checkout', '--quiet', '--force', '-B', branch, main);
  try {
    for (const { path, after } of wanted) writeFileSync(path, after);
    git('add', ...wanted.map((w) => w.path));
    git('-c', 'user.name=github-actions[bot]', '-c', 'user.email=41898282+github-actions[bot]@users.noreply.github.com', 'commit', '--quiet', '-m', `${title}\n\nApproved in #${number}.`);
    git('push', '--quiet', '--force', 'origin', `HEAD:refs/heads/${branch}`);
  } finally {
    git('checkout', '--quiet', '--force', '--detach', main);
  }
  if (current) return current.number;
  // The issue stays open if the teacher asked for changes to the other part.
  const { checked } = readForm(issue.body ?? '');
  const link = checked.every((part) => part in now) ? 'Closes' : 'Part of';
  return github('POST', 'pulls', {
    title, head: branch, base: 'main',
    body: `${name} is a confirmed reviewer and approved the ${what} in #${number}. This adds their name and the date${helped.length ? ', thanks them on their page for the correction they asked for,' : ','} and changes nothing else.\n\nGitHub starts the checks once you press **Approve workflows to run**. Then merge it.\n\n${link} #${number}`,
  }).number;
}

const numbers = only ? [only] : ['review', 'mistake'].flatMap((name) => all(`issues?state=open&labels=${name}`)).filter((i) => !i.pull_request).map((i) => i.number);
if (numbers.some((n) => !Number.isInteger(n) || n < 1)) throw new Error('Give the number of an issue');
for (const number of numbers) {
  try {
    console.log(`#${number}: ${handle(number)}`);
  } catch (error) {
    // One broken issue must not hold up the others.
    console.error(`#${number}: ${error.stderr || error.stack}`);
    process.exitCode = 1;
  }
}

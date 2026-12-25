// Puts teachers' names on the lessons they approved, in a pull request for a person to merge.
// GitHub runs it: see .github/workflows/approvals.yml, and src/review/approvals.ts for what counts.
//
//   node scripts/approvals.mjs 123    one review issue
//   node scripts/approvals.mjs        every open one, for approvals that were waiting for something
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { parse } from 'yaml';
import { addReviewer, decide, fingerprint, labelFor, latestApproval, pathOf, readForm, readReviewers, recall, remember, replies } from '../src/review/approvals.ts';
import { planOf } from '../src/review/ai-check.ts';

const repository = process.env.GITHUB_REPOSITORY;
if (!repository) throw new Error('Set GITHUB_REPOSITORY, such as Exisco/openacademy');
const [owner] = repository.split('/');

function github(method, path, body) {
  const out = execFileSync('gh', ['api', '-X', method, `repos/${repository}/${path}`, ...(body ? ['--input', '-'] : [])], { encoding: 'utf8', input: body && JSON.stringify(body), maxBuffer: 64 * 1024 * 1024 });
  return out ? JSON.parse(out) : undefined;
}
function all(path) {
  const found = [];
  for (let page = 1; ; page++) {
    const next = github('GET', `${path}${path.includes('?') ? '&' : '?'}per_page=100&page=${page}`);
    found.push(...next);
    if (next.length < 100) return found;
  }
}
const git = (...args) => execFileSync('git', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
/** A file as it is in a commit, or nothing if it isn't there. */
function fileAt(commit, path) {
  try {
    return execFileSync('git', ['show', `${commit}:${path}`], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
  } catch {
    return undefined;
  }
}
const main = git('rev-parse', 'HEAD');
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

function handle(number) {
  const issue = github('GET', `issues/${number}`);
  if (issue.pull_request || issue.state !== 'open' || !issue.labels.some((l) => l.name === 'review')) return 'not an open review';
  const comments = all(`issues/${number}/comments`);
  const approval = latestApproval(issue, comments);
  if (!approval) {
    if (!readForm(issue.body ?? '').unclear) return 'no approval';
    github('POST', `issues/${number}/labels`, { labels: ['needs a look'] });
    return 'unclear result';
  }

  const before = recall(comments);
  const saved = before?.at === approval.at ? before : undefined;
  const plan = saved ? planOf(saved.plan) : readForm(issue.body ?? '').plan;
  if (!plan) {
    github('POST', `issues/${number}/labels`, { labels: ['needs a look'] });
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
  const reviewer = readReviewers(readFileSync('src/review/reviewers.yaml', 'utf8')).find((r) => r.githubId === issue.user.id);
  const outcome = decide({ reviewer, plan, read, now, correction: open.length > 0 });
  const pull = outcome === 'credit' ? credit({ number, plan, now, reviewer, approval }) : open[0]?.number;
  if (outcome === 'credit' && !pull) return 'already done';

  if (saved?.outcome !== outcome) {
    github('POST', `issues/${number}/comments`, { body: `${replies[outcome](pull)}\n\n${remember({ at: approval.at, plan: plan.id, read, outcome })}` });
    for (const { name } of issue.labels) {
      if (['needs a look', 'teacher to check', 'approved'].includes(name) && name !== labelFor[outcome]) github('DELETE', `issues/${number}/labels/${encodeURIComponent(name)}`);
    }
    github('POST', `issues/${number}/labels`, { labels: [labelFor[outcome]] });
  }
  return outcome;
}

/** Opens or renews the pull request that adds the name. Gives its number, or nothing if there is nothing left to add. */
function credit({ number, plan, now, reviewer, approval }) {
  const wanted = Object.entries(now)
    .map(([part, text]) => ({ path: pathOf(part, plan), before: text, after: addReviewer(text, reviewer.contributor, approval.at.slice(0, 10)) }))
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

  const { name } = parse(readFileSync(`src/content/contributors/${reviewer.contributor}.yaml`, 'utf8'));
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
  const { checked } = readForm(github('GET', `issues/${number}`).body ?? '');
  const link = checked.every((part) => part in now) ? 'Closes' : 'Part of';
  return github('POST', 'pulls', {
    title, head: branch, base: 'main',
    body: `${name} is a confirmed reviewer and approved the ${what} in #${number}. This adds their name and the date, and changes nothing else.\n\nGitHub starts the checks once you press **Approve workflows to run**. Then merge it.\n\n${link} #${number}`,
  }).number;
}

const numbers = process.argv[2] ? [Number(process.argv[2])] : all('issues?state=open&labels=review').filter((i) => !i.pull_request).map((i) => i.number);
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

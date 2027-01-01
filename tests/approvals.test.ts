/** Whose approval counts, and what the script then does. The second half runs it on a small copy, with a stand-in for GitHub. */
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { parse } from 'yaml';
import { addReviewer, approve, inGame, latestApproval, pathOf, questions, readForm, readReviewers, type Reviewer } from '../src/review/approvals';
import { planOf } from '../src/review/ai-check';

const template = parse(readFileSync('.github/ISSUE_TEMPLATE/2-review.yml', 'utf8')) as { body: { id?: string; attributes: { label?: string; options?: string[] } }[] };
const field = (id: string) => template.body.find((f) => f.id === id)!.attributes;
const sendBack = 'Send back: something needs changes';
const onlyLesson = 'I checked only the lesson';
/** What GitHub makes of the form. */
const form = (lesson = approve, exam = approve, which = 'Count to 100, Grade 1 (/lessons/count-to-100/)', changes = '_No response_') =>
  `### ${field('lesson').label}\n\n${which}\n\n### ${field('lesson-result').label}\n\n${lesson}\n\n### ${field('exam-result').label}\n\n${exam}\n\n### ${field('changes').label}\n\n${changes}`;
const plan = planOf('count-to-100');
const paths = { lesson: pathOf('lesson', plan), exam: pathOf('exam', plan) };

describe('the list of confirmed teachers', () => {
  const list = readReviewers(readFileSync('src/review/reviewers.yaml', 'utf8'));
  it('names only people who have a contributor file', () => {
    for (const { contributor } of list) expect(existsSync(`src/content/contributors/${contributor}.yaml`), contributor).toBe(true);
  });
  it('refuses an AI, a team and anything private', () => {
    for (const { contributor } of list) expect(parse(readFileSync(`src/content/contributors/${contributor}.yaml`, 'utf8'))).not.toMatchObject({ ai: true });
    expect(() => readReviewers('- { github: ana, githubId: 7, contributor: ana, levels: [grade-1], subjects: [mathematics], languages: [en], school: X }')).toThrow();
  });
});

describe('the review form', () => {
  it('still asks what the script reads', () => {
    expect([field('lesson').label, field('lesson-result').label, field('exam-result').label, field('changes').label]).toEqual(Object.values(questions));
    expect(readForm(form())).toMatchObject({ plan, checked: ['lesson', 'exam'], approved: ['lesson', 'exam'], unclear: false });
    expect(readForm(form(sendBack, onlyLesson))).toMatchObject({ plan, checked: ['lesson'], approved: [], unclear: false });
    for (const site of ['https://mulat.ph', 'https://openacademy.ian-09e.workers.dev'])
      expect(readForm(form(approve, approve, `${site}/fil/lessons/count-to-100/`).replace(/\n/g, '\r\n')).plan).toBe(plan);
    for (const { options } of [field('lesson-result'), field('exam-result')]) if (options) expect(options).toEqual(expect.arrayContaining([approve, sendBack]));
    expect(readForm(form(approve, approve, 'the one on counting')).plan).toBeUndefined();
  });
  it.each([
    ['Approve once the typo is fixed', approve, undefined], ['approved?', approve, undefined], ['Not approve', approve, undefined], ['Aprubado', approve, undefined],
    ['', '', undefined], [approve, 'maybe', undefined], [approve, approve, 'Fix the last example.'],
  ])('takes no approval from an unclear answer: "%s", "%s", %s', (lesson, exam, changes) => {
    expect(readForm(form(lesson, exam, undefined, changes))).toMatchObject({ approved: [], unclear: true });
  });
  it('takes "Approve" by itself, and an approval beside a part that is sent back', () => {
    expect(readForm(form('approve', 'Approve.')).approved).toEqual(['lesson', 'exam']);
    expect(readForm(form(approve, sendBack, undefined, 'Question 3 has two answers.'))).toMatchObject({ approved: ['lesson'], unclear: false });
  });
  it('counts /approve only from its own writer', () => {
    const issue = { body: form(sendBack, onlyLesson), created_at: '1', user: { id: 7, login: 'ana' } };
    const comment = (id: number, body: string) => ({ body, created_at: '2', user: { id, login: 'someone' } });
    expect(latestApproval(issue, [comment(7, 'I will /approve later')])).toBeUndefined();
    expect(latestApproval(issue, [comment(8, '/approve')])).toBeUndefined();
    expect(latestApproval(issue, [comment(7, '/approve, thank you')])).toEqual({ at: '2', from: 'comment', parts: ['lesson'] });
    for (const yes of ['Approve', ' approve. ', 'APPROVE!\n']) expect(latestApproval(issue, [comment(7, yes)])?.parts).toEqual(['lesson']);
    for (const no of ['Approve once the typo is fixed', 'Approve?', 'I can\'t approve', '> Approve']) expect(latestApproval(issue, [comment(7, no)])).toBeUndefined();
  });
});

describe('adding a name', () => {
  it.each(Object.values(paths))('changes only the reviewers in %s', (path) => {
    const file = readFileSync(path, 'utf8').replace(/^review:\n(?: .*\n)+/m, 'review:\n  status: pending\n');
    const once = addReviewer(file, 'ana', '2027-01-15');
    expect(once).toBe(file.replace('  status: pending\n', '  status: approved\n  reviewers:\n    - id: ana\n      date: 2027-01-15\n'));
    expect(addReviewer(once, 'ana', '2027-01-15')).toBe(once);
    expect(addReviewer(once, 'ben', '2027-02-01')).toBe(once.replace('2027-01-15\n', '2027-01-15\n    - id: ben\n      date: 2027-02-01\n'));
    expect(addReviewer(once, 'ana', '2027-02-01')).toBe(once.replace('2027-01-15', '2027-02-01'));
  });
});

describe('the script', { timeout: 30_000 }, () => {
  const ana: Reviewer = { github: 'ana-gh', githubId: 7, contributor: 'ana', levels: ['grade-1'], subjects: ['mathematics'], languages: ['en'] };
  const at = (minute: number) => new Date(Date.UTC(2027, 0, 15, 8, minute)).toISOString().replace('.000', '');
  let folder: string;
  const inRepo = (path: string) => join(folder, 'repo', path);
  const git = (minute: number, ...args: string[]) => execFileSync('git', ['-c', 'user.name=Test', '-c', 'user.email=test@example.org', ...args], {
    cwd: inRepo('.'), encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], env: { ...process.env, GIT_COMMITTER_DATE: at(minute), GIT_AUTHOR_DATE: at(minute) },
  }).trim();
  const edit = (path: string, change: (text: string) => string) => writeFileSync(inRepo(path), change(readFileSync(inRepo(path), 'utf8')));
  /** The stand-in keeps GitHub's side in one file. */
  const state = () => JSON.parse(readFileSync(join(folder, 'state.json'), 'utf8'));
  const setState = (change: (s: any) => void) => { const s = state(); change(s); writeFileSync(join(folder, 'state.json'), JSON.stringify(s)); };
  const run = () => execFileSync('node', ['scripts/approvals.mjs', '1'], {
    cwd: inRepo('.'), encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], env: { ...process.env, GITHUB_REPOSITORY: 'o/r', PATH: `${folder}:${process.env.PATH}`, STATE: join(folder, 'state.json') },
  }).trim();
  const confirm = (list: Reviewer[]) => writeFileSync(inRepo('src/review/reviewers.yaml'), JSON.stringify(list));
  const publish = (minute: number) => { git(minute, 'commit', '--quiet', '-am', 'Change'); git(minute, 'branch', '--force', 'main', 'HEAD'); };
  const send = (body: string, minute = 10) => setState((s) => { s.issue = { number: 1, state: 'open', body, created_at: at(minute), user: { id: 7, login: 'ana-gh' }, labels: [{ name: 'review' }] }; });
  const say = (body: string, minute: number, id = 7) => setState((s) => s.comments.push({ body, created_at: at(minute), user: { id, login: 'ana-gh' } }));
  const credited = (part: 'lesson' | 'exam') => git(0, 'show', `refs/remotes/origin/credit/issue-1:${paths[part]}`).includes('- id: ana');
  const labels = () => state().issue.labels.map((l: { name: string }) => l.name);

  beforeAll(() => {
    folder = mkdtempSync(join(tmpdir(), 'approvals-'));
    writeFileSync(join(folder, 'gh'), `#!/usr/bin/env node
const { readFileSync, writeFileSync } = require('node:fs');
const s = JSON.parse(readFileSync(process.env.STATE));
const [, method, path] = process.argv.slice(2).filter((a) => a !== '-X' && a !== '--input' && a !== '-');
const body = method === 'GET' || method === 'DELETE' ? undefined : JSON.parse(readFileSync(0));
const bot = { id: 1, login: 'github-actions[bot]' };
const route = method + ' ' + path.replace('repos/o/r/', '');
let out;
if (route === 'GET issues/1') out = s.issue;
else if (route.startsWith('GET issues/1/comments')) out = s.comments;
else if (route === 'PATCH issues/1') out = Object.assign(s.issue, body);
else if (route === 'POST issues/1/comments') s.comments.push(out = { ...body, user: bot, created_at: 'later' });
else if (route === 'POST issues/1/labels') out = s.issue.labels = [...new Set([...s.issue.labels.map((l) => l.name), ...body.labels])].map((name) => ({ name }));
else if (route.startsWith('DELETE issues/1/labels/')) out = s.issue.labels = s.issue.labels.filter((l) => l.name !== decodeURIComponent(route.split('/').pop()));
else if (route.startsWith('GET pulls?state=open&head=o:')) out = s.pulls.filter((p) => p.state === 'open' && p.head.ref === route.split('head=o:')[1]);
else if (route.startsWith('GET commits?')) out = [{ sha: 'video' }, { sha: 'added' }];
else if (/^GET commits\\/(video|added)\\/pulls/.test(route)) out = route.includes('added') ? s.cameIn ?? [] : [];
else if (route === 'GET issues/12') out = { user: { id: 5, login: 'ben-gh' } };
else if (/^GET pulls\\/\\d+\\/reviews/.test(route)) out = s.reviews ?? [];
else if (/^GET commits\\/.+\\/check-runs/.test(route)) out = { check_runs: s.runs ?? [] };
else if (/^GET issues\\/\\d+\\/comments/.test(route)) out = s.pullComments ?? [];
else if (/^POST issues\\/\\d+\\/labels/.test(route)) out = s.pullLabels = body.labels;
else if (route.startsWith('GET pulls?state=open')) out = s.pulls.filter((p) => p.state === 'open');
else if (route.startsWith('GET pulls?state=all&head=o:')) out = s.pulls.filter((p) => p.head.ref === route.split('head=o:')[1]);
else if (/^GET pulls\\/\\d+\\/files/.test(route)) out = s.pulls.find((p) => p.number === +route.split('/')[1].split('/')[0]).changed.map((filename) => ({ filename }));
else if (route === 'POST pulls') s.pulls.push(out = { ...body, number: 50, state: 'open', head: { ref: body.head, sha: 'refs/heads/' + body.head, repo: { full_name: 'o/r' } }, changed: [] });
else { console.error('No such route: ' + route); process.exit(1); }
writeFileSync(process.env.STATE, JSON.stringify(s));
console.log(JSON.stringify(out));
`, { mode: 0o755 });
  });
  afterAll(() => rmSync(folder, { recursive: true, force: true }));
  beforeEach(() => {
    rmSync(inRepo('.'), { recursive: true, force: true });
    mkdirSync(inRepo('src'), { recursive: true });
    for (const path of ['package.json', 'scripts/approvals.mjs', 'scripts/github.mjs', 'scripts/writers.mjs', 'src/config', 'src/review', 'src/submit', 'src/contributors', 'src/curriculum', 'src/lessons', 'src/exams', 'src/content/contributors', ...Object.values(paths)]) cpSync(path, inRepo(path), { recursive: true });
    symlinkSync(join(process.cwd(), 'node_modules'), inRepo('node_modules'));
    for (const path of Object.values(paths)) edit(path, (text) => text.replace(/^review:\n(?: .*\n)+/m, 'review:\n  status: pending\n'));
    writeFileSync(inRepo('src/content/contributors/ana.yaml'), 'name: Teacher Ana\n');
    writeFileSync(inRepo('.gitignore'), 'node_modules\n');
    confirm([ana]);
    git(0, 'init', '--quiet', '-b', 'main');
    git(0, 'remote', 'add', 'origin', '.');
    git(0, 'add', '.');
    git(0, 'commit', '--quiet', '-m', 'Start');
    git(0, 'checkout', '--quiet', '--detach');
    writeFileSync(join(folder, 'state.json'), JSON.stringify({ issue: null, comments: [], pulls: [] }));
  });

  it('puts a confirmed teacher\'s name on the lesson and the exam, once', () => {
    send(form());
    expect(run()).toBe('#1: credit');
    expect([credited('lesson'), credited('exam')]).toEqual([true, true]);
    expect(git(0, 'diff', '--name-only', 'main', 'credit/issue-1').split('\n').sort()).toEqual(Object.values(paths).sort());
    expect(state().pulls[0]).toMatchObject({ title: 'Add Teacher Ana as a reviewer of "Count to 100"', body: expect.stringContaining('Closes #1') });
    expect(labels()).toEqual(['review', 'approved']);
    const before = git(0, 'rev-parse', 'credit/issue-1');
    expect(run()).toBe('#1: credit');
    expect([state().comments.length, state().pulls.length, git(0, 'rev-parse', 'credit/issue-1')]).toEqual([1, 1, before]);
  });

  it('adds only the part that was approved, and keeps the issue open for the other', () => {
    send(form(approve, sendBack));
    expect(run()).toBe('#1: credit');
    expect([credited('lesson'), credited('exam')]).toEqual([true, false]);
    expect(state().pulls[0].body).toContain('Part of #1');
  });

  it('remembers what an unknown teacher approved until they are confirmed', () => {
    confirm([]);
    send(form());
    expect(run()).toBe('#1: unconfirmed');
    expect([state().pulls, labels()]).toEqual([[], ['review', 'needs a look']]);
    confirm([ana]);
    expect(run()).toBe('#1: credit');
    expect(labels()).toEqual(['review', 'approved']);
  });

  it('leaves an unclear result to a person', () => {
    send(form('Approve once the typo is fixed'));
    expect(run()).toBe('#1: unclear result');
    expect([state().pulls, state().comments, labels()]).toEqual([[], [], ['review', 'needs a look']]);
  });

  it('knows a person by their number, not by a username that someone else can take', () => {
    confirm([{ ...ana, githubId: 8 }]);
    send(form());
    expect(run()).toBe('#1: unconfirmed');
  });

  it('asks a person to look when the lesson is outside what the teacher checks, or is their own', () => {
    confirm([{ ...ana, levels: ['grade-2'] }]);
    send(form());
    expect(run()).toBe('#1: scope');
    confirm([ana]);
    edit(paths.lesson, (text) => text.replace('author: mulat', 'author: ana'));
    publish(1);
    setState((s) => { s.comments = []; });
    expect(run()).toBe('#1: writer');
    expect(state().pulls).toEqual([]);
  });

  it('asks the teacher to read again when the text changed, but not for a new video', () => {
    edit(paths.lesson, (text) => text.replace('\n---\n', '\nyoutube: "r4nb2yLy4h4"\n---\n'));
    publish(20);
    send(form());
    expect(run()).toBe('#1: credit');

    edit(paths.lesson, (text) => `${text}\nMore words.\n`);
    publish(30);
    expect(run()).toBe('#1: changed');
    say('/approve', 40);
    expect(run()).toBe('#1: credit');
  });

  it('waits for the correction whose preview the teacher approved', () => {
    git(15, 'checkout', '--quiet', '-b', 'fix');
    edit(paths.lesson, (text) => `${text}\nCorrected words.\n`);
    git(15, 'commit', '--quiet', '-am', 'Fix');
    git(15, 'checkout', '--quiet', '--detach', 'main');
    setState((s) => s.pulls.push({ number: 40, state: 'open', head: { ref: 'fix', sha: 'refs/heads/fix', repo: { full_name: 'o/r' } }, changed: [paths.lesson] }));
    send(form(sendBack, onlyLesson));
    expect(run()).toBe('#1: no approval');
    say('/approve', 20, 8);
    expect(run()).toBe('#1: no approval');
    say('/approve', 21);
    expect(run()).toBe('#1: waiting');
    expect(state().comments.at(-1).body).toContain('#40');

    git(25, 'checkout', '--quiet', '--detach', 'fix');
    git(25, 'branch', '--force', 'main', 'HEAD');
    setState((s) => { s.pulls[0].state = 'closed'; });
    expect(run()).toBe('#1: credit');
    expect(credited('lesson')).toBe(true);
  });

  it('announces a correction once it is checked, and only if it changes nothing else', () => {
    git(15, 'checkout', '--quiet', '-b', 'claude/review-1');
    edit(paths.lesson, (text) => `${text}\nCorrected words.\n`);
    git(15, 'commit', '--quiet', '-am', 'Fix');
    git(15, 'branch', '--force', 'keep');
    const sha = git(15, 'rev-parse', 'HEAD');
    git(15, 'checkout', '--quiet', '--detach', 'main');
    send(form(sendBack, onlyLesson));
    setState((s) => {
      s.pulls.push({ number: 40, state: 'open', head: { ref: 'claude/review-1', sha, repo: { full_name: 'o/r' } }, changed: [paths.lesson, 'package.json'] });
      s.pullComments = [{ user: { login: 'cloudflare-workers-and-pages[bot]' }, body: `<a href="https://abc-openacademy.example.workers.dev">Preview</a></td><td>${sha.slice(0, 7)}</td>` }];
      s.runs = [{ name: 'All checks', conclusion: 'success' }, { name: 'AI lesson check', conclusion: null }];
    });
    expect(run()).toContain('held back');
    setState((s) => { s.pulls[0].changed = [paths.lesson]; });
    expect(run()).toContain('not ready yet');
    setState((s) => { s.runs[1].conclusion = 'success'; });
    expect(run()).toContain('not ready yet');
    setState((s) => { s.reviews = [{ user: { login: 'github-actions[bot]' }, state: 'APPROVED', body: '## AI check: approved', commit_id: sha }]; });
    expect(run()).toContain('correction announced');
    expect(state().comments.at(-1).body).toContain('https://abc-openacademy.example.workers.dev/lessons/count-to-100/');
    expect(labels()).toEqual(['review', 'teacher to check']);
    expect(run()).toContain('already announced');

    say('/approve', 20);
    expect(run()).toContain('waiting');
    expect([state().pullLabels, labels()]).toEqual([['approved'], ['review', 'approved']]);
  });

  it('lets only a confirmed teacher clear a report from someone else', () => {
    send(form(sendBack, onlyLesson));
    setState((s) => { s.issue.user.id = 9; s.issue.labels = [{ name: 'mistake' }]; });
    expect(run()).toBe('#1: waits for a go-ahead');
    expect(labels()).toEqual(['mistake', 'needs a look']);
    say('/fix', 20, 9);
    run();
    expect(labels()).toEqual(['mistake', 'needs a look']);
    say('/fix', 21, 7);
    run();
    expect(labels()).toEqual(['mistake', 'fix it']);
  });

  it('knows the choice for a game in the form for a mistake', () => {
    const { body } = parse(readFileSync('.github/ISSUE_TEMPLATE/1-mistake.yml', 'utf8')) as { body: { attributes: { label?: string; options?: string[] } }[] };
    expect(body.find((f) => f.attributes.label === inGame.question)!.attributes.options).toContain(inGame.answer);
  });

  it.each([['Make It Squeak!', inGame.answer], ['Make It Squeak! (/games/washing-the-dishes/)', 'Somewhere else']])('asks a person to look at a report about a game: %s, %s', (game, where) => {
    send(`### Which lesson?\n\n${game}\n\n### Where is the mistake?\n\n${where}`);
    setState((s) => { s.issue.labels = [{ name: 'mistake' }]; });
    expect(run()).toBe('#1: about a game');
    expect(labels()).toEqual(['mistake', 'needs a look']);
  });

  it('tells the teacher who wrote the lesson once, unless they report it themselves', () => {
    const cameIn = (repo: string) => setState((s) => { s.cameIn = [{ merged_at: at(1), head: { ref: 'claude/lesson-12', repo: { full_name: repo } } }]; });
    cameIn('o/r');
    send(form(sendBack, onlyLesson));
    expect(run()).toBe('#1: no approval');
    edit(paths.lesson, (text) => text.replace('author: mulat', 'author: ben'));
    writeFileSync(inRepo('src/content/contributors/ben.yaml'), 'name: Teacher Ben\n');
    git(1, 'add', '.');
    publish(1);
    cameIn('stranger/r');
    expect(run()).toBe('#1: no approval');
    cameIn('o/r');
    expect(run()).toBe('#1: told the writer, no approval');
    expect(state().comments).toEqual([expect.objectContaining({ body: expect.stringMatching(/^@ben-gh, /) })]);
    expect(run()).toBe('#1: no approval');
    setState((s) => { s.comments = []; s.issue.user = { id: 5, login: 'ben-gh' }; });
    expect(run()).toBe('#1: waits for a go-ahead, no approval');
    expect(state().comments).toEqual([]);
  });

  it('also thanks a teacher for a correction they asked for, once it is on the site', () => {
    send(form(sendBack, onlyLesson));
    say('/approve', 20);
    const profile = () => git(0, 'show', 'credit/issue-1:src/content/contributors/ana.yaml');
    setState((s) => { s.pulls.push({ number: 40, state: 'closed', merged_at: null, closed_at: at(1), head: { ref: 'claude/review-1' }, changed: [paths.lesson] }); });
    run();
    expect(profile()).toBe('name: Teacher Ana');
    setState((s) => { s.pulls[0].merged_at = at(1); });
    run();
    expect(profile()).toBe(`name: Teacher Ana\nhelped:\n  - lesson: count-to-100\n    part: lesson\n    did: asked-for-changes\n    date: ${at(10).slice(0, 10)}\n    issue: 1`);
    expect(credited('lesson')).toBe(true);
  });

  it('counts an approval that closed the issue, but leaves an issue alone that we closed', () => {
    send(form(sendBack, onlyLesson));
    say('/approve', 20);
    setState((s) => { Object.assign(s.issue, { state: 'closed', closed_by: { id: 1 } }); });
    expect(run()).toBe('#1: closed');
    expect([state().issue.state, state().pulls]).toEqual(['closed', []]);
    setState((s) => { s.issue.closed_by.id = 7; });
    expect(run()).toBe('#1: credit');
    expect([state().issue.state, credited('lesson')]).toEqual(['open', true]);

    setState((s) => { s.issue.state = 'closed'; });
    say('Thank you!', 30);
    expect(run()).toBe('#1: closed');
  });

  it('ignores a pull request from a fork, and one that a person closed stays closed', () => {
    setState((s) => s.pulls.push({ number: 41, state: 'open', head: { ref: 'fix', sha: 'nothing', repo: { full_name: 'other/r' } }, changed: [paths.lesson] }));
    send(form());
    expect(run()).toBe('#1: credit');
    setState((s) => Object.assign(s.pulls[1], { state: 'closed', merged_at: null, closed_at: at(50) }));
    expect(run()).toBe('#1: already done');
  });
});

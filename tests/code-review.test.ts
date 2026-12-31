import { spawnSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';
import { matchesGlob } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parse } from 'yaml';
import { attentionPrompt, codeIn, commitNote, fitting, fixPrompt, isLessonWork, joinSame, largeChange, lastSeen, matchFixes, mayMerge, mergesByItself, needsBrowser, notStarted, onlyListed, owner, personReasons, readFindings, readNumstat, report, stillPrompt, unsettled, verdict, whichStill, type CheckRun, type Finding, type Outcome, type Review } from '../src/review/code-review';

const finding: Finding = { file: 'src/pages/about.astro', line: 3, severity: 'Important', summary: 'Breaks for @someone in `<a>` tags.', failure_scenario: 'A <b> tap does nothing.' };
const clean: Outcome = { fixed: [], disputed: [], open: [], person: [] };
const small = [{ path: 'src/pages/about.astro', lines: 10 }];

describe('which files the code review reads', () => {
  it('leaves lessons, recordings, videos and posts alone, but not the code that makes them', () => {
    const code = ['src/lessons/scenes.ts', 'scripts/full/kit.js', 'scripts/thumbnail/look.css', 'scripts/posts/kit.mjs', 'README.md'];
    expect(codeIn(['src/content/lessons/grade-1/mathematics/count-to-100.md', 'public/voice/1.mp3', 'src/curriculum/catalogue.ts', 'scripts/full/talas-snack.js', 'scripts/posts/ang-bibe-ni-abe.md', 'scripts/video-dates.json', ...code])).toEqual(code);
  });
  it('has a new game played in a browser, but not a new lesson', () => {
    expect(needsBrowser(['src/content/lessons/grade-1/mathematics/count-to-100.md', 'public/voice/1.mp3'])).toBe(false);
    for (const path of ['src/content/games/new-game.yaml', 'public/voice/games/1.mp3', 'src/games/engine/play.ts']) expect(needsBrowser([path]), path).toBe(true);
  });
  it('starts the workflow for the same files', () => {
    const { paths } = parse(readFileSync('.github/workflows/code-review.yml', 'utf8')).on.pull_request as { paths: string[] };
    // The last pattern that fits decides, as on GitHub, where ** takes in names that start with a dot.
    const starts = (path: string) => !paths.findLast((p) => matchesGlob(path.replace(/^\./, ''), p.replace(/^!/, '')))!.startsWith('!');
    const files = ['src', 'scripts', 'tests', 'docs', 'migrations', '.github'].flatMap((folder) => readdirSync(folder, { recursive: true, withFileTypes: true }).filter((f) => f.isFile()).map((f) => `${f.parentPath}/${f.name}`));
    for (const path of [...files, 'package.json', 'public/voice/1.mp3', 'public/_headers']) expect(starts(path), path).toBe(!isLessonWork(path));
  });
  it('counts lines, also for pictures and names with spaces', () => {
    expect(readNumstat('3\t2\tsrc/a b.ts\0-\t-\tpublic/x.png\0')).toEqual([{ path: 'src/a b.ts', lines: 5 }, { path: 'public/x.png', lines: 0, binary: true }]);
  });
  it('names the workflows that GitHub does not start for the fixes', () => {
    expect(notStarted(['src/pages/about.astro', 'src/content/contributors/mulat.yaml'])).toEqual([]);
    expect(notStarted(['scripts/full/kit.js', 'src/content/exams/grade-1/mathematics/count-to-100.yaml'])).toEqual(['AI lesson check', 'Lesson video']);
    for (const path of ['src/content/games/new-game.yaml', 'src/games/voice.ts', 'src/games/format.ts', 'scripts/game-voice.mjs', 'scripts/record-voice.mjs']) expect(notStarted([path]), path).toEqual(['Game voice']);
    expect(report({ ...clean, person: ['Lessons'], notStarted: ['Lesson video'] })).toContain('did not start **Lesson video**');
  });
});

describe('what a person must merge', () => {
  it('lets small changes to pages, looks, tests and documents through', () => {
    expect(personReasons(['src/pages/about.astro', 'src/components/Icon.astro', 'src/styles/global.css', 'tests/site/build.test.ts', 'tests/browser/lesson.spec.ts', 'docs/DESIGN.md', 'src/lessons/scenes.ts'].map((path) => ({ path, lines: 10 })), owner)).toEqual([]);
  });
  it.each(['src/api/auth.ts', 'src/teachers/x.ts', 'src/usage/count.ts', 'src/newsletter/resend.ts', 'src/config/contact.ts', 'src/pages/new-lessons.astro', 'scripts/newsletter.mjs', 'tests/site/new-lessons.test.ts', 'tests/newsletter.test.ts', 'src/review/reviewers.yaml', 'src/review/approvals.ts', 'src/review/corrections.ts', 'src/submit/issue.ts', 'src/exams/device-memory.ts', 'src/pages/teachers.astro', 'scripts/writers.mjs', 'tests/site/teachers.test.ts', 'tests/site/count.test.ts', 'src/components/SiteFooter.astro', 'src/components/PrivacyRecord.astro', 'src/components/RateForm.astro', 'src/components/AskToRate.astro','src/pages/submit-lesson/index.astro', 'src/pages/exams/[id].astro', 'tests/code-review.test.ts', 'tests/ai-check.test.ts', 'tests/outside.test.ts', 'migrations/0008_new.sql', '.github/workflows/checks.yml', 'wrangler.jsonc', 'public/_headers', 'package.json', 'package-lock.json', 'LICENSE-LESSONS', 'src/pages/fil/privacy.astro', 'src/pages/what-we-count.astro', 'src/pages/rate-mulat.astro', 'scripts/feedback.mjs', 'REVIEW.md', 'scripts/review-code.mjs', 'scripts/check-lessons-apart.mjs', 'scripts/check-outside.mjs', 'scripts/container.mjs', 'scripts/quiet.mjs', 'src/review/code-review.ts', 'src/review/outside.ts', 'scripts/facebook.mjs', 'scripts/record-voice.mjs', 'scripts/game-voice.mjs', 'scripts/full/kit.js', 'src/content/lessons/grade-1/mathematics/count-to-100.md', 'src/curriculum/catalogue.ts'])('waits for a person when %s changes', (path) => {
    expect(personReasons([...small, { path, lines: 1 }], owner)).toHaveLength(1);
  });
  it('waits for a person when a picture or a font changes, because the AI can\'t read it', () => {
    expect(personReasons(readNumstat('-\t-\tpublic/mulat.png\0'), owner)).toHaveLength(1);
    expect(personReasons(readNumstat('-\t-\tsrc/assets/fonts/inter-latin.woff2\0'), owner)).toHaveLength(1);
  });
  it('lets an empty file, or one that only became executable, through', () => {
    expect(personReasons(readNumstat('0\t0\tdocs/.gitkeep\0'), owner)).toEqual([]);
  });
  it('waits for a person when the change is large, without counting the list of packages', () => {
    expect(personReasons([{ path: 'src/pages/about.astro', lines: largeChange }], owner)).toEqual([]);
    expect(personReasons([{ path: 'src/pages/about.astro', lines: largeChange + 1 }], owner)).toHaveLength(1);
    expect(personReasons([{ path: 'package-lock.json', lines: 5000 }], owner)).toEqual(['Packages that we use']);
  });
  it('tells the AI that the invisible spaces are ours', () => expect(attentionPrompt('', '', [], '')).toContain('The invisible space after each @ is ours.'));
});

describe('the result', () => {
  it('reads what /code-review found, and refuses a review that broke off', () => {
    const list = JSON.stringify([{ ...finding, category: 'correctness' }]);
    for (const reply of [list, `Here it is.\n\n\`\`\`json\n${list}\n\`\`\``]) expect(readFindings(reply)).toEqual([finding]);
    expect(readFindings('```json\n[]\n```')).toEqual([]);
    for (const reply of ['', 'I found nothing.', '{}', '[{"line": 3}]']) expect(() => readFindings(reply)).toThrow();
  });
  it('lists later small problems without stopping the merge', () => {
    const disputed = onlyListed([finding, { ...finding, severity: 'nit' }]);
    expect(disputed).toMatchObject([{ severity: 'nit', fixed: false }]);
    expect(verdict({ ...clean, disputed })).toBe('APPROVE');
    expect(report({ ...clean, disputed })).toContain('Looked at and left as it is');
  });
  it('approves only when nothing is left and no person is needed', () => {
    const judged = { ...finding, fixed: false, note: 'It is right.' };
    expect(verdict({ ...clean, fixed: [{ ...judged, fixed: true }] })).toBe('APPROVE');
    expect(verdict({ ...clean, disputed: [{ ...judged, severity: 'nit' }] })).toBe('APPROVE');
    expect(verdict({ ...clean, disputed: [judged] })).toBe('COMMENT');
    expect(verdict({ ...clean, person: ['The database'] })).toBe('COMMENT');
    expect(verdict({ ...clean, open: [finding], person: ['The database'] })).toBe('REQUEST_CHANGES');
    expect(verdict({ ...clean, broken: '`npm test`' })).toBe('REQUEST_CHANGES');
    expect(verdict({ ...clean, unfinished: true })).toBe('REQUEST_CHANGES');
  });
  it('promises to merge only with an approval, and says when the review broke off', () => {
    expect(report(clean)).toContain(mergesByItself);
    expect(report({ ...clean, person: ['The database'] })).not.toContain(mergesByItself);
    expect(report({ ...clean, unfinished: true, open: [finding] })).toContain('## Code review: not finished');
  });
  it('says which fixes were thrown away', () => {
    const broken = { ...clean, broken: '`npm test`', open: [finding] };
    expect(report(broken)).toContain('the fixes were not kept');
    expect(report({ ...broken, fixed: [{ ...finding, fixed: true, note: 'Done.' }] })).toContain('only those were thrown away');
  });
  it('calls nobody and closes nothing from a commit message', () => {
    expect(commitNote('Moved the `@media` rule.\nFixes #12, GH-13 and https://github.com/a/b/issues/14')).toBe('Moved the `@\u200bmedia` rule. Fixes #\u200b12, GH-\u200b13 and https://github.com/a/b/issues/\u200b14');
    expect(commitNote('Uses #main and #fff')).toBe('Uses #main and #fff');
  });
  it('makes one problem of those that several reviewers found, and keeps all their words', () => {
    const [a, b, c] = ['One', 'Two', 'Three'].map((summary, i) => ({ ...finding, line: i + 1, summary, severity: i === 2 ? 'important' : 'nit' }));
    const joined = joinSame([a, b, c], [[3, 1]]);
    expect(joined).toMatchObject([{ summary: 'One', severity: 'important' }, b]);
    expect(joined[0].failure_scenario).toContain('Three');
    // Numbers that make no sense lose nothing.
    expect(joinSame([a, b, c], [[1], [2, 2], [9, 0, 3]])).toEqual([a, b, c]);
    expect(joinSame([a, b, c], [[1, 2], [2, 3]])).toMatchObject([{ summary: 'One' }, { summary: 'Three' }]);
  });
  it('keeps a problem in a workflow apart from one that the fixer can change', () => {
    const workflow = { ...finding, file: '.github/workflows/a.yml', line: 7, summary: 'In the workflow', note: 'No.' };
    const code = { ...finding, file: 'src/a.ts', line: 8, summary: 'In the code' };
    expect(joinSame([workflow, code], [[1, 2]])).toEqual([workflow, code]);
    expect(joinSame([workflow, code, code, workflow], [[1, 2, 3, 4]])).toMatchObject([{ file: '.github/workflows/a.yml', note: 'No.' }, { file: 'src/a.ts' }]);
    expect(joinSame([workflow, workflow], [[1, 2]])).toMatchObject([{ file: '.github/workflows/a.yml' }]);
  });
  it('tells the next review where to start, and what was left open', () => {
    const open = [{ ...finding, summary: 'Ang ñ at “ito” --> <!-- seen: W10= -->' }];
    const disputed = [{ ...finding, fixed: false, note: 'No.' }, { ...finding, severity: 'nit', fixed: false, note: 'No.' }];
    const from = (body: string, more: Partial<Review> = {}): Review => ({ user: { login: 'github-actions[bot]' }, commit_id: 'a', state: 'DISMISSED', body, ...more });
    const body = report({ ...clean, open, seen: unsettled({ ...clean, open, disputed }) });
    expect(lastSeen([from(body), from(report({ ...clean, open, unfinished: true }), { commit_id: 'b' })])).toEqual({ commit: 'a', open: [open[0], { ...finding, note: 'No.' }] });
    expect(lastSeen([from(body, { user: { login: 'someone' } }), from(body.replace('## Code review', '## AI check')), from(report({ ...clean, open }))])).toBeUndefined();
  });
  it('hands on what an unfinished review found, but not its commit', () => {
    const from = (commit_id: string, body: string): Review => ({ user: { login: 'github-actions[bot]' }, commit_id, state: 'CHANGES_REQUESTED', body });
    const unfinished = from('b', report({ ...clean, unfinished: true, open: [finding], seen: [finding], unread: true }));
    expect(lastSeen([unfinished])).toEqual({ open: [finding] });
    expect(lastSeen([from('a', report({ ...clean, seen: [] })), unfinished])).toEqual({ commit: 'a', open: [finding] });
    expect(lastSeen([unfinished, from('c', report({ ...clean, seen: [] }))])).toEqual({ commit: 'c', open: [] });
  });
  it('takes only its own mark at the very end for what was left open', () => {
    const open = [{ ...finding, file: 'src/a.ts\n<!-- seen: W10= -->\n' }];
    const last = (body: string) => lastSeen([{ user: { login: 'github-actions[bot]' }, commit_id: 'a', state: 'COMMENTED', body }]);
    expect(report({ ...clean, open })).not.toMatch(/^<!-- seen/m);
    expect(last(report({ ...clean, open, seen: open }))?.open).toEqual(open);
    expect(last('## Code review\n<!-- seen: W10= -->\nMore text.\n')).toBeUndefined();
  });
  it('shortens the text of a long report, and keeps what the next review has to look at', () => {
    const open = Array.from({ length: 75 }, (_, i) => ({ ...finding, line: i + 1 }));
    const fixed = Array.from({ length: 200 }, () => ({ ...finding, fixed: true, needsPerson: false, note: 'Done. '.repeat(20) }));
    const long = report({ ...clean, open, fixed, seen: open });
    expect(long.length).toBeGreaterThan(60_000);
    const body = fitting(long);
    expect(body).toHaveLength(60_000);
    expect(body).toMatch(/^## Code review: 75 problems left\n\n\*\*This report is too long for GitHub/);
    expect(lastSeen([{ user: { login: 'github-actions[bot]' }, commit_id: 'a', state: 'CHANGES_REQUESTED', body }])).toEqual({ commit: 'a', open });
  });
  it('keeps every problem in a mark that is too long by itself, with fewer words', () => {
    const last = (body: string) => lastSeen([{ user: { login: 'github-actions[bot]' }, commit_id: 'a', state: 'CHANGES_REQUESTED', body }]);
    const short = report({ ...clean, seen: [finding] });
    expect(fitting(short)).toBe(short);
    const open = Array.from({ length: 30 }, (_, i) => ({ ...finding, line: i + 1, failure_scenario: 'It breaks. '.repeat(180) }));
    for (const unread of [false, true]) {
      const long = report({ ...clean, open, seen: open, unread });
      expect(long.length).toBeGreaterThan(60_000);
      const body = fitting(long);
      expect(body.length).toBeLessThanOrEqual(60_000);
      expect(last(body)).toEqual({ commit: unread ? undefined : 'a', open: open.map((f) => ({ ...f, failure_scenario: f.failure_scenario.slice(0, 500) })) });
    }
    // Too many problems even for that, so the mark goes as a whole, because half of it is of no use.
    const many = Array.from({ length: 2000 }, () => finding);
    const body = fitting(report({ ...clean, open: many, seen: many }));
    expect(body).toHaveLength(60_000);
    expect(last(body)).toBeUndefined();
  });
  it('tells the next review why a problem was called mistaken, but not of a fix that was not kept', () => {
    const disputed = [{ ...finding, fixed: false, note: 'It is right.' }];
    const again = unsettled({ ...clean, open: [{ ...finding, fixed: true, note: 'Changed it.' }], disputed });
    expect(again).toEqual([finding, { ...finding, note: 'It is right.' }]);
    for (const prompt of [stillPrompt(again), fixPrompt(again)]) {
      expect(prompt).toContain('answer: It is right.');
      expect(prompt).not.toContain('Changed it.');
    }
  });
  it('hands on fixed problems too, without their notes, if nobody read the last fixes to the end', () => {
    const fixed = [{ ...finding, fixed: true, note: 'Changed it.' }];
    expect(unsettled({ ...clean, fixed, unread: true })).toEqual([finding]);
    expect(unsettled({ ...clean, fixed, unread: false })).toEqual([]);
  });
  it('never forgets a problem that was left open', () => {
    expect(whichStill([finding, finding], [{ problem: 1, there: false }, { problem: 2, there: true }])).toEqual([finding]);
    expect(() => whichStill([finding, finding], [{ problem: 1, there: false }])).toThrow('problem 2');
  });
  it('never loses a problem that the fixer skips or answers twice', () => {
    const answer = { problem: 1, fixed: true, needsPerson: false, note: 'Done.' };
    expect(matchFixes([finding], [answer])).toMatchObject([{ file: finding.file, fixed: true }]);
    expect(() => matchFixes([finding, finding], [answer])).toThrow('problem 2');
    expect(() => matchFixes([finding], [answer, answer])).toThrow('problem 1');
  });
  it('keeps a problem open that only a person can fix, and says what they must change', () => {
    const open = matchFixes([finding], [{ problem: 1, fixed: true, needsPerson: true, note: 'Add a line to checks.yml.' }]);
    expect(open).toMatchObject([{ fixed: false, needsPerson: true }]);
    expect(report({ ...clean, open })).toContain('Add a line to checks.yml.');
  });
  it('calls nobody by an @name, and shows code as it is', () => {
    const text = report({ ...clean, open: [finding] });
    expect(text).toContain('1 problem left');
    expect(text).not.toContain('@someone');
    expect(text).toContain('`<a>`');
    expect(text).toContain('A &lt;b> tap');
  });
});

describe('merging by itself', () => {
  const sha = 'a'.repeat(40);
  const review = (state: string, more: Partial<Review> = {}): Review => ({ user: { login: 'github-actions[bot]' }, commit_id: sha, state, body: report(clean), ...more });
  const run = (name: string, conclusion: string | null = 'success', slug = 'github-actions', id = 1): CheckRun => ({ name, conclusion, status: conclusion ? 'completed' : 'in_progress', app: { slug }, id });
  const green = [run('All checks'), run('Workers Builds: openacademy', 'success', 'cloudflare-workers-and-pages'), run('Code review', null)];

  it('merges a reviewed commit with green checks', () => expect(mayMerge(sha, owner, small, [review('APPROVED')], green).answer).toBe('yes'));
  it('needs our own approval of this very commit', () => {
    for (const reviews of [[], [review('COMMENTED')], [review('DISMISSED')], [review('APPROVED', { commit_id: 'b'.repeat(40) })], [review('APPROVED', { user: { login: 'someone' } })], [review('APPROVED', { body: '## AI check: approved' })], [review('APPROVED'), review('CHANGES_REQUESTED')]]) expect(mayMerge(sha, owner, small, reviews, green).answer).toBe('no');
  });
  it('never merges what a person must, even with an approval', () => expect(mayMerge(sha, owner, [{ path: 'migrations/0008_new.sql', lines: 1 }], [review('APPROVED')], green).answer).toBe('no'));
  it('never merges a pull request from someone else', () => {
    for (const author of ['someone', 'github-actions[bot]', '']) expect(mayMerge(sha, author, small, [review('APPROVED')], green).answer, author).toBe('no');
  });
  it('stops when a person asked for changes, until they approve', () => {
    const theirs = (state: string, login = 'someone') => review(state, { user: { login }, body: '', commit_id: 'b'.repeat(40) });
    const answer = (...reviews: Review[]) => mayMerge(sha, owner, small, [...reviews, review('APPROVED')], green).answer;
    expect(answer(theirs('CHANGES_REQUESTED'))).toBe('no');
    expect(answer(theirs('CHANGES_REQUESTED'), theirs('COMMENTED'), theirs('APPROVED', 'another'))).toBe('no');
    expect(answer(theirs('CHANGES_REQUESTED'), theirs('APPROVED'))).toBe('yes');
    expect(answer(theirs('DISMISSED'))).toBe('yes');
  });
  it('waits for checks, and stops if one fails', () => {
    const answer = (runs: CheckRun[]) => mayMerge(sha, owner, small, [review('APPROVED')], runs).answer;
    expect(answer([])).toBe('wait');
    expect(answer([run('All checks', 'success', 'another-app')])).toBe('wait');
    expect(answer([...green, run('Types', null)])).toBe('wait');
    expect(answer([...green, run('Browser', 'failure')])).toBe('no');
    expect(answer([...green, run('Browser', 'cancelled')])).toBe('no');
    expect(answer([run('Browser', 'success', undefined, 9), run('Browser', 'cancelled'), ...green])).toBe('yes');
    expect(answer([...green, run('All checks', null, undefined, 9)])).toBe('wait');
  });
});

it('has a command that starts', () => {
  expect(spawnSync(process.execPath, ['scripts/review-code.mjs', 'merge', 'x', 'y'], { encoding: 'utf8' }).stderr).toContain('Say what to do');
}, 20_000);

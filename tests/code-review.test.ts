import { spawnSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';
import { matchesGlob } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parse } from 'yaml';
import { codeIn, isLessonWork, largeChange, matchFixes, mayMerge, owner, personReasons, readFindings, readNumstat, report, verdict, type CheckRun, type Finding, type Outcome, type Review } from '../src/review/code-review';

const finding: Finding = { file: 'src/pages/about.astro', line: 3, severity: 'Important', summary: 'Breaks for @someone in `<a>` tags.', failure_scenario: 'A <b> tap does nothing.' };
const clean: Outcome = { fixed: [], disputed: [], open: [], person: [] };
const small = [{ path: 'src/pages/about.astro', lines: 10 }];

describe('which files the code review reads', () => {
  it('leaves lessons, recordings, videos and posts alone, but not the code that makes them', () => {
    const code = ['src/lessons/scenes.ts', 'scripts/full/kit.js', 'scripts/thumbnail/look.css', 'scripts/posts/kit.mjs', 'README.md'];
    expect(codeIn(['src/content/lessons/grade-1/mathematics/count-to-100.md', 'public/voice/1.mp3', 'src/curriculum/catalogue.ts', 'scripts/full/talas-snack.js', 'scripts/posts/ang-bibe-ni-abe.md', 'scripts/video-dates.json', ...code])).toEqual(code);
  });
  it('starts the workflow for the same files', () => {
    const { paths } = parse(readFileSync('.github/workflows/code-review.yml', 'utf8')).on.pull_request as { paths: string[] };
    // The last pattern that fits decides, as on GitHub, where ** takes in names that start with a dot.
    const starts = (path: string) => !paths.findLast((p) => matchesGlob(path.replace(/^\./, ''), p.replace(/^!/, '')))!.startsWith('!');
    const files = ['src', 'scripts', 'tests', 'docs', 'migrations', '.github'].flatMap((folder) => readdirSync(folder, { recursive: true, withFileTypes: true }).filter((f) => f.isFile()).map((f) => `${f.parentPath}/${f.name}`));
    for (const path of [...files, 'package.json', 'public/voice/1.mp3', 'public/_headers']) expect(starts(path), path).toBe(!isLessonWork(path));
  });
  it('counts lines, also for pictures and names with spaces', () => {
    expect(readNumstat('3\t2\tsrc/a b.ts\0-\t-\tpublic/x.png\0')).toEqual([{ path: 'src/a b.ts', lines: 5 }, { path: 'public/x.png', lines: 0 }]);
  });
});

describe('what a person must merge', () => {
  it('lets small changes to pages, looks, tests and documents through', () => {
    expect(personReasons(['src/pages/about.astro', 'src/components/Icon.astro', 'src/styles/global.css', 'tests/site/build.test.ts', 'tests/browser/lesson.spec.ts', 'docs/DESIGN.md', 'src/lessons/scenes.ts'].map((path) => ({ path, lines: 10 })), owner)).toEqual([]);
  });
  it.each(['src/api/auth.ts', 'src/teachers/x.ts', 'src/usage/count.ts', 'src/review/reviewers.yaml', 'migrations/0008_new.sql', '.github/workflows/checks.yml', 'wrangler.jsonc', 'public/_headers', 'package.json', 'package-lock.json', 'LICENSE-LESSONS', 'src/pages/fil/privacy.astro', 'src/pages/what-we-count.astro', 'REVIEW.md', 'scripts/review-code.mjs', 'src/review/code-review.ts', 'scripts/facebook.mjs', 'scripts/full/kit.js', 'src/content/lessons/grade-1/mathematics/count-to-100.md', 'src/curriculum/catalogue.ts'])('waits for a person when %s changes', (path) => {
    expect(personReasons([...small, { path, lines: 1 }], owner)).toHaveLength(1);
  });
  it('waits for a person when the change is large, without counting the list of packages', () => {
    expect(personReasons([{ path: 'src/pages/about.astro', lines: largeChange }], owner)).toEqual([]);
    expect(personReasons([{ path: 'src/pages/about.astro', lines: largeChange + 1 }], owner)).toHaveLength(1);
    expect(personReasons([{ path: 'package-lock.json', lines: 5000 }], owner)).toEqual(['Packages that we use']);
  });
});

describe('the result', () => {
  it('reads what /code-review found, and refuses a review that broke off', () => {
    const list = JSON.stringify([{ ...finding, category: 'correctness' }]);
    for (const reply of [list, `Here it is.\n\n\`\`\`json\n${list}\n\`\`\``]) expect(readFindings(reply)).toEqual([finding]);
    expect(readFindings('```json\n[]\n```')).toEqual([]);
    for (const reply of ['', 'I found nothing.', '{}', '[{"line": 3}]']) expect(() => readFindings(reply)).toThrow();
  });
  it('approves only when nothing is left and no person is needed', () => {
    const judged = { ...finding, fixed: false, note: 'It is right.' };
    expect(verdict({ ...clean, fixed: [{ ...judged, fixed: true }] })).toBe('APPROVE');
    expect(verdict({ ...clean, disputed: [{ ...judged, severity: 'nit' }] })).toBe('APPROVE');
    expect(verdict({ ...clean, disputed: [judged] })).toBe('COMMENT');
    expect(verdict({ ...clean, person: ['The database'] })).toBe('COMMENT');
    expect(verdict({ ...clean, open: [finding], person: ['The database'] })).toBe('REQUEST_CHANGES');
    expect(verdict({ ...clean, broken: '`npm test`' })).toBe('REQUEST_CHANGES');
  });
  it('never loses a problem that the fixer skips or answers twice', () => {
    const answer = { problem: 1, fixed: true, note: 'Done.' };
    expect(matchFixes([finding], [answer])).toMatchObject([{ file: finding.file, fixed: true }]);
    expect(() => matchFixes([finding, finding], [answer])).toThrow('problem 2');
    expect(() => matchFixes([finding], [answer, answer])).toThrow('problem 1');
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
  const run = (name: string, conclusion: string | null = 'success', slug = 'github-actions'): CheckRun => ({ name, conclusion, status: conclusion ? 'completed' : 'in_progress', app: { slug } });
  const green = [run('All checks'), run('Workers Builds: openacademy', 'success', 'cloudflare-workers-and-pages'), run('Code review', null)];

  it('merges a reviewed commit with green checks', () => expect(mayMerge(sha, owner, small, [review('APPROVED')], green).answer).toBe('yes'));
  it('needs our own approval of this very commit', () => {
    for (const reviews of [[], [review('COMMENTED')], [review('DISMISSED')], [review('APPROVED', { commit_id: 'b'.repeat(40) })], [review('APPROVED', { user: { login: 'someone' } })], [review('APPROVED', { body: '## AI check: approved' })], [review('APPROVED'), review('CHANGES_REQUESTED')]]) expect(mayMerge(sha, owner, small, reviews, green).answer).toBe('no');
  });
  it('never merges what a person must, even with an approval', () => expect(mayMerge(sha, owner, [{ path: 'migrations/0008_new.sql', lines: 1 }], [review('APPROVED')], green).answer).toBe('no'));
  it('never merges a pull request from someone else', () => {
    for (const author of ['someone', 'github-actions[bot]', '']) expect(mayMerge(sha, author, small, [review('APPROVED')], green).answer, author).toBe('no');
  });
  it('waits for checks, and stops if one fails', () => {
    const answer = (runs: CheckRun[]) => mayMerge(sha, owner, small, [review('APPROVED')], runs).answer;
    expect(answer([])).toBe('wait');
    expect(answer([run('All checks', 'success', 'another-app')])).toBe('wait');
    expect(answer([...green, run('Types', null)])).toBe('wait');
    expect(answer([...green, run('Browser', 'failure')])).toBe('no');
    expect(answer([...green, run('Browser', 'cancelled')])).toBe('no');
  });
});

it('has a command that starts', () => {
  expect(spawnSync(process.execPath, ['scripts/review-code.mjs', 'merge', 'x', 'y'], { encoding: 'utf8' }).stderr).toContain('Say what to do');
}, 20_000);

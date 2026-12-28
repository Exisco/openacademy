/** The lessons that teachers send: the message for their AI, the document it gives back, and what we answer on GitHub. */
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { parse } from 'yaml';
import { plannedLessons } from '../src/curriculum/catalogue';
import { competencyLists, lessonCompetencies } from '../src/curriculum/competencies';
import { examProblems, type ExamFacts } from '../src/exams/format';
import { parts, parseParts } from '../src/lessons/format';
import { documentProblems, findDocument, readDocument, toFiles } from '../src/submit/document';
import { aiUseAnswers, label, questions, readForm, replies, strayFiles, type Outcome } from '../src/submit/issue';
import { promptFor } from '../src/submit/prompt';
import { openSlots, type Slot } from '../src/submit/slots';

const written = (level: string, subject: string, id: string) => existsSync(`src/content/lessons/${level}/${subject}/${id}.md`);
const slots = openSlots({ lists: competencyLists, pairs: lessonCompetencies, written: (p) => written(p.level, p.subject, p.id) });
const bodyOf = (file: string) => file.replace(/^---\n[\s\S]*?\n---\n/, '').trim();
type LessonExam = Extract<ExamFacts, { plan: string }>;

/** A lesson of ours in the form that a teacher sends. */
function asDocument(path: string, code: string) {
  const plan = plannedLessons.find((p) => path.endsWith(`/${p.id}`))!;
  const source = readFileSync(`src/content/lessons/${path}.md`, 'utf8');
  const exam = parse(readFileSync(`src/content/exams/${path}.yaml`, 'utf8')) as LessonExam;
  const plain = (text: string) => text.trim().replace(/^([ \t]*)```picture\n\s*(.+)\n\s*```$/gm, '$1[picture: $2]');
  return `---
openacademy: 1
lesson: ${code}
title: ${plan.title}
minutes: ${/^minutes: (\d+)$/m.exec(source)![1]}
materials: Paper and pencil
---

${plain(bodyOf(source))}

## Practice exam

${exam.concepts.map((c, s) => `### Skill ${s + 1}: ${c.name}\n\n${c.questions.map((q, i) => `#### Question ${i + 1} (${q.level})\n\n${plain(q.ask)}\n\n${q.choices.map((x) => `- [${x === q.answer ? 'x' : ' '}] ${x}`).join('\n')}\n\nWhy: ${plain(q.why)}`).join('\n\n')}`).join('\n\n')}`;
}
const sample = 'grade-1/mathematics/count-to-100';
const slotFor = (path: string): Slot => {
  const plan = plannedLessons.find((p) => path.endsWith(`/${p.id}`))!;
  return { code: plan.id, level: plan.level, subject: plan.subject, language: plan.language, title: plan.title, text: plan.competency.text, textLanguage: 'en' };
};

describe('what teachers can choose', () => {
  it('is every competency and planned lesson without a lesson, once', () => {
    expect(new Set(slots.map((s) => s.code)).size).toBe(slots.length);
    expect(slots.length).toBeGreaterThan(1000);
    const covered = new Set(Object.values(lessonCompetencies));
    for (const { code, level, subject } of slots) expect(covered.has(code) || written(level, subject, code), code).toBe(false);
  });
  it('gives each lesson the language that its subject is taught in', () => {
    for (const s of slots) expect(s.language).toBe(plannedLessons.find((p) => p.subject === s.subject && !p.ownTopic)!.language);
  });
});

describe('the document', () => {
  const lessons = readdirSync('src/content/lessons', { recursive: true, encoding: 'utf8' }).filter((f) => f.endsWith('.md') && !f.includes('reading-and-literature')).map((f) => f.slice(0, -3));
  it.each(lessons)('can carry %s and give it back', (path) => {
    const slot = slotFor(path);
    const found = readDocument(findDocument(asDocument(path, slot.code))!);
    expect(documentProblems(found, slot)).toEqual([]);
    const files = toFiles(found, { id: slot.code, level: slot.level }, { author: 'ana', aiUse: 'drafted' });
    expect(parseParts(bodyOf(files.lesson))).toEqual(parseParts(bodyOf(readFileSync(`src/content/lessons/${path}.md`, 'utf8'))));
    const [ours, theirs] = [parse(readFileSync(`src/content/exams/${path}.yaml`, 'utf8')), parse(files.exam)] as LessonExam[];
    expect(examProblems(theirs)).toEqual([]);
    const facts = (exam: LessonExam) => exam.concepts.map((c) => [c.name, c.questions.map((q) => [q.ask.trim(), q.level, q.answer, [...q.choices].sort(), q.why.trim()])]);
    expect(facts(theirs)).toEqual(facts(ours));
    const all = theirs.concepts.flatMap((c) => c.questions);
    const first = all.filter((q) => q.choices[0] === q.answer).length;
    expect(first).toBeGreaterThan(all.length / 6);
    expect(first).toBeLessThan(all.length / 1.8);
  });

  const good = asDocument(sample, 'count-to-100');
  const slot = slotFor(sample);
  const read = (text: string) => readDocument(findDocument(text)!);
  it.each([
    ['in a code block with words around it', `Here is your lesson!\n\n\`\`\`markdown\n${good}\n\`\`\`\n`],
    ['in two code blocks', `\`\`\`\n${good.replace('\n## Practice exam', '\n```\n\n```md\n## Practice exam')}\n\`\`\``],
    ['from Windows, with invisible letters', `\ufeff${good.replace(/\n/g, '\r\n')}\u200b`],
    ['with pictures the way our files have them', good.replace(/^\[picture: (.+)\]$/gm, '```picture\n$1\n```')],
    ['with bold labels', good.replaceAll('Why: ', '**Why:** ')],
    ['with headings in other capitals', good.replace('## Answer key', '## Answer Key').replace('## Prior knowledge', '## **Prior Knowledge**')],
  ])('is read %s', (_, text) => {
    expect(documentProblems(read(text), slot)).toEqual([]);
    expect(read(text).exam).toEqual(read(good).exam);
  });

  it.each([
    ['a missing part', good.replace('## Self-check', '### Self-check'), 'headings'],
    ['four examples', good.replace(/### Example 5[\s\S]*?(?=## Practice\n)/, ''), 'at least 5 examples'],
    ['a mathematics step', good.replace('### 2. Draw it', '### Draw'), '2. Draw it'],
    ['a picture that we can\'t draw', good.replace('[picture: chart 1 50]', '[picture: count dragon 3]'), 'dragon'],
    ['two right choices', good.replace('- [ ] 14', '- [x] 14'), 'exactly one right choice'],
    ['no right choice', good.replace('- [x] 16', '- [ ] 16'), 'exactly one right choice'],
    ['a question without a level', good.replace('Question 1 (easy)', 'Question 1'), '(easy)'],
    ['a wrong sum', good.replace('Why: When we count', 'Why: 7 + 5 = 13. When we count'), 'It makes 12'],
    ['a link', good.replace('## Practice\n', '## Practice\n\nSee https://example.com\n'), 'web link'],
    ['an email in the exam', good.replace('Why: ', 'Why: ask ana@example.com. '), 'email'],
    ['HTML', good.replace('## Practice\n', '## Practice\n\n<!-- hidden -->\n'), 'HTML'],
    ['a choice named by its place', good.replace('Why: ', 'Why: Choice B is right. '), 'order of its choices'],
    ['a text that stops halfway', good.slice(0, good.length / 2), ''],
    ['no exam', good.split('## Practice exam')[0], 'Practice exam'],
    ['a long lesson', good.replace(/^minutes: .+$/m, 'minutes: 90'), '10 to 30'],
    ['a gap', good.replace('## Practice\n', '## Practice\n\n...\n'), 'still has "..."'],
  ])('is sent back for %s', (_, text, words) => {
    expect(text).not.toBe(good);
    expect(documentProblems(read(text), slot).join('\n')).toContain(words);
    expect(documentProblems(read(text), slot)).not.toEqual([]);
  });
});

describe('the message for an AI', () => {
  const one = (subject: string) => slots.find((s) => s.subject === subject)!;
  it.each([...new Set(slots.map((s) => s.subject))])('shows a document for %s that has every heading and code', (subject) => {
    const slot = one(subject);
    const message = promptFor(slot);
    expect(message).toContain(slot.text);
    const model = findDocument(message)!;
    const found = readDocument(model);
    expect(found.code).toBe(slot.code);
    expect([...found.lesson.matchAll(/^## (.+)$/gm)].map((m) => m[1])).toEqual(parts.map((p) => p.heading));
    expect(found.exam[0].questions[0]).toMatchObject({ level: 'easy', right: [1] });
    // A model that nobody filled in is never taken for a lesson.
    expect(documentProblems(found, slot).join()).toContain('...');
  });
  it('says which drawing a name means where the name alone could mislead', () => {
    expect(promptFor(one('mathematics'))).toContain('cap (a bottle cap)');
  });
  it('only offers pictures that the site draws', async () => {
    const { renderPicture } = await import('../src/lessons/pictures');
    for (const subject of ['mathematics', 'science', 'filipino', 'english'])
      for (const [, line] of promptFor(one(subject)).matchAll(/\[picture: ([^\]]+)\]/g)) expect(() => renderPicture(line, 'en'), line).not.toThrow();
  });
});

const template = parse(readFileSync('.github/ISSUE_TEMPLATE/4-lesson.yml', 'utf8')) as { labels: string[]; body: { id?: string; attributes: { label?: string; options?: string[] } }[] };
/** What GitHub makes of the form. */
const form = (document: string, name = 'Teacher Ana', ai = Object.keys(aiUseAnswers)[0]) =>
  `### ${questions.document}\n\n\`\`\`markdown\n${document}\n\`\`\`\n\n### ${questions.aiUse}\n\n${ai}\n\n### ${questions.name}\n\n${name}\n\n### ${questions.confirm}\n\n- [x] I read all of it`;

describe('the form', () => {
  it('still asks what the script reads, in the same order', () => {
    expect(template.body.flatMap((f) => f.attributes.label ?? [])).toEqual(Object.values(questions));
    expect(template.body.find((f) => f.id === 'ai-use')!.attributes.options).toEqual(Object.keys(aiUseAnswers));
    expect(template.labels).toEqual([label]);
  });
  it('is read, even when the lesson has headings like its own', () => {
    const document = asDocument(sample, 'count-to-100').replace('## Practice\n', `## Practice\n\n### ${questions.name}\n\nMallory\n`);
    const found = readForm(form(document));
    expect(found).toMatchObject({ name: 'Teacher Ana', aiUse: 'drafted' });
    expect(found.document).toBe(findDocument(document));
  });
});

it('a lesson may change only its own files and its place in the plan', () => {
  const own = ['src/content/lessons/grade-1/science/a.md', 'src/content/exams/grade-1/science/a.yaml', 'src/curriculum/catalogue.ts', 'src/content/contributors/ana.yaml'];
  expect(strayFiles(own)).toEqual([]);
  expect(strayFiles([...own, 'package.json'])).toEqual(['package.json']);
  expect(strayFiles([...own, 'src/content/lessons/grade-1/science/b.md'])).not.toEqual([]);
  expect(strayFiles([...own, 'src/content/exams/grade-1/science/b.yaml'])).not.toEqual([]);
});

it('an answer can\'t be broken out of, and calls nobody', () => {
  const answer = replies.problems(['Skill 1 ("``` @someone")']);
  expect(answer.match(/```/g)).toHaveLength(2);
  expect(answer).not.toContain('@someone');
});

describe('the script', { timeout: 30_000 }, () => {
  const slot = slots.find((s) => s.level === 'grade-1' && s.subject === 'mathematics' && !s.title)!;
  const lesson = asDocument(sample, slot.code).replace('title: Count to 100', 'title: Numbers all around');
  const ana = { github: 'ana-gh', githubId: 7, contributor: 'ana', levels: ['grade-1'], subjects: ['mathematics'], languages: ['en'] };
  let folder: string;
  let clock = 0;
  const now = () => new Date(Date.UTC(2027, 0, 15, 8, clock++)).toISOString();
  const inRepo = (path: string) => join(folder, 'repo', path);
  const state = () => JSON.parse(readFileSync(join(folder, 'state.json'), 'utf8'));
  const setState = (change: (s: any) => void) => { const s = state(); change(s); writeFileSync(join(folder, 'state.json'), JSON.stringify(s)); };
  const run = (...args: string[]) => execFileSync('node', ['scripts/submissions.mjs', ...args], {
    cwd: inRepo('.'), encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], env: { ...process.env, GITHUB_REPOSITORY: 'o/r', PATH: `${folder}:${process.env.PATH}`, STATE: join(folder, 'state.json'), NOW: now() },
  }).trim();
  const answer = () => run('answer', '1');
  const confirm = (...list: object[]) => writeFileSync(inRepo('src/review/reviewers.yaml'), JSON.stringify(list));
  const send = (body: string, id = 7) => setState((s) => { s.issue = { number: 1, state: 'open', body, created_at: now(), user: { id, login: 'someone' }, labels: [{ name: label }] }; });
  const say = (body: string, id = 7) => { const at = now(); setState((s) => s.comments.push({ body, created_at: at, user: { id, login: 'someone' } })); };
  const labels = () => state().issue.labels.map((l: { name: string }) => l.name);
  const last = () => state().comments.at(-1).body as string;

  beforeAll(() => {
    folder = mkdtempSync(join(tmpdir(), 'submissions-'));
    writeFileSync(join(folder, 'gh'), `#!/usr/bin/env node
const { readFileSync, writeFileSync } = require('node:fs');
const s = JSON.parse(readFileSync(process.env.STATE));
const [, method, path] = process.argv.slice(2).filter((a) => a !== '-X' && a !== '--input' && a !== '-');
const body = method === 'POST' ? JSON.parse(readFileSync(0)) : undefined;
const route = method + ' ' + path.replace('repos/o/r/', '');
const at = process.env.NOW;
let out;
if (route === 'GET issues/1') out = s.issue;
else if (route.startsWith('GET issues?state=open&labels=new%20lesson')) out = [s.issue];
else if (route.startsWith('GET issues/1/comments')) out = s.comments;
else if (route.startsWith('GET issues/1/events')) out = s.events;
else if (route === 'POST issues/1/comments') s.comments.push(out = { ...body, user: { id: 1, login: 'github-actions[bot]' }, created_at: at });
else if (route === 'POST issues/1/labels') { for (const name of body.labels) { s.issue.labels.push({ name }); s.events.push({ event: 'labeled', label: { name }, created_at: at }); } out = s.issue.labels; }
else if (route.startsWith('DELETE issues/1/labels/')) out = s.issue.labels = s.issue.labels.filter((l) => l.name !== decodeURIComponent(route.split('/').pop()));
else if (route.startsWith('GET pulls?state=')) out = s.pulls;
else if (route.startsWith('GET pulls/40/files')) out = s.files.map((filename) => ({ filename }));
else if (route.startsWith('GET pulls/40/reviews')) out = s.reviews;
else if (route.startsWith('GET commits/abcdef123/check-runs')) out = { check_runs: s.runs };
else if (route === 'GET commits/abcdef123') out = { commit: { committer: { date: s.pushed } } };
else if (route.startsWith('GET issues/40/comments')) out = s.pullComments;
else { console.error('No such route: ' + route); process.exit(1); }
writeFileSync(process.env.STATE, JSON.stringify(s));
console.log(JSON.stringify(out));
`, { mode: 0o755 });
  });
  afterAll(() => rmSync(folder, { recursive: true, force: true }));
  beforeEach(() => {
    rmSync(inRepo('.'), { recursive: true, force: true });
    mkdirSync(inRepo('src'), { recursive: true });
    for (const path of ['package.json', 'scripts', 'src/review', 'src/submit', 'src/curriculum', 'src/lessons', 'src/exams', 'src/config', 'src/contributors', 'src/content']) cpSync(path, inRepo(path), { recursive: true });
    symlinkSync(join(process.cwd(), 'node_modules'), inRepo('node_modules'));
    writeFileSync(inRepo('src/content/contributors/ana.yaml'), 'name: Teacher Ana\n');
    confirm(ana);
    writeFileSync(join(folder, 'state.json'), JSON.stringify({ issue: null, comments: [], events: [], pulls: [], files: [], reviews: [], runs: [], pullComments: [] }));
  });
  const files = () => readdirSync(inRepo('src/content'), { recursive: true, encoding: 'utf8' }).filter((f) => f.includes('numbers-all-around')).sort();

  it('lets a confirmed teacher\'s complete lesson in, and saves it under their name', () => {
    send(form(lesson));
    expect(answer()).toBe('#1: ready');
    expect(labels()).toEqual([label, 'ready to add']);
    expect(state().comments).toHaveLength(1);
    expect(run()).toContain('take 1');
    expect(run('take', '1')).toContain(`'numbers-all-around': '${slot.code}'`);
    expect(files()).toEqual(['exams/grade-1/mathematics/numbers-all-around.yaml', 'lessons/grade-1/mathematics/numbers-all-around.md']);
    expect(readFileSync(inRepo('src/content/lessons/grade-1/mathematics/numbers-all-around.md'), 'utf8')).toMatch(/^---\nplan: numbers-all-around\n[\s\S]*author: ana\naiUse: drafted\nreview:\n {2}status: pending\n---\n/);
  });

  it('says what is wrong, and reads the next version from a comment', () => {
    send(form(lesson.replace('- [ ] 14', '- [x] 14')));
    expect(answer()).toBe('#1: problems');
    expect(last()).toContain('exactly one right choice');
    expect(labels()).toEqual([label]);
    expect(() => run('take', '1')).toThrow();
    say(`Here it is\n\n${lesson}`);
    expect(answer()).toBe('#1: ready');
  });

  it('keeps a stranger\'s lesson for a person, or a confirmed teacher who writes /add', () => {
    send(form(lesson, 'Ana'), 9);
    expect(answer()).toBe('#1: look');
    expect(labels()).toEqual([label, 'needs a look']);
    expect(() => run('take', '1')).toThrow();
    say('/add', 9);
    answer();
    expect(labels()).not.toContain('ready to add');
    say('/add', 7);
    expect(answer()).toContain('cleared');
    expect(labels()).toContain('ready to add');
    // "Ana" is already somebody else here.
    expect(() => run('take', '1')).toThrow();
    run('take', '1', '--author', 'ana');
    expect(files()).toHaveLength(2);
  });

  it('asks for a new go-ahead when a stranger changes the text afterwards', () => {
    send(form(lesson), 9);
    answer();
    say('/add', 7);
    answer();
    setState((s) => { s.issue.body = s.issue.body.replace('Numbers all around', 'Something else'); });
    expect(run()).toContain('Nothing to bring in');
    expect(() => run('take', '1')).toThrow();
    expect(answer()).toBe('#1: look');
    expect(labels()).toEqual([label, 'needs a look']);
    setState((s) => s.issue.labels.push({ name: 'ready to add' }));
    expect(() => run('take', '1')).toThrow();
  });

  it.each([
    ['unreadable', 'Here is my lesson about counting.'], ['unknown', lesson.replace(slot.code, 'g1-math-t9-99')], ['taken', lesson.replace(slot.code, 'count-to-100')],
  ] as [Outcome, string][])('answers a lesson that is %s', (outcome, document) => {
    send(form(document));
    expect(answer()).toBe(`#1: ${outcome}`);
    expect(labels()).not.toContain('ready to add');
    expect(last()).toContain('Salamat');
  });

  it('shows the writer the preview once the checks are done, and only if nothing else changed', () => {
    send(form(lesson));
    answer();
    const at = now();
    setState((s) => {
      s.pushed = at;
      s.pulls = [{ number: 40, state: 'open', head: { ref: 'claude/lesson-1', sha: 'abcdef123' } }];
      s.files = ['src/content/lessons/grade-1/mathematics/numbers-all-around.md', 'src/content/exams/grade-1/mathematics/numbers-all-around.yaml', 'package.json'];
      s.runs = ['All checks', 'AI lesson check'].map((name) => ({ name, conclusion: 'success' }));
      s.reviews = [{ user: { login: 'github-actions[bot]' }, state: 'CHANGES_REQUESTED', body: '## AI check: 1 thing to fix', commit_id: 'abcdef123' }];
      s.pullComments = [{ user: { login: 'cloudflare-workers-and-pages[bot]' }, body: '<a href="https://abc-openacademy.example.workers.dev">Preview</a></td><td>abcdef1</td>' }];
    });
    expect(run()).toContain('already has a pull request');
    expect(run('answer')).toContain('held back');
    setState((s) => { s.files.pop(); });
    expect(run('answer')).toContain('not ready yet');
    setState((s) => { s.reviews[0].state = 'COMMENTED'; });
    expect(run('answer')).toBe('#1: announced');
    expect(last()).toContain('https://abc-openacademy.example.workers.dev/lessons/numbers-all-around/');
    expect(last()).toContain('/exams/grade-1-mathematics-numbers-all-around/');
    expect(run('answer')).toBe('#1: already announced');
    say('The third example is wrong.');
    expect(answer()).toContain('the writer said something');
    expect(labels()).toContain('needs a look');
  });
});

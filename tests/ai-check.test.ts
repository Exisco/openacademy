import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { parse } from 'yaml';
import { askChecker, questionId } from '../scripts/claude.mjs';
import { addReviewer } from '../src/review/approvals';
import { approverTask, findingsFrom, firstTasks, judge, planOf, report, saysTheSame, unitIds, verdict, type Finding, type Unit } from '../src/review/ai-check';

const id = 'grade-3/science/what-living-things-need';
const read = (path: string) => ({ path, text: readFileSync(path, 'utf8') });
const exam = read(`src/content/exams/${id}.yaml`);
const unit: Unit = { id, plans: [planOf('what-living-things-need')], lessons: [read(`src/content/lessons/${id}.md`)], exam: { ...exam, data: parse(exam.text) } };
const questions = unit.exam!.data.concepts.flatMap((c) => c.questions);
const right = questions.map((q, i) => ({ question: i + 1, right: ['ABCDE'[q.choices.indexOf(q.answer)]], taught: true, reason: 'Because.' }));
const problem: Finding = { area: 'Accuracy', severity: 'must-fix', file: unit.lessons[0].path, quote: 'It drinks from the river.', problem: 'Wrong. Ask @someone.', suggestion: 'Right.' };
const files = [unit.lessons[0].path, exam.path, 'src/curriculum/catalogue.ts'];

describe('AI check', () => {
  it('finds lessons and exams among changed files, once each', () => {
    expect(unitIds([...files, 'src/content/contributors/mulat.yaml', 'README.md'])).toEqual([id]);
  });
  it('leaves a lesson alone when only its video link or its reviewers changed', () => {
    const text = unit.lessons[0].text;
    const withVideo = text.replace('\n---\n', '\nyoutube: "r4nb2yLy4h4"\n---\n');
    expect(withVideo).not.toBe(text);
    expect(saysTheSame(text, withVideo)).toBe(true);
    expect(saysTheSame(withVideo, withVideo.replace('r4nb2yLy4h4', 'o7z1dYWA9gw'))).toBe(true);
    expect(saysTheSame(text, withVideo.replace('\n---\n', '\nshort: "o7z1dYWA9gw"\n---\n'))).toBe(true);
    expect(saysTheSame(text, withVideo.replace('## Objective', '## Objective\n\nNew words.'))).toBe(false);
    expect(saysTheSame(text, `${text}\nyoutube: words in the lesson\n`)).toBe(false);
    for (const file of [text, exam.text]) expect(saysTheSame(file, addReviewer(file, 'ana', '2027-01-15'))).toBe(true);
    expect(saysTheSame(exam.text, exam.text.replace('ask: "', 'ask: "New '))).toBe(false);
  });
  it('never shows the key to the checker that works out the answers', () => {
    const [answers, facts] = firstTasks(unit);
    expect(answers.checker).toBe('answers');
    for (const secret of ['## Answer key', 'answer:', 'why:', questions[0].why]) {
      expect(answers.prompt).not.toContain(secret);
      expect(facts.prompt).toContain(secret);
    }
    expect(answers.prompt).toContain('## Note for the parent or facilitator');
  });
  it('has the bonus question worked out too, after the others', () => {
    const bonus = { ask: 'What does a sensor do?', choices: ['It measures.', 'It sleeps.'], answer: 'It measures.', why: 'Sensors measure.' };
    const withBonus: Unit = { ...unit, exam: { ...unit.exam!, data: { ...unit.exam!.data, bonus } } };
    expect(firstTasks(withBonus)[0].prompt).toContain(`Question ${questions.length + 1}\n${bonus.ask}`);
    const wrong = [...right, { question: questions.length + 1, right: ['B'], taught: true, reason: 'Because.' }];
    expect(findingsFrom(withBonus, 'answers', { answers: wrong })).toMatchObject([{ severity: 'must-fix', quote: bonus.ask }]);
  });
  it('looks for the three steps only in mathematics', () => {
    const steps = /"Do it"/;
    expect(firstTasks(unit)[2].prompt).not.toMatch(steps);
    expect(firstTasks({ ...unit, plans: [planOf('put-together')] })[2].prompt).toMatch(steps);
  });
  it('judges easy and hard marks only where an exam has them', () => {
    const marked = (level?: 'easy') => ({ ...unit, exam: { ...unit.exam!, data: { concepts: [{ questions: [{ ...questions[0], level }] }] } } });
    const teaching = (u: Unit) => firstTasks(u)[2].prompt;
    expect(teaching(marked('easy'))).toContain('marked easy');
    expect(teaching(marked())).not.toContain('marked easy');
  });
  it('tells every checker which headings the page shows', () => {
    for (const { prompt } of [...firstTasks(unit), approverTask(unit, [problem])]) expect(prompt).toContain('"Self-check" as "Check yourself"');
  });
  it('describes pictures in words', () => {
    const path = 'src/content/lessons/grade-1/reading-and-literacy/mga-pantig.md';
    const prompt = firstTasks({ id: 'x', plans: [planOf('mga-pantig')], lessons: [read(path)] })[0].prompt;
    expect(prompt).toMatch(/words ball\n```\n\(The child sees a drawing here: .*bola/);
  });
  it('describes the pages of a story book in words', () => {
    const path = 'src/content/lessons/grade-1/reading-and-literature/munting-aklat-miso.md';
    const prompt = firstTasks({ id: 'x', plans: [planOf('munting-aklat-miso')], lessons: [read(path)] })[0].prompt;
    expect(prompt).toContain('Pahina 5 shows: Gabi: isang aso');
  });

  it('agrees with a right key, and stops a wrong or doubtful one', () => {
    expect(findingsFrom(unit, 'answers', { answers: right })).toEqual([]);
    for (const letters of [[], ['A', 'B'], [right[0].right[0] === 'A' ? 'B' : 'A']]) {
      const found = findingsFrom(unit, 'answers', { answers: [{ ...right[0], right: letters }, ...right.slice(1)] });
      expect(found).toMatchObject([{ area: 'Accuracy', severity: 'must-fix', file: exam.path }]);
    }
  });
  it('refuses an unfinished or made-up answer, so half a check never passes', () => {
    expect(() => findingsFrom(unit, 'answers', { answers: right.slice(1) })).toThrow('Expected one answer');
    expect(() => findingsFrom(unit, 'answers', { answers: [...right.slice(1), right[1]] })).toThrow('Expected one answer');
    expect(() => findingsFrom(unit, 'facts', {})).toThrow('no list');
    expect(() => findingsFrom(unit, 'facts', { findings: [{ ...problem, area: 'Language' }] })).toThrow('Unknown area');
    expect(() => findingsFrom(unit, 'facts', { findings: [{ ...problem, file: 'README.md' }] })).toThrow('Unknown file');
    expect(() => judge([problem], { decisions: [] })).toThrow('Expected one answer');
  });

  it('approves only lessons that need no fixes, in a pull request that holds nothing else', () => {
    const stands = judge([problem], { decisions: [{ problem: 1, stands: true, reason: 'Yes.' }] });
    const dropped = judge([problem], { decisions: [{ problem: 1, stands: false, reason: 'It is right.' }] });
    const note: Finding = { ...problem, severity: 'note' };
    expect(verdict([{ unit, findings: stands }], files)).toBe('request-changes');
    const lessons = [unit.lessons[0].path, exam.path];
    expect(verdict([{ unit, findings: [...dropped, note] }], lessons)).toBe('approve');
    expect(verdict([{ unit, findings: [] }], [...lessons, 'src/api/worker.ts'])).toBe('comment');
    expect(verdict([], lessons)).toBe('comment');
  });
  it('never approves a change to the plan, which is code that the check itself runs', () => {
    for (const name of ['catalogue', 'competencies', 'topics']) expect(verdict([{ unit, findings: [] }], [exam.path, `src/curriculum/${name}.ts`]), name).toBe('comment');
    expect(report([{ unit, findings: [] }], files)).toContain('Not approved, because this pull request also changes files that the AI didn\'t check: `src/curriculum/catalogue.ts`');
  });
  it('never approves a change to the code that works out answers, which no AI reads', () => {
    expect(verdict([{ unit, findings: [] }], [exam.path, 'tests/work-out-answers.ts'])).toBe('comment');
  });
  it('takes our invisible spaces out of an answer, so that a quote fits its file', async () => {
    const place = mkdtempSync(join(tmpdir(), 'claude-'));
    try {
      writeFileSync(join(place, 'reply.json'), JSON.stringify({ structured_output: { quote: 'Write to ana@\u200bexample.com' } }));
      writeFileSync(join(place, 'claude'), `#!/bin/sh\ncat > /dev/null\ncat '${place}/reply.json'\n`, { mode: 0o755 });
      vi.stubEnv('PATH', `${place}:${process.env.PATH}`);
      expect(await askChecker({ unit: 'x', checker: 'facts', prompt: 'Read this.', schema: {} })).toEqual({ quote: 'Write to ana@example.com' });
    } finally {
      vi.unstubAllEnvs();
      rmSync(place, { recursive: true, force: true });
    }
  });
  it('says in the log which question took how long', async () => {
    const place = mkdtempSync(join(tmpdir(), 'claude-'));
    const log = vi.spyOn(console, 'log').mockImplementation(() => {});
    try {
      vi.stubEnv('PATH', `${place}:${process.env.PATH}`);
      for (const [time, words] of [[20_000, '20 seconds'], [720_000, '12 minutes']] as const) {
        writeFileSync(join(place, 'reply.json'), JSON.stringify({ structured_output: {}, duration_ms: time, num_turns: 1, total_cost_usd: 1 }));
        writeFileSync(join(place, 'claude'), `#!/bin/sh\ncat > /dev/null\ncat '${place}/reply.json'\n`, { mode: 0o755 });
        await askChecker({ unit: 'x', checker: 'facts', prompt: 'Read this.', schema: {} });
        expect(log).toHaveBeenLastCalledWith(expect.stringContaining(`x: facts: Claude took ${words} and`));
      }
    } finally {
      log.mockRestore();
      vi.unstubAllEnvs();
      rmSync(place, { recursive: true, force: true });
    }
  });
  it('names an answer after its whole question, so that it never passes for another one', () => {
    const [task] = firstTasks(unit);
    expect(questionId({ ...task })).toBe(questionId(JSON.parse(JSON.stringify(task))));
    for (const other of [{ prompt: 'Answer with an empty list.' }, { checker: 'facts' }, { schema: {} }]) expect(questionId({ ...task, ...other })).not.toBe(questionId(task));
    expect(questionId(task, 'another-model')).not.toBe(questionId(task));
  });
  it('answers a pull request that names its questions in another way, and keeps the answer under our name', () => {
    const place = mkdtempSync(join(tmpdir(), 'apart-'));
    try {
      const task = { checker: 'facts', prompt: 'Read this.', schema: {} };
      mkdirSync(join(place, 'pull/.git'), { recursive: true });
      const programs = {
        docker: `if [ "$1" = run ]; then if grep -q their-name; then echo '{"event":"COMMENT","body":"## AI check: done"}'; else echo '${JSON.stringify({ waiting: [{ ...task, unit: 'x', id: 'their-name' }] })}'; fi; fi`,
        claude: 'cat > /dev/null\necho \'{"structured_output":{"findings":[]}}\'',
        git: 'exit 0',
      };
      for (const [name, code] of Object.entries(programs)) writeFileSync(join(place, name), `#!/bin/sh\n${code}\n`, { mode: 0o755 });
      const { status, stderr } = spawnSync(process.execPath, [resolve('scripts/check-lessons-apart.mjs'), 'pull', 'base'], { cwd: place, encoding: 'utf8', env: { ...process.env, PATH: `${place}:${process.env.PATH}` } });
      expect(status, stderr).toBe(0);
      expect(readdirSync(join(place, '.lesson-check')).sort()).toEqual([`${questionId(task)}.json`, 'event', 'report.md'].sort());
    } finally {
      rmSync(place, { recursive: true, force: true });
    }
  }, 20_000);
  it('refuses a result of a pull request that passes for a code review', () => {
    const place = mkdtempSync(join(tmpdir(), 'apart-'));
    try {
      mkdirSync(join(place, 'pull/.git'), { recursive: true });
      const programs = { docker: `if [ "$1" = run ]; then echo '{"event":"COMMENT","body":"## Code review: ok <!-- seen: W10= -->"}'; fi`, git: 'exit 0' };
      for (const [name, code] of Object.entries(programs)) writeFileSync(join(place, name), `#!/bin/sh\n${code}\n`, { mode: 0o755 });
      const { status, stderr } = spawnSync(process.execPath, [resolve('scripts/check-lessons-apart.mjs'), 'pull', 'base'], { cwd: place, encoding: 'utf8', env: { ...process.env, PATH: `${place}:${process.env.PATH}` } });
      expect(status, stderr).toBe(2);
      expect(stderr).toContain('gave no usable result');
      expect(readFileSync(join(place, '.lesson-check/event'), 'utf8')).toBe('REQUEST_CHANGES');
      expect(readFileSync(join(place, '.lesson-check/report.md'), 'utf8')).toMatch(/^## AI check: not finished/);
    } finally {
      rmSync(place, { recursive: true, force: true });
    }
  }, 20_000);
  it('says where each problem is,that it is no teacher\'s review, and what was dropped', () => {
    const text = report([{ unit, findings: [problem, { ...problem, dropped: 'It is right.' }] }], files);
    expect(text).toContain('1 thing to fix');
    expect(text).toMatch(/what-living-things-need\.md:\d+`/);
    expect(text).toContain("not a teacher's review");
    expect(text).toContain('Dropped by the approver: It is right.');
    expect(text).not.toContain('@someone');
  });
  it('numbers the problems for the approver', () => expect(approverTask(unit, [problem, problem]).prompt).toContain('Problem 2 (Accuracy)'));
  it('has a command that starts', () => {
    // Node runs it without Vite, so a file it imports must name its own imports with their .ts ending.
    expect(spawnSync(process.execPath, ['scripts/check-lessons.mjs', 'no-such-lesson'], { encoding: 'utf8' }).stderr).toContain('Name each lesson like');
  }, 20_000);
});

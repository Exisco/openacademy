import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parse } from 'yaml';
import { draw, drawExam } from '../src/exams/drawing';
import { getPlannedLesson } from '../src/curriculum/catalogue';
import { examProblems, examSchema } from '../src/exams/format';
import { bandFor, countRight, markAnswers } from '../src/exams/marking';
import { starterExam } from '../src/exams/starter';
import { renderLessonText } from '../src/lessons/render';
import { workOut } from './work-out-answers';

describe('marking', () => {
  it('tells right, wrong and unanswered apart, even when the first choice is right', () =>
    expect(markAnswers([0, 2, null], [0, 1, 0])).toEqual(['right', 'wrong', 'unanswered']));
  it('counts only right answers', () => expect(countRight(['right', 'wrong', 'unanswered', 'right'])).toBe(2));
  it.each([[8, 8, 'all'], [5, 8, 'most'], [4, 8, 'some'], [0, 8, 'some']] as const)('%i of %i gets the "%s" words', (right, total, band) =>
    expect(bandFor(right, total)).toBe(band));
});

describe('drawing questions', () => {
  const concepts = [[0, 1, 2, 3, 4, 5], [6, 7, 8, 9, 10, 11]];
  it('takes the same number from every concept, in concept order', () => {
    const asked = drawExam(concepts, 2, []);
    expect(asked.map((q) => (q < 6 ? 0 : 1))).toEqual([0, 0, 1, 1]);
    expect(new Set(asked).size).toBe(4);
  });
  it('brings only new questions until a concept runs out', () => {
    const seen: number[] = [];
    const tries = [1, 2, 3].flatMap(() => {
      const asked = draw(concepts[0], 2, seen);
      for (const q of asked) seen[q] = (seen[q] ?? 0) + 1;
      return asked;
    });
    expect(new Set(tries).size).toBe(6);
  });
  it('never asks for more than there are', () => expect(draw([4, 5], 5, [])).toHaveLength(2));
});

describe('exam rules', () => {
  const credits = { minutes: 5, author: 'mulat', aiUse: 'drafted', review: { status: 'pending' } };
  const question = (n: number, change = {}) => ({ ask: `What comes after ${n}?`, choices: [`${n + 1}`, `${n - 1}`], answer: `${n + 1}`, why: 'Count.', ...change });
  const concept = (from: number, change = {}) => ({ name: `From ${from}`, questions: [question(from, change), question(from + 1), question(from + 2)] });
  const lesson = (...concepts: object[]) => ({ plan: 'count-to-100', each: 1, ...credits, concepts });
  const accepted = (value: object) => examSchema.safeParse(value).success;

  it('accept a complete lesson exam', () => expect(accepted(lesson(concept(10), concept(20)))).toBe(true));
  it.each([
    ['an answer that is not a choice', lesson(concept(10, { answer: '99' }), concept(20))],
    ['the same choice twice', lesson(concept(10, { choices: ['11', '11'] }), concept(20))],
    ['an unknown field', lesson(concept(10, { hint: 'x' }), concept(20))],
    ['the same question twice', lesson(concept(10), concept(10))],
    ['too few questions for new tries', { ...lesson(concept(10), concept(20)), each: 2 }],
    ['a lesson outside the plan', { ...lesson(concept(10), concept(20)), plan: 'made-up' }],
  ])('refuse %s', (_, exam) => expect(accepted(exam)).toBe(false));

  const mixed = (...plans: string[]) => ({ title: 'Mixed', ...credits, concepts: plans.map((plan) => ({ plan, questions: [question(3)] })) });
  it('accept a mixed exam for one grade and subject', () => expect(accepted(mixed('count-to-100', 'make-ten'))).toBe(true));
  it('refuse a mixed exam across grades', () => expect(accepted(mixed('count-to-100', '24-hour-time'))).toBe(false));
});

describe('the starter for a new lesson', () => {
  const starter = starterExam(getPlannedLesson('make-ten'));
  const fill = (text: string) => {
    let n = 10;
    return text
      .replace('author: ""', 'author: mulat')
      .replace('aiUse: ""', 'aiUse: drafted')
      .replaceAll('name: ""', 'name: "Count"')
      .replace(/ask: ""\n( +)choices: .+\n +answer: ""\n +why: ""/g, (_, gap) => `ask: "After ${++n}?"\n${gap}choices: ["1", "2", "3"]\n${gap}answer: "2"\n${gap}why: "Count."`);
  };
  it('is a complete exam once its blanks are filled in', () => {
    expect(fill(starter).replace(/^#.*$/gm, '')).not.toContain('""');
    expect(examProblems(parse(fill(starter)))).toEqual([]);
  });
  it('is refused until then, naming each blank', () => {
    const problems = examProblems(parse(starter)).join('\n');
    for (const place of ['author', 'aiUse', 'concepts.0.name', 'concepts.1.questions.5.why']) expect(problems).toContain(`${place}: `);
    expect(examProblems(parse(fill(starter).replace('"Count."', '""')))).toHaveLength(1);
  });
});

const folder = 'src/content/exams';
const files = readdirSync(folder, { recursive: true, encoding: 'utf8' }).filter((f) => f.endsWith('.yaml'));
describe.each(files)('%s', (file) => {
  const data = parse(readFileSync(`${folder}/${file}`, 'utf8'));
  const problems = examProblems(data);
  it('follows the exam rules, with no blanks', () => expect(problems).toEqual([]));
  if (problems.length) return;
  const exam = examSchema.parse(data);
  const all = exam.concepts.flatMap((c) => c.questions.map((q) => ({ ...q, plan: 'plan' in exam ? exam.plan : c.plan! })));

  it('is named after its lesson and draws every picture', () => {
    if ('plan' in exam) expect(file.endsWith(`/${exam.plan}.yaml`)).toBe(true);
    for (const q of all) for (const text of [q.ask, q.why, ...q.choices]) expect(() => renderLessonText(text, 'en')).not.toThrow();
  });
  it('spreads the right answers over the choices', () => {
    if (!('plan' in exam)) return;
    const first = all.filter((q) => q.choices[0] === q.answer).length;
    expect(first).toBeGreaterThan(all.length / 6);
    expect(first).toBeLessThan(all.length / 1.8);
  });
  it('shows correct sums in the explanations', () => {
    for (const q of all) {
      for (const [sum, left, right] of q.why.replace(/(\d),(?=\d{3})/g, '$1').matchAll(/(?<![\d/] ?[+−×÷] ?|[\d/])(\d+(?: [+−×÷] \d+)+) = (\d+)(?![\d/])/g)) {
        const [first, ...rest] = left.split(/ (?=[+−×÷])/);
        const total = rest.reduce((n, part) => {
          const by = Number(part.slice(2));
          return { '+': n + by, '−': n - by, '×': n * by, '÷': n / by }[part[0]]!;
        }, Number(first));
        expect(`${sum} is ${total}`).toBe(`${sum} is ${right}`);
      }
    }
  });
  it('has the right answer wherever it can be worked out', () => {
    for (const q of all) {
      const worked = workOut(q.plan, q.ask, q.choices);
      if (worked !== undefined) expect(`${q.ask} ${q.answer}`).toBe(`${q.ask} ${worked}`);
    }
  });
});

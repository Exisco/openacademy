/** Splits one finished try into totals. The try itself is never stored or logged, and nothing about who sent it is read. */
import type { ExamKey } from '../exams/key';
import { resultOf } from '../usage/format';
import { lessonStates, together, type Try } from '../usage/results';
import { isDayFull } from './limits';
import type { Env } from './worker';

const columns = { notPassed: 'not_passed', passed: 'passed', perfect: 'perfect' } as const;
const isPlace = (value: unknown, count: number): value is number => Number.isInteger(value) && (value as number) >= 0 && (value as number) < count;

/** Only the ID is checked here. The rest needs the exam's key. */
function read(body: string): Partial<Record<keyof Try, unknown>> & { exam: string } | null {
  try {
    const sent = JSON.parse(body);
    return typeof sent?.exam === 'string' && /^[a-z0-9-]{1,80}$/.test(sent.exam) ? sent : null;
  } catch {
    return null;
  }
}

/** Whether the page could have sent this. Anything else would add rows that mean nothing. */
function fits(sent: Partial<Record<keyof Try, unknown>>, { lessons, questions, each }: ExamKey): sent is Try {
  if (!Array.isArray(sent.lessons) || sent.lessons.length !== lessons.length || !sent.lessons.every((s) => lessonStates.includes(s))) return false;
  const { answers, before } = sent;
  if (!Array.isArray(answers) || !answers.every((a) => Array.isArray(a) && isPlace(a[0], questions.length) && (a[1] === null || isPlace(a[1], questions[a[0]].choices.length)))) return false;
  if (new Set(answers.map(([place]) => place)).size !== answers.length || answers.every(([, choice]) => choice === null)) return false;
  if (before !== null && !isPlace(before, answers.length + 1)) return false;
  const inConcept = (concept: number) => questions.filter((q) => q.concept === concept).length;
  return [...new Set(questions.map((q) => q.concept))].every((concept) =>
    answers.filter(([place]) => questions[place].concept === concept).length === (each ?? inConcept(concept)));
}

/** Returns the HTTP status to answer with. */
export async function addTry(body: string, request: Request, env: Env): Promise<number> {
  const { ASSETS, DB } = env;
  const sent = read(body);
  if (!sent) return 400;
  const file = await ASSETS.fetch(new URL(`/exams/${sent.exam}/key.json`, request.url));
  if (!file.ok) return 404;
  const key = (await file.json()) as ExamKey;
  // The page was opened before the exam changed, so its places may point at other questions.
  if (sent.edition !== key.edition) return 409;
  if (!fits(sent, key)) return 400;

  const { exam, lessons, answers } = sent;
  // One row for each answer, and one in each of the other two tables.
  if (await isDayFull(env, answers.length + 2)) return 503;
  const right = answers.filter(([place, choice]) => choice === key.questions[place].right).length;
  const first = sent.before === null ? 1 : 0;
  const column = columns[resultOf(right, answers.length)];
  // In order of the question's ID, so that the order asked isn't kept either.
  const chosen = answers.map(([place, choice]) => [key.questions[place].id, lessons[key.questions[place].lesson], choice ?? -1]).sort();
  await DB.batch([
    DB.prepare(`INSERT INTO exam_counts (id, ${column}) VALUES (?, 1) ON CONFLICT (id) DO UPDATE SET ${column} = ${column} + 1`).bind(exam),
    DB.prepare('INSERT INTO exam_results VALUES (?, ?, ?, ?, ?, ?, 1) ON CONFLICT DO UPDATE SET tries = tries + 1')
      .bind(exam, key.edition, together(lessons), sent.before ?? -1, right, answers.length),
    DB.prepare(`INSERT INTO answer_results
        SELECT ?1, value ->> 0, value ->> 1, ?2, value ->> 2, 1 FROM json_each(?3) WHERE true
        ON CONFLICT DO UPDATE SET times = times + 1`)
      .bind(exam, first, JSON.stringify(chosen)),
  ]);
  return 204;
}

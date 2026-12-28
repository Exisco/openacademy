/**
 * Decides whether a teacher's approval on a review issue counts, and writes their name on the lesson.
 * scripts/approvals.mjs runs it on GitHub. No AI takes part. Anyone can write an issue, so only the
 * person's GitHub number, the lesson and the results are read from one.
 */
import { createHash } from 'node:crypto';
import { z } from 'astro/zod';
import { parse } from 'yaml';
import { siteAddress } from '../config/address.ts';
import { plannedLessons, subjects, type PlannedLesson } from '../curriculum/catalogue.ts';
import { levels } from '../curriculum/levels.ts';
import { textToRead } from './text.ts';

const oneOf = (all: string[]) => z.array(z.enum(all as [string, ...string[]])).min(1);
const reviewer = z.object({
  github: z.string().regex(/^[a-z\d](-?[a-z\d])*$/i),
  githubId: z.number().int().positive(),
  contributor: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/),
  levels: oneOf(levels.map((l) => l.id)),
  subjects: oneOf(subjects.map((s) => s.id)),
  languages: oneOf(['en', 'fil']),
}).strict();
export type Reviewer = z.infer<typeof reviewer>;
export const readReviewers = (yaml: string): Reviewer[] =>
  z.array(reviewer).refine((list) => new Set(list.map((r) => r.githubId)).size === list.length, 'List each person once').parse(parse(yaml));

export type Part = 'lesson' | 'exam';
export type Parts<T> = Partial<Record<Part, T>>;
export const pathOf = (part: Part, { level, subject, id }: PlannedLesson) =>
  part === 'lesson' ? `src/content/lessons/${level}/${subject}/${id}.md` : `src/content/exams/${level}/${subject}/${id}.yaml`;

/** The questions of the review form that are read here. tests/approvals.test.ts checks that the form still asks them. */
export const questions = { lesson: 'Which lesson?', lessonResult: 'Your result for the lesson', examResult: 'Your result for the practice exam', changes: 'What needs to change?' };
/** And what the form for a mistake says when it is in a game. */
export const inGame = { question: 'Where is the mistake?', answer: 'In the game' };

/** The result that approves. Only these words do, or "Approve" alone, so "Approve once the typo is fixed" doesn't. */
export const approve = 'Approve: all six areas pass';
const approves = (result: string) => result === approve || /^approve[.!]?$/i.test(result);
const sendsBack = (result: string) => /^(send back|stop)\b/i.test(result);
const skipped = (result: string) => /^i checked only\b/i.test(result);

/** GitHub turns a form into headings, each with its answer below. */
export function readForm(body: string) {
  const answer = (question: string) => body.replace(/\r/g, '').split(/^### /m).find((s) => s.startsWith(`${question}\n`))?.slice(question.length).trim() ?? '';
  const id = /\/lessons\/([a-z0-9-]+)/.exec(answer(questions.lesson))?.[1];
  const results = { lesson: answer(questions.lessonResult), exam: answer(questions.examResult) };
  const partsWhere = (test: (result: string) => boolean) => (['lesson', 'exam'] as const).filter((part) => test(results[part]));
  const changes = answer(questions.changes);
  const wantsChanges = changes !== '' && changes !== '_No response_';
  // The results are free text. One we can't read, or an approval that asks for changes, is for a person to look at.
  const unclear = !approves(results.lesson) && !sendsBack(results.lesson) || !approves(results.exam) && !sendsBack(results.exam) && !skipped(results.exam)
    || (wantsChanges && !sendsBack(results.lesson) && !sendsBack(results.exam));
  return {
    plan: plannedLessons.find((p) => p.id === id),
    aboutGame: answer(inGame.question) === inGame.answer || /\/games\/[a-z0-9-]+/.test(answer(questions.lesson)),
    checked: partsWhere((r) => approves(r) || sendsBack(r)),
    approved: unclear ? [] : partsWhere(approves),
    unclear,
    wantsChanges: wantsChanges || sendsBack(results.lesson) || sendsBack(results.exam),
    stop: [results.lesson, results.exam].some((r) => /^stop\b/i.test(r)),
  };
}

interface Post { body: string | null; created_at: string; user: { id: number; login: string } | null }
export interface Approval { at: string; from: 'form' | 'comment'; parts: Part[] }

/** "/approve" may have words after it. "Approve" without the slash must be the whole comment, so "Approve once the typo is fixed" doesn't count. */
export const approvesInComment = (body: string) => /^\s*\/approve\b/i.test(body) || /^\s*approve[.!]?\s*$/i.test(body);

/** The latest time the issue's own writer approved. In a comment, that covers everything they checked. */
export function latestApproval(issue: Post, comments: Post[]): Approval | undefined {
  const { checked, approved } = readForm(issue.body ?? '');
  const comment = comments.findLast((c) => c.user?.id === issue.user?.id && approvesInComment(c.body ?? ''));
  if (comment && checked.length) return { at: comment.created_at, from: 'comment', parts: checked };
  return approved.length ? { at: issue.created_at, from: 'form', parts: approved } : undefined;
}

export const fingerprint = (file: string) => createHash('sha256').update(textToRead(file)).digest('hex').slice(0, 20);

/** What our own reply remembers: which text the person approved, however long it takes until that counts. */
export interface Memory { at: string; plan: string; read: Parts<string>; outcome: Outcome }
const mark = 'approval';
export const remember = (memory: Memory) => `<!-- ${mark} ${JSON.stringify(memory)} -->`;
export function recall(comments: Post[]): Memory | undefined {
  const ours = comments.filter((c) => c.user?.login === 'github-actions[bot]');
  const found = ours.map((c) => new RegExp(`<!-- ${mark} (\\{.*\\}) -->`).exec(c.body ?? '')?.[1]).findLast(Boolean);
  return found ? JSON.parse(found) : undefined;
}

export type Outcome = 'credit' | 'unconfirmed' | 'scope' | 'writer' | 'waiting' | 'changed';

/** `now` is what the site has, and `correction` says that an open pull request would change it. */
export function decide({ reviewer, plan, read, now, correction }: { reviewer?: Reviewer; plan: PlannedLesson; read: Parts<string>; now: Parts<string>; correction: boolean }): Outcome {
  if (!reviewer) return 'unconfirmed';
  if (!reviewer.levels.includes(plan.level) || !reviewer.subjects.includes(plan.subject) || !reviewer.languages.includes(plan.language)) return 'scope';
  const files = (Object.keys(read) as Part[]).map((part) => ({ part, file: now[part] }));
  if (files.some(({ file }) => file && /^author: (\S+)$/m.exec(file)?.[1] === reviewer.contributor)) return 'writer';
  if (correction) return 'waiting';
  return files.every(({ part, file }) => file && fingerprint(file) === read[part]) ? 'credit' : 'changed';
}

/** The file with this person among its reviewers. Everything else in it stays as it is. */
export function addReviewer(file: string, id: string, date: string): string {
  const block = /^review:\n(?:[ \t]+.*\n)+/m;
  const found = block.exec(file)?.[0];
  if (!found) throw new Error('No review block');
  const day = (value: unknown) => (value instanceof Date ? value.toISOString() : String(value)).slice(0, 10);
  const had: { id: string; date: string }[] = (parse(found).review.reviewers ?? []).map((r: { id: string; date: unknown }) => ({ id: r.id, date: day(r.date) }));
  if (had.some((r) => r.id === id && r.date >= date)) return file;
  const list = [...had.filter((r) => r.id !== id), { id, date }];
  return file.replace(block, () => `review:\n  status: approved\n  reviewers:\n${list.map((r) => `    - id: ${r.id}\n      date: ${r.date}\n`).join('')}`);
}

const guide = `${siteAddress}/help-review/`;
/** What we answer, in English and Filipino. `pull` is a pull request on GitHub. */
export const replies: Record<Outcome, (pull?: number) => string> = {
  credit: (pull) => `Thank you! Your approval counts. Your name goes on the site once a person on our team has published #${pull}.\n\nSalamat! Tinanggap ang pag-apruba mo. Lalabas ang pangalan mo sa site kapag nailathala na ng aming team ang #${pull}.`,
  unconfirmed: () => `Thank you for your review! We've saved it. It counts as an approval once we have confirmed that you teach: [see how](${guide}#credit). You don't need to send it again.\n\nSalamat sa pagsusuri mo! Naitala na namin ito. Magiging pag-apruba ito kapag nakumpirma naming guro ka: [tingnan kung paano](${guide.replace('/help', '/fil/help')}#credit). Hindi mo na kailangang ipadala ulit.`,
  scope: () => 'Thank you! This lesson is outside the grades, subjects or languages we have noted for you, so a person on our team will look at it.\n\nSalamat! Wala ang araling ito sa mga grade, asignatura o wikang nakatala para sa iyo, kaya titingnan ito ng aming team.',
  writer: () => 'Thank you! You wrote this one, so its approval has to come from another teacher.\n\nSalamat! Ikaw ang sumulat nito, kaya ibang guro ang dapat mag-apruba.',
  waiting: (pull) => `Thank you! We've saved your approval. A correction is still on its way in #${pull}. Your name follows once it is on the site.\n\nSalamat! Naitala na ang pag-apruba mo. May pagtatama pang inihahanda sa #${pull}. Susunod ang pangalan mo kapag nasa site na ito.`,
  changed: () => 'Thank you! The text has changed since you read it. Please read it again on the site. If you agree with it, write `/approve` here.\n\nSalamat! Nagbago ang teksto mula nang mabasa mo ito. Pakibasa ulit sa site. Kung sang-ayon ka, isulat dito ang `/approve`.',
};
/** The labels an outcome adds. "needs a look" asks a person on our team to step in. */
export const labelFor: Record<Outcome, string | undefined> = {
  credit: 'approved', waiting: 'approved', changed: 'teacher to check', unconfirmed: 'needs a look', scope: 'needs a look', writer: 'needs a look',
};

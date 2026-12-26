/**
 * What becomes of a lesson that a teacher sends on GitHub, and what we answer. No AI takes part here, and nothing trusts
 * the words of an issue. scripts/submissions.mjs runs it. A person still merges.
 */
import { createHash } from 'node:crypto';
import { siteAddress } from '../config/address.ts';
import type { AiUse } from '../lessons/format.ts';
import type { Reviewer } from '../review/approvals.ts';
import { documentProblems, findDocument, readDocument, type Submission } from './document.ts';
import type { Slot } from './slots.ts';

/** The questions of the form that are read here. tests/submit.test.ts checks that the form still asks them, in this order. */
export const questions = { document: 'The finished lesson', aiUse: 'Who wrote it?', name: 'The name to show as its writer', confirm: 'Before you send' };
export const aiUseAnswers: Record<string, AiUse> = {
  'AI wrote the draft, and I checked and changed it': 'drafted',
  'I wrote it, and AI helped': 'assisted',
  'I wrote it without AI': 'none',
};

export const label = 'new lesson';
/** Somebody we trust says that our agents may bring this lesson in. */
export const readyLabel = 'ready to add';
export const branchFor = (issue: number) => `claude/lesson-${issue}`;
/** The issue that such a branch belongs to. */
export const issueOf = (branch: string) => Number(/^claude\/lesson-(\d+)$/.exec(branch)?.[1]) || undefined;

interface Post { body: string | null; created_at: string; user: { id: number; login: string } | null }

/** The parts of the form around the document. The document has headings of its own, so the last of each counts. */
export function readForm(body: string) {
  const text = `\n${body.replace(/\r/g, '')}`;
  const after = (question: string) => { const at = text.lastIndexOf(`\n### ${question}\n`); return at < 0 ? undefined : { at, from: at + question.length + 6 }; };
  const [ai, name, confirm] = [questions.aiUse, questions.name, questions.confirm].map(after);
  const answer = (one?: { from: number }, next?: { at: number }) => (one ? text.slice(one.from, next?.at).trim() : '');
  return {
    document: findDocument(text.slice(0, ai?.at)),
    aiUse: aiUseAnswers[answer(ai, name)],
    name: answer(name, confirm).split('\n')[0].trim(),
  };
}

/** The newest version that the writer sent: in the form, or later in a comment. */
export function latestDocument(issue: Post, comments: Post[]): string | undefined {
  const later = comments.filter((c) => c.user?.id === issue.user?.id).map((c) => findDocument(c.body ?? '')).findLast(Boolean);
  return later ?? readForm(issue.body ?? '').document;
}

export type Outcome = 'ready' | 'look' | 'problems' | 'unreadable' | 'taken' | 'unknown';
export interface Memory { read: string; outcome: Outcome }
const mark = /<!-- submission (\{.*\}) -->/;
export const remember = (memory: Memory) => `<!-- submission ${JSON.stringify(memory)} -->`;
/** What we last answered, and when. */
export function recall(comments: Post[]): (Memory & { at: string }) | undefined {
  const last = comments.findLast((c) => c.user?.login === 'github-actions[bot]' && mark.test(c.body ?? ''));
  return last && { ...JSON.parse(mark.exec(last.body!)![1]), at: last.created_at };
}
export const fingerprint = (document = '') => createHash('sha256').update(document).digest('hex').slice(0, 20);

const covers = (reviewers: Reviewer[], id: number | undefined, { level, subject, language }: Slot) =>
  reviewers.some((r) => r.githubId === id && r.levels.includes(level) && r.subjects.includes(subject) && r.languages.includes(language));

export interface Verdict { outcome: Outcome; problems: string[]; found?: Submission; slot?: Slot; trusted: (githubId?: number) => boolean }

/** `known` says whether a code was ever one of ours, for a lesson that somebody else wrote first. */
export function judge({ issue, comments, slots, known, reviewers }: { issue: Post; comments: Post[]; slots: Slot[]; known: (code: string) => boolean; reviewers: Reviewer[] }): Verdict {
  const document = latestDocument(issue, comments);
  const found = document === undefined ? undefined : readDocument(document);
  const slot = slots.find((s) => s.code === found?.code);
  const trusted = (id?: number) => !!slot && covers(reviewers, id, slot);
  const problems = found && slot ? documentProblems(found, slot) : [];
  const outcome = !found ? 'unreadable' : !slot ? (known(found.code) ? 'taken' : 'unknown') : problems.length ? 'problems' : trusted(issue.user?.id) ? 'ready' : 'look';
  return { outcome, problems, found, slot, trusted };
}

const page = `${siteAddress}/submit-lesson/`;
const pageFil = page.replace('/submit', '/fil/submit');
const mostProblems = 25;
/** Quoted words come from the sender, so they may not end the box, or call somebody by an @name. */
const boxed = (text: string) => text.replace(/`{3,}/g, "'''").replaceAll('@', '@\u200b');

export const replies: Record<Outcome, (problems: string[]) => string> = {
  ready: () => 'Thank you! Your lesson and its exam have everything they need. Next, our AI assistants add it to the site\'s files and check every answer. We\'ll send you a preview here, usually within a day or two.\n\nSalamat! Kumpleto ang aralin at pagsusulit mo. Susunod, ilalagay ito ng aming mga AI assistant sa mga file ng site at susuriin ang bawat sagot. Magpapadala kami rito ng preview, karaniwan sa loob ng isa o dalawang araw.',
  look: () => 'Thank you! Your lesson and its exam have everything they need. A person on our team reads it next, because this is your first lesson with us or it is outside the grades and subjects we have noted for you. Then we\'ll send you a preview here.\n\nSalamat! Kumpleto ang aralin at pagsusulit mo. Babasahin muna ito ng isang tao sa aming team, dahil ito ang una mong aralin sa amin o wala ito sa mga grade at asignaturang nakatala para sa iyo. Pagkatapos, magpapadala kami rito ng preview.',
  problems: (problems) => `Thank you for your lesson! A few things need to change before we can add it. Copy the box below into the same chat with your AI assistant. Then paste the new document here **as a comment**.

Salamat sa aralin mo! May ilang kailangang baguhin bago namin ito maidagdag. Kopyahin ang nasa kahon sa parehong chat ninyo ng AI assistant mo. Pagkatapos, i-paste rito ang bagong dokumento **bilang comment**.

\`\`\`text
Mulat checked the document. Please correct these points, keep everything else as it is, and give me the whole document again in one code block:

${problems.slice(0, mostProblems).map((p, i) => `${i + 1}. ${boxed(p)}`).join('\n')}${problems.length > mostProblems ? `\n\nThere are ${problems.length - mostProblems} more points like these. Check the whole document against the rules in my first message.` : ''}
\`\`\``,
  unreadable: () => `Thank you! We couldn't find the finished document here. It starts with "openacademy: 1". Ask your AI assistant for "the final document in one code block", use its copy button, and paste all of it here **as a comment**. If you haven't started with our message for AI assistants, [get it here](${page}).\n\nSalamat! Hindi namin makita rito ang tapos na dokumento. Nagsisimula ito sa "openacademy: 1". Hingin sa AI assistant mo ang "the final document in one code block", gamitin ang copy button nito, at i-paste rito ang lahat **bilang comment**. Kung hindi ka pa nagsimula sa aming mensahe para sa AI, [kunin ito rito](${pageFil}).`,
  unknown: () => `Thank you! We don't recognize the lesson code in your document, on the line that starts with "lesson:". [Choose your competency again](${page}) and copy the code from the new message. Then paste the document with that code here **as a comment**.\n\nSalamat! Hindi namin kilala ang code ng aralin sa dokumento mo, sa linyang nagsisimula sa "lesson:". [Piliin ulit ang kasanayan](${pageFil}) at kopyahin ang code mula sa bagong mensahe. Pagkatapos, i-paste rito ang dokumento na may ganoong code **bilang comment**.`,
  taken: () => 'Thank you! Another lesson for this competency was added while you were writing. A person on our team will compare the two and answer you here, so please keep your document.\n\nSalamat! May naidagdag nang ibang aralin para sa kasanayang ito habang nagsusulat ka. Ihahambing ng isang tao sa aming team ang dalawa at sasagot dito, kaya pakitago ang dokumento mo.',
};

/** Files that bringing in a lesson may change. */
export function strayFiles(paths: string[]): string[] {
  const own = paths.flatMap((p) => /^src\/content\/lessons\/(.+)\.md$/.exec(p)?.[1] ?? []);
  if (own.length !== 1) return ['It must add exactly one lesson.'];
  const allowed = [`src/content/lessons/${own[0]}.md`, `src/content/exams/${own[0]}.yaml`, 'src/curriculum/catalogue.ts', 'src/curriculum/competencies.ts', 'src/curriculum/topics.ts', 'tests/work-out-answers.ts'];
  return paths.filter((p) => !allowed.includes(p) && !/^src\/content\/contributors\/[a-z0-9-]+\.yaml$/.test(p));
}

export const announced = (sha: string) => `<!-- lesson ${sha} -->`;
/** `lesson` is its place in the files, such as grade-4/mathematics/round-numbers. */
export function announcement({ lesson, preview, sha, changes }: { lesson: string; preview: string; sha: string; changes: string }) {
  const [read, exam] = [`${preview}/lessons/${lesson.split('/').at(-1)}/`, `${preview}/exams/${lesson.replaceAll('/', '-')}/`];
  return `Your lesson is ready to look at! Read the [lesson](${read}) and its [practice exam](${exam}) the way children will see them. Our AI check may have led to small corrections: here are [the files](${changes}).

If something is wrong, tell us here, or paste a new version of the document as a comment. If all is well, you don't need to do anything. A person on our team publishes it, and then another teacher can review it.

Handa nang tingnan ang aralin mo! Basahin ang [aralin](${read}) at ang [pagsusulit](${exam}) gaya ng makikita ng mga bata. Maaaring may maliliit na pagtatama mula sa aming AI check: narito ang [mga file](${changes}).

Kung may mali, sabihin mo rito, o i-paste ang bagong bersyon ng dokumento bilang comment. Kung ayos na, wala ka nang kailangang gawin. Isang tao sa aming team ang maglalathala nito, at saka ito masusuri ng ibang guro.

${announced(sha)}`;
}

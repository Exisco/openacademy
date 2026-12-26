/**
 * The standard document that a teacher's own AI writes, and that the teacher pastes on GitHub: one lesson with its
 * exam, in Markdown, with a few details on top. src/submit/prompt.ts asks for it, and this file reads it, says what is
 * wrong with it in words that the teacher can paste back to their AI, and turns it into our own two files.
 *
 * It has no code fences, because it is copied out of one: a picture is "[picture: count mango 5]" on its own line.
 * Anyone can send one, so nothing here trusts its words.
 */
import type { PlannedLesson } from '../curriculum/catalogue.ts';
import { perLevel } from '../exams/drawing.ts';
import { examProblems, wrongSums } from '../exams/format.ts';
import { findContacts, findHeadingProblems, findProblems } from '../lessons/checks.ts';
import { parseParts, parts, toMarkdown, type AiUse, type LessonParts } from '../lessons/format.ts';
import { renderLessonText } from '../lessons/render.ts';
import type { Slot } from './slots.ts';

export const version = 1;
export const examHeading = 'Practice exam';
export const longestTitle = 80;

interface Question { ask: string; level?: 'easy' | 'hard'; choices: string[]; right: number[]; why: string }
interface Skill { name: string; questions: Question[] }
export interface Submission { code: string; title: string; minutes: number; materials: string; lesson: string; exam: Skill[] }

const start = /^[ \t]*openacademy:.*$/m;

/** The document inside a longer text, without what an AI or a chat window wraps around it. Nothing if there is none. */
export function findDocument(text: string): string | undefined {
  const clean = text.replace(/\r\n?/g, '\n').replace(/\p{Cf}/gu, '').replace(/\u00a0/g, ' ')
    // Some AIs write a picture the way our own files do. Every other fence is only wrapping.
    .replace(/^([ \t]*)```picture\n\s*(.+)\n\s*```[ \t]*$/gm, '$1[picture: $2]')
    .replace(/^[ \t]*(```|~~~).*\n?/gm, '');
  const at = clean.search(start);
  return at < 0 ? undefined : clean.slice(at).trim();
}

const official = [...parts.map((p) => p.heading), examHeading];

function readQuestion(block: string): Question {
  const [heading, ...lines] = block.split('\n');
  const choice = /^\s*[-*+] \[([ xX]?)\] *(.+?)\s*$/;
  const why = /^\s*(?:\*\*(?:why|bakit)(?::\*\*|\*\*\s*:)|(?:why|bakit)\s*:)\s*/i;
  const firstChoice = lines.findIndex((l) => choice.test(l));
  const whyAt = lines.findIndex((l, i) => i > firstChoice && why.test(l));
  const choices = lines.slice(0, whyAt < 0 ? undefined : whyAt).flatMap((l) => choice.exec(l) ?? []).filter((_, i) => i % 3);
  const marks = choices.filter((_, i) => i % 2 === 0);
  return {
    ask: lines.slice(0, firstChoice < 0 ? undefined : firstChoice).join('\n').trim(),
    level: /\b(easy|hard)\b/i.exec(heading)?.[1].toLowerCase() as Question['level'],
    choices: choices.filter((_, i) => i % 2),
    right: marks.flatMap((mark, i) => (/x/i.test(mark) ? [i] : [])),
    why: whyAt < 0 ? '' : lines.slice(whyAt).join('\n').replace(why, '').trim(),
  };
}

export function readDocument(document: string): Submission {
  // Headings keep their English names, but not every AI keeps their capitals.
  const text = document.replace(/^## +(.+?)[ \t]*$/gm, (line, name: string) => {
    const known = official.find((o) => o.toLowerCase() === name.replace(/[*:]/g, '').trim().toLowerCase());
    return known ? `## ${known}` : line;
  });
  const body = text.search(/^## /m);
  const [top, rest] = body < 0 ? [text, ''] : [text.slice(0, body), text.slice(body)];
  const detail = (name: string) => new RegExp(`^[ \\t]*${name}:[ \\t]*(.*)$`, 'mi').exec(top)?.[1].trim().replace(/^(["'])(.*)\1$/, '$2') ?? '';
  const examAt = rest.search(new RegExp(`^## ${examHeading}$`, 'm'));
  const [lesson, exam] = examAt < 0 ? [rest, ''] : [rest.slice(0, examAt), rest.slice(examAt)];
  return {
    code: detail('lesson').toLowerCase(),
    title: detail('title'),
    minutes: Number(/^\d+/.exec(detail('minutes'))?.[0] ?? NaN),
    materials: detail('materials'),
    lesson: lesson.trim().replace(/^([ \t]*)\[picture: *(.+?) *\][ \t]*$/gim, '$1```picture\n$1$2\n$1```'),
    exam: exam.split(/^### +/m).slice(1).map((skill) => {
      const [name, ...questions] = skill.split(/^#### +/m);
      return { name: name.split('\n')[0].replace(/^(skill|kasanayan) *\d+ *[:.–-]* */i, '').replace(/\*/g, '').trim(), questions: questions.map(readQuestion) };
    }),
  };
}

const drawn = (text: string) => text.replace(/^([ \t]*)\[picture: *(.+?) *\][ \t]*$/gim, '$1```picture\n$1$2\n$1```');

/** Where the right answer goes in each question: spread evenly over the choices, in an order that nobody can guess. */
function places(questions: Question[]): number[] {
  const mix = (text: string) => [...text].reduce((n, c) => (Math.imul(n, 31) + c.charCodeAt(0)) >>> 0, 7) * 2654435761 % 4294967296;
  const order = questions.map((q, i) => ({ i, by: mix(q.ask) })).sort((a, b) => a.by - b.by);
  return order.reduce<number[]>((found, { i }, rank) => { found[i] = rank % questions[i].choices.length; return found; }, []);
}

/** The exam as src/exams/format.ts wants it. An AI likes to put the right answer in the same place, so the choices move. */
function examData(plan: string, skills: Skill[], credits: { author: string; aiUse: AiUse }) {
  const all = skills.flatMap((s) => s.questions);
  const place = places(all);
  const each = skills.length > 2 ? 2 : 3;
  const young = /^grade-[123]$/;
  return (level: string) => ({
    plan,
    minutes: Math.max(5, Math.round(each * skills.length * (young.test(level) ? 1 : 1.5))),
    each,
    ...credits,
    review: { status: 'pending' as const },
    concepts: skills.map(({ name, questions }) => ({
      name,
      questions: questions.map((q) => {
        const answer = q.choices[q.right[0]] ?? '';
        const others = q.choices.filter((_, i) => i !== q.right[0]);
        others.splice(place[all.indexOf(q)], 0, answer);
        return { ask: drawn(q.ask), level: q.level, choices: others, answer, why: q.why };
      }),
    })),
  });
}
type ExamData = ReturnType<ReturnType<typeof examData>>;

const quote = (text: string) => JSON.stringify(text);
const textBlock = (text: string) => (text.includes('\n') ? `|\n${text.replace(/^(?=.)/gm, '          ')}` : quote(text));
const toYaml = (exam: ExamData) => `plan: ${exam.plan}
minutes: ${exam.minutes}
each: ${exam.each}
author: ${exam.author}
aiUse: ${exam.aiUse}
review:
  status: pending
concepts:
${exam.concepts.map(({ name, questions }) => `  - name: ${quote(name)}
    questions:
${questions.map((q) => `      - ask: ${textBlock(q.ask)}
        level: ${q.level}
        choices: [${q.choices.map(quote).join(', ')}]
        answer: ${quote(q.answer)}
        why: ${textBlock(q.why)}
`).join('')}`).join('')}`;

/** The lesson's file and its exam's. Use it only on a document without problems. */
export function toFiles(found: Submission, plan: Pick<PlannedLesson, 'id' | 'level'>, credits: { author: string; aiUse: AiUse }) {
  return {
    lesson: toMarkdown({ plan: plan.id, minutes: found.minutes, materials: found.materials, ...credits }, parseParts(found.lesson)),
    exam: toYaml(examData(plan.id, found.exam, credits)(plan.level)),
  };
}

const markup = /<(!--|\/?[a-z][^<>]*>)/i;
const short = (text: string) => { const line = text.split('\n')[0]; return line.length > 60 ? `${line.slice(0, 57)}...` : line; };

/** Everything that keeps the document from becoming a lesson, for the teacher to give back to their AI. */
export function documentProblems(found: Submission, slot: Slot): string[] {
  const { language } = slot;
  const problems: string[] = [];
  const draws = (name: string, text: string) => {
    try { renderLessonText(text, language); } catch (error) { problems.push(`${name}: ${(error as Error).message}`); }
    if (markup.test(text)) problems.push(`${name} has HTML in it. Use only Markdown.`);
    if (/^\s*(\d+\. *)?(\.\.\.|…)\s*$/m.test(text)) problems.push(`${name} still has "..." where text should be.`);
  };

  if (!found.title) problems.push('The details at the top have no "title".');
  if (found.title.length > longestTitle) problems.push(`The title is longer than ${longestTitle} characters.`);
  for (const [name, text] of [['title', found.title], ['materials', found.materials]]) { problems.push(...findContacts(name, text)); if (markup.test(text)) problems.push(`"${name}" has HTML in it.`); }

  let lesson: LessonParts | undefined;
  try { lesson = parseParts(found.lesson); } catch (error) { problems.push(`${(error as Error).message.replace('Lesson parts must be:', 'The lesson needs these "##" headings, in this order:')}`); }
  if (lesson) {
    problems.push(...findProblems({ minutes: found.minutes, materials: found.materials, parts: lesson }).map((p) => p.message), ...findHeadingProblems(slot, lesson));
    for (const { key, heading } of parts) draws(`"${heading}"`, lesson[key]);
  }

  if (!found.exam.length) return [...problems, `The "## ${examHeading}" part is missing, or its skills have no "### Skill 1: ..." headings.`];
  if (found.exam.length < 2 || found.exam.length > 4) problems.push(`The exam has ${found.exam.length} skill${found.exam.length === 1 ? '' : 's'}. It needs 2 to 4.`);
  const before = problems.length;
  found.exam.forEach((skill, s) => {
    if (!skill.name) problems.push(`Skill ${s + 1} has no name.`);
    for (const level of ['easy', 'hard'] as const) {
      const count = skill.questions.filter((q) => q.level === level).length;
      if (count < perLevel) problems.push(`Skill ${s + 1} needs at least ${perLevel} ${level} questions. It has ${count}.`);
    }
    skill.questions.forEach((q, i) => {
      const name = `Skill ${s + 1}, question ${i + 1} ("${short(q.ask)}")`;
      const whole = [q.ask, ...q.choices, q.why].join('\n');
      if (!q.ask) problems.push(`Skill ${s + 1}, question ${i + 1} has no question text.`);
      if (!q.level) problems.push(`${name} doesn't say "(easy)" or "(hard)" in its heading.`);
      if (q.choices.length < 2 || q.choices.length > 5) problems.push(`${name} needs 2 to 5 choices, each on its own line like "- [ ] choice".`);
      if (q.right.length !== 1) problems.push(`${name} needs exactly one right choice, marked "- [x]". It has ${q.right.length}.`);
      if (new Set(q.choices).size !== q.choices.length) problems.push(`${name} has the same choice twice.`);
      if (!q.why) problems.push(`${name} has no "Why:" line.`);
      if (/\b(all|none|both) of (the above|these)\b|\blahat ng (nabanggit|nasa itaas)\b/i.test(q.choices.join('\n')) || /\b(choice|option|letter|answer) [A-E]\b|\b(first|second|third|last) (choice|option)\b/i.test(q.why))
        problems.push(`${name} depends on the order of its choices, and the site changes that order. Don't use "all of the above" or "choice B".`);
      problems.push(...findContacts(name, whole), ...wrongSums(q.why).map(({ sum, total }) => `${name}: "${sum}" is wrong. It makes ${total}.`));
      draws(name, drawn(whole));
    });
  });
  // The exam's own rules, for what the list above doesn't name. A new lesson isn't in the plan yet.
  if (problems.length === before) {
    const rules = examProblems(examData('new', found.exam, { author: 'new', aiUse: 'drafted' })(slot.level));
    problems.push(...rules.filter((p) => !p.startsWith('plan: ')).map((p) => `Practice exam, ${p}`));
  }
  return problems;
}

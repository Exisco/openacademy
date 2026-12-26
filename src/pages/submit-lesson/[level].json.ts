/** The lessons that a teacher can choose at /submit-lesson/ for one grade, and the message for their AI. */
import type { APIRoute, GetStaticPaths } from 'astro';
import { getLessons } from '../../lessons/library';
import { competencyLists, lessonCompetencies } from '../../curriculum/competencies';
import { levels } from '../../curriculum/levels';
import { promptFor } from '../../submit/prompt';
import { openSlots, type Slot } from '../../submit/slots';

/** `message` has these marks where the chosen lesson goes. */
export interface Choices { slots: Pick<Slot, 'code' | 'subject' | 'title' | 'term' | 'text' | 'textLanguage'>[]; messages: Record<string, { planned: string; open: string }> }

export const getStaticPaths = (() => levels.filter((l) => l.open).map(({ id }) => ({ params: { level: id } }))) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ params }) => {
  const written = new Set((await getLessons()).map((l) => l.plan.id));
  const slots = openSlots({ lists: competencyLists, pairs: lessonCompetencies, written: (plan) => written.has(plan.id) }).filter((s) => s.level === params.level);
  const message = (slot: Slot, title?: string) => promptFor({ ...slot, code: '{{code}}', title, text: '{{text}}' });
  const messages = Object.fromEntries(slots.map((s) => [s.subject, { planned: message(s, '{{title}}'), open: message(s) }]));
  return Response.json({ slots: slots.map(({ code, subject, title, term, text, textLanguage }) => ({ code, subject, title, term, text, textLanguage })), messages } satisfies Choices);
};

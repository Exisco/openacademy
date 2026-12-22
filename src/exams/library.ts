/** The published practice exams, joined to their place in the plan. */
import { getCollection } from 'astro:content';
import { getPlannedLesson } from '../curriculum/catalogue';

export async function getExams() {
  const entries = await getCollection('exams');
  return entries
    .map((entry) => {
      const plans = [...new Set(entry.data.questions.map((q) => q.plan))].map(getPlannedLesson);
      const { level, subject, language } = plans[0];
      const terms = new Set(plans.map((p) => p.term));
      return {
        id: entry.id.replaceAll('/', '-'),
        level, subject, language, plans,
        /** Only when every question is taught in the same term. */
        term: terms.size === 1 ? plans[0].term : undefined,
        facts: entry.data,
      };
    })
    .sort((a, b) => a.id.localeCompare(b.id));
}

export type Exam = Awaited<ReturnType<typeof getExams>>[number];

export const examUrl = (id: string) => `/exams/${id}/`;

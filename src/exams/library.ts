/** The published practice exams, joined to their place in the plan. */
import { getCollection } from 'astro:content';
import { getPlannedLesson, plannedLessons } from '../curriculum/catalogue';

export async function getExams() {
  const entries = await getCollection('exams');
  const order = plannedLessons.map((p) => p.id);
  return entries
    .map(({ id, data: facts }) => {
      const forLesson = 'plan' in facts ? getPlannedLesson(facts.plan) : undefined;
      const concepts = facts.concepts.map((c) => {
        const plan = forLesson ?? getPlannedLesson(c.plan!);
        return { name: c.name ?? plan.title, plan, questions: c.questions };
      });
      const plans = [...new Set(concepts.map((c) => c.plan))];
      const { level, subject, language } = plans[0];
      const terms = new Set(plans.map((p) => p.term));
      return {
        id: id.replaceAll('/', '-'),
        title: 'title' in facts ? facts.title : forLesson!.title,
        level, subject, language, plans, concepts, facts,
        /** Set when the exam practises one lesson, and missing for a mixed exam. */
        lesson: forLesson,
        /** Questions drawn from each concept for one try. Mixed exams ask them all. */
        each: 'each' in facts ? facts.each : undefined,
        /** How many questions one try asks. */
        length: concepts.reduce((sum, c) => sum + ('each' in facts ? facts.each : c.questions.length), 0),
        /** Only when every question is taught in the same term. */
        term: terms.size === 1 ? plans[0].term : undefined,
      };
    })
    .sort((a, b) => order.indexOf(a.plans[0].id) - order.indexOf(b.plans[0].id) || a.id.localeCompare(b.id));
}

export type Exam = Awaited<ReturnType<typeof getExams>>[number];

export const examUrl = (id: string) => `/exams/${id}/`;

export const examForLesson = async (planId: string) => (await getExams()).find((e) => e.lesson?.id === planId);

/** The published lessons, joined to their place in the plan. */
import { getCollection } from 'astro:content';
import { getPlannedLesson } from '../curriculum/catalogue';
import type { Language } from '../curriculum/levels';
import { parseParts } from './format';

export async function getLessons() {
  const entries = await getCollection('lessons');
  return entries.map((entry) => {
    const plan = getPlannedLesson(entry.data.plan);
    try {
      return { plan, facts: entry.data, parts: parseParts(entry.body ?? '') };
    } catch (error) {
      throw new Error(`${entry.filePath}: ${(error as Error).message}`);
    }
  });
}

export type Lesson = Awaited<ReturnType<typeof getLessons>>[number];

export const lessonUrl = (planId: string) => `/lessons/${planId}/`;

const aiLabels = {
  en: {
    none: 'Written by a teacher',
    assisted: 'Teacher-written with AI assistance',
    drafted: 'AI-drafted, teacher-edited and reviewed',
    unreviewed: 'AI-drafted, not yet reviewed',
  },
  fil: {
    none: 'Isinulat ng guro',
    assisted: 'Isinulat ng guro sa tulong ng AI',
    drafted: 'AI ang gumawa ng draft, inayos at sinuri ng guro',
    unreviewed: 'AI ang gumawa ng draft, hindi pa nasusuri',
  },
};

/** An AI draft may not claim a teacher's review before it has one. */
export const aiLabel = ({ facts }: { facts: Pick<Lesson['facts'], 'aiUse' | 'review'> }, language: Language = 'en') =>
  aiLabels[language][facts.aiUse === 'drafted' && facts.review.status === 'pending' ? 'unreviewed' : facts.aiUse];

/** The published lessons, joined to their place in the plan. */
import { getCollection } from 'astro:content';
import { byOneTeacher, type Contributor } from '../contributors/credits';
import { getPlannedLesson } from '../curriculum/catalogue';
import type { SiteLanguage } from '../curriculum/levels';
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
    unreviewed: "AI-drafted, ready for a teacher's review",
    another: "AI-drafted, ready for another teacher's review",
  },
  fil: {
    none: 'Isinulat ng guro',
    assisted: 'Isinulat ng guro sa tulong ng AI',
    drafted: 'AI ang gumawa ng draft, inayos at sinuri ng guro',
    unreviewed: 'AI ang gumawa ng draft, handa na para sa pagsusuri ng guro',
    another: 'AI ang gumawa ng draft, handa na para sa pagsusuri ng ibang guro',
  },
  ceb: {
    none: 'Gisulat sa magtutudlo',
    assisted: 'Gisulat sa magtutudlo sa tabang sa AI',
    drafted: 'AI ang naghimo sa draft, giayo ug gisusi sa magtutudlo',
    unreviewed: 'AI ang naghimo sa draft, andam na para sa pagsusi sa magtutudlo',
    another: 'AI ang naghimo sa draft, andam na para sa pagsusi sa laing magtutudlo',
  },
};

/** An AI draft may not claim a teacher's review before it has one. */
export const aiLabel = ({ facts }: { facts: Pick<Lesson['facts'], 'aiUse' | 'review'> }, author: Contributor, language: SiteLanguage = 'en') =>
  aiLabels[language][facts.aiUse !== 'drafted' || facts.review.status !== 'pending' ? facts.aiUse : byOneTeacher(author) ? 'another' : 'unreviewed'];

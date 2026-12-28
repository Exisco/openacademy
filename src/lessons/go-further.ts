/**
 * An optional extra at the end of a lesson, for children who want more. It goes beyond the DepEd
 * competency, so it has its own file and its own review, and the lesson and its exam stay as they are.
 */
import { getCollection } from 'astro:content';

const answersHeading = /^## Answers$/m;

export async function goFurtherFor(planId: string) {
  const entry = (await getCollection('goFurther')).find((e) => e.data.lesson === planId);
  if (!entry) return;
  const [text, answers, ...more] = (entry.body ?? '').split(answersHeading).map((part) => part.trim());
  if (!text || !answers || more.length) throw new Error(`${entry.filePath}: write the activities, then "## Answers" once`);
  return { facts: entry.data, text, answers };
}

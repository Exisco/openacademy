/** The written Kindergarten lessons, joined to their place in the plan. */
import { getCollection } from 'astro:content';
import { competencyLists } from '../curriculum/competencies';
import { getPictureBook, pictureBooks } from './plan';

const goals = competencyLists.filter((list) => list.level === 'kinder').flatMap((list) => list.competencies);

export async function getPictureBooks() {
  const books = (await getCollection('kindergarten')).map(({ id, data }) => {
    const plan = getPictureBook(id);
    return { plan, facts: data, goals: plan.goals.map((goal) => goals.find((g) => g.id === goal)!) };
  });
  const order = pictureBooks.map((b) => b.id);
  return books.sort((a, b) => order.indexOf(a.plan.id) - order.indexOf(b.plan.id));
}
export type WrittenBook = Awaited<ReturnType<typeof getPictureBooks>>[number];

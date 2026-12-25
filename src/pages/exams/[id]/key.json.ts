import type { APIRoute, GetStaticPaths } from 'astro';
import { examKey } from '../../../exams/key';
import { getExams } from '../../../exams/library';
import { getLessons } from '../../../lessons/library';

export const getStaticPaths = (async () => {
  const lessons = await getLessons();
  return (await getExams()).map((exam) => ({ params: { id: exam.id }, props: { key: examKey(exam, lessons) } }));
}) satisfies GetStaticPaths;

export const GET: APIRoute = ({ props }) => Response.json(props.key);

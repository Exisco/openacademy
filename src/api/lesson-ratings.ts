/** Adds 1 to the total for one answer about a lesson. The answer itself is never stored or logged, and nothing about who sent it is read. */
import { isLessonRating } from '../usage/feedback';
import { isDayFull } from './limits';
import type { Env } from './worker';

/** Returns the HTTP status to answer with. */
export async function addLessonRating(body: string, request: Request, env: Env): Promise<number> {
  let sent: unknown;
  try {
    sent = JSON.parse(body);
  } catch {
    return 400;
  }
  if (!isLessonRating(sent)) return 400;
  // A lesson is real if its page is, as in ./count.ts.
  const page = await env.ASSETS.fetch(new URL(`/lessons/${sent.lesson}/`, request.url), { method: 'HEAD' });
  if (!page.ok) return 404;
  if (await isDayFull(env, 1)) return 503;
  await env.DB.prepare('INSERT INTO lesson_ratings (lesson, who, answer, answers) VALUES (?, ?, ?, 1) ON CONFLICT DO UPDATE SET answers = answers + 1')
    .bind(sent.lesson, sent.who, sent.answer)
    .run();
  return 201;
}

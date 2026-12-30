/** Adds 1 to the total for one score. The answer itself is never stored or logged, and nothing about who sent it is read. */
import { isRating, monthOf } from '../usage/feedback';
import type { Env } from './worker';

/** Returns the HTTP status to answer with. */
export async function addRating(request: Request, { DB }: Env): Promise<number> {
  const body = await request.text();
  // A real score is under 40 characters.
  if (body.length > 100) return 400;
  let sent: unknown;
  try {
    sent = JSON.parse(body);
  } catch {
    return 400;
  }
  if (!isRating(sent)) return 400;
  await DB.prepare('INSERT INTO feedback_scores (month, who, score, answers) VALUES (?, ?, ?, 1) ON CONFLICT DO UPDATE SET answers = answers + 1')
    .bind(monthOf(Date.now()), sent.who, sent.score)
    .run();
  return 201;
}

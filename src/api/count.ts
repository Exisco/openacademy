/** Adds exactly 1 to one of a lesson's totals. Exams are in ./exam.ts. It never reads, stores or logs anything about who asked. */
import { totals, type Total } from '../usage/format';
import { isDayFull } from './limits';
import type { Env } from './worker';

/** Which total to add to, or null if there is no such total. The total is also its column's name, so it must be on our list. */
function read(body: string) {
  let sent: unknown;
  try {
    sent = JSON.parse(body);
  } catch {
    return null;
  }
  const { kind, id, total } = (sent ?? {}) as Record<string, unknown>;
  if (kind !== 'lesson') return null;
  if (typeof id !== 'string' || !/^[a-z0-9-]{1,80}$/.test(id)) return null;
  if (!(totals.lesson as readonly unknown[]).includes(total)) return null;
  return { id, column: total as Total<'lesson'> };
}

/** Returns the HTTP status to answer with. */
export async function addOne(body: string, request: Request, env: Env): Promise<number> {
  const { ASSETS, DB } = env;
  const add = read(body);
  if (!add) return 400;
  // A lesson is real if its page is, so there is no second list to keep.
  const page = await ASSETS.fetch(new URL(`/lessons/${add.id}/`, request.url), { method: 'HEAD' });
  if (!page.ok) return 404;
  if (await isDayFull(env, 1)) return 503;
  // One statement, so two tries at the same moment both count.
  await DB.prepare(`INSERT INTO lesson_counts (id, ${add.column}) VALUES (?, 1) ON CONFLICT (id) DO UPDATE SET ${add.column} = ${add.column} + 1`)
    .bind(add.id)
    .run();
  return 204;
}

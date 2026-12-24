/** Adds exactly 1 to one total. It never reads, stores or logs anything about who asked. */
import { totals, type Kind, type Total } from '../usage/format';
import type { Env } from './worker';

/** Where each total is kept: see migrations/. These names go into the SQL, so they never come from a request. */
const tables: { [K in Kind]: { table: string; page: string; columns: Record<Total<K>, string> } } = {
  lesson: { table: 'lesson_counts', page: 'lessons', columns: { started: 'started', finished: 'finished' } },
  exam: { table: 'exam_counts', page: 'exams', columns: { notPassed: 'not_passed', passed: 'passed', perfect: 'perfect' } },
};

/** Which total to add to, or null if there is no such total. */
function read(body: string) {
  let sent: unknown;
  try {
    sent = JSON.parse(body);
  } catch {
    return null;
  }
  const { kind, id, total } = (sent ?? {}) as Record<string, unknown>;
  if (kind !== 'lesson' && kind !== 'exam') return null;
  if (typeof id !== 'string' || !/^[a-z0-9-]{1,80}$/.test(id)) return null;
  if (!(totals[kind] as readonly unknown[]).includes(total)) return null;
  const { table, page, columns } = tables[kind];
  return { table, page: `/${page}/${id}/`, column: (columns as Record<string, string>)[total as string], id };
}

/** Returns the HTTP status to answer with. */
export async function addOne(request: Request, { ASSETS, DB }: Env): Promise<number> {
  const add = read(await request.text());
  if (!add) return 400;
  // A lesson or exam is real if its page is, so there is no second list to keep.
  const page = await ASSETS.fetch(new URL(add.page, request.url), { method: 'HEAD' });
  if (!page.ok) return 404;
  // One statement, so two tries at the same moment both count.
  await DB.prepare(`INSERT INTO ${add.table} (id, ${add.column}) VALUES (?, 1) ON CONFLICT (id) DO UPDATE SET ${add.column} = ${add.column} + 1`)
    .bind(add.id)
    .run();
  return 204;
}

/**
 * The only code that runs on the server. Cloudflare sends it `/api/*` and nothing else (wrangler.jsonc),
 * so lessons and exams still open if this or the database fails.
 */
import type { D1Database } from '@cloudflare/workers-types';
import { addOne } from './count';
import { addTry } from './exam';

export interface Env {
  /** The built site. */
  ASSETS: { fetch: typeof fetch };
  DB: D1Database;
}

/** public/_headers covers files only, so answers from here set their own. */
const answer = (status: number, headers: Record<string, string> = {}) =>
  new Response(null, { status, headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', ...headers } });

const actions: Record<string, typeof addOne> = { '/api/count': addOne, '/api/exam': addTry };

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const { origin, pathname } = new URL(request.url);
    const action = Object.hasOwn(actions, pathname) && actions[pathname];
    if (!action) return answer(404);
    if (request.method !== 'POST') return answer(405, { Allow: 'POST' });
    // Browsers always name the site that a write comes from, so another site can't use its visitors to add to our totals.
    if (request.headers.get('Origin') !== origin) return answer(403);
    return answer(await action(request, env));
  },
};

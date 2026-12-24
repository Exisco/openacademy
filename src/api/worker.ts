/**
 * The only code that runs on the server. Cloudflare sends it `/api/*` and nothing else (wrangler.jsonc),
 * so lessons and exams still open if this or the database fails.
 */
import type { D1Database } from '@cloudflare/workers-types';
import { addOne } from './count';

export interface Env {
  /** The built site. */
  ASSETS: { fetch: typeof fetch };
  DB: D1Database;
  /** Protects teachers' logins. Until the owner adds it, the teacher area is closed: see README.md. */
  BETTER_AUTH_SECRET?: string;
}

/** public/_headers covers files only, so answers from here set their own. */
const safely = (response: Response) => {
  response.headers.set('Cache-Control', 'no-store');
  response.headers.set('X-Content-Type-Options', 'nosniff');
  return response;
};
const answer = (status: number, headers: Record<string, string> = {}) => safely(new Response(null, { status, headers }));

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const { origin, pathname } = new URL(request.url);
    // Loaded only when a teacher needs it, so counting stays quick.
    if (pathname.startsWith('/api/teachers/')) return safely(await (await import('./teachers')).teacherArea(request, env));
    if (pathname !== '/api/count') return answer(404);
    if (request.method !== 'POST') return answer(405, { Allow: 'POST' });
    // Browsers always name the site that a write comes from, so another site can't use its visitors to add to our totals.
    if (request.headers.get('Origin') !== origin) return answer(403);
    return answer(await addOne(request, env));
  },
};

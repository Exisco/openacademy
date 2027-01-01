/**
 * The only code that runs on the server. Cloudflare sends it `/api/*`, the videos and one daily call (wrangler.jsonc),
 * so lessons and exams still open if this or the database fails.
 */
import type { D1Database, ExecutionContext, RateLimit } from '@cloudflare/workers-types';
import { addOne } from './count';
import { addTry } from './exam';
import { addLessonRating } from './lesson-ratings';
import { isFlood, readShort } from './limits';
import { addRating } from './ratings';
import { sendVideo } from './video';

export interface Env {
  /** The built site. */
  ASSETS: { fetch: typeof fetch };
  DB: D1Database;
  /** These two limits are in wrangler.jsonc. */
  PER_BROWSER: RateLimit;
  PER_CONNECTION: RateLimit;
  /** Protects teachers' logins. Until the owner adds this and the next one, the teacher area is closed: see docs/MAINTAINING.md. */
  BETTER_AUTH_SECRET?: string;
  /** Lets us send email, and keeps the list of parents who asked for new lessons. */
  RESEND_API_KEY?: string;
  EMAIL_FROM: string;
}

/** public/_headers covers files only, so answers from here set their own. */
const safely = (response: Response) => {
  response.headers.set('Cache-Control', 'no-store');
  response.headers.set('X-Content-Type-Options', 'nosniff');
  return response;
};
const answer = (status: number, headers: Record<string, string> = {}) => safely(new Response(null, { status, headers }));

/** What anyone may send. Each gets a body that is short enough, from a connection that hasn't sent too many, and must ask `isDayFull` before it writes. */
const actions: Record<string, typeof addOne> = { '/api/count': addOne, '/api/exam': addTry, '/api/lesson-ratings': addLessonRating, '/api/ratings': addRating };

export default {
  async fetch(request: Request, env: Env, context: ExecutionContext): Promise<Response> {
    const { origin, pathname } = new URL(request.url);
    if (pathname.startsWith('/videos/')) return sendVideo(request, env.ASSETS);
    // Loaded only when a teacher needs it, so counting stays quick.
    if (pathname.startsWith('/api/teachers/')) return safely(await (await import('./teachers')).teacherArea(request, env, (work) => context.waitUntil(work)));
    if (pathname === '/api/subscription-requests' || pathname === '/api/subscriptions' || pathname === '/api/pauses') {
      const status = await (await import('./new-lessons')).newLessons(request, env);
      return answer(status, status === 405 ? { Allow: pathname === '/api/pauses' ? 'POST, DELETE' : 'POST' } : {});
    }
    const action = Object.hasOwn(actions, pathname) && actions[pathname];
    if (!action) return answer(404);
    if (request.method !== 'POST') return answer(405, { Allow: 'POST' });
    // Browsers always name the site that a write comes from, so another site can't use its visitors to add to our totals.
    if (request.headers.get('Origin') !== origin) return answer(403);
    if (await isFlood(env, request, pathname)) return answer(429);
    const body = await readShort(request);
    return answer(body === null ? 413 : await action(body, request, env));
  },
  async scheduled(_: unknown, env: Env): Promise<void> {
    await (await import('./cleanup')).cleanUp(env);
  },
};

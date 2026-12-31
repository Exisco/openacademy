/**
 * Tells the server that a lesson was started or finished, how one finished exam went, or what an adult said about a lesson or Mulat.
 * It sends no name, visitor id, cookie or time, and nothing that ties two messages to the same child.
 * src/api/ receives it and keeps totals only.
 */
import type { LessonRating, Rating } from './feedback';
import type { Total } from './format';
import type { Try } from './results';

// The preview and `npm run dev` have no server to count on.
const counting = import.meta.env.PROD && import.meta.env.PUBLIC_DEMO !== '1';

/** Messages made without a connection. They wait only while this page is open. */
let waiting: { address: string; body: string; counted?: () => void }[] = [];

function send() {
  const now = waiting;
  waiting = [];
  for (const message of now)
    fetch(message.address, { method: 'POST', body: message.body, keepalive: true, credentials: 'omit' }).then(({ ok, status }) => {
      if (ok) message.counted?.();
      // Too many came from this connection in one minute, such as a whole school's. Each page waits 1 to 5 minutes, so they don't all come back at once.
      if (status === 429) setTimeout(() => (waiting.push(message), send()), 60_000 * (1 + 4 * Math.random()));
    }, () => waiting.push(message));
}

function add(address: string, message: object, counted?: () => void) {
  if (!counting) return;
  waiting.push({ address, body: JSON.stringify(message), counted });
  send();
}

export const countLesson = (id: string, total: Total<'lesson'>) => add('/api/count', { kind: 'lesson', id, total });
/** Runs `counted` once the server has the answer. */
export const sendLessonRating = ({ lesson, who, answer }: LessonRating, counted?: () => void) => add('/api/lesson-ratings', { lesson, who, answer }, counted);
export const sendTry = (done: Try) => add('/api/exam', done);

/**
 * Whether we know that the score arrived. It isn't sent again by itself, because the person is still there to press the button.
 * If only the answer was lost, pressing again counts the score twice. Spotting that would take an ID, and we keep none.
 */
export async function sendRating({ who, score }: Rating): Promise<boolean> {
  if (!counting) return true;
  try {
    // An old browser has no time limit to give, and must still send.
    const signal = AbortSignal.timeout?.(20_000);
    return (await fetch('/api/ratings', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ who, score }), credentials: 'omit', signal })).ok;
  } catch {
    return false;
  }
}

if (counting) addEventListener('online', send);

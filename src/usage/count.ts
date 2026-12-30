/**
 * Tells the server that a lesson was started or finished, how one finished exam went, or the score an adult gave Mulat.
 * It sends no name, visitor id, cookie or time, and nothing that ties two messages to the same child.
 * src/api/ receives it and keeps totals only.
 */
import type { Rating } from './feedback';
import type { Total } from './format';
import type { Try } from './results';

// The preview and `npm run dev` have no server to count on.
const counting = import.meta.env.PROD && import.meta.env.PUBLIC_DEMO !== '1';

/** Messages made without a connection. They wait only while this page is open. */
let waiting: { address: string; body: string }[] = [];

function send() {
  const now = waiting;
  waiting = [];
  for (const message of now)
    fetch(message.address, { method: 'POST', body: message.body, keepalive: true, credentials: 'omit' }).catch(() => waiting.push(message));
}

function add(address: string, message: object) {
  if (!counting) return;
  waiting.push({ address, body: JSON.stringify(message) });
  send();
}

export const countLesson = (id: string, total: Total<'lesson'>) => add('/api/count', { kind: 'lesson', id, total });
export const sendTry = (done: Try) => add('/api/exam', done);

/** Whether the score arrived. It isn't sent again by itself, because the person is still there to press the button. */
export async function sendRating({ who, score }: Rating): Promise<boolean> {
  if (!counting) return true;
  try {
    return (await fetch('/api/feedback', { method: 'POST', body: JSON.stringify({ who, score }), credentials: 'omit' })).ok;
  } catch {
    return false;
  }
}

if (counting) addEventListener('online', send);

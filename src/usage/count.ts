/**
 * Adds 1 to a total, and sends nothing else: no name, visitor id, cookie, time or answers.
 * Nothing is written on the device, and two counts can't be tied to the same child.
 * src/api/count.ts receives it.
 */
import type { Kind, Total } from './format';

// The preview and `npm run dev` have no server to count on.
const counting = import.meta.env.PROD && import.meta.env.PUBLIC_DEMO !== '1';

/** Counts made without a connection. They wait only while this page is open. */
let waiting: string[] = [];

function send() {
  const now = waiting;
  waiting = [];
  for (const body of now)
    fetch('/api/count', { method: 'POST', body, keepalive: true, credentials: 'omit' }).catch(() => waiting.push(body));
}

export function count<K extends Kind>(kind: K, id: string, total: Total<K>) {
  if (!counting) return;
  waiting.push(JSON.stringify({ kind, id, total }));
  send();
}

if (counting) addEventListener('online', send);

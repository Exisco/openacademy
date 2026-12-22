/**
 * Adds 1 to a total, and sends nothing else: no name, visitor id, cookie, time or answers.
 * Nothing is written on the device, and two counts can't be tied to the same child.
 * It talks to Firestore directly, because Firebase's own library would make the page too heavy.
 */
import { collections, type Kind, type Total } from './format';

const env = import.meta.env;
const project = env.PUBLIC_FIREBASE_PROJECT_ID;
// The preview, and a site without Firebase settings, count nothing.
const counting = Boolean(project) && env.PUBLIC_DEMO !== '1';
const documents = `projects/${project}/databases/(default)/documents`;
const host = env.PUBLIC_FIREBASE_EMULATORS === '1' ? 'http://127.0.0.1:8080' : 'https://firestore.googleapis.com';

/** Counts made without a connection. They wait only while this page is open. */
let waiting: string[] = [];

function send() {
  const now = waiting;
  waiting = [];
  for (const body of now)
    // As plain text the browser sends one request instead of two, which matters on a weak signal.
    fetch(`${host}/v1/${documents}:commit?key=${env.PUBLIC_FIREBASE_API_KEY}`, { method: 'POST', body, keepalive: true, credentials: 'omit' })
      .catch(() => waiting.push(body));
}

export function count<K extends Kind>(kind: K, id: string, total: Total<K>) {
  if (!counting) return;
  const transform = {
    document: `${documents}/${collections[kind]}/${id}`,
    fieldTransforms: [{ fieldPath: total, increment: { integerValue: '1' } }],
  };
  waiting.push(JSON.stringify({ writes: [{ transform }] }));
  send();
}

if (counting) addEventListener('online', send);

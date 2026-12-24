/** The real accounts, on our own server. src/api/teachers.ts enforces everything; this code only asks. */
import { FriendlyError, type ApprovalLists, type Backend, type ResetLink, type Session, type SessionAnswer } from './types';

const offline = "We can't connect. Check your internet and try again.";

/** `messages` holds what to tell the teacher for each HTTP status that they can do something about. */
async function call<T = void>(method: 'GET' | 'POST', path: string, body?: object, messages: Record<number, string> = {}): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`/api/teachers/${path}`, { method, body: body && JSON.stringify(body) });
  } catch {
    throw new FriendlyError(offline);
  }
  if (response.ok) return (response.status === 204 ? undefined : await response.json()) as T;
  const known: Record<number, string> = { 401: 'You are logged out. Log in and try again.', 403: "Your account doesn't have access to do that.", ...messages };
  throw known[response.status] ? new FriendlyError(known[response.status]) : new Error(`${method} ${path} answered ${response.status}`);
}

const readSession = () => call<SessionAnswer>('GET', 'session');

/** These move to the server in stories 5.3 and 6.3 of docs/PLAN.md. The teacher area must stay closed until then. */
const notYet = async () => {
  throw new FriendlyError("This part of the teacher area isn't open yet.");
};

/** Null when the owner hasn't opened the teacher area. */
export async function connectToCloudflare(): Promise<Backend | null> {
  const first = await readSession();
  if (first.state === 'closed') return null;

  let notify: (session: Session) => void = () => {};
  const refresh = async () => {
    const session = await readSession();
    if (session.state !== 'closed') notify(session);
  };

  return {
    watchSession(onChange) {
      notify = onChange;
      onChange(first);
      // Someone may have been paused, or logged out in another tab, while this page was in the background.
      const onReturn = () => {
        if (document.visibilityState === 'visible') refresh().catch(() => {});
      };
      document.addEventListener('visibilitychange', onReturn);
      return () => {
        notify = () => {};
        document.removeEventListener('visibilitychange', onReturn);
      };
    },
    async logIn(email, password) {
      await call('POST', 'login', { email: email.trim(), password }, { 401: "The email or password isn't right. Try again, or reset your password." });
      await refresh();
    },
    async logOut() {
      await call('POST', 'logout');
      notify({ state: 'signed-out' });
    },
    askForReset: (email) => call('POST', 'reset-requests', { email }),
    async setPassword(token, password) {
      await call('POST', 'password', { token, password }, {
        400: 'Use a password of 8 to 128 characters.',
        410: 'This link has stopped working. Ask for a new one.',
      });
      await refresh();
    },
    requestInvite: notYet,
    signUp: notYet,
    useInvite: notYet,
    listDrafts: notYet,
    saveDraft: notYet,
    readCounts: notYet,
    approvals: {
      list: () => call<ApprovalLists>('GET', 'approvals'),
      approve: notYet,
      decline: notYet,
      cancelInvite: notYet,
      setStatus: (uid, status) => call('POST', 'status', { uid, status }),
      makeResetLink: (uid) => call<ResetLink>('POST', 'reset-links', { uid }, { 404: 'This request has ended. Ask the teacher to send a new one.' }),
    },
  };
}

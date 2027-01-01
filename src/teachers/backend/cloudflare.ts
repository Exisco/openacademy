/** The real accounts, on our own server. src/api/teachers.ts enforces everything; this code only asks. */
import { badInvite, FriendlyError, normaliseCode, type ApprovalLists, type Backend, type DraftToSave, type SavedDraft, type Session, type SessionAnswer } from './types';

const offline = "We can't connect. Check your internet and try again.";

/** `messages` holds what to tell the teacher for each HTTP status that they can do something about. */
async function call<T = void>(method: 'GET' | 'POST', path: string, body?: object, messages: Record<number, string> = {}): Promise<T> {
  let response: Response;
  try {
    const text = body && JSON.stringify(body);
    // Lets a save finish while a phone closes the page. Browsers refuse this for more than 64 KB, and one letter takes up to 3 bytes.
    response = await fetch(`/api/teachers/${path}`, { method, body: text, keepalive: !!text && text.length < 21_000 });
  } catch {
    throw new FriendlyError(offline);
  }
  if (response.ok) {
    const answer = await response.text();
    return (answer ? JSON.parse(answer) : undefined) as T;
  }
  const known: Record<number, string> = { 401: 'You are logged out. Log in and try again.', 403: "Your account doesn't have access to do that.", 429: 'Too many tries from your internet connection, which you may share with others. Try again in an hour.', ...messages };
  throw known[response.status] ? new FriendlyError(known[response.status]) : new Error(`${method} ${path} answered ${response.status}`);
}

const readSession = () => call<SessionAnswer>('GET', 'session');

/** The numbers page moves to the server later. */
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

  // This page, and who had saved each draft when this page read it.
  const savedBy = crypto.randomUUID();
  const openedFrom = new Map<string, string>();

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
    askForLink: (email) => call('POST', 'login-links', { email }),
    async logIn(token) {
      await call('POST', 'login', { token }, { 410: 'This link has stopped working. Links work once, for 15 minutes. Ask for a new one.' });
      await refresh();
    },
    async logOut() {
      await call('POST', 'logout');
      notify({ state: 'signed-out' });
    },
    requestInvite: (request) => call('POST', 'requests', request, { 400: 'Check your details. The email address may look incomplete.', 503: 'We got more requests today than we can read. Please try again tomorrow.' }),
    async signUp({ code, ...details }) {
      await call('POST', 'join', { ...details, code: normaliseCode(code) }, {
        400: 'Check your details, and fill in every box.',
        409: 'This email already has an account. Log in instead.',
        410: badInvite().message,
      });
      await refresh();
    },
    async listDrafts() {
      const drafts = await call<SavedDraft[]>('GET', 'drafts');
      for (const draft of drafts) openedFrom.set(draft.planId, draft.savedBy);
      return drafts;
    },
    saveDraft: (draft) =>
      call('POST', 'drafts', { ...draft, savedBy, openedFrom: openedFrom.get(draft.planId) } satisfies DraftToSave, {
        400: "We can't save this. Check that the lesson time is a number, and that no part is too long.",
        409: 'This lesson has newer changes from another device or tab. Copy anything you want to keep, then reload this page.',
        423: "This lesson was already sent for review, so it can't be changed. Reload this page to read it.",
      }),
    readCounts: notYet,
    approvals: {
      list: () => call<ApprovalLists>('GET', 'approvals'),
      approve: (id) => call('POST', 'approve', { id }, { 404: 'This request was already answered. Open the page again to see the new list.' }),
      decline: (id) => call('POST', 'decline', { id }),
      cancelInvite: (code) => call('POST', 'cancel-code', { code }),
      setStatus: (uid, status) => call('POST', 'status', { uid, status }),
    },
  };
}

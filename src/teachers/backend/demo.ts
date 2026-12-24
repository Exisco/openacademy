/**
 * Sample backend for the preview, with the same approval steps as the real one.
 * Nothing leaves the browser tab, and passwords are not kept.
 */
import { badInvite, FriendlyError, inviteDays, newCode, normaliseCode, type Backend, type Draft, type Invite, type Profile, type ResetRequest, type Session, type Teacher, type WaitingRequest } from './types';
import { readCounts } from '../../usage/format';

export const demoApprover = 'approver@example.com';

interface Store {
  /** Email of the person logged in. */
  current: string | null;
  requests: WaitingRequest[];
  invites: Invite[];
  teachers: Teacher[];
  resets: (ResetRequest & { token?: string })[];
  drafts: Record<string, Draft[]>;
}
const key = 'openacademy-demo-3';

function load(): Store {
  try {
    const saved = sessionStorage.getItem(key);
    if (saved) return JSON.parse(saved) as Store;
  } catch {
    // Storage can be blocked; the demo then lasts until the page closes.
  }
  const sample: WaitingRequest = { id: 'sample', name: 'Sample Teacher', email: 'sample.teacher@example.com', role: 'teacher', interests: 'Grade 3: Science', askedAt: Date.now() - 86_400_000 };
  return { current: null, requests: [sample], invites: [], teachers: [], resets: [], drafts: {} };
}

/** Made-up totals that stay the same each time the page opens. */
function sampleTotals(place: number) {
  const started = 40 + ((place * 67) % 190);
  const taken = 12 + ((place * 41) % 90);
  const perfect = Math.round(taken * (0.1 + (place % 3) * 0.06));
  const notPassed = Math.round(taken * (0.2 + (place % 4) * 0.07));
  return { started, finished: Math.round(started * (0.45 + (place % 5) * 0.08)), notPassed, perfect, passed: taken - perfect - notPassed };
}

export function createDemoBackend(): Backend {
  const store = load();
  let notify: (session: Session) => void = () => {};
  const me = () => store.teachers.find((t) => t.email === store.current);
  const session = (): Session => {
    if (store.current === demoApprover) return { state: 'approver', email: demoApprover };
    const teacher = me();
    return teacher ? { state: 'signed-in', teacher } : { state: 'signed-out' };
  };
  const save = () => {
    try {
      sessionStorage.setItem(key, JSON.stringify(store));
    } catch {
      // See load().
    }
  };
  const logInAs = (email: string | null) => {
    store.current = email;
    save();
    notify(session());
  };

  return {
    watchSession(onChange) {
      notify = onChange;
      onChange(session());
      return () => (notify = () => {});
    },
    async requestInvite(request) {
      store.requests.push({ ...request, email: request.email.trim().toLowerCase(), id: newCode(), askedAt: Date.now() });
      save();
    },
    async signUp({ code, email: typed, name, region, teachingStatus }: Profile & { code: string; email: string }) {
      const email = typed.trim().toLowerCase();
      const invite = store.invites.find((i) => i.code === normaliseCode(code) && i.email === email);
      if (!invite) throw badInvite();
      store.invites = store.invites.filter((i) => i !== invite);
      store.teachers.push({ uid: newCode(), email, name, region, teachingStatus, status: 'active' });
      logInAs(email);
    },
    async useInvite() {
      throw badInvite();
    },
    async logIn(typed) {
      const email = typed.trim().toLowerCase();
      if (email !== demoApprover && !store.teachers.some((t) => t.email === email)) throw new FriendlyError("The email or password isn't right. Try again, or reset your password.");
      logInAs(email);
    },
    async logOut() {
      logInAs(null);
    },
    async askForReset(typed) {
      const teacher = store.teachers.find((t) => t.email === typed.trim().toLowerCase());
      if (!teacher) return;
      const { uid, name, email } = teacher;
      store.resets = [...store.resets.filter((r) => r.uid !== uid), { uid, name, email, askedAt: Date.now() }];
      save();
    },
    async setPassword(token) {
      if (!store.resets.some((r) => r.token === token)) throw new FriendlyError('This link has stopped working. Ask for a new one.');
      store.resets = store.resets.filter((r) => r.token !== token);
      logInAs(null);
    },
    async listDrafts() {
      return structuredClone(store.drafts[me()!.uid] ?? []);
    },
    async saveDraft(draft) {
      const { uid } = me()!;
      store.drafts[uid] = [...(store.drafts[uid] ?? []).filter((d) => d.planId !== draft.planId), structuredClone(draft)];
      save();
    },
    readCounts: async (kind, ids) => Object.fromEntries(ids.map((id, i) => [id, readCounts(kind, sampleTotals(i))])),
    approvals: {
      list: async () => structuredClone({ requests: store.requests, invites: store.invites, teachers: store.teachers, resets: store.resets }),
      async approve({ id, name, email }) {
        store.requests = store.requests.filter((r) => r.id !== id);
        store.invites.push({ code: newCode(), name, email, expiresAt: Date.now() + inviteDays * 86_400_000 });
        save();
      },
      async decline(id) {
        store.requests = store.requests.filter((r) => r.id !== id);
        save();
      },
      async cancelInvite(code) {
        store.invites = store.invites.filter((i) => i.code !== code);
        save();
      },
      async setStatus(uid, status) {
        store.teachers.find((t) => t.uid === uid)!.status = status;
        save();
      },
      async makeResetLink(uid) {
        const token = newCode();
        store.resets.find((r) => r.uid === uid)!.token = token;
        save();
        return { token, expiresAt: Date.now() + 3_600_000 };
      },
    },
  };
}

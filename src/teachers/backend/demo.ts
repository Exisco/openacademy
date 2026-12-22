/** Sample backend for the preview. Nothing leaves the browser tab, and passwords are not kept. */
import { badInvite, normaliseCode, type Backend, type Draft, type Session, type Teacher, type TeacherStatus } from './types';

const codes: Record<string, TeacherStatus> = { WELCOME2026: 'active', APPROVAL2026: 'pending' };

interface Store {
  teacher: Teacher | null;
  signedIn: boolean;
  drafts: Draft[];
}
const key = 'openacademy-demo';

function load(): Store {
  try {
    const saved = sessionStorage.getItem(key);
    if (saved) return JSON.parse(saved) as Store;
  } catch {
    // Storage can be blocked; the demo then lasts until the page closes.
  }
  return { teacher: null, signedIn: false, drafts: [] };
}

export function createDemoBackend(): Backend {
  const store = load();
  let notify: (session: Session) => void = () => {};
  const session = (): Session =>
    store.signedIn && store.teacher ? { state: 'signed-in', teacher: store.teacher } : { state: 'signed-out' };
  const commit = () => {
    try {
      sessionStorage.setItem(key, JSON.stringify(store));
    } catch {
      // See load().
    }
  };

  return {
    async requestInvite() {},
    watchSession(onChange) {
      notify = onChange;
      onChange(session());
      return () => (notify = () => {});
    },
    async signUp({ code, email, name, region, teachingStatus }) {
      const status = codes[normaliseCode(code)];
      if (!status) throw badInvite();
      store.teacher = { uid: 'demo', email, name, region, teachingStatus, status };
      store.signedIn = true;
      commit();
      notify(session());
    },
    async useInvite() {
      throw badInvite();
    },
    async logIn(email) {
      store.teacher ??= { uid: 'demo', email, name: 'Sample Teacher', region: '', teachingStatus: 'public', status: 'active' };
      store.signedIn = true;
      commit();
      notify(session());
    },
    async logOut() {
      store.signedIn = false;
      commit();
      notify(session());
    },
    async resetPassword() {},
    async listDrafts() {
      return structuredClone(store.drafts);
    },
    async saveDraft(draft) {
      store.drafts = [...store.drafts.filter((d) => d.planId !== draft.planId), structuredClone(draft)];
      commit();
    },
  };
}

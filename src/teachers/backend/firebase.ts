/**
 * Firebase Authentication for logins; Firestore holds drafts only until a lesson
 * is approved and becomes a Markdown file in this repository.
 * Everything here is enforced by firestore.rules, not by this code.
 */
import { FirebaseError, initializeApp } from 'firebase/app';
import {
  browserLocalPersistence,
  connectAuthEmulator,
  createUserWithEmailAndPassword,
  deleteUser,
  indexedDBLocalPersistence,
  initializeAuth,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  type User,
} from 'firebase/auth';
import {
  addDoc,
  collection,
  connectFirestoreEmulator,
  doc,
  getDoc,
  getDocs,
  deleteDoc,
  getFirestore,
  onSnapshot,
  query,
  serverTimestamp,
  orderBy,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { badInvite, FriendlyError, inviteDays, newCode, normaliseCode, type Backend, type Draft, type Invite, type Profile, type Teacher, type WaitingRequest } from './types';
import { collections, readCounts } from '../../usage/format';

export interface FirebaseConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  appId: string;
}

const messages: Record<string, string> = {
  'auth/email-already-in-use': 'This email already has an account. Log in instead.',
  'auth/invalid-email': 'Check the email address. It looks incomplete.',
  'auth/weak-password': 'Use a longer password, at least 8 characters.',
  'auth/password-does-not-meet-requirements': 'Use a longer password, at least 8 characters.',
  'auth/invalid-credential': "The email or password isn't right. Try again, or reset your password.",
  'auth/too-many-requests': 'Too many tries. Wait a few minutes, then try again.',
  'auth/user-disabled': 'This account has been turned off. Contact the person who invited you.',
  'auth/network-request-failed': "We can't connect. Check your internet and try again.",
  unavailable: "We can't connect. Check your internet and try again.",
  'permission-denied': "Your account doesn't have access to do that.",
};

async function friendly<T>(work: Promise<T>): Promise<T> {
  try {
    return await work;
  } catch (error) {
    if (error instanceof FirebaseError && messages[error.code]) throw new FriendlyError(messages[error.code]);
    throw error;
  }
}

export function createFirebaseBackend(config: FirebaseConfig, useEmulators: boolean): Backend {
  const app = initializeApp(config);
  // Not getAuth(): that also loads Google's pop-up sign-in script, which we never use.
  const auth = initializeAuth(app, { persistence: [indexedDBLocalPersistence, browserLocalPersistence] });
  const db = getFirestore(app);
  if (useEmulators) {
    connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
    connectFirestoreEmulator(db, '127.0.0.1', 8080);
  }

  const currentUser = () => {
    if (!auth.currentUser) throw new FriendlyError('You are logged out. Log in and try again.');
    return auth.currentUser;
  };

  /** Marks the code used and creates the teacher together, so a code works once. */
  async function redeem(rawCode: string, { name, region, teachingStatus }: Profile) {
    const user = currentUser();
    const code = normaliseCode(rawCode);
    if (!code) throw badInvite();
    const batch = writeBatch(db);
    batch.update(doc(db, 'invites', code), { usedBy: user.uid, usedAt: serverTimestamp() });
    batch.set(doc(db, 'teachers', user.uid), {
      name: name.trim(),
      email: user.email,
      region,
      teachingStatus,
      status: 'active',
      inviteCode: code,
      acceptedTermsAt: serverTimestamp(),
    });
    try {
      await batch.commit();
    } catch (error) {
      // The rules don't say why, so nobody can use this form to test codes or emails.
      if (error instanceof FirebaseError && ['permission-denied', 'not-found'].includes(error.code)) throw badInvite();
      throw error;
    }
  }

  /** While someone joins, their half-made account isn't shown as logged in. */
  let joining = false;
  let refreshSession = () => {};

  const draftRef = (uid: string, planId: string) => doc(db, 'drafts', `${uid}_${planId}`);

  return {
    async requestInvite({ name, email, role, interests }) {
      const request = { name: name.trim(), email: email.trim().toLowerCase(), role, interests: interests.trim(), askedAt: serverTimestamp() };
      await friendly(addDoc(collection(db, 'requests'), request));
    },
    watchSession(onChange) {
      let stopTeacher = () => {};
      const show = async (user: User | null) => {
        stopTeacher();
        if (joining) return;
        if (!user) return onChange({ state: 'signed-out' });
        const isApprover = await getDoc(doc(db, 'approvers', user.uid)).then((d) => d.exists(), () => false);
        if (auth.currentUser !== user) return;
        if (isApprover) return onChange({ state: 'approver', email: user.email ?? '' });
        stopTeacher = onSnapshot(
          doc(db, 'teachers', user.uid),
          (snapshot) => {
            // Wait for the server, so a slow line isn't mistaken for a missing profile.
            if (!snapshot.exists() && snapshot.metadata.fromCache) return;
            const teacher = snapshot.data() as Omit<Teacher, 'uid'> | undefined;
            onChange(
              teacher
                ? { state: 'signed-in', teacher: { ...teacher, uid: user.uid } }
                : { state: 'needs-invite', email: user.email ?? '' },
            );
          },
          () => onChange({ state: 'signed-out' }),
        );
      };
      refreshSession = () => void show(auth.currentUser);
      const stopAuth = onAuthStateChanged(auth, (user) => void show(user));
      return () => {
        stopTeacher();
        stopAuth();
      };
    },
    async signUp({ code, email, password, ...profile }) {
      joining = true;
      try {
        const { user } = await friendly(createUserWithEmailAndPassword(auth, email.trim(), password));
        try {
          await friendly(redeem(code, profile));
        } catch (error) {
          // Without a working code there is no account.
          await deleteUser(user);
          throw error;
        }
      } finally {
        joining = false;
        refreshSession();
      }
    },
    useInvite: ({ code, ...profile }) => friendly(redeem(code, profile)),
    async logIn(email, password) {
      await friendly(signInWithEmailAndPassword(auth, email.trim(), password));
    },
    logOut: () => signOut(auth),
    resetPassword: (email) => friendly(sendPasswordResetEmail(auth, email.trim())),
    async listDrafts() {
      const mine = query(collection(db, 'drafts'), where('ownerId', '==', currentUser().uid));
      const found = await friendly(getDocs(mine));
      return found.docs.map((d) => {
        const { ownerId: _, updatedAt, ...draft } = d.data();
        return { ...draft, updatedAt: (updatedAt as Timestamp | null)?.toMillis() ?? Date.now() } as Draft;
      });
    },
    async saveDraft(draft) {
      const { uid } = currentUser();
      await friendly(setDoc(draftRef(uid, draft.planId), { ...draft, ownerId: uid, updatedAt: serverTimestamp() }));
    },
    async readCounts(kind, ids) {
      // One by one, because a stranger can add a record for a lesson that doesn't exist.
      const found = await friendly(Promise.all(ids.map((id) => getDoc(doc(db, collections[kind], id)))));
      return Object.fromEntries(found.map((d) => [d.id, readCounts(kind, d.data())]));
    },
    approvals: {
      async list() {
        const [requests, invites, teachers] = await friendly(
          Promise.all([
            getDocs(query(collection(db, 'requests'), orderBy('askedAt'))),
            getDocs(query(collection(db, 'invites'), where('usedBy', '==', null))),
            getDocs(query(collection(db, 'teachers'), orderBy('name'))),
          ]),
        );
        return {
          requests: requests.docs.map((d) => ({ ...d.data(), id: d.id, askedAt: (d.data().askedAt as Timestamp).toMillis() }) as WaitingRequest),
          invites: invites.docs.map((d) => ({ ...d.data(), code: d.id, expiresAt: (d.data().expiresAt as Timestamp).toMillis() }) as Invite),
          teachers: teachers.docs.map((d) => ({ ...d.data(), uid: d.id }) as Teacher),
        };
      },
      async approve({ id, name, email }) {
        const batch = writeBatch(db);
        batch.set(doc(db, 'invites', newCode()), {
          name,
          email: email.toLowerCase(),
          usedBy: null,
          usedAt: null,
          expiresAt: Timestamp.fromMillis(Date.now() + inviteDays * 86_400_000),
        });
        batch.delete(doc(db, 'requests', id));
        await friendly(batch.commit());
      },
      decline: (id) => friendly(deleteDoc(doc(db, 'requests', id))),
      cancelInvite: (code) => friendly(deleteDoc(doc(db, 'invites', code))),
      setStatus: (uid, status) => friendly(updateDoc(doc(db, 'teachers', uid), { status })),
    },
  };
}

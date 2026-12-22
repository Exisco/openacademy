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
  indexedDBLocalPersistence,
  initializeAuth,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth';
import {
  addDoc,
  collection,
  connectFirestoreEmulator,
  doc,
  getDoc,
  getDocs,
  getFirestore,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  where,
  writeBatch,
} from 'firebase/firestore';
import { badInvite, FriendlyError, normaliseCode, type Backend, type Draft, type Profile, type Teacher } from './types';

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

  async function findInvite(rawCode: string) {
    const code = normaliseCode(rawCode);
    if (!code) throw badInvite();
    const invite = (await getDoc(doc(db, 'invites', code))).data();
    if (!invite || invite.usedBy !== null || (invite.expiresAt as Timestamp).toMillis() < Date.now()) throw badInvite();
    return { code, status: invite.approveOnJoin ? 'active' : 'pending' };
  }

  /** Marks the code used and creates the teacher together, so a code works once. */
  async function redeem(rawCode: string, { name, region, teachingStatus }: Profile) {
    const user = currentUser();
    const { code, status } = await findInvite(rawCode);
    const batch = writeBatch(db);
    batch.update(doc(db, 'invites', code), { usedBy: user.uid, usedAt: serverTimestamp() });
    batch.set(doc(db, 'teachers', user.uid), {
      name: name.trim(),
      email: user.email,
      region,
      teachingStatus,
      status,
      inviteCode: code,
      acceptedTermsAt: serverTimestamp(),
    });
    await batch.commit();
  }

  const draftRef = (uid: string, planId: string) => doc(db, 'drafts', `${uid}_${planId}`);

  return {
    async requestInvite({ name, email, role, interests }) {
      const request = { name: name.trim(), email: email.trim(), role, interests: interests.trim(), askedAt: serverTimestamp() };
      await friendly(addDoc(collection(db, 'requests'), request));
    },
    watchSession(onChange) {
      let stopTeacher = () => {};
      const stopAuth = onAuthStateChanged(auth, (user) => {
        stopTeacher();
        if (!user) return onChange({ state: 'signed-out' });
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
      });
      return () => {
        stopTeacher();
        stopAuth();
      };
    },
    async signUp({ code, email, password, ...profile }) {
      // Checked first so a mistyped code doesn't leave a login behind.
      await friendly(findInvite(code));
      await friendly(createUserWithEmailAndPassword(auth, email.trim(), password));
      await friendly(redeem(code, profile));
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
  };
}

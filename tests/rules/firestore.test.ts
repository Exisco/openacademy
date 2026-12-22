import { readFileSync } from 'node:fs';
import { assertFails, assertSucceeds, initializeTestEnvironment, type RulesTestEnvironment } from '@firebase/rules-unit-testing';
import { addDoc, collection, deleteDoc, doc, getDoc, getDocs, increment, query, serverTimestamp, setDoc, Timestamp, updateDoc, where, writeBatch } from 'firebase/firestore';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { emptyParts } from '../../src/lessons/format';

let env: RulesTestEnvironment;
beforeAll(async () => {
  env = await initializeTestEnvironment({ projectId: 'demo-openacademy', firestore: { rules: readFileSync('firestore.rules', 'utf8') } });
});
afterAll(() => env.cleanup());

const inDays = (days: number) => Timestamp.fromMillis(Date.now() + days * 86_400_000);
const invite = (more = {}) => ({ name: 'Dan', email: 'dan@example.com', usedBy: null, usedAt: null, expiresAt: inDays(7), ...more });
const teacher = (more = {}) => ({
  name: 'Ana', email: 'ana@example.com', region: 'NCR', teachingStatus: 'public', status: 'active', inviteCode: 'GOODCODE22', acceptedTermsAt: serverTimestamp(), ...more,
});
const draft = (more = {}) => ({
  ownerId: 'ana', planId: 'make-ten', status: 'draft', minutes: 15, materials: '', aiUse: 'none', parts: emptyParts(), updatedAt: serverTimestamp(), ...more,
});
const as = (uid: string) => env.authenticatedContext(uid, { email: `${uid}@example.com` }).firestore();
const stranger = () => env.unauthenticatedContext().firestore();

function join(uid: string, code: string, more = {}) {
  const db = as(uid);
  const batch = writeBatch(db);
  batch.update(doc(db, 'invites', code), { usedBy: uid, usedAt: serverTimestamp() });
  batch.set(doc(db, 'teachers', uid), teacher({ email: `${uid}@example.com`, inviteCode: code, ...more }));
  return batch.commit();
}

beforeEach(async () => {
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async (context) => {
    const db = context.firestore();
    await setDoc(doc(db, 'invites/GOODCODE22'), invite());
    await setDoc(doc(db, 'invites/OLDCODE222'), invite({ expiresAt: inDays(-1) }));
    await setDoc(doc(db, 'invites/USEDCODE22'), invite({ usedBy: 'someone' }));
    await setDoc(doc(db, 'approvers/ian'), {});
    await setDoc(doc(db, 'requests/flor'), { name: 'Flor', email: 'flor@example.com', role: 'reviewer', interests: 'Grade 4', askedAt: inDays(-1) });
    await setDoc(doc(db, 'teachers/ana'), teacher());
    await setDoc(doc(db, 'teachers/cora'), teacher({ email: 'cora@example.com', status: 'suspended' }));
    await setDoc(doc(db, 'drafts/ana_count-to-100'), draft({ planId: 'count-to-100', status: 'submitted' }));
  });
});

describe('invitation codes', () => {
  it('cannot be read, listed or made by anyone but an approver', async () => {
    for (const db of [stranger(), as('ana'), as('dan')]) {
      await assertFails(getDoc(doc(db, 'invites/GOODCODE22')));
      await assertFails(getDocs(collection(db, 'invites')));
      await assertFails(setDoc(doc(db, 'invites/MYOWNCODE2'), invite()));
      await assertFails(deleteDoc(doc(db, 'invites/GOODCODE22')));
    }
  });
  it('let the approved person join, once', async () => {
    await assertSucceeds(join('dan', 'GOODCODE22'));
    await assertFails(join('dan', 'GOODCODE22'));
  });
  it('are useless to anyone else who gets hold of them', async () => {
    await assertFails(join('eva', 'GOODCODE22'));
    await assertFails(join('eva', 'GOODCODE22', { email: 'dan@example.com' }));
  });
  it('ignore capital letters in the email', async () => {
    const db = env.authenticatedContext('dan', { email: 'Dan@Example.com' }).firestore();
    const batch = writeBatch(db);
    batch.update(doc(db, 'invites/GOODCODE22'), { usedBy: 'dan', usedAt: serverTimestamp() });
    batch.set(doc(db, 'teachers/dan'), teacher({ email: 'Dan@Example.com' }));
    await assertSucceeds(batch.commit());
  });
  it('fail when used, expired or made up', async () => {
    for (const code of ['USEDCODE22', 'OLDCODE222', 'NOSUCHCODE']) await assertFails(join('dan', code));
  });
  it('cannot be changed or burned without joining', async () => {
    await assertFails(updateDoc(doc(as('dan'), 'invites/GOODCODE22'), { usedBy: 'dan', usedAt: serverTimestamp() }));
    await assertFails(updateDoc(doc(as('eva'), 'invites/GOODCODE22'), { email: 'eva@example.com' }));
  });
});

describe('approvers', () => {
  it('see requests, codes and teachers', async () => {
    for (const list of ['requests', 'invites', 'teachers']) await assertSucceeds(getDocs(collection(as('ian'), list)));
    await assertSucceeds(getDoc(doc(as('ian'), 'approvers/ian')));
  });
  it('approve by swapping a request for a code, or decline', async () => {
    await assertSucceeds(setDoc(doc(as('ian'), 'invites/NEWCODE222'), invite({ email: 'flor@example.com' })));
    await assertFails(setDoc(doc(as('ian'), 'invites/NEWCODE223'), invite({ email: 'Flor@Example.com' })));
    await assertSucceeds(deleteDoc(doc(as('ian'), 'requests/flor')));
  });
  it('pause teachers and let them back, and change nothing else', async () => {
    await assertSucceeds(updateDoc(doc(as('ian'), 'teachers/ana'), { status: 'suspended' }));
    await assertSucceeds(updateDoc(doc(as('ian'), 'teachers/ana'), { status: 'active' }));
    await assertFails(updateDoc(doc(as('ian'), 'teachers/ana'), { email: 'x@example.com' }));
    await assertFails(updateDoc(doc(as('ian'), 'teachers/ana'), { status: 'owner' }));
  });
  it('cannot be made through the site, by anyone', async () => {
    for (const uid of ['ana', 'dan', 'ian']) await assertFails(setDoc(doc(as(uid), 'approvers', uid === 'ian' ? 'ana' : uid), {}));
    await assertFails(getDoc(doc(as('ana'), 'approvers/ian')));
  });
});

describe('requests for an invitation', () => {
  const ask = (more = {}) => addDoc(collection(stranger(), 'requests'), { name: 'Flor', email: 'flor@example.com', role: 'reviewer', interests: 'Grade 4', askedAt: serverTimestamp(), ...more });
  it('can be sent without an account, but read only by an approver', async () => {
    const sent = await assertSucceeds(ask());
    await assertFails(getDoc(doc(stranger(), sent.path)));
    await assertFails(getDocs(collection(as('ana'), 'requests')));
  });
  it('must have the right shape', async () => {
    for (const more of [{ email: 'nope' }, { email: 'Flor@Example.com' }, { role: 'admin' }, { interests: 'x'.repeat(501) }, { name: '' }, { extra: 1 }]) await assertFails(ask(more));
  });
});

describe('teacher accounts', () => {
  it('cannot be made without using a code', async () => {
    await assertFails(setDoc(doc(as('dan'), 'teachers/dan'), teacher({ email: 'dan@example.com' })));
    await assertFails(setDoc(doc(as('dan'), 'teachers/dan'), teacher({ email: 'dan@example.com', inviteCode: 'USEDCODE22' })));
  });
  it('cannot be made with false details', async () => {
    await assertFails(join('dan', 'GOODCODE22', { email: 'other@example.com' }));
    await assertFails(join('dan', 'GOODCODE22', { name: '' }));
    await assertFails(join('dan', 'GOODCODE22', { admin: true }));
  });
  it('are private, and cannot unpause or change themselves', async () => {
    await assertSucceeds(getDoc(doc(as('cora'), 'teachers/cora')));
    await assertFails(getDoc(doc(as('cora'), 'teachers/ana')));
    await assertFails(getDocs(collection(as('ana'), 'teachers')));
    await assertFails(updateDoc(doc(as('cora'), 'teachers/cora'), { status: 'active' }));
    await assertFails(updateDoc(doc(as('ana'), 'teachers/ana'), { region: 'CAR' }));
    await assertFails(deleteDoc(doc(as('ana'), 'teachers/ana')));
  });
});

describe('drafts', () => {
  const save = (uid: string, more = {}, id = `${uid}_make-ten`) => setDoc(doc(as(uid), 'drafts', id), draft({ ownerId: uid, ...more }));
  const full = Object.fromEntries(Object.keys(emptyParts()).map((k) => [k, 'Text']));

  it('are saved, changed and sent by an active teacher', async () => {
    await assertSucceeds(save('ana'));
    await assertSucceeds(save('ana', { minutes: 20 }));
    await assertSucceeds(save('ana', { status: 'submitted', materials: 'Paper', parts: full }));
  });
  it('are locked after sending', async () => {
    await assertFails(save('ana', { planId: 'count-to-100' }, 'ana_count-to-100'));
    await assertFails(deleteDoc(doc(as('ana'), 'drafts/ana_count-to-100')));
  });
  it('are closed to paused and unapproved accounts, and to approvers', async () => {
    for (const uid of ['cora', 'dan', 'ian']) await assertFails(save(uid));
  });
  it('are visible only to their writer', async () => {
    const mine = await assertSucceeds(getDocs(query(collection(as('ana'), 'drafts'), where('ownerId', '==', 'ana'))));
    expect(mine.size).toBe(1);
    await assertFails(getDoc(doc(as('dan'), 'drafts/ana_count-to-100')));
    await assertFails(getDocs(collection(as('ana'), 'drafts')));
    await assertFails(getDoc(doc(stranger(), 'drafts/ana_count-to-100')));
  });
  it('must have the right shape', async () => {
    await assertFails(save('ana', { ownerId: 'ben' }));
    await assertFails(save('ana', {}, 'ana_other'));
    await assertFails(save('ana', { extra: 1 }));
    await assertFails(save('ana', { parts: { ...full, more: 'x' } }));
    await assertFails(save('ana', { parts: { ...full, explanation: 'x'.repeat(20_001) } }));
    await assertFails(save('ana', { status: 'approved' }));
    await assertFails(save('ana', { status: 'submitted', minutes: 90, materials: 'Paper', parts: full }));
  });
});

describe('lesson and exam totals', () => {
  const lesson = (db: ReturnType<typeof stranger>, id = 'count-to-100') => doc(db, 'lessonCounts', id);
  const add = (total: string, n: unknown = increment(1)) => setDoc(lesson(stranger()), { [total]: n }, { merge: true });

  it('go up by one for anyone, without a login', async () => {
    await assertSucceeds(add('started'));
    await assertSucceeds(add('started'));
    await assertSucceeds(add('finished'));
    for (const total of ['notPassed', 'passed', 'perfect'])
      await assertSucceeds(setDoc(doc(stranger(), 'examCounts/numbers'), { [total]: increment(1) }, { merge: true }));
    expect((await getDoc(lesson(as('ian')))).data()).toEqual({ started: 2, finished: 1 });
  });
  it('cannot jump, go down, be reset or be deleted', async () => {
    await assertSucceeds(add('started'));
    for (const n of [increment(2), increment(-1), increment(0.5), 0, 100, '2', null]) await assertFails(add('started', n));
    await assertFails(setDoc(lesson(stranger()), { finished: 1 }));
    await assertFails(deleteDoc(lesson(stranger())));
    await assertFails(deleteDoc(lesson(as('ana'))));
  });
  it('hold nothing but the totals', async () => {
    await assertFails(add('visitor', 'abc'));
    await assertFails(add('perfect'));
    await assertFails(setDoc(lesson(stranger()), { started: 1, finished: 1 }));
    await assertFails(setDoc(lesson(stranger()), { started: 1, at: serverTimestamp() }));
    await assertFails(setDoc(lesson(stranger(), 'Not An Id'), { started: 1 }));
  });
  it('can be read only by an approver', async () => {
    for (const db of [stranger(), as('ana')]) await assertFails(getDoc(lesson(db)));
    await assertSucceeds(getDoc(lesson(as('ian'))));
  });
});

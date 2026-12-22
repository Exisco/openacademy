import { readFileSync } from 'node:fs';
import { assertFails, assertSucceeds, initializeTestEnvironment, type RulesTestEnvironment } from '@firebase/rules-unit-testing';
import { addDoc, collection, deleteDoc, doc, getDoc, getDocs, query, serverTimestamp, setDoc, Timestamp, updateDoc, where, writeBatch } from 'firebase/firestore';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { emptyParts } from '../../src/lessons/format';

let env: RulesTestEnvironment;
beforeAll(async () => {
  env = await initializeTestEnvironment({ projectId: 'demo-openacademy', firestore: { rules: readFileSync('firestore.rules', 'utf8') } });
});
afterAll(() => env.cleanup());

const inDays = (days: number) => Timestamp.fromMillis(Date.now() + days * 86_400_000);
const invite = (more = {}) => ({ usedBy: null, usedAt: null, expiresAt: inDays(7), approveOnJoin: true, ...more });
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
    await setDoc(doc(db, 'invites/CHECKFIRST'), invite({ approveOnJoin: false }));
    await setDoc(doc(db, 'invites/OLDCODE222'), invite({ expiresAt: inDays(-1) }));
    await setDoc(doc(db, 'invites/USEDCODE22'), invite({ usedBy: 'someone' }));
    await setDoc(doc(db, 'teachers/ana'), teacher());
    await setDoc(doc(db, 'teachers/ben'), teacher({ email: 'ben@example.com', status: 'pending' }));
    await setDoc(doc(db, 'teachers/cora'), teacher({ email: 'cora@example.com', status: 'suspended' }));
    await setDoc(doc(db, 'drafts/ana_count-to-100'), draft({ planId: 'count-to-100', status: 'submitted' }));
  });
});

describe('invitation codes', () => {
  it('can be checked by someone who has one, but never listed or made', async () => {
    await assertSucceeds(getDoc(doc(stranger(), 'invites/GOODCODE22')));
    await assertFails(getDocs(collection(stranger(), 'invites')));
    await assertFails(getDocs(collection(as('ana'), 'invites')));
    await assertFails(setDoc(doc(as('ana'), 'invites/MYOWNCODE2'), invite()));
    await assertFails(deleteDoc(doc(as('ana'), 'invites/GOODCODE22')));
  });
  it('let one person join, once', async () => {
    await assertSucceeds(join('dan', 'GOODCODE22'));
    await assertFails(join('eva', 'GOODCODE22'));
  });
  it('fail when used, expired or made up', async () => {
    await assertFails(join('dan', 'USEDCODE22'));
    await assertFails(join('dan', 'OLDCODE222'));
    await assertFails(join('dan', 'NOSUCHCODE'));
  });
  it('that need a check first cannot be used to skip it', async () => {
    await assertFails(join('dan', 'CHECKFIRST'));
    await assertSucceeds(join('dan', 'CHECKFIRST', { status: 'pending' }));
  });
  it('cannot be burned without joining, or used by someone who already joined', async () => {
    await assertFails(updateDoc(doc(as('dan'), 'invites/GOODCODE22'), { usedBy: 'dan', usedAt: serverTimestamp() }));
    await assertFails(updateDoc(doc(as('ben'), 'invites/GOODCODE22'), { usedBy: 'ben', usedAt: serverTimestamp() }));
    await assertFails(join('ben', 'GOODCODE22'));
  });
});

describe('requests for an invitation', () => {
  const ask = (more = {}) => addDoc(collection(stranger(), 'requests'), { name: 'Flor', email: 'flor@example.com', role: 'reviewer', interests: 'Grade 4', askedAt: serverTimestamp(), ...more });
  it('can be sent without an account, but never read', async () => {
    const sent = await assertSucceeds(ask());
    await assertFails(getDoc(doc(stranger(), sent.path)));
    await assertFails(getDocs(collection(as('ana'), 'requests')));
  });
  it('must have the right shape', async () => {
    for (const more of [{ email: 'nope' }, { role: 'admin' }, { interests: 'x'.repeat(501) }, { name: '' }, { extra: 1 }]) await assertFails(ask(more));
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
  it('are private, and cannot approve themselves', async () => {
    await assertSucceeds(getDoc(doc(as('ben'), 'teachers/ben')));
    await assertFails(getDoc(doc(as('ben'), 'teachers/ana')));
    await assertFails(getDocs(collection(as('ana'), 'teachers')));
    await assertFails(updateDoc(doc(as('ben'), 'teachers/ben'), { status: 'active' }));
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
  it('are closed to waiting, paused and uninvited accounts', async () => {
    for (const uid of ['ben', 'cora', 'dan']) await assertFails(save(uid));
  });
  it('are visible only to their writer', async () => {
    const mine = await assertSucceeds(getDocs(query(collection(as('ana'), 'drafts'), where('ownerId', '==', 'ana'))));
    expect(mine.size).toBe(1);
    await assertFails(getDoc(doc(as('ben'), 'drafts/ana_count-to-100')));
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

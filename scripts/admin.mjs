// The "back" of OpenAcademy: make invitation codes, approve teachers, collect lessons.
// Run `npm run admin` for the list of commands. Setup is in README.md.
import { randomInt } from 'node:crypto';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { parseArgs } from 'node:util';
import { applicationDefault, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { FieldPath, getFirestore, Timestamp } from 'firebase-admin/firestore';
import { plannedLessons } from '../src/curriculum/catalogue.ts';
import { toMarkdown } from '../src/lessons/format.ts';

const help = `npm run admin -- <command>

  invite [how many] [--days 30] [--check-first]
                               Make single-use codes. With --check-first, a teacher who
                               uses the code waits until you approve them.
  requests                     List people asking for an invitation
  dismiss <email>              Delete that person's requests, once answered
  teachers                     List teachers
  approve <email>              Let a waiting or paused teacher write
  pause <email>                Stop a teacher from writing
  drafts                       List lessons sent for review
  collect <lesson> [email]     Save a lesson sent for review as a file in this repository
  return <lesson> <email>      Unlock a lesson so its teacher can change it`;

const { values: options, positionals } = parseArgs({
  allowPositionals: true,
  options: { days: { type: 'string', default: '30' }, 'check-first': { type: 'boolean', default: false } },
});
const [command, ...args] = positionals;

class Stop extends Error {}
const whole = (text, name, max) => {
  const n = Number(text);
  if (!Number.isInteger(n) || n < 1 || n > max) throw new Stop(`${name} must be a whole number from 1 to ${max}.`);
  return n;
};

// No 0/O, 1/I/L or U, so a code survives being read aloud or copied by hand.
const letters = 'ABCDEFGHJKMNPQRSTVWXYZ23456789';
const newCode = () => Array.from({ length: 10 }, () => letters[randomInt(letters.length)]).join('');

let db;
const byEmail = async (email) => {
  if (!email) throw new Stop('Add the teacher\'s email.');
  const user = await getAuth().getUserByEmail(email).catch((error) => {
    if (error.code === 'auth/user-not-found') return null;
    throw error;
  });
  const teacher = user && (await db.doc(`teachers/${user.uid}`).get());
  if (!teacher?.exists) throw new Stop(`No teacher has the email ${email}.`);
  return teacher;
};
const setStatus = async (email, status) => {
  const teacher = await byEmail(email);
  await teacher.ref.update({ status });
  console.log(`${teacher.data().name} is now ${status}.`);
};
const submitted = async () => {
  const { docs } = await db.collection('drafts').where('status', '==', 'submitted').get();
  if (!docs.length) return [];
  const ids = [...new Set(docs.map((d) => d.data().ownerId))];
  const teachers = await db.getAll(...ids.map((id) => db.doc(`teachers/${id}`)));
  const byId = new Map(teachers.map((t) => [t.id, t.data()]));
  return docs.map((d) => ({ ref: d.ref, draft: d.data(), teacher: byId.get(d.data().ownerId) }));
};
const findSubmitted = async (planId, email) => {
  const plan = plannedLessons.find((p) => p.id === planId);
  if (!plan) throw new Stop(`"${planId ?? ''}" is not a lesson in src/curriculum/catalogue.ts.`);
  const owner = email && (await byEmail(email)).id;
  const found = (await submitted()).filter((s) => s.draft.planId === planId && (!owner || s.draft.ownerId === owner));
  if (!found.length) throw new Stop('No lesson like that is waiting for review.');
  if (found.length > 1) throw new Stop(`More than one teacher sent this lesson. Add an email: ${found.map((s) => s.teacher.email).join(', ')}`);
  return { plan, ...found[0] };
};

const commands = {
  async invite([count = '1']) {
    const expiresAt = Timestamp.fromMillis(Date.now() + whole(options.days, '--days', 365) * 86_400_000);
    const batch = db.batch();
    const codes = Array.from({ length: whole(count, 'The number of codes', 200) }, newCode);
    // create() fails rather than overwrite a code that exists.
    for (const code of codes)
      batch.create(db.doc(`invites/${code}`), { usedBy: null, usedAt: null, expiresAt, approveOnJoin: !options['check-first'] });
    await batch.commit();
    for (const code of codes) console.log(`${code.slice(0, 5)}-${code.slice(5)}`);
    console.log(`\nEach code works once, until ${expiresAt.toDate().toDateString()}.`);
  },
  async requests() {
    const { docs } = await db.collection('requests').orderBy('askedAt').get();
    console.table(docs.map((d) => d.data()).map((r) => ({ name: r.name, email: r.email, role: r.role, interests: r.interests, asked: r.askedAt.toDate().toLocaleDateString() })));
  },
  async dismiss([email]) {
    if (!email) throw new Stop('Add the email.');
    const { docs } = await db.collection('requests').get();
    const theirs = docs.filter((d) => d.data().email.toLowerCase() === email.toLowerCase());
    if (!theirs.length) throw new Stop(`No request came from ${email}.`);
    await Promise.all(theirs.map((d) => d.ref.delete()));
    console.log(`Deleted ${theirs.length} from ${email}.`);
  },
  async teachers() {
    const { docs } = await db.collection('teachers').orderBy('status').orderBy(FieldPath.documentId()).get();
    console.table(docs.map((d) => d.data()).map((t) => ({ name: t.name, email: t.email, status: t.status, teaching: t.teachingStatus, region: t.region })));
  },
  approve: ([email]) => setStatus(email, 'active'),
  pause: ([email]) => setStatus(email, 'suspended'),
  async drafts() {
    console.table((await submitted()).map(({ draft, teacher }) => ({ lesson: draft.planId, teacher: teacher.name, email: teacher.email, sent: draft.updatedAt.toDate().toLocaleString() })));
  },
  async collect([planId, email]) {
    const { plan, draft, teacher } = await findSubmitted(planId, email);
    const file = `src/content/lessons/${plan.level}/${plan.subject}/${plan.id}.md`;
    if (existsSync(file)) throw new Stop(`${file} already exists. Move it away first if this lesson should replace it.`);
    mkdirSync(dirname(file), { recursive: true });
    const { minutes, materials, aiUse, parts } = draft;
    writeFileSync(file, toMarkdown({ plan: plan.id, minutes, materials, aiUse, author: teacher.name }, parts));
    console.log(`Saved ${file}. Read it, then commit it. It shows as not yet reviewed until you fill in its review.`);
  },
  async return([planId, email]) {
    if (!email) throw new Stop("Add the teacher's email.");
    const { ref, teacher } = await findSubmitted(planId, email);
    await ref.update({ status: 'draft' });
    console.log(`${teacher.name} can change this lesson again. Tell them what to fix.`);
  },
};

if (!Object.hasOwn(commands, command ?? '')) {
  console.log(help);
  process.exit(command ? 1 : 0);
}
try {
  const emulated = process.env.FIRESTORE_EMULATOR_HOST;
  if (!emulated && !process.env.GOOGLE_APPLICATION_CREDENTIALS)
    throw new Stop('Set GOOGLE_APPLICATION_CREDENTIALS to your service account file first. See README.md.');
  initializeApp(emulated ? { projectId: process.env.GCLOUD_PROJECT ?? 'demo-openacademy' } : { credential: applicationDefault() });
  db = getFirestore();
  await commands[command](args);
} catch (error) {
  if (!(error instanceof Stop)) throw error;
  console.error(error.message);
  process.exitCode = 1;
}

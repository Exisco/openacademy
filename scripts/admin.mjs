// Moves lessons that teachers sent for review into this repository. People are approved on the site.
// Run `npm run admin` for the list of commands. Setup is in README.md.
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { applicationDefault, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';
import { plannedLessons } from '../src/curriculum/catalogue.ts';
import { starterExam } from '../src/exams/starter.ts';
import { toMarkdown } from '../src/lessons/format.ts';

const help = `npm run admin -- <command>

  drafts                       List lessons sent for review
  collect <lesson> <contributor> [email]
                               Save a lesson sent for review as a file in this repository,
                               credited to a file in src/content/contributors,
                               with an exam file to fill in
  return <lesson> <email>      Unlock a lesson so its teacher can change it`;

const [command, ...args] = process.argv.slice(2);

class Stop extends Error {}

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
  async drafts() {
    console.table((await submitted()).map(({ draft, teacher }) => ({ lesson: draft.planId, teacher: teacher.name, email: teacher.email, sent: draft.updatedAt.toDate().toLocaleString() })));
  },
  async collect([planId, contributor, email]) {
    if (!/^[a-z0-9-]+$/.test(contributor ?? '') || !existsSync(`src/content/contributors/${contributor}.yaml`))
      throw new Stop(`Name the writer by their file in src/content/contributors, without .yaml. For a new writer, ask for the public name they want and add the file first. See README.md.`);
    const { plan, draft } = await findSubmitted(planId, email);
    const place = `${plan.level}/${plan.subject}/${plan.id}`;
    const file = `src/content/lessons/${place}.md`;
    const exam = `src/content/exams/${place}.yaml`;
    if (existsSync(file)) throw new Stop(`${file} already exists. Move it away first if this lesson should replace it.`);
    mkdirSync(dirname(file), { recursive: true });
    const { minutes, materials, aiUse, parts } = draft;
    writeFileSync(file, toMarkdown({ plan: plan.id, minutes, materials, aiUse, author: contributor }, parts));
    console.log(`Saved ${file}. Read it. It shows as not yet reviewed until you fill in its review.`);
    if (existsSync(exam)) {
      console.log(`${exam} was already there and is unchanged. Check that its questions still fit this lesson, then commit.`);
      return;
    }
    mkdirSync(dirname(exam), { recursive: true });
    writeFileSync(exam, starterExam(plan));
    console.log(`Saved ${exam} with blanks. Every lesson needs an exam, so fill it in before you commit. Until then, npm test and the site build fail.`);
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

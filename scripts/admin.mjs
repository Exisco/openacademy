// Reads, returns and collects the lessons that teachers sent for review. People are approved on the site.
// Run `npm run admin` for the list of commands. Setup is in docs/MAINTAINING.md.
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { plannedLessons } from '../src/curriculum/catalogue.ts';
import { starterExam } from '../src/exams/starter.ts';
import { toMarkdown } from '../src/lessons/format.ts';
import { databaseHelp, readEmail, run, start, Stop, text } from './database.mjs';

const longestNote = 2000;

const help = `npm run admin -- <command>

  drafts                       List lessons sent for review
  read <lesson> [email]        Show a lesson sent for review
  return <lesson> <email> "<what to fix>"
                               Unlock a lesson so its teacher can change it. They see your note in the editor
  collect <lesson> <contributor> [email]
                               Save a lesson sent for review as a file in this repository,
                               credited to a file in src/content/contributors,
                               with an exam file to fill in

Options:
${databaseHelp}`;

const findPlan = (id) => {
  const plan = plannedLessons.find((p) => p.id === id);
  if (!plan) throw new Stop(`"${id ?? ''}" is not a lesson in src/curriculum/catalogue.ts.`);
  return plan;
};
const findSubmitted = (planId, typedEmail) => {
  const plan = findPlan(planId);
  const email = typedEmail && readEmail(typedEmail);
  const found = run(
    `SELECT user.email, minutes, materials, ai_use AS aiUse, parts FROM drafts JOIN user ON user.id = user_id
     WHERE status = 'submitted' AND plan_id = ${text(plan.id)}${email ? ` AND user.email = ${text(email)}` : ''}`,
  );
  if (!found.length) throw new Stop('No lesson like that is waiting for review.');
  if (found.length > 1) throw new Stop(`More than one teacher sent this lesson. Add an email: ${found.map((d) => d.email).join(', ')}`);
  const [{ parts, ...draft }] = found;
  return { plan, draft, parts: JSON.parse(parts) };
};
const asFile = ({ plan, draft: { minutes, materials, aiUse }, parts }, author) => toMarkdown({ plan: plan.id, minutes, materials, aiUse, author }, parts);

const commands = {
  drafts() {
    const sent = run(
      "SELECT plan_id AS lesson, user.name AS teacher, user.email, updated_at AS sent, note FROM drafts JOIN user ON user.id = user_id WHERE status = 'submitted' ORDER BY updated_at",
    );
    if (!sent.length) console.log('No lesson is waiting for review.');
    else console.table(sent.map(({ note, ...draft }) => ({ ...draft, sent: new Date(draft.sent).toLocaleString(), 'returned before': note ? 'yes' : 'no' })));
  },
  read(planId, email) {
    // Without the invisible characters that can give orders to a terminal.
    console.log(asFile(findSubmitted(planId, email), 'not chosen yet').replace(/[^\P{Cc}\n\t]/gu, ''));
  },
  collect(planId, contributor, email) {
    if (!/^[a-z0-9-]+$/.test(contributor ?? '') || !existsSync(`src/content/contributors/${contributor}.yaml`))
      throw new Stop(`Name the writer by their file in src/content/contributors, without .yaml. For a new writer, ask for the public name they want and add the file first. See README.md.`);
    const found = findSubmitted(planId, email);
    const { plan } = found;
    const place = `${plan.level}/${plan.subject}/${plan.id}`;
    const file = `src/content/lessons/${place}.md`;
    const exam = `src/content/exams/${place}.yaml`;
    if (existsSync(file)) throw new Stop(`${file} already exists. Move it away first if this lesson should replace it.`);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, asFile(found, contributor));
    console.log(`Saved ${file}. Read it. It shows as ready for review until you fill in its review.`);
    if (existsSync(exam)) {
      console.log(`${exam} was already there and is unchanged. Check that its questions still fit this lesson, then commit.`);
      return;
    }
    mkdirSync(dirname(exam), { recursive: true });
    writeFileSync(exam, starterExam(plan));
    console.log(`Saved ${exam} with blanks. Every lesson needs an exam, so fill it in before you commit. Until then, npm test and the site build fail.`);
  },
  return(planId, typedEmail, typedNote) {
    const plan = findPlan(planId);
    const email = readEmail(typedEmail);
    const note = typedNote?.trim();
    if (!note) throw new Stop('Say what to fix, in quotes, after the email. The teacher sees it in the editor.');
    if (note.length > longestNote) throw new Stop(`Keep the note under ${longestNote} characters.`);
    const returned = run(
      `UPDATE drafts SET status = 'draft', note = ${text(note)} WHERE status = 'submitted' AND plan_id = ${text(plan.id)} AND user_id = (SELECT id FROM user WHERE email = ${text(email)}) RETURNING 1`,
    );
    if (!returned.length) throw new Stop('No lesson like that is waiting for review.');
    console.log(`${email} can change this lesson again, and sees your note when they open it. The site doesn't email them, so let them know.`);
  },
};

start(commands, help);

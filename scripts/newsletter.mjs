// Emails parents the week's new lessons, through Resend. docs/MAINTAINING.md has the setup, under "Email new lessons to parents".
// It finds the new lessons in Git and their titles on the live site, so it needs no packages, and nobody else's code runs beside the key.
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { siteAddress } from '../src/config/address.ts';
import { dataContact, lessonEmailsOpen, postalAddress } from '../src/config/contact.ts';
import { getPlannedLesson } from '../src/curriculum/catalogue.ts';
import { lessonsEmail, manageLink } from '../src/newsletter/emails.ts';
import { broadcastSender, grades, resend } from '../src/newsletter/resend.ts';
import { broadcastName, isTimeToSend, lastWeek, newIn } from '../src/newsletter/week.ts';

const help = `npm run newsletter -- <command>

  setup              Make the list and a topic for each grade in Resend. Running it again changes nothing
  preview [<folder>] Save last week's emails as web pages, to look at. Sends nothing, and needs no key
  daily              Delete who unsubscribed, and on a weekend send last week's emails. GitHub runs this each day`;

const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trim();
/** The lessons on main at that time. */
function lessonsAt(time) {
  const commit = git('rev-list', '-1', '--first-parent', `--before=${new Date(time).toISOString()}`, 'HEAD');
  if (!commit && git('rev-parse', '--is-shallow-repository') === 'true') throw new Error('Git has no history that far back here. Fetch all of it first: git fetch --unshallow');
  if (!commit) return []; // Before the first lesson.
  return git('ls-tree', '-r', '--name-only', commit, '--', 'src/content/lessons', 'src/content/kindergarten').split('\n').filter((path) => /\.(md|yaml)$/.test(path));
}

/** Last week's email for each grade that has new lessons. */
async function makeEmails(week, address) {
  const added = newIn(lessonsAt(week.start), lessonsAt(week.end));
  const answer = await fetch(`${siteAddress}/search.json`);
  if (!answer.ok) throw new Error(`${siteAddress}/search.json answered ${answer.status}`);
  const live = new Map((await answer.json()).filter(({ path }) => path.startsWith('lessons/')).map((item) => [item.path.split('/')[1], item]));
  // One that was taken off again since then is left out too.
  const missing = added.filter((id) => !live.has(id));
  if (missing.length) console.warn(`Left out, because the live site doesn't have them: ${missing.join(', ')}`);
  return grades.flatMap((grade) => {
    const number = grade.id === 'kinder' ? 0 : Number(grade.id.replace('grade-', ''));
    // The site's own order, which keeps each subject together.
    const lessons = [...live].filter(([id, item]) => item.grade === number && added.includes(id)).map(([id, { path, title, language, about, subject }]) =>
      ({ title, language, about: about ?? '', subject, url: `${siteAddress}/${path}`, ...(number && { subjectId: getPlannedLesson(id).subject }) }));
    return lessons.length ? [{ grade, count: lessons.length, email: lessonsEmail(grade, lessons, address) }] : [];
  });
}

async function daily(service) {
  if (!lessonEmailsOpen) return console.log('The emails to parents are not open yet: see src/config/contact.ts.');
  console.log(`Deleted ${await service.forgetUnsubscribed()} who unsubscribed.`);
  const now = Date.now();
  if (!isTimeToSend(now)) return console.log('The next emails go out on Saturday.');
  if (!(await service.all('contacts')).length) return console.log('Nobody has subscribed yet.');
  const week = lastWeek(now);
  const { segment, topics } = await service.places();
  const done = new Set((await service.all('broadcasts')).filter(({ status }) => status !== 'draft').map(({ name }) => name));
  for (const { grade, count, email } of await makeEmails(week, postalAddress)) {
    const name = broadcastName(grade.id, week.name);
    if (done.has(name)) {
      console.log(`${grade.name}: already sent.`);
      continue;
    }
    try {
      await service.ask('POST', 'broadcasts', { name, segment_id: segment, topic_id: topics[grade.id], from: broadcastSender, reply_to: dataContact.email, send: true, ...email });
      console.log(`${grade.name}: sent, with ${count} new lessons.`);
    } catch (error) {
      // One grade's trouble shouldn't keep the others waiting. Tomorrow's run tries it again.
      console.error(`${grade.name}: ${error.message}`);
      process.exitCode = 1;
    }
  }
}

async function preview(folder = 'dist-emails') {
  mkdirSync(folder, { recursive: true });
  for (const { grade, count, email } of await makeEmails(lastWeek(Date.now()), postalAddress ?? 'The postal address goes here')) {
    const file = join(folder, `${grade.id}.html`);
    writeFileSync(file, email.html.replaceAll(manageLink, '#'));
    console.log(`${file}: ${count} lessons, "${email.subject}"`);
  }
}

const [command, folder] = process.argv.slice(2);
const key = process.env.RESEND_API_KEY;
try {
  if (command === 'preview') await preview(folder);
  else if (!['setup', 'daily'].includes(command)) console.log(help);
  else if (command === 'daily' && !lessonEmailsOpen) await daily();
  else if (!key) throw new Error('Set RESEND_API_KEY first: see docs/MAINTAINING.md.');
  else if (command === 'daily') await daily(resend(key));
  else {
    const made = await resend(key).setUp();
    console.log(made.length ? `Made in Resend: ${made.join(', ')}.` : 'Resend already has everything.');
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}

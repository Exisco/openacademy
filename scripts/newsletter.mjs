// Emails parents the week's new lessons, through Resend. docs/MAINTAINING.md has the setup, under "Email new lessons to parents".
// It finds the new lessons in Git and their titles on the live site, so it needs no packages, and nobody else's code runs beside the key.
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { siteAddress } from '../src/config/address.ts';
import { dataContact, lessonEmailsOpen, postalAddress } from '../src/config/contact.ts';
import { getPlannedLesson } from '../src/curriculum/catalogue.ts';
import { lessonsEmail, manageLink, pauseLink } from '../src/newsletter/emails.ts';
import { dateIn } from '../src/newsletter/pause.ts';
import { broadcastSender, grades, pausedName, resend } from '../src/newsletter/resend.ts';
import { broadcastName, gradesNotLive, isLastTry, isTimeToSend, lastWeek, newIn } from '../src/newsletter/week.ts';

const help = `npm run newsletter -- <command>

  setup              Make the lists, a topic for each grade and what a pause needs in Resend. Running it again changes nothing
  preview [<folder>] Save last week's emails as web pages, to look at. Sends nothing, and needs no key
  daily              End the pauses that are over, on a weekend send last week's emails, and delete who unsubscribed. GitHub runs this each day`;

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
  const missing = added.filter((id) => !live.has(id));
  if (missing.length) console.warn(`Left out, because the live site doesn't have them: ${missing.join(', ')}`);
  // One that was taken off again since then doesn't count here.
  const late = gradesNotLive(added, live, lessonsAt(Date.now()));
  const emails = grades.flatMap((grade) => {
    const number = grade.id === 'kinder' ? 0 : Number(grade.id.replace('grade-', ''));
    // The site's own order, which keeps each subject together.
    const lessons = [...live].filter(([id, item]) => item.grade === number && added.includes(id)).map(([id, { path, title, language, about, subject }]) =>
      ({ title, language, about: about ?? '', subject, url: `${siteAddress}/${path}`, ...(number && { subjectId: getPlannedLesson(id).subject }) }));
    return lessons.length ? [{ grade, count: lessons.length, email: lessonsEmail(grade, lessons, address) }] : [];
  });
  return { emails, late };
}

const notOpen = () => console.log('The emails to parents are not open: see src/config/contact.ts.');

/** The deletion also runs while the emails are closed, because we promised it to everyone on the list. Trouble with one part doesn't stop the other. */
async function daily(service) {
  for (const part of [endPauses, checkParents, send, forget]) {
    try {
      await part(service);
    } catch (error) {
      console.error(error.message);
      process.exitCode = 1;
    }
  }
}

/** Before the emails go out, so a parent who chose this Saturday gets today's. */
async function endPauses(service) {
  const { resumed, failed } = await service.endPauses(dateIn(0));
  if (resumed) console.log(`Started the emails again for ${resumed} whose pause is over.`);
  if (failed) throw new Error(`Couldn't end ${failed} pauses. Those parents may miss the emails that go out today, or may get them although they paused again. Tomorrow's run tries again, but can't find anyone who is on neither list now: see docs/MAINTAINING.md, under "Email new lessons to parents".`);
  if (!(await service.places()).paused) throw new Error(`Resend has no "${pausedName}", so no pause can start or end. See docs/MAINTAINING.md, under "Email new lessons to parents".`);
}

/** Before the emails go out, because each one holds the link that pauses them, and nobody who is paused should get one. */
async function checkParents(service) {
  if (!lessonEmailsOpen || !isTimeToSend(Date.now())) return;
  const failed = await service.checkParents(dateIn(0));
  if (failed) throw new Error(`Couldn't check ${failed} parents, so their pause link may not work, or they may get the emails during a pause. The next run on a weekend tries again. If that fails too, run: npm run newsletter -- setup. It can't find anyone who is on neither list now: see docs/MAINTAINING.md, under "Email new lessons to parents".`);
}

async function forget(service) {
  const { deleted, unclear } = await service.forgetUnsubscribed();
  console.log(`Deleted ${deleted} who unsubscribed or had nothing chosen.`);
  if (unclear) console.warn(`Kept ${unclear} who unsubscribed and have no segment and no grade. Delete those who were parents: see docs/MAINTAINING.md.`);
}

async function send(service) {
  if (!lessonEmailsOpen) return notOpen();
  const now = Date.now();
  if (!isTimeToSend(now)) return console.log('The next emails go out on Saturday.');
  const { segment, topicOf } = await service.places();
  if ((await service.parents(segment)).every(({ unsubscribed }) => unsubscribed)) return console.log('Nobody has subscribed yet.');
  const week = lastWeek(now);
  const lastTry = isLastTry(now);
  const done = new Set((await service.all('broadcasts')).filter(({ status }) => status !== 'draft').map(({ name }) => name));
  const { emails, late } = await makeEmails(week, postalAddress);
  // One grade's trouble shouldn't keep the others waiting. Tomorrow's run tries it again.
  const report = (grade, error) => {
    console.error(`${grade.name}: ${error.message}${error.reason ? `: ${error.reason}` : ''}`);
    process.exitCode = 1;
  };
  /** The grades with something new that isn't sent yet, by topic. One whose new lessons are all late has no email. */
  const waiting = new Map();
  for (const grade of grades) {
    const made = emails.find((each) => each.grade === grade);
    if (!made && !late.has(grade.id)) continue;
    if (done.has(broadcastName(grade.id, week.name))) {
      console.log(`${grade.name}: already sent.`);
      continue;
    }
    try {
      waiting.set(topicOf(grade.name), { grade, ...made });
    } catch (error) {
      report(grade, error);
    }
  }
  await service.eachChosen(segment, [...waiting.keys()], async (topic) => {
    const { grade, count, email } = waiting.get(topic);
    waiting.delete(topic);
    if (late.has(grade.id)) {
      // Sent on Saturday, the email would never name the lesson that is late. Sunday's run is the last one for this week, so it leaves that lesson out.
      console.error(`${grade.id}: a new lesson isn't on the live site yet. ${lastTry ? 'It is left out.' : 'Not sent: Sunday\'s run tries again.'}`);
      process.exitCode = 1;
      if (!lastTry) return;
    }
    if (!email) return;
    try {
      await service.ask('POST', 'broadcasts', { name: broadcastName(grade.id, week.name), segment_id: segment, topic_id: topic, from: broadcastSender, reply_to: dataContact.email, send: true, ...email });
      console.log(`${grade.name}: sent, with ${count} new lessons.`);
    } catch (error) {
      report(grade, error);
    }
  });
  for (const { grade } of waiting.values()) console.log(`${grade.name}: not sent, because no parent has chosen it.`);
}

async function preview(folder = 'dist-emails') {
  mkdirSync(folder, { recursive: true });
  const { emails } = await makeEmails(lastWeek(Date.now()), postalAddress ?? 'The postal address goes here');
  for (const { grade, count, email } of emails) {
    const file = join(folder, `${grade.id}.html`);
    writeFileSync(file, email.html.replaceAll(manageLink, '#').replaceAll(pauseLink, '#'));
    console.log(`${file}: ${count} lessons, "${email.subject}"`);
  }
}

const [command, folder] = process.argv.slice(2);
const key = process.env.RESEND_API_KEY;
try {
  if (command === 'preview') await preview(folder);
  else if (!['setup', 'daily'].includes(command)) console.log(help);
  else if (command === 'daily' && !key && !lessonEmailsOpen) notOpen();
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

/**
 * The emails to parents, in the look of the site: the blackboard with its wooden ledge, a yellow button and the subjects' colours.
 * Mail apps ignore style sheets, web fonts and SVG, so every style is written on its element, layout is in tables and the logo is a PNG.
 */
import { siteAddress } from '../config/address.ts';
import { gradeColours, subjectColours } from '../components/subject-looks.ts';
import type { SiteLanguage } from '../curriculum/levels.ts';

export interface Email {
  subject: string;
  html: string;
  text: string;
}
export interface NewLesson {
  title: string;
  /** The language of the title and the description, for screen readers. */
  language: string;
  about: string;
  url: string;
  subject: string;
  /** Missing for Kindergarten, whose groups have no colour of their own. */
  subjectId?: string;
}

/** Resend puts each parent's own link here. It opens a page with a tick for each grade, and a way to stop everything. */
export const manageLink = '{{{RESEND_UNSUBSCRIBE_URL}}}';
/** And here the end of their own link to pause, from the property `pause_link`: see resend.ts. */
export const pauseLink = `${siteAddress}/new-lessons/#pause-{{{contact.pause_link}}}`;
export const confirmHours = 48;

const font = (family: 'Figtree' | 'Inter') => `font-family:${family},'Segoe UI',Roboto,Helvetica,Arial,sans-serif`;
const colours = { chalkboard: '#1f5b4a', dust: '#d5ebe2', wood: '#a5672f', pencil: '#ffd15c', pencilDark: '#c4870c', ink: '#14352f', ink2: '#29473f', ink3: '#47605a', paper2: '#eff7f3', rule: '#d2e2db', leaf: '#08714a' };

const escape = (text: string) => text.replace(/[&<>"]/g, (character) => `&#${character.charCodeAt(0)};`);

const table = (style: string, rows: string, more = '') => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="${style}"${more}>${rows}</table>`;
const button = (href: string, words: string) =>
  `<a href="${href}" style="display:inline-block;padding:13px 24px 11px;border:2px solid ${colours.pencilDark};border-bottom-width:5px;border-radius:14px;background:${colours.pencil};color:${colours.ink};${font('Figtree')};font-size:17px;font-weight:700;line-height:22px;text-decoration:none">${words}</a>`;

/** `preview` is what an inbox shows beside the subject. */
function page({ language, preview, title, lede, action, body = '', foot }: { language: string; preview: string; title: string; lede: string; action: { href: string; words: string }; body?: string; foot: string[] }) {
  return `<!doctype html>
<html lang="${language}">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="color-scheme" content="light"><title>${title}</title></head>
<body style="margin:0;padding:0;background:${colours.paper2}">
<div style="display:none;max-height:0;overflow:hidden">${preview}</div>
${table(`background:${colours.paper2}`, `<tr><td align="center" style="padding:20px 10px">
${table('max-width:600px;border-collapse:separate;border-radius:20px;overflow:hidden;background:#ffffff', `
<tr><td bgcolor="${colours.chalkboard}" style="padding:24px 24px 28px;border-bottom:12px solid ${colours.wood};background:${colours.chalkboard}">
<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td style="padding-right:10px"><img src="${siteAddress}/mulat-192.png" width="44" height="44" alt="" style="display:block;border:0;border-radius:10px"></td><td style="${font('Figtree')};font-size:22px;font-weight:700;color:#ffffff">Mulat</td></tr></table>
<h1 style="margin:22px 0 0;${font('Figtree')};font-size:32px;line-height:36px;font-weight:700;color:#ffffff">${title}</h1>
<p style="margin:12px 0 22px;${font('Inter')};font-size:17px;line-height:27px;color:${colours.dust}">${lede}</p>
${button(action.href, action.words)}
</td></tr>
${body}
<tr><td style="padding:24px;border-top:1px solid ${colours.rule};background:#ffffff">${foot.map((line) => `<p style="margin:0 0 10px;${font('Inter')};font-size:14px;line-height:22px;color:${colours.ink3}">${line}</p>`).join('')}</td></tr>`)}
</td></tr>`)}
</body></html>`;
}

const link = (href: string, words: string) => `<a href="${href}" style="color:${colours.leaf};text-decoration:underline">${words}</a>`;
const runBy = 'Mulat is an educational initiative by BetterGov, operated by Exisco.';

/** One line for the parent of a child of that age. */
const openings: Record<string, string> = {
  kinder: 'Sit close, open a picture book and let your child do the talking. Ten minutes is plenty.',
  'grade-1': 'Your child is starting to read and count alone. Pick one lesson, sit beside them and let them show you.',
  'grade-2': 'Your child has a hundred questions a day. Pick one lesson and find an answer together.',
  'grade-3': 'Your child can read a lesson alone now. Ask them to teach it back to you at dinner.',
  'grade-4': 'Bigger numbers, longer stories. Pick one lesson and ask your child how they worked it out.',
  'grade-5': 'Your child has opinions now. Pick one lesson and ask them why.',
  'grade-6': 'High school is close. One lesson at a time, your child gets ready for it.',
};

/** How many lessons an email shows in full. A busy week has 20 or more, so the others are a list of links. */
const inFull = 5;

const bySubject = (lessons: NewLesson[]) => [...new Set(lessons.map((lesson) => lesson.subject))].map((name) => ({ name, lessons: lessons.filter((lesson) => lesson.subject === name) }));
/** The first lesson of each subject, then the second of each, and so on, until there are enough. */
function choose(lessons: NewLesson[]) {
  const subjects = bySubject(lessons);
  const turns = lessons.map((_, turn) => subjects.flatMap((subject) => subject.lessons.slice(turn, turn + 1))).flat();
  return lessons.filter((lesson) => turns.indexOf(lesson) < inFull);
}

/** The new lessons of one grade. `found` comes in the order to show, one subject after another. */
export function lessonsEmail(grade: { id: string; name: string }, found: NewLesson[], postalAddress: string): Email {
  // Resend reads curly brackets as fields to fill in. The description is Markdown, so its marks go too.
  const lessons = found.map((lesson) => ({ ...lesson, title: lesson.title.replace(/[{}]/g, ''), about: lesson.about.replace(/[{}*_`]/g, '') }));
  const others = lessons.length - 1;
  const shown = choose(lessons);
  const rest = lessons.filter((lesson) => !shown.includes(lesson));
  const subject = `${lessons[0].title}${others ? `, and ${others} more` : ''}: new for ${grade.name}`;
  const title = lessons.length === 1 ? `A new ${grade.name} lesson` : `${lessons.length} new ${grade.name} lessons`;
  const opening = openings[grade.id];
  const gradeUrl = `${siteAddress}/${grade.id}/`;
  const colourOf = ({ subjectId = '' }: NewLesson) => subjectColours[subjectId] ?? gradeColours[grade.id];
  const body = bySubject(shown).map(({ name, lessons: own }) => {
    const rows = own.map((lesson) => `<tr><td lang="${lesson.language}" style="padding:12px 0;border-top:1px solid ${colours.rule}">
<a href="${lesson.url}" style="${font('Figtree')};font-size:18px;line-height:24px;font-weight:700;color:${colours.leaf};text-decoration:underline">${escape(lesson.title)}</a>
<p style="margin:4px 0 0;${font('Inter')};font-size:15px;line-height:23px;color:${colours.ink2}">${escape(lesson.about)}</p></td></tr>`).join('');
    return `<tr><td style="padding:24px 24px 4px"><h2 style="margin:0 0 12px;${font('Figtree')};font-size:15px;line-height:20px;font-weight:700"><span style="display:inline-block;padding:5px 12px;border-radius:8px;background:${colourOf(own[0])};color:#ffffff">${escape(name)}</span></h2>${table('', rows)}</td></tr>`;
  }).join('') + (rest.length ? `<tr><td style="padding:24px"><h2 style="margin:0;${font('Figtree')};font-size:20px;line-height:26px;font-weight:700;color:${colours.ink}">Also new this week</h2>${bySubject(rest).map(({ name, lessons: own }) =>
    `<p style="margin:16px 0 0;${font('Figtree')};font-size:15px;line-height:20px;font-weight:700;color:${colourOf(own[0])}">${escape(name)}</p>${own.map((lesson) => `<p lang="${lesson.language}" style="margin:0;${font('Inter')};font-size:16px;line-height:22px"><a href="${lesson.url}" style="display:block;padding:7px 0;color:${colours.leaf};text-decoration:underline">${escape(lesson.title)}</a></p>`).join('')}`).join('')}</td></tr>` : '');
  const why = `You get this email because you asked for new ${grade.name} lessons at ${new URL(siteAddress).host}.`;
  const draft = 'Our AI helper drafts many of the lessons. Each lesson page says who wrote it and if a teacher has reviewed it.';
  return {
    subject,
    html: page({
      language: 'en', preview: escape(opening), title, lede: opening, action: { href: gradeUrl, words: `Open ${grade.name}` }, body,
      foot: ['Every lesson is free, and needs no account.', draft, `${why} ${link(pauseLink, 'Pause these emails for a while')}, or ${link(manageLink, 'change your grades or unsubscribe')}.`, `${runBy}<br>${escape(postalAddress)}`],
    }),
    text: [title, opening, ...bySubject(shown).map(({ name, lessons: own }) => [name.toUpperCase(), ...own.map((lesson) => `${lesson.title}\n${lesson.about}\n${lesson.url}`)].join('\n\n')),
      ...(rest.length ? ['ALSO NEW THIS WEEK', ...rest.map(({ title, url }) => `${title}\n${url}`)] : []), `All ${grade.name} lessons: ${gradeUrl}`, draft, `${why}\nPause these emails for a while: ${pauseLink}\nChange your grades or unsubscribe: ${manageLink}`, `${runBy}\n${postalAddress}`].join('\n\n'),
  };
}

const confirmWords = {
  en: {
    subject: 'Confirm: new lessons from Mulat', title: 'One tap to go', lede: (grades: string) => `You asked for new lessons for ${grades}. Tap the button, then confirm on the page that opens.`, button: 'Confirm my email',
    foot: [`The link works for ${confirmHours} hours.`, "If you didn't ask for this, you can ignore it, and nothing changes."],
  },
  fil: {
    subject: 'Kumpirmahin: mga bagong aralin mula sa Mulat', title: 'Isang pindot na lang', lede: (grades: string) => `Humiling ka ng mga bagong aralin para sa ${grades}. Pindutin ang button, saka kumpirmahin sa pahinang magbubukas.`, button: 'Kumpirmahin ang email ko',
    foot: [`Gumagana ang link sa loob ng ${confirmHours} oras.`, 'Kung hindi ikaw ang humiling nito, puwede mo itong balewalain, at walang magbabago.'],
  },
  ceb: {
    subject: 'Kumpirmaha: mga bag-ong leksyon gikan sa Mulat', title: 'Usa na lang ka pislit', lede: (grades: string) => `Nangayo ka og mga bag-ong leksyon para sa ${grades}. Pislita ang button, unya kumpirmaha sa panid nga moabli.`, button: 'Kumpirmaha ang akong email',
    foot: [`Mogana ang link sulod sa ${confirmHours} ka oras.`, 'Kon dili ikaw ang nangayo niini, mahimo nimong pasagdan, ug walay mausab.'],
  },
} satisfies Record<SiteLanguage, unknown>;

/** Asks if the address is really theirs. `address` is the page with the button that signs them up. */
export function confirmEmail(language: SiteLanguage, gradeNames: string[], address: string): Email {
  const { subject, title, lede, button: words, foot } = confirmWords[language];
  const grades = new Intl.ListFormat(language === 'en' ? 'en-GB' : language, { type: 'conjunction' }).format(gradeNames);
  return {
    subject,
    html: page({ language, preview: lede(grades), title, lede: lede(grades), action: { href: address, words }, foot: [...foot, runBy] }),
    text: [title, lede(grades), address, ...foot, runBy].join('\n\n'),
  };
}

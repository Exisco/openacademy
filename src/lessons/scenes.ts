/**
 * Pictures for story pages. A scene is a place and who is in it, on one line:
 *
 *   night: child 25, dog 70 flip
 *
 * The first number is how far across the page something stands, from 0 to 100. A second number
 * lifts it off the ground. `big` and `small` change its size, and `flip` turns it to face left.
 * What comes later in the line is drawn in front.
 */
import type { Language } from '../curriculum/levels.ts';

const INK = '#0c1b33';
const YELLOW = '#ffd15c';
const SKIN = '#e2ad7e';
const BROWN = '#c08a57';
const LEAF = '#9ccc85';
const STEM = '#d5e6a8';
const NIGHT = '#97abd1';
const WATER = '#9fd0ec';

const width = 240;
const height = 150;
const ground = 134;

/** An arm, leg or tail: a colored line with an outline. */
const limb = (d: string, color = SKIN, thick = 5) =>
  `<path d="${d}" fill="none" stroke-width="${thick + 3}"/><path d="${d}" fill="none" stroke="${color}" stroke-width="${thick}"/>`;
const dots = (...points: [number, number][]) => points.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.6" fill="${INK}" stroke="none"/>`).join('');
const line = (d: string, thick = 1.6) => `<path d="${d}" fill="none" stroke-width="${thick}"/>`;

const childHead = (face: string) =>
  `<circle cx="0" cy="-49" r="14" fill="${SKIN}"/><path d="M-14-50C-16-66 16-66 14-50 9-57-3-59-14-50z" fill="${INK}"/>${face}`;
const smile = `${dots([-5, -47], [5, -47])}${line('M-5-42q5 5 10 0')}`;
const sad = `${dots([-5, -47], [5, -47])}${line('M-5-39q5-5 10 0')}`;
const awake = `${dots([-5, -47], [5, -47])}${line('M-3-40h6')}`;
const childBody = `${limb('M-5-15V-2')}${limb('M5-15V-2')}<path d="M-9-22H9l1 13H1l-1-6-1 6h-9z" fill="#6f8fc4"/><path d="M-9-36H9l2 17h-22z" fill="${YELLOW}"/>`;
const child = (arms: string, face = smile) => `${childBody}${arms}${childHead(face)}`;
const womanHead = `<circle cx="0" cy="-66" r="13" fill="${SKIN}"/><circle cx="-9" cy="-81" r="6" fill="${INK}"/><path d="M-13-65C-15-82 15-82 13-65 8-73-4-75-13-65z" fill="${INK}"/>${dots([-4, -64], [5, -64])}${line('M-4-59q4.500 4 9 0')}`;
const womanBody = `<path d="M-8-38H8L17 0h-34z" fill="${LEAF}"/><path d="M-9-53H9l2 17h-22z" fill="#fff"/>`;
const openBook = (x: number, y: number) => `<path d="M${x} ${y}q-7-5-14-2v12q7-3 14 2 7-5 14-2v-12q-7-3-14 2z" fill="#fff"/>${line(`M${x} ${y}v12`)}`;

const monkeyHead = (eyes: string, mouth = 'M-4-36q4 3 8 0') =>
  `<circle cx="-13" cy="-41" r="5.500" fill="${SKIN}"/><circle cx="13" cy="-41" r="5.500" fill="${SKIN}"/><circle cx="0" cy="-42" r="13" fill="${BROWN}"/><path d="M0-47c4-4 10-2 9 4 3 8-5 11-9 11s-12-3-9-11c-1-6 5-8 9-4z" fill="${SKIN}"/>${eyes}${line(mouth)}`;
const monkey = (eyes: string, mouth?: string) =>
  `${limb('M-9-8c-16 6-24-8-16-16 5-4 9 2 5 5', BROWN, 3)}${limb('M-5-10l-3 8', BROWN)}${limb('M5-10l3 8', BROWN)}<ellipse cx="0" cy="-18" rx="11" ry="13" fill="${BROWN}"/>${limb('M-8-24l-8 9', BROWN, 4)}${limb('M8-24l11 5', BROWN, 4)}${monkeyHead(eyes, mouth)}`;
const turtle = `<ellipse cx="-13" cy="-4" rx="5" ry="4.500" fill="${LEAF}"/><ellipse cx="12" cy="-4" rx="5" ry="4.500" fill="${LEAF}"/><path d="M-21-8l-7 3 8 2z" fill="${LEAF}"/><path d="M15-9c4-14 8-20 15-19 8 1 8 13 0 14-4 1-5 4-7 8z" fill="${LEAF}"/>${dots([31, -23])}${line('M30-17q3 0 4-2')}<path d="M-22-6C-22-33 21-33 21-6z" fill="${BROWN}"/>${line('M-8-25l4 9-5 10M9-24l-3 8 5 10M-4-16h10')}`;

const leaves = (wilted = false) => {
  const d = wilted
    ? 'M0 0C6-8 18-4 20 16 12 10 6 8 0 0zM0 0C-6-8-18-4-20 16-12 10-6 8 0 0zM0 0C2-6 10 2 8 20 2 14 0 8 0 0z'
    : 'M0 0C6-20 26-22 38-8 26-6 12-6 0 0zM0 0C-6-20-26-22-38-8-26-6-12-6 0 0zM0 0C-2-14 6-30 18-34 18-20 10-8 0 0zM0 0C2-14-6-30-18-34-18-20-10-8 0 0z';
  return `<path d="${d}" fill="${wilted ? '#d8c08c' : LEAF}"/>`;
};
const trunk = (long: number) => `<path d="M-5 0L-4 ${-long}H4L5 0z" fill="${STEM}"/>${line(`M-4 ${-long * 0.4}q4 3 8 0M-4 ${-long * 0.7}q4 3 8 0`)}`;
const roots = line('M-4 0q-6 2-9 8M0 0v9M4 0q6 2 9 8', 2);
const bunch = `<path d="M4 0c8 0 10 6 9 14 5-1 8-6 7-12 3 8-1 17-9 18-8 0-11-9-7-20z" fill="${YELLOW}"/>${line('M8 6q1 7-1 11')}`;
const move = (x: number, y: number, art: string, turn = 0) => `<g transform="translate(${x} ${y})${turn ? ` rotate(${turn})` : ''}">${art}</g>`;
const plantWith = (fruit: string) => `${trunk(76)}${fruit}${move(0, -76, leaves())}`;

const wings = (color: string) => `<path d="M0-8C-6-24-24-24-22-12-21-4-8-4 0-8zM0-8C6-24 24-24 22-12 21-4 8-4 0-8z" fill="${color}"/><path d="M0-8C-8-6-16 0-11 5-6 8-1 0 0-8zM0-8C8-6 16 0 11 5 6 8 1 0 0-8z" fill="${color}"/>${line('M0-14V2M0-14l-5-7M0-14l5-7', 2.4)}`;

/** Each one stands on 0, 0 and faces right. Names are for screen readers. */
const cast = {
  child: { en: 'a child', fil: 'isang bata', art: child(limb('M-9-33l-7 13', SKIN, 4) + limb('M9-33l7 13', SKIN, 4)) },
  'child-scared': { en: 'a scared child', fil: 'isang batang takot', art: child(limb('M-9-33l-9-13', SKIN, 4) + limb('M9-33l9-13', SKIN, 4), `<circle cx="-5" cy="-48" r="3" fill="#fff"/><circle cx="5" cy="-48" r="3" fill="#fff"/>${dots([-5, -48], [5, -48])}<ellipse cx="0" cy="-40" rx="2.500" ry="3" fill="${INK}"/>`) },
  'child-sad': { en: 'a sad child', fil: 'isang malungkot na bata', art: child(limb('M-9-33l-7 13', SKIN, 4) + limb('M9-33l7 13', SKIN, 4), sad) },
  'child-waving': { en: 'a happy child, waving', fil: 'isang masayang batang kumakaway', art: child(limb('M-9-33l-7 13', SKIN, 4) + limb('M9-33l12-14', SKIN, 4), `${dots([-5, -47], [5, -47])}<path d="M-6-43q6 9 12 0z" fill="#fff"/>`) },
  'child-reading': { en: 'a child with a book', fil: 'isang batang may aklat', art: `${child(limb('M-9-33l3 9', SKIN, 4) + limb('M9-33l-3 9', SKIN, 4))}${openBook(0, -30)}` },
  'child-in-bed': { en: 'a child lying awake', fil: 'isang batang gising sa higaan', art: `<path d="M-52-6h104v6h-104z" fill="${STEM}"/><path d="M-50-20q14-6 26 0v14h-26z" fill="#fff"/><g transform="translate(16 -20) rotate(-90)">${childHead(awake).replaceAll('-49', '-46')}</g><path d="M-14-26q30-8 62 6v14h-62z" fill="${YELLOW}"/>` },
  woman: { en: 'a woman', fil: 'isang babae', art: `${womanBody}${limb('M-9-50l-7 18', SKIN, 4)}${limb('M9-50l12 9', SKIN, 4)}${womanHead}` },
  'woman-reading': { en: 'a woman reading a book', fil: 'isang babaeng nagbabasa', art: `${womanBody}${limb('M-9-50l3 13', SKIN, 4)}${limb('M9-50l-3 13', SKIN, 4)}${womanHead}${openBook(0, -45)}` },
  dog: { en: 'a dog', fil: 'isang aso', art: `${limb('M-19-22c-10-3-13-11-9-17', BROWN, 4)}${limb('M-14-12V-2', BROWN)}${limb('M8-12V-2', BROWN)}<ellipse cx="-3" cy="-19" rx="18" ry="11" fill="${BROWN}"/><circle cx="16" cy="-34" r="12" fill="${BROWN}"/><path d="M8-44c-8 0-9 12-5 18 5-2 8-9 5-18zM22-44c8 1 9 12 5 17-5-2-8-9-5-17z" fill="#8a5c36"/><ellipse cx="18" cy="-29" rx="6.500" ry="5" fill="#fff"/>${dots([12, -37], [21, -37])}<ellipse cx="18" cy="-32" rx="2.500" ry="1.800" fill="${INK}"/>${line('M15-28q3 3 6 0')}` },
  'bear-shadow': { en: 'a big dark shadow with two ears', fil: 'isang malaking anino na may dalawang tainga', art: `<path d="M-30 0C-34-30-28-46-21-52-28-58-26-72-16-71-12-71-10-68-9-66-4-68 4-68 9-66 10-68 12-71 16-71 26-72 28-58 21-52 28-46 34-30 30 0z" fill="#33446b" stroke="none"/>` },
  turtle: { en: 'a turtle', fil: 'isang pagong', art: turtle },
  'turtle-swimming': { en: 'a turtle swimming', fil: 'isang pagong na lumalangoy', art: `${turtle}<path d="M-38-7q9-6 19 0t19 0 19 0 19 0V8h-76z" fill="${WATER}" stroke="none"/>${line('M-38-7q9-6 19 0t19 0 19 0 19 0', 2)}` },
  monkey: { en: 'a monkey', fil: 'isang matsing', art: monkey(dots([-4, -43], [4, -43])) },
  'monkey-angry': { en: 'an angry monkey', fil: 'isang galit na matsing', art: monkey(`${dots([-4, -42], [4, -42])}${line('M-8-48l6 3M8-48l-6 3')}`, 'M-4-34q4-4 8 0') },
  'monkey-asleep': { en: 'a sleeping monkey', fil: 'isang matsing na natutulog', art: monkey(line('M-7-43q3 3 5 0M2-43q3 3 5 0')) },
  'banana-plant': { en: 'a banana plant with fruit', fil: 'isang puno ng saging na may bunga', art: plantWith(move(2, -72, bunch) + move(-3, -70, `<g transform="scale(-1 1)">${bunch}</g>`)) },
  'banana-empty': { en: 'a banana plant with no fruit left', fil: 'isang puno ng saging na wala nang bunga', art: plantWith('') },
  'banana-floating': { en: 'a banana plant floating', fil: 'isang puno ng saging na lumulutang', art: move(-36, -4, `${trunk(66)}${roots}${move(0, -66, leaves())}`, 90) },
  'banana-top': { en: 'the top half of a banana plant, with leaves', fil: 'ang itaas ng puno ng saging, may mga dahon', art: `${trunk(34)}${move(0, -34, leaves())}` },
  'banana-bottom': { en: 'the bottom half of a banana plant, with roots', fil: 'ang ibaba ng puno ng saging, may ugat', art: move(0, -9, trunk(36) + roots) },
  'banana-wilted': { en: 'a wilted plant', fil: 'isang nalantang tanim', art: `${trunk(28)}${move(0, -28, leaves(true))}` },
  thorns: { en: 'thorny branches', fil: 'matitinik na sanga', art: `${limb('M-24-4Q0-12 24-4', BROWN, 3)}${limb('M-22-10Q2 2 22-11', BROWN, 3)}${line('M-16-7l-2-8M-6-9l1-8M5-8l4-8M15-8l3-8M-11-5l-5 5M10-4l4 5', 2)}` },
  box: { en: 'a box', fil: 'isang kahon', art: `<path d="M-19-28h38V0h-38z" fill="${BROWN}"/><path d="M-19-28l-8-8M19-28l8-8" fill="none"/>${line('M-19-14h38')}` },
  bush: { en: 'a bush', fil: 'isang halaman', art: `<path d="M-32 0C-42-12-30-26-20-22-18-36 2-38 7-28 18-38 32-28 28-18 40-14 38-2 32 0z" fill="${LEAF}"/>${line('M-18-10q4-5 8 0M4-14q4-5 8 0')}` },
  house: { en: 'a house', fil: 'isang bahay', art: `<path d="M-30-40h60V0h-60z" fill="#fff"/><path d="M-40-38L0-72l40 34z" fill="${BROWN}"/><path d="M6 0v-26h15V0z" fill="${YELLOW}"/><path d="M-20-28h14v13h-14z" fill="${YELLOW}"/>${line('M-13-28v13')}` },
  heart: { en: 'a heart', fil: 'isang puso', art: `<path d="M0 0C-16-10-12-22-5-21-2-21 0-18 0-16 0-18 2-21 5-21 12-22 16-10 0 0z" fill="#f08a80"/>` },
  lamp: { en: 'an oil lamp', fil: 'isang lamparang de-langis', art: `<circle cx="0" cy="-60" r="25" fill="#fff3c4" stroke="none"/><path d="M-22-27h44v5h-44z" fill="${BROWN}"/><path d="M-17-22V0M17-22V0" fill="none" stroke-width="3"/><path d="M-12-45h24l-4 18H-8z" fill="${WATER}"/><path d="M0-74c7 9 9 14 9 19 0 13-18 13-18 0 0-5 4-10 9-19z" fill="${YELLOW}"/>${line('M0-56v11', 2.4)}` },
  moth: { en: 'a young moth', fil: 'isang batang gamugamo', art: wings('#fff') },
  'old-moth': { en: 'an old moth', fil: 'isang matandang gamugamo', art: wings('#c9b79a') },
} as const;

const window = `<path d="M96 20h48v44H96z" fill="#5a6f9e"/><circle cx="131" cy="34" r="7" fill="${YELLOW}" stroke="none"/>${line('M120 20v44M96 42h48')}`;
const sky = (color: string, more: string) => `<path d="M0 0h${width}v${height}H0z" fill="${color}" stroke="none"/>${more}`;
const land = (color: string) => `<path d="M0 126q60-8 120-2t120 0v26H0z" fill="${color}" stroke="none"/>${line('M0 126q60-8 120-2t120 0')}`;
const cloud = (x: number, y: number) => `<path d="M${x} ${y}c-10 0-10-12 0-12 2-10 18-10 20 0 11-1 11 12 1 12z" fill="#fff" stroke-width="1.6"/>`;

const places = {
  day: { en: 'By day', fil: 'Araw', art: sky('#e8f5fc', `<circle cx="212" cy="24" r="12" fill="${YELLOW}"/>${cloud(34, 32)}${land('#cfe6b8')}`) },
  night: { en: 'At night', fil: 'Gabi', art: sky(NIGHT, `<path d="M206 12a14 14 0 1 0 14 19 12 12 0 0 1-14-19z" fill="${YELLOW}"/><path d="M30 20v6M27 23h6M92 12v6M89 15h6M150 26v6M147 29h6" stroke="#fff" fill="none"/>${land('#a9bf9d')}`) },
  river: { en: 'By a river', fil: 'Sa tabi ng ilog', art: sky('#e8f5fc', `<circle cx="212" cy="24" r="12" fill="${YELLOW}"/>${cloud(40, 30)}<path d="M0 92q60-8 120-2t120 0v60H0z" fill="#cfe6b8" stroke="none"/><path d="M84 150C70 128 92 112 240 104v46z" fill="${WATER}"/>${line('M130 130q8-5 16 0t16 0M178 118q8-5 16 0t16 0M176 142q8-5 16 0t16 0')}`) },
  room: { en: 'In a room at night', fil: 'Sa loob ng silid, gabi na', art: sky('#f0dfc0', `${window}<path d="M0 118h${width}v32H0z" fill="#d6b184" stroke="none"/>${line(`M0 118h${width}`)}`) },
  dark: { en: 'In the dark', fil: 'Sa dilim', art: sky(NIGHT, '') },
} as const;

/** Draws a scene and says it in words, or explains what is wrong with the line. */
export function drawScene(source: string, language: Language, fail: (message: string) => Error): { art: string; label: string } {
  const [, place = '', who = ''] = /^([a-z]+)(?::\s*(.+))?$/.exec(source.trim()) ?? [];
  if (!Object.hasOwn(places, place)) throw fail(`Start a scene with a place: ${Object.keys(places).join(', ')}. For example, night: child 25, dog 70.`);
  const setting = places[place as keyof typeof places];
  const seen: string[] = [];
  const actors = who.split(',').filter((s) => s.trim()).map((part) => {
    const [name, ...how] = part.trim().split(/\s+/);
    if (!Object.hasOwn(cast, name)) throw fail(`Unknown "${name}" in a scene. Use one of: ${Object.keys(cast).join(', ')}.`);
    const numbers = how.filter((h) => /^\d+$/.test(h)).map(Number);
    const words = how.filter((h) => !/^\d+$/.test(h));
    if (!numbers.length || numbers.length > 2 || numbers.some((n) => n > 100) || words.some((w) => !['big', 'small', 'flip'].includes(w)))
      throw fail(`Write where "${name}" stands from 0 to 100, for example ${name} 25, or ${name} 25 40 big flip.`);
    const [across, up = 0] = numbers;
    const size = words.includes('big') ? 1.45 : words.includes('small') ? 0.7 : 1;
    const actor = cast[name as keyof typeof cast];
    if (!seen.includes(actor[language])) seen.push(actor[language]);
    return `<g transform="translate(${Math.round(across * width) / 100} ${ground - Math.round(up * height) / 100}) scale(${words.includes('flip') ? -size : size} ${size})">${actor.art}</g>`;
  });
  const body = `<g stroke="${INK}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">${setting.art}${actors.join('')}</g>`;
  const label = [setting[language], seen.join(', ')].filter(Boolean).join(': ');
  return { art: `<div class="picture"><svg viewBox="0 0 ${width} ${height}" role="img" aria-label="${label}">${body}</svg></div>`, label };
}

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

const RED = '#e0574c';
const BLUE = '#6f8fc4';
const LEAFY = '#6fb35c';
const DARK_BROWN = '#8a5c36';
const MUD = '#6b431d';
const CAT = '#e8a14d';
const METAL = '#c9d6dc';

/** A child who moves: the legs, the arms and the face. */
const childMoving = (legs: string, arms: string, face = openSmile) =>
  `${legs}<path d="M-9-22H9l1 9H-10z" fill="${BLUE}"/><path d="M-9-36H9l2 17h-22z" fill="${YELLOW}"/>${arms}${childHead(face)}`;
const armsDown = limb('M-9-33l-7 13', SKIN, 4) + limb('M9-33l7 13', SKIN, 4);
const openSmile = `${dots([-5, -47], [5, -47])}<path d="M-6-43q6 9 12 0z" fill="#fff"/>`;
const angry = `${dots([-5, -46], [5, -46])}${line('M-9-53l7 3M9-53l-7 3M-5-38q5-5 10 0', 2)}`;
const scared = `<circle cx="-5" cy="-48" r="3" fill="#fff"/><circle cx="5" cy="-48" r="3" fill="#fff"/>${dots([-5, -48], [5, -48])}<ellipse cx="0" cy="-40" rx="2.500" ry="3" fill="${INK}"/>`;
const calm = line('M-8-47q3 3 6 0M2-47q3 3 6 0M-4-41q4 3 8 0');
/** Only the head, larger than a whole child. */
const face = (look: string) => `<g transform="translate(0 68) scale(2.2)">${childHead(look)}</g>`;
/** A grown-up in work clothes. The hat is drawn last. */
const grownUp = (trousers: string, shirt: string, hat: string, arms = limb('M-11-53l-7 17', SKIN, 4) + limb('M11-53l12 9', SKIN, 4), look = `${dots([-4, -68], [5, -68])}${line('M-4-62q4.500 4 9 0')}`) =>
  `${limb('M-6-36V-3', trousers, 8)}${limb('M6-36V-3', trousers, 8)}<path d="M-11-56H11l2 24h-26z" fill="${shirt}"/>${arms}<circle cx="0" cy="-69" r="13" fill="${SKIN}"/>${look}${hat}`;
const wheel = (x: number, r = 8) => `<circle cx="${x}" cy="${-r}" r="${r}" fill="#47505f"/><circle cx="${x}" cy="${-r}" r="${r * 0.4}" fill="#fff"/>`;
const pot = `<path d="M-14-20h28l-4 20h-20z" fill="#d6804a"/><path d="M-17-26h34v7h-34z" fill="#d6804a"/>`;
const soil = `<path d="M-15-26q15-9 30 0z" fill="${MUD}"/>`;
const stem = (high: number) => `<path d="M0-28V${-high}" fill="none" stroke="#3c7a35" stroke-width="4"/>`;
const twoLeaves = (y: number, size = 1) => `<g transform="translate(0 ${-y}) scale(${size})"><path d="M0 0c3-9 11-11 17-9-1 8-9 12-17 9zM0 0c-3-9-11-11-17-9 1 8 9 12 17 9z" fill="${LEAFY}"/></g>`;
const bowl = (inside: string) => `<ellipse cx="0" cy="-15" rx="19" ry="5" fill="${inside}"/><path d="M-19-15C-18-4-12 0-9 0H9c3 0 9-4 10-15-6 7-32 7-38 0z" fill="${RED}"/>`;
const drop = (x: number, y: number) => `<path d="M${x} ${y}c4 6 4 9 0 9s-4-3 0-9z" fill="${WATER}" stroke-width="1.4"/>`;
const dog = `${limb('M-19-22c-10-3-13-11-9-17', BROWN, 4)}${limb('M-14-12V-2', BROWN)}${limb('M8-12V-2', BROWN)}<ellipse cx="-3" cy="-19" rx="18" ry="11" fill="${BROWN}"/><circle cx="16" cy="-34" r="12" fill="${BROWN}"/><path d="M8-44c-8 0-9 12-5 18 5-2 8-9 5-18zM22-44c8 1 9 12 5 17-5-2-8-9-5-17z" fill="${DARK_BROWN}"/><ellipse cx="18" cy="-29" rx="6.500" ry="5" fill="#fff"/>${dots([12, -37], [21, -37])}<ellipse cx="18" cy="-32" rx="2.500" ry="1.800" fill="${INK}"/>${line('M15-28q3 3 6 0')}`;
const hut = `<path d="M-24-14h5V0h-5zM19-14h5V0h-5z" fill="${DARK_BROWN}"/><path d="M-26-44h52v30h-52z" fill="#e9cfa4"/><path d="M-36-40L0-72l36 32z" fill="${BROWN}"/><path d="M-8-14v-20H8v20z" fill="${DARK_BROWN}"/>${line('M-18-56l-6 12M0-68v24M18-56l6 12')}`;

const GRAY = '#b9bcc4';
/** One frond of a makahiya, along the x axis: leaflets in pairs, open or folded up against the stalk. */
const frond = (open: boolean) =>
  `${line('M0 0h34', 2)}${[6, 12, 18, 24, 30].map((x) => (open
    ? `<ellipse cx="${x}" cy="-6" rx="2.600" ry="6" fill="${LEAFY}" stroke-width="1.2"/><ellipse cx="${x}" cy="6" rx="2.600" ry="6" fill="${LEAFY}" stroke-width="1.2"/>`
    : `<path d="M${x - 4} 0l9-3.500v7z" fill="${LEAFY}" stroke-width="1.2"/>`)).join('')}`;
const makahiya = (open: boolean) => {
  const turns: [number, number][] = open ? [[-165, -10], [-125, -18], [-55, -18], [-15, -10]] : [[165, -14], [-160, -22], [-20, -22], [15, -14]];
  const puff = (x: number, y: number) => `${line(`M0-12Q${x * 0.4} ${y * 0.7} ${x} ${y}`, 2)}<circle cx="${x}" cy="${y}" r="7" fill="#f3a6c8"/>${line(`M${x - 10} ${y}h4M${x + 6} ${y}h4M${x} ${y - 10}v4M${x - 7} ${y - 7}l3 3M${x + 7} ${y - 7}l-3 3`, 1.4)}`;
  return `${limb('M0 0V-14', '#8a5c36', 2)}${puff(-14, -50)}${puff(20, -44)}${turns.map(([turn, y]) => `<g transform="translate(0 ${y}) rotate(${turn})">${frond(open)}</g>`).join('')}`;
};
const shortHair = (color: string) => `<path d="M-13-69C-16-88 16-88 13-69 9-77-6-79-13-69z" fill="${color}"/>`;
const friar = (look: string) =>
  `<path d="M-12-56H12L20 0h-40z" fill="${DARK_BROWN}"/>${limb('M-11-52l-6 18', DARK_BROWN, 6)}${limb('M11-52l9 14', DARK_BROWN, 6)}${line('M-14-30h28M4-30v20', 2.4)}<path d="M-13-58q13 9 26 0l-3 9h-20z" fill="${BROWN}"/><circle cx="0" cy="-69" r="13" fill="${SKIN}"/><path d="M-13-68c-2-4-1-8 2-10l2 6zM13-68c2-4 1-8-2-10l-2 6z" fill="${GRAY}"/>${dots([-4, -68], [5, -68])}${look}`;
/** A woman and a child who hold hands. The first line is the child's free arm. */
const handInHand = (arm: string) =>
  `${move(-17, 0, `${womanBody}${limb('M-9-50l-7 18', SKIN, 4)}${womanHead}`)}${move(17, 0, child(limb(arm, SKIN, 4), smile))}${limb('M-8-50L0-33 8-33', SKIN, 4)}`;

/** A ripe guava around 0, 0, with the little crown at its end. */
const guava = `<circle cx="0" cy="0" r="6.500" fill="#dbe06a"/>${line('M-2 6l2-2 2 2', 1.4)}`;

/** The hook ends just above a low guava when the tree stands 34 further across than the child. */
const childWithPole = `${child(limb('M-9-33l-7 13', SKIN, 4) + limb('M9-33l15-4', SKIN, 4), openSmile)}${limb('M12-14L38-58', '#e9cfa4', 2.5)}${line('M38-58q0-8 8-6', 2.4)}`;
const henBody = `<path d="M-14-16c-14 0-17-14-13-24 4 4 9 6 14 6z" fill="#b8402f"/><path d="M-20-22C-20-4 18-4 20-24L20-42H7C6-30-4-30-20-28z" fill="${RED}"/><path d="M8-48c-1-6 4-8 6-3 2-5 7-3 5 3z" fill="#b8402f"/><circle cx="13" cy="-41" r="8.500" fill="${RED}"/><path d="M21-44l9 3-9 4z" fill="${YELLOW}"/>${dots([14, -43])}${line('M-10-21q9 9 17-1')}`;
const heavyCloud = (color: string) => `<path d="M-26 0c-16 0-16-19-1-19 2-17 28-17 31-4 15-6 27 2 25 13 6 9-2 10-10 10z" fill="${color}"/>`;
const ginger = (color: string) => `<path d="M-20-8c-6-8 2-15 8-10-1-10 11-12 12-2 5-8 16-5 13 4 9-2 11 9 3 12-5 6-30 7-36-4z" fill="${color}"/>${line('M-9-16q3 2 6 0M3-16q3 2 6 0M-10-7q4 2 8 0M4-7q4 2 8 0', 1.2)}`;

/** Each one stands on 0, 0 and faces right. Names are for screen readers. */
const cast = {
  child: { en: 'a child', fil: 'isang bata', art: child(limb('M-9-33l-7 13', SKIN, 4) + limb('M9-33l7 13', SKIN, 4)) },
  'child-scared': { en: 'a scared child', fil: 'isang batang takot', art: child(limb('M-9-33l-9-13', SKIN, 4) + limb('M9-33l9-13', SKIN, 4), scared) },
  'child-sad': { en: 'a sad child', fil: 'isang malungkot na bata', art: child(limb('M-9-33l-7 13', SKIN, 4) + limb('M9-33l7 13', SKIN, 4), sad) },
  'child-waving': { en: 'a happy child, waving', fil: 'isang masayang batang kumakaway', art: child(limb('M-9-33l-7 13', SKIN, 4) + limb('M9-33l12-14', SKIN, 4), openSmile) },
  'child-reading': { en: 'a child with a book', fil: 'isang batang may aklat', art: `${child(limb('M-9-33l3 9', SKIN, 4) + limb('M9-33l-3 9', SKIN, 4))}${openBook(0, -30)}` },
  'child-in-bed': { en: 'a child lying awake', fil: 'isang batang gising sa higaan', art: `<path d="M-52-6h104v6h-104z" fill="${STEM}"/><path d="M-50-20q14-6 26 0v14h-26z" fill="#fff"/><g transform="translate(16 -20) rotate(-90)">${childHead(awake).replaceAll('-49', '-46')}</g><path d="M-14-26q30-8 62 6v14h-62z" fill="${YELLOW}"/>` },
  woman: { en: 'a woman', fil: 'isang babae', art: `${womanBody}${limb('M-9-50l-7 18', SKIN, 4)}${limb('M9-50l12 9', SKIN, 4)}${womanHead}` },
  'woman-reading': { en: 'a woman reading a book', fil: 'isang babaeng nagbabasa', art: `${womanBody}${limb('M-9-50l3 13', SKIN, 4)}${limb('M9-50l-3 13', SKIN, 4)}${womanHead}${openBook(0, -45)}` },
  dog: { en: 'a dog', fil: 'isang aso', art: dog },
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
  bone: { en: 'a toy bone', fil: 'isang laruang buto', art: `<path d="M-14-15c-9-8-14 3-7 6-7 4-1 13 7 6h28c8 7 14-2 7-6 7-3 2-14-7-6z" fill="#fff"/>` },
  tower: { en: 'a church bell tower', fil: 'isang tore ng kampana ng simbahan', art: `<path d="M-24-64h48V0h-48z" fill="#e9cfa4"/><path d="M-29-64L0-81l29 17z" fill="${BROWN}"/>${line('M0-81v-9M-4-87h8', 2.4)}<path d="M-14-29v-15c0-18 28-18 28 0v15z" fill="#47505f"/><circle cx="0" cy="-38" r="3" fill="${METAL}"/><path d="M-9-41c4-3 3-14 9-14s5 11 9 14z" fill="${YELLOW}"/><path d="M-9 0v-12c0-9 18-9 18 0V0z" fill="${DARK_BROWN}"/>${line('M-24-24h48')}` },
  // For Kindergarten. Someone can be in a box or on a chair, so those come in a back and a front.
  'box-back': { en: 'an open box', fil: 'isang bukas na kahon', art: `<path d="M-38-42h76v20h-76z" fill="${DARK_BROWN}"/>` },
  'box-front': { en: 'an open box', fil: 'isang bukas na kahon', art: `<path d="M-38-42l-13-9M38-42l13-9" fill="none" stroke-width="3"/><path d="M-38-36h76V0h-76z" fill="${BROWN}"/>${line('M-38-16h76')}` },
  'box-closed': { en: 'a closed box', fil: 'isang nakasarang kahon', art: `<path d="M-38-42h76V0h-76z" fill="${BROWN}"/>${line('M-38-28h76')}<path d="M-7-42H7v24H-7z" fill="#e9cfa4"/>` },
  table: { en: 'a table', fil: 'isang mesa', art: `<path d="M-52-58h8V0h-8zM44-58h8V0h-8z" fill="${BROWN}"/><path d="M-62-63H62v8H-62z" fill="#d6955a"/>` },
  'chair-back': { en: 'a chair', fil: 'isang upuan', art: `<path d="M-36-92h8v44h-8z" fill="${BROWN}"/>` },
  chair: { en: 'a chair', fil: 'isang upuan', art: `<path d="M-36-44h8V0h-8zM30-44h8V0h-8z" fill="${BROWN}"/><path d="M-38-48h78v8h-78z" fill="#d6955a"/>` },
  'dog-lying': { en: 'a dog lying down', fil: 'isang asong nakahiga', art: `${limb('M-20-8c-9-1-10-8-7-12', BROWN, 4)}<ellipse cx="-5" cy="-9" rx="18" ry="9" fill="${BROWN}"/>${limb('M6-3h12', BROWN)}<circle cx="13" cy="-20" r="12" fill="${BROWN}"/><path d="M5-30c-8 0-9 12-5 18 5-2 8-9 5-18zM19-30c8 1 9 12 5 17-5-2-8-9-5-17z" fill="${DARK_BROWN}"/><ellipse cx="15" cy="-15" rx="6.500" ry="5" fill="#fff"/>${dots([9, -23], [18, -23])}<ellipse cx="15" cy="-18" rx="2.500" ry="1.800" fill="${INK}"/>${line('M12-14q3 3 6 0')}` },
  'dog-muddy': { en: 'a muddy dog', fil: 'isang maputik na aso', art: `${dog}<path d="M-19-20c0-6 8-8 11-4 5-3 9 2 6 6 2 5-6 7-8 4-5 2-10-2-9-6zM-19-7h9v8h-9zM3-7h9v8H3zM7-41c2-4 7-4 8-1 1 4-3 5-5 4-2 1-4-1-3-3z" fill="${MUD}" stroke="none"/>` },
  'dog-bath': { en: 'a dog in a bath with bubbles', fil: 'isang asong pinaliliguan, may bula', art: `<g transform="translate(-4 -14)">${dog}</g><path d="M-42-26h84l-7 26h-70z" fill="${WATER}"/>${line('M-46-26h92', 4)}<g fill="#fff" stroke-width="1.4"><circle cx="-26" cy="-30" r="7"/><circle cx="-14" cy="-33" r="8"/><circle cx="0" cy="-30" r="7"/><circle cx="26" cy="-30" r="7"/><circle cx="8" cy="-66" r="6"/><circle cx="36" cy="-56" r="4"/><circle cx="-24" cy="-54" r="5"/></g>` },
  cat: { en: 'a cat', fil: 'isang pusa', art: `${limb('M-13-6c-14 2-18-10-11-20', CAT, 4)}<path d="M-15 0C-19-20-9-30 2-28 13-28 16-14 14 0z" fill="${CAT}"/>${line('M4 0v-9')}<path d="M-9-46l1-15 8 6h8l8-6 1 15z" fill="${CAT}"/><ellipse cx="4" cy="-42" rx="14" ry="12" fill="${CAT}"/>${dots([-1, -44], [9, -44])}<path d="M2-40h4l-2 3z" fill="${INK}"/>${line('M4-37q-3 4-6 1M4-37q3 4 6 1M-5-39l-10-2M-5-36l-9 2M13-39l10-2M13-36l9 2', 1.4)}` },
  rooster: { en: 'a rooster', fil: 'isang tandang', art: `${line('M-4-10V0M6-10V0M-9 0h9M2 0h9', 2.4)}<path d="M-13-20c-18 0-22-20-14-32 0 9 5 11 8 12-3-9 1-15 6-17 0 9 5 15 9 19z" fill="#2f7f6a"/><path d="M-19-22C-16-6 16-4 18-22L20-50H5C5-34-4-32-19-22z" fill="#d9763a"/><path d="M5-57c-2-7 3-9 5-5 1-6 6-5 6-1 3-3 6 0 4 4l-3 6z" fill="${RED}"/><circle cx="12" cy="-50" r="9" fill="#d9763a"/><path d="M20-54l10 4-10 4z" fill="${YELLOW}"/><path d="M18-44c4 1 4 8 1 9-4 0-4-6-1-9z" fill="${RED}"/>${dots([13, -52])}${line('M-9-22q9 9 17-1')}` },
  chick: { en: 'a chick', fil: 'isang sisiw', art: `${line('M-4-6V0M4-6V0M-7 0h5M2 0h5', 2)}<path d="M-11-14c-7 0-9-7-7-11 3 3 6 4 10 4z" fill="${YELLOW}"/><ellipse cx="0" cy="-15" rx="14" ry="11" fill="${YELLOW}"/><circle cx="7" cy="-28" r="10" fill="${YELLOW}"/><path d="M16-31l8 3-8 4z" fill="#f08a3c"/>${dots([10, -30])}${line('M-7-17q5 7 10 0')}` },
  mango: { en: 'a mango', fil: 'isang mangga', art: `<path d="M6-34c9 4 13 13 7 21-5 9-17 13-25 8-9-6-7-16-2-21 6-6 11-12 20-8z" fill="${YELLOW}"/><path d="M6-34c0-4 2-6 5-7M8-37c4-4 10-4 13 0-4 3-9 4-13 0z" fill="${LEAFY}"/>` },
  drum: { en: 'a drum', fil: 'isang tambol', art: `<path d="M-24-34h48v28q-24 12-48 0z" fill="${RED}"/><ellipse cx="0" cy="-34" rx="24" ry="8" fill="#fff"/>${line('M-24-28l12 20 12-16 12 16 12-20')}${limb('M-30-60L-6-38', DARK_BROWN, 3)}${limb('M32-60L8-38', DARK_BROWN, 3)}` },
  ball: { en: 'a ball', fil: 'isang bola', art: `<circle cx="0" cy="-12" r="12" fill="#f08a80"/>${line('M-12-12h24M0-24V0')}` },
  kite: { en: 'a kite', fil: 'isang saranggola', art: `${line('M0 0q-7 8 0 16t0 16')}<path d="M0-46L20-22 0 0-20-22z" fill="${RED}"/><path d="M0-46L20-22H0z" fill="${YELLOW}"/><path d="M0 0l-20-22H0z" fill="${WATER}"/>` },
  balloon: { en: 'a balloon', fil: 'isang lobo', art: `${line('M0 0q-6 9 0 18t0 18')}<path d="M0 0C-14-6-18-18-17-26-16-46 16-46 17-26 18-18 14-6 0 0z" fill="${RED}"/><path d="M-3 0h6l-3-4z" fill="${RED}"/>${line('M-9-32q3-6 8-6')}` },
  'blocks-down': { en: 'fallen blocks', fil: 'mga natumbang bloke', art: `<path d="M-34-17h17V0h-17z" fill="${RED}"/><path d="M14-15l15-8 8 15-15 8z" fill="${WATER}"/><path d="M-9-15L7-20l5 16-16 5z" fill="${LEAF}"/><path d="M-20-30l13 11-11 12-13-11z" fill="${YELLOW}"/>` },
  blocks: { en: 'a tower of blocks', fil: 'isang toreng bloke', art: `<path d="M-9-18H9V0H-9z" fill="${RED}"/><path d="M-9-36H9v18H-9z" fill="${YELLOW}"/><path d="M-9-54H9v18H-9z" fill="${WATER}"/><path d="M-9-72H9v18H-9z" fill="${LEAF}"/>` },
  lightning: { en: 'lightning', fil: 'kidlat', art: `<path d="M-30-24c-14 0-14-17 0-17 3-15 27-15 30-3 14-6 30 0 28 11 8 9-2 9-10 9z" fill="#5a6f9e"/><path d="M2-24l-13 20H-2l-7 20L15-12H5l8-12z" fill="${YELLOW}"/>` },
  'child-jumping': { en: 'a child jumping', fil: 'isang batang tumatalon', art: `<g transform="translate(0 -20)">${childMoving(limb('M-5-15l-9 8 4 6') + limb('M5-15l9 8-4 6'), limb('M-9-33l-13-13', SKIN, 4) + limb('M9-33l13-13', SKIN, 4))}</g>${line('M-14 0h28M-8 4h16')}` },
  'child-clapping': { en: 'a child clapping', fil: 'isang batang pumapalakpak', art: `${childMoving(limb('M-5-15V-2') + limb('M5-15V-2'), limb('M-9-33l-4 9L1-28', SKIN, 4) + limb('M9-33l4 9L1-28', SKIN, 4))}${line('M-20-36l-7-4M-21-28h-8M20-36l7-4M21-28h8', 2)}` },
  'child-reaching': { en: 'a child reaching up high', fil: 'isang batang umaabot sa itaas', art: childMoving(limb('M-5-15V-2') + limb('M5-15V-2'), limb('M-9-34l-10-15 1-18', SKIN, 4) + limb('M9-34l10-15-1-18', SKIN, 4)) },
  'child-one-foot': { en: 'a child standing on one foot', fil: 'isang batang nakatayo sa isang paa', art: childMoving(limb('M4-15V-2') + limb('M-5-15l-9 5 8 6'), limb('M-9-33l-17-3', SKIN, 4) + limb('M9-33l17-3', SKIN, 4)) },
  'child-looking': { en: 'a child looking far away', fil: 'isang batang tumatanaw sa malayo', art: childMoving(limb('M-5-15V-2') + limb('M5-15V-2'), limb('M-9-33l-7 13', SKIN, 4) + limb('M9-33l12-8-8-9', SKIN, 4), smile) },
  'child-listening': { en: 'a child with a hand to one ear', fil: 'isang batang nakikinig, nasa tainga ang kamay', art: childMoving(limb('M-5-15V-2') + limb('M5-15V-2'), limb('M-9-33l-7 13', SKIN, 4) + limb('M9-33l13-3-5-11', SKIN, 4), calm) },
  'child-angry': { en: 'an angry child', fil: 'isang galit na bata', art: child(limb('M-9-33l-10 6 8 5', SKIN, 4) + limb('M9-33l10 6-8 5', SKIN, 4), angry) },
  'child-calm': { en: 'a child breathing slowly, with hands on the tummy', fil: 'isang batang dahan-dahang humihinga, nasa tiyan ang mga kamay', art: child(limb('M-9-33l-6 9 11 1', SKIN, 4) + limb('M9-33l6 9-11 1', SKIN, 4), calm) },
  'child-umbrella': { en: 'a child under an umbrella', fil: 'isang batang nakapayong', art: `${child(limb('M-9-33l-7 13', SKIN, 4) + limb('M9-33l7 2', SKIN, 4))}${line('M16-30V-86', 2.4)}<path d="M-24-68C-20-98 40-98 48-68 40-74 30-74 24-68 18-74 6-74 0-68-6-74-16-74-24-68z" fill="${RED}"/>` },
  'child-hat': { en: 'a child wearing a sun hat', fil: 'isang batang may sombrero', art: `${child(armsDown, openSmile)}<path d="M-11-57C-11-72 11-72 11-57z" fill="${STEM}"/><path d="M-23-55q23-8 46 0-23 5-46 0z" fill="${STEM}"/>` },
  'child-watering': { en: 'a child with a watering can', fil: 'isang batang may pandilig', art: `${child(limb('M-9-33l-7 13', SKIN, 4) + limb('M9-33l12 7', SKIN, 4))}<path d="M20-33h16v15H20z" fill="${WATER}"/><path d="M36-22l14-10 3 4-17 13z" fill="${WATER}"/>${line('M20-30c-7 0-7 9 0 9')}${drop(56, -26)}${drop(51, -20)}${drop(60, -17)}` },
  'child-petting': { en: 'a child stroking softly', fil: 'isang batang humahaplos nang marahan', art: child(limb('M-9-33l-7 13', SKIN, 4) + limb('M9-33l22 1', SKIN, 4)) },
  'child-feeding': { en: 'a child holding out a bowl of food', fil: 'isang batang may hawak na mangkok ng pagkain', art: `${child(limb('M-9-33l4 7', SKIN, 4) + limb('M9-33l8 7', SKIN, 4))}<g transform="translate(17 -20) scale(.65)">${bowl(MUD)}</g>` },
  'face-happy': { en: 'a happy face', fil: 'isang masayang mukha', art: face(openSmile) },
  'face-sad': { en: 'a sad face', fil: 'isang malungkot na mukha', art: face(`${sad}${drop(8, -45)}`) },
  'face-angry': { en: 'an angry face', fil: 'isang galit na mukha', art: face(angry) },
  'face-scared': { en: 'a scared face', fil: 'isang takot na mukha', art: face(scared) },
  farmer: { en: 'a farmer with rice', fil: 'isang magsasaka na may palay', art: `${grownUp('#7d6a55', '#d9763a', `<path d="M-26-70L0-92l26 22z" fill="${STEM}"/>`)}${line('M22-20l4-38M26-20v-40M30-20l-2-38', 2)}<path d="M22-58c-6-6-2-12 2-14 1 5 1 10-2 14zM27-60c-3-8 1-13 5-14 1 6-1 11-5 14z" fill="${YELLOW}"/>` },
  firefighter: { en: 'a firefighter with a hose', fil: 'isang bumbero na may hose', art: `${grownUp('#47505f', '#47505f', `<path d="M-14-72C-14-92 14-92 14-72z" fill="${RED}"/><path d="M-19-74h38v5h-38z" fill="${RED}"/>`)}<path d="M-12-43h24v4h-24z" fill="${YELLOW}" stroke="none"/><path d="M22-42q-14 26-34 40" fill="none" stroke-width="7"/><path d="M22-42q-14 26-34 40" fill="none" stroke="${YELLOW}" stroke-width="4"/><path d="M20-47l18-5 2 6-18 6z" fill="${METAL}"/>` },
  nurse: { en: 'a nurse with a bandage for a child', fil: 'isang nars na may benda para sa bata', art: `${womanBody.replace(LEAF, '#fff')}${limb('M-9-50l-7 18', SKIN, 4)}${limb('M9-50l12 7', SKIN, 4)}${womanHead}<path d="M-11-77L-9-87H9l2 10q-11-5-22 0z" fill="#fff"/><path d="M0-80c-4-3-3-5-1-5l1 1 1-1c2 0 3 2-1 5z" fill="${RED}" stroke-width="1"/><circle cx="25" cy="-43" r="7" fill="#fff"/><circle cx="25" cy="-43" r="2.500" fill="none"/>` },
  teacher: { en: 'a teacher beside a board', fil: 'isang guro sa tabi ng pisara', art: `<path d="M22-88h64v44H22z" fill="#1f5b4a"/><path d="M34-60l8-18 8 18M37-66h10" fill="none" stroke="#fff" stroke-width="3"/><circle cx="68" cy="-66" r="8" fill="none" stroke="#fff" stroke-width="3"/>${womanBody.replace(LEAF, BLUE)}${limb('M-9-50l-7 18', SKIN, 4)}${limb('M9-50l14-4', SKIN, 4)}${womanHead}` },
  fire: { en: 'a fire', fil: 'isang apoy', art: `<path d="M0 0C-22 0-24-18-14-30-14-22-8-20-7-24-8-38 0-46 8-52 6-40 20-32 19-16 18-4 10 0 0 0z" fill="#f08a3c"/><path d="M1 0c-11 0-12-10-5-18 1 5 5 4 6-1 7 6 11 19-1 19z" fill="${YELLOW}"/>` },
  jeep: { en: 'a jeepney', fil: 'isang jeepney', art: `<path d="M-50-46H26v6h6l4 14h14v18H-50z" fill="${RED}"/><path d="M-50-50H28v6H-50z" fill="${YELLOW}"/><path d="M-44-40h14v13h-14zM-26-40h14v13h-14zM-8-40H6v13H-8z" fill="#e8f5fc"/><path d="M12-40h13l5 13H12z" fill="#e8f5fc"/><path d="M-50-20H50v5H-50z" fill="${WATER}" stroke-width="1.4"/>${wheel(-32, 9)}${wheel(32, 9)}<circle cx="48" cy="-20" r="3" fill="${YELLOW}"/>` },
  boat: { en: 'a boat', fil: 'isang bangka', art: `${line('M0-20V-74', 3)}<path d="M4-74C34-62 36-40 34-26H4z" fill="#fff"/><path d="M-4-66C-24-54-26-38-25-26h21z" fill="${YELLOW}"/><path d="M-50-20H52C44-2 34 0 28 0h-54c-10 0-18-8-24-20z" fill="${BROWN}"/>${line('M-44-12h88')}` },
  plane: { en: 'an airplane', fil: 'isang eroplano', art: `<path d="M-42-24l-13-22h13l14 17z" fill="${BLUE}"/><path d="M-46-25C-46-38 26-42 46-32 60-25 54-14 42-13H-28c-12 0-18-6-18-12z" fill="#fff"/><path d="M2-20l-22 20h15l31-20z" fill="${BLUE}"/><path d="M38-32c6 1 10 4 12 8H36z" fill="${WATER}"/>${line('M-26-28h.1M-14-29h.1M-2-30h.1M10-30h.1M22-30h.1', 5)}` },
  tricycle: { en: 'a tricycle', fil: 'isang traysikel', art: `<path d="M-42-50h50v7h-50z" fill="${LEAFY}"/><path d="M-40-43h4v30h-4zM0-43h4v30H0z" fill="${METAL}"/><path d="M-42-24H6v16h-48z" fill="${LEAFY}"/><path d="M-32-43h28v17h-28z" fill="#e8f5fc"/>${limb('M10-9L22-30 36-9', INK, 2)}${line('M20-36l9-3M23-30l3-8', 3)}<path d="M4-27h15v6H4z" fill="${DARK_BROWN}"/>${wheel(-26, 8)}${wheel(12, 9)}${wheel(38, 9)}` },
  'rain-cloud': { en: 'a rain cloud', fil: 'isang ulap na may ulan', art: `${heavyCloud('#9fb2c8')}${drop(-18, 6)}${drop(-2, 10)}${drop(14, 6)}${drop(-10, 22)}${drop(8, 24)}` },
  'dark-cloud': { en: 'a dark cloud', fil: 'isang maitim na ulap', art: heavyCloud('#5a6f9e') },
  'sun-big': { en: 'the sun', fil: 'ang araw', art: `<circle cx="0" cy="0" r="17" fill="${YELLOW}"/>${line('M0-24v-8M0 24v8M-24 0h-8M24 0h8M-17-17l-6-6M17-17l6-6M-17 17l-6 6M17 17l6 6', 3)}` },
  'pot-seed': { en: 'a seed in a pot of soil', fil: 'isang buto sa paso na may lupa', art: `${pot}${soil}<ellipse cx="0" cy="-33" rx="4" ry="6" fill="#e9cfa4"/>` },
  'pot-watered': { en: 'a pot of soil being watered', fil: 'isang paso ng lupa na dinidiligan', art: `${pot}${soil}<path d="M22-72h20v17H22z" fill="${WATER}"/><path d="M22-60L6-72l-3 4 19 17z" fill="${WATER}"/>${line('M42-69c8 0 8 10 0 10')}${drop(2, -62)}${drop(-5, -52)}${drop(4, -46)}` },
  'pot-sprout': { en: 'a small sprout in a pot', fil: 'isang munting sibol sa paso', art: `${pot}${soil}${stem(40)}${twoLeaves(40, 0.8)}` },
  'flower-pot': { en: 'a flower in a pot', fil: 'isang bulaklak sa paso', art: `${pot}${soil}${stem(66)}${twoLeaves(44)}<g transform="translate(0 -74)" fill="${RED}"><circle cx="0" cy="-10" r="7"/><circle cx="9" cy="-3" r="7"/><circle cx="6" cy="8" r="7"/><circle cx="-6" cy="8" r="7"/><circle cx="-9" cy="-3" r="7"/><circle cx="0" cy="0" r="6" fill="${YELLOW}"/></g>` },
  'pot-green': { en: 'a healthy green plant in a pot', fil: 'isang malusog at luntiang halaman sa paso', art: `${pot}${soil}${stem(58)}<path d="M0-56c3-9 11-11 17-9-1 8-9 12-17 9zM0-44c-3-9-11-11-17-9 1 8 9 12 17 9z" fill="${LEAFY}"/>` },
  'pot-wilted': { en: 'a dry, drooping plant in a pot', fil: 'isang tuyo at laylay na halaman sa paso', art: `${pot}${soil}<path d="M0-28V-46q2-14 16-10" fill="none" stroke="#a58a4c" stroke-width="4"/><path d="M16-57c8 3 9 12 5 19-7-3-9-11-5-19zM1-44c-8-1-13 6-13 13 7 0 12-5 13-13z" fill="#d8c08c"/>` },
  'watering-can': { en: 'a watering can', fil: 'isang pandilig', art: `<path d="M-14-32h28V0h-28z" fill="${WATER}"/><path d="M14-14l18-22 5 5-23 26z" fill="${WATER}"/>${line('M-14-28c-16 0-16 20 0 20', 4)}${line('M29-39l11 10', 3)}` },
  'bowl-water': { en: 'a bowl of water', fil: 'isang mangkok ng tubig', art: bowl(WATER) },
  'bowl-food': { en: 'a bowl of food', fil: 'isang mangkok ng pagkain', art: bowl('#a5672f') },
  shoe: { en: 'a slipper', fil: 'isang tsinelas', art: `<path d="M-24-6C-24-14 24-16 25-6 25 1-24 1-24-6z" fill="${BLUE}"/><path d="M-2-8C2-22 14-22 18-9" fill="none" stroke-width="5"/>` },
  tree: { en: 'a tree', fil: 'isang puno', art: `<path d="M-5-34h10L8 0H-8z" fill="${BROWN}"/><path d="M-24-34C-40-40-34-60-22-60-22-82 20-84 22-62 38-60 38-38 22-34z" fill="${LEAFY}"/>` },
  'tree-windy': { en: 'a tree bending in the wind', fil: 'isang punong yumuyuko sa hangin', art: `<path d="M-8 0C-6-16-2-26 8-36l8 4C6-22 6-10 6 0z" fill="${BROWN}"/><path d="M4-34C-8-44 4-62 16-58 24-76 58-66 54-50 66-40 52-26 40-30z" fill="${LEAFY}"/>${line('M-58-62h32q8-1 7-7M-64-46h40M-54-30h26q8 1 6 8', 2.4)}<path d="M66-66c6-4 10-2 12 0-4 4-8 4-12 0zM74-26c6-4 10-2 12 0-4 4-8 4-12 0z" fill="${LEAFY}" stroke-width="1.4"/>` },
  // Families, and guests at a dinner in José Rizal's time.
  man: { en: 'a man', fil: 'isang lalaki', art: grownUp(BLUE, LEAFY, shortHair(INK)) },
  'old-woman': { en: 'an old woman with gray hair', fil: 'isang matandang babaeng may uban', art: `${womanBody.replace(LEAF, '#c79bd0')}${limb('M-9-50l-7 18', SKIN, 4)}${limb('M9-50l12 9', SKIN, 4)}<circle cx="0" cy="-66" r="13" fill="${SKIN}"/><circle cx="-9" cy="-81" r="6" fill="${GRAY}"/><path d="M-13-65C-15-82 15-82 13-65 8-73-4-75-13-65z" fill="${GRAY}"/><path d="M-7-64a4 4 0 1 0 .1 0zM5-64a4 4 0 1 0 .1 0z" fill="none" stroke-width="1.4" transform="translate(0 -3)"/>${dots([-7, -63], [5, -63])}${line('M-4-57q4 4 8 0')}` },
  friar: { en: 'a friar in a brown robe', fil: 'isang prayleng nakaabito', art: friar(line('M-4-62h8')) },
  'friar-angry': { en: 'an angry friar in a brown robe', fil: 'isang galit na prayleng nakaabito', art: friar(line('M-8-75l6 3M9-75l-6 3M-4-60q4-4 8 0', 2)) },
  gentleman: { en: 'a young man in black', fil: 'isang binatang nakaitim', art: `${grownUp('#33394a', '#33394a', shortHair(INK))}<path d="M-5-56H5L0-44z" fill="#fff"/>` },
  officer: { en: 'an old officer in uniform', fil: 'isang matandang opisyal na naka-uniporme', art: `${grownUp('#e9ddc4', BLUE, shortHair(GRAY))}<path d="M-6-62q6-5 13 0-6 3-13 0z" fill="${GRAY}"/><g fill="${YELLOW}" stroke-width="1"><circle cx="0" cy="-50" r="2"/><circle cx="0" cy="-43" r="2"/><circle cx="0" cy="-36" r="2"/></g>` },
  'dinner-table': { en: 'a table set for dinner', fil: 'isang mesang may hapunan', art: `<path d="M-52-40h8V0h-8zM44-40h8V0h-8z" fill="${BROWN}"/><path d="M-60-46H60l4 20H-64z" fill="#fff"/><g transform="translate(-34 -44) scale(.7)">${bowl(YELLOW)}</g><g transform="translate(0 -44)">${bowl(YELLOW)}</g><g transform="translate(34 -44) scale(.7)">${bowl(YELLOW)}</g>${line('M-8-68q-4-5 0-10M4-68q-4-5 0-10', 1.6)}` },
  duck: { en: 'a duck', fil: 'isang bibe', art: `${line('M-6-6V0M5-6V0M-10 0h7M1 0h7', 2.4)}<path d="M-26-24C-24-2 18-2 20-20 22-28 12-32 8-28-2-22-16-22-26-24z" fill="#fff"/><circle cx="14" cy="-40" r="9" fill="#fff"/><path d="M8-34L8-22 18-22 19-33z" fill="#fff" stroke="none"/>${line('M7-35V-26M20-34V-22')}<path d="M22-42h12q2 5-4 6h-8z" fill="#f08a3c"/>${dots([17, -42])}${line('M-14-18q8 8 18 0')}` },
  duckling: { en: 'a duckling', fil: 'isang inakay na bibe', art: `${line('M-3-4V0M3-4V0', 2)}<ellipse cx="0" cy="-9" rx="10" ry="7" fill="${YELLOW}"/><circle cx="7" cy="-18" r="6" fill="${YELLOW}"/><path d="M13-19h6q0 4-6 4z" fill="#f08a3c"/>${dots([9, -19])}` },
  // For the tiny book about Sam's hat, the legend of the makahiya, and going out safely.
  'child-running': { en: 'a child running', fil: 'isang batang tumatakbo', art: `${childMoving(limb('M-5-15l-9 6-8-3') + limb('M5-15l8 6-2 7'), limb('M-9-33l-11 5-4-7', SKIN, 4) + limb('M9-33l10 6 6-6', SKIN, 4))}${line('M-34-40h-12M-32-28h-16M-34-16h-10', 2)}` },
  hat: { en: 'a sun hat', fil: 'isang sombrero', art: `<path d="M-11-4C-11-19 11-19 11-4z" fill="${STEM}"/><path d="M-23-2q23-8 46 0-23 5-46 0z" fill="${STEM}"/>` },
  bag: { en: 'a bag', fil: 'isang bag', art: `${line('M-9-32c0-16 18-16 18 0', 4)}<path d="M-20-32h40l4 32h-48z" fill="${RED}"/><path d="M-9-20H9v11H-9z" fill="${YELLOW}"/>` },
  pan: { en: 'a pan', fil: 'isang kawali', art: `<path d="M16-16l32-7 1 6-32 8z" fill="${BROWN}"/><path d="M-26-18h46C18-4 10 0-3 0s-21-4-23-18z" fill="#59626f"/>` },
  mat: { en: 'a mat', fil: 'isang banig', art: `<path d="M-32-8h64l12 14h-88z" fill="${WATER}"/>${line('M-36-3h72M-40 2h80')}` },
  makahiya: { en: 'a makahiya plant with open leaves', fil: 'isang makahiya na nakabuka ang mga dahon', art: makahiya(true) },
  'makahiya-closed': { en: 'a makahiya plant with folded leaves', fil: 'isang makahiya na nakatiklop ang mga dahon', art: makahiya(false) },
  'hand-in-hand': { en: 'a grown-up and a child holding hands', fil: 'isang nakatatanda at isang batang magkahawak-kamay', art: handInHand('M9-33l7 13') },
  'hand-in-hand-looking': { en: 'a child holding a grown-up’s hand and looking far away', fil: 'isang batang nakahawak sa kamay ng nakatatanda at tumatanaw sa malayo', art: handInHand('M9-33l12-8-8-9') },
  'hand-in-hand-listening': { en: 'a child holding a grown-up’s hand, with the other hand to one ear', fil: 'isang batang nakahawak sa kamay ng nakatatanda, nasa tainga ang isang kamay', art: handInHand('M9-33l13-3-5-11') },
  crossing: { en: 'a pedestrian lane', fil: 'isang tawiran', art: `<g fill="#fff" stroke="none">${[-50, -30, -10, 10, 30].map((x) => `<path d="M${x}-15h12l3 30h-12z"/>`).join('')}</g>` },
  // For the myth of Malakas and Maganda, the second part of Lam-ang, and mountains, sea and islands.
  mountain: { en: 'a mountain', fil: 'isang bundok', art: `<path d="M-70 0C-44-24-24-62-6-88 0-95 8-94 13-86 30-58 46-24 74 0z" fill="${LEAFY}"/><path d="M-22-62C-16-72-10-82-6-88 0-95 8-94 13-86L27-62 15-68 5-58-6-68z" fill="${STEM}"/>${line('M-34-20q5-6 10 0M14-26q5-6 10 0M-6-38q5-6 10 0M38-12q5-6 10 0')}` },
  'long-river': { en: 'a long river flowing between green hills', fil: 'isang mahabang ilog na umaagos sa pagitan ng mga luntiang burol', art: `<path d="M-360-46C-300-66-150-26-120-46-90-66-50-62-8-44 30-66 84-70 120-48 156-26 300-66 360-48V40h-720z" fill="${LEAF}"/><path d="M-8-44C14-38 30-32 12-26-14-18-52-14-38-2-28 6-20 10-22 16L-30 40H64L56 16C52 4 14 0 8-6 2-14 50-18 46-30 42-40 14-42-8-44z" fill="${WATER}"/>${line('M18-34q5-4 10 0M-14-12q6-5 12 0M-6 8q7-5 14 0')}` },
  island: { en: 'an island with a coconut tree', fil: 'isang pulo na may puno ng niyog', art: `<path d="M-52 0C-34-20 34-22 54 0z" fill="#efd9a3"/><path d="M-30-8C-18-20 20-20 32-8 12-4-12-4-30-8z" fill="${LEAF}"/><path d="M-3-12C1-30 2-42 8-58l6 2C9-42 8-28 6-12z" fill="${BROWN}"/>${move(11, -56, `<g transform="scale(.8)">${leaves()}</g>`)}<circle cx="6" cy="-52" r="4" fill="${DARK_BROWN}"/><circle cx="15" cy="-51" r="4" fill="${DARK_BROWN}"/>` },
  bird: { en: 'a big bird flying', fil: 'isang malaking ibong lumilipad', art: `<path d="M-20 2l-20-6 4 9-8 6 22 0z" fill="${DARK_BROWN}"/><path d="M-26 4C-14-8 8-10 20-4 14 10-8 16-26 4z" fill="${BROWN}"/><circle cx="23" cy="-7" r="8" fill="#fff"/><path d="M30-9l11 3-10 5z" fill="${YELLOW}"/>${dots([25, -9])}<path d="M-6-4C-16-20-22-32-20-46-6-38 8-22 10-4z" fill="${DARK_BROWN}"/>${line('M-14-36L-4-14M-8-34L2-14')}` },
  'bird-standing': { en: 'a big bird standing', fil: 'isang malaking ibong nakatayo', art: `${line('M-6-14V0M4-14V0M-10 0h7M1 0h7')}<path d="M-22-22l-20 8 6 6 18-2z" fill="${DARK_BROWN}"/><path d="M-26-18C-16-38 4-44 14-40 18-24 6-10-10-10-18-10-24-12-26-18z" fill="${BROWN}"/><path d="M-22-20C-14-32-2-34 4-30 2-18-10-14-22-20z" fill="${DARK_BROWN}"/><circle cx="14" cy="-44" r="9" fill="#fff"/><path d="M22-47l11 4-11 4z" fill="${YELLOW}"/>${dots([17, -46])}` },
  'rocks-falling': { en: 'rocks falling from the sky', fil: 'mga batong nahuhulog mula sa langit', art: `<g fill="${GRAY}"><path d="M-48-46l14-8 14 6 2 14-14 8-16-6z"/><path d="M2-26l12-10 18 6 4 16-16 8-18-6z"/><path d="M34-60l12-6 12 8-4 12-16 2z"/></g>${line('M-36-62v-14M-24-58v-14M12-44v-16M26-40v-16M42-72v-10M52-70v-10')}` },
  'bamboo-lying': { en: 'a big piece of bamboo lying on the shore', fil: 'isang malaking putol ng kawayan na nakahiga sa dalampasigan', art: `<path d="M-360 12V-2C-300 2-190 2-160-2-100-10 40-10 88 12z" fill="#efd9a3"/><path d="M-48-14h100v16H-48z" fill="${LEAFY}"/><ellipse cx="52" cy="-6" rx="5" ry="8" fill="${STEM}"/>${line('M-26-14v16M0-14v16M26-14v16', 2.4)}<path d="M-14-14c-2-14-14-18-22-14 4 10 12 14 22 14z" fill="${LEAF}"/>` },
  'bamboo-open': { en: 'a bamboo stalk split in two', fil: 'isang tangkay ng kawayan na nabiyak sa dalawa', art: `${[-1, 1].map((side) => `<g transform="rotate(${side * 14})"><path d="M${side < 0 ? -11 : 0} 0V-92h11V0z" fill="${LEAFY}"/><path d="M${side < 0 ? -4 : 0} 0V-92h4V0z" fill="${STEM}"/>${line(side < 0 ? 'M-12-22h12M-12-46h12M-12-70h12' : 'M0-22h12M0-46h12M0-70h12', 2.4)}</g>`).join('')}${line('M0-100v-12M-12-102l-5-9M12-102l5-9', 2.4)}` },
  'man-angry': { en: 'an angry man', fil: 'isang galit na lalaki', art: grownUp('#7d6a55', RED, shortHair(INK), limb('M-11-53l-13 7 11 8', SKIN, 4) + limb('M11-53l13 7-11 8', SKIN, 4), `${dots([-4, -65], [5, -65])}${line('M-8-71l6 3M9-71l-6 3M-4-59q4-4 8 0', 2)}`) },
  whirl: { en: 'a very strong wind', fil: 'isang napakalakas na hangin', art: line('M-44-30h52c16 0 16-22 2-22-9 0-11 10-4 13M-34-16h70c16 0 16-24 1-24-9 0-11 11-4 14M-24-2h36c13 0 13 18 1 18-7 0-9-8-3-11', 3) },
  hut: { en: 'a small hut', fil: 'isang munting kubo', art: hut },
  'hut-fallen': { en: 'a small hut that has fallen over', fil: 'isang munting kubong natumba', art: `<g transform="translate(-20 -26) rotate(78)">${hut}</g><g fill="#fff"><circle cx="-34" cy="-6" r="7"/><circle cx="-24" cy="-3" r="6"/><circle cx="58" cy="-5" r="7"/><circle cx="48" cy="-2" r="5"/></g>` },
  'gold-ship': { en: 'a golden ship', fil: 'isang gintong barko', art: `${line('M-18-22V-78M20-22V-70', 3)}<path d="M-14-76C10-66 12-44 8-30h-22zM24-68C44-58 46-42 42-30H24z" fill="#fff"/><path d="M-60-34l14 8H46l14-8C56-8 44 0 34 0h-68c-12 0-22-8-26-34z" fill="${YELLOW}"/>${line('M-48-16h96')}<g fill="#fff4c9"><circle cx="-26" cy="-9" r="3"/><circle cx="0" cy="-9" r="3"/><circle cx="26" cy="-9" r="3"/></g>` },
  // For the tiny book about Meg's red hen, and the folk tale of Juan Tamad.
  hen: { en: 'a red hen', fil: 'isang pulang inahin', art: `${line('M-5-8V0M5-8V0M-10 0h9M1 0h9', 2.4)}${henBody}` },
  'hen-sitting': { en: 'a red hen sitting', fil: 'isang nakaupong pulang inahin', art: move(0, 8, henBody) },
  'hen-pen': { en: 'a pen with a fence', fil: 'isang kulungang may bakod', art: `<g fill="${BROWN}">${[-42, -21, 0, 21, 42].map((x) => `<path d="M${x - 3} 4v-30l3-5 3 5V4z"/>`).join('')}<path d="M-48-21h96v5h-96zM-48-8h96v5h-96z"/></g>` },
  bed: { en: 'a bed', fil: 'isang kama', art: `<path d="M-48-44h7V0h-7zM41-32h7V0h-7z" fill="${BROWN}"/><path d="M-41-24h82v16h-82z" fill="${YELLOW}"/><path d="M-39-31q11-5 22 0v7h-22z" fill="#fff"/>` },
  egg: { en: 'an egg', fil: 'isang itlog', art: `<path d="M0-14c5 0 7 6 7 9 0 7-14 7-14 0 0-3 2-9 7-9z" fill="#fff"/>` },
  'guava-tree': { en: 'a guava tree with ripe fruit', fil: 'isang puno ng bayabas na may hinog na bunga', art: `<path d="M-6-44H6L9 0H-9z" fill="${BROWN}"/><path d="M-38-42C-58-46-54-70-38-70-40-94-10-104 2-92 18-104 44-92 40-70 56-68 58-46 38-42 20-34-20-34-38-42z" fill="${LEAFY}"/>${[[-34, -54], [-16, -76], [-6, -50], [14, -66], [34, -54], [18, -86]].map(([x, y]) => move(x, y, guava)).join('')}` },
  guava: { en: 'a guava', fil: 'isang bayabas', art: move(0, -7, guava) },
  'child-lying': { en: 'a child lying down with an open mouth', fil: 'isang batang nakahiga at nakanganga', art: `<g transform="translate(26 -11) rotate(-90)">${childBody}${limb('M9-33l5 12', SKIN, 4)}${childHead(`${dots([-5, -48], [5, -48])}<ellipse cx="0" cy="-40" rx="5" ry="4.500" fill="${INK}"/>`)}</g>` },
  'child-pole': { en: 'a child with a long pole for picking fruit', fil: 'isang batang may panungkit', art: childWithPole },
  'child-pigtails-pole': { en: 'a child with pigtails and a long pole for picking fruit', fil: 'isang batang nakapusod at may panungkit', art: `<g fill="${INK}"><circle cx="-17" cy="-47" r="6"/><circle cx="17" cy="-47" r="6"/></g>${childWithPole.replace(YELLOW, '#c79bd0')}` },
  basket: { en: 'a basket full of guavas', fil: 'isang basket na puno ng bayabas', art: `${[[-11, -21], [0, -24], [11, -21], [-5, -18], [6, -18]].map(([x, y]) => move(x, y, guava)).join('')}<path d="M-19-18h38l-5 18h-28z" fill="${BROWN}"/>${line('M-17-12h34M-15-6h30M-8-18l2 18M8-18l-2 18')}` },
  'old-man': { en: 'an old man with gray hair and a cane', fil: 'isang matandang lalaking may uban at tungkod', art: `${grownUp('#7d6a55', '#c9d6dc', shortHair(GRAY))}<path d="M-8-61q4-4 8 0 4-4 8 0-4 4-8 1-4 3-8-1z" fill="${GRAY}" stroke-width="1.4"/>${limb('M23-44V-2', DARK_BROWN, 3)}` },
  'woman-baby': { en: 'a woman holding a baby', fil: 'isang babaeng may kargang sanggol', art: `${womanBody}${womanHead}<path d="M-14-46C-8-54 14-48 18-38 14-30-8-32-15-39z" fill="${YELLOW}"/><circle cx="-10" cy="-45" r="7" fill="${SKIN}"/>${line('M-14-46q1.500 2 3 0M-9-46q1.500 2 3 0M-12-41q2 2 4 0', 1.2)}${limb('M9-50l9 10-20 8', SKIN, 4)}` },
  ginger: { en: 'ginger', fil: 'luya', art: ginger('#d9b27c') },
  'gold-ginger': { en: 'ginger that has turned to gold', fil: 'luyang naging ginto', art: `${ginger(YELLOW)}${line('M-28-30v-8M-32-34h8M28-32v-8M24-36h8M4-40v-8M0-44h8')}` },
  'big-fish': { en: 'a giant fish with an open mouth', fil: 'isang dambuhalang isdang nakanganga', art: `${move(0, 9, `<path d="M-44-24L-66-42l3 19-3 17z" fill="${NIGHT}"/><path d="M-12-45l10-14 14 11z" fill="${NIGHT}"/><path d="M50-40C24-56-30-52-46-24-30 2 26 6 50-8L26-22z" fill="${BLUE}"/><path d="M47-38l1 7-7-2zM46-10v-7l-7 3z" fill="#fff" stroke-width="1.4"/><circle cx="20" cy="-37" r="4.500" fill="#fff"/>${dots([21, -37])}${line('M4-34q-7 11 0 22M-24-28q4 4 8 0M-24-16q4 4 8 0')}`)}<path d="M-82.8-.7q10.4-5.6 20.7 0t20.7 0 20.7 0 20.7 0 20.7 0 20.7 0 20.7 0 20.7 0V18h-165.6z" fill="${WATER}" stroke="none"/>${line('M-82.8-.7q10.4-5.6 20.7 0t20.7 0 20.7 0 20.7 0 20.7 0 20.7 0 20.7 0 20.7 0')}` },
  bones: { en: 'a few bones', fil: 'ilang buto', art: `${[[-20, 0, 0], [16, -2, -24], [-4, -6, 12]].map(([x, y, turn]) => `<g transform="translate(${x} ${y}) rotate(${turn}) scale(.62)"><path d="M-14-15c-9-8-14 3-7 6-7 4-1 13 7 6h28c8 7 14-2 7-6 7-3 2-14-7-6z" fill="#fff"/></g>`).join('')}` },
  'stove-broken': { en: 'a clay stove that has cracked', fil: 'isang nabiyak na kalan', art: `<path d="M-22-26h44l-6 26h-32z" fill="#d6804a"/><path d="M-26-33h52v8h-52z" fill="#d6804a"/><path d="M-8-9q8-10 16 0v9H-8z" fill="${MUD}"/>${line('M2-33l-6 8 7 6-5 6', 3)}` },
  // For the picture book about places in the community.
  market: { en: 'a market stall with fruit and vegetables', fil: 'isang puwesto sa palengke na may prutas at gulay', art: `<path d="M-30-62V0M30-62V0" fill="none" stroke-width="4"/><path d="M-36-78h72l6 18h-84z" fill="#fff"/><path d="M-36-78h14l-4 18h-16zM-8-78H8l2 18h-20zM22-78h14l6 18H26z" fill="${RED}"/><path d="M-34-24h68V0h-68z" fill="${BROWN}"/>${line('M-34-12h68')}<g fill="${YELLOW}"><circle cx="-24" cy="-29" r="5"/><circle cx="-14" cy="-29" r="5"/><circle cx="-19" cy="-37" r="5"/></g><g fill="${LEAFY}"><circle cx="2" cy="-30" r="6"/><circle cx="12" cy="-30" r="6"/></g><g fill="${RED}"><circle cx="24" cy="-29" r="5"/></g>` },
  'health-center': { en: 'a health center with a cross on its wall', fil: 'isang health center na may krus sa dingding', art: `<path d="M-38-50h76V0h-76z" fill="#fff"/><path d="M-44-62h88v12h-88z" fill="${LEAFY}"/><path d="M-9-26H9V0H-9z" fill="${BLUE}"/><path d="M-4-46h8v5h5v7H4v5h-8v-5h-5v-7h5z" fill="${LEAFY}" stroke-width="1.6"/><path d="M-31-36h14v14h-14zM17-36h14v14H17z" fill="${WATER}"/>` },
  school: { en: 'a school with a flagpole', fil: 'isang paaralang may tagdan ng watawat', art: `<path d="M-34-42h76V0h-76z" fill="${STEM}"/><path d="M-40-42L4-66l44 24z" fill="${RED}"/><path d="M-4-24h16V0H-4z" fill="${BROWN}"/><path d="M-27-32h14v14h-14zM21-32h14v14H21z" fill="${WATER}"/>${line('M-46 0V-84', 3)}<path d="M-46-84h26v7h-26z" fill="${BLUE}"/><path d="M-46-77h26v7h-26z" fill="${RED}"/><path d="M-46-84l11 7-11 7z" fill="#fff"/>` },
  slide: { en: 'a playground slide', fil: 'isang padulasan sa palaruan', art: `${line('M-30 0V-56M-16 0V-56', 3.5)}${line('M-30-10h14M-30-22h14M-30-34h14M-30-46h14', 2.4)}<path d="M-32-58h20C2-56 10-10 40-10v8C2-2-4-48-14-50h-18z" fill="${YELLOW}"/>${line('M-32-58v-12h16v12M30-3v3', 2.4)}` },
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
  home: { en: 'At home', fil: 'Sa bahay', art: sky('#fff0cd', `<path d="M176 14h44v40h-44z" fill="#bfe4f5"/>${line('M198 14v40M176 34h44')}<path d="M0 116h${width}v34H0z" fill="#e6bd8c" stroke="none"/>${line(`M0 116h${width}`)}`) },
  rainy: { en: 'On a rainy day', fil: 'Maulan na araw', art: sky('#c9d8e4', `${cloud(50, 30)}${cloud(120, 24)}${cloud(186, 32)}${[20, 62, 104, 146, 188, 226].map((x, i) => `${drop(x, 44 + (i % 2) * 14)}${drop(x - 14, 78 + (i % 2) * 14)}`).join('')}${land('#b7d1a6')}`) },
  windy: { en: 'On a windy day', fil: 'Mahangin na araw', art: sky('#dcebf5', `${cloud(28, 28)}${cloud(150, 24)}${land('#cfe6b8')}`) },
  road: { en: 'On a road', fil: 'Sa kalsada', art: sky('#e8f5fc', `<circle cx="212" cy="24" r="12" fill="${YELLOW}"/>${cloud(34, 32)}<path d="M0 104h${width}v46H0z" fill="#cfe6b8" stroke="none"/><path d="M0 118h${width}v32H0z" fill="#a9b0ba" stroke="none"/>${line(`M0 118h${width}`)}<path d="M8 142h30M64 142h30M120 142h30M176 142h30" stroke="#fff" stroke-width="3" fill="none"/>`) },
  sea: { en: 'On the sea', fil: 'Sa dagat', art: sky('#e8f5fc', `<circle cx="212" cy="24" r="12" fill="${YELLOW}"/>${cloud(34, 32)}<path d="M0 124q15-8 30 0t30 0 30 0 30 0 30 0 30 0 30 0 30 0v26H0z" fill="${WATER}" stroke="none"/>${line('M0 124q15-8 30 0t30 0 30 0 30 0 30 0 30 0 30 0 30 0')}`) },
  sky: { en: 'In the sky', fil: 'Sa himpapawid', art: sky('#cbe8f8', `<circle cx="212" cy="24" r="12" fill="${YELLOW}"/>${cloud(24, 40)}${cloud(176, 124)}${cloud(48, 134)}`) },
  storm: { en: 'In a storm at night', fil: 'Sa gabing may bagyo', art: sky('#7f92bd', `${land('#8ea08a')}${[14, 70, 130, 184, 226].map((x, i) => `${drop(x, 60 + (i % 2) * 20)}`).join('')}`) },
  plain: { en: '', fil: '', art: '' },
} as const;

/**
 * Draws a scene and says it in words, or explains what is wrong with the line. `alone` is the drawing without its words, for a page that says them itself.
 * A page with many scenes passes one `drawn` set for all of them: what an earlier scene drew is then pointed to, not written out again, which keeps the page light.
 */
export function drawScene(source: string, language: Language, fail: (message: string) => Error, drawn?: Set<string>): { art: string; label: string; alone: string } {
  const [, place = '', who = ''] = /^([a-z]+)(?::\s*(.+))?$/.exec(source.trim()) ?? [];
  if (!Object.hasOwn(places, place)) throw fail(`Start a scene with a place: ${Object.keys(places).join(', ')}. For example, night: child 25, dog 70.`);
  const setting = places[place as keyof typeof places];
  const once = (id: string, art: string) => {
    if (!drawn || !art) return art;
    if (drawn.has(id)) return `<use href="#drawn-${id}"/>`;
    drawn.add(id);
    return `<g id="drawn-${id}">${art}</g>`;
  };
  const scenery = once(`place-${place}`, setting.art);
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
    return `<g transform="translate(${Math.round(across * width) / 100} ${ground - Math.round(up * height) / 100}) scale(${words.includes('flip') ? -size : size} ${size})">${once(name, actor.art)}</g>`;
  });
  const body = `<g stroke="${INK}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">${scenery}${actors.join('')}</g>`;
  const label = [setting[language], seen.join(', ')].filter(Boolean).join(': ');
  return { art: `<div class="picture"><svg viewBox="0 0 ${width} ${height}" role="img" aria-label="${label}">${body}</svg></div>`, label, alone: `<svg viewBox="0 0 ${width} ${height}" aria-hidden="true">${body}</svg>` };
}

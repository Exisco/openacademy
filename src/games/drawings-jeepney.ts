/** The pictures of "Bayad Po, Para Po!": a jeepney from every side, its riders, and the town that goes by. src/games/drawings-7-to-10.ts adds them to the others for that age. */
import { box, circle, drawn, ellipse, line, linear, paint, put, radial, rod, round, shade, shape, type Drawing } from './drawing-kit.ts';

export const paints = [
  linear('g-sky', [[0, '#6fc3ec'], [0.7, '#cdeefa'], [1, '#fff3d6']]),
  linear('g-road', [[0, '#8d9299'], [1, '#62676f']]),
  linear('g-walk', [[0, '#e9ddc6'], [1, '#cdbb9a']]),
  linear('g-grass', [[0, '#9fd46f'], [1, '#5ba24a']]),
  linear('g-stone', [[0, '#fff3da'], [1, '#e2c592']]),
  linear('g-roof', [[0, '#d9694a'], [1, '#a53f2b']]),
  linear('g-chrome', [[0, '#ffffff'], [0.3, '#c3d0d8'], [0.5, '#f7fbfd'], [0.52, '#8599a5'], [1, '#dfe8ec']]),
  linear('g-jeep-red', [[0, '#ff6b57'], [0.5, '#dc3a31'], [1, '#a3211f']]),
  linear('g-jeep-blue', [[0, '#55b4ee'], [0.5, '#2580c6'], [1, '#175488']]),
  linear('g-jeep-green', [[0, '#5fcf8b'], [0.5, '#249a5b'], [1, '#14683b']]),
  linear('g-jeep-yellow', [[0, '#ffe680'], [0.5, '#ffc62e'], [1, '#e09a12']]),
  linear('g-pane-glass', [[0, '#e8f8ff', 0.95], [0.5, '#a9dcf0', 0.9], [1, '#7cbcd8', 0.95]], 30),
  radial('g-tyre', [[0, '#cfd9de'], [0.42, '#90a0a9'], [0.46, '#2a2f36'], [0.9, '#3c434c'], [1, '#1d2127']]),
  radial('g-lamp', [[0, '#fff'], [0.6, '#fff3bf'], [1, '#e7c763']], 0.4, 0.35, 0.7),
  linear('g-vinyl', [[0, '#e9574b'], [0.6, '#c93630'], [1, '#962320']]),
  linear('g-vinyl-seat', [[0, '#f47c6c'], [0.35, '#d8443b'], [1, '#8f201d']]),
  linear('g-cabin', [[0, '#1f6f8f'], [1, '#2f8fae']]),
  linear('g-floor', [[0, '#9aa7ae'], [1, '#6c7981']]),
  radial('g-skin-a', [[0, '#f6cba2'], [0.7, '#e6ac7b'], [1, '#cf8f5e']], 0.42, 0.35, 0.75),
  radial('g-skin-b', [[0, '#dfa777'], [0.7, '#c98a58'], [1, '#a96c3f']], 0.42, 0.35, 0.75),
  linear('g-hair', [[0, '#4a3a33'], [1, '#1f1715']]),
  linear('g-grey', [[0, '#f0eff2'], [1, '#a9a7b2']]),
  linear('g-duster', [[0, '#b48be0'], [1, '#7a52b3']]),
  linear('g-orange', [[0, '#ffb35c'], [1, '#ee7d23']]),
  linear('g-teal', [[0, '#5fd0c0'], [1, '#22897d']]),
  linear('g-shirt-blue', [[0, '#7cb8f0'], [1, '#3672b8']]),
  linear('g-denim', [[0, '#5b7fae'], [1, '#33507b']]),
  linear('g-khaki', [[0, '#d9c08c'], [1, '#a98a52']]),
  linear('g-mist', [[0, '#eef4f6'], [1, '#cfdde3']]),
  radial('g-silver', [[0, '#fff'], [0.55, '#dbe3e8'], [0.85, '#b3c0c8'], [1, '#8896a0']], 0.38, 0.3, 0.8),
  radial('g-gold', [[0, '#fff4c2'], [0.55, '#f2cf62'], [0.9, '#cf9c2c'], [1, '#a87818']], 0.38, 0.3, 0.8),
  `<pattern id="g-flowers" width="74" height="66" patternUnits="userSpaceOnUse"><path fill="#8a61c4" d="M0 0h74v66H0z"/>${[[18, 16, '#ffd1e6'], [55, 49, '#fff0a8'], [56, 12, '#c9b0ee'], [18, 50, '#c9b0ee']].map(([x, y, colour]) => `<g fill="${colour}">${[0, 72, 144, 216, 288].map((turn) => `<ellipse cx="${x}" cy="${+y - 6}" rx="4" ry="6" transform="rotate(${turn} ${x} ${y})"/>`).join('')}</g><circle cx="${x}" cy="${y}" r="3" fill="#f28b3c"/>`).join('')}<path d="M34 30q6-6 10 0M36 60q5-5 8 1" stroke="#a9dc92" stroke-width="3" fill="none" stroke-linecap="round"/></pattern>`,
];

/** Letters for signs, as lines in a box of 10 by 14, so that they look the same wherever a picture is made. */
const letters: Record<string, string> = {
  A: 'M0 14L5 0l5 14M2 9h6', C: 'M10 2Q8 0 5 0 0 0 0 7t5 7q3 0 5-2', E: 'M10 0H0v14h10M0 7h8', H: 'M0 0v14M10 0v14M0 7h10', I: 'M5 0v14', K: 'M0 0v14M10 0L0 8M4 6l6 8', L: 'M0 0v14h9', M: 'M0 14V0l5 8 5-8v14', O: 'M5 0Q0 0 0 7t5 7 5-7-5-7z', P: 'M0 14V0h5q5 0 5 4t-5 4H0', R: 'M0 14V0h5q5 0 5 4t-5 4H0M5 8l5 6', S: 'M10 2Q8 0 5 0 0 0 0 3.500T5 7t5 3.500T5 14q-3 0-5-2', T: 'M0 0h10M5 0v14', Z: 'M0 0h10L0 14h10',
  0: 'M5 0Q0 0 0 7t5 7 5-7-5-7z', 1: 'M2 3l4-3v14', 2: 'M0 3Q1 0 5 0t5 4q0 3-10 10h10', 5: 'M10 0H1L0 6q9-3 10 3 0 5-5 5-4 0-5-2',
};
/** A word around its middle, `size` high. */
const words = (text: string, x: number, foot: number, size: number, wide: number, colour: string) => {
  const each = wide / (text.length * 13 - 3);
  return `<g transform="translate(${+(x - wide / 2).toFixed(1)} ${+(foot - size).toFixed(1)}) scale(${each.toFixed(3)} ${(size / 14).toFixed(3)})">${[...text].map((letter, i) => `<path transform="translate(${i * 13})" d="${letters[letter]}" fill="none" stroke="${colour}" stroke-width="3"${round}/>`).join('')}</g>`;
};

/* The riders */
interface Look { skin: 'skin-a' | 'skin-b'; hair: 'short' | 'long' | 'bun' | 'bob' | 'cap'; top: string; legs: string; shoes: string; skirt?: boolean; glasses?: boolean; bag?: boolean; collar?: string }
const lola: Look = { skin: 'skin-a', hair: 'bun', top: 'duster', legs: 'duster', shoes: '#8d4a2b', skirt: true, glasses: true };
const child: Look = { skin: 'skin-b', hair: 'bob', top: 'orange', legs: 'denim', shoes: '#f4f6f8', bag: true };
const ate: Look = { skin: 'skin-a', hair: 'long', top: 'teal', legs: 'denim', shoes: '#7b3f61' };
const kuya: Look = { skin: 'skin-b', hair: 'short', top: 'shirt-blue', legs: 'khaki', shoes: '#4b3a2e', collar: '#dcecfb' };
const friend: Look = { skin: 'skin-a', hair: 'short', top: 'jeep-green', legs: 'khaki', shoes: '#f4f6f8' };
const sister: Look = { skin: 'skin-a', hair: 'long', top: 'jeep-yellow', legs: 'denim', shoes: '#e2557a' };

/** A head whose middle is at 0, 0. It is 30 wide and 36 high. */
const head = ({ skin, hair, glasses }: Look) => {
  const colour = paint(hair === 'bun' ? 'grey' : 'hair'), dark = hair === 'bun' ? '#8f8d99' : '#2a201d';
  const behind = { short: '', cap: '', bun: circle(0, -19, 7.5, colour) + ellipse(0, -3, 16.5, 16, colour), long: shape('M-17-4C-18-24 18-24 17-4l3 30q-8 6-13 2V4H-7v24q-6 4-13-2z', colour), bob: shape('M-17-4C-18-23 18-23 17-4l1 13q-5 5-10 3H-8q-5 2-10-3z', colour) }[hair];
  const fringe = {
    short: shape('M-15-3c-3-22 33-23 30 0-2-4-4-7-6-9-6 3-15 3-20 1-2 2-3 5-4 8z', colour), cap: '',
    bun: shape('M-15-2c-2-22 32-22 30 0-3-7-8-11-15-12-7 1-12 5-15 12z', colour) + line('M-9-11q4-4 8-5M9-11q-4-4-8-5', '#fff', 1.2, 0.7),
    long: shape('M-15.500 0c-3-23 34-23 31 0-2-6-7-10-13-11-3 4-12 7-18 11z', colour), bob: shape('M-15.500 0c-3-22 34-22 31 0l-2-6q-13 4-27 0z', colour) + line('M-8-13q7-4 14-2', '#8a746a', 1.4, 0.7),
  }[hair];
  const eye = (x: number) => `${ellipse(x, 1, 1.9, 2.5, '#2b1c16')}${circle(x + 0.6, 0.1, 0.7, '#fff')}${line(`M${x - 3}-4.500q3-1.700 6 0`, dark, 1.3)}`;
  return `${behind}${circle(-14, 2, 3.2, paint(skin))}${circle(14, 2, 3.2, paint(skin))}${shape('M-14-4c0-18 28-18 28 0 0 12-5 20-14 20S-14 8-14-4z', paint(skin))}${ellipse(-8.5, 7, 3, 2, '#f08a72', 'fill-opacity=".45"')}${ellipse(8.5, 7, 3, 2, '#f08a72', 'fill-opacity=".45"')}${eye(-5.5)}${eye(5.5)}${line('M-1 5q1 1.200 2 0', '#9a5a36', 1.1)}${shape('M-4.500 8.500q4.500 1.500 9 0-1 5-4.500 5t-4.500-5z', '#a33c34')}${shape('M-3.700 8.900q3.700 1 7.400 0l-.5 1.300q-3.200.8-6.400 0z', '#fff')}${fringe}${glasses ? `<g fill="#fff" fill-opacity=".25" stroke="#6b4a8f" stroke-width="1.200">${circle(-5.5, 1, 4.6, '#fff')}${circle(5.5, 1, 4.6, '#fff')}</g>${line('M-1 1h2M-10 0l-4-1M10 0l4-1', '#6b4a8f', 1.2)}${line('M-10 12q-1-2 0-4M10 12q1-2 0-4', '#b97c52', 0.9, 0.7)}` : ''}`;
};
/** A limb: a thick line with a lighter one along it. */
const limb = (d: string, colour: string, light: string, thick: number) => line(d, colour, thick) + line(d, light, thick * 0.35, 0.35);
const skinOf = ({ skin }: Look) => (skin === 'skin-a' ? ['#dfa372', '#ffe0c2'] : ['#bd7d4c', '#eebd90']) as [string, string];
const sleeves: Record<string, string> = { duster: '#8d64c6', orange: '#ef8430', teal: '#2f9d90', 'shirt-blue': '#4480c6', 'jeep-green': '#2fa866', 'jeep-yellow': '#f0b322' };
type Arms = 'lap' | 'hold' | 'out';
/** Someone on a bench, seen from the front: 66 wide and 150 high. The seat is at 92. */
const sitting = (look: Look, arms: Arms = 'lap') => {
  const [bare, light] = skinOf(look), sleeve = sleeves[look.top];
  const arm = (side: 1 | -1, how: Arms) => {
    const x = 33 + side * 17;
    if (how === 'hold') return limb(`M${x} 50Q${x + side * 15} 30 ${x + side * 10} -2`, bare, light, 7) + limb(`M${x - side} 50l${side * 9}-2`, sleeve, '#fff', 11) + circle(x + side * 10, -5, 5, paint(look.skin));
    if (how === 'out') return limb(`M${x} 50L${x + side * 20} 36L${x + side * 36} 10`, bare, light, 7) + limb(`M${x - side} 50l${side * 10}-7`, sleeve, '#fff', 11) + circle(x + side * 37, 7, 5, paint(look.skin));
    return limb(`M${x} 52Q${x + side * 8} 74 ${x - side * 3} 84L${33 + side * 6} 88`, bare, light, 7) + limb(`M${x} 51q${side * 4} 7 ${side * 4} 13`, sleeve, '#fff', 11) + circle(33 + side * 6, 88, 4.6, paint(look.skin));
  };
  const legs = look.skirt
    ? `${limb('M24 124v16M42 124v16', bare, light, 8)}${shape('M13 84q20-8 40 0 6 20 3 42-23 7-46 0-3-22 3-42z', paint(look.legs))}${shape('M13 84q20-8 40 0 6 20 3 42-23 7-46 0-3-22 3-42z', 'url(#g-flowers)', 'fill-opacity=".55"')}${line('M24 98q-2 14-1 28M42 98q2 14 1 28', '#55347f', 1.6, 0.4)}`
    : `${look === child || look === friend || look === sister ? limb('M22 108v32M44 108v32', bare, light, 8) : ''}${shape(look === child || look === friend || look === sister ? 'M14 84h38q6 10 4 30-9 4-20 1l-3-12-3 12q-11 3-20-1-2-20 4-30z' : 'M14 84h38q5 10 3 56H37l-4-36-4 36H11q-2-46 3-56z', paint(look.legs))}${line('M33 90v12M17 98q5-4 10-2M39 96q5-2 10 2', '#1f2f4a', 1.4, 0.35)}`;
  const foot = (x: number) => `${shape(`M${x - 7} 148q-1-10 7-11 8 1 7 11-7 3-14 0z`, look.shoes)}${line(`M${x - 4} 143q4-2 8 0`, '#20242a', 1.2, 0.35)}`;
  return `${legs}${foot(look.skirt ? 24 : 21)}${foot(look.skirt ? 42 : 45)}${look.bag ? box(13, 44, 40, 42, 8, '#2b6f8f') : ''}${box(28, 32, 10, 12, 4, bare)}${shape('M17 46q7-6 11-6 5 5 10 0 4 0 11 6 5 20 3 42-19 6-38 0-2-22 3-42z', paint(look.top))}${look.skirt ? shape('M17 46q7-6 11-6 5 5 10 0 4 0 11 6 5 20 3 42-19 6-38 0-2-22 3-42z', 'url(#g-flowers)', 'fill-opacity=".55"') : ''}${line('M18 60q-1 12 0 22M48 60q1 12 0 22', '#20242a', 1.4, 0.18)}${look.collar ? shape('M26 40l7 9 7-9 4 3-8 11h-6l-8-11z', look.collar) + line('M33 54v30', look.collar, 1.2, 0.7) : ''}${look.bag ? line('M22 42q-2 14-1 30M44 42q2 14 1 30', '#1f5975', 4) : ''}${arm(-1, 'lap')}${arm(1, arms)}<g transform="translate(33 19)">${head(look)}</g>`;
};
/** Someone who stands, seen from the front: 66 wide and 160 high. */
const standing = (look: Look, left = 'M17 52Q9 70 11 92', right = 'M49 52q8 18 6 40') => {
  const [bare, light] = skinOf(look), sleeve = sleeves[look.top];
  const end = (d: string) => /(-?[\d.]+) ?(-?[\d.]+)$/.exec(d)!.slice(1).map(Number);
  const [lx, ly] = end(left);
  const last = end(right), from = right.includes('q') ? [49, 52] : [0, 0];
  const legs = look.skirt
    ? `${limb('M25 136v16M41 136v16', bare, light, 8)}${shape('M17 84h32q9 30 9 54-25 8-50 0 0-24 9-54z', paint(look.legs))}${shape('M17 84h32q9 30 9 54-25 8-50 0 0-24 9-54z', 'url(#g-flowers)', 'fill-opacity=".55"')}${line('M26 98q-5 20-5 40M40 98q5 20 5 40', '#55347f', 1.6, 0.35)}`
    : `${limb('M24 112v40M42 112v40', bare, light, 8.5)}${shape('M16 84h34l2 36H36l-3-16-3 16H14z', paint(look.legs))}`;
  const foot = (x: number) => shape(`M${x - 8} 158q0-9 8-9t8 9q-8 3-16 0z`, look.shoes);
  return `${legs}${foot(look.skirt ? 24 : 23)}${foot(look.skirt ? 42 : 43)}${look.bag ? box(13, 44, 40, 40, 8, '#2b6f8f') : ''}${box(28, 32, 10, 12, 4, bare)}${shape('M17 46q7-6 11-6 5 5 10 0 4 0 11 6 3 20 2 42-18 6-36 0-1-22 2-42z', paint(look.top))}${look.skirt ? shape('M17 46q7-6 11-6 5 5 10 0 4 0 11 6 3 20 2 42-18 6-36 0-1-22 2-42z', 'url(#g-flowers)', 'fill-opacity=".55"') : ''}${look.bag ? line('M22 42q-2 14-1 30M44 42q2 14 1 30', '#1f5975', 4) : ''}${limb(left, bare, light, 7)}${limb(right, bare, light, 7)}${limb('M18 50q-4 7-4 13', sleeve, '#fff', 11)}${limb('M48 50q4 7 4 13', sleeve, '#fff', 11)}${circle(lx, ly, 4.8, paint(look.skin))}${circle(from[0] + last[0], from[1] + last[1], 4.8, paint(look.skin))}<g transform="translate(33 19)">${head(look)}</g>`;
};
/** The driver from behind, with a towel on the shoulder, in the seat at the wheel: 96 wide and 186 high. */
const driver = `${line('M6 84q-8 24 4 44', '#2a2f36', 6)}${limb('M34 92Q16 104 6 104', '#bd7d4c', '#eebd90', 10)}${shape('M26 84q10-12 28-12t28 12q8 30 6 76H22q-2-48 4-76z', paint('jeep-blue'))}${limb('M30 88q-8 6-12 13', '#2a78b8', '#fff', 15)}${box(47, 56, 15, 20, 6, '#b5744a')}${shape('M34 40c0-26 40-26 40 0 0 14-6 24-20 24S34 54 34 40z', paint('hair'))}${circle(35, 44, 4, paint('skin-b'))}${circle(73, 44, 4, paint('skin-b'))}${shape('M33 36c-1-26 43-26 42 0-12 5-30 5-42 0z', paint('jeep-yellow'))}${shape('M34 32q-12-2-20 6 10 4 21 1z', '#d9920f')}${line('M54 14v22M42 18q-4 8-3 18M66 18q4 8 3 18', '#a86f0a', 1.2, 0.5)}${shape('M62 72l16 6q6 24 4 46l-16 2q2-28-4-54z', '#fdfdfb')}${line('M65 84l17-1M67 92l16-1M68 114l15-1', '#e2557a', 2)}${box(14, 126, 78, 62, 10, paint('vinyl'))}${line('M24 132h58', '#ffb0a3', 2.5, 0.7)}${line('M40 134v50M66 134v50', '#7e1715', 2, 0.55)}`;

/* Coins. They are plain, and not copies of real ones. */
const coin = (value: string, size: number, gold = false) => {
  const r = size / 2;
  return `${ellipse(r + 1, r + 4, r, r, '#2b1740', 'fill-opacity=".3"')}${circle(r, r, r, paint(gold ? 'gold' : 'silver'))}${circle(r, r, r * 0.86, 'none', `stroke="${gold ? '#a87818' : '#7f8d97'}" stroke-width="1.500" stroke-dasharray="1 3"`)}${circle(r, r, r * 0.74, paint(gold ? 'silver' : 'silver'))}${words(value, r, r + size * 0.11, size * 0.32, size * (value.length > 1 ? 0.42 : 0.18), '#33414b')}${words(value === '1' ? 'PESO' : 'PESOS', r, r + size * 0.25, size * 0.08, size * 0.26, '#33414b')}${shape(`M${size * 0.16} ${size * 0.42}a${r * 0.7} ${r * 0.7} 0 0 1 ${size * 0.26}-${size * 0.26}l2 4a${r * 0.6} ${r * 0.6} 0 0 0-${size * 0.2} ${size * 0.22}z`, '#fff', 'fill-opacity=".8"')}`;
};
const smallCoins = `${[[10, 12], [22, 15], [15, 6]].map(([x, y]) => `${ellipse(x + 0.6, y + 1.8, 9, 8.5, '#3b1f0a', 'fill-opacity=".35"')}${circle(x, y, 8.6, paint('silver'))}${circle(x, y, 6.2, 'none', 'stroke="#7f8d97"')}`).join('')}`;
/** An open hand from above, whose fingers point up. Its middle is at 0, 0. */
const palm = (skin: string, light: string, crease: string, sleeve: string) => `${ellipse(8, 30, 50, 60, paint('shade'))}${shape('M-20 26c0 30-2 60-4 96h50c-2-36-2-66 0-96z', skin)}${shape('M-32 84q35-12 70 0l8 110h-86z', paint(sleeve))}${line('M-31 92q34-10 68 0', '#20242a', 3, 0.25)}<g transform="translate(32 16) rotate(44)">${box(-10, -50, 20, 58, 10, skin)}${box(-5, -46, 9, 34, 5, light, 'fill-opacity=".5"')}</g>${[[-34, -60, 62, -9], [-17, -70, 72, -3], [1, -68, 70, 3], [18, -56, 58, 10]].map(([x, y, long, turn]) => `<g transform="rotate(${turn} ${x + 8} 0)">${box(x, y, 16, long, 8, skin)}${box(x + 4, y + 4, 7, long - 20, 4, light, 'fill-opacity=".5"')}${line(`M${x + 3} ${y + 20}q5 2 10 0M${x + 3} ${y + 38}q5 2 10 0`, crease, 1.4, 0.5)}</g>`).join('')}${shape('M-36-14C-34-24 34-24 38-10c4 20 0 42-8 52-12 9-36 9-48 0-12-12-20-36-18-56z', skin)}${ellipse(0, 12, 24, 22, light, 'fill-opacity=".45"')}${line('M-28 4q22 12 44-8M-30-6q26 2 40-14M26-2Q2 8-6 40', crease, 1.8, 0.55)}`;

/* The jeepney */
const jeepFront = (sign: string, colour: string, second: string) => `${shade(60, 128, 62, 8)}
  ${box(10, 100, 17, 28, 5, '#2a2f36')}${box(93, 100, 17, 28, 5, '#2a2f36')}
  ${shape('M14 20h92l5 50H9z', paint(colour))}${box(4, 12, 112, 10, 5, paint('chrome'))}${shape('M12 12q48-10 96 0z', paint(second))}
  ${box(18, 25, 84, 21, 4, '#fff7d6')}${box(18, 25, 84, 21, 4, 'none', 'stroke="#d33a31" stroke-width="2.500"')}${words(sign, 60, 41, 11, Math.min(74, sign.length * 12.5), '#1c2f6b')}
  ${box(17, 49, 86, 27, 4, '#22343f')}${box(20, 51, 39, 23, 3, paint('pane-glass'))}${box(61, 51, 39, 23, 3, paint('pane-glass'))}${line('M26 70l12-16M32 72l12-16M70 70l10-14', '#fff', 2.4, 0.7)}${[24, 36, 48, 60, 72, 84, 96].map((x, i) => shape(`M${x - 4} 47h8l-4 7z`, ['#ffc62e', '#e2557a', '#5fcf8b', '#fff'][i % 4])).join('')}
  ${shape('M20 76h80l8 34H12z', paint(colour))}${shape('M34 76h52l4 32H30z', paint('chrome'))}${Array.from({ length: 7 }, (_, i) => box(36 + i * 7, 84, 3.4, 20, 1.5, '#3e4d57')).join('')}
  ${circle(22, 93, 9.5, paint('chrome'))}${circle(22, 93, 7, paint('lamp'))}${circle(98, 93, 9.5, paint('chrome'))}${circle(98, 93, 7, paint('lamp'))}${circle(13, 82, 3, '#ff9d2e')}${circle(107, 82, 3, '#ff9d2e')}
  ${box(4, 108, 112, 12, 5, paint('chrome'))}${box(44, 109, 32, 10, 2, '#fff')}${line('M49 114h22', '#1c2f6b', 3)}
  ${shape('M55 76c-3-9 0-15 7-17l2 3 4 2-2 4-4 0c2 4 3 6 2 8z', paint('chrome'), 'stroke="#71848e" stroke-width=".8"')}
  ${rod('M9 62H2v8M111 62h7v8', 2.5)}${box(-3, 66, 9, 13, 3, paint('chrome'))}${box(114, 66, 9, 13, 3, paint('chrome'))}`;

const wheel = (x: number, y: number, r: number) => `${circle(x, y, r, paint('tyre'))}${circle(x, y, r * 0.16, '#4a5761')}${Array.from({ length: 6 }, (_, i) => circle(+(x + r * 0.29 * Math.cos(i * 1.047)).toFixed(1), +(y + r * 0.29 * Math.sin(i * 1.047)).toFixed(1), 1.1, '#4a5761')).join('')}`;
/** From the side, on its way to the left. */
const jeepSide = `${shade(132, 134, 134, 9)}
  ${rod('M92 12h142', 2.5)}${rod('M100 12v8M130 12v8M160 12v8M190 12v8M222 12v8', 2)}${box(134, 3, 38, 11, 3, '#c98845')}${box(176, 1, 30, 13, 3, paint('jeep-green'))}
  ${shape('M76 20h170q8 0 8 8v4H70q0-8 6-12z', paint('jeep-yellow'))}${box(68, 30, 188, 5, 2, paint('chrome'))}${Array.from({ length: 18 }, (_, i) => shape(`M${74 + i * 10} 35h10l-5 7z`, ['#dc3a31', '#fff', '#2580c6'][i % 3])).join('')}
  ${shape('M76 35h176v44H70z', '#2a3d49')}${shape('M112 42h132v34H112z', '#9fd3e6')}${shape('M112 42h132v34H112z', paint('pane-glass'))}
  ${[[138, 'hair', '#dfa372'], [170, 'grey', '#dfa372'], [205, 'hair', '#bd7d4c'], [230, 'hair', '#dfa372']].map(([x, hair, skin]) => `${ellipse(+x, 76, 12, 12, x === 170 ? paint('duster') : x === 205 ? paint('orange') : paint('teal'))}${circle(+x, 59, 8, String(skin))}${shape(`M${+x - 9} 59c-1-14 19-14 18 0-3-5-15-5-18 0z`, paint(String(hair)))}${circle(+x - 3, 60, 1.1, '#2b1c16')}${circle(+x + 3, 60, 1.1, '#2b1c16')}${line(`M${+x - 2.5} 63.500q2.500 2 5 0`, '#9a3c34', 1.1)}`).join('')}
  ${rod('M144 38v40M178 38v40M212 38v40M244 36v42', 3)}${rod('M112 70h134', 2)}
  ${shape('M80 42h26v36H74z', paint('pane-glass'))}${circle(92, 58, 7.5, '#bd7d4c')}${shape('M84 56c0-12 17-12 17 0z', paint('jeep-yellow'))}${shape('M84 56l-6 1 6-4z', '#d9920f')}${shape('M82 78q2-12 11-12t11 12z', paint('shirt-blue'))}${rod('M76 76l9-9', 2)}${rod('M108 36v44', 4)}${rod('M76 36l-7 44', 4)}
  ${shape('M12 84q2-8 12-8h46v-1h184v42H8q-2-20 4-33z', paint('jeep-red'))}${shape('M10 84q2-8 14-8h46l-2 14H9z', paint('chrome'))}
  ${shape('M112 84h142v10H112z', paint('jeep-yellow'))}${shape('M112 96h142v6H112z', paint('jeep-blue'))}${line('M112 95h142M112 103h142', '#fff', 1.4, 0.8)}${Array.from({ length: 11 }, (_, i) => shape(`M${118 + i * 12.5} 84.500l2 3.500 4 .5-3 3 .8 4-3.800-2-3.800 2 .8-4-3-3 4-.5z`, '#d33a31')).join('')}
  ${line('M110 79v36', '#7e1715', 1.6, 0.6)}${line('M72 82q-2 18 0 33', '#7e1715', 1.6, 0.6)}${box(98, 92, 8, 3, 1.5, paint('chrome'))}
  ${shape('M74 92h32v18H76z', '#fff7d6')}${words('PLAZA', 91, 105, 8, 24, '#1c2f6b')}
  ${shape('M8 117h246v6H8z', paint('chrome'))}${shape('M14 117c0-32 52-32 52 0z', paint('chrome'))}${shape('M18 120c0-28 44-28 44 0z', '#20262c')}${shape('M180 117c0-30 50-30 50 0z', paint('chrome'))}${shape('M184 120c0-26 42-26 42 0z', '#20262c')}
  ${wheel(40, 118, 17)}${wheel(205, 118, 17)}${circle(12, 92, 7, paint('chrome'))}${circle(10, 92, 5, paint('lamp'))}${box(0, 110, 14, 10, 4, paint('chrome'))}
  ${shape('M26 76c-3-7-1-13 6-15l2 3 5 2-2 4-5 0c2 2 3 4 2 6z', paint('chrome'), 'stroke="#71848e" stroke-width=".8"')}${rod('M252 78v44h10', 3)}${box(246, 120, 18, 5, 2, paint('chrome'))}${box(250, 92, 5, 9, 2, '#ff5b47')}${line('M20 80h40M118 79h130', '#fff', 1.6, 0.7)}`;
/** From behind, with the way in. 200 wide and 214 high. */
const rearBase = `${shade(100, 206, 104, 9)}${box(22, 168, 24, 38, 7, '#2a2f36')}${box(154, 168, 24, 38, 7, '#2a2f36')}
  ${shape('M12 30Q14 12 34 10h132q20 2 22 20l6 142H6z', paint('jeep-red'))}${shape('M4 26Q100-8 196 26l-2 10Q100 8 6 36z', paint('chrome'))}
  ${box(44, 15, 112, 20, 4, '#fff7d6')}${box(44, 15, 112, 20, 4, 'none', 'stroke="#1c2f6b" stroke-width="2"')}${words('PLAZA', 100, 30.500, 11, 62, '#1c2f6b')}
  ${shape('M44 42h112l8 132H36z', '#173e4f')}${shape('M78 62h44l6 62H72z', '#8fd0e6')}${shape('M78 62h44l2 20H76z', paint('pane-glass'))}${box(84, 84, 32, 16, 3, '#2a3d49')}${circle(90, 84, 6.5, '#3a2c26')}${shape('M82 83c0-11 16-11 16 0z', paint('jeep-yellow'))}
  ${shape('M44 42l34 20-6 62-36 50z', paint('cabin'))}${shape('M156 42l-34 20 6 62 36 50z', paint('cabin'))}${shape('M48 56l26 14-3 32-26 8zM152 56l-26 14 3 32 26 8z', '#bfe7f4')}${line('M60 62l-3 44M140 62l3 44', '#1f6f8f', 3)}
  ${shape('M72 124h56l36 50H36z', paint('floor'))}${line('M84 124l-16 50M100 124v50M116 124l16 50', '#54626a', 1.6, 0.6)}
  ${shape('M45 110l27-8v24l-22 34H37z', paint('vinyl-seat'))}${shape('M155 110l-27-8v24l22 34h13z', paint('vinyl-seat'))}${line('M45 112l27-9M155 112l-27-9', '#ffb0a3', 2, 0.8)}
  ${rod('M58 48l22 16M142 48l-22 16', 3.5)}`;
const rearFront = `${shape('M6 172L12 30l32 12-8 132zM194 172l-6-142-32 12 8 132z', paint('jeep-red'))}${shape('M9 104l31 4-1 14-31-2zM191 104l-31 4 1 14 31-2z', paint('jeep-yellow'))}${shape('M8 124l31 2-1 8-30-1zM192 124l-31 2 1 8 30-1z', paint('jeep-blue'))}${rod('M43 44l-7 130M157 44l7 130', 5)}
  ${box(13, 142, 16, 20, 4, paint('chrome'))}${box(16, 145, 10, 14, 3, '#ff5b47')}${box(171, 142, 16, 20, 4, paint('chrome'))}${box(174, 145, 10, 14, 3, '#ff5b47')}${box(2, 170, 196, 12, 5, paint('chrome'))}${box(56, 184, 88, 11, 4, paint('chrome'))}${line('M64 188h72M64 191h72', '#5b6a73', 1.4, 0.7)}${rod('M66 180v6M134 180v6', 4)}`;

/* The town */
const sky = box(0, 0, 400, 300, 0, paint('sky'));
const cloud = (x: number, y: number, size: number) => `<path transform="translate(${x} ${y}) scale(${size})" d="M0 20c-12 0-12-16 0-16C2-8 22-10 26 2c12-4 20 18 4 18z" fill="#fff" fill-opacity=".9"/>`;
const palmTree = (x: number, y: number, size: number) => `<g transform="translate(${x} ${y}) scale(${size})">${line('M0 0Q6-40 2-84', '#8a5b32', 7)}${line('M1-10l6 1M3-26l6 1M4-42l5 0M4-58l5 0', '#5f3b1c', 1.6, 0.6)}${[-170, -140, -100, -60, -25, 5, 190].map((turn) => `<path transform="translate(2 -84) rotate(${turn})" d="M0 0q22-12 46 5-24-2-46-5z" fill="${paint('leaf')}"/>`).join('')}${circle(-2, -80, 4, '#a8702f')}${circle(6, -79, 4, '#8a5b32')}</g>`;
const tree = (x: number, y: number, size: number) => `<g transform="translate(${x} ${y}) scale(${size})">${line('M0 0v-34', '#7a4f2a', 9)}${circle(-17, -44, 20, '#4f9c4a')}${circle(16, -44, 21, '#3f8c40')}${circle(0, -62, 24, '#62b054')}${circle(-7, -68, 9, '#8fd070', 'fill-opacity=".7"')}</g>`;
const church = `${shape('M128 84l72-50 72 50v126H128z', paint('stone'))}${shape('M120 88l80-58 80 58-8 6-72-52-72 52z', paint('roof'))}${box(276, 34, 50, 176, 0, paint('stone'))}${shape('M270 36l31-34 31 34z', paint('roof'))}${line('M301 3v-16M295-8h12', '#6d4a22', 3)}${line('M200 31V16M194 21h12', '#6d4a22', 3)}
  ${shape('M290 72v-14q11-14 22 0v14z', '#5b4a3a')}${shape('M294 70q1-12 7-12t7 12z', paint('gold'))}${box(276, 78, 50, 5, 1, '#c9a669')}${box(276, 130, 50, 5, 1, '#c9a669')}${shape('M292 118v-14q9-11 18 0v14z', '#6a8fa3')}
  ${shape('M178 210v-48q22-28 44 0v48z', '#7a4a1e')}${line('M200 150v60', '#4f2d0f', 2)}${circle(189, 184, 2, '#f2cf62')}${circle(211, 184, 2, '#f2cf62')}${circle(200, 102, 16, '#c9a669')}${circle(200, 102, 13, '#6fb7d6')}${line('M200 89v26M187 102h26M191 93l18 18M209 93l-18 18', '#fff3da', 1.8)}${[146, 240].map((x) => shape(`M${x} 192v-34q7-11 14 0v34z`, '#6a8fa3')).join('')}${[132, 168, 226, 264].map((x) => box(x, 92, 6, 118, 1, '#fff', 'fill-opacity=".55"')).join('')}${box(120, 204, 212, 8, 1, '#c9a669')}`;
const wires = (y: number) => line(`M0 ${y}q100 18 200 0t200 0M0 ${y + 8}q100 20 200 0t200 0`, '#3a3f46', 1.2, 0.6);
const shop = (x: number, y: number) => `<g transform="translate(${x} ${y})">${box(0, 20, 112, 90, 2, '#7fc6b8')}${shape('M-6 22l8-18h108l8 18z', paint('roof'))}${box(8, 34, 62, 44, 2, '#4f3a26')}${line('M8 50h62M8 64h62', '#8a5b32', 2)}${[12, 21, 30, 39, 48, 57].map((at, i) => box(at, 38, 7, 11, 1.5, ['#e2557a', '#ffc62e', '#5fcf8b', '#55b4ee'][i % 4]) + box(at, 53, 7, 10, 1.5, ['#55b4ee', '#fff', '#ff8a3c', '#e2557a'][i % 4])).join('')}${line('M12 34v8M20 34v11M28 34v7M58 34v10', '#ffc62e', 3)}${box(4, 78, 70, 7, 2, paint('wood'))}${box(82, 42, 22, 68, 2, paint('wood-dark'))}${circle(87, 78, 2, '#ffd98a')}${[0, 1, 2, 3, 4, 5, 6].map((i) => shape(`M${-4 + i * 17} 22h17q-1 9-8.500 9T${-4 + i * 17} 22z`, i % 2 ? '#fff' : '#dc3a31')).join('')}</g>`;
const house = (x: number, y: number, wall: string) => `<g transform="translate(${x} ${y})">${box(0, 20, 92, 90, 2, wall)}${shape('M-8 24L46-8l54 32z', paint('roof'))}${box(12, 42, 28, 26, 2, '#fff')}${box(15, 45, 22, 20, 1, '#6a9cb3')}${line('M26 45v20M15 55h22', '#fff', 2)}${box(56, 50, 22, 60, 2, paint('wood-dark'))}${box(10, 69, 32, 6, 2, paint('wood'))}${circle(18, 67, 5, '#62b054')}${circle(26, 66, 5, '#e2557a')}${circle(34, 67, 5, '#62b054')}</g>`;
/** Small flags across the street, as at a fiesta. */
const flags = (y: number) => `${line(`M0 ${y}q100 30 200 4t200-4`, '#fff', 1.4, 0.9)}${Array.from({ length: 16 }, (_, i) => { const x = 8 + i * 25, t = x / 400, drop = 26 * Math.sin(Math.PI * Math.min(1, t * 2)) * (t < 0.5 ? 0.62 : 0) + (t >= 0.5 ? -4 * Math.sin(Math.PI * (t * 2 - 1)) + 3 : 2); return shape(`M${x} ${(y + drop).toFixed(1)}h14l-7 15z`, ['#dc3a31', '#ffc62e', '#2580c6', '#249a5b', '#e2557a'][i % 5]); }).join('')}`;
const ground = `${box(0, 196, 400, 30, 0, paint('walk'))}${line('M50 197l-8 28M120 197l-6 28M200 197v28M280 197l6 28M350 197l8 28', '#a8926a', 1.2, 0.5)}${box(0, 222, 400, 7, 0, '#f5ecd8')}${box(0, 228, 400, 72, 0, paint('road'))}${box(0, 228, 400, 5, 0, '#3a3f46', 'fill-opacity=".35"')}`;
/** The side of the road where people wait and get off. */
const kerb = `${box(0, 274, 400, 6, 0, '#f5ecd8')}${box(0, 279, 400, 21, 0, paint('walk'))}${line('M60 280l-8 20M160 280l-4 20M250 280l4 20M344 280l8 20', '#a8926a', 1.2, 0.5)}`;
const street = `${sky}${cloud(40, 30, 1.3)}${cloud(300, 18, 1)}${palmTree(128, 200, 1.5)}${palmTree(286, 200, 1.3)}${house(4, 88, '#f6d68c')}${shop(150, 88)}${house(300, 88, '#a8cfe8')}${tree(118, 200, 0.8)}${wires(46)}${ground}`;

/** What goes by behind the window, 300 by 190. */
const view = (art: string) => `<svg width="300" height="184" viewBox="50 56 300 184">${art}</svg>`;
const field = `${sky}${cloud(80, 76, 1.5)}${cloud(260, 62, 1.1)}`;
const verge = `${box(0, 206, 400, 50, 0, paint('grass'))}${box(0, 232, 400, 20, 0, paint('road'))}`;
const stall = (x: number, colour: string, goods: string[]) => `<g transform="translate(${x} 120)">${rod('M4 20v80M84 20v80', 3)}${shape('M-4 22l10-20h76l10 20z', colour)}${shape('M14 2h12l-4 20H8zM40 2h10v20H38zM64 2h12l6 20H68z', '#fff', 'fill-opacity=".8"')}${box(0, 62, 88, 36, 2, paint('wood'))}${goods.map((fruit, i) => Array.from({ length: 3 }, (_, n) => circle(12 + i * 28 + n * 9, 59 - (n % 2) * 5, 6, fruit)).join('')).join('')}</g>`;
/** A carabao that grazes, with a white bird on its back. */
const carabao = `<g transform="translate(176 158)">${line('M14 38v20M26 40v18M58 40v18M69 38v20', '#474b53', 7)}${line('M8 20Q0 30 4 42', '#474b53', 2.5)}${shape('M6 26q2-14 20-14 22-4 42 2 12 4 10 20-4 14-20 13H24Q6 46 6 26z', '#686d76')}${shape('M12 20q20-9 50-3-26 0-50 3z', '#8d929b')}${shape('M70 16q12-6 20 2 8 8 8 20-2 7-9 6-6-1-9-10-8-4-10-18z', '#5d626b')}${ellipse(92, 40, 6, 5, '#8d929b')}${circle(86, 24, 1.6, '#16181b')}${line('M78 15Q64 4 76-6M86 15q16-6 10-18', '#2c2f35', 4.5)}${line('M76 20l-8 3', '#474b53', 5)}${shape('M36 11q0-9 8-10 1-7 6-6l4 2-5 1q2 10-5 13z', '#fff')}${line('M41 12v4M44 12v4', '#e09a12', 1.2)}</g>`;
const hills = shape('M0 210V150q60-50 130-14 60-46 140-6 60-30 130 10v70z', '#8cc48a') + shape('M0 210v-30q90-40 190-8t210-10v48z', '#6fb26a');

/* Inside */
const rail = rod('M0 40h400', 5) + [60, 130, 200, 270, 340].map((x) => rod(`M${x} 26v14`, 3)).join('');
const inside = `${box(0, 0, 400, 300, 0, paint('cabin'))}${box(0, 0, 400, 26, 0, paint('jeep-yellow'))}${Array.from({ length: 21 }, (_, i) => shape(`M${i * 20} 26h20l-10 12z`, ['#dc3a31', '#fff', '#249a5b', '#e2557a'][i % 4])).join('')}${line('M0 26h400', '#a86f0a', 1.6, 0.6)}
  <svg x="124" y="54" width="224" height="92" viewBox="124 108 224 92">${drawn('street-far')}</svg>${box(124, 54, 224, 92, 4, 'none', 'stroke="#14506a" stroke-width="5"')}${[196, 270].map((x) => box(x, 54, 6, 92, 0, '#14506a')).join('')}${rod('M124 128h224', 3.5)}${shape('M132 60h30l-36 78v-70z', '#fff', 'fill-opacity=".16"')}
  <svg x="0" y="54" width="106" height="110" viewBox="0 100 106 110">${drawn('street-far')}</svg>${box(-4, 54, 110, 110, 4, 'none', 'stroke="#14506a" stroke-width="5"')}${box(0, 164, 110, 22, 3, '#2a3d49')}${circle(20, 175, 6, '#dfe8ec')}${circle(38, 175, 6, '#dfe8ec')}${line('M20 175l3-4M38 175l-3-3', '#dc3a31', 1.6)}
  ${box(74, 168, 40, 92, 9, paint('vinyl'))}${box(70, 222, 46, 22, 7, paint('vinyl-seat'))}${line('M80 174h28', '#ffb0a3', 2.5, 0.7)}${box(122, 150, 232, 58, 9, paint('vinyl'))}${Array.from({ length: 4 }, (_, i) => line(`M${168 + i * 46} 154v50`, '#7e1715', 2, 0.55)).join('')}${line('M130 155h216', '#ffb0a3', 2.5, 0.7)}${box(118, 204, 240, 22, 8, paint('vinyl-seat'))}${box(122, 224, 232, 30, 2, '#14506a')}${Array.from({ length: 8 }, (_, i) => box(130 + i * 28, 230, 20, 18, 3, '#1f6f8f')).join('')}
  ${box(0, 252, 400, 48, 0, paint('floor'))}${line('M0 264h400M0 278h400M0 292h400', '#54626a', 1.4, 0.45)}${rail}
  ${shape('M362 46h38v254h-46z', '#cdeefa')}${shape('M362 46h38v130h-38z', paint('sky'))}${shape('M360 176h40v124h-46z', paint('road'))}${shape('M352 262h48v16h-50z', paint('chrome'))}${line('M358 267h40M357 272h42', '#5b6a73', 1.4, 0.6)}${rod('M360 40v222', 6)}${rod('M382 40v130', 4)}`;
/** A rider on the bench, in the right place and size. */
const seated = (name: string, x: number, size = 1) => put(name, x - 33 * size, 210 - 92 * size, size);
const frontRow = `${put('driver', -14, 104)}`;
/** Close to the window, with room for it in the middle: 50 to 350, and 40 to 230. */
const byWindow = `${box(0, 0, 400, 300, 0, paint('cabin'))}${box(0, 0, 400, 16, 0, paint('jeep-yellow'))}${Array.from({ length: 14 }, (_, i) => shape(`M${i * 30 - 10} 16h30l-15 17z`, ['#dc3a31', '#fff', '#249a5b', '#e2557a'][i % 4])).join('')}${box(38, 34, 324, 208, 14, '#14506a')}${box(44, 40, 312, 196, 10, paint('chrome'))}${box(50, 46, 300, 184, 2, '#22343f')}${[[44, 40], [356, 40], [44, 236], [356, 236]].map(([x, y]) => circle(x, y, 4, '#71848e')).join('')}${box(0, 254, 400, 60, 12, paint('vinyl'))}${line('M0 260h400', '#ffb0a3', 3, 0.7)}${[80, 160, 240, 320].map((x) => line(`M${x} 262v40`, '#7e1715', 2, 0.5)).join('')}`;

export const parts: Record<string, string> = {
  lola: sitting(lola), child: sitting(child), ate: sitting(ate), kuya: sitting(kuya), driver, 'small-coins': smallCoins,
  'rear-base': rearBase, 'rear-front': rearFront, 'street-far': street,
  'palm-a': palm('#e6ac7b', '#fbdcbd', '#a86a42', 'teal'), 'palm-b': palm('#c98a58', '#eabf95', '#8d5630', 'shirt-blue'),
};
const sat = (name: string, size = 1): Drawing => ({ w: 66 * size, h: 150 * size, art: put(name, 0, 0, size) });
/** A place to sit, for a tap. */
const spot = `${circle(28, 28, 26, '#fff', 'fill-opacity=".9"')}${circle(28, 28, 25, 'none', 'stroke="#08714a" stroke-width="3.500" stroke-dasharray="7 6"')}${line('M28 14v20M19 27l9 9 9-9', '#08714a', 5)}${line('M17 43h22', '#08714a', 4)}`;
const small = 0.8;

export const drawings: Record<string, Drawing> = {
  'jeep-plaza': { w: 120, h: 134, art: jeepFront('PLAZA', 'jeep-red', 'jeep-yellow') },
  'jeep-market': { w: 120, h: 134, art: jeepFront('MARKET', 'jeep-blue', 'jeep-yellow') },
  'jeep-pier': { w: 120, h: 134, art: jeepFront('PIER', 'jeep-green', 'jeep-red') },
  'jeep-rear': { w: 200, h: 212, art: drawn('rear-base') + drawn('rear-front') },
  'jeep-rear-full': { w: 200, h: 212, art: `${drawn('rear-base')}${put('lola', 40, 62, 0.74)}${put('child', 112, 82, 0.62)}${drawn('rear-front')}` },
  'jeep-side': { w: 224, h: 119, art: `<g transform="scale(.85)">${jeepSide}</g>` },
  'lola-and-child': { w: 112, h: 160, art: `${shade(56, 154, 54, 7)}${standing(lola, 'M17 52Q9 70 11 92', 'M49 52q10 20 13 46')}<g transform="translate(50 34) scale(.78)">${standing(child, 'M17 52Q10 66 15 82', 'M49 52q8 18 6 40')}</g>` },
  'lola-and-child-wave': { w: 124, h: 160, art: `${shade(56, 154, 54, 7)}${standing(lola, 'M17 52Q9 70 11 92', 'M49 52q10 20 13 46')}<g transform="translate(50 34) scale(.78)">${standing(child, 'M17 52Q10 66 15 82', 'M49 52q20-8 24-34')}</g>` },
  spot: { w: 56, h: 56, art: spot },
  'child-seated': sat('child', small),
  lola: sat('lola'), child: sat('child', small), ate: sat('ate'), kuya: sat('kuya'),
  driver: { w: 96, h: 186, art: drawn('driver') },
  'child-holding': { w: 66, h: 124, art: `<g transform="translate(0 4) scale(${small})">${sitting(child, 'hold')}</g>` },
  'child-arm-out': { w: 82, h: 124, art: `<g transform="translate(0 4) scale(${small})">${sitting(friend, 'out')}</g>` },
  'child-standing': { w: 56, h: 128, art: `${shade(27, 125, 24, 4)}<g transform="scale(${small})">${standing(sister, 'M17 52Q9 70 11 92', 'M49 52q16-4 22-22')}</g>` },
  'coin-twenty': { w: 78, h: 82, art: coin('20', 78, true) },
  'coin-ten': { w: 72, h: 76, art: coin('10', 72) },
  'coin-five': { w: 66, h: 70, art: coin('5', 66) },
  'coin-one': { w: 58, h: 62, art: coin('1', 58) },
  fare: { w: 32, h: 26, art: drawn('small-coins') },
  'coins-to-pass': { w: 76, h: 60, art: put('small-coins', 0, 0, 2.3) },
  'open-hand': { w: 190, h: 130, art: `<g transform="translate(112 66) rotate(78)">${drawn('palm-b')}</g>` },
  'open-hand-coins': { w: 190, h: 130, art: `<g transform="translate(112 66) rotate(78)">${drawn('palm-b')}</g>${put('small-coins', 70, 36, 2.3)}` },
  'window-misty': { w: 300, h: 184, art: `${drawn('view-field')}${box(0, 0, 300, 184, 0, paint('mist'), 'fill-opacity=".93"')}${Array.from({ length: 46 }, (_, i) => { const x = (i * 67) % 292 + 4, y = (i * 41) % 172 + 6, r = 2 + (i % 4); return ellipse(x, y, r, r * 1.25, '#fff', 'stroke="#9db6c1" stroke-width="1"'); }).join('')}${line('M40 20v36M104 70v44M180 24v30M236 90v48M272 16v24M140 130v36', '#a9c2cd', 3, 0.7)}` },
  'window-clear': { w: 300, h: 184, art: `${drawn('view-field')}${shape('M20 0h44L0 120V40zM90 0h16L0 184h-10z', '#fff', 'fill-opacity=".22"')}` },
  'view-field': { w: 300, h: 184, art: view(`${field}${hills}${palmTree(110, 214, 1.1)}${palmTree(300, 216, 1.3)}${shape('M0 206h400v50H0z', paint('grass'))}${line('M0 214h400M0 222h400', '#4d8f3f', 2, 0.5)}${carabao}${box(0, 232, 400, 20, 0, paint('road'))}`) },
  'view-market': { w: 300, h: 184, art: view(`${field}${hills}${tree(80, 214, 1.1)}${tree(330, 212, 1)}${verge}${stall(62, '#dc3a31', ['#ffb938', '#e2493f', '#5fb765'])}${stall(164, '#2580c6', ['#5fb765', '#ffe98a', '#ff8a3c'])}${stall(266, '#249a5b', ['#e2493f', '#9a61c8', '#ffb938'])}`) },
  'view-school': { w: 300, h: 184, art: view(`${field}${palmTree(70, 210, 1.2)}${box(96, 120, 210, 90, 2, '#fff1c9')}${shape('M84 124l16-26h202l16 26z', paint('jeep-green'))}${[112, 152, 222, 262].map((x) => box(x, 142, 28, 28, 2, '#fff') + box(x + 3, 145, 22, 22, 1, '#6a9cb3') + line(`M${x + 14} 145v22`, '#fff', 2)).join('')}${box(188, 146, 26, 64, 2, paint('wood-dark'))}${box(160, 102, 82, 17, 3, '#fff')}${words('SCHOOL', 201, 115.500, 10, 62, '#14683b')}${verge}${rod('M330 212V84', 3)}${shape('M331 86h34v11h-34z', '#2580c6')}${shape('M331 97h34v11h-34z', '#dc3a31')}${shape('M331 86l15 11-15 11z', '#fff')}`) },
  'view-church': { w: 300, h: 184, art: view(`${field}${tree(84, 212, 1.1)}${palmTree(346, 212, 0.9)}<g transform="translate(-4 54) scale(.76)"><g transform="translate(44 0)">${church}</g></g>${verge}`) },
};

export const places = {
  /** A street with a shop, seen from the other side of the road. */
  street: `${drawn('street-far')}${line('M10 250h44M104 250h44M198 250h44M292 250h44', '#fff', 4, 0.55)}${kerb}${box(0, 0, 400, 300, 0, paint('corners'))}`,
  /** Inside the jeepney. The driver's end is on the left, and the way out on the right. */
  jeepney: inside,
  /** The same, with riders, and room for one beside Lola. */
  riders: `${drawn('jeepney')}${frontRow}${seated('kuya', 150)}${seated('ate', 207)}${seated('lola', 263)}`,
  /** Lola's lap, from above. */
  lap: `${box(0, 0, 400, 300, 0, 'url(#g-flowers)')}${shape('M0 0h400v300H0z', '#2b1740', 'fill-opacity=".12"')}${line('M60 0q-20 150 10 300M210 0q14 150-6 300M350 0q-20 160 8 300', '#3d2268', 9, 0.22)}${ellipse(206, 64, 96, 60, paint('shade'))}${shape('M118 46q82-34 164 0 22 62-10 82-72 22-144 0-32-20-10-82z', paint('jeep-red'))}${shape('M126 52q74-28 148 0-74 22-148 0z', '#5f1210')}${line('M118 46q82-34 164 0M126 54q74 24 148 0', '#f2cf62', 5)}${circle(196, 30, 7, paint('gold'))}${circle(208, 30, 7, paint('gold'))}${line('M134 84q66 18 132 0', '#ffb0a3', 2.5, 0.6)}${box(0, 0, 400, 300, 0, paint('corners'))}`,
  /** Close to the hands of two riders. */
  hands: `${box(0, 0, 400, 300, 0, paint('vinyl'))}${[70, 150, 230, 310, 390].map((x) => line(`M${x} 0v300`, '#7e1715', 3, 0.45)).join('')}${box(0, 228, 400, 72, 0, paint('vinyl-seat'))}${line('M0 232h400', '#ffb0a3', 3, 0.7)}${ellipse(210, 100, 210, 110, paint('shine'), 'fill-opacity=".22"')}<g transform="translate(296 156) rotate(-80)">${drawn('palm-a')}</g>${box(0, 0, 400, 300, 0, paint('corners'))}`,
  window: byWindow,
  /** The plaza with its church. */
  plaza: `${sky}${cloud(30, 40, 1.4)}${cloud(200, 12, 1)}<g transform="translate(66 14) scale(.92)">${church}</g>${tree(40, 206, 1.3)}${tree(112, 204, 0.9)}${palmTree(384, 206, 1.4)}${flags(22)}${ground}${kerb}${box(0, 0, 400, 300, 0, paint('corners'))}`,
};

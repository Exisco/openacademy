/**
 * Line pictures for lessons, drawn from one short line of text so teachers never
 * upload images and pages stay light. Every picture prints in black and white.
 *
 *   ```picture
 *   count mango 5
 *   ```
 */
import type { Language } from '../curriculum/levels';

const INK = '#0c1b33';
const TINT = 'var(--picture-fill, #ffd15c)';
const attrs = `fill="${TINT}" stroke="${INK}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"`;

/** Each object is drawn in a 48 by 48 box. */
const objects = {
  mango: { en: ['mango', 'mangoes'], fil: 'mangga', art: '<path d="M30 11c9 4 13 14 8 22-5 9-17 11-25 6C5 34 5 25 11 20c6-6 11-13 19-9z"/><path d="M30 11c0-4 2-6 5-7M31 9c4-3 8-3 11-1-3 3-7 4-11 1z"/>' },
  egg: { en: ['egg', 'eggs'], fil: 'itlog', art: '<path d="M24 5c8 0 14 13 14 22 0 10-6 16-14 16S10 37 10 27C10 18 16 5 24 5z"/>' },
  fish: { en: ['fish', 'fish'], fil: 'isda', art: '<path d="M4 24c6-11 20-14 30-3l9-8v22l-9-8C24 38 10 35 4 24z"/><circle cx="13" cy="22" r="1.5" fill="#0c1b33"/><path d="M20 17c3 4 3 10 0 14" fill="none"/>' },
  star: { en: ['star', 'stars'], fil: 'bituin', art: '<path d="m24 5 6 12 13 2-9.500 9.500 2 13.500-11.500-6-11.500 6 2-13.500L5 19l13-2z"/>' },
  ball: { en: ['ball', 'balls'], fil: 'bola', art: '<circle cx="24" cy="24" r="18"/><path d="M6 24h36M24 6v36M11 11c7 7 7 19 0 26M37 11c-7 7-7 19 0 26" fill="none"/>' },
  house: { en: ['house', 'houses'], fil: 'bahay', art: '<path d="M9 22v20h30V22"/><path d="M4 24 24 6l20 18z"/><path d="M20 42V30h8v12"/>' },
  tree: { en: ['tree', 'trees'], fil: 'puno', art: '<path d="M21 28h6l2 16H19z"/><path d="M24 4c7 0 10 4 10 8 5 1 7 5 6 9-1 5-5 8-10 8H18c-5 0-9-3-10-8-1-4 1-8 6-9 0-4 3-8 10-8z"/>' },
  sun: { en: ['sun', 'suns'], fil: 'araw', art: '<circle cx="24" cy="24" r="10"/><path d="M24 4v5M24 39v5M4 24h5M39 24h5M10 10l3 3M35 35l3 3M10 38l3-3M35 13l3-3"/>' },
  umbrella: { en: ['umbrella', 'umbrellas'], fil: 'payong', art: '<path d="M4 25C5 13 13 7 24 7s19 6 20 18c-4-4-9-4-13 0-4-4-10-4-14 0-4-4-9-4-13 0z"/><path d="M24 23v15c0 6-8 6-8 0" fill="none"/><path d="M24 7V4"/>' },
} as const;

type ObjectName = keyof typeof objects;

const shapes = {
  triangle: '<path d="M24 6 44 42H4z"/>',
  'triangle-turned': '<path d="M6 8 42 20 14 42z"/>',
  square: '<path d="M8 8h32v32H8z"/>',
  'square-turned': '<path d="M24 3 45 24 24 45 3 24z"/>',
  rectangle: '<path d="M2 13h44v22H2z"/>',
  'rectangle-tall': '<path d="M14 2h20v44H14z"/>',
  circle: '<circle cx="24" cy="24" r="20"/>',
} as const;

type ShapeName = keyof typeof shapes;

export class PictureError extends Error {}

const escape = (s: string) =>
  s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

const at = (x: number, y: number, art: string) => `<g transform="translate(${x} ${y})" ${attrs}>${art}</g>`;

const text = (x: number, y: number, s: string, size = 22) =>
  `<text x="${x}" y="${y}" text-anchor="middle" font-family="Andika, sans-serif" font-size="${size}" fill="${INK}">${escape(s)}</text>`;

const svg = (w: number, h: number, label: string, body: string) =>
  `<div class="picture"><svg viewBox="0 0 ${w} ${h}" style="max-width:${w * 1.25}px" role="img" aria-label="${escape(label)}">${body}</svg></div>`;

function objectName(word: string | undefined): ObjectName {
  if (word && Object.hasOwn(objects, word)) return word as ObjectName;
  throw new PictureError(`Unknown object "${word ?? ''}". Use one of: ${Object.keys(objects).join(', ')}.`);
}

function amount(word: string | undefined, min = 1, max = 20): number {
  const n = Number(word);
  if (!Number.isInteger(n) || n < min || n > max)
    throw new PictureError(`"${word ?? ''}" must be a whole number from ${min} to ${max}.`);
  return n;
}

function named(name: ObjectName, n: number, lang: Language) {
  const o = objects[name];
  return lang === 'fil' ? `${n} ${o.fil}` : `${n} ${o.en[n === 1 ? 0 : 1]}`;
}

/** Rows of five, always five wide, so objects stay the same size and sets compare fairly. */
function group(name: ObjectName, n: number, crossed = 0) {
  const step = 54;
  let body = '';
  for (let i = 0; i < n; i++) {
    const x = (i % 5) * step + 3;
    const y = Math.floor(i / 5) * step + 3;
    body += at(x, y, objects[name].art);
    if (i >= n - crossed) body += `<path d="M${x + 3} ${y + 45} ${x + 45} ${y + 3}" stroke="${INK}" stroke-width="3.5"/>`;
  }
  return { body, w: 5 * step, h: Math.ceil(n / 5) * step };
}

export function renderPicture(source: string, lang: Language): string {
  const [kind, ...args] = source.trim().split(/\s+/);

  switch (kind) {
    case 'count': {
      const name = objectName(args[0]);
      const n = amount(args[1]);
      const g = group(name, n);
      return svg(g.w, g.h, named(name, n, lang), g.body);
    }
    case 'takeaway': {
      const name = objectName(args[0]);
      const n = amount(args[1]);
      const gone = amount(args[2], 1, n);
      const g = group(name, n, gone);
      const label = lang === 'fil' ? `${named(name, n, lang)}, ${gone} ang may guhit` : `${named(name, n, lang)}, ${gone} crossed out`;
      return svg(g.w, g.h, label, g.body);
    }
    case 'groups': {
      const name = objectName(args[0]);
      const a = amount(args[1]);
      const b = amount(args[2]);
      const left = group(name, a);
      const right = group(name, b);
      const h = Math.max(left.h, right.h);
      const lw = left.w + 12;
      const rw = right.w + 12;
      const box = (x: number, w: number, inner: string) =>
        `<rect x="${x + 1}" y="1" width="${w - 2}" height="${h + 10}" fill="none" stroke="${INK}" stroke-width="1.5" stroke-dasharray="5 4"/><g transform="translate(${x + 6} 6)">${inner}</g>`;
      const and = lang === 'fil' ? 'at' : 'and';
      return svg(lw + rw + 24, h + 12, `${named(name, a, lang)} ${and} ${named(name, b, lang)}`, box(0, lw, left.body) + box(lw + 24, rw, right.body));
    }
    case 'shapes': {
      if (!args.length) throw new PictureError('Name at least one shape.');
      const names = args.map((a) => {
        if (!Object.hasOwn(shapes, a)) throw new PictureError(`Unknown shape "${a}". Use one of: ${Object.keys(shapes).join(', ')}.`);
        return a as ShapeName;
      });
      const lettered = names.length > 1;
      const body = names
        .map((n, i) => at(i * 66 + 9, 3, shapes[n]) + (lettered ? text(i * 66 + 33, 76, String.fromCharCode(65 + i), 18) : ''))
        .join('');
      const label = names.map((n, i) => (lettered ? `${String.fromCharCode(65 + i)}: ` : '') + n.replace('-', ', ')).join('; ');
      return svg(names.length * 66, lettered ? 84 : 54, label, body);
    }
    case 'words': {
      const names = args.map(objectName);
      if (!names.length) throw new PictureError('Name at least one object.');
      const word = (n: ObjectName) => (lang === 'fil' ? objects[n].fil : objects[n].en[0]);
      const body = names.map((n, i) => at(i * 104 + 28, 3, objects[n].art) + text(i * 104 + 52, 78, word(n), 20)).join('');
      return svg(names.length * 104, 88, names.map(word).join(', '), body);
    }
    case 'coins': {
      // Plain circles with the value, not copies of real coins: coins 10 5 1
      const values = args.map((a) => {
        if (!['1', '5', '10', '20'].includes(a)) throw new PictureError(`"${a}" is not a peso coin. Use 1, 5, 10 or 20.`);
        return a;
      });
      if (!values.length || values.length > 6) throw new PictureError('Name 1 to 6 coins, for example: coins 10 5 1');
      const word = (v: string) => (lang === 'fil' ? 'piso' : v === '1' ? 'peso' : 'pesos');
      const body = values.map((v, i) => at(i * 66 + 9, 3, shapes.circle) + text(i * 66 + 33, 35, v) + text(i * 66 + 33, 74, word(v), 18)).join('');
      return svg(values.length * 66, 84, values.map((v) => `${v} ${word(v)}`).join(', '), body);
    }
    case 'boxes': {
      // One box per syllable: boxes ba-hay
      const syllables = (args[0] ?? '').split('-').filter(Boolean);
      if (!syllables.length) throw new PictureError('Write a word with dashes, for example ba-hay.');
      const body = syllables
        .map((s, i) => `<rect x="${i * 88 + 2}" y="2" width="80" height="48" fill="${TINT}" stroke="${INK}" stroke-width="2"/>${text(i * 88 + 42, 34, s, 24)}`)
        .join('');
      return svg(syllables.length * 88, 52, syllables.join(', '), body);
    }
    case 'chart': {
      const from = amount(args[0], 1, 100);
      const to = amount(args[1], from, 100);
      const first = Math.floor((from - 1) / 10);
      let body = '';
      for (let n = from; n <= to; n++) {
        const x = ((n - 1) % 10) * 44 + 1;
        const y = (Math.floor((n - 1) / 10) - first) * 40 + 1;
        body += `<rect x="${x}" y="${y}" width="44" height="40" fill="${n % 10 === 0 ? TINT : 'none'}" stroke="${INK}"/>${text(x + 22, y + 28, String(n), 21)}`;
      }
      const rows = Math.floor((to - 1) / 10) - first + 1;
      return svg(442, rows * 40 + 2, lang === 'fil' ? `Mga bilang ${from} hanggang ${to}` : `Numbers ${from} to ${to}`, body);
    }
    case 'jumps': {
      // Skip counting on a number line: jumps <step> <last number>
      const step = amount(args[0], 1, 100);
      const last = amount(args[1], step, 1000);
      const n = last / step;
      if (!Number.isInteger(n) || n > 10) throw new PictureError(`Make up to 10 equal jumps, for example jumps 5 30.`);
      const gap = 56;
      let body = `<path d="M10 46H${n * gap + 46}" stroke="${INK}" stroke-width="2"/>`;
      for (let i = 0; i <= n; i++) {
        const x = i * gap + 28;
        body += `<path d="M${x} 40v12" stroke="${INK}" stroke-width="2"/>${text(x, 76, String(i * step), 19)}`;
        if (i < n) body += `<path d="M${x} 38Q${x + gap / 2} 4 ${x + gap} 38" fill="none" stroke="${INK}" stroke-width="2"/><path d="m${x + gap - 9} 30 9 8 1-12" fill="none" stroke="${INK}" stroke-width="2"/>`;
      }
      const numbers = Array.from({ length: n + 1 }, (_, i) => i * step).join(', ');
      return svg(n * gap + 56, 84, lang === 'fil' ? `Pagtalon sa mga bilang: ${numbers}` : `Jumps on a number line: ${numbers}`, body);
    }
    case 'tiles': {
      const rows = amount(args[0], 1, 10);
      const across = amount(args[1], 1, 10);
      let body = '';
      for (let r = 0; r < rows; r++)
        for (let c = 0; c < across; c++) body += `<rect x="${c * 34 + 1}" y="${r * 34 + 1}" width="34" height="34" fill="${TINT}" stroke="${INK}" stroke-width="1.5"/>`;
      const label = lang === 'fil' ? `${rows} hanay na may tig-${across} tisa` : `${rows} rows of ${across} square tiles`;
      return svg(across * 34 + 2, rows * 34 + 2, label, body);
    }
    case 'angles': {
      if (!args.length || args.length > 4) throw new PictureError('Give one to four angles in degrees, for example angles 90 45.');
      const lettered = args.length > 1;
      const body = args
        .map((arg, i) => {
          const degrees = amount(arg, 10, 170);
          const rad = (degrees * Math.PI) / 180;
          const [x, y] = [i * 130 + 60, 78];
          const point = (r: number, a = rad) => `${(x + r * Math.cos(a)).toFixed(1)} ${(y - r * Math.sin(a)).toFixed(1)}`;
          const mark = degrees === 90 ? `M${x + 14} ${y}v-14h-14` : `M${x + 20} ${y}A20 20 0 0 0 ${point(20)}`;
          return `<path d="M${x + 56} ${y}H${x}L${point(62)}" fill="none" stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/><path d="${mark}" fill="none" stroke="${INK}" stroke-width="2"/>${lettered ? text(x, y + 26, String.fromCharCode(65 + i), 18) : ''}`;
        })
        .join('');
      const names = args.map((a, i) => (lettered ? `${String.fromCharCode(65 + i)}: ` : '') + (lang === 'fil' ? `anggulong ${a} digri` : `${a}-degree angle`));
      return svg(args.length * 130, lettered ? 112 : 88, names.join('; '), body);
    }
    case 'plant': {
      // plant: parts named. plant letters: A to D, for questions.
      const letters = args[0] === 'letters';
      if (args.length && !letters) throw new PictureError('Write plant, or plant letters to hide the names.');
      const names = letters ? ['A', 'B', 'C', 'D'] : lang === 'fil' ? ['bulaklak', 'dahon', 'tangkay', 'ugat'] : ['flower', 'leaf', 'stem', 'roots'];
      const spots = [[88, 34], [112, 92], [76, 132], [92, 186]];
      const body = `<path d="M4 158h140" stroke="${INK}" stroke-width="2" stroke-dasharray="6 5"/><g ${attrs}><path d="M70 52h8v106h-8z"/><path d="M78 108c8-20 26-26 42-20-6 18-24 26-42 20zM70 128c-8-20-26-26-42-20 6 18 24 26 42 20z"/>${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="74" cy="18" rx="9" ry="13" transform="rotate(${a} 74 34)"/>`).join('')}<circle cx="74" cy="34" r="8"/><path d="M74 158v42M74 166c-6 14-18 16-30 28M74 166c6 14 18 16 30 28M74 180c-4 10-10 14-14 22M74 180c4 10 10 14 14 22" fill="none"/></g>${spots
        .map(([x, y], i) => `<path d="M${x} ${y}H166" stroke="${INK}" stroke-width="1.5"/><text x="172" y="${y + 7}" font-family="Andika, sans-serif" font-size="20" fill="${INK}">${names[i]}</text>`)
        .join('')}`;
      const what = lang === 'fil' ? 'Halaman, mula itaas pababa' : 'A plant with parts marked from top to bottom';
      return svg(260, 208, `${what}: ${names.join(', ')}`, body);
    }
    case 'clock': {
      const match = /^(1[0-2]|[1-9]):([0-5]\d)$/.exec(args[0] ?? '');
      if (!match) throw new PictureError('Write the time as clock 3:00.');
      const [hour, minute] = [Number(match[1]), Number(match[2])];
      const hand = (turn: number, length: number, width: number) => {
        const a = turn * 2 * Math.PI;
        return `<path d="M70 70 ${(70 + length * Math.sin(a)).toFixed(1)} ${(70 - length * Math.cos(a)).toFixed(1)}" stroke="${INK}" stroke-width="${width}" stroke-linecap="round"/>`;
      };
      const numbers = Array.from({ length: 12 }, (_, i) => {
        const a = ((i + 1) / 12) * 2 * Math.PI;
        return text(+(70 + 52 * Math.sin(a)).toFixed(1), +(76 - 52 * Math.cos(a)).toFixed(1), String(i + 1), 16);
      }).join('');
      const face = `<circle cx="70" cy="70" r="66" fill="none" stroke="${INK}" stroke-width="3"/>${numbers}`;
      return svg(140, 140, lang === 'fil' ? `Orasan: ${args[0]}` : `Clock showing ${args[0]}`, face + hand((hour + minute / 60) / 12, 28, 5) + hand(minute / 60, 40, 3));
    }
    default:
      throw new PictureError(`Unknown picture "${kind}". Use count, takeaway, groups, shapes, words, boxes, chart, jumps, tiles, angles, plant or clock.`);
  }
}

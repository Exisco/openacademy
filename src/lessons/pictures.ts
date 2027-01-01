/**
 * Line pictures for lessons, drawn from one short line of text so teachers never
 * upload images and pages stay light. Every picture prints in black and white.
 *
 *   ```picture
 *   count mango 5
 *   ```
 */
import type { Language } from '../curriculum/levels.ts';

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
  cap: { en: ['bottle cap', 'bottle caps'], fil: 'tansan', art: '<circle cx="24" cy="24" r="18"/><circle cx="24" cy="24" r="12" fill="#fff"/>' },
  house: { en: ['house', 'houses'], fil: 'bahay', art: '<path d="M9 22v20h30V22"/><path d="M4 24 24 6l20 18z"/><path d="M20 42V30h8v12"/>' },
  tree: { en: ['tree', 'trees'], fil: 'puno', art: '<path d="M21 28h6l2 16H19z"/><path d="M24 4c7 0 10 4 10 8 5 1 7 5 6 9-1 5-5 8-10 8H18c-5 0-9-3-10-8-1-4 1-8 6-9 0-4 3-8 10-8z"/>' },
  sun: { en: ['sun', 'suns'], fil: 'araw', art: '<circle cx="24" cy="24" r="10"/><path d="M24 4v5M24 39v5M4 24h5M39 24h5M10 10l3 3M35 35l3 3M10 38l3-3M35 13l3-3"/>' },
  umbrella: { en: ['umbrella', 'umbrellas'], fil: 'payong', art: '<path d="M4 25C5 13 13 7 24 7s19 6 20 18c-4-4-9-4-13 0-4-4-10-4-14 0-4-4-9-4-13 0z"/><path d="M24 23v15c0 6-8 6-8 0" fill="none"/><path d="M24 7V4"/>' },
  cloud: { en: ['cloud', 'clouds'], fil: 'ulap', art: '<path d="M13 37C6 37 3 32 4 28c1-4 4-6 8-6 0-7 5-12 12-12 6 0 10 4 11 9 5 0 9 4 9 9s-4 9-9 9z"/>' },
  seed: { en: ['seed', 'seeds'], fil: 'buto', art: '<path d="M12 14c8-7 21-5 26 5 4 9 0 19-9 20-6 1-8-4-13-6-9-3-11-13-4-19z"/><path d="M18 22c2 4 5 6 9 7" fill="none"/>' },
  sprout: { en: ['sprout', 'sprouts'], fil: 'sibol', art: '<path d="M24 42V20" fill="none" stroke-width="3"/><path d="M24 22C22 11 14 8 5 10c1 9 9 14 19 12zM24 22c2-11 10-14 19-12-1 9-9 14-19 12z"/><path d="M8 42h32" fill="none"/>' },
  caterpillar: { en: ['caterpillar', 'caterpillars'], fil: 'uod', art: '<path d="M9 34v6M17 31v7M25 31v7M33 34v6M36 16l-2-7M42 16l3-6" fill="none"/><circle cx="9" cy="29" r="6"/><circle cx="17" cy="26" r="6"/><circle cx="25" cy="26" r="6"/><circle cx="33" cy="28" r="6"/><circle cx="39" cy="22" r="7"/><circle cx="41" cy="20" r="1.5" fill="#0c1b33"/>' },
  pupa: { en: ['pupa', 'pupas'], fil: 'pupa', art: '<path d="M6 6h36" fill="none" stroke-width="3"/><path d="M24 6v5c8 3 10 11 8 19-1 6-4 10-8 14-4-4-7-8-8-14-2-8 0-16 8-19z"/><path d="M16 23c5 3 11 3 16 0M17 31c4 3 10 3 14 0" fill="none"/>' },
  butterfly: { en: ['butterfly', 'butterflies'], fil: 'paruparo', art: '<path d="M23 23C18 9 9 6 4 10c-2 8 4 17 19 13zM25 23c5-14 14-17 19-13 2 8-4 17-19 13zM23 25C12 24 7 30 9 38c7 4 13-2 14-13zM25 25c11-1 16 5 14 13-7 4-13-2-14-13z"/><path d="M24 17v20M24 17l-5-9M24 17l5-9" fill="none" stroke-width="3"/>' },
  eye: { en: ['eye', 'eyes'], fil: 'mata', art: '<path d="M3 24c10-16 32-16 42 0-10 16-32 16-42 0z" fill="#fff"/><circle cx="24" cy="24" r="9"/><circle cx="24" cy="24" r="3.5" fill="#0c1b33"/>' },
  ear: { en: ['ear', 'ears'], fil: 'tainga', art: '<path d="M12 20C11 9 18 4 25 4c9 0 14 7 12 16-1 6-6 8-8 14-2 8-12 12-15 4z"/><path d="M18 20c0-6 3-9 7-9 5 0 7 4 5 9-1 3-6 4-6 9" fill="none"/>' },
  nose: { en: ['nose', 'noses'], fil: 'ilong', art: '<path d="M21 5c1 11-3 17-9 24-5 7 1 13 7 10 3 4 8 4 11 0 6 3 11-3 7-10-6-7-9-13-8-24"/><path d="M17 34c1-2 3-2 4 0M28 34c1-2 3-2 4 0" fill="none"/>' },
  tongue: { en: ['tongue', 'tongues'], fil: 'dila', art: '<path d="M4 16c8-7 14-7 20-3 6-4 12-4 20 3-4 6-10 9-20 9S8 22 4 16z" fill="#fff"/><path d="M14 19h20v13c0 13-20 13-20 0z"/><path d="M24 22v13" fill="none"/>' },
  hand: { en: ['hand', 'hands'], fil: 'kamay', art: '<path d="M13 27V12c0-4 5-4 5 0V8c0-4 6-4 6 0v2c0-4 6-4 6 0v4c0-4 5-4 5 0v16c0 9-5 14-11 14-7 0-10-4-13-9L5 27c-2-4 3-6 5-3z"/><path d="M18 12v11M24 10v13M30 14v9" fill="none"/>' },
} as const;

type ObjectName = keyof typeof objects;
/** The names of the objects, with what is drawn where the name alone could mean something else: a "cap" is a bottle cap. */
export const objectsDrawn = Object.entries(objects).map(([name, { en }]) => (name === en[0] ? name : `${name} (a ${en[0]})`));

/** In a 48 by 48 box too. A name with "-small", "-tall" or "-turned" is the same shape in another size or position. */
const shapes = {
  triangle: { en: 'triangle', fil: 'tatsulok', art: '<path d="M24 6 44 42H4z"/>' },
  'triangle-turned': { en: 'triangle, turned', fil: 'tatsulok na nakapihit', art: '<path d="M6 8 42 20 14 42z"/>' },
  'triangle-small': { en: 'triangle, small', fil: 'maliit na tatsulok', art: '<path d="M24 18 34 38H14z"/>' },
  square: { en: 'square', fil: 'parisukat', art: '<path d="M8 8h32v32H8z"/>' },
  'square-small': { en: 'square, small', fil: 'maliit na parisukat', art: '<path d="M15 19h18v18H15z"/>' },
  'square-turned': { en: 'square, turned', fil: 'parisukat na nakapihit', art: '<path d="M24 3 45 24 24 45 3 24z"/>' },
  rectangle: { en: 'rectangle', fil: 'parihaba', art: '<path d="M2 13h44v22H2z"/>' },
  'rectangle-tall': { en: 'rectangle, tall', fil: 'parihabang patayo', art: '<path d="M14 2h20v44H14z"/>' },
  parallelogram: { en: 'parallelogram', fil: 'parallelogram', art: '<path d="M2 34 14 14H46L34 34z"/>' },
  rhombus: { en: 'rhombus', fil: 'rhombus', art: '<path d="M24 4 39 24 24 44 9 24z"/>' },
  trapezoid: { en: 'trapezoid', fil: 'trapezoid', art: '<path d="M3 37 14 12H34L45 37z"/>' },
  'trapezoid-turned': { en: 'trapezoid, turned', fil: 'trapezoid na nakapihit', art: '<path d="M10 3 38 14V34L10 45z"/>' },
  kite: { en: 'kite', fil: 'kite', art: '<path d="M24 3 40 18 24 45 8 18z"/>' },
  // No two sides are parallel or equal, so it has no name of its own.
  'four-sides': { en: 'shape with four different sides', fil: 'hugis na may apat na magkakaibang gilid', art: '<path d="M5 16 32 5 45 40 12 30z"/>' },
  circle: { en: 'circle', fil: 'bilog', art: '<circle cx="24" cy="24" r="20"/>' },
  'half-circle': { en: 'half circle', fil: 'kalahating bilog', art: '<path d="M4 34a20 20 0 0 1 40 0z"/>' },
  'half-circle-turned': { en: 'half circle, turned', fil: 'kalahating bilog na nakapihit', art: '<path d="M14 4a20 20 0 0 1 0 40z"/>' },
  'quarter-circle': { en: 'quarter circle', fil: 'sangkapat na bilog', art: '<path d="M14 34V14a20 20 0 0 1 20 20z"/>' },
  'quarter-circle-turned': { en: 'quarter circle, turned', fil: 'sangkapat na bilog na nakapihit', art: '<path d="M34 14v20a20 20 0 0 1-20-20z"/>' },
  'circle-halves': { en: 'circle cut into 2 equal parts', fil: 'bilog na hinati sa 2 magkasinlaking bahagi', art: '<circle cx="24" cy="24" r="20"/><path d="M24 4v40"/>' },
  'circle-quarters': { en: 'circle cut into 4 equal parts', fil: 'bilog na hinati sa 4 na magkakasinlaking bahagi', art: '<circle cx="24" cy="24" r="20"/><path d="M24 4v40M4 24h40"/>' },
  'circle-uneven': { en: 'circle cut into a small part and a big part', fil: 'bilog na hinati sa isang maliit at isang malaking bahagi', art: '<circle cx="24" cy="24" r="20"/><path d="M36 8v32"/>' },
} as const;

type ShapeName = keyof typeof shapes;
export const shapeNames = Object.keys(shapes);

/** Things to measure, drawn as long as `w`. */
const longThings = {
  leaf: { en: 'leaf', fil: 'dahon', art: (w: number) => `<path d="M0 20C${w * 0.25} -4 ${w * 0.7} -4 ${w} 20 ${w * 0.7} 44 ${w * 0.25} 44 0 20z"/><path d="M0 20H${w}" fill="none"/>` },
  twig: { en: 'twig', fil: 'sanga', art: (w: number) => `<path d="M0 16h${w}v8H0z"/><path d="M${w * 0.4} 16l12-12M${w * 0.7} 24l12 12" fill="none" stroke-width="4"/>` },
  bean: { en: 'string bean', fil: 'sitaw', art: (w: number) => `<path d="M0 20C${w * 0.2} 6 ${w * 0.8} 6 ${w} 20 ${w * 0.8} 34 ${w * 0.2} 34 0 20z"/>${Array.from({ length: Math.max(2, Math.round(w / 32)) }, (_, i, all = Math.max(2, Math.round(w / 32))) => `<circle cx="${((i + 1) * w) / (all + 1)}" cy="20" r="4" fill="none"/>`).join('')}` },
} as const;

export class PictureError extends Error {}

const escape = (s: string) =>
  s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

/** One object by itself, as decoration: whatever shows it says in words what it stands for. */
export const objectAlone = (name: ObjectName) => `<svg viewBox="0 0 48 48" aria-hidden="true"><g ${attrs}>${objects[name].art}</g></svg>`;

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

const cellBox = (x: number, y: number, w: number, h: number, shaded: boolean) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${shaded ? TINT : '#fff'}" stroke="${INK}" stroke-width="2"/>`;

/** A bracket from `x` to `x + w` with a label under it. */
const bracket = (x: number, y: number, w: number, label: string) =>
  `<path d="M${x + 2} ${y}v9H${x + w - 2}v-9M${x + w / 2} ${y + 9}v7" fill="none" stroke="${INK}" stroke-width="2"/>${text(x + w / 2, y + 38, label)}`;

/** Reads the numbers of a bar model, where "?" stands for the one that the child must find. */
function barNumbers(words: string[], find: (known: number[], at: number) => number) {
  const at = words.indexOf('?');
  if (words.indexOf('?', at + 1) > at && at >= 0) throw new PictureError('Use one "?" at most in a bar.');
  const known = words.map((w) => (w === '?' ? 0 : amount(w, 1, 1_000_000)));
  return known.map((n, i) => (i === at ? find(known, at) : n));
}

/**
 * For a page with many pictures: keeps each object once, in `sheet()`, and points to it wherever it is drawn.
 * Put the sheet on the page once, after sharing every picture.
 */
export function artSheet() {
  const ids = new Map<string, string>();
  return {
    share: (html: string) =>
      html.replace(/<g transform="translate\(([\d.]+) ([\d.]+)\)" ([^>]+)>((?:(?!<\/?g\b).)+)<\/g>/g, (_, x, y, style, art) => {
        const drawing = `${style}>${art}`;
        if (!ids.has(drawing)) ids.set(drawing, `art-${ids.size + 1}`);
        return `<use href="#${ids.get(drawing)}" x="${x}" y="${y}"/>`;
      }),
    sheet: () => [...ids].map(([drawing, id]) => `<g id="${id}" ${drawing}</g>`).join(''),
  };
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
    case 'row': {
      // Two parts as one row of joined boxes, the step before a bar: row 5 3
      const [a, b] = [amount(args[0]), amount(args[1])];
      if (a + b > 20) throw new PictureError('A row holds up to 20 boxes in all.');
      const cell = a + b > 10 ? 27 : 40;
      const body = Array.from({ length: a + b }, (_, i) => cellBox(i * cell + 1, 1, cell, 40, i < a)).join('');
      const label = lang === 'fil' ? `Hanay ng mga kahon: ${a} at ${b}` : `A row of boxes: ${a} and ${b}`;
      return svg((a + b) * cell + 2, 86, label, body + bracket(1, 46, a * cell, String(a)) + bracket(a * cell + 1, 46, b * cell, String(b)));
    }
    case 'bar': {
      // One bar cut into its parts, with the whole underneath: bar 18 ? = 52, or bar 18 34 = ?
      const equals = args.indexOf('=');
      const parts = args.slice(0, equals);
      if (equals < 2 || equals > 6 || args.length !== equals + 2) throw new PictureError('Give 2 to 6 parts, then = and the whole, for example bar 18 ? = 52.');
      const words = [...parts, args[equals + 1]];
      const sum = (ns: number[]) => ns.reduce((t, n) => t + n, 0);
      const sizes = barNumbers(words, (known, at) => (at === parts.length ? sum(known) : known[parts.length] - sum(known.slice(0, -1))));
      const whole = sizes.pop()!;
      if (sizes.some((n) => n < 1) || sum(sizes) !== whole) throw new PictureError('The parts must add up to the whole.');
      const [width, least] = [440, 48];
      // Every part keeps room for its number, so a very small one is drawn a little too wide.
      const widths = sizes.map((n) => least + (n / whole) * (width - least * sizes.length));
      let x = 1;
      const body = widths
        .map((w, i) => {
          const part = cellBox(+x.toFixed(1), 1, +w.toFixed(1), 52, i % 2 === 0) + text(+(x + w / 2).toFixed(1), 35, parts[i], 24);
          x += w;
          return part;
        })
        .join('');
      const label = lang === 'fil' ? `Isang bar. Ang mga bahagi ay ${parts.join(', ')}. Ang kabuuan ay ${words.at(-1)}.` : `A bar. The parts are ${parts.join(', ')}. The whole is ${words.at(-1)}.`;
      return svg(width + 2, 100, label.replaceAll('?', lang === 'fil' ? 'hindi pa alam' : 'unknown'), body + bracket(1, 58, width, words.at(-1)!));
    }
    case 'compare': {
      // Two bars from the same starting line, and the difference: compare Ana 45 Ben 28 = ?
      const [more, big, less, small, equals, gap, extra] = args;
      if (equals !== '=' || !gap || extra) throw new PictureError('Give two names with their numbers, then = and the difference, for example compare Ana 45 Ben 28 = ?');
      const words = [big, small, gap];
      const [a, b, d] = barNumbers(words, ([a, b, d], at) => (at === 0 ? b + d : at === 1 ? a - d : a - b));
      if (b < 1 || d < 1 || a - b !== d) throw new PictureError('Put the bigger number first. The difference must be right.');
      const [left, width] = [84, 356];
      const cut = Math.min(width - 48, Math.max(48, Math.round((b / a) * width)));
      const name = (y: number, s: string) => `<text x="0" y="${y}" font-family="Andika, sans-serif" font-size="20" fill="${INK}">${escape(s)}</text>`;
      const body = `${name(33, more)}${cellBox(left, 1, width, 48, true)}${text(left + width / 2, 33, big, 24)}${name(91, less)}${cellBox(left, 59, cut, 48, false)}${text(left + cut / 2, 91, small, 24)}<path d="M${left + cut} 59H${left + width}V107H${left + cut}" fill="none" stroke="${INK}" stroke-width="2" stroke-dasharray="5 4"/>${text(left + (cut + width) / 2, 91, gap, 24)}`;
      const label = lang === 'fil' ? `Dalawang bar. ${more}: ${big}. ${less}: ${small}. Ang lamang: ${gap}.` : `Two bars. ${more}: ${big}. ${less}: ${small}. The difference: ${gap}.`;
      return svg(left + width + 2, 109, label.replaceAll('?', lang === 'fil' ? 'hindi pa alam' : 'unknown'), body);
    }
    case 'shapes': {
      if (!args.length) throw new PictureError('Name at least one shape.');
      const names = args.map((a) => {
        if (!Object.hasOwn(shapes, a)) throw new PictureError(`Unknown shape "${a}". Use one of: ${Object.keys(shapes).join(', ')}.`);
        return a as ShapeName;
      });
      const lettered = names.length > 1;
      const body = names
        .map((n, i) => at(i * 66 + 9, 3, shapes[n].art) + (lettered ? text(i * 66 + 33, 76, String.fromCharCode(65 + i), 18) : ''))
        .join('');
      const label = names.map((n, i) => (lettered ? `${String.fromCharCode(65 + i)}: ` : '') + shapes[n][lang]).join('; ');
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
      const body = values.map((v, i) => at(i * 66 + 9, 3, shapes.circle.art) + text(i * 66 + 33, 35, v) + text(i * 66 + 33, 74, word(v), 18)).join('');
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
        for (let c = 0; c < across; c++) body += `<path d="M${c * 34 + 1} ${r * 34 + 1}h34v34h-34z"/>`;
      const label = lang === 'fil' ? `${rows} hanay na may tig-${across} tisa` : `${rows} rows of ${across} square tiles`;
      return svg(across * 34 + 2, rows * 34 + 2, label, `<g fill="${TINT}" stroke="${INK}" stroke-width="1.5">${body}</g>`);
    }
    case 'grid': {
      // Shapes by their corners, counted in squares from the bottom left: grid 10 6 A:1,1/3,1/1,4 B:6,1/8,1/6,4
      // `line:5,0/5,6` adds a dashed mirror line, and `dot:5,3` a turning point. A is shaded, the others are white.
      const [across, high] = [amount(args[0], 4, 14), amount(args[1], 4, 12)];
      // The edge leaves room for a whole dot on the border.
      const [cell, edge] = [26, 6];
      const marks = args.slice(2).map((arg) => {
        const [, name, list] = /^([A-E]|line|dot):(\d+,\d+(?:\/\d+,\d+)*)$/.exec(arg) ?? [];
        if (!name) throw new PictureError(`"${arg}" must be a letter from A to E with its corners, for example A:1,1/3,1/1,4, or line:5,0/5,6, or dot:5,3.`);
        const points = list.split('/').map((p) => p.split(',').map(Number));
        if (points.some(([x, y]) => x > across || y > high)) throw new PictureError(`"${arg}" goes outside the grid of ${across} by ${high}.`);
        if (name === 'dot' ? points.length !== 1 : name === 'line' ? points.length !== 2 : points.length < 3) throw new PictureError(`"${arg}" has the wrong number of points.`);
        if (name === 'line' && String(points[0]) === String(points[1])) throw new PictureError(`"${arg}" needs two different points.`);
        return { name, points, at: points.map(([x, y]) => [x * cell + edge, (high - y) * cell + edge]) };
      });
      const letters = marks.map((m) => m.name).filter((name) => name !== 'line' && name !== 'dot');
      if (!letters.includes('A')) throw new PictureError('Draw a shape A, for example grid 10 6 A:1,1/3,1/1,4.');
      if (new Set(letters).size < letters.length) throw new PictureError('Give each shape a letter of its own.');
      const [w, h] = [across * cell, high * cell];
      const lines = Array.from({ length: across + 1 }, (_, i) => `M${i * cell + edge} ${edge}v${h}`).join('') + Array.from({ length: high + 1 }, (_, i) => `M${edge} ${i * cell + edge}h${w}`).join('');
      // Shapes are filled, so lines and then dots go on top of them.
      const layer = (name: string) => ['line', 'dot'].indexOf(name);
      const body = [...marks]
        .sort((a, b) => layer(a.name) - layer(b.name))
        .map(({ name, at }) => {
          const path = at.map((p) => p.join(' ')).join('L');
          if (name === 'dot') return `<circle cx="${at[0][0]}" cy="${at[0][1]}" r="5" fill="${INK}"/>`;
          if (name === 'line') return `<path d="M${path}" stroke="${INK}" stroke-width="3" stroke-dasharray="8 6"/>`;
          const next = (i: number) => at[(i + 1) % at.length];
          const cross = at.map(([x, y], i) => x * next(i)[1] - next(i)[0] * y);
          const area = cross.reduce((a, b) => a + b, 0) * 3;
          if (!area) throw new PictureError(`Shape ${name} has no space inside. Give its corners in order, going around the shape.`);
          const middle = (axis: number) => at.reduce((sum, p, i) => sum + (p[axis] + next(i)[axis]) * cross[i], 0) / area;
          /** The stretches of a level line that are inside the shape. */
          const inside = (y: number) => {
            const sides = at.flatMap((p, i) => ((p[1] > y) === (next(i)[1] > y) ? [] : [p[0] + ((y - p[1]) * (next(i)[0] - p[0])) / (next(i)[1] - p[1])])).sort((a, b) => a - b);
            return sides.flatMap((from, i) => (i % 2 ? [] : [{ from, to: sides[i + 1], y }]));
          };
          // The letter goes at the middle of the area. In a shape that bends inwards, that can lie outside, so it then goes in the widest row.
          let [x, y] = [middle(0), middle(1)];
          if (!inside(y).some(({ from, to }) => from < x && x < to)) {
            const widest = Array.from({ length: high }, (_, row) => inside((row + 0.5) * cell + edge)).flat().reduce((a, b) => (b.to - b.from > a.to - a.from ? b : a));
            [x, y] = [(widest.from + widest.to) / 2, widest.y];
          }
          return `<path d="M${path}z" fill="${name === 'A' ? TINT : '#fff'}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>${text(+x.toFixed(1), +(y + 6).toFixed(1), name, 17)}`;
        })
        .join('');
      const corners = (points: number[][]) => points.map((p) => p.join(', ')).join('; ');
      const fil = lang === 'fil';
      const said = marks.map(({ name, points }) =>
        name === 'dot' ? `${fil ? 'Tuldok sa' : 'A dot at'} ${corners(points)}`
        : name === 'line' ? `${fil ? 'Putol-putol na linya mula' : 'A dashed line from'} ${points.map((p) => p.join(', ')).join(fil ? ' hanggang ' : ' to ')}`
        : `${fil ? 'Hugis' : 'Shape'} ${name}, ${fil ? 'mga kanto sa' : 'corners at'} ${corners(points)}`);
      const label = `${fil ? `Grid na ${across} ang lapad at ${high} ang taas. Bilangin ang mga parisukat mula sa kaliwa, saka mula sa ibaba` : `A grid ${across} squares wide and ${high} high. Count the squares from the left, then from the bottom`}. ${said.join('. ')}`;
      return svg(w + 2 * edge, h + 2 * edge, label, `<path d="${lines}" fill="none" stroke="#9aa7b8" stroke-width="1"/>${body}`);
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
    case 'protractor': {
      // A protractor on an angle that opens from the right, or from the left: protractor 60, or protractor 60 left
      const [size, side, extra] = args;
      const degrees = amount(size, 5, 175);
      // On a phone, a single degree is too thin to read.
      if (degrees % 5) throw new PictureError('Give an angle that ends in 0 or 5, for example protractor 60.');
      if ((side && side !== 'left') || extra) throw new PictureError('Write protractor 60, or protractor 60 left for an angle that opens from the left.');
      const [x, y, r] = [176, 178, 160];
      /** Where a turn from the right, against the clock, comes out. */
      const point = (far: number, turn: number) => `${+(x + far * Math.cos((turn * Math.PI) / 180)).toFixed(2)} ${+(y - far * Math.sin((turn * Math.PI) / 180)).toFixed(2)}`;
      const [start, end] = side ? [180, 180 - degrees] : [0, degrees];
      // Each set of marks is one dashed arc of 180 parts, with a dash in the middle of its degree. That keeps an exam page light.
      const marks = (every: number, length: number, thick: number) =>
        `<path d="M${point(r - length / 2, 0)}A${r - length / 2} ${r - length / 2} 0 0 0 ${point(r - length / 2, 180)}" pathLength="180" fill="none" stroke="${INK}" stroke-width="${length}" stroke-dasharray="${thick} ${+(every - thick).toFixed(2)}" stroke-dashoffset="${thick / 2}"/>`;
      // The numbers stand upright: turned along the arc, those over 100 would run together. Those at the two ends sit below the base line, clear of a 5-degree line.
      const numbers = (far: number, font: number, value: (turn: number) => number) =>
        `<g font-size="${font}">${Array.from({ length: 19 }, (_, i) => i * 10).map((turn) => {
          const [tx, ty] = point(far, turn).split(' ').map(Number);
          return `<text x="${tx}" y="${+(ty + (turn % 180 ? font * 0.36 : 13)).toFixed(1)}">${value(turn)}</text>`;
        }).join('')}</g>`;
      const line = (turn: number) => `M${x} ${y}L${point(r + 12, turn)}`;
      const sweep = side ? 1 : 0;
      const body = `<path d="M${x - r} ${y}A${r} ${r} 0 0 1 ${x + r} ${y}z" fill="#fff" stroke="${INK}" stroke-width="2"/>`
        + `<path d="M${x} ${y}L${point(44, start)}A44 44 0 0 ${sweep} ${point(44, end)}z" fill="${TINT}" stroke="${INK}" stroke-width="1.5"/>`
        + marks(1, 6, 0.2) + marks(5, 10, 0.35) + marks(10, 14, 0.5)
        + `<path d="${line(start)}${line(end)}" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="4" fill="${INK}"/>`
        // A white edge keeps a number clear where the line runs behind it.
        + `<g text-anchor="middle" font-family="Andika, sans-serif" fill="${INK}" stroke="#fff" stroke-width="3" stroke-linejoin="round" paint-order="stroke">${numbers(132, 12.5, (turn) => 180 - turn)}${numbers(108, 10.5, (turn) => turn)}</g>`;
      const label = lang === 'fil'
        ? `Protractor sa anggulong ${degrees} digri, na bumubukas mula sa ${side ? 'kaliwa' : 'kanan'}. Ang mga bilang sa loob ay mula 0 sa kanan, at ang mga bilang sa labas ay mula 0 sa kaliwa`
        : `A protractor on a ${degrees}-degree angle that opens from the ${side ? 'left' : 'right'}. The inner numbers go from 0 on the right, and the outer numbers from 0 on the left`;
      return svg(352, 194, label, body);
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
    case 'pictograph': {
      // One picture is one: pictograph sun 3 cloud 2
      const rows = args.flatMap((word, i) => (i % 2 ? [] : [{ name: objectName(word), n: amount(args[i + 1], 1, 10) }]));
      if (rows.length < 2 || rows.length > 5) throw new PictureError('Give 2 to 5 rows, for example pictograph sun 3 cloud 2.');
      const word = (name: ObjectName) => (lang === 'fil' ? objects[name].fil : objects[name].en[0]);
      const width = 118 + Math.max(...rows.map((r) => r.n)) * 50;
      // Lines and words share one style each: an exam can hold 30 of these graphs, and its page must stay light.
      const lines = rows.map((_, r) => `M1 ${r * 54 + 1}h${width - 2}v54H1z`).join('');
      const words = rows.map(({ name }, r) => `<text x="56" y="${r * 54 + 35}">${word(name)}</text>`).join('');
      const art = rows.map(({ name, n }, r) => Array.from({ length: n }, (_, i) => at(i * 50 + 115, r * 54 + 4, objects[name].art)).join('')).join('');
      const label = `${lang === 'fil' ? 'Piktograp' : 'Picture graph'}: ${rows.map((r) => `${word(r.name)}, ${r.n}`).join('; ')}`;
      return svg(width, rows.length * 54 + 2, label, `<path d="${lines}M112 1v${rows.length * 54}" fill="none" stroke="${INK}"/><g text-anchor="middle" font-family="Andika, sans-serif" font-size="18" fill="${INK}">${words}</g>${art}`);
    }
    case 'measure': {
      // Things above a row of bottle caps: measure leaf 6, or measure leaf 6 4 to compare two.
      const [word, ...lengths] = args;
      if (!word || !Object.hasOwn(longThings, word)) throw new PictureError(`Measure one of: ${Object.keys(longThings).join(', ')}.`);
      if (!lengths.length || lengths.length > 3) throw new PictureError('Give 1 to 3 lengths in bottle caps, for example measure leaf 6 4.');
      const thing = longThings[word as keyof typeof longThings];
      const caps = lengths.map((l) => amount(l, 2, 12));
      const left = caps.length > 1 ? 36 : 2;
      const body = caps
        .map((n, r) => {
          const y = r * 96;
          const rings = (radius: number) => Array.from({ length: n }, (_, i) => `<circle cx="${left + i * 32 + 16}" cy="${y + 64}" r="${radius}"/>`).join('');
          const row = `<g fill="#fff" stroke="${INK}"><g stroke-width="2">${rings(15)}</g>${rings(9)}</g>`;
          return `${caps.length > 1 ? text(14, y + 44, String.fromCharCode(65 + r), 20) : ''}<g transform="translate(${left} ${y + 2})" ${attrs}>${thing.art(n * 32)}</g>${row}`;
        })
        .join('');
      const say = (n: number, i: number) => (caps.length > 1 ? `${String.fromCharCode(65 + i)}: ` : '') + (lang === 'fil' ? `${thing.fil} na kasinghaba ng ${n} tansan` : `a ${thing.en} as long as ${n} bottle caps`);
      return svg(left + Math.max(...caps) * 32 + 2, caps.length * 96 - 14, caps.map(say).join('; '), body);
    }
    case 'grow': {
      // One plant, measured each week beside a scale in centimeters: grow 4 9 15
      if (args.length < 2 || args.length > 4) throw new PictureError('Give 2 to 4 heights in centimeters, for example grow 4 9 15.');
      const heights = args.map((a) => amount(a, 2, 20));
      const cm = 14;
      // A whole number of fives, so that pictures on one page can share a scale.
      const top = Math.ceil(Math.max(...heights) / 5) * 5;
      const ground = top * cm + 12;
      const width = heights.length * 92 + 58;
      const marks = Array.from({ length: top + 1 }, (_, i) => ({ i, y: ground - i * cm }));
      const lines = (every: typeof marks, thick: number) => `<path d="${every.map(({ y }) => `M46 ${y}H${width}`).join('')}" stroke="${INK}" stroke-width="${thick}"/>`;
      const scale = `${lines(marks.filter(({ i }) => i % 5), 0.4)}${lines(marks.filter(({ i }) => i % 5 === 0), 1.2)}<g transform="translate(0 0)" text-anchor="end" font-family="Andika, sans-serif" font-size="13" fill="${INK}">${marks.map(({ i, y }) => `<text x="38" y="${y + 5}">${i}</text>`).join('')}</g>`;
      const week = lang === 'fil' ? 'Linggo' : 'Week';
      const plants = heights
        .map((h, i) => {
          const x = i * 92 + 92;
          const tip = ground - h * cm;
          const leaves = (y: number) => at(x, y, '<path d="M0 0c-13-12-22-4-26 4 9 6 18 5 26-4zM0 0c13-12 22-4 26 4-9 6-18 5-26-4z"/>');
          const pairs = Array.from({ length: Math.floor(h / 5) }, (_, p) => leaves(Math.round(tip + (p + 1) * 4.2 * cm))).join('');
          return `<path d="M${x} ${ground}V${tip}" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>${pairs}${leaves(tip + 9)}`;
        })
        .join('');
      const names = `<g transform="translate(0 ${ground + 24})" text-anchor="middle" font-family="Andika, sans-serif" font-size="17" fill="${INK}">${heights.map((_, i) => `<text x="${i * 92 + 92}">${week} ${i + 1}</text>`).join('')}</g>`;
      const label = `${lang === 'fil' ? 'Taas ng halaman' : 'Height of a plant'}: ${heights.map((h, i) => `${week} ${i + 1}, ${h} cm`).join('; ')}`;
      return svg(width, ground + 32, label, `${scale}${text(20, ground + 24, 'cm', 15)}${plants}${names}`);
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
      throw new PictureError(`Unknown picture "${kind}". Use count, takeaway, groups, row, bar, compare, shapes, words, boxes, chart, jumps, tiles, grid, angles, protractor, plant, pictograph, measure, grow or clock.`);
  }
}

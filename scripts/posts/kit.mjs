// What the pictures of lesson posts are drawn with. scripts/post-picture.mjs saves them.
// Letters are drawn as shapes, so a picture looks the same on any computer, whatever fonts it has.
import { readFileSync } from 'node:fs';
import { create } from 'fontkit';
import { gradeColours } from '../../src/components/subject-looks.ts';
import { siteAddress } from '../../src/config/address.ts';
import { getPlannedLesson, getSubject } from '../../src/curriculum/catalogue.ts';
import { getLevel } from '../../src/curriculum/levels.ts';
import { drawScene } from '../../src/lessons/scenes.ts';

export const INK = '#14352f';
const readFont = (file) => create(readFileSync(new URL(`../../src/assets/fonts/${file}.woff2`, import.meta.url)));
const fonts = { sign: readFont('grandstander-latin'), plain: readFont('andika-latin-700-normal') };

/** One line of text, from its left end or its middle. */
export function write(words, x, y, size, fill = INK, { font: name = 'sign', from = 'middle' } = {}) {
  const font = fonts[name];
  const { glyphs, positions } = font.layout(words);
  if (glyphs.some(({ id }) => id === 0)) throw new Error(`The font has no letter for part of "${words}"`);
  const scale = size / font.unitsPerEm;
  let along = 0;
  const shapes = glyphs.map((glyph, i) => {
    const shape = `<path transform="translate(${along + positions[i].xOffset} ${positions[i].yOffset})" d="${glyph.path.toSVG()}"/>`;
    along += positions[i].xAdvance;
    return shape;
  });
  const width = along * scale;
  const start = from === 'middle' ? x - width / 2 : x;
  if (start < 40 || start + width > 1040) throw new Error(`"${words}" is too wide at size ${size}`);
  return { width, art: `<g fill="${fill}" transform="translate(${start} ${y}) scale(${scale} ${-scale})">${shapes.join('')}</g>` };
}

/**
 * One figure from src/lessons/scenes.ts, standing on x, y. `moves` swaps parts of its drawing, such as an arm:
 * [['M9-33l7 13', 'M9-33l15-3']] lifts a child's right arm.
 */
export const who = (name, x, y, size, { flip = false, moves = [] } = {}) =>
  moves.reduce((art, [from, to]) => {
    if (!art.includes(from)) throw new Error(`${name} has no ${from}`);
    return art.replaceAll(from, to);
  }, drawScene(`plain: ${name} 0`, 'en', (message) => new Error(message)).alone.replace(/^<svg[^>]*>|<\/svg>$/g, ''))
    .replace(/<g transform="translate\([^"]*"/, `<g transform="translate(${x} ${y}) scale(${flip ? -size : size} ${size})"`);

export const cloud = (x, y, size) => `<path transform="translate(${x} ${y}) scale(${size})" d="M0 0c-10 0-10-12 0-12 2-10 18-10 20 0 11-1 11 12 1 12z" fill="#fff"/>`;

const mulat = readFileSync(new URL('../../public/mulat-face.svg', import.meta.url), 'utf8').replace(/<metadata[\s\S]*?<\/metadata>/g, '');
const face = mulat.replace(/<svg([^>]*)>/, (_, rest) => `<svg${rest.replace(/ (width|height|x|y)="[^"]*"/g, '')} x="888" y="1140" width="140" height="140">`);

/** The board at the foot: the grade, the lesson's name on the site, and its address. */
function board(plan, subject) {
  const grade = write(getLevel(plan.level).name, 78, 1179, 33, '#fff', { from: 'left' });
  const about = write(subject, 78 + grade.width + 16, 1179, 33, '#fff', { from: 'left' });
  let size = 50;
  const title = () => write(plan.title, 56, 1254, size, '#fff', { from: 'left' });
  while (title().width > 800) size -= 1;
  return `<rect y="1090" width="1080" height="260" fill="#a5672f"/><rect y="1106" width="1080" height="244" fill="#14524a"/>
<rect x="56" y="1140" width="${grade.width + about.width + 60}" height="54" rx="14" fill="${gradeColours[plan.level]}"/>${grade.art}${about.art}
${title().art}${write(`${new URL(siteAddress).host}/lessons/${plan.id}`, 56, 1312, 36, '#ffd15c', { font: 'plain', from: 'left' }).art}
${face}${write('Mulat', 958, 1318, 36, '#fff').art}`;
}

/** The whole picture, 1080 by 1350. A post's file gives `art`, which fills the top 1090, and may shorten the subject's name. */
export function drawPost(id, { art, subject }) {
  const plan = getPlannedLesson(id);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1350" viewBox="0 0 1080 1350">${art}${board(plan, subject ?? getSubject(plan.subject).name)}</svg>`;
}

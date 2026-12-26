/**
 * Draws the picture that Facebook, Messenger and other apps show beside a link: a classroom wall with the title on the board.
 * Each is made while the site is built, so a new lesson gets one by itself. src/pages/share/[card].png.ts lists them.
 * Letters are drawn as shapes, so a card looks the same on any computer, whatever fonts it has.
 */
import { readFileSync } from 'node:fs';
import { create } from 'fontkit';
import sharp from 'sharp';
import { gradeColours, gradeDoors, roomColours } from '../components/subject-looks';
import { siteAddress } from '../config/address';
import { site } from '../config/site';
import { getLevel } from '../curriculum/levels';
import { objectAlone } from '../lessons/pictures';
import { cardSize } from './facts';

export interface Card {
  title: string;
  /** A line above the title, such as the grade and subject. */
  above?: string;
  /** Whose door and walls to draw. Without one, Mulat stands there. */
  level?: string;
}

function readFont(file: string) {
  const font = create(readFileSync(file));
  if ('fonts' in font) throw new Error(`${file} should hold one font`);
  return font;
}
const font = readFont('src/assets/fonts/grandstander-latin.woff2');
const inner = (svg: string) => svg.replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');
const drawing = (file: string) => inner(readFileSync(`public/${file}`, 'utf8').replace(/<metadata[\s\S]*?<\/metadata>/g, ''));
const mulat = drawing('mulat.svg');
const mulatBox = readFileSync('public/mulat.svg', 'utf8').match(/viewBox="([^"]+)"/)![1];
const logo = drawing('favicon.svg');

const widthOf = (text: string, size: number) => (font.layout(text).advanceWidth * size) / font.unitsPerEm;

/** One line of text, drawn from its left end, or from its middle or right end. */
function write(text: string, x: number, y: number, size: number, fill: string, from: 'left' | 'middle' | 'right' = 'left') {
  const { glyphs, positions } = font.layout(text);
  const missing = glyphs.findIndex((glyph) => glyph.id === 0);
  if (missing >= 0) throw new Error(`The font for share pictures has no "${String.fromCodePoint(...glyphs[missing].codePoints)}", in "${text}"`);
  const scale = size / font.unitsPerEm;
  let along = 0;
  const shapes = glyphs.map((glyph, i) => {
    const { xAdvance, xOffset, yOffset } = positions[i];
    const shape = `<path transform="translate(${along + xOffset} ${yOffset})" d="${glyph.path.toSVG()}"/>`;
    along += xAdvance;
    return shape;
  });
  const start = x - { left: 0, middle: 0.5, right: 1 }[from] * along * scale;
  return `<g fill="${fill}" transform="translate(${start} ${y}) scale(${scale} ${-scale})">${shapes.join('')}</g>`;
}

function wrap(text: string, size: number, width: number) {
  const lines: string[] = [];
  for (const word of text.split(/\s+/)) {
    const longer = lines.length ? `${lines.at(-1)} ${word}` : word;
    if (lines.length && widthOf(longer, size) <= width) lines[lines.length - 1] = longer;
    else lines.push(word);
  }
  return lines;
}

/** As few lines as fit, with their lengths as even as they can be, so that no word is left alone at the end. */
function balance(text: string, size: number, width: number) {
  const { length } = wrap(text, size, width);
  let narrow = width;
  while (narrow > 100 && wrap(text, size, narrow - 10).length === length && wrap(text, size, narrow - 10).every((line) => widthOf(line, size) <= width)) narrow -= 10;
  return wrap(text, size, narrow);
}

/** The title as large as the board allows. */
function fit(title: string, width: number, height: number) {
  for (let size = 104; size >= 40; size -= 4) {
    const lines = balance(title, size, width);
    if (lines.length * size * 1.08 <= height && lines.every((line) => widthOf(line, size) <= width)) return { size, lines };
  }
  throw new Error(`"${title}" is too long for a share picture`);
}

function door(id: string) {
  const [thing, fill] = gradeDoors[id];
  const [, word, number = ''] = getLevel(id).name.match(/^(.*?)(?: (\d+))?$/)!;
  // The drawing takes its colour from a CSS variable, which only browsers read.
  const picture = inner(objectAlone(thing)).replace(/var\(--picture-fill[^)]*\)/g, fill);
  return `<path d="M902 540V118q0-20 20-20h206q20 0 20 20v422z" fill="#fff"/><path d="M914 540V122q0-12 12-12h198q12 0 12 12v418z" fill="${gradeColours[id]}"/>
<rect x="938" y="134" width="174" height="122" rx="14" fill="#eaf7ff"/><svg x="973" y="143" width="104" height="104" viewBox="0 0 48 48">${picture}</svg>
${write(word, 1025, 312, 46, '#fff', 'middle')}${write(number, 1025, 462, 190, '#fff', 'middle')}<circle cx="1113" cy="418" r="9" fill="#ffd15c"/>`;
}

export function drawCard({ title, above, level }: Card) {
  const [wall, panel, floor, skirting] = roomColours[level ?? 'grade-1'].match(/#\w+/g)!;
  const board = { x: 52, y: 52, width: 800, height: 430 };
  const left = board.x + 52;
  const { size, lines } = fit(title, board.width - 104, above ? 270 : 330);
  const height = lines.length * size * 1.08;
  const top = board.y + (above ? 112 + (board.height - 112 - height) / 2 - 16 : (board.height - height) / 2);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${cardSize.width}" height="${cardSize.height}">
<rect width="1200" height="630" fill="${wall}"/><rect y="372" width="1200" height="168" fill="${panel}"/><rect y="362" width="1200" height="10" fill="#fff"/>
<rect y="540" width="1200" height="90" fill="${floor}"/><rect y="540" width="1200" height="10" fill="${skirting}"/>
<rect x="${board.x}" y="${board.y}" width="${board.width}" height="${board.height}" rx="24" fill="#a5672f"/>
<rect x="${board.x + 16}" y="${board.y + 16}" width="${board.width - 32}" height="${board.height - 32}" rx="10" fill="#14524a"/>
<rect x="690" y="455" width="72" height="11" rx="4" fill="#fff"/><rect x="774" y="455" width="40" height="11" rx="4" fill="#ffd15c"/>
${above ? write(above, left, board.y + 86, Math.min(40, (40 * (board.width - 104)) / widthOf(above, 40)), '#ffd15c') : ''}
${lines.map((line, i) => write(line, left, top + size * (0.82 + i * 1.08), size, '#fff')).join('')}
${level ? door(level) : `<svg x="860" y="232" width="332" height="332" viewBox="${mulatBox}">${mulat}</svg>`}
<svg x="52" y="558" width="60" height="60" viewBox="-8 -4 136 136">${logo}</svg>${write(`${site.name} ${site.by}`, 128, 602, 40, '#fff')}
${write(new URL(siteAddress).host, 1148, 602, 40, '#fff', 'right')}</svg>`;
}

// A drawing has few colours, so a palette makes the file about a third of the size.
export const cardPicture = (card: Card) => sharp(Buffer.from(drawCard(card))).png({ palette: true, compressionLevel: 9 }).toBuffer();

/** What every drawing of the games is made with. The drawings of one game can have a file of their own, and src/games/drawings-7-to-10.ts puts them together. */
type Stop = [at: number, colour: string, opacity?: number];
const stops = (list: Stop[]) => list.map(([at, colour, opacity]) => `<stop offset="${at}" stop-color="${colour}"${opacity === undefined ? '' : ` stop-opacity="${opacity}"`}/>`).join('');
/** From top to bottom, unless it is turned. */
export const linear = (id: string, list: Stop[], turn = 90) => `<linearGradient id="${id}"${turn === 90 ? ' x2="0" y2="1"' : turn ? ` gradientTransform="rotate(${turn} .5 .5)"` : ''}>${stops(list)}</linearGradient>`;
/** From a light spot outward. */
export const radial = (id: string, list: Stop[], x = 0.5, y = 0.5, r = 0.5) => `<radialGradient id="${id}" cx="${x}" cy="${y}" r="${r}">${stops(list)}</radialGradient>`;

export const circle = (x: number, y: number, r: number, fill: string, more = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${more}/>`;
export const ellipse = (x: number, y: number, rx: number, ry: number, fill: string, more = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" ${more}/>`;
export const box = (x: number, y: number, w: number, h: number, r: number, fill: string, more = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${more}/>`;
export const shape = (d: string, fill: string, more = '') => `<path d="${d}" fill="${fill}" ${more}/>`;
export const round = ' stroke-linecap="round" stroke-linejoin="round"';
export const line = (d: string, colour: string, thick = 2, opacity = 1) => `<path d="${d}" fill="none" stroke="${colour}" stroke-width="${thick}" stroke-opacity="${opacity}"${round}/>`;
export const paint = (name: string) => `url(#g-${name})`;
/** Points to a drawing, a place or a part in the sheet. */
export const drawn = (name: string) => `<use href="#d-${name}"/>`;
/** The same, moved and scaled. */
export const put = (name: string, x: number, y: number, size = 1) => `<use href="#d-${name}" transform="translate(${x} ${y})${size === 1 ? '' : `scale(${+size.toFixed(2)})`}"/>`;
/** Where a thing touches the table. */
export const shade = (x: number, y: number, rx: number, ry: number) => ellipse(x, y, rx, ry, paint('shade'));
export const star = (x: number, y: number, size: number) => put('star', x, y, size);

export const rod = (d: string, thick = 4) => `${line(d, '#71848e', thick)}${line(d, '#f3f8fa', thick * 0.35, 0.9)}`;

/** A place is 400 by 300, and everything else has its own size. */
export interface Drawing { w: number; h: number; art: string; /** The point of a tool that does the work. */ tip?: readonly [number, number] }

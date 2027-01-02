/**
 * Pictures for games for children of 7 to 10: warm light, soft shading, true proportions and real details.
 * docs/DESIGN.md, "Games", says how games for younger and older children look. Those bring a drawings file of their own, and the engine stays the same.
 * A place is 400 by 300. A thing has its own size in the same units, and its foot is the middle of its lower edge.
 * Every shade is a gradient, because a blur is slow on cheap phones. A page holds each drawing once, in `sheet`, and points to it with `drawn`.
 */
type Stop = [at: number, colour: string, opacity?: number];
const stops = (list: Stop[]) => list.map(([at, colour, opacity]) => `<stop offset="${at}" stop-color="${colour}"${opacity === undefined ? '' : ` stop-opacity="${opacity}"`}/>`).join('');
/** From top to bottom, unless it is turned. */
const linear = (id: string, list: Stop[], turn = 90) => `<linearGradient id="${id}"${turn === 90 ? ' x2="0" y2="1"' : turn ? ` gradientTransform="rotate(${turn} .5 .5)"` : ''}>${stops(list)}</linearGradient>`;
/** From a light spot outward. */
const radial = (id: string, list: Stop[], x = 0.5, y = 0.5, r = 0.5) => `<radialGradient id="${id}" cx="${x}" cy="${y}" r="${r}">${stops(list)}</radialGradient>`;

const paints = [
  radial('g-shade', [[0, '#3b1f0a', 0.42], [0.55, '#3b1f0a', 0.22], [1, '#3b1f0a', 0]]),
  radial('g-shine', [[0, '#fff', 0.95], [1, '#fff', 0]]),
  linear('g-gloss', [[0, '#fff', 0.85], [1, '#fff', 0.05]]),
  radial('g-corners', [[0.55, '#3b1f0a', 0], [1, '#3b1f0a', 0.28]], 0.5, 0.45, 0.75),
  linear('g-wall', [[0, '#8fcab8'], [1, '#c5e8d8']]),
  radial('g-glow', [[0, '#fff3c4', 0.95], [0.4, '#ffe39a', 0.45], [1, '#ffe39a', 0]]),
  linear('g-beam', [[0, '#fff2bd', 0.5], [1, '#fff2bd', 0]]),
  radial('g-capiz', [[0, '#fffdf0'], [0.7, '#ffeeb8'], [1, '#f6d587']], 0.4, 0.35, 0.8),
  linear('g-wood', [[0, '#f0c48c'], [0.5, '#dfa465'], [1, '#c98845']]),
  linear('g-wood-dark', [[0, '#a5672f'], [1, '#6d3f18']]),
  linear('g-edge', [[0, '#b87738'], [1, '#8a5322']]),
  linear('g-steel', [[0, '#f7fbfc'], [0.35, '#b9c7ce'], [0.55, '#e8eff2'], [1, '#8c9ea8']]),
  linear('g-steel-side', [[0, '#8c9ea8'], [0.3, '#f4f8fa'], [0.6, '#b4c3ca'], [1, '#7f929c']], 0),
  radial('g-water', [[0, '#e4f8fd'], [0.6, '#a5dcee'], [1, '#62b1d0']], 0.42, 0.35, 0.75),
  linear('g-drop', [[0, '#eafaff'], [1, '#6bbcdc']]),
  radial('g-plate', [[0, '#fff'], [0.72, '#fbfcfc'], [0.9, '#e9eff1'], [1, '#cfdade']], 0.45, 0.4, 0.6),
  radial('g-well', [[0, '#fff'], [0.8, '#f6f9fa'], [1, '#d5e0e4']], 0.55, 0.6, 0.55),
  linear('g-under', [[0, '#d3dee2'], [1, '#9fb0b8']]),
  linear('g-blade', [[0, '#fdfefe'], [0.5, '#c4d0d6'], [0.52, '#eef3f5'], [1, '#98a9b2']]),
  linear('g-blue', [[0, '#3f8fc0'], [0.25, '#8fd0ee'], [0.6, '#4a9fd0'], [1, '#27689a']], 0),
  linear('g-red', [[0, '#b9332c'], [0.25, '#ff8a78'], [0.6, '#e2493f'], [1, '#97221f']], 0),
  linear('g-green', [[0, '#2f7d3c'], [0.25, '#94d684'], [0.6, '#4fa552'], [1, '#22622f']], 0),
  linear('g-leaf', [[0, '#9ede7b'], [1, '#2f8a3f']], 60),
  linear('g-yellow', [[0, '#ffe98a'], [1, '#f2b02c']]),
  linear('g-scour', [[0, '#5fb765'], [1, '#2c7c40']]),
  linear('g-soap', [[0, '#5aa83a', 0.95], [0.3, '#c9f29b', 0.9], [0.65, '#86cf55', 0.95], [1, '#43892c', 0.95]], 0),
  linear('g-iron', [[0, '#7a8592'], [0.4, '#4b5562'], [1, '#262d37']]),
  radial('g-oil', [[0, '#f7c65a'], [1, '#a9641b']], 0.4, 0.3, 0.7),
  radial('g-sauce', [[0, '#c9763a'], [0.7, '#93491b'], [1, '#6e3210']], 0.38, 0.3, 0.75),
  radial('g-rice', [[0, '#fff'], [0.7, '#f6f1e4'], [1, '#d9cdb2']], 0.4, 0.25, 0.8),
  linear('g-glass', [[0, '#8fc7de', 0.75], [0.18, '#fff', 0.65], [0.5, '#d7f0f8', 0.35], [0.85, '#a7d8ea', 0.55], [1, '#6fb0cb', 0.8]], 0),
  radial('g-bubble', [[0, '#fff', 0.55], [0.62, '#e6f7ff', 0.5], [0.82, '#c5e4fb', 0.75], [0.93, '#f3d9f7', 0.9], [1, '#9cc9e4', 0.95]]),
  radial('g-foam', [[0, '#fff'], [0.75, '#eef9fe'], [1, '#c4e3f2']], 0.42, 0.38, 0.65),
  linear('g-cloth', [[0, '#a8dcf2'], [0.3, '#6fbbe0'], [0.55, '#9fd6f0'], [1, '#4796c2']], 20),
  linear('g-finger', [[0, '#f3c79d'], [1, '#dda06f']]),
  linear('g-palm', [[0, '#e0a474'], [1, '#c98957']]),
  linear('g-arm', [[0, '#c98957'], [1, '#d59a69']]),
  linear('g-sleeve', [[0, '#ffdc6e'], [1, '#e59a22']]),
  linear('g-clay', [[0, '#a8502a'], [0.3, '#ec9a6b'], [1, '#8f3f1f']], 0),
  radial('g-star', [[0, '#fff'], [0.5, '#fff0a8'], [1, '#ffc93d']]),
  `<pattern id="g-terrazzo" width="70" height="64" patternUnits="userSpaceOnUse">${[[9, 12, 40], [30, 40, 100], [48, 9, 160], [61, 50, 20], [16, 56, 75], [52, 30, 130]].map(([x, y, turn], i) => `<ellipse cx="${x}" cy="${y}" rx="${3 + (i % 3)}" ry="2" fill="${['#c9b48e', '#9fc7b8', '#e0a27c'][i % 3]}" fill-opacity=".5" transform="rotate(${turn} ${x} ${y})"/>`).join('')}</pattern>`,
  '<pattern id="g-tiles" width="50" height="46" patternUnits="userSpaceOnUse"><path d="M1 1h48v44H1z" fill="#fff" fill-opacity=".16"/><path d="M1.500 45V1.500H49" fill="none" stroke="#fff" stroke-opacity=".5"/><path d="M1 45h48V1" fill="none" stroke="#3f8f78" stroke-opacity=".28"/></pattern>',
].join('');

const circle = (x: number, y: number, r: number, fill: string, more = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${more}/>`;
const ellipse = (x: number, y: number, rx: number, ry: number, fill: string, more = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" ${more}/>`;
const box = (x: number, y: number, w: number, h: number, r: number, fill: string, more = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${more}/>`;
const shape = (d: string, fill: string, more = '') => `<path d="${d}" fill="${fill}" ${more}/>`;
const round = ' stroke-linecap="round" stroke-linejoin="round"';
const line = (d: string, colour: string, thick = 2, opacity = 1) => `<path d="${d}" fill="none" stroke="${colour}" stroke-width="${thick}" stroke-opacity="${opacity}"${round}/>`;
const paint = (name: string) => `url(#g-${name})`;
/** Points to a drawing, a place or a part in the sheet. */
export const drawn = (name: string) => `<use href="#d-${name}"/>`;
/** The same, moved and scaled. */
const put = (name: string, x: number, y: number, size = 1) => `<use href="#d-${name}" transform="translate(${x} ${y})${size === 1 ? '' : `scale(${+size.toFixed(2)})`}"/>`;
/** Where a thing touches the table. */
const shade = (x: number, y: number, rx: number, ry: number) => ellipse(x, y, rx, ry, paint('shade'));
const bubble = (x: number, y: number, r: number) => put('bubble', x, y, r / 10);
/** The same places every time, without a list of numbers: a sunflower's spiral. */
const spiral = (count: number, radius: number) => Array.from({ length: count }, (_, i) => {
  const turn = i * 2.39996, far = radius * Math.sqrt((i + 0.5) / count);
  return [Math.round(105 + far * Math.cos(turn)), Math.round(105 + far * Math.sin(turn))] as const;
});
const star = (x: number, y: number, size: number) => put('star', x, y, size);

/** A painted plate from above, 210 wide. */
const garland = Array.from({ length: 16 }, (_, i) => `<g transform="rotate(${i * 22.5} 105 105)"><path d="M105 14c5 2 7 7 5 12-5-1-8-6-5-12z" fill="#3d87b8"/><path d="M118 17c5 0 8 4 8 8-5 1-9-3-8-8z" fill="#7db8d8"/></g>`).join('');
const plateBase = `${ellipse(110, 116, 116, 112, paint('shade'))}${circle(105, 105, 104, paint('plate'))}${circle(105, 105, 99, 'none', 'stroke="#3d87b8" stroke-width="2.500"')}${garland}${circle(105, 105, 70, paint('well'))}${circle(105, 105, 70, 'none', 'stroke="#b7c7ce" stroke-width="1.200"')}`;
const plateTop = (on: string) => drawn('plate-base') + on;
const gloss = `${shape('M36 74a78 78 0 0 1 44-43c5 4 3 9-3 12a72 72 0 0 0-30 33c-4 5-10 4-11-2z', paint('gloss'))}${shape('M150 166a72 72 0 0 0 22-28c4 0 5 4 3 8a76 76 0 0 1-20 24c-4 1-6-1-5-4z', '#fff', 'fill-opacity=".7"')}`;
const grains = [[96, 96, 20], [140, 104, 80], [84, 124, 130], [116, 72, 50], [148, 148, 10], [70, 68, 100], [104, 168, 40], [170, 112, 150], [58, 120, 30], [124, 150, 95], [48, 58, 60], [160, 62, 10]];
const dirt = `<g>
  ${shape('M44 84c8-30 36-24 50-32 20-12 46 2 44 24-2 16-24 12-28 28-6 20-28 12-42 20-18 9-32-18-24-40z', paint('sauce'))}${line('M58 86c8-16 24-10 34-18M66 104c6-4 12-4 16-8', '#f0ab6f', 4, 0.7)}
  ${shape('M116 128c16-12 46-9 50 10 4 20-16 32-34 26-22-4-32-24-16-36z', paint('oil'))}${line('M128 138c10-7 20-4 24 2', '#fff0c0', 4, 0.85)}
  ${shape('M58 146c12-7 28 0 25 12s-21 13-28 6-5-14 3-18z', paint('sauce'))}${line('M62 152c4-3 9-2 12 0', '#f0ab6f', 3, 0.7)}
  ${shape('M152 62c12-2 23 10 18 21s-23 4-26-5 0-14 8-16z', paint('oil'))}
  ${shape('M88 84c10-16 28-20 44-14-6 16-26 24-44 14z', paint('leaf'))}${line('M92 83c12-2 24-6 36-12', '#d9f5bf', 1.6)}
  ${grains.map(([x, y, turn]) => `<g transform="translate(${x} ${y}) rotate(${turn})">${ellipse(1, 2, 8, 4, '#3b1f0a', 'fill-opacity=".25"')}${ellipse(0, 0, 8, 4, paint('rice'))}</g>`).join('')}
</g>`;
const foam = `${circle(105, 105, 95, paint('foam'), 'fill-opacity=".96"')}${`<g fill-opacity=".55">${spiral(14, 90).map(([x, y]) => circle(x, y, 20, '#fff')).join('')}</g>`}${spiral(52, 90).map(([x, y], i) => bubble(x, y, 6 + ((i * 7) % 10))).join('')}`;

const pores = (wide: number, high: number) => [[0.12, 0.3], [0.24, 0.16], [0.36, 0.38], [0.5, 0.2], [0.6, 0.42], [0.7, 0.18], [0.82, 0.34], [0.91, 0.18]].map(([x, y], i) => ellipse(Math.round(x * wide), Math.round(y * high), wide * (0.022 + (i % 3) * 0.008), high * 0.045, '#c9861a', 'fill-opacity=".55"')).join('');
const sponge = (wide: number, high: number) => {
  const r = Math.round(high * 0.2), cut = Math.round(high * 0.6);
  return `${box(0, 0, wide, high * 0.8, r, paint('yellow'))}${pores(wide, high)}${line(`M${r} 3h${wide - 2 * r}`, '#fff', 3, 0.55)}${shape(`M0 ${cut}h${wide}v${high - cut - r}q0 ${r}-${r} ${r}H${r}q-${r} 0-${r}-${r}z`, paint('scour'))}${line(`M4 ${cut + 6}h${wide - 8}M4 ${cut + 13}h${wide - 8}`, '#1f5f30', 1.4, 0.35)}`;
};
/** A child's hand from above, reaching in from the lower right. The middle of its palm is at 0, 0. */
const hand = `<g transform="rotate(-34)">${shape('M-17 22c-1 26-2 44-4 66h44c-2-24-1-42 2-66z', paint('arm'))}${shape('M-27 76q27-11 54 0l7 64h-68z', paint('sleeve'))}${line('M-26 84q26-9 52 0', '#c97f12', 2.5, 0.6)}
  <g transform="translate(-24 14) rotate(-42)">${box(-8, -42, 16, 48, 8, paint('finger'))}${ellipse(-1, -35, 4, 4.5, '#fbe3d0')}</g>
  ${[[-28, -54, 46, -7], [-13.5, -62, 54, -2], [1, -60, 52, 3], [15, -50, 44, 9]].map(([x, y, long, turn]) => `<g transform="rotate(${turn} ${x + 6} 0)">${box(x, y, 13.5, long, 6.7, paint('finger'))}${ellipse(x + 6.7, y + 6.5, 3.6, 4.2, '#fbe3d0')}${line(`M${x + 4} ${y + 21}q3 1.500 6 0`, '#a8683c', 1.2, 0.45)}</g>`).join('')}
  ${shape('M-29-14c4-8 12-8 15-3 3-6 12-6 15 0 3-5 12-5 15 1 4-4 12-2 14 5 3 14-1 32-8 42-9 7-30 7-39 0-9-10-14-30-12-45z', paint('palm'))}${line('M-14-14v7M1-14v7M16-12l-1 7', '#a8683c', 1.4, 0.4)}</g>`;

/** A plate that stands on its edge, around its middle. */
const standingPlate = (x: number, y: number) => `${ellipse(x + 4, y + 1, 41, 48, paint('under'))}${ellipse(x, y, 41, 48, paint('plate'))}${ellipse(x, y, 37, 44, 'none', 'stroke="#3d87b8" stroke-width="2"')}${Array.from({ length: 12 }, (_, i) => circle(Math.round(x + 32 * Math.cos(i * 0.5236)), Math.round(y + 38 * Math.sin(i * 0.5236)), 2.2, i % 2 ? '#7db8d8' : '#3d87b8')).join('')}${ellipse(x, y, 25, 31, paint('well'))}${shape(`M${x - 22} ${y - 20}q8-18 20-20 2 5-4 8-8 5-11 14-4 3-5-2z`, paint('gloss'))}`;
const rod = (d: string, thick = 4) => `${line(d, '#71848e', thick)}${line(d, '#f3f8fa', thick * 0.35, 0.9)}`;
const rackBack = rod('M16 96V58M44 96V48M72 96V46M100 96V45M128 96V46M156 96V48M184 96V58M16 58q84-26 168 0');
const rackFront = `${shape('M10 94h180l-7 32H17z', '#dfe9ed', 'fill-opacity=".45"')}${rod('M10 92l7 34h166l7-34M30 94l5 31M56 94l3 31M83 94l1 31M117 94l-1 31M144 94l-3 31M170 94l-5 31')}${rod('M6 90h188', 6)}${rod('M28 128v6M172 128v6', 6)}`;

const pailBack = `${line('M10 36C14-6 90-6 94 36', '#71848e', 4)}${line('M12 30C20-3 84-3 92 30', '#fff', 1.4, 0.7)}${ellipse(52, 38, 45, 12, '#1c4a27')}`;
const pailFront = `${shape('M7 38c2 16 88 16 90 0l-10 76c-2 10-68 10-70 0z', paint('green'))}${line('M7 38c2 16 88 16 90 0', '#c4f0b4', 3, 0.8)}${shape('M36 96c-8-18 6-34 34-32 2 24-12 40-34 32z', '#eaf7d8', 'fill-opacity=".92"')}${line('M36 96c8-12 16-20 28-27M46 84l-2-9M54 77l9 2', '#3f9148', 2)}`;

const rice = `${shade(30, 31, 32, 6)}${shape('M2 29C3 11 17 3 30 2s26 10 27 27c-10 5-46 5-55 0z', paint('rice'))}${[[14, 20, 20], [24, 11, -30], [36, 9, 15], [44, 19, 50], [31, 21, -10], [21, 27, 0], [40, 27, -20], [10, 27, 60]].map(([x, y, turn]) => ellipse(x, y, 4.5, 2, '#fff', `stroke="#d9cdb2" stroke-width=".8" transform="rotate(${turn} ${x} ${y})"`)).join('')}`;
const peel = `${shade(36, 39, 36, 6)}${shape('M34 5h8c0 10 6 15 27 21q5 5-2 9c-14 0-24-5-29-11-1 9-3 14-9 18q-9 2-8-6c3-5 4-8 4-13-6 5-12 7-22 7q-6-5 0-9C21 17 32 14 34 5z', paint('yellow'))}${line('M37 9c0 10-4 14-14 18M40 10c2 8 10 13 22 17M36 20c0 8-2 13-7 17', '#c98a14', 1.6, 0.6)}${shape('M33 7l1-6h8v6z', '#7a4a1e')}`;
const leaf = `${shade(32, 37, 28, 5)}${shape('M4 35C2 12 26-1 57 5c0 25-23 39-48 31z', paint('leaf'))}${line('M3 39C16 27 30 16 48 11M20 26l-3-12M31 19L30 8M27 22l14 5M17 29l11 5', '#dff7c6', 1.8, 0.85)}`;

const top = `${box(0, 0, 368, 242, 25, paint('wood'))}${line('M12 30q90-10 170 0t174-2M12 84q100 10 180 0t164 2M12 138q90-12 170 0t174-4M12 196q110 8 180 0t164 2', '#a86a2c', 1.6, 0.35)}${line('M30 56q100-8 180 0M150 112q90 6 180 0M30 168q80 6 150 0M220 216q60-6 120 0', '#fff', 1.4, 0.22)}`;
const puddle = (d: string) => `<g transform="translate(2 4)">${shape(d, '#6d3f18', 'fill-opacity=".3"')}</g>${shape(d, paint('water'), 'fill-opacity=".86"')}`;

export const drawings: Record<string, { w: number; h: number; art: string; /** The point of a tool that does the work. */ tip?: readonly [number, number] }> = {
  cup: { w: 76, h: 70, art: `${shade(32, 65, 36, 7)}${line('M52 22c28-6 28 30 0 28', '#2f7cab', 9)}${line('M52 20c26-5 26 28 0 26', '#9ad6f0', 3, 0.8)}${shape('M3 9h54l-5 50c-1 8-43 8-44 0z', paint('blue'))}${ellipse(30, 9, 27, 7, '#dff2fa')}${ellipse(30, 10.5, 22, 4.500, '#27689a')}${shape('M12 24c4-1 6 0 6 3l3 26c-4 2-6 1-7-2z', '#fff', 'fill-opacity=".45"')}` },
  knife: { w: 140, h: 38, art: `${shade(70, 32, 72, 6)}${shape('M52 7h62c14 3 23 12 25 22H52z', paint('blade'))}${line('M56 28h80', '#fff', 2)}${box(0, 6, 56, 21, 9, paint('wood-dark'))}${line('M8 11h38', '#e2a566', 3, 0.6)}${circle(15, 17, 3, '#ffd98a')}${circle(38, 17, 3, '#ffd98a')}` },
  spoon: { w: 128, h: 36, art: `${shade(64, 30, 64, 6)}${shape('M52 14c30 4 50-3 70-1 8 1 8 9 0 9-24 2-44-4-70-1z', paint('steel'))}${ellipse(31, 17, 30, 14, paint('steel'))}${ellipse(30, 18, 22, 9, '#90a3ad')}${ellipse(34, 20, 17, 6, '#e9f1f4')}${ellipse(22, 13, 8, 2.6, '#fff')}` },
  'plate-side': { w: 200, h: 74, art: `${shade(100, 65, 98, 9)}${shape('M6 32c18 34 50 36 94 36s76-2 94-36z', paint('under'))}${ellipse(100, 32, 98, 29, paint('plate'))}${ellipse(100, 32, 92, 26, 'none', 'stroke="#3d87b8" stroke-width="2.500"')}${ellipse(100, 34, 64, 16.5, paint('well'))}${ellipse(100, 34, 64, 16.5, 'none', 'stroke="#b7c7ce"')}${shape('M18 28c10-14 30-19 50-20 3 4-4 5-12 7-14 3-22 7-30 14-5 3-9 2-8-1z', paint('gloss'))}` },
  rice: { w: 60, h: 36, art: rice },
  peel: { w: 74, h: 45, art: peel },
  leaf: { w: 62, h: 41, art: leaf },
  pail: { w: 104, h: 126, art: `${shade(52, 118, 54, 9)}${drawn('pail-back')}${drawn('pail-front')}` },
  'pail-full': { w: 104, h: 126, art: `${shade(52, 118, 54, 9)}${drawn('pail-back')}${put('rice', 20, 12)}${put('peel', 6, 10, 0.8)}${put('leaf', 46, 4, 0.8)}${drawn('pail-front')}` },
  sponge: { w: 132, h: 74, art: `${shade(66, 66, 70, 9)}${drawn('sponge-body')}` },
  'sponge-soapy': { w: 150, h: 104, art: `${shade(75, 96, 78, 9)}${put('sponge-body', 9, 30)}${[[34, 32, 15], [58, 26, 18], [86, 28, 17], [110, 28, 14], [124, 40, 11], [72, 42, 12], [46, 44, 10], [20, 44, 10], [96, 46, 10]].map(([x, y, r]) => circle(x, y, r * 0.9, '#fff', 'fill-opacity=".7"') + bubble(x, y, r)).join('')}${bubble(132, 14, 7)}${bubble(44, 7, 6)}${bubble(94, 6, 4)}` },
  soap: { w: 76, h: 144, art: `${shade(38, 137, 40, 7)}${box(29, 2, 18, 16, 4, '#f4f6f7')}${line('M33 5v10', '#b6c2c8', 2)}${box(23, 14, 30, 17, 5, paint('red'))}${shape('M24 30h28c16 7 23 17 23 33v62c0 9-6 13-14 13H15c-8 0-14-4-14-13V63c0-16 7-26 23-33z', paint('soap'))}${shape('M12 66c0-12 5-19 13-24 4 2 1 6-2 10-4 6-5 12-5 20-2 4-6 1-6-6z', '#fff', 'fill-opacity=".65"')}${box(11, 72, 54, 48, 8, '#fff', 'fill-opacity=".94"')}${box(11, 72, 54, 12, 6, '#ffd15c')}${bubble(28, 102, 10)}${bubble(46, 96, 8)}${bubble(46, 111, 5)}` },
  pan: { w: 150, h: 70, art: `${shade(56, 62, 58, 8)}${shape('M98 24l46-16c8-1 8 9 2 12L100 38z', paint('wood-dark'))}${line('M104 25l38-13', '#e2a566', 2.4, 0.6)}${shape('M2 19h104c-1 34-16 45-52 45S3 53 2 19z', paint('iron'))}${ellipse(54, 19, 52, 13.5, '#8b97a3')}${ellipse(54, 20, 46, 10.5, '#222932')}${shape('M18 20c8-8 22-4 32-7 14-4 38 0 40 7-4 9-24 6-34 8-16 3-36 1-38-8z', paint('oil'))}${line('M30 20q9-5 18-2M62 22q9 1 14-2', '#fff0c0', 3, 0.85)}${line('M10 34c2 12 8 19 18 23', '#b8c4cf', 4, 0.5)}` },
  glass: { w: 66, h: 98, art: `${shade(33, 91, 34, 7)}${shape('M4 9h58l-8 78c-1 8-41 8-42 0z', paint('glass'))}${shape('M13 82c4 6 36 6 40 0l-1 5c-1 8-37 8-38 0z', '#5d9fbd', 'fill-opacity=".6"')}${ellipse(33, 9, 29, 7, '#fff', 'fill-opacity=".5"')}${ellipse(33, 9, 29, 7, 'none', 'stroke="#7fb9d2" stroke-width="1.800"')}${shape('M13 20c4-1 6 0 6 4l4 50c-4 2-6 0-6-4z', '#fff', 'fill-opacity=".9"')}${line('M52 22l-4 44', '#fff', 2.4, 0.7)}` },
  'plate-stained': { w: 140, h: 56, art: `${shade(70, 48, 70, 8)}${shape('M5 23c12 24 34 27 65 27s53-3 65-27z', paint('under'))}${ellipse(70, 23, 68, 21, paint('plate'))}${ellipse(70, 23, 63, 18.5, 'none', 'stroke="#3d87b8" stroke-width="2"')}${ellipse(70, 24, 44, 11.5, paint('well'))}${shape('M46 24c4-9 20-6 28-8 10-3 24 2 22 8-3 8-18 5-26 7-10 3-26 2-24-7z', paint('sauce'))}${line('M54 23q8-5 16-3', '#f0ab6f', 2.6, 0.8)}${ellipse(88, 21, 5, 2.4, paint('rice'))}${ellipse(62, 28, 5, 2.4, paint('rice'))}` },
  'plate-dirty': { w: 210, h: 210, art: plateTop(dirt + gloss) },
  'plate-soapy': { w: 210, h: 210, art: plateTop(foam) },
  'plate-clean': { w: 210, h: 210, art: plateTop(`${gloss}${star(160, 50, 1.5)}${star(58, 152, 1)}${star(138, 138, 0.8)}`) },
  'sponge-hand': { w: 150, h: 150, tip: [56, 50], art: `${ellipse(60, 58, 60, 36, paint('shade'))}<g transform="translate(4 18) rotate(-6 50 30)">${sponge(104, 62)}</g>${[[10, 76, 9], [26, 84, 6], [102, 74, 8], [88, 82, 6], [4, 62, 5], [108, 34, 5]].map(([x, y, r]) => bubble(x, y, r)).join('')}${put('hand', 82, 72)}` },
  dipper: { w: 170, h: 170, tip: [27, 104], art: `${shape('M66 32c22 8 50 28 72 50l-11 13C106 76 84 60 62 52z', paint('red'))}${shape('M8 28c2 14 70 14 72 0l-8 34c-4 10-52 10-56 0z', paint('red'))}${ellipse(44, 28, 37, 11, '#ffb0a3')}${ellipse(44, 29, 32, 8, paint('water'))}${line('M26 28q8-4 16 0t16 0', '#fff', 1.8, 0.9)}${shape('M10 32c-4 22-2 44 0 66 6 12 28 12 32 0 0-18-6-30-16-40-8-8-12-16-16-26z', paint('drop'), 'fill-opacity=".88"')}${line('M14 50c1 16 2 30 4 44M24 66c4 8 7 18 8 28', '#fff', 2.6, 0.85)}${ellipse(26, 103, 24, 9, '#eafaff', 'fill-opacity=".85"')}${put('hand', 126, 88, 0.72)}` },
  'plate-front': { w: 90, h: 104, art: `${shade(47, 99, 38, 5)}${put('plate-standing', 43, 50)}` },
  rack: { w: 200, h: 142, art: `${shade(100, 134, 104, 8)}${drawn('rack-back')}${drawn('rack-front')}` },
  'rack-full': { w: 200, h: 142, art: `${shade(100, 134, 104, 8)}${drawn('rack-back')}${put('plate-standing', 98, 50)}${drawn('rack-front')}` },
  'rack-two': { w: 200, h: 142, art: `${shade(100, 134, 104, 8)}${drawn('rack-back')}${put('plate-standing', 62, 50)}${put('plate-standing', 144, 58, 0.8)}${drawn('rack-front')}` },
  'cloth-hand': { w: 160, h: 160, tip: [58, 54], art: `${shape('M4 22q16-14 34-5t34-3 38 4q-6 16 2 34t-4 38q-24 8-40 1t-36 4-30-6q6-16 0-32T4 22z', '#5a3212', 'fill-opacity=".35" transform="translate(4 6)"')}${shape('M4 22q16-14 34-5t34-3 38 4q-6 16 2 34t-4 38q-24 8-40 1t-36 4-30-6q6-16 0-32T4 22z', paint('cloth'))}${line('M20 18q-5 34 0 70M46 20q-6 34 0 70M78 16q-6 36 0 74M100 18q-4 34 2 68', '#fff', 5, 0.45)}${put('hand', 74, 70)}` },
  'table-wet': { w: 368, h: 242, art: `${drawn('table-top')}<g transform="translate(12 22)">${puddle('M40 60c10-26 60-34 84-16s50-4 62 16-10 40-36 36-30 20-62 14-58-24-48-50z')}${puddle('M220 110c12-20 64-22 80 0s0 52-34 52-62-28-46-52z')}${puddle('M70 150c8-10 34-8 38 4s-12 20-26 18-18-14-12-22z')}${puddle('M252 40c8-8 26-6 28 4s-10 14-20 12-14-10-8-16z')}${line('M66 56c10-12 30-14 44-6M242 120c10-10 28-12 40-4M82 153c6-5 12-4 16 0M259 41c5-4 11-3 14 1', '#fff', 5, 0.85)}${[[206, 52, 8], [150, 146, 9], [200, 172, 6], [36, 122, 7], [304, 70, 6], [140, 112, 5]].map(([x, y, r]) => bubble(x, y, r)).join('')}</g>` },
  'table-dry': { w: 368, h: 242, art: `${drawn('table-top')}${ellipse(130, 70, 130, 60, paint('shine'), 'fill-opacity=".45"')}${star(90, 80, 1.3)}${star(250, 62, 1)}${star(196, 142, 1.5)}` },
  // Small pieces: the engine throws bubbles, drops and stars, and larger drawings use them.
  bubble: { w: 20, h: 20, art: `${circle(0, 0, 10, paint('bubble'))}${shape('M-6-2c1-4 4-5 6-5 1 2-1 2-2 3-1 1-2 2-2 3-1 1-2 0-2-1z', '#fff')}${circle(4.5, 4.5, 1.4, '#fff', 'fill-opacity=".9"')}` },
  drop: { w: 12, h: 18, art: `${shape('M0-9c5 6 6 9 6 12a6 6 0 0 1-12 0c0-3 1-6 6-12z', paint('drop'))}${ellipse(-2, 3, 1.4, 2.4, '#fff')}` },
  star: { w: 32, h: 32, art: `${circle(0, 0, 14, paint('shine'), 'fill-opacity=".7"')}${shape('M0-15C1.500-4 4-1.500 15 0 4 1.500 1.500 4 0 15-1.500 4-4 1.500-15 0-4-1.500-1.500-4 0-15z', paint('star'))}` },
};
/** Thrown by the engine, so they are on every page with a game. */
const thrown = ['bubble', 'drop', 'star'];
/** What several drawings share. */
const parts: Record<string, string> = {
  hand, 'plate-base': plateBase, 'plate-standing': standingPlate(0, 0), 'rack-back': rackBack, 'rack-front': rackFront,
  'pail-back': pailBack, 'pail-front': pailFront, 'sponge-body': sponge(132, 66), 'table-top': top, pane: box(0, 0, 21, 21, 2, paint('capiz')),
};

const panes = Array.from({ length: 24 }, (_, i) => `<use href="#d-pane" x="${+(131 + (i % 6) * 23.4).toFixed(1)}" y="${+(13 + Math.floor(i / 6) * 23.4).toFixed(1)}" opacity="${+(0.82 + ((i * 5) % 7) * 0.03).toFixed(2)}"/>`).join('');
const vine = (x: number, y: number, turn: number, size = 1) => `<path transform="translate(${x} ${y}) rotate(${turn}) scale(${size})" d="M0 0c-2-9 4-15 12-16 2 9-3 15-12 16z" fill="${paint('leaf')}"/>`;
const jar = (x: number, fill: string) => `${box(x, 34, 24, 30, 5, '#eaf7fb', 'fill-opacity=".75"')}${box(x + 2, 44, 20, 18, 3, fill)}${box(x - 1, 28, 26, 8, 3, paint('wood-dark'))}${box(x + 4, 38, 3, 22, 1.5, '#fff', 'fill-opacity=".8"')}`;

export const places = {
  /** The wall and the worktop, with afternoon light through a capiz shell window. Things stand between 220 and 270. */
  kitchen: `${box(0, 0, 400, 200, 0, paint('wall'))}${box(0, 0, 400, 184, 0, paint('tiles'))}${ellipse(200, 64, 190, 120, paint('glow'))}
    ${box(118, 2, 164, 116, 5, paint('wood-dark'))}${box(126, 9, 148, 101, 3, '#8a5322')}${panes}${line('M200 9v101', '#7a4a1e', 5)}${box(108, 114, 184, 10, 3, paint('wood'))}
    ${shape('M126 110h148l70 190H20z', paint('beam'))}
    ${rod('M12 32h92', 4)}${line('M26 33v10M56 33v8M86 33v10', '#71848e', 3)}${box(23, 42, 6, 26, 3, paint('steel-side'))}${shape('M13 66h26c0 12-5 17-13 17s-13-5-13-17z', paint('steel-side'))}${box(53, 40, 6, 18, 3, paint('wood-dark'))}${circle(56, 74, 19, paint('iron'))}${circle(56, 74, 14, '#2f3742')}${shape('M47 66c4-5 10-6 14-4-4 1-8 4-11 8z', '#fff', 'fill-opacity=".45"')}${box(83, 42, 6, 30, 3, paint('wood'))}${ellipse(86, 80, 9, 13, paint('wood'))}
    ${ellipse(344, 76, 56, 8, paint('shade'))}${box(292, 64, 102, 9, 3, paint('wood'))}${jar(300, '#fbf4de')}${jar(330, '#6fa04a')}${shape('M360 44h30l-4 20h-22z', paint('clay'))}${box(358, 40, 34, 7, 3, '#d9774a')}
    ${line('M380 42c12 14 8 34 4 52M368 42c-8 12-6 20-8 30', '#3f8f45', 2)}${[[374, 42, -50, 1.3], [378, 42, 10, 1.4], [370, 42, -100, 1.1], [384, 44, 50, 1.1], [388, 60, 60, 0.9], [387, 74, 150, 0.9], [385, 88, 90, 0.8], [364, 54, -150, 0.8], [361, 68, 160, 0.8]].map(([x, y, turn, size]) => vine(x, y, turn, size)).join('')}
    ${box(0, 180, 400, 104, 0, paint('wood'))}${box(0, 178, 400, 6, 0, '#fbe0b4')}${box(0, 172, 400, 7, 0, '#3b1f0a', 'fill-opacity=".14"')}${line('M0 206q110 8 210 0t190 2M0 240q90-8 180 0t220-2M60 192q50 4 90 0M250 222q60 5 120 0M20 262q80 6 150 0t150 0', '#a86a2c', 1.5, 0.3)}${ellipse(200, 232, 190, 42, paint('shine'), 'fill-opacity=".42"')}${box(0, 282, 400, 18, 0, paint('edge'))}${box(0, 281, 400, 3, 0, '#fbe0b4', 'fill-opacity=".8"')}${box(0, 0, 400, 300, 0, paint('corners'))}`,
  /** The sink from above. */
  sink: `${box(0, 0, 400, 300, 0, '#f1e6d2')}${box(0, 0, 400, 300, 0, paint('terrazzo'))}
    ${box(26, 24, 352, 268, 38, '#3b1f0a', 'fill-opacity=".22"')}${box(22, 18, 356, 268, 38, paint('steel'))}${box(36, 32, 328, 240, 28, '#6d818c')}${box(40, 37, 320, 233, 25, paint('water'))}
    ${line('M60 90q20-14 40 0t40-4M270 64q22 12 40-2t34 6M56 214q18 14 38 0t34 6M282 238q20-14 40 0t24-6M58 150q10-8 20 0M322 150q10 8 22 0', '#fff', 3, 0.6)}${line('M74 116q16-8 30 2M296 100q18-10 34 2M70 186q16 10 30 0M300 200q16 8 30-2', '#fff', 1.8, 0.45)}
    ${[[62, 60, 12], [78, 54, 8], [58, 78, 8], [92, 62, 6], [338, 246, 13], [322, 254, 8], [344, 226, 8], [306, 256, 5], [340, 62, 7], [66, 248, 9], [80, 254, 6]].map(([x, y, r]) => circle(x, y, r, '#fff', 'fill-opacity=".6"') + bubble(x, y, r)).join('')}
    ${ellipse(206, 40, 30, 22, paint('shade'))}${shape('M178-4h44v30c0 24-44 24-44 0z', paint('steel-side'))}${ellipse(200, 34, 15, 8, '#5d707b')}${box(190, 0, 5, 26, 2.500, '#fff', 'fill-opacity=".8"')}${circle(140, 8, 14, paint('steel'))}${circle(140, 8, 6, '#e2493f')}${circle(260, 8, 14, paint('steel'))}${circle(260, 8, 6, '#4a9fd0')}${box(0, 0, 400, 300, 0, paint('corners'))}`,
  /** The table from above. */
  table: `${box(0, 0, 400, 300, 0, '#5f9c8a')}${box(0, 0, 400, 300, 0, paint('tiles'))}${box(18, 46, 372, 250, 28, '#0d2b24', 'fill-opacity=".35"')}${box(12, 36, 376, 250, 28, paint('wood-dark'))}<g transform="translate(16 38)">${drawn('table-top')}</g>${box(0, 0, 400, 300, 0, paint('corners'))}`,
} as const;

/** A place with its things in it. The page or picture around it holds the drawings, from sheet(). */
export const sceneOf = ({ place, things }: { place: string; things: { art: string; at: readonly [number, number] }[] }) =>
  drawn(place) + things.map(({ art, at: [x, y] }) => {
    const { w, h } = drawings[art];
    return `<g transform="translate(${x - w / 2} ${y - h})">${drawn(art)}</g>`;
  }).join('');

const artOf = (name: string) => parts[name] ?? places[name as keyof typeof places] ?? drawings[name].art;
/** Leaves out what the browser takes as given, so that the page stays light. */
const slim = (art: string) => art.replace(/\n\s*/g, '').replace(/ (?:(?:x|y|cx|cy|rx)="0"|stroke-opacity="1")/g, '').replace(/(?<=[" (])0\./g, '.').replaceAll(' />', '/>');
/** A drawing with its name. Its lines take their round ends from the group, so that the page says it once for each drawing. */
const group = (name: string) => {
  const art = slim(artOf(name));
  return `<g id="d-${name}"${art.includes(round) ? round : ''}>${art.replaceAll(round, '')}</g>`;
};

/** Holds the colours, and each named drawing once with all that it points to. It comes before the drawings that point to it. */
export function sheet(names: string[]): string {
  const wanted = new Set([...names, ...thrown]);
  // A set goes on to what is added while it is read.
  for (const name of wanted) for (const [, part] of artOf(name).matchAll(/#d-([a-z-]+)/g)) wanted.add(part);
  return `<svg width="0" height="0" class="game-sheet" aria-hidden="true"><defs>${slim(paints)}${[...wanted].map(group).join('')}</defs></svg>`;
}

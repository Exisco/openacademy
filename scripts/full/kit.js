// The board of a lesson's full video, 1280 by 720. `npm run video -- make` joins this and a scene from this folder, and Khan Explainer renders it.
// `SITE` has the site's name, Mulat's face and the voice. `write`, `stroke`, `g`, `C`, `seg` and `scene` are Khan Explainer's. Don't reuse its names, such as `line`, `box`, `ring` and `check`.
//
// Everything below that draws gives back "ink": a function that draws more as its line is spoken. Colors are names: yellow, blue, orange, pink, green,
// red, purple and white. x runs 60..1220 and y 60..690. The lower right corner, from x 1170 and y 585, belongs to Mulat's watermark.
// A letter is about .5 of its size wide. `y` is the line that letters stand on.

/** Ink during part of a spoken line: during(.5, 1, ...) starts halfway. */
const during = (from, to, ...ink) => (p) => ink.forEach((draw) => draw(seg(p, from, to)));
/** Ink one after another, sharing the line equally. */
const inTurn = (...ink) => (p) => ink.forEach((draw, i) => draw(seg(p, i / ink.length, (i + 1) / ink.length)));

/** Words centered on x. */
const label = (words, x, y, color = 'white', size = 48) => (p) => write(words, x, y, p, { size, color: C[color], center: true });
/** Words that start at x. */
const from = (words, x, y, color = 'white', size = 48) => (p) => write(words, x, y, p, { size, color: C[color] });
/** One text in several colors, centered on x: [['thirty-', 'blue'], ['five', 'orange']]. Gives one ink for each part. */
const parts = (list, x, y, size) => list.map(([words, color], i) => (p) => {
  g.save(); g.font = `bold ${size}px ${FONT}`;
  const wide = list.map(([part]) => g.measureText(part).width); g.restore();
  const sum = (some) => some.reduce((a, b) => a + b, 0);
  write(words, x - sum(wide) / 2 + sum(wide.slice(0, i)), y, p, { size, color: C[color] });
});

/** Points along a straight side. Khan Explainer's line() wobbles like a hand, which would bend a square. */
const straight = (a, b, n = 20) => Array.from({ length: n + 1 }, (_, i) => [a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n]);
/** A straight line, such as one under a word. */
const rule = (a, b, color = 'white', width = 8) => (p) => stroke(straight(a, b), p, { color: C[color], width });
/** Khan Explainer's frame around { x, y, w, h }. */
const frame = (area, color = 'yellow', pad = 9) => (p) => stroke(around(area, pad), p, { color: C[color], width: 5 });

function tint(points, color, much) {
  if (much <= 0) return;
  g.save(); g.globalAlpha = much; g.fillStyle = C[color]; g.beginPath();
  points.forEach(([x, y]) => g.lineTo(x, y));
  g.closePath(); g.fill(); g.restore();
}
/** A shape with straight sides, from its corners. Its sides are drawn one by one, then it fills with a light color. */
const shape = (corners, color) => (p) => {
  tint(corners, color, .28 * seg(p, .8, 1));
  inTurn(...corners.map((a, i) => rule(a, corners[(i + 1) % corners.length], color)))(seg(p, 0, .8));
};
const middle = (corners) => [0, 1].map((k) => corners.reduce((sum, corner) => sum + corner[k], 0) / corners.length);
/** The corners after a turn around the middle, in degrees. */
function turned(corners, degrees) {
  const [cx, cy] = middle(corners), r = degrees * Math.PI / 180, c = Math.cos(r), s = Math.sin(r);
  return corners.map(([x, y]) => [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c]);
}
/** A finished shape that turns while you watch. */
const turning = (corners, degrees, color) => (p) => shape(turned(corners, degrees * p * p * (3 - 2 * p)), color)(1);
/** Goes over side number i (from 0) in white, and writes its number outside the shape. */
const countSide = (corners, i) => (p) => {
  const a = corners[i], b = corners[(i + 1) % corners.length], [cx, cy] = middle(corners);
  const x = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2, long = Math.hypot(b[0] - a[0], b[1] - a[1]);
  let out = [(b[1] - a[1]) / long, (a[0] - b[0]) / long];
  if (out[0] * (x - cx) + out[1] * (y - cy) < 0) out = out.map((v) => -v);
  rule(a, b)(seg(p, 0, .5));
  label(String(i + 1), x + out[0] * 34, y + out[1] * 34 + 15, 'white', 46)(seg(p, .3, .7));
};

/** Little boxes for counting, `BOX` wide and `STEP` apart. */
const BOX = 42, STEP = 52;
function box1(x, y, color, p, filled) {
  const corners = [[x, y], [x + BOX, y], [x + BOX, y + BOX], [x, y + BOX]];
  tint(corners, color, .55 * filled);
  stroke(corners.flatMap((a, i) => straight(a, corners[(i + 1) % 4], 8)), p, { color: C[color], width: 4 });
}
/** A row of `n` empty boxes from x to the right. */
const boxes = (n, x, y, color = 'white') => inTurn(...Array.from({ length: n }, (_, i) => (p) => box1(x + i * STEP, y, color, p, 0)));
/** Colors in a row of `n` boxes, one by one. */
const fillBoxes = (n, x, y, color) => inTurn(...Array.from({ length: n }, (_, i) => (p) => { if (p > 0) box1(x + i * STEP, y, color, 1, p); }));

/** Points along an SVG path of one piece, drawn around 0, 0. Put it in its place with `at`. */
function along(d) {
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  path.setAttribute('d', d);
  const long = path.getTotalLength(), n = Math.ceil(long / 4);
  return Array.from({ length: n + 1 }, (_, i) => { const { x, y } = path.getPointAtLength(long * i / n); return [x, y]; });
}
/** Points around an ellipse, or along a part of it, in degrees. 0 is at the right and 90 at the bottom. */
const ellipse = (x, y, rx, ry, a = 0, b = 360) => Array.from({ length: 41 }, (_, i) => {
  const r = (a + (b - a) * i / 40) * Math.PI / 180;
  return [x + rx * Math.cos(r), y + ry * Math.sin(r)];
});
/** An open line through points. */
const trail = (points, color = 'white', width = 7) => (p) => stroke(points, p, { color: C[color], width });
/** A closed outline that fills with its color at the end. */
const blob = (points, color, much = .3) => (p) => { tint(points, color, much * seg(p, .7, 1)); trail(points, color)(seg(p, 0, .8)); };
/** Ink that is there from the start of its line, such as a drawing that stays after the board was wiped. */
const ready = (ink) => () => ink(1);
/** Ink that was drawn around 0, 0, put at x and y. `flip` mirrors it, and `turn` is in degrees. Not for words. */
const at = (x, y, size, ink, { flip = false, turn = 0 } = {}) => (p) => {
  const m = new DOMMatrix().translate(x, y).rotate(turn).scale(flip ? -size : size, size), before = pen;
  pen = null;
  g.save(); g.transform(m.a, m.b, m.c, m.d, m.e, m.f); ink(p); g.restore();
  // The glowing tip of the chalk is drawn later, without this place and size.
  if (pen) { const tip = m.transformPoint(new DOMPoint(...pen)); pen = [tip.x, tip.y]; } else pen = before;
};
const together = (...ink) => (p) => ink.forEach((draw) => draw(p));
/** A person around 0, 0, the middle of the head: 40 up and 200 down. `hair` is short, long, bunches, bun or gray. `hands` is where each hand ends. */
function someone(color, { hair = 'short', hands = [[-62, 112], [62, 112]] } = {}) {
  const skirt = ['long', 'bunches', 'bun'].includes(hair) ? 50 : 32;
  const locks = {
    short: [trail(ellipse(0, 0, 40, 40, 185, 355), color, 18)],
    long: [trail(along('M-44 52C-56 -10 -48 -44 0 -44C48 -44 56 -10 44 52'), color, 15)],
    bunches: [blob(ellipse(-52, -14, 15, 22), color, .6), blob(ellipse(52, -14, 15, 22), color, .6), trail(ellipse(0, 0, 40, 40, 200, 340), color, 15)],
    bun: [blob(ellipse(0, -56, 18, 15), color, .6), trail(ellipse(0, 0, 40, 40, 190, 350), color, 15)],
    gray: [trail(ellipse(0, 0, 41, 41, 150, 215), 'white', 13), trail(ellipse(0, 0, 41, 41, -35, 30), 'white', 13), trail(ellipse(-14, -4, 12, 11), 'white', 4), trail(ellipse(14, -4, 12, 11), 'white', 4)],
  }[hair];
  return inTurn(
    trail(ellipse(0, 0, 40, 40)),
    together(...locks),
    together(...[-14, 14].map((x) => trail(ellipse(x, -4, 3, 4), 'white', 6)), trail(ellipse(0, 8, 18, 14, 160, 20))),
    shape([[-32, 48], [32, 48], [skirt, 140], [-skirt, 140]], color),
    together(...hands.map(([x, y], i) => rule([i ? 26 : -26, 66], [x, y], 'white', 7))),
    together(rule([-16, 142], [-16, 198], 'white', 7), rule([16, 142], [16, 198], 'white', 7)),
  );
}

const mulat = new Image();
mulat.src = `data:image/svg+xml;base64,${SITE.mulat}`;
/** Mulat's face, which grows into place. */
const face = (x, y, r) => (p) => {
  const size = r * (1 - (1 - p) ** 3);
  if (size <= 0) return;
  for (const [wide, color] of [[1, '#fff'], [.93, '#e6f6ea']]) { g.fillStyle = color; g.beginPath(); g.arc(x, y, size * wide, 0, 7); g.fill(); }
  if (mulat.complete) g.drawImage(mulat, x - size * .95, y - size * .95, size * 1.9, size * 1.9);
};
/** The end of every video. YouTube's own end screens and notification bell are off for videos made for kids, so this is drawn and spoken, without a bell. */
const OUTRO = [
  [`Follow ${SITE.spoken} for more free lessons!`, during(0, .3, face(640, 220, 140)), during(.1, .8, label(`Follow ${SITE.name} for more free lessons!`, 640, 470, 'white', 60))],
  ['Grown-ups, please subscribe!', during(0, .7, label('Grown-ups, please subscribe!', 640, 580, 'yellow', 60))],
  1.5,
];

/**
 * boards   one or two of them, or three for a story, each { title, lines }. A new board wipes the last one
 * turn     the lines after "Your turn!", which the kit says and writes at the top. Ask one thing, and leave room to think
 *          The kit adds the end, which asks to follow and subscribe
 *
 * A line is ['What the voice says.', ...ink]. A number on its own is a silence in seconds.
 * The voice makes each line's drawing as long as the line, so nothing here needs a time. Split long sentences at commas.
 */
function lesson({ boards, turn }) {
  const beat = (line) => {
    if (typeof line === 'number') return { dur: line };
    const [say, ...ink] = line;
    return { say, draw: (p) => ink.forEach((draw) => draw(p)) };
  };
  const board = ({ title, lines: [[say, ...ink], ...rest] }, i) => {
    const heading = from(title, 60, 85, 'yellow', 54);
    return [{ ...beat([say, ink.length ? during(0, .4, heading) : heading, ...ink]), clear: i > 0 }, ...rest.map(beat)];
  };
  scene({
    ...SITE.voice, rate: 150, gap: .35,
    beats: [...boards.flatMap(board), { ...beat(['Your turn!', label('Your turn!', 640, 130, 'yellow', 80)]), clear: true }, ...turn.map(beat), { dur: 1.5 }, ...OUTRO.map((line, i) => ({ ...beat(line), clear: i === 0 }))],
  });
}

// Two checks of our own, printed with Khan Explainer's warnings.
const plainWrite = write;
window.write = (words, x, y, p, style = {}) => {
  if (p > 0 && (style.size ?? 36) < 36) warns.add(`too small to read on a phone: "${words}"`);
  plainWrite(words, x, y, p, style);
};
const khanWarnings = window.warnings;
window.warnings = () => {
  T.forEach(({ start, dur }, i) => {
    window.frame(start + dur + .01);
    // In the video's pixels, with a little room around the watermark.
    const { data } = g.getImageData(1755, 875, 140, 140);
    if (data.some((v, k) => k % 4 < 3 && v > 60)) warns.add(`something is under the watermark after line ${i + 1}: "${S.beats[i].say ?? 'a silence'}"`);
  });
  return khanWarnings();
};

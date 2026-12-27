// Draws a lesson's Short: a puzzle with two cards, 720 by 1280. `npm run video -- short` joins this, a puzzle from this folder and the lesson's LOOK,
// and Khan Explainer renders it. `g`, `seg` and `scene` are Khan Explainer's.
// YouTube draws its buttons over the right edge and the channel name and title over the bottom. Google's guide for upright videos keeps
// 288 pixels free at the top, 672 at the bottom, 48 on the left and 192 on the right of 1080 by 1920 (https://support.google.com/google-ads/answer/9128498).
// Here that leaves y 192..832, and 128 on the right. Everything is centered in the frame, so the left keeps 128 free too: x 128..592.
// Only Mulat's bubble goes lower, to y 879: the guide's bottom also has room for an advert's button, which a lesson's Short doesn't have.
const MIDDLE = 360, WIDEST = 464;
const INK = '#08286e', BLUE = '#0b4fd9', RED = '#c8102e', GREEN = '#1c8a4a';
const SITE_GREEN = '#08714a';   // the site's green, for the name button and the countdown. A is blue and B is red, as on the thumbnails

document.fonts.add(new FontFace('Short', `url(data:font/woff2;base64,${LOOK.font})`));
document.fonts.load('10px Short');
const mulat = new Image();
mulat.src = `data:image/svg+xml;base64,${LOOK.mulat}`;

// Khan Explainer shows an empty board before the first word. YouTube would pick that as the cover, so start on the puzzle.
const paint = window.frame;
window.frame = (t) => paint(Math.max(t, .301));

/** Grows a little too far, then settles. */
const pop = (p) => p <= 0 ? 0 : p >= 1 ? 1 : 1 + 2.2 * (p - 1) ** 3 + 1.2 * (p - 1) ** 2;
/** Words centered on x. They shrink to fit `most`. */
function text(words, x, y, size, color, most = WIDEST) {
  g.font = `${size}px Short`;
  g.font = `${size * Math.min(1, most / g.measureText(words).width)}px Short`;
  g.textAlign = 'center'; g.fillStyle = color; g.fillText(words, x, y); g.textAlign = 'left';
}
const card = (x, y, w, h, r, fill) => { g.fillStyle = fill; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
const disc = (x, y, r, fill) => { g.fillStyle = fill; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
function face(x, y, r) {
  disc(x, y, r, '#fff'); disc(x, y, r * .93, '#e6f6ea');
  if (mulat.complete) g.drawImage(mulat, x - r * .95, y - r * .95, r * 1.9, r * 1.9);
}

/** An SVG path with a dark outline and a fill. */
const inked = (d, color, width = 7) => { const path = new Path2D(d); g.fillStyle = color; g.fill(path); g.lineWidth = width; g.lineCap = g.lineJoin = 'round'; g.strokeStyle = INK; g.stroke(path); };
/** An SVG path as a line. `dash` makes it dashed. */
const sketch = (d, color = INK, width = 8, dash = []) => { g.lineWidth = width; g.lineCap = g.lineJoin = 'round'; g.strokeStyle = color; g.setLineDash(dash); g.stroke(new Path2D(d)); g.setLineDash([]); };
/** Draws at x and y, bigger or smaller. `flip` mirrors it. */
const placed = (x, y, size, draw, flip = false) => { if (size <= 0) return; g.save(); g.translate(x, y); g.scale(flip ? -size : size, size); draw(); g.restore(); };

/** One card, with its letter. A puzzle draws inside x 160..590 and y 10..274, and may use the space under the letter, around x 100 and y 240. */
function choice(letter, y, draw, color, { look = 0, told = 0, win = 0, fade = 0 }) {
  g.save(); g.globalAlpha = 1 - .5 * fade;
  const grow = 1 + .03 * Math.sin(Math.PI * look) + .02 * Math.sin(Math.PI * win);
  g.translate(320, y + 142); g.scale(grow, grow); g.translate(-320, -142);
  if (look > 0 && look < 1 || win > 0) card(30, -10, 580, 304, 44, win > 0 ? GREEN : color);
  card(40, 0, 560, 284, 36, '#fff');
  text(letter, 100, 112, 104, color);
  draw(told, color);
  g.restore();
}
/** Mulat with a speech bubble, or with a ring that runs out. */
function says(words, color = INK, ring = -1) {
  face(118, 926, 78);
  card(225, 866, 375, 120, 36, '#fff');
  g.fillStyle = '#fff'; g.beginPath(); g.moveTo(230, 905); g.lineTo(204, 928); g.lineTo(230, 950); g.fill();
  if (ring < 0) return text(words, 412, 945, 56, color, 325);
  g.lineWidth = 12; g.lineCap = 'round'; g.strokeStyle = '#e3e8f3'; g.beginPath(); g.arc(412, 926, 46, 0, 7); g.stroke();
  g.strokeStyle = SITE_GREEN; g.beginPath(); g.arc(412, 926, 46, -Math.PI / 2, -Math.PI / 2 + 2 * Math.PI * (1 - ring)); g.stroke();
  text(words, 412, 946, 58, INK);
}

/**
 * question   shown at the top and spoken first
 * hint       spoken while the cards light up in turn. Then the child has three seconds to guess
 * a, b       draw what is in each card. p is 0 until its line in `why` is spoken, then runs to 1
 * why        two short lines, about A and then B
 * thinking   what Mulat's bubble says meanwhile
 * answer     'A' or 'B', and `reply` says it
 * tip        the idea to keep, and `remember` is the same in two or three words
 */
function puzzle({ question, hint, a, b, why, thinking, answer, reply, tip, remember }) {
  const board = (forA, forB, ...bubble) => {
    g.fillStyle = LOOK.back; g.fillRect(0, 0, 720, 1280);
    text(question, MIDDLE, 244, 72, LOOK.text);
    g.save(); g.translate(MIDDLE, 276); g.scale(.8, .8); g.translate(-320, -250);   // cards and bubble are drawn around x 320
    choice('A', 250, a, BLUE, forA); choice('B', 556, b, RED, forB);
    says(...bubble);
    g.restore();
  };
  const done = (p, win) => ['A', 'B'].map((letter) => letter === answer ? { told: 1, win } : { told: 1, fade: p });
  // `npm run video -- short` puts its ticks and chime on the third and sixth beat.
  scene({
    phonon: 'Juniper', rate: 170, gap: .22, size: [720, 1280],
    beats: [
      { say: question, draw: () => board({}, {}, 'A or B?') },
      { say: hint, draw: (p) => board({ look: seg(p, 0, .45) }, { look: seg(p, .5, 1) }, 'A or B?') },
      { dur: 3, draw: (p) => board({}, {}, String(Math.max(1, 3 - Math.floor(p * 3))), INK, p) },
      { say: why[0], draw: (p) => board({ told: p }, {}, thinking) },
      { say: why[1], draw: (p) => board({ told: 1 }, { told: p }, thinking) },
      { say: reply, draw: (p) => board(...done(seg(p, 0, .3), p), reply, GREEN) },
      { say: tip, draw: () => board(...done(1, 1), remember) },
      // Facebook calls it follow, and YouTube calls it subscribe. YouTube's bell is off for videos made for kids.
      { say: `Find the full lesson on ${LOOK.siteSpoken}. Grown-ups, follow or subscribe for more!`, draw: (p) => {
        g.fillStyle = LOOK.back; g.fillRect(0, 0, 720, 1280);
        face(MIDDLE, 330, 132 * pop(seg(p, 0, .2)));
        const words = LOOK.title.split(' '), half = Math.ceil(words.length / 2);
        if (LOOK.title.length <= 20) text(LOOK.title, MIDDLE, 570, 66, LOOK.text);
        else { text(words.slice(0, half).join(' '), MIDDLE, 522, 58, LOOK.text); text(words.slice(half).join(' '), MIDDLE, 584, 58, LOOK.text); }
        text(LOOK.lesson, MIDDLE, 648, 38, LOOK.text);
        card(MIDDLE - WIDEST / 2, 700, WIDEST, 112, 56, SITE_GREEN); text(LOOK.site, MIDDLE, 775, 58, '#fff', 420);
        const more = pop(seg(p, .4, .5));
        if (more > 0) text('Follow or subscribe for more!', MIDDLE, 868, 44 * more, LOOK.text);
      } },
    ],
  });
}

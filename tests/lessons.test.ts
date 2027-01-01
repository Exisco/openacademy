import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { basisOf, plannedLessons, scienceIdeas, subjects, topicOf } from '../src/curriculum/catalogue';
import { fullBooks } from '../src/curriculum/full-books';
import { topics } from '../src/curriculum/topics';
import { levels } from '../src/curriculum/levels';
import { findHeadingProblems, findProblems } from '../src/lessons/checks';
import { emptyParts, parseParts, parts, toMarkdown, type LessonParts } from '../src/lessons/format';
import { bookPages } from '../src/lessons/book';
import { renderPicture } from '../src/lessons/pictures';
import { renderLessonText } from '../src/lessons/render';
import { chooseVoice, speechChunks } from '../src/lessons/speech';

const text = (value = 'Some text') => Object.fromEntries(parts.map((p) => [p.key, value])) as LessonParts;
const bodyOf = (file: string) => file.replace(/^---\n[\s\S]*?\n---\n/, '');
const facts = { plan: 'make-ten', minutes: 15, materials: 'Paper', author: 'openacademy-team', aiUse: 'none' } as const;

describe('lesson files', () => {
  it('keep a teacher\'s text when written and read back', () => {
    expect(parseParts(bodyOf(toMarkdown(facts, text('One\n\n1. Two'))))).toEqual(text('One\n\n1. Two'));
  });
  it('do not let a teacher\'s heading start a new part', () => {
    const file = toMarkdown(facts, { ...text(), practice: '## Answer key\nMine' });
    expect(parseParts(bodyOf(file)).practice).toBe('### Answer key\nMine');
  });
  it('refuse missing and empty parts', () => {
    expect(() => parseParts('## Objective\n\nText')).toThrow('Lesson parts must be');
    expect(() => parseParts(bodyOf(toMarkdown(facts, { ...text(), practice: ' ' })))).toThrow('"Practice" is empty');
  });

  const folder = 'src/content/lessons';
  const files = readdirSync(folder, { recursive: true, encoding: 'utf8' }).filter((f) => f.endsWith('.md'));
  it.each(files)('%s is complete, in its place, and passes the checks teachers face', (file) => {
    const source = readFileSync(`${folder}/${file}`, 'utf8');
    const plan = plannedLessons.find((p) => p.id === /^plan: (.+)$/m.exec(source)![1])!;
    expect(file).toBe(`${plan.level}/${plan.subject}/${plan.id}.md`);
    // Without a topic, the lesson would be missing from the Subjects pages.
    expect(topicOf(plan.id), 'Give this lesson a topic in src/curriculum/catalogue.ts').toBeDefined();
    const lesson = parseParts(bodyOf(source));
    const minutes = Number(/^minutes: (\d+)$/m.exec(source)![1]);
    expect(findProblems({ minutes, materials: 'Paper', parts: lesson })).toEqual([]);
    for (const { key } of parts) expect(() => renderLessonText(lesson[key], plan.language)).not.toThrow();
  });
  it.each(files)('%s has at least five worked examples, and a mathematics lesson goes from real things to a drawing to numbers', (file) => {
    const plan = plannedLessons.find((p) => file.endsWith(`/${p.id}.md`))!;
    expect(findHeadingProblems(plan, parseParts(bodyOf(readFileSync(`${folder}/${file}`, 'utf8'))))).toEqual([]);
  });
  it.each(files)('%s has a practice exam of its own', (file) => {
    const exam = `src/content/exams/${file.replace(/\.md$/, '.yaml')}`;
    const id = /([^/]+)\.md$/.exec(file)![1];
    expect(existsSync(exam), `Every lesson needs an exam. Write one in ${exam}`).toBe(true);
    // A mixed exam has no `plan`, and doesn't count as the lesson's own.
    expect(readFileSync(exam, 'utf8').split('\n')).toContain(`plan: ${id}`);
  });
});

it('the command that collects lessons starts', () => {
  // Node runs it without Vite, so a file it imports must name its own imports with their .ts ending.
  expect(execFileSync(process.execPath, ['scripts/admin.mjs'], { encoding: 'utf8' })).toContain('collect <lesson>');
}, 20_000);

it('the plan has unique ids and known levels and subjects', () => {
  expect(new Set(plannedLessons.map((p) => p.id)).size).toBe(plannedLessons.length);
  for (const plan of plannedLessons) {
    expect(plan.id).toMatch(/^[a-z0-9-]{1,80}$/);
    expect(levels.some((l) => l.id === plan.level)).toBe(true);
    expect(subjects.some((s) => s.id === plan.subject)).toBe(true);
  }
});

it('topics have unique ids, and lessons sit under topics of their own grade and subject', () => {
  expect(new Set(topics.map((t) => t.id)).size).toBe(topics.length);
  for (const plan of plannedLessons) {
    const id = topicOf(plan.id);
    if (id) expect(topics.find((t) => t.id === id)).toMatchObject({ level: plan.level, subject: plan.subject });
  }
});

it('Reading and Literature has 10 lessons in each grade, all with a topic, and links to full books that are in the plan', () => {
  const plans = plannedLessons.filter((p) => p.subject === 'reading-and-literature');
  for (const grade of [1, 2, 3, 4, 5, 6]) expect(plans.filter((p) => p.level === `grade-${grade}`)).toHaveLength(10);
  for (const { id } of plans) expect(topicOf(id), id).toBeDefined();
  for (const id of Object.keys(fullBooks)) expect(plans.map((p) => p.id)).toContain(id);
});

it('our own topics never claim to follow DepEd', () => {
  for (const plan of plannedLessons) expect(basisOf(plan).startsWith("Based on DepEd's")).toBe(!plan.ownTopic);
});

it('science ideas belong to lessons in grades that have no Science subject yet', () => {
  for (const id of Object.keys(scienceIdeas)) {
    const plan = plannedLessons.find((p) => p.id === id);
    expect(['grade-1', 'grade-2']).toContain(plan?.level);
    expect(plan?.subject).not.toBe('science');
  }
});

describe('checks before sending', () => {
  const fields = (more: object) => findProblems({ minutes: 15, materials: 'Paper', parts: text(), ...more }).map((p) => p.field);
  it('pass a complete lesson', () => expect(fields({})).toEqual([]));
  it('find what is missing', () => expect(fields({ minutes: 45, materials: ' ', parts: emptyParts() })).toHaveLength(10));
  it.each(['see https://x.com', 'www.x.com', 'ana@example.com', '0917 123 4567', '+639171234567'])('refuse "%s"', (value) =>
    expect(fields({ parts: { ...text(), practice: value } })).toEqual(['practice']));
  it('allow ordinary numbers', () => expect(fields({ parts: text('300, 400, 1000 and 09:30') })).toEqual([]));
});

describe('lesson text', () => {
  it('never lets HTML, links or images through', () => {
    const html = renderLessonText('<img src=x onerror=alert(1)> [tap](javascript:alert(1)) ![a](http://x/y.png)\n\n<script>alert(1)</script>', 'en');
    expect(html).not.toMatch(/<(img|a|script)\b/);
  });
  it('escapes words inside pictures', () => {
    expect(renderLessonText('```picture\nboxes <script>-"x\n```', 'en', 'show')).not.toContain('<script>');
  });
  it('explains a picture mistake to a teacher, and stops a build', () => {
    expect(renderLessonText('```picture\ncount dragon 3\n```', 'en', 'show')).toContain('field-error');
    expect(() => renderLessonText('```picture\ncount dragon 3\n```', 'en')).toThrow();
  });
  it('keeps a ratio on one line', () => expect(renderLessonText('3 : 5', 'en')).toContain('3\u00a0:\u00a05'));
});

describe('pictures', () => {
  it.each(['count mango 5', 'groups egg 3 2', 'takeaway fish 6 2', 'shapes triangle square', 'words house sun', 'coins 10 5 1', 'boxes ba-hay', 'chart 1 50', 'jumps 5 30', 'tiles 3 4', 'angles 90 45', 'protractor 60', 'protractor 135 left', 'grid 10 6 A:1,1/3,1/1,4 B:6,1/8,1/6,4 line:5,0/5,6 dot:5,3', 'shapes half-circle quarter-circle circle-halves circle-quarters circle-uneven', 'shapes parallelogram rhombus trapezoid trapezoid-turned kite four-sides', 'plant', 'plant letters', 'clock 3:30', 'pictograph sun 3 cloud 2', 'measure leaf 6', 'measure bean 6 4', 'grow 4 9 15', 'groups cap 5 3', 'row 5 3', 'bar 18 ? = 52', 'bar 18 34 = ?', 'bar 5 5 5 = ?', 'compare Ana 45 Ben 28 = ?', 'compare Ana 45 Ben ? = 17'])('"%s" is drawn with a description', (line) =>
    expect(renderPicture(line, 'en')).toMatch(/aria-label="[^"]+"/));
  it.each(['grid 10 6', 'grid 10 6 B:1,1/3,1/1,4', 'grid 10 6 A:1,1/3,1', 'grid 10 6 A:1,1/11,1/1,4', 'grid 10 6 A:1,1/3,1/1,4 line:5,0', 'grid 10 6 A:1,1/3,1/1,4 line:5,5/5,5', 'grid 10 6 A:1,1/2,2/3,3', 'grid 10 6 A:1,1/3,1/1,1', 'grid 10 6 A:1,1/4,1/1,3/4,3', 'grid 10 6 A:1,1/3,1/1,4 A:6,1/8,1/6,4', 'jumps 7 30', 'tiles 0 4', 'tiles 99999 4', 'angles 200', 'protractor', 'protractor 0', 'protractor 62', 'protractor 180', 'protractor 60 right', 'protractor 60 left 5', 'shapes diamond', 'clock 25:00', 'clock', 'plant tree', 'coins 3', 'coins', 'pictograph sun', 'pictograph sun 3', 'measure rock 4', 'measure leaf', 'grow 4', 'grow 4 99', 'row 15 6', 'bar 18 = 52', 'bar 18 30 = 52', 'bar ? ? = 52', 'bar 60 ? = 52', 'compare Ana 28 Ben 45 = ?', 'compare Ana 45 Ben 28', 'nonsense'])('"%s" is refused', (line) =>
    expect(() => renderPicture(line, 'en')).toThrow());
  it('show the pieces of a circle in their true sizes', () => {
    const html = renderPicture('shapes half-circle half-circle-turned quarter-circle quarter-circle-turned', 'en');
    expect([...html.matchAll(/a(\d+) \1 /g)].map(([, radius]) => radius)).toEqual(['20', '20', '20', '20']);
  });
  it('name 4 equal parts of a circle in Filipino', () => expect(renderPicture('shapes circle-quarters', 'fil')).toContain('4 na magkakasinlaking bahagi'));
});

describe('a grid', () => {
  it('draws lines and dots over the shapes, whatever comes first', () => {
    const html = renderPicture('grid 8 6 dot:4,3 line:4,0/4,6 A:4,3/1,3/1,5 B:4,3/4,6/6,6', 'en');
    const [shape, line, dot] = ['stroke-width="2.5"', 'stroke-dasharray', '<circle'].map((mark) => html.lastIndexOf(mark));
    expect(shape).toBeGreaterThan(0);
    expect(line).toBeGreaterThan(shape);
    expect(dot).toBeGreaterThan(line);
  });
  it('has room for a whole dot in its corners', () => {
    const html = renderPicture('grid 8 6 A:0,0/3,0/3,2 dot:0,0 dot:8,6', 'en');
    const [width, height] = /viewBox="0 0 (\d+) (\d+)"/.exec(html)!.slice(1).map(Number);
    const dots = [...html.matchAll(/<circle cx="(\d+)" cy="(\d+)" r="(\d+)"/g)].map((dot) => dot.slice(1).map(Number));
    expect(dots).toHaveLength(2);
    for (const [x, y, r] of dots) expect(Math.min(x, y, width - x, height - y)).toBeGreaterThanOrEqual(r);
  });
  // An L, a thin L and a U. The letter belongs in the bottom row of the first two, and in the lowest row of the U.
  it.each([['grid 10 6 A:0,0/4,0/4,1/1,1/1,4/0,4', 2, 0.5], ['grid 10 8 A:1,1/5,1/5,2/2,2/2,6/1,6', 3, 1.5], ['grid 10 6 A:0,0/5,0/5,5/4,5/4,1/1,1/1,5/0,5', 2.5, 0.5]])('keeps the letter of "%s" inside the shape', (line, across, up) => {
    const html = renderPicture(line, 'en');
    const [left, bottom] = /<path d="M(\d+) (\d+)L/.exec(html)!.slice(1).map(Number);
    const [x, y] = /<text x="([\d.]+)" y="([\d.]+)"/.exec(html)!.slice(1).map(Number);
    const [startAcross, startUp] = /A:(\d+),(\d+)/.exec(line)!.slice(1).map(Number);
    expect(x).toBeCloseTo(left + (across - startAcross) * 26, 1);
    // The letter stands a little under the middle, so that it looks centred.
    expect(y - 6).toBeCloseTo(bottom - (up - startUp) * 26, 1);
  });
});

describe('shapes with four sides', () => {
  /** The sides of a shape, in order, each as its slope and its length. */
  const sides = (name: string) => {
    // Every new one is one path of corners, with H and V for level and upright sides.
    const path = /<path d="([^"]+)z"/.exec(renderPicture(`shapes ${name}`, 'en'))![1];
    let [x, y] = [0, 0];
    const corners = [...path.matchAll(/([MLHV ])([\d.]+)(?: ([\d.]+))?/g)].map(([, kind, a, b]) => {
      if (kind === 'H') x = +a;
      else if (kind === 'V') y = +a;
      else [x, y] = [+a, +b];
      return [x, y];
    });
    expect(corners).toHaveLength(4);
    return corners.map(([x, y], i) => [corners[(i + 1) % 4][0] - x, corners[(i + 1) % 4][1] - y]);
  };
  const parallel = (name: string) => {
    const [a, b, c, d] = sides(name);
    return [[a, c], [b, d]].filter(([p, q]) => p[0] * q[1] === p[1] * q[0]).length;
  };
  const lengths = (name: string) => sides(name).map(([x, y]) => +Math.hypot(x, y).toFixed(2));
  it('have the pairs of parallel sides that their names promise', () => {
    expect(Object.fromEntries(['parallelogram', 'rhombus', 'trapezoid', 'trapezoid-turned', 'kite', 'four-sides'].map((name) => [name, parallel(name)])))
      .toEqual({ parallelogram: 2, rhombus: 2, trapezoid: 1, 'trapezoid-turned': 1, kite: 0, 'four-sides': 0 });
  });
  it('have equal sides only where they should', () => {
    expect(new Set(lengths('rhombus')).size).toBe(1);
    expect(new Set(lengths('parallelogram')).size).toBe(2);
    const [a, b, c, d] = lengths('kite');
    expect([a === d, b === c, a === b]).toEqual([true, true, false]);
    // Far enough apart to see, and to measure on paper.
    const sorted = lengths('four-sides').sort((p, q) => p - q);
    for (const i of [1, 2, 3]) expect(sorted[i] - sorted[i - 1]).toBeGreaterThan(2);
  });
  it('are named in Filipino in a Filipino lesson', () => expect(renderPicture('shapes square trapezoid-turned', 'fil')).toContain('aria-label="A: parisukat; B: trapezoid na nakapihit"'));
});

it.each([['60', 60], ['60 left', 120], ['135', 135], ['5', 5], ['175 left', 5]])('the line of "protractor %s" points at its number', (words, turn) => {
  const html = renderPicture(`protractor ${words}`, 'en');
  const [x, y] = /cx="([\d.]+)" cy="([\d.]+)" r="4"/.exec(html)!.slice(1).map(Number);
  const ends = [...html.matchAll(new RegExp(`M${x} ${y}L([\\d.]+) ([\\d.]+)(?=M|" fill="none")`, 'g'))].map(([, a, b]) => (Math.atan2(y - +b, +a - x) * 180) / Math.PI);
  expect(ends).toHaveLength(2);
  expect(ends[1]).toBeCloseTo(turn, 1);
  const [degrees, side] = words.split(' ');
  expect(html).toContain(`${degrees}-degree angle`);
  const numbers = [...html.matchAll(/<text x="([\d.]+)" y="([\d.]+)">(\d+)<\/text>/g)];
  // The numbers at the two ends hang below the base line, so a 5-degree line never runs through them.
  const atEnds = numbers.filter(([, , , value]) => value === '0' || value === '180');
  expect(atEnds).toHaveLength(4);
  for (const [, , b] of atEnds) expect(+b - y).toBeGreaterThan(12);
  // Only every tenth degree has a number. The two on the line, from the inner row to the outer one:
  if (turn % 10) return;
  const onLine = numbers
    .map(([, a, b, value]) => ({ value, far: Math.hypot(+a - x, y - +b), turn: (Math.atan2(y - +b, +a - x) * 180) / Math.PI }))
    .filter((n) => Math.abs(n.turn - turn) < 5)
    .sort((p, q) => p.far - q.far);
  expect(onLine).toHaveLength(2);
  expect(onLine[side ? 1 : 0].value).toBe(degrees);
});

it('a bar never gives away the number to find', () => {
  expect(renderPicture('bar 18 ? = 52', 'en')).not.toContain('34');
  expect(renderPicture('compare Ana 45 Ben 28 = ?', 'en')).not.toContain('>17<');
});

describe('story books', () => {
  const folder = 'src/content/lessons';
  const stories = readdirSync(folder, { recursive: true, encoding: 'utf8' }).filter((f) => /reading-and-literature\/.+\.md$/.test(f));
  it.each(stories)('%s holds its whole story, because a child may have no other book', (file) => {
    const { explanation } = parseParts(bodyOf(readFileSync(`${folder}/${file}`, 'utf8')));
    expect(explanation).toMatch(/^\*\*.+\*\*\n\n```book\n/m);
  });
  it('gives each page a picture, its words and a number', () => {
    const html = renderLessonText('```book\nnight: child 25\nSi **Omi**.\n---\nday: dog 50 10 big flip\nSi Miso!\n```', 'fil');
    expect(html.match(/class="book-page"/g)).toHaveLength(2);
    expect(html).toContain('aria-label="Gabi: isang bata"');
    expect(html).toContain('<p>Si <strong>Omi</strong>.</p>');
    expect(html).toContain('Pahina 2');
  });
  it('never lets HTML through', () => expect(renderLessonText('```book\nday\n<img src=x>\n```', 'en')).not.toContain('<img'));
  it.each(['day: child 25', 'moon: child 25\nHi', 'day: dragon 25\nHi', 'day: child\nHi', 'day: child 101\nHi', 'day: child 25 sideways\nHi', '"><b>\nHi'])('refuses "%s"', (page) =>
    expect(() => bookPages(page, 'en')).toThrow('Page 1'));
});

describe('reading aloud', () => {
  const voice = (lang: string, name = lang) => ({ lang, name });
  it('never reads Filipino in another language', () => {
    expect(chooseVoice([voice('en-US'), voice('es-ES'), voice('fi-FI')], 'fil')).toBeUndefined();
  });
  it.each(['fil-PH', 'fil_PH', 'tl-PH', 'fil-PH-f000'])('knows "%s" is Filipino', (lang) => expect(chooseVoice([voice('en-US'), voice(lang)], 'fil')?.lang).toBe(lang));
  it('prefers a real voice to a joke one, and a Philippine one to both', () => {
    const apple = [voice('en-US', 'Albert'), voice('en-US', 'Bubbles'), voice('en-US', 'Samantha')];
    expect(chooseVoice(apple, 'en')?.name).toBe('Samantha');
    expect(chooseVoice([...apple, voice('en-PH', 'Rosa Online (Natural)')], 'en')?.name).toContain('Rosa');
  });
  it('says signs and blanks as words', () => {
    expect(speechChunks('5 : 6 = 20 : ___', 'en')).toEqual(['5 to 6 equals 20 to blank']);
    expect(speechChunks('9:45 p.m. to 3 × 4', 'en')).toEqual(['9:45 p.m. to 3 times 4']);
  });
  it('keeps pieces short', () => {
    const chunks = speechChunks('This is a sentence of ordinary length. '.repeat(20), 'en');
    expect(chunks.every((c) => c.length <= 121)).toBe(true);
    expect(chunks.join(' ').match(/ordinary/g)).toHaveLength(20);
  });
});

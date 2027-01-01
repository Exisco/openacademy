/**
 * Works out the answers to exam questions from the question alone, never from the answer
 * key, so a wrong key fails the tests. Returns undefined for what a program can't judge.
 */
import { renderPicture } from '../src/lessons/pictures';

type Solver = (ask: string, choices: string[]) => string | number | undefined;

const picture = (ask: string) => /```picture\n(.+)\n```/.exec(ask)?.[1].split(' ') ?? [];
const wholeNumbers = (text: string) => (text.replace(/```[\s\S]*```/g, '').match(/\d+/g) ?? []).map(Number);
const pick = (choices: string[], fits: (choice: string) => boolean) => {
  const fitting = choices.filter(fits);
  return fitting.length === 1 ? fitting[0] : `${fitting.length} choices fit`;
};
const extreme = (choices: string[], most: boolean) => String((most ? Math.max : Math.min)(...choices.map(Number)));

/** 7, 8, ___, 10: the missing number in equal steps. */
function missing(ask: string): number | undefined {
  const row = /(?:(?:\d+|___), )+(?:\d+|___)/.exec(ask.replace(/```[\s\S]*```/g, ''))?.[0].match(/\d+|___/g);
  if (!row?.includes('___')) return undefined;
  const known = row.flatMap((n, i) => (n === '___' ? [] : [{ i, n: Number(n) }]));
  const step = (known[1].n - known[0].n) / (known[1].i - known[0].i);
  if (known.some((k) => k.n !== known[0].n + step * (k.i - known[0].i))) return NaN;
  return known[0].n + step * (row.indexOf('___') - known[0].i);
}

const sum: Solver = (ask) => {
  if (/Which one tells/.test(ask)) return undefined;
  const [kind, , a, b] = picture(ask);
  if (kind === 'groups') return Number(a) + Number(b);
  if (kind === 'takeaway') return Number(a) - Number(b);
  const written = /(\d+) ([+−]) (\d+) = ___/.exec(ask);
  if (written) return Number(written[1]) + (written[2] === '+' ? 1 : -1) * Number(written[3]);
  return undefined;
};

const sides: Record<string, number> = { triangle: 3, square: 4, rectangle: 4, circle: 0 };
const kindOf = (shape: string) => shape.replace(/-(turned|tall|small)$/, '');

/** "5 rows with 4 tiles in each row" or "5 rows of 4 tiles". */
const rowsOfTiles = (text: string) => [...text.matchAll(/(\d+) rows? (?:with|of) (\d+) tiles/g)].map((m) => Number(m[1]) * Number(m[2]));

const kindOfAngle = (degrees: number) => (degrees < 90 ? 'acute' : degrees === 90 ? 'right' : 'obtuse');

type Moment = { minutes: number; twelve: boolean };
/** Reads "4:20 p.m." and "16:20" as minutes after midnight. */
function readTime(text: string): Moment | undefined {
  const m = /(\d{1,2}):(\d\d)(?: ([ap])\.m)?/.exec(text);
  if (!m) return undefined;
  const hour = m[3] ? (Number(m[1]) % 12) + (m[3] === 'p' ? 12 : 0) : Number(m[1]);
  return { minutes: hour * 60 + Number(m[2]), twelve: !!m[3] };
}

const ratioIn = (text: string) => {
  const m = /(\d+) : (\d+)/.exec(text)!;
  return [Number(m[1]), Number(m[2])];
};
const sameRatio = ([a, b]: number[], [c, d]: number[]) => a * d === b * c;
const isSimplest = ([a, b]: number[]) => !Array.from({ length: Math.min(a, b) - 1 }, (_, i) => i + 2).some((n) => a % n === 0 && b % n === 0);
const fractionIn = (text: string) => (/(\d+)\/(\d+)/.exec(text) ?? []).slice(1).map(Number);

const ones = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const tens = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
/** 34 as "thirty-four", up to 100. */
const inWords = (n: number) => (n === 100 ? 'one hundred' : ones[n] ?? [tens[Math.floor(n / 10)], n % 10 && ones[n % 10]].filter(Boolean).join('-'));

/** The end that rhyming Filipino words share: "aw" in araw, "so" in aso. */
const rhyme = (word: string) => /[aeiou][^aeiou]+$/.exec(word)?.[0] ?? word.slice(-2);
/** The first or last sound of a Filipino word. "ng" is one letter and one sound. */
const firstSound = (word: string) => `/${/^(ng|.)/.exec(word)![0]}/`;
const lastSound = (word: string) => `/${/(ng|.)$/.exec(word)![0]}/`;

const boldWords = (ask: string) => [...ask.matchAll(/\*\*(.+?)\*\*/g)].map((m) => m[1]);

const wordsIn = (text: string) => [...text.toLowerCase().matchAll(/\p{L}+/gu)].map((m) => m[0]);

/** Questions about putting Filipino sounds together, and changing one. */
const putTogether: Solver = (ask) => {
  const sounds = [...ask.matchAll(/\/(\w)\//g)].map((m) => m[1]);
  const [word] = boldWords(ask);
  if (/Pagsamahin/.test(ask)) return sounds.join('');
  if (/unang tunog/.test(ask)) return sounds[0] + word.slice(1);
  return /Palitan/.test(ask) ? word.replace(sounds[1], sounds[0]) : undefined;
};

/** Which one move takes one shape on a grid to another: every move keeps sizes, and only a flip reverses the order of the corners. */
type Corner = [number, number];
const sameCorners = (a: Corner[], b: Corner[]) => [...a].map(String).sort().join(' ') === [...b].map(String).sort().join(' ');
const onGrid = (ask: string) => Object.fromEntries(picture(ask).slice(3).map((mark) => [mark.split(':')[0], mark.split(':')[1].split('/').map((p) => p.split(',').map(Number) as Corner)]));
function moveOf(a: Corner[], b: Corner[]): string {
  const turned = (points: Corner[], quarter: number) => Array.from({ length: quarter }).reduce<Corner[]>((all) => all.map(([x, y]) => [y, -x]), points);
  const shifted = (from: Corner[], to: Corner[]) => {
    const low = (points: Corner[]) => [Math.min(...points.map((p) => p[0])), Math.min(...points.map((p) => p[1]))];
    const [f, t] = [low(from), low(to)];
    return sameCorners(from.map(([x, y]) => [x - f[0] + t[0], y - f[1] + t[1]]), to);
  };
  if (shifted(a, b)) return 'slide';
  if ([1, 2, 3].some((quarter) => shifted(turned(a, quarter), b))) return 'turn';
  const mirrored = a.map(([x, y]): Corner => [-x, y]);
  return [0, 1, 2, 3].some((quarter) => shifted(turned(mirrored, quarter), b)) ? 'flip' : 'none';
}

/** Questions about the sounds of short English words, such as cat and hen. */
const shortWords: Solver = (ask, choices) => {
  const sounds = [...ask.matchAll(/\/(\w)\//g)].map((m) => m[1]);
  const [first, second] = boldWords(ask);
  const at = (where: string) => ['first', 'middle', 'last'].indexOf(where);
  if (/\*\*rhymes\*\* with it/.test(ask)) return pick(choices, (c) => c.slice(1) === sounds.slice(1).join(''));
  if (/Put the sounds together|has the sounds/.test(ask)) return pick(choices, (c) => c.replace(/^c/, 'k') === sounds.join('')); // cup starts with /k/
  if (/^What is the \*\*(first|middle|last)\*\* sound/.test(ask)) return `/${second[at(first)]}/`;
  if (/has the same \*\*(middle|last)\*\* sound as/.test(ask)) return pick(choices, (c) => c[at(first)] === second[at(first)]);
  if (/two words have the same \*\*middle/.test(ask)) return pick(choices, (c) => new Set(c.split(' and ').map((w) => w[1])).size === 1);
  if (/two words \*\*rhyme/.test(ask)) return pick(choices, (c) => new Set(c.split(' and ').map((w) => w.slice(1))).size === 1);
  if (/^Which word starts like/.test(ask)) return pick(choices, (c) => c[0] === first[0] && c.at(-1) === second.at(-1));
  if (/does \*\*not\*\* have the short e/.test(ask)) return pick(choices, (c) => !c.includes('e'));
  if (/Which sound do you change/.test(ask)) return `the ${['first', 'middle', 'last'][[...first].findIndex((letter, i) => letter !== second[i])]} sound`;
  // One instruction at a time: "Change the first sound in **net** to /p/. Then change the last sound to /g/."
  const changes = [...ask.matchAll(/[Cc]hange the (first|middle|last) sound (?:in \*\*\w+\*\* )?to \/(\w)\//g)];
  return changes.length ? changes.reduce((word, [, where, put]) => word.slice(0, at(where)) + put + word.slice(at(where) + 1), first) : undefined;
};
/** How many times the word in bold is in the Filipino passage. */
const countWord: Solver = (ask) => {
  if (!/Ilang beses/.test(ask)) return undefined;
  return wordsIn(ask.split('\n').filter((line) => line.startsWith('>')).join(' ')).filter((word) => word === boldWords(ask)[0]).length;
};

/** 4021 as "four thousand twenty-one", up to 10 000. */
const inLongWords = (n: number) =>
  [[Math.floor(n / 1000), 'thousand'], [Math.floor(n / 100) % 10, 'hundred']].flatMap(([many, name]) => (many ? [`${inWords(Number(many))} ${name}`] : [])).concat(n % 100 ? inWords(n % 100) : []).join(' ');
/** 4021, and 10 000 with its space. */
const inNumerals = (n: number) => (n < 10_000 ? String(n) : String(n).replace(/(\d{3})$/, ' $1'));
const upTo10000 = Array.from({ length: 10_001 }, (_, n) => n);

const upTo100 = Array.from({ length: 101 }, (_, n) => n);

const solvers: Record<string, Solver> = {
  'munting-aklat-miso': (ask) => {
    const sounds = [...ask.matchAll(/\/(\w)\//g)].map((m) => m[1]);
    const [word] = boldWords(ask);
    if (/Pagsamahin/.test(ask)) return sounds.join('');
    if (/unang tunog/.test(ask)) return sounds[0] + word.slice(1);
    return /Palitan/.test(ask) ? word.replace(sounds[1], sounds[0]) : undefined;
  },
  'shapes-around-us': (ask, choices) => {
    const drawn = picture(ask).slice(1).map(kindOf);
    if (drawn.length === 1) return /How many sides/.test(ask) ? sides[drawn[0]] : drawn[0];
    if (!drawn.length) return undefined;
    const test: ((shape: string) => boolean) | undefined =
      /is not a triangle/.test(ask) ? (s) => s !== 'triangle'
      : /is a (triangle|square)/.test(ask) ? (s) => s === /is a (triangle|square)/.exec(ask)![1]
      : /2 long sides/.test(ask) ? (s) => s === 'rectangle'
      : /has 3 sides/.test(ask) ? (s) => sides[s] === 3
      : /no straight sides/.test(ask) ? (s) => s === 'circle'
      : undefined;
    return test && pick(choices, (c) => test(drawn[c.charCodeAt(0) - 65]));
  },
  'count-to-100': (ask) => {
    const [kind, , n] = picture(ask);
    if (kind === 'count') return Number(n);
    if (/after \d/.test(ask)) return wholeNumbers(ask)[0] + 1;
    if (/before \d/.test(ask)) return wholeNumbers(ask)[0] - 1;
    if (/count down/.test(ask)) return wholeNumbers(ask).at(-1)! - 1;
    return missing(ask);
  },
  'read-and-write-numbers': (ask, choices) => {
    const [kind, , shown] = picture(ask);
    if (kind === 'chart') return Number(shown);
    const [a, b, c] = wholeNumbers(ask);
    if (/same number of/.test(ask)) return pick(choices, (c) => c[0] === String(a)[0]);
    if (/full boxes/.test(ask)) return a * b + c;
    const [first, second] = boldWords(ask).map((word) => (/^\d+$/.test(word) ? Number(word) : upTo100.find((n) => inWords(n) === word)!));
    const next = /comes just (after|before)/.exec(ask)?.[1];
    if (next) return /read/.test(ask) ? inWords(first + (next === 'after' ? 1 : -1)) : first + (next === 'after' ? 1 : -1);
    if (/Swap/.test(ask)) return inWords((a % 10) * 10 + Math.floor(a / 10));
    if (/should he read/.test(ask)) return inWords(first);
    if (/should s?he write/.test(ask)) return first;
    if (/beads/.test(ask)) return first + second;
    if (/read the number with/.test(ask)) return inWords(/ones? and/.test(ask) ? b * 10 + a : a * 10 + b);
    if (/ones and \d/.test(ask)) return b * 10 + a;
    if (/is \*\*\d+ tens/.test(ask)) return a * 10;
    if (/How do we read/.test(ask)) return inWords(a);
    if (/tens? and \d/.test(ask)) return a * 10 + b;
    if (/How many/.test(ask)) return /tens/.test(ask) ? Math.floor(a / 10) : a % 10;
    return first;
  },
  'numbers-to-10000': (ask) => {
    const columns = { thousand: 1000, hundred: 100, ten: 10, one: 1 };
    const [bold, second] = boldWords(ask);
    if (/How do we read/.test(ask)) return inLongWords(Number(bold.replace(' ', '')) + (/just after/.test(ask) ? 1 : /just before/.test(ask) ? -1 : 0));
    const words = /^Write \*\*/.test(ask) ? bold : /writes "(.+?)"/.exec(ask)?.[1];
    if (words) return inNumerals(upTo10000.find((n) => inLongWords(n) === words)!);
    if (/Which number has/.test(ask)) return [...bold.matchAll(/(\d) (thousand|hundred|ten|one)/g)].reduce((sum, m) => sum + Number(m[1]) * columns[m[2] as keyof typeof columns], 0);
    if (/Which digit/.test(ask)) return bold[['thousands', 'hundreds', 'tens', 'ones'].findIndex((name) => ask.includes(`the ${name} column`))];
    if (/takes away all the caps under/.test(ask)) return Number(bold) - (Math.floor(Number(bold) / 10) % 10) * 10;
    const [a, b, c, d, more] = wholeNumbers(ask);
    if (/She adds/.test(ask)) return a * 1000 + (b + more) * 100 + c * 10 + d;
    return second === undefined && /boxes/.test(ask) ? c * a + d * b + more : undefined;
  },
  'make-ten': (ask, choices) => {
    const [kind, , a, b] = picture(ask);
    if (kind === 'groups') return Number(a) + Number(b);
    const total = (text: string) => wholeNumbers(text).reduce((sum, n) => sum + n, 0);
    const numbers = wholeNumbers(ask);
    if (/How many more/.test(ask)) return numbers[1] - numbers[0];
    if (/Which parts does he have now/.test(ask)) {
      const [small, big] = numbers;
      return pick(choices, (c) => c === `${small + 1} and ${big - 1}`);
    }
    if (/\*\*not\*\*/.test(ask)) return pick(choices, (c) => total(c) !== numbers.at(-1));
    if (/Which two parts make/.test(ask)) return pick(choices, (c) => total(c) === numbers[0]);
    if (/same number as/.test(ask)) return pick(choices, (c) => total(c) === numbers[0] + numbers[1]);
    if (/Break \d|The rest are|in the last part|still need/.test(ask)) return numbers[0] - numbers.slice(1).reduce((sum, n) => sum + n, 0);
    return total(ask);
  },
  'count-by-2s-5s-10s': (ask, choices) => {
    if (/two numbers are missing/.test(ask)) {
      const [step, start] = wholeNumbers(ask);
      return `${start + step} and ${start + 2 * step}`;
    }
    if (/says \*\*more\*\* numbers/.test(ask)) {
      const [a, b] = wholeNumbers(ask);
      return a === b ? pick(choices, (c) => c.includes('same')) : /(\w+) counts by (\d+)s[^.]*\. (\w+) counts/.exec(ask)?.[a < b ? 1 : 3];
    }
    const next = missing(ask);
    if (next !== undefined) return next;
    const numbers = wholeNumbers(ask);
    if (/How are we counting/.test(ask)) return `by ${numbers[1] - numbers[0]}s`;
    if (/\*\*both\*\*/.test(ask)) return pick(choices, (c) => Number(c) % 10 === 0 && Number(c) % 5 === 0);
    if (/did she miss/.test(ask)) return numbers.slice(1).map((n) => n + numbers[0]).find((n) => !numbers.includes(n));
    if (/will s?he/.test(ask)) return pick(choices, (c) => (Number(c) % numbers[0] === 0) !== /\*\*not\*\*/.test(ask));
    if (/How many (cups|bundles)/.test(ask)) return numbers[0] / numbers[1];
    return numbers[0] * (numbers[1] ?? 2);
  },
  'why-raise-fish': (ask) => {
    const amounts = [...ask.matchAll(/₱([\d,]+)/g)].map((m) => Number(m[1].replaceAll(',', '')));
    if (/How much does it earn/.test(ask)) return `₱${amounts.reduceRight((sold, cost) => sold - cost).toLocaleString('en-US')}`;
    if (/What is the result/.test(ask)) {
      const left = amounts[2] - amounts[0] - amounts[1];
      return `She ${left < 0 ? 'loses' : 'earns'} ₱${Math.abs(left).toLocaleString('en-US')}.`;
    }
    const numbers = wholeNumbers(ask);
    if (/How much money comes in/.test(ask)) return `₱${((numbers[0] - numbers[1]) * numbers[2]).toLocaleString('en-US')}`;
    return undefined;
  },
  'which-has-more': (ask, choices) => {
    const [kind, , a, b] = picture(ask);
    if (kind) {
      if (/same number/.test(ask)) return pick(choices, (c) => c.startsWith(a === b ? 'Yes' : 'No'));
      const first = /more/.test(ask) ? Number(a) > Number(b) : Number(a) < Number(b);
      return pick(choices, (c) => c.includes(first ? 'first' : 'second'));
    }
    if (/equal to/.test(ask)) return wholeNumbers(ask)[0];
    const most = /more|the most/.test(ask);
    const people = wholeNumbers(ask);
    if (people.length === 2) return pick(choices, (c) => ask.includes(`${c} has ${extreme(people.map(String), most)}`) || ask.includes(`${c} reads ${extreme(people.map(String), most)}`));
    return extreme(choices, most);
  },
  'put-together': (ask, choices) => sum(ask, choices) ?? (/Which one tells/.test(ask) ? undefined : wholeNumbers(ask).reduce((a, b) => a + b, 0)),
  'take-away': (ask, choices) => sum(ask, choices) ?? (/Which one tells/.test(ask) ? undefined : wholeNumbers(ask).reduce((a, b) => a - b)),
  'how-long-is-the-leaf': (ask, choices) => {
    const [kind, , ...lengths] = picture(ask);
    if (kind && lengths.length === 1) return Number(lengths[0]);
    if (/How far/.test(ask)) return `${wholeNumbers(ask)[0]} bottle caps`;
    const apart = /is (closer|farther)/.exec(ask)?.[1];
    if (apart) {
      const away = (apart === 'farther' ? Math.max : Math.min)(...wholeNumbers(ask));
      return pick(choices, (c) => ask.includes(`${c} is ${away} bottle caps away`));
    }
    const which = /Which(?: one)? is (longer|shorter)/.exec(ask)?.[1];
    if (!which) return undefined;
    const sizes = kind ? lengths.map(Number) : wholeNumbers(ask);
    const best = (which === 'longer' ? Math.max : Math.min)(...sizes);
    return pick(choices, (c) => (kind ? sizes[c.charCodeAt(0) - 65] === best : ask.includes(`${c} is ${best} bottle caps`)));
  },
  'our-week-of-weather': (ask) => {
    const [, , sunny, , cloudy, , rainy] = picture(ask).map(Number);
    const days: Record<string, number> = { sunny, cloudy, rainy };
    const often = /came (most|least) often/.exec(ask)?.[1];
    if (often) {
      const best = (often === 'most' ? Math.max : Math.min)(sunny, cloudy, rainy);
      const names = Object.keys(days).filter((d) => days[d] === best);
      return names.length === 1 ? names[0][0].toUpperCase() + names[0].slice(1) : 'a tie';
    }
    const [a, b] = [...ask.matchAll(/(sunny|cloudy|rainy) days/g)].map((m) => days[m[1]]);
    return /altogether/.test(ask) ? a + b : /How many more/.test(ask) ? a - b : a;
  },
  'how-tall-is-my-plant': (ask) => {
    const [kind, ...heights] = picture(ask);
    const weeks = [...ask.matchAll(/Week (\d)/g)].map((m) => Number(heights[Number(m[1]) - 1]));
    if (kind) return `${weeks.length === 1 ? weeks[0] : weeks[1] - weeks[0]} cm`;
    const [a, b] = wholeNumbers(ask);
    return `${/cm more|cm farther away|in all/.test(ask) ? a + b : Math.abs(a - b)} cm`;
  },
  'draw-a-bar': (ask) => {
    const [a, b] = wholeNumbers(ask);
    const [more, less] = [Math.max(a, b), Math.min(a, b)];
    const drawn = picture(ask).filter((word) => /^\d+$/.test(word)).map(Number);
    if (drawn.length && Math.max(...drawn) - Math.min(...drawn) !== more - less) return 'The picture tells another story';
    if (/What is the whole/.test(ask)) return more;
    if (/Which number sentence/.test(ask)) return `${more} − ${less}`;
    return more - less;
  },
  'skip-counting': (ask, choices) => {
    const next = missing(ask);
    if (next !== undefined) return next;
    if (/did she miss/.test(ask)) {
      const row = wholeNumbers(ask).slice(1);
      return row.map((n) => n + wholeNumbers(ask)[0]).find((n) => !row.includes(n));
    }
    const groups = { pair: 2, 'ten-peso': 10 };
    const size = Object.entries(groups).find(([word]) => ask.includes(word))?.[1];
    const total = size ? wholeNumbers(ask)[0] * size : wholeNumbers(ask).reduce((a, b) => a * b, 1);
    return pick(choices, (c) => parseInt(c) === total);
  },
  'area-with-tiles': (ask, choices) => {
    const [, rows, columns] = picture(ask);
    if (/Which one gives/.test(ask)) return `${rows} × ${columns}`;
    if (rows) return `${Number(rows) * Number(columns)} square tiles`;
    if (/larger area/.test(ask)) {
      const [a, b] = rowsOfTiles(ask);
      return a === b ? 'They are equal' : a > b ? 'Shape A' : 'Shape B';
    }
    if (/Which rectangle/.test(ask)) return pick(choices, (c) => rowsOfTiles(c)[0] === wholeNumbers(ask)[0]);
    if (/best estimate/.test(ask)) {
      const [first, second] = wholeNumbers(ask);
      return `About ${first * second} square tiles`;
    }
    return rowsOfTiles(ask).length ? `${rowsOfTiles(ask)[0]} square tiles` : undefined;
  },
  'kinds-of-angles': (ask, choices) => {
    const [kind, ...values] = picture(ask);
    if (kind === 'clock') {
      const between = (Number(values[0].split(':')[0]) % 12) * 30;
      return kindOfAngle(Math.min(between, 360 - between));
    }
    if (values.length === 1) return kindOfAngle(Number(values[0]));
    const wanted = /(acute|right|obtuse)/.exec(ask)?.[1];
    if (values.length) return pick(choices, (c) => kindOfAngle(Number(values[c.charCodeAt(0) - 65])) === wanted);
    if (/Which of these is the size/.test(ask)) return pick(choices, (c) => kindOfAngle(parseInt(c)) === wanted);
    return /measures \d/.test(ask) ? kindOfAngle(wholeNumbers(ask)[0]) : undefined;
  },
  '24-hour-time': (ask, choices) => {
    const times = [...ask.matchAll(/\d{1,2}:\d\d(?: [ap]\.m)?/g)].map((m) => readTime(m[0])!);
    if (/How long/.test(ask)) {
      const long = times[1].minutes - times[0].minutes;
      return pick(choices, (c) => (Number(/(\d+) hour/.exec(c)?.[1] ?? 0) * 60) + Number(/(\d+) minute/.exec(c)?.[1] ?? 0) === long);
    }
    if (/Is the shop open/.test(ask)) {
      const open = times[2].minutes >= times[0].minutes && times[2].minutes <= times[1].minutes;
      return pick(choices, (c) => c.startsWith(open ? 'Yes' : 'No') && readTime(c)!.minutes === times[1].minutes);
    }
    // The answer is always on the other clock.
    return pick(choices, (c) => readTime(c)!.minutes === times[0].minutes && readTime(c)!.twelve !== times[0].twelve && !/right/.test(c));
  },
  'multiply-fractions': (ask, choices) => {
    const fractions = [...ask.matchAll(/(\d+)\/(\d+)/g)].map((m) => [Number(m[1]), Number(m[2])]);
    // Two fractions and an answer that is only a fraction: a product. "What is left" and "which is true" ask for something else.
    if (fractions.length !== 2 || /true|left/.test(ask) || !choices.every((choice) => /^\d+\/\d+$/.test(choice))) return undefined;
    const [[a, b], [c, d]] = fractions;
    return pick(choices, (choice) => sameRatio(fractionIn(choice), [a * c, b * d]) && (!/simplest/.test(ask) || isSimplest(fractionIn(choice))));
  },
  // A right group shares its whole ending. Any other group must differ in its last vowel, because words such as "gatas" and "ulap" can pass for a rhyme.
  'magsabi-ng-magkatugma': (ask, choices) => {
    const last = (word: string) => word.match(/[aeiou]/g)!.at(-1)!.replace('e', 'i').replace('u', 'o');
    const fits = (given: string[]) => pick(choices, (c) => rhyme(c) === rhyme(given[0]) || last(c) === last(given[0]));
    if (/larawan/.test(ask)) return fits([/aria-label="(.+?)"/.exec(renderPicture(picture(ask).join(' '), 'fil'))![1]]);
    if (/Alin ang katugma|bubuo|ipapalit|pipiliin|puwede pa|Alin pa/.test(ask)) return fits(wordsIn(boldWords(ask)[0]));
    if (/Alin ang \*\*(?:dalawang|tatlong)/.test(ask)) return pick(choices, (c) => new Set(c.split(/ at |, /).map(rhyme)).size === 1);
    if (/magkatugmang dulo/.test(ask)) return pick(choices, (c) => new Set(c.split(' / ').map((line) => rhyme(wordsIn(line).at(-1)!))).size === 1);
    if (/Aling salita ang papalitan/.test(ask)) return pick(choices, (c) => choices.filter((other) => rhyme(other) === rhyme(c)).length === 1);
    return undefined;
  },
  'equivalent-ratios': (ask, choices) => {
    if (/Which ratio/.test(ask)) return pick(choices, (c) => sameRatio(ratioIn(c), ratioIn(ask)) !== /\*\*not\*\*/.test(ask));
    const simplest = (ratio: number[]) => pick(choices, (c) => sameRatio(ratioIn(c), ratio) && isSimplest(ratioIn(c)));
    if (/girls to boys/.test(ask)) return simplest(wholeNumbers(ask));
    if (/simplest form/.test(ask)) return simplest(ratioIn(ask));
    const gap = /(\d+|___) : (\d+|___) = (\d+|___) : (\d+|___)/.exec(ask)?.slice(1);
    if (gap) {
      const at = gap.indexOf('___');
      const [a, b, c, d] = gap.map(Number);
      return [(b * c) / d, (a * d) / c, (a * d) / b, (b * c) / a][at];
    }
    if (/equivalent\?/.test(ask)) {
      const [first, second] = [...ask.matchAll(/\d+ : \d+/g)].map((m) => ratioIn(m[0]));
      const yes = sameRatio(first, second);
      return choices.find((c) => c.startsWith(yes ? 'Yes' : 'No') && /simpl/.test(c));
    }
    const [a, b, c] = wholeNumbers(ask);
    const asksForFirst = /How much juice|How many red/.test(ask);
    return pick(choices, (choice) => parseInt(choice) === (asksForFirst ? (a * c) / b : (b * c) / a));
  },
  'do-i-have-enough': (ask, choices) => {
    const [kind, ...coins] = picture(ask);
    const money = coins.reduce((a, b) => a + Number(b), 0);
    if (/enough\?/.test(ask)) return money >= wholeNumbers(ask)[0] ? 'yes' : 'no';
    const [have, price] = wholeNumbers(ask);
    if (kind || /How much change/.test(ask)) return pick(choices, (c) => parseInt(c) === (kind ? money : have - price));
    return undefined;
  },
  'save-little-by-little': (ask, choices) => {
    const [a, b, c] = wholeNumbers(ask);
    const answer =
      /How much does/.test(ask) ? a * b - (/spends/.test(ask) ? c : 0)
      : /How many more weeks/.test(ask) ? (a - b) / c
      : /How much more/.test(ask) ? b - a
      : /How many (weeks|days) will it take\?/.test(ask) ? a / b
      : undefined;
    return answer === undefined ? undefined : pick(choices, (choice) => parseInt(choice) === answer);
  },
  'high-frequency-words': (ask) => {
    if (!/How many times/.test(ask)) return undefined;
    const passage = ask.split('\n').filter((line) => line.startsWith('>')).join(' ').toLowerCase();
    return passage.match(/\p{L}+/gu)!.filter((word) => word === boldWords(ask)[0]).length;
  },
  // Every Filipino syllable has exactly one vowel.
  'mga-pantig': (ask, choices) => {
    const [kind, parts] = picture(ask);
    if (kind === 'boxes') return parts.replaceAll('-', '');
    const word = boldWords(ask)[0];
    if (/Ilan/.test(ask)) return word.match(/[aeiou]/g)!.length;
    if (/nawawalang/.test(ask)) return pick(choices, (c) => ask.trim().split('\n').at(-1)!.replace('___', c).replaceAll('-', '') === word);
    return undefined;
  },
  'pantig-sa-salita': (ask, choices) => {
    const syllables = (word: string) => word.match(/[aeiou]/g)?.length ?? 0;
    const word = boldWords(ask)[0];
    if (/Ilan/.test(ask)) return syllables(word);
    if (/tamang hati/.test(ask)) {
      // One vowel in each part, and a consonant between two vowels starts the second part.
      return pick(choices, (c) => c.replaceAll('-', '') === word && c.split('-').every((part) => syllables(part) === 1) && !/[^aeiou]-[aeiou]|-[^aeiou]{2}/.test(c));
    }
    return pick(choices, (c) => syllables(c) === wholeNumbers(ask)[0]);
  },
  'madalas-gamiting-salita': countWord,
  'basahin-sa-isang-tingin': (ask, choices) => {
    if (/kapareho ng salitang/.test(ask)) return pick(choices, (c) => c === boldWords(ask)[0]);
    if (/may salitang/.test(ask)) return pick(choices, (c) => wordsIn(c).includes(boldWords(ask)[0]));
    return countWord(ask, choices);
  },
  'basahin-ang-salita': (ask) => {
    if (/Pagsamahin ang mga tunog/.test(ask)) return [...ask.matchAll(/\/(\w+)\//g)].map((m) => m[1]).join('');
    return /Aling salita ang nasa larawan/.test(ask) ? /aria-label="1 (.+?)"/.exec(renderPicture(picture(ask).join(' '), 'fil'))![1] : undefined;
  },
  // One clap for each syllable, and every syllable has one vowel.
  'bigkasin-ang-tugma': (ask, choices) => {
    const claps = (text: string) => text.match(/[aeiou]/gi)!.length;
    if (/Ilang palakpak/.test(ask)) return claps(boldWords(ask)[0]);
    if (/pinakamaraming/.test(ask)) return pick(choices, (c) => claps(c) === Math.max(...choices.map(claps)));
    if (/\*\*apat\*\* na palakpak/.test(ask)) return pick(choices, (c) => claps(c) === 4);
    return undefined;
  },
  'mga-salitang-magkatugma': (ask, choices) => {
    if (/Aling dalawang/.test(ask)) return pick(choices, (c) => new Set(c.split(' at ').map(rhyme)).size === 1);
    if (/hindi/.test(ask)) return pick(choices, (c) => choices.filter((other) => rhyme(other) === rhyme(c)).length === 1);
    return pick(choices, (c) => rhyme(c) === rhyme(boldWords(ask)[0]));
  },
  'tunog-ng-alpabeto': (ask, choices) => {
    const pair = /parehong (unang|huling)|(unang|huling) tunog na kapareho/.exec(ask)?.slice(1).find(Boolean);
    if (pair) {
      const heard = pair === 'unang' ? firstSound : lastSound;
      const word = boldWords(ask)[0];
      return pick(choices, (c) => (word ? heard(c) === heard(word) : new Set(c.split(' at ').map(heard)).size === 1));
    }
    const odd = /naiibang (unang|huling)/.exec(ask)?.[1];
    if (odd) {
      const heard = odd === 'unang' ? firstSound : lastSound;
      return pick(choices, (c) => choices.filter((other) => heard(other) === heard(c)).length === 1);
    }
    if (/simula at dulo/.test(ask)) return pick(choices, (c) => firstSound(c) === lastSound(c));
    if (/nagtatapos sa unang tunog/.test(ask)) return pick(choices, (c) => lastSound(c) === firstSound(boldWords(ask)[0]));
    const not = /\*\*hindi\*\*/.test(ask);
    const sound = boldWords(ask).at(-1)!;
    if (/Ano ang unang/.test(ask)) return firstSound(sound);
    if (/Ano ang huling/.test(ask)) return lastSound(sound);
    if (/nagsisimula/.test(ask)) return pick(choices, (c) => (firstSound(c) === sound) !== not);
    if (/nagtatapos/.test(ask)) return pick(choices, (c) => (lastSound(c) === sound) !== not);
    return undefined;
  },
  'unang-tunog': (ask, choices) => {
    const words = boldWords(ask);
    if (/Pareho ba/.test(ask)) return words[0][0] === words[1][0] ? 'Oo' : 'Hindi';
    if (/nagsisimula/.test(ask)) return pick(choices, (c) => c[0] === words[0][1]);
    if (/kapareho/.test(ask)) return pick(choices, (c) => c[0] === words[0][0]);
    return `/${words[0][0]}/`;
  },
  'tessellation': (ask, choices) => {
    const [a, b] = wholeNumbers(ask.replace(/\bTwo\b/, '2').replace(/\bThree\b/, '3'));
    if (/degrees are left open/.test(ask)) return `${360 - a * b}°`;
    if (/fit exactly around/.test(ask)) return 360 / a;
    if (/Each angle is/.test(ask)) return pick(choices, (c) => c.startsWith('Yes') === (360 % b === 0) && c.includes(`360 ÷ ${b}`));
    const [drawn] = picture(ask).slice(1);
    return /Does this shape tessellate/.test(ask) ? (drawn === 'circle' ? 'No' : 'Yes') : undefined;
  },
  'area-by-multiplying': (ask, choices) => {
    const [kind, rows, inRow] = picture(ask);
    if (kind === 'tiles') {
      if (/How many rows/.test(ask)) return rows;
      if (/length of one row/.test(ask)) return `${inRow} tiles`;
      return `${rows} × ${inRow} = ${Number(rows) * Number(inRow)}`;
    }
    const n = wholeNumbers(ask);
    if (/Which number sentence/.test(ask)) return `${n[0]} × ${n[1]} = ${n[0] * n[1]}`;
    if (/Which side gives/.test(ask)) return Math.sqrt(n.at(-1)!);
    if (/makes a table/.test(ask)) return n.at(-2)! * n.at(-1)!;
    if (/not\*\* follow/.test(ask)) return pick(choices, (c) => { const [w, l, area] = wholeNumbers(c); return w * l !== area; });
    if (/more\*\* tiles/.test(ask)) return n[0] * (n[2] - n[1]);
    if (/one more row/.test(ask)) return `${(n[0] + 1) * n[1]} square tiles`;
    if (/bigger area/.test(ask)) {
      const [a, b] = [n[0] * n[1], n[2] * n[2]];
      return a === b ? 'They are the same' : a > b ? 'Mat A' : 'Mat B';
    }
    if (/How wide/.test(ask)) return `${n[1] / n[0]} tiles`;
    if (/two mats together/.test(ask)) return `${2 * n[0] * n[1]} square tiles`;
    if (/can you still see/.test(ask)) return n[0] * n[1] - n[2];
    if (/^A rectangle.*What is its area/.test(ask)) return `${n[0] * n[1]} square tiles`;
    if (/^A square.*What is its area/.test(ask)) return `${n[0] * n[0]} square tiles`;
    return undefined;
  },
  'words-with-blends': (ask, choices) => {
    const pattern = (word: string) => [...word].map((letter) => ('aeiou'.includes(letter) ? 'V' : 'C')).join('');
    const sounds = [...ask.matchAll(/\/(\w)\//g)].map((m) => m[1]);
    const words = boldWords(ask);
    if (/pattern of the word/.test(ask)) return pattern(words[0]);
    if (/word has the pattern/.test(ask)) return pick(choices, (c) => pattern(c) === words[0]);
    if (/only words with the pattern|\*\*only\*\* words/.test(ask)) return pick(choices, (c) => c.split(', ').every((word) => pattern(word) === /CV?C+V?C*/.exec(ask.replace(/.*pattern /, ''))![0]));
    if (/Put the sounds together/.test(ask)) return sounds.join('');
    if (/Take away the first/.test(ask)) return words[0].slice(1);
    if (/to the end of/.test(ask)) return /Then change the first sound/.test(ask) ? sounds[0] + words[1].slice(1) + words[0] : words[1] + words[0];
    if (/Change the first sound/.test(ask)) return sounds[0] + words[0].slice(1);
    if (/Change the vowel/.test(ask)) return words[0].replace(/[aeiou]/, sounds[0]);
    if (/blend at the/.test(ask)) return pick(choices, (c) => wordsIn(c).filter((word) => (/start/.test(ask) ? /^(?!th)[^aeiou]{2}/ : /[^aeiou]{2}$/).test(word)).length === 2);
    return undefined;
  },
  'tunog-ng-mga-letra': (ask, choices) => {
    const inSounds = (letters: string) => letters.toLowerCase().split(' ').map((letter) => `/${letter}/`).join(' ');
    const [bold] = boldWords(ask);
    if (picture(ask).length) {
      const sound = firstSound(/aria-label="(?:1 )?(.+?)"/.exec(renderPicture(picture(ask).join(' '), 'fil'))![1]);
      return /Aling letra/.test(ask) ? sound[1] : sound;
    }
    if (/^Tingnan/.test(ask)) return inSounds(bold);
    if (/^Pakinggan/.test(ask)) return pick(choices, (c) => ask.includes(`: ${inSounds(c)}.`));
    if (/Aling dalawang/.test(ask)) return pick(choices, (c) => (new Set(c.toLowerCase().split(' at ')).size === 1) === /magkapareho/.test(ask));
    if (/may tunog na/.test(ask)) return /\/(\w)\//.exec(ask)![1];
    return /nagsisimula/.test(ask) ? pick(choices, (c) => c[0] === bold) : undefined;
  },
  'patinig-at-katinig': (ask, choices) => {
    const soundsOf = (word: string) => word.match(/ng|./g)!;
    const isVowel = (sound: string) => 'aeiou'.includes(sound);
    const [word] = boldWords(ask);
    if (/^Alin ang (patinig|katinig)/.test(ask)) return pick(choices, (c) => isVowel(c.slice(1, -1)) === /patinig/.test(ask));
    if (/ilang patinig/.test(ask)) return soundsOf(word).filter(isVowel).length;
    if (/aling mga tunog ang patinig/.test(ask)) return soundsOf(word).filter(isVowel).map((sound) => `/${sound}/`).join(' at ');
    if (/puro katinig/.test(ask)) return pick(choices, (c) => c.split(' ').every((sound) => !isVowel(sound.slice(1, -1))));
    if (/nagsisimula sa patinig/.test(ask)) return pick(choices, (c) => isVowel(c[0]) && isVowel(c.at(-1)!));
    if (/may ayos na/.test(ask)) return pick(choices, (c) => soundsOf(c).map((sound) => (isVowel(sound) ? 'p' : 'k')).join('') === 'pkp');
    if (/dalawang beses/.test(ask)) return pick(choices, (c) => c.replace(/[^bmp]/g, '').length === 2);
    if (/Ano ang mga tunog sa/.test(ask)) return soundsOf(word).map((sound) => `/${sound}/`).join(' ');
    if (/unang tunog ng/.test(ask)) return firstSound(word);
    return /Palitan ng/.test(ask) ? /\/(\w)\//.exec(ask)![1] + word.slice(1) : undefined;
  },
  'ang-bibe-ni-abe': (ask) => {
    const sounds = [...ask.matchAll(/\/(\w)\//g)].map((m) => m[1]);
    const [word] = boldWords(ask);
    if (/Pagsamahin/.test(ask)) return sounds.join('');
    if (/unang tunog/.test(ask)) return sounds[0] + word.slice(1);
    if (/huling tunog/.test(ask)) return word.slice(0, -1) + sounds[0];
    if (/Palitan/.test(ask)) return word.replace(sounds[1], sounds[0]);
    return /Ilang salita/.test(ask) ? wordsIn(/"(.+)"/.exec(ask)![1]).length : undefined;
  },
  'ordinal-numbers': (ask, choices) => {
    const inOrder = ['zeroth', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth', 'eleventh', 'twelfth', 'thirteenth', 'fourteenth', 'fifteenth', 'sixteenth', 'seventeenth', 'eighteenth', 'nineteenth', 'twentieth'];
    const short = (n: number) => `${n}${(n > 10 && n < 14 ? undefined : { 1: 'st', 2: 'nd', 3: 'rd' }[n % 10]) ?? 'th'}`;
    const [, ...row] = picture(ask);
    const [number] = wholeNumbers(ask);
    const bold = boldWords(ask).at(-1) ?? '';
    if (row.length) {
      if (/at the \*\*right/.test(ask)) row.reverse();
      if (/In what place/.test(ask)) return short(row.indexOf(bold) + 1);
      return row[number - (/just \*\*after/.test(ask) ? 0 : 1)];
    }
    if (/just before the \*\*/.test(ask)) return short(inOrder.indexOf(bold) - 1);
    if (/How do we read his place/.test(ask)) return inOrder[number + 1];
    if (inOrder.includes(bold)) return short(inOrder.indexOf(bold));
    if (/How do we read/.test(ask)) return inOrder[number];
    if (/written the right way/.test(ask)) return pick(choices, (c) => c === short(parseInt(c)));
    if (/tells the \*\*place/.test(ask)) return pick(choices, (c) => /\d(st|nd|rd|th)\b/.test(c));
    if (/just (after|before)/.test(ask)) return short(number + (/after/.test(ask) ? 1 : -1));
    if (/How many children are in front/.test(ask)) return number - 1;
    if (/2 places after/.test(ask)) return short(number + 2);
    if (/Two children in front of him go home/.test(ask)) return short(number - 2);
    return /behind her/.test(ask) ? number - wholeNumbers(ask)[1] : undefined;
  },
  'tell-the-time': (ask, choices) => {
    const parts: Record<string, number> = { half: 30, quarter: 15 };
    const said = (text: string) => {
      const [, part, way, hour] = /(half|quarter) (past|to) (\d+)/.exec(text) ?? [];
      return part && (way === 'past' ? `${hour}:${parts[part]}` : `${Number(hour) - 1}:${60 - parts[part]}`);
    };
    const long = Number(/long hand is on (\d+)/.exec(ask)?.[1]);
    if (picture(ask).length) return picture(ask)[1];
    if (/How many minutes/.test(ask)) return long * 5;
    if (/What time is it/.test(ask)) {
      const hour = Number(/(?:between|just passed|hand is on|almost on) (\d+)(?!.*(?:between|just passed|hand is on|almost on) \d)/.exec(ask)![1]);
      return `${/almost/.test(ask) ? hour - 1 : hour}:${String((long * 5) % 60).padStart(2, '0')}`;
    }
    if (/o'clock/.test(ask)) return `${wholeNumbers(ask)[0]}:00`;
    if (/How do we write/.test(ask)) return said(ask);
    if (/The clock says/.test(ask)) return pick(choices, (c) => ask.includes(`says ${said(c)}.`));
    if (/\*\*same\*\* time/.test(ask)) return pick(choices, (c) => said(c) === c.split(' ')[0]);
    return /Which clock time/.test(ask) ? said(ask) : undefined;
  },
  'kilalanin-ang-mga-letra': (ask, choices) => {
    const [bold, other] = boldWords(ask);
    if (/may maliit na alon/.test(ask)) return { n: 'ñ' }[bold];
    if (/^Alin ang letrang \*\*/.test(ask)) return bold;
    if (/nagsisimula/.test(ask)) return pick(choices, (c) => c.startsWith(bold.toLowerCase()));
    if (/maliit na letra/.test(ask)) return bold.toLowerCase();
    if (/malaking letra/i.test(ask)) return bold[0].toUpperCase();
    if (/magkapares/.test(ask)) return pick(choices, (c) => (new Set(c.toLowerCase().split(' at ')).size === 1) !== /hindi/.test(ask));
    if (/ang naiiba/.test(ask)) return pick(choices, (c) => bold.split(' ').filter((letter) => letter === c).length === 1);
    if (/Aling pangalan/.test(ask)) return pick(choices, (c) => /^\p{Lu}\p{Ll}+$/u.test(c));
    if (/unang letra/.test(ask)) return bold[0];
    if (/huling letra/.test(ask)) return bold.at(-1);
    if (/may letrang \*\*ng/.test(ask)) return pick(choices, (c) => c.includes('ng'));
    if (/nagtatapos/.test(ask)) return pick(choices, (c) => c.endsWith(bold));
    if (/Ilang letrang/.test(ask)) return other.split(bold).length - 1;
    return /makikita rin/.test(ask) ? pick(choices, (c) => boldWords(ask).every((word) => word.includes(c))) : undefined;
  },
  'sam-and-the-cat': (ask, choices) => {
    const sounds = [...ask.matchAll(/\/(\w)\//g)].map((m) => m[1]);
    const [word] = boldWords(ask);
    if (/\*\*rhymes\*\* with it/.test(ask)) return pick(choices, (c) => c.slice(1) === sounds.slice(1).join(''));
    if (/Put the sounds together|has the sounds/.test(ask)) return sounds.join('');
    if (/same \*\*middle/.test(ask)) return pick(choices, (c) => c[1] === boldWords(ask)[1][1]);
    if (/does \*\*not\*\* have the short a/.test(ask)) return pick(choices, (c) => !c.includes('a'));
    if (/Which sounds do you hear/.test(ask)) return [...word].map((letter) => `/${letter}/`).join(' ');
    if (/^Change the first sound/.test(ask)) return sounds[0] + (sounds[1] ? word[1] + sounds[1] : word.slice(1));
    if (/^Change the last sound/.test(ask)) return word.slice(0, -1) + sounds[0];
    if (/Which sound do you change/.test(ask)) return `the ${['first', 'middle', 'last'][[...word].findIndex((letter, i) => letter !== boldWords(ask)[1][i])]} sound`;
    return /rhyme/.test(ask) ? pick(choices, (c) => new Set(c.split(' and ').map((w) => w.slice(1))).size === 1) : undefined;
  },
  'coins-and-bills': (ask, choices) => {
    const [kind, ...shown] = picture(ask);
    const values = kind === 'boxes' ? shown[0].split('-').map((bill) => bill.slice(1)) : shown;
    const name = (n: number | string) => `${n} ${Number(n) === 1 ? 'peso' : 'pesos'}`;
    const [bold] = boldWords(ask);
    const written = (words: string) => `₱${upTo100.find((n) => inWords(n) === words.replace(/ pesos?$/, ''))}`;
    if (/should (he|she) write/.test(ask)) return `₱${values[0]}`;
    if (/in the \*\*middle/.test(ask)) return name(values[1]);
    if (/is \*\*not\*\* here/.test(ask)) return pick(choices, (c) => !values.includes(c.split(' ')[0]));
    if (/How many \*\*/.test(ask)) return values.filter((v) => v === bold.split('-')[0]).length;
    if (/biggest/.test(ask)) return name(Math.max(...values.map(Number)));
    if (/smallest/.test(ask)) return name(Math.min(...values.map(Number)));
    if (values.length) return name(values[0]);
    if (/How do we write/.test(ask)) return written(bold);
    if (/How do we read/.test(ask)) return `${inWords(Number(bold.slice(1)))} pesos`;
    if (/written the right way/.test(ask)) return pick(choices, (c) => /^₱\d+$/.test(c));
    return /mean the \*\*same|\*\*matches/.test(ask) ? pick(choices, (c) => written(c.split(' and ')[1]) === c.split(' and ')[0]) : undefined;
  },
  '12-and-24-hour-clocks': (ask, choices) => {
    const isTime = (text: string) => /^([01]\d|2[0-3]):[0-5]\d$/.test(text);
    const n = wholeNumbers(ask);
    if (/\*\*can't\*\* be a time/.test(ask)) return pick(choices, (c) => !isTime(c));
    if (/uses the \*\*(24|12)-hour/.test(ask)) return pick(choices, (c) => /m\.$/.test(c) === /\*\*12/.test(ask));
    if (/in order, from the start/.test(ask)) return ask.match(/\d\d:\d\d/g)!.sort().join(', ');
    if (/hour hand .*go around/.test(ask)) return n.at(-1)! * 2;
    if (/comes \*\*last\*\*/.test(ask)) return choices.reduce((a, b) => (readTime(b.replace('noon', 'p.m.'))!.minutes > readTime(a.replace('noon', 'p.m.'))!.minutes ? b : a));
    if (/^How many hours are there from/.test(ask)) return ((times) => (times[1].minutes - times[0].minutes) / 60)(ask.match(/\d+:\d\d [ap]\.m\./g)!.map((time) => readTime(time)!));
    return /How many hours are left/.test(ask) ? 24 - n[0] : undefined;
  },
  'una-at-huling-tunog': (ask, choices) => {
    const [bold, , third] = boldWords(ask);
    const drawn = picture(ask).length ? /aria-label="(.+?)"/.exec(renderPicture(picture(ask).join(' '), 'fil'))![1] : undefined;
    const both = (word: string) => `${firstSound(word)} at ${lastSound(word)}`;
    const alike = (sound: (word: string) => string) => pick(choices, (c) => new Set(c.split(' at ').map(sound)).size === 1);
    const odd = (sound: (word: string) => string) => pick(choices, (c) => choices.filter((other) => sound(other) === sound(c)).length === 1);
    if (/^Ano ang \*\*una\*\* at/.test(ask.replace(/```[\s\S]*```\s*/, ''))) return both(drawn ?? third);
    if (drawn) return bold === 'unang tunog' ? firstSound(drawn) : lastSound(drawn);
    if (/^Ano ang unang tunog/.test(ask)) return firstSound(bold);
    if (/^Ano ang huling tunog/.test(ask)) return lastSound(bold);
    if (/unang tunog na kapareho/.test(ask)) return pick(choices, (c) => firstSound(c) === firstSound(bold));
    if (/huling tunog na kapareho/.test(ask)) return pick(choices, (c) => lastSound(c) === lastSound(bold));
    if (/naiibang\*\* unang/.test(ask)) return odd(firstSound);
    if (/naiibang\*\* huling/.test(ask)) return odd(lastSound);
    if (/parehong\*\* unang/.test(ask)) return alike(firstSound);
    if (/parehong\*\* huling/.test(ask)) return alike(lastSound);
    if (/pareho\*\* ang una at huling/.test(ask)) return pick(choices, (c) => firstSound(c) === lastSound(c));
    if (/ay unang tunog ng alin/.test(ask)) return pick(choices, (c) => firstSound(c) === lastSound(bold));
    if (/ay huling tunog ng alin/.test(ask)) return pick(choices, (c) => lastSound(c) === firstSound(bold));
    if (/nagsisimula sa .* at nagtatapos/.test(ask)) return pick(choices, (c) => firstSound(c) === boldWords(ask)[0] && lastSound(c) === boldWords(ask)[1]);
    if (/^Aling salita ang nagsisimula/.test(ask)) return pick(choices, (c) => firstSound(c) === bold);
    return /^Aling salita ang nagtatapos/.test(ask) ? pick(choices, (c) => lastSound(c) === bold) : undefined;
  },
  'letter-names': (ask, choices) => {
    const names = Object.fromEntries('ay bee see dee ee ef jee aych eye jay kay el em en oh pee kyoo ar es tee you vee double-you eks why zee'.split(' ').map((name, i) => [String.fromCharCode(97 + i), name]));
    const letterOf = (name: string) => Object.keys(names).find((letter) => names[letter] === name.toLowerCase())!;
    const spell = (word: string) => `"${[...word].map((letter) => names[letter]).join(', ')}"`;
    const endsWithEe = (letter: string) => names[letter.toLowerCase()].endsWith('ee');
    const bold = (boldWords(ask)[0] ?? '').replaceAll('"', '');
    if (/^Which letter has the name/.test(ask)) return letterOf(bold).toUpperCase();
    if (/name of the letter/.test(ask)) return `"${names[bold.toLowerCase()]}"`;
    if (/letter name ends with/.test(ask)) return pick(choices, endsWithEe);
    if (/not\*\* end with/.test(ask)) return pick(choices, (c) => !endsWithEe(c));
    if (/^Which small letter/.test(ask)) return bold.toLowerCase();
    if (/^Which big letter/.test(ask)) return bold.toUpperCase();
    if (/^Which pair/.test(ask)) return pick(choices, (c) => (new Set(c.toLowerCase().split(' and ')).size === 1) !== /not/.test(ask));
    if (/^Which word is this/.test(ask)) return bold.split(', ').map(letterOf).join('');
    if (/^How do you spell/.test(ask)) return spell(bold);
    if (/letter with the name/.test(ask)) return pick(choices, (c) => c.includes(letterOf(bold)));
    return /do \*\*all\*\* the letter names/.test(ask) ? pick(choices, (c) => [...c].every(endsWithEe)) : undefined;
  },
  'what-is-matter': (ask) => {
    const [a, b, c] = wholeNumbers(ask);
    if (/How much space does the stone/.test(ask)) return `${b - a} mL`;
    if (/Where is the water now/.test(ask)) return `${a + b} mL`;
    if (/Which stone takes up more/.test(ask)) return c - b > b - a ? 'the second stone' : 'the first stone';
    return /mass of the water/.test(ask) ? `${b - a} g` : undefined;
  },
  quadrilaterals: (ask, choices) => {
    const about: Record<string, { parallel: number; equal: number; right: number }> = {
      square: { parallel: 2, equal: 4, right: 4 },
      rectangle: { parallel: 2, equal: 2, right: 4 },
      rhombus: { parallel: 2, equal: 4, right: 0 },
      parallelogram: { parallel: 2, equal: 2, right: 0 },
      trapezoid: { parallel: 1, equal: 0, right: 0 },
      kite: { parallel: 0, equal: 2, right: 0 },
    };
    const drawn = picture(ask).slice(1).map(kindOf);
    if (drawn.length === 1) return drawn[0];
    if (drawn.length) {
      const test = /only one pair/.test(ask) ? (s: string) => about[s].parallel === 1
        : /four equal sides but no right/.test(ask) ? (s: string) => about[s].equal === 4 && !about[s].right
        : /no parallel/.test(ask) ? (s: string) => !about[s].parallel
        : /two pairs of parallel/.test(ask) ? (s: string) => about[s].parallel === 2
        : (s: string) => about[s].parallel !== 2;
      return pick(choices, (c) => test(drawn[c.charCodeAt(0) - 65]));
    }
    if (/How many pairs of parallel sides does a trapezoid/.test(ask)) return about.trapezoid.parallel;
    if (/How many right angles does a rectangle/.test(ask)) return about.rectangle.right;
    return /four sticks of the same length/.test(ask) ? pick(choices, (c) => about[c].equal === 4 && !about[c].right) : undefined;
  },
  'measure-and-draw-angles': (ask, choices) => {
    const [kind, degrees] = picture(ask);
    if (kind && /size and the kind/.test(ask)) return `${degrees}°, ${kindOfAngle(Number(degrees))}`;
    if (kind) return /How large/.test(ask) ? `${degrees}°` : undefined;
    const [a, b] = wholeNumbers(ask);
    if (/twice as long/.test(ask)) return `${a}°`;
    if (/points at \d+\. The other/.test(ask)) return `${b - a}°`;
    return /wider than a right angle\. The line/.test(ask) ? pick(choices, (c) => parseInt(c) > 90 && parseInt(c) < 180) : undefined;
  },
  'palitan-ang-isang-tunog': (ask, choices) => {
    const [word] = boldWords(ask);
    const sounds = [...ask.matchAll(/\/(\w)\//g)].map((m) => m[1]);
    const differ = (a: string, b: string) => [...a].flatMap((letter, i) => (letter === b[i] ? [] : [i]));
    if (/^Aling pares/.test(ask)) return pick(choices, (c) => {
      const [a, b] = c.split(' at ');
      return a.length === b.length && differ(a, b).join() === String(/unang/.test(ask) ? 0 : a.length - 1);
    });
    if (/^Aling salita/.test(ask)) return pick(choices, (c) => c.length === word.length && differ(c, word).join() === '0');
    if (!/Ano ang bagong salita/.test(ask)) return undefined;
    // One instruction at a time: "Palitan ng /b/ ang unang tunog.", or "ang tunog na /s/"
    return [...ask.matchAll(/Palitan (?:naman )?ng \/(\w)\/ ang (?:(\*\*)?(unang|huling) tunog|tunog na \/(\w)\/)/g)]
      .reduce((made, [, put, , where, out]) => (where === 'unang' ? put + made.slice(1) : where ? made.slice(0, -1) + put : made.replace(out, put)), sounds.length ? word : '');
  },
  'hanapin-ang-magkakatugma': (ask, choices) => {
    const same = (words: string[]) => new Set(words.map(rhyme)).size === 1;
    const [bold] = boldWords(ask);
    if (/\*\*hindi\*\* katugma ng \*\*/.test(ask)) return pick(choices, (c) => rhyme(c) !== rhyme(boldWords(ask)[1]));
    if (/^Alin ang katugma/.test(ask)) return pick(choices, (c) => rhyme(c) === rhyme(bold));
    if (/^Aling pares|dalawang salita/.test(ask)) return pick(choices, (c) => same(c.toLowerCase().split(' at ')));
    if (/tatlong salita/.test(ask)) return pick(choices, (c) => same(c.split(', ')));
    if (/bubuo/.test(ask)) return pick(choices, (c) => rhyme(c) === rhyme(/(\p{L}+),/u.exec(ask)![1]));
    if (/dapat sumunod/.test(ask)) return pick(choices, (c) => rhyme(/(\p{L}+)\.$/u.exec(c)![1]) === rhyme(/(\p{L}+),/u.exec(ask)![1]));
    return /magkatugmang\*\* dulo/.test(ask) ? pick(choices, (c) => same([...c.matchAll(/(\p{L}+)[,.]/gu)].map((m) => m[1]))) : undefined;
  },
  'ang-tuta-ni-tito': putTogether,
  'ang-kubo-ni-lola': putTogether,
  'read-short-words': shortWords,
  'the-red-hen': shortWords,
  'cover-a-surface-with-shapes': (ask, choices) => {
    const [kind, rows, inRow] = picture(ask);
    if (kind === 'tiles') return Number(rows) * Number(inRow) * 2;
    const n = wholeNumbers(ask);
    if (/rows with/.test(ask)) return n[0] * n[1];
    if (/fit in one row/.test(ask)) return n[0] / n[1];
    if (/Which board can be covered/.test(ask)) return pick(choices, (c) => wholeNumbers(c).every((side) => side % n[0] === 0));
    if (/boxes of/.test(ask)) return Math.ceil((n[0] * n[1]) / n[2] ** 2 / n[3]);
    if (/^A \d+ cm by \d+ cm/.test(ask) && n.length >= 3) {
      if (/Each tile is \d+ cm by/.test(ask)) return (n[0] * n[1]) / (n[2] * n[3]);
      const blocks = (n[0] * n[1]) / n[2] ** 2;
      return /Half of the blocks/.test(ask) ? blocks / 2 + blocks : /Each block is 2/.test(ask) ? blocks * 2 : blocks;
    }
    return undefined;
  },
  'area-in-sq-cm-and-sq-m': (ask, choices) => {
    const n = wholeNumbers(ask);
    const area = (value: number) => `${value} sq. ${/\d cm|sq\. cm/.test(ask) ? 'cm' : 'm'}`;
    const [kind, rows, inRow] = picture(ask);
    if (kind === 'tiles') return area(Number(rows) * Number(inRow));
    if (/stage is .* classroom is/.test(ask)) return n[0] * n[1] > n[2] * n[3] ? 'the stage' : 'the classroom';
    if (/^A square has sides .* rectangle/.test(ask)) return n[0] ** 2 === n[1] * n[2] ? 'They are the same' : n[0] ** 2 > n[1] * n[2] ? 'the square' : 'the rectangle';
    if (/^Which rectangle has/.test(ask)) return pick(choices, (c) => wholeNumbers(c).reduce((a, b) => a * b) === n[0]);
    if (/How wide is it/.test(ask)) return `${n[0] / n[1]} cm`;
    if (/How long is each side/.test(ask)) return `${Math.sqrt(n[0])} m`;
    if (/made 1 m wider/.test(ask)) return area(n[0] * (n[1] + 1));
    if (/two cards/.test(ask)) return area(n[0] * n[1] * 2);
    if (/can you still see/.test(ask)) return area(n[0] ** 2 - n[1]);
    if (/How much bigger/.test(ask)) return area(n[1] ** 2 - n[0] ** 2);
    if (/square cards/.test(ask)) return area(n[0] * n[1] ** 2);
    if (/^A square .* has sides .*What is its area/.test(ask)) return area(n[0] ** 2);
    return /long and \d+ c?m wide\. What is its area/.test(ask) ? area(n[0] * n[1]) : undefined;
  },
  'ask-try-and-change': (ask) => {
    const n = wholeNumbers(ask);
    if (/How many \*\*more/.test(ask)) return n[1] + n[2] - n[0];
    return /Which held more\?/.test(ask) ? (n[0] > n[1] ? 'the flat bridge' : 'the folded bridge') : undefined;
  },
  'raise-fish-step-by-step': (ask) => {
    const n = wholeNumbers(ask);
    if (/long and .* wide/.test(ask)) return n[0] * n[1] * n[2];
    if (/fish are too many/.test(ask)) return n[1] - n[0] * n[2];
    if (/How many fingerlings/.test(ask)) return n[0] * n[1];
    if (/two equal parts/.test(ask)) return `${n[0] / 2} g`;
    if (/tilapia\. .*The feed is/.test(ask)) return `${(n[0] * n[1] * n[2]) / 100_000} kg`;
    if (/weight of all the fish\?/.test(ask)) return `${(n[0] * n[1]) / 1000} kg`;
    // n[2] is the number of days, where the question gives one.
    return /The feed is \d+%/.test(ask) ? `${(n[0] * n[1] * (n[2] ?? 1)) / 100} kg` : undefined;
  },
  'solve-time-problems': (ask, choices) => {
    const day = 24 * 60;
    const time = readTime(ask);
    if (!time) return undefined;
    // How long something lasts, added up when there are two parts.
    const lasts = [...ask.matchAll(/(\d+) (hour|minute)s?/g)].reduce((all, m) => all + Number(m[1]) * (m[2] === 'hour' ? 60 : 1), 0);
    if (/How long/.test(ask)) {
      const end = readTime(ask.slice(ask.search(/ to | ends | arrives /)))!;
      const long = (end.minutes - time.minutes + day) % day;
      const part = (n: number, unit: string) => (n ? `${n} ${unit}${n === 1 ? '' : 's'}` : '');
      return pick(choices, (c) => c === ([part(Math.floor(long / 60), 'hour'), part(long % 60, 'minute')].filter(Boolean).join(' and ')) || c === `${long} minutes`);
    }
    const goesBack = /When (does it start|must she leave|must it go|did it leave)|latest time/.test(ask);
    const wanted = (time.minutes + (goesBack ? -lasts : lasts) + day) % day;
    const twelve = /12-hour clock/.test(ask) || (time.twelve && !/24-hour clock/.test(ask));
    return pick(choices, (c) => readTime(c)?.minutes === wanted && Number(/:(\d\d)/.exec(c)![1]) < 60 && readTime(c)!.twelve === twelve);
  },
  'draw-triangles-and-quadrilaterals': (ask) => {
    const n = wholeNumbers(ask);
    const [kind, ...shapes] = picture(ask);
    if (kind === 'shapes' && /How many of these/.test(ask)) return shapes.filter((s) => !['triangle', 'circle'].includes(kindOf(s))).length;
    if (/^Rosa makes/.test(ask)) return n[0] * 3;
    if (/one diagonal in each of/.test(ask)) return n[0] * 2;
    if (/vertices do \d+ triangles and/.test(ask)) return n[0] * 3 + n[1] * 4;
    if (/sticks. He makes 1 triangle/.test(ask)) return (n[0] - 3) / 4;
    if (/into a square. How long/.test(ask)) return `${n[0] / 4} cm`;
    return /How many (sides|vertices|angles) does every (triangle|quadrilateral)/.test(ask) ? (/triangle/.test(ask) ? 3 : 4) : undefined;
  },
  'bigkasin-ang-mga-pantig': (ask, choices) => {
    const kindOfSyllable = (syllable: string) => syllable.toLowerCase().replace(/ng/g, 'n').replace(/./g, (l) => ('aeiou'.includes(l) ? 'P' : 'K'));
    const vowels = (part: string) => part.match(/[aeiou]/g)?.length ?? 0;
    const words = boldWords(ask);
    if (/^Anong uri ang pantig/.test(ask)) return kindOfSyllable(words[0]);
    if (/^Pagdugtungin/.test(ask)) return pick(choices, (c) => c.toLowerCase() === words.join(''));
    // Each syllable has one vowel, and a consonant before a vowel goes with that vowel.
    if (/tamang hati/.test(ask))
      return pick(choices, (c) => c.replaceAll('-', '') === words[0] && c.split('-').every((part, i) => vowels(part) === 1 && /^[^aeiou]?[aeiou]/.test(part) && (i === 0 || !/^[aeiou]/.test(part))));
    const gap = /(\S+)-___-(\S+)/.exec(ask);
    return gap ? pick(choices, (c) => gap[1].replaceAll('-', '') + c + gap[2].replace('?', '') === words[0]) : undefined;
  },
  'harvest-fish-safely': (ask) => {
    const n = wholeNumbers(ask);
    if (/One fourth of them/.test(ask)) return n[0] - n[0] / 4;
    if (/How much ice is needed/.test(ask)) return `${n[0] * n[1]} kg`;
    if (/How much more ice/.test(ask)) return `${n[0] * n[1] - n[2]} kg`;
    return /How many more kilograms should they catch/.test(ask) ? `${n[0] + n[1] - n[2]} kg` : undefined;
  },
  'slide-flip-turn': (ask, choices) => {
    const marks = onGrid(ask);
    const n = wholeNumbers(ask);
    if (/takes A to B/.test(ask)) return moveOf(marks.A, marks.B);
    if (marks.A) {
      const [[cx, cy]] = marks.dot ?? marks.line ?? [[0, 0]];
      const image = marks.A.map(([x, y]): Corner =>
        marks.line ? [2 * cx - x, y] : /half turn/.test(ask) ? [2 * cx - x, 2 * cy - y] : /clockwise/.test(ask) ? [cx + y - cy, cy - x + cx] : [x + n[0], y]);
      return pick(choices, (c) => sameCorners(marks[c], image));
    }
    if (/left edge/.test(ask)) return `${n[0] + n[1]} squares`;
    if (/longest side of its image/.test(ask)) return `${Math.max(...n)} squares`;
    if (/then it slides/.test(ask)) return `${n[0] + n[1]} squares to the right of the line`;
    return /Two upright mirror lines/.test(ask) ? `${n[0] - n[1]} squares` : undefined;
  },
  'circles-halves-and-quarters': (ask, choices) => {
    const about: Record<string, { name: string; straight: number }> = {
      circle: { name: 'circle', straight: 0 }, 'half-circle': { name: 'half circle', straight: 1 }, 'quarter-circle': { name: 'quarter circle', straight: 2 },
    };
    const [kind, ...drawn] = picture(ask);
    if (kind && /What shape is this/.test(ask)) return about[kindOf(drawn[0])].name;
    if (/What is each part called/.test(ask)) return drawn[0] === 'circle-halves' ? 'half circle' : 'quarter circle';
    if (/has 2 straight sides/.test(ask)) return pick(choices, (c) => about[kindOf(drawn[c.charCodeAt(0) - 65])].straight === 2);
    if (/How many half circles are here/.test(ask)) return drawn.filter((s) => kindOf(s) === 'half-circle').length;
    if (/\*\*not\*\* cut into/.test(ask)) return pick(choices, (c) => drawn[c.charCodeAt(0) - 65] === 'circle-uneven');
    const n = wholeNumbers(ask);
    if (/How many half circles make/.test(ask)) return n[0] * 2;
    return /^How many straight sides do/.test(ask) && n.length === 1 ? n[0] * 2 : undefined;
  },
  'sell-fish-safely': (ask) => {
    const n = wholeNumbers(ask.replace(/(\d),(\d)/g, '$1$2'));
    if (/How much more ice/.test(ask)) return `${n[0] * n[1] - n[2] * n[3]} kg`;
    if (/How much is 2 kg/.test(ask)) return `₱${n[0] * n[1]}`;
    if (/buyer owes/.test(ask)) return `₱${n[1] - n[0]}`;
    if (/What price should they set/.test(ask)) return `₱${n[0] / n[1] + n[2]}`;
    if (/gets \d+ kg of fish at/.test(ask)) return `₱${n[2] - n[0] * n[1]}`;
    return /How much profit/.test(ask) ? `₱${(n.at(-2)! - n[0]) * n.at(-4)!}` : undefined;
  },
};

export function workOut(plan: string, ask: string, choices: string[]): string | undefined {
  const answer = solvers[plan]?.(ask, choices);
  return answer === undefined ? undefined : String(answer);
}

/**
 * Works out the answers to exam questions from the question alone, never from the answer
 * key, so a wrong key fails the tests. Returns undefined for what a program can't judge.
 */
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
  const row = /(?:(?:\d+|___),? ?){3,}/.exec(ask.replace(/```[\s\S]*```/g, ''))?.[0].match(/\d+|___/g);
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
const kindOf = (shape: string) => shape.replace(/-(turned|tall)$/, '');

const solvers: Record<string, Solver> = {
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
};

export function workOut(plan: string, ask: string, choices: string[]): string | undefined {
  const answer = solvers[plan]?.(ask, choices);
  return answer === undefined ? undefined : String(answer);
}

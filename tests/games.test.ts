import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parse } from 'yaml';
import { drawings } from '../src/games/drawings-7-to-10';
import { Coverage, judgePick } from '../src/games/engine/rules';
import { deliveryOf, gameSchema, spokenLines } from '../src/games/format';
import { elevenLabsOn, missingLines, recordingsOf, voiceFile, voiceOf } from '../src/games/recordings';
import { always, makers, musicCredits, soundNames } from '../src/games/sounds';

const games = readdirSync('src/content/games').map((name) => ({ name, facts: gameSchema.parse(parse(readFileSync(`src/content/games/${name}`, 'utf8'))) }));
const dishes = games.find(({ name }) => name === 'washing-the-dishes.yaml')!;

describe('the engine', () => {
  it('imports nothing from outside its folder, so that it can move out', () => {
    for (const name of readdirSync('src/games/engine')) {
      const imports = [...readFileSync(`src/games/engine/${name}`, 'utf8').matchAll(/(?:from|import)\s*\(?'([^']+)'/g)].map((m) => m[1]);
      for (const from of imports) expect(from, name).toMatch(/^\.\/[\w-]+\.ts$/);
    }
  });
  it('takes things in the right order only', () => {
    const order = ['glass', 'plate', 'pan'];
    expect(judgePick(order, 0, 'glass')).toBe('right');
    expect(judgePick(order, 0, 'pan')).toBe('other');
    expect(judgePick(order, 1, 'glass')).toBe('already');
    expect(judgePick(order, 1, 'plate')).toBe('right');
  });
  it('is content once nearly all of a thing is rubbed, and never after one line across it', () => {
    const plate = new Coverage(100, true, 14, 0.9);
    plate.rub(0, 50, 100, 50);
    expect(plate.enough).toBe(false);
    for (let y = 0; y <= 100; y += 20) plate.rub(0, y, 100, y);
    expect(plate.enough).toBe(true);
    plate.clear();
    expect(plate.enough).toBe(false);
  });
  it('gets there with single taps too', () => {
    for (const round of [true, false]) {
      const thing = new Coverage(66, round, 14, 0.9);
      let taps = 0;
      for (let spot = thing.next(); spot && !thing.enough && taps < 100; spot = thing.next(), taps++) thing.rub(spot.x, spot.y, spot.x, spot.y);
      expect(thing.enough).toBe(true);
      expect(taps).toBeLessThan(40);
    }
  });
});

describe.each(games)('$name', ({ facts }) => {
  it('keeps what a child hears short', () => {
    for (const line of spokenLines(facts)) for (const sentence of line.split(/(?<=[.!?]) /)) expect(sentence.split(' ').length, sentence).toBeLessThanOrEqual(18);
  });
  it('has music for its age, and says who made it', () => {
    expect(existsSync(`src/games/sounds/music-${deliveryOf(facts)}.mp3`)).toBe(true);
    expect(musicCredits[deliveryOf(facts)]).toBeDefined();
  });
  it('has a background that is drawn', () => {
    expect(readFileSync('src/styles/games.css', 'utf8')).toContain(`[data-background="${facts.background}"]`);
  });
  it('has a point for every tool that does the work', () => {
    for (const { play } of facts.steps) if (play.kind === 'rub') expect(drawings[play.with].tip, play.with).toBeDefined();
  });
});

it('refuses steps that a child could never finish', () => {
  const { facts } = dishes;
  const accepted = (play: object) => gameSchema.safeParse({ ...facts, steps: facts.steps.map((step) => (step.play.kind === (play as { kind: string }).kind ? { ...step, play: { ...step.play, ...play } } : step)) }).success;
  const carry = facts.steps.flatMap(({ play }) => (play.kind === 'carry' ? play : []))[0];
  const pick = facts.steps.flatMap(({ play }) => (play.kind === 'pick' ? play : []))[0];
  expect(accepted({ kind: 'pick' })).toBe(true);
  expect(accepted({ kind: 'pick', order: [...pick.order, pick.order[0]] })).toBe(false);
  expect(accepted({ kind: 'carry', things: [carry.to] })).toBe(false);
});

it('refuses words and drawings that a step never uses', () => {
  const { facts } = dishes;
  const accepted = (kind: string, more: object) => gameSchema.safeParse({ ...facts, steps: facts.steps.map((step) => (step.play.kind === kind ? { ...step, things: step.things.map((thing) => ({ ...thing, ...more })) } : step)) }).success;
  expect(accepted('pick', {})).toBe(true);
  // The first thing in the order would have one too, and nobody would hear it.
  expect(accepted('pick', { reply: 'Look again.' })).toBe(false);
  expect(accepted('pick', { becomes: 'cup' })).toBe(false);
  expect(accepted('carry', { becomes: 'cup' })).toBe(false);
  for (const kind of ['carry', 'rub']) {
    expect(accepted(kind, {}), kind).toBe(true);
    expect(accepted(kind, { reply: 'Look again.' }), kind).toBe(false);
  }
  const besideRubbed = (more: object) => gameSchema.safeParse({ ...facts, steps: facts.steps.map((step) => (step.play.kind === 'rub' ? { ...step, things: [...step.things, { id: 'cup', name: 'Cup', art: 'cup', at: [60, 236], ...more }] } : step)) }).success;
  expect(besideRubbed({})).toBe(true);
  expect(besideRubbed({ becomes: 'glass' })).toBe(false);
  const atTheEnd = (more: object) => gameSchema.safeParse({ ...facts, finish: { ...facts.finish, things: facts.finish.things.map((thing) => ({ ...thing, ...more })) } }).success;
  expect(atTheEnd({})).toBe(true);
  for (const more of [{ reply: 'Look again.' }, { becomes: 'cup' }]) expect(atTheEnd(more)).toBe(false);
});

it('refuses a fare that nobody can take, and a window with nothing to say', () => {
  const ride = games.find(({ facts }) => facts.steps.some(({ play }) => play.kind === 'watch'))!.facts;
  const accepted = (change: (step: (typeof ride.steps)[number]) => object) => gameSchema.safeParse({ ...ride, steps: ride.steps.map((step) => ({ ...step, ...change(step) })) }).success;
  const moves = ({ play }: (typeof ride.steps)[number]) => play.kind === 'pick' && play.moves;
  expect(accepted(() => ({}))).toBe(true);
  expect(accepted((step) => (moves(step) ? { things: step.things.map((thing) => ({ ...thing, hand: undefined })) } : {}))).toBe(false);
  expect(accepted((step) => (moves(step) ? { play: { ...step.play, moves: undefined } } : {}))).toBe(false);
  expect(accepted((step) => (step.play.kind === 'watch' ? { things: step.things.map((thing) => ({ ...thing, reply: undefined })) } : {}))).toBe(false);
});

it('takes ages from 5 to 12, the youngest first', () => {
  const { facts } = dishes;
  const accepted = (...ages: number[]) => gameSchema.safeParse({ ...facts, ages }).success;
  expect(accepted(5, 12)).toBe(true);
  for (const [from, to] of [[10, 7], [7, 7], [4, 7], [10, 13]]) expect(accepted(from, to), `${from} to ${to}`).toBe(false);
});

it('has a recording by the free voice for every line, and no others', () => {
  const files = games.flatMap(({ facts }) => spokenLines(facts).map((line) => voiceFile('kokoro', facts, line)));
  expect(readdirSync(recordingsOf('kokoro')).filter((name) => name !== '.DS_Store').sort(), 'docs/MAINTAINING.md, "Record the voice of a game", says how to make them').toEqual([...new Set(files)].sort());
});

it('has ElevenLabs only where it is turned on, and never on a pull request', () => {
  for (const wanted of [undefined, '', 'false', '1', 'TRUE', 'yes']) expect(elevenLabsOn({ ELEVENLABS_ENABLED: wanted }), wanted).toBe(false);
  expect(elevenLabsOn({ ELEVENLABS_ENABLED: 'true' })).toBe(true);
  expect(elevenLabsOn({ ELEVENLABS_ENABLED: 'true', WORKERS_CI_BRANCH: 'main' })).toBe(true);
  expect(elevenLabsOn({ ELEVENLABS_ENABLED: 'true', WORKERS_CI_BRANCH: 'a-new-game' })).toBe(false);
});

it('keeps the free voice for a game with a line that ElevenLabs has not said', () => {
  const on = { ELEVENLABS_ENABLED: 'true' };
  const { facts } = dishes;
  // As if ElevenLabs had said every line. A real game may have new words that it hasn't.
  expect(voiceOf(facts, on, [])).toBe('elevenlabs');
  expect(voiceOf(facts, {}, [])).toBe('kokoro');
  const changed = { ...facts, finish: { ...facts.finish, say: 'Nobody has said this yet.' } };
  expect(missingLines('elevenlabs', changed)).toContain('Nobody has said this yet.');
  expect(voiceOf(changed, on)).toBe('kokoro');
});

it('picks how the voice speaks by age', () => {
  expect([5, 6, 7, 9, 10, 12].map((age) => deliveryOf({ ages: [age, 12] }))).toEqual(['young', 'young', 'middle', 'middle', 'older', 'older']);
});

it('says where every sound comes from', () => {
  const files = readdirSync('src/games/sounds').filter((name) => name.endsWith('.mp3')).map((name) => name.replace('.mp3', ''));
  expect(files.filter((name) => !/^music-(young|middle|older)$/.test(name)).sort()).toEqual([...soundNames, ...always].sort());
  const sources = readFileSync('src/games/sounds/README.md', 'utf8');
  for (const name of files) expect(sources, name).toContain(`\`${name}\``);
  for (const [name, maker] of Object.entries(makers)) expect(sources.split('\n').find((row) => row.startsWith('|') && row.includes(`\`${name}\``)), name).toContain(`by ${maker}`);
});

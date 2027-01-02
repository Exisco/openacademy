import { spawnSync } from 'node:child_process';
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { dateIn, isPauseEnd, longestPause } from '../src/newsletter/pause';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { openWish, sealWish } from '../src/api/new-lessons';
import { siteLanguages } from '../src/curriculum/levels';
import { confirmEmail, confirmHours, lessonsEmail, manageLink, type NewLesson } from '../src/newsletter/emails';
import { grades, resend } from '../src/newsletter/resend';
import { broadcastName, gradesNotLive, isLastTry, isTimeToSend,lastWeek, newIn } from '../src/newsletter/week';

const hour = 3_600_000;
const saturday = Date.parse('2027-01-09T00:00:00Z');

describe('the week that an email is about', () => {
  it('ends on Saturday at 8 AM in the Philippines, however late the job runs', () => {
    for (const late of [0, hour, 47 * hour, 167 * hour]) expect(lastWeek(saturday + late)).toEqual({ start: Date.parse('2027-01-02T00:00:00Z'), end: saturday, name: '2027-01-09' });
    expect(lastWeek(saturday - 1).end).toBe(Date.parse('2027-01-02T00:00:00Z'));
  });
  it('is sent on Saturday, or on Sunday if that failed', () => {
    expect([-1, 0, 47 * hour, 48 * hour].map((late) => isTimeToSend(saturday + late))).toEqual([false, true, true, false]);
  });
  it('has its last try on Sunday', () => {
    expect([-1, 0, 24 * hour - 1, 24 * hour, 47 * hour, 48 * hour].map((late) => isLastTry(saturday + late))).toEqual([false, false, false, true, true, false]);
  });
  it('holds the lessons that were not there before, and not one that moved', () => {
    expect(newIn(['a/grade-1/one.md', 'a/kindergarten/two.yaml'], ['a/grade-2/one.md', 'a/kindergarten/two.yaml', 'a/grade-1/three.md'])).toEqual(['three']);
  });
  it('waits for a new lesson that is not on the live site, unless it was taken off again', () => {
    const files = ['src/content/lessons/grade-1/english/one.md', 'src/content/lessons/grade-3/english/two.md', 'src/content/kindergarten/three.yaml', 'src/content/lessons/grade-4/english/old.md'];
    expect([...gradesNotLive(['one', 'two', 'three', 'gone'], new Set(['one']), files)]).toEqual(['grade-3', 'kinder']);
  });
});

const lesson = (n: number, subject = 'Mathematics'): NewLesson => ({ title: `Lesson ${n}`, language: 'en', about: `About ${n}`, url: `https://mulat.ph/lessons/lesson-${n}/`, subject, subjectId: subject.toLowerCase() });

describe('the weekly email', () => {
  const grade = grades[1];
  const send = (lessons: NewLesson[]) => lessonsEmail(grade, lessons, '1 Example Street, Manila');
  it('names every lesson once, with a way to stop and the address', () => {
    const { html, text, subject } = send([1, 2, 3, 4, 5, 6].map((n) => lesson(n)).concat(lesson(7, 'Science')));
    expect(subject).toBe('Lesson 1, and 6 more: new for Grade 1');
    for (const words of [html, text]) {
      for (let n = 1; n <= 7; n++) expect(words.split(`/lesson-${n}/`)).toHaveLength(2);
      expect(words).toContain(manageLink);
      expect(words).toContain('1 Example Street, Manila');
    }
    // Five in full, and the only science lesson is one of them.
    expect([1, 2, 3, 4, 5, 6, 7].filter((n) => html.includes(`About ${n}`))).toEqual([1, 2, 3, 4, 7]);
  });
  it('has no list below when there are few', () => {
    expect(send([lesson(1)])).toMatchObject({ subject: 'Lesson 1: new for Grade 1', html: expect.not.stringContaining('Also new') });
  });
  it('shows a title as it is, and never as code or one of Resend\'s fields', () => {
    const { html, text } = send([{ ...lesson(1), title: '<b>{{{contact.email}}}</b>', about: 'A & B' }]);
    expect(html).toContain('&#60;b&#62;contact.email&#60;/b&#62;');
    expect(html).toContain('A &#38; B');
    // Only the two links that Resend fills in.
    expect(html.match(/\{\{\{/g)).toHaveLength(2);
    expect(text.match(/\{\{\{/g)).toHaveLength(2);
  });
  it('shows a description without its Markdown marks', () => {
    const { html, text } = send([{ ...lesson(1), about: 'The short **a** sound, as in _cat_.' }]);
    for (const words of [html, text]) expect(words).toContain('The short a sound, as in cat.');
  });
  it('stays below the size at which Gmail cuts it off, even in a very busy week', () => {
    expect(send(Array.from({ length: 80 }, (_, n) => ({ ...lesson(n), title: 'A long title of a lesson about many things' }))).html.length).toBeLessThan(100_000);
  });
  it('has its own opening for each grade', () => {
    const openings = grades.map((each) => lessonsEmail(each, [lesson(1)], 'x').text.split('\n\n')[1]);
    expect(new Set(openings).size).toBe(grades.length);
    expect(openings).not.toContain('undefined');
  });
});

it.each(siteLanguages)('the first email in "%s" holds the link and the grades', (language) => {
  const { html, text } = confirmEmail(language, ['Grade 1', 'Kinder'], 'https://mulat.ph/new-lessons/#confirm-x');
  for (const words of [html, text]) for (const each of ['#confirm-x', 'Grade 1', 'Kinder', String(confirmHours)]) expect(words).toContain(each);
});

describe('the link that confirms an address', () => {
  const wish = { email: 'niña@example.com', grades: ['grade-1', 'kinder'] };
  it('holds what was asked for, for two days', async () => {
    const token = await sealWish(wish, 'key', saturday);
    expect(await openWish(token, 'key', saturday + confirmHours * hour - 1)).toEqual(wish);
    expect(await openWish(token, 'key', saturday + confirmHours * hour)).toBeNull();
  });
  it('works only as we made it', async () => {
    const [body, mark] = (await sealWish(wish, 'key', saturday)).split('.');
    const [other] = (await sealWish({ ...wish, email: 'eva@example.com' }, 'key', saturday)).split('.');
    for (const token of [`${other}.${mark}`, `${body}.${'A'.repeat(43)}`, body, '', '.', null, 7]) expect(await openWish(token, 'key', saturday)).toBeNull();
    expect(await openWish(`${body}.${mark}`, 'another key', saturday)).toBeNull();
  });
});

/** A small copy of what we use of Resend. */
function fakeResend(people: Record<string, { unsubscribed: boolean; topics: string[]; segments: string[]; properties?: Record<string, string | null> }> = {}, ignoresFilter = false) {
  const named: Record<string, { id: string; name: string; key?: string; description?: string; default_subscription?: string }[]> = { segments: [], topics: [], 'contact-properties': [] };
  const calls: string[] = [];
  const shown = (properties: Record<string, string | null> = {}) => Object.fromEntries(Object.entries(properties).filter(([, value]) => value !== null).map(([key, value]) => [key, { type: 'string', value }]));
  vi.stubGlobal('fetch', async (url: string, { method, body }: { method: string; body?: string }) => {
    let [kind, who, what, which] = new URL(url).pathname.slice(1).split('/').map(decodeURIComponent);
    const sent = body && JSON.parse(body);
    calls.push(`${method} ${kind}`);
    const optedIn = (topics: { id: string; subscription: string }[]) => topics.filter((t) => t.subscription === 'opt_in').map((t) => t.id);
    if (kind in named && !what) {
      if (method === 'POST') return named[kind].push({ id: `${kind}-${sent.name}`, name: sent.name ?? sent.key, key: sent.key, description: sent.description }), Response.json({});
      return Response.json({ data: named[kind], has_more: false });
    }
    if (method === 'POST' && !who) people[sent.email] = { unsubscribed: sent.unsubscribed, topics: optedIn(sent.topics), segments: sent.segments.map(({ id }: { id: string }) => id) }, who = sent.email;
    else if (method === 'GET' && kind === 'contacts' && !who) {
      const [after, segment] = ['after', 'segment_id'].map((name) => new URL(url).searchParams.get(name));
      const all = Object.entries(people).filter(([, { segments }]) => !segment || ignoresFilter || segments.includes(segment)).map(([email, { unsubscribed }]) => ({ id: email, email, unsubscribed }));
      const from = after ? all.findIndex(({ id }) => id === after) + 1 : 0;
      return Response.json({ data: all.slice(from, from + 2), has_more: all.length > from + 2 });
    } else if (!people[who]) return new Response(`no contact ${who}`, { status: 404 });
    else if (method === 'DELETE' && what === 'segments' && !people[who].segments.includes(which)) return new Response('not in this segment', { status: 404 });
    else if (method === 'DELETE' && what === 'segments') people[who].segments = people[who].segments.filter((id) => id !== which);
    else if (method === 'DELETE') delete people[who];
    else if (what === 'topics') {
      if (method === 'GET') return Response.json({ data: [{ id: 'topics-Other', subscription: 'opt_out' }, ...people[who].topics.map((id) => ({ id, subscription: 'opt_in' }))], has_more: false });
      people[who].topics = [...people[who].topics.filter((id) => !sent.some((topic: { id: string }) => topic.id === id)), ...optedIn(sent)];
    } else if (what === 'segments') {
      if (method === 'GET') return Response.json({ data: people[who].segments.map((id) => ({ id })), has_more: false });
      if (!people[who].segments.includes(which)) people[who].segments.push(which);
    } else if (method === 'PATCH') Object.assign(people[who], sent, sent.properties && { properties: { ...people[who].properties, ...sent.properties } });
    else return Response.json({ id: who, email: who, unsubscribed: people[who].unsubscribed, properties: shown(people[who].properties) });
    return Response.json({ id: who });
  });
  return { people, named, calls };
}
/** Each wait is over at once. Returns how long they would have been, in milliseconds. */
function skipWaits() {
  const waits: number[] = [];
  vi.stubGlobal('setTimeout', (done: () => void, time: number) => (waits.push(time), queueMicrotask(done)));
  return waits;
}
afterEach(() => vi.unstubAllGlobals());

describe('the list in Resend', () => {
  it('is set up once', async () => {
    const { named } = fakeResend();
    expect(await resend('key').setUp()).toEqual(['Parents', ...grades.map(({ name }) => name), 'pause_link', 'paused_until', 'Paused parents']);
    expect(await resend('key').setUp()).toEqual([]);
    expect(named.topics).toHaveLength(grades.length);
  });
  it('gives each grade its topic even if there is no room for the segment of a pause', async () => {
    const { named } = fakeResend();
    const answer = fetch;
    vi.stubGlobal('fetch', async (url: string, options: RequestInit) => (String(options.body).includes('Paused parents') ? new Response(null, { status: 403 }) : answer(url, options)));
    await expect(resend('key').setUp()).rejects.toThrow('403');
    expect(named.topics).toHaveLength(grades.length);
  });
  it('adds a new parent, and gives one who is there the new grade too', async () => {
    const segments = ['segments-Parents'];
    const { people } = fakeResend({ 'ana@example.com': { unsubscribed: false, topics: ['topics-Grade 1'], segments: [...segments] } });
    await resend('key').setUp();
    await resend('key').subscribe('ana@example.com', ['grade-2']);
    await resend('key').subscribe('ben@example.com', ['kinder', 'grade-6']);
    expect(people).toMatchObject({
      'ana@example.com': { unsubscribed: false, topics: ['topics-Grade 1', 'topics-Grade 2'], segments },
      'ben@example.com': { unsubscribed: false, topics: ['topics-Kinder', 'topics-Grade 6'], segments },
    });
  });
  it('gives a parent who had stopped only the grades that they choose now', async () => {
    const { people, named } = fakeResend({ 'ana@example.com': { unsubscribed: true, topics: ['topics-Grade 1', 'topics-Grade One'], segments: ['segments-Parents'] } });
    await resend('key').setUp();
    named.topics.push({ id: 'topics-Grade One', name: 'Grade One' });
    await resend('key').subscribe('ana@example.com', ['grade-2']);
    expect(people['ana@example.com']).toMatchObject({ unsubscribed: false, topics: ['topics-Grade 2'] });
  });
  it('puts an address that Resend already has among the parents', async () => {
    const { people, calls } = fakeResend({ 'ana@example.com': { unsubscribed: false, topics: [], segments: [] } });
    await resend('key').setUp();
    calls.length = 0;
    await resend('key').subscribe('ana@example.com', ['grade-2']);
    expect(people['ana@example.com'].segments).toEqual(['segments-Parents']);
    // Resend takes only a few requests a second, so it asks for these once.
    expect(calls.filter((call) => call === 'GET segments' || call === 'GET topics')).toHaveLength(2);
  });
  it('forgets everyone who stopped or has no grade left, on every page of the list', async () => {
    const { people } = fakeResend(Object.fromEntries([true, false, true, false, true].map((unsubscribed, n) => [`${n}@example.com`, { unsubscribed, topics: n === 3 ? [] : ['topics-Grade 1'], segments: ['segments-Parents'] }])));
    await resend('key').setUp();
    expect(await resend('key').forgetUnsubscribed()).toEqual({ deleted: 4, unclear: 0 });
    expect(Object.keys(people)).toEqual(['1@example.com']);
  });
  it('leaves people on another list alone', async () => {
    const { people } = fakeResend({ 'ana@example.com': { unsubscribed: true, topics: [], segments: ['segments-Other'] }, 'ben@example.com': { unsubscribed: false, topics: [], segments: [] } });
    await resend('key').setUp();
    expect(await resend('key').forgetUnsubscribed()).toEqual({ deleted: 0, unclear: 0 });
    expect(Object.keys(people)).toHaveLength(2);
  });
  it('leaves someone alone who was never a parent, even if Resend lists everyone', async () => {
    const { people, named } = fakeResend({
      'ana@example.com': { unsubscribed: true, topics: [], segments: [] },
      'ben@example.com': { unsubscribed: true, topics: ['topics-Teacher news'], segments: [] },
      'eva@example.com': { unsubscribed: false, topics: [], segments: ['segments-Other'] },
    }, true);
    await resend('key').setUp();
    named.topics.push({ id: 'topics-Teacher news', name: 'Teacher news', description: 'For teachers' });
    // The owner hears about the two who unsubscribed, because they could be parents from an old segment.
    expect(await resend('key').forgetUnsubscribed()).toEqual({ deleted: 0, unclear: 2 });
    expect(Object.keys(people)).toHaveLength(3);
  });
  /** Which of the first three grades have a parent, in the order in which they were found. */
  const chosen = async () => {
    const found: string[] = [];
    await resend('key').eachChosen('segments-Parents', ['topics-Grade 1', 'topics-Grade 2', 'topics-Grade 3'], async (topic) => void found.push(topic));
    return found;
  };
  it('knows which grades parents have chosen, even if Resend lists everyone', async () => {
    const { people } = fakeResend({
      'ana@example.com': { unsubscribed: false, topics: ['topics-Grade 1'], segments: ['segments-Other'] },
      'cai@example.com': { unsubscribed: true, topics: ['topics-Grade 3'], segments: ['segments-Parents'] },
    }, true);
    skipWaits();
    expect(await chosen()).toEqual([]);
    people['ben@example.com'] = { unsubscribed: false, topics: ['topics-Grade 1', 'topics-Other'], segments: ['segments-Parents'] };
    expect(await chosen()).toEqual(['topics-Grade 1']);
  });
  it.each([
    ['was deleted meanwhile', 404, Infinity, ['topics-Grade 1']],
    ['could not be read once', 500, 1, ['topics-Grade 1', 'topics-Grade 2']],
    // Ana may have chosen the other grades, so they count too.
    ['cannot be read', 500, Infinity, ['topics-Grade 1', 'topics-Grade 2', 'topics-Grade 3']],
  ])('finds the grades of the other parents when one %s', async (_, status, times, found) => {
    const segments = ['segments-Parents'];
    fakeResend({ 'ana@example.com': { unsubscribed: false, topics: ['topics-Grade 2'], segments }, 'ben@example.com': { unsubscribed: false, topics: ['topics-Grade 1'], segments } });
    skipWaits();
    const answer = fetch;
    let failures = 0;
    vi.stubGlobal('fetch', async (url: string, options: RequestInit) => (url.includes('/ana') && ++failures <= times ? new Response(null, { status }) : answer(url, options)));
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    const all = await chosen();
    log.mockRestore();
    expect(all).toEqual(found);
  });
  it('tells of a chosen grade before it looks at the next parent, and stops once it has them all', async () => {
    const parent = (grade: string) => ({ unsubscribed: false, topics: [`topics-${grade}`], segments: ['segments-Parents'] });
    const { calls } = fakeResend({ 'ana@example.com': parent('Grade 1'), 'ben@example.com': parent('Grade 2'), 'eva@example.com': parent('Grade 1') });
    skipWaits();
    const asked: number[] = [];
    await resend('key').eachChosen('segments-Parents', ['topics-Grade 1', 'topics-Grade 2'], async () => void asked.push(calls.length));
    // Two pages of the list, and two requests about each parent.
    expect(asked).toEqual([4, 6]);
    expect(calls).toHaveLength(6);
  });
  it('keeps why Resend refused something, without any address', async () => {
    vi.stubGlobal('fetch', async () => new Response('{"message":"No contacts for ana@example.com here"}', { status: 422 }));
    await expect(resend('key').ask('POST', 'broadcasts', {})).rejects.toMatchObject({ message: 'Resend answered 422 to POST broadcasts', reason: '{"message":"No contacts for (address) here"}' });
  });
  it('forgets a parent who stopped all emails, also on another list or in an old segment', async () => {
    const { people } = fakeResend({ 'ana@example.com': { unsubscribed: true, topics: [], segments: ['segments-Parents', 'segments-Other'] }, 'ben@example.com': { unsubscribed: true, topics: ['topics-Grade 1'], segments: ['segments-Old parents'] } });
    await resend('key').setUp();
    expect(await resend('key').forgetUnsubscribed()).toEqual({ deleted: 2, unclear: 0 });
    expect(people).toEqual({});
  });
  it('keeps a parent who still gets something on our list, and forgets them once they stop', async () => {
    const segments = ['segments-Parents'];
    const { people, named } = fakeResend({ 'ana@example.com': { unsubscribed: false, topics: ['topics-Teacher news'], segments }, 'ben@example.com': { unsubscribed: false, topics: ['topics-Kinder'], segments } });
    await resend('key').setUp();
    // Changed so much that we can't tell it is a grade's.
    Object.assign(named.topics.find(({ name }) => name === 'Kinder')!, { name: 'Kindergarten', description: null });
    named.topics.push({ id: 'topics-Teacher news', name: 'Teacher news', description: 'For teachers' });
    expect(await resend('key').forgetUnsubscribed()).toEqual({ deleted: 0, unclear: 0 });
    expect(people).toEqual({ 'ana@example.com': { unsubscribed: false, topics: ['topics-Teacher news'], segments: ['segments-Parents'] }, 'ben@example.com': { unsubscribed: false, topics: ['topics-Kinder'], segments: ['segments-Parents'] } });
    for (const person of Object.values(people)) person.unsubscribed = true;
    expect(await resend('key').forgetUnsubscribed()).toEqual({ deleted: 2, unclear: 0 });
    expect(people).toEqual({});
  });
  it('keeps a parent with no grade left who still gets a topic that everyone gets, and forgets them once they stop', async () => {
    const segments = ['segments-Parents'];
    const { people, named } = fakeResend({ 'ana@example.com': { unsubscribed: false, topics: ['topics-Teacher news'], segments }, 'ben@example.com': { unsubscribed: false, topics: ['topics-Teacher news', 'topics-Kinder'], segments } });
    // Ben's grade counts, even if the owner made its topic by hand.
    named.topics.push({ id: 'topics-Teacher news', name: 'Teacher news', default_subscription: 'opt_in' }, { id: 'topics-Kinder', name: 'Kinder', default_subscription: 'opt_in' });
    await resend('key').setUp();
    expect(await resend('key').forgetUnsubscribed()).toEqual({ deleted: 0, unclear: 0 });
    expect(people).toMatchObject({ 'ana@example.com': { topics: ['topics-Teacher news'], segments: ['segments-Parents'] }, 'ben@example.com': { segments: ['segments-Parents'] } });
    people['ana@example.com'].unsubscribed = true;
    expect(await resend('key').forgetUnsubscribed()).toEqual({ deleted: 1, unclear: 0 });
    expect(Object.keys(people)).toEqual(['ben@example.com']);
  });
  it('knows the grade of a parent who stopped, whatever its name is now', async () => {
    const { people, named } = fakeResend({ 'ana@example.com': { unsubscribed: true, topics: ['topics-Kinder'], segments: [] } });
    await resend('key').setUp();
    named.topics.find(({ name }) => name === 'Kinder')!.name = 'Kindergarten';
    expect(await resend('key').forgetUnsubscribed()).toEqual({ deleted: 1, unclear: 0 });
    expect(people).toEqual({});
  });
  it('keeps a parent with no grade left who is on another list, and forgets them once they stop', async () => {
    const { people } = fakeResend({ 'ana@example.com': { unsubscribed: false, topics: [], segments: ['segments-Parents', 'segments-Other'] } });
    await resend('key').setUp();
    expect(await resend('key').forgetUnsubscribed()).toEqual({ deleted: 0, unclear: 0 });
    expect(people['ana@example.com'].segments).toEqual(['segments-Parents', 'segments-Other']);
    people['ana@example.com'].unsubscribed = true;
    expect(await resend('key').forgetUnsubscribed()).toEqual({ deleted: 1, unclear: 0 });
    expect(people).toEqual({});
  });
  it('keeps the parents of a grade whose topic has another name now', async () => {
    const { people, named } = fakeResend({ 'ana@example.com': { unsubscribed: false, topics: ['topics-Grade 1'], segments: ['segments-Parents'] } });
    await resend('key').setUp();
    named.topics.find(({ name }) => name === 'Grade 1')!.name = 'Grade One';
    await resend('key').setUp();
    expect(await resend('key').forgetUnsubscribed()).toEqual({ deleted: 0, unclear: 0 });
    expect(Object.keys(people)).toHaveLength(1);
  });
  it('forgets a parent who stopped, also after the owner has made the segment again', async () => {
    const { people } = fakeResend({ 'ana@example.com': { unsubscribed: true, topics: ['topics-Grade 1'], segments: [] } });
    await resend('key').setUp();
    expect(await resend('key').forgetUnsubscribed()).toEqual({ deleted: 1, unclear: 0 });
    expect(people).toEqual({});
  });
  it('keeps a parent who signs up again while it deletes others', async () => {
    const stopped = () => ({ unsubscribed: true, topics: ['topics-Grade 1'], segments: ['segments-Parents'] });
    const { people } = fakeResend({ 'ana@example.com': stopped(), 'ben@example.com': stopped() });
    await resend('key').setUp();
    const answer = fetch;
    vi.stubGlobal('fetch', async (url: string, options: RequestInit) => {
      if (options.method === 'DELETE') people['ben@example.com'].unsubscribed = false;
      return answer(url, options);
    });
    expect(await resend('key').forgetUnsubscribed()).toEqual({ deleted: 1, unclear: 0 });
    expect(Object.keys(people)).toEqual(['ben@example.com']);
  });
  it('keeps a parent who signs up again while it looks at their lists', async () => {
    const segments = ['segments-Parents'];
    const { people } = fakeResend({ 'ana@example.com': { unsubscribed: true, topics: ['topics-Grade 1'], segments }, 'ben@example.com': { unsubscribed: false, topics: [], segments } });
    await resend('key').setUp();
    const answer = fetch;
    vi.stubGlobal('fetch', async (url: string, options: RequestInit) => {
      const who = /\/contacts\/([^/]+)\/segments/.exec(url)?.[1];
      if (who) Object.assign(people[who], { unsubscribed: false, topics: ['topics-Grade 1'] });
      return answer(url, options);
    });
    expect(await resend('key').forgetUnsubscribed()).toEqual({ deleted: 0, unclear: 0 });
    expect(Object.keys(people)).toHaveLength(2);
  });
  it('keeps the other grades going while a new grade has no topic', async () => {
    const segments = ['segments-Parents'];
    const { people, named } = fakeResend({ 'ana@example.com': { unsubscribed: true, topics: ['topics-Grade 1'], segments }, 'eva@example.com': { unsubscribed: false, topics: ['topics-Renamed'], segments } });
    await resend('key').setUp();
    named.topics = named.topics.filter(({ name }) => name !== 'Grade 6');
    await resend('key').subscribe('ana@example.com', ['grade-2']);
    expect(people['ana@example.com']).toMatchObject({ unsubscribed: false, topics: ['topics-Grade 2'] });
    await expect(resend('key').subscribe('ben@example.com', ['grade-6'])).rejects.toThrow('Resend has no "Grade 6"');
    // Eva's grade may be the one that is missing.
    await resend('key').forgetUnsubscribed();
    expect(people['eva@example.com']).toEqual({ unsubscribed: false, topics: ['topics-Renamed'], segments: ['segments-Parents'] });
  });
  const paused = 'segments-Paused parents';
  const parents = 'segments-Parents';
  const link = `ana@example.com.${'a'.repeat(32)}`;
  const pausedAna = (until?: string) => ({ unsubscribed: false, topics: ['topics-Grade 1'], segments: [paused], properties: { pause_link: link, ...(until && { paused_until: until }) } });
  it('gives each parent a link of their own, and keeps it', async () => {
    const { people } = fakeResend();
    await resend('key').setUp();
    for (const email of ['ana@example.com', 'ben@example.com', 'ana@example.com']) await resend('key').subscribe(email, ['grade-1']);
    const [ana, ben] = Object.values(people).map(({ properties }) => properties!.pause_link!);
    expect(ana).toMatch(/\.[0-9a-f]{32}$/);
    expect(ben.slice(-32)).not.toBe(ana.slice(-32));
    await resend('key').subscribe('ana@example.com', ['grade-2']);
    expect(people['ana@example.com'].properties!.pause_link).toBe(ana);
  });
  it('signs a parent up even if they get no link', async () => {
    const { people } = fakeResend();
    await resend('key').setUp();
    const answer = fetch;
    vi.stubGlobal('fetch', async (url: string, options: RequestInit) => (options.method === 'PATCH' ? new Response(null, { status: 422 }) : answer(url, options)));
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    await resend('key').subscribe('ana@example.com', ['grade-1']);
    log.mockRestore();
    expect(people['ana@example.com']).toMatchObject({ topics: ['topics-Grade 1'], segments: [parents] });
  });
  it('gives a link later to each parent who has none, and to nobody else', async () => {
    const without = (segment: string) => ({ unsubscribed: false, topics: ['topics-Grade 1'], segments: [segment] });
    const { people } = fakeResend({ 'ana@example.com': { ...pausedAna(), segments: [parents] }, 'ben@example.com': without(parents), 'eva@example.com': { ...without(parents), properties: { pause_link: 'none' } }, 'zoe@example.com': without('segments-Other') }, true);
    await resend('key').setUp();
    expect(await resend('key').checkParents('2027-02-06')).toBe(0);
    expect(people['ana@example.com'].properties!.pause_link).toBe(link);
    for (const email of ['ben@example.com', 'eva@example.com']) expect(people[email].properties!.pause_link).toMatch(/^\w+@example\.com\.[0-9a-f]{32}$/);
    expect(people['zoe@example.com'].properties).toBeUndefined();
  });
  it('moves a paused parent off the list, and back on the day they chose', async () => {
    const { people } = fakeResend({ 'ana@example.com': { ...pausedAna(), segments: [parents, 'segments-Other'] } });
    await resend('key').setUp();
    await resend('key').pause('ana@example.com', '2027-02-06', '2027-01-30');
    expect(people['ana@example.com']).toMatchObject({ topics: ['topics-Grade 1'], segments: ['segments-Other', paused], properties: { paused_until: '2027-02-06' } });
    expect(await resend('key').endPauses('2027-02-05')).toEqual({ resumed: 0, failed: 0 });
    expect(await resend('key').endPauses('2027-02-06')).toEqual({ resumed: 1, failed: 0 });
    expect(people['ana@example.com']).toMatchObject({ topics: ['topics-Grade 1'], segments: ['segments-Other', parents], properties: { pause_link: link } });
  });
  it('ends a pause without a date, and only real pauses', async () => {
    const { people } = fakeResend({ 'ana@example.com': pausedAna(), 'eva@example.com': { unsubscribed: false, topics: [], segments: ['segments-Other'] } }, true);
    await resend('key').setUp();
    expect(await resend('key').endPauses('2027-02-06')).toEqual({ resumed: 1, failed: 0 });
    expect(people['eva@example.com'].segments).toEqual(['segments-Other']);
  });
  it('goes on with the others when one pause cannot end', async () => {
    const { people } = fakeResend({ 'ana@example.com': pausedAna(), 'ben@example.com': pausedAna() });
    await resend('key').setUp();
    skipWaits();
    const answer = fetch;
    vi.stubGlobal('fetch', async (url: string, options: RequestInit) => (url.includes('ana') ? new Response(null, { status: 500 }) : answer(url, options)));
    expect(await resend('key').endPauses('2027-02-06')).toEqual({ resumed: 1, failed: 1 });
    expect(people['ben@example.com'].segments).toEqual([parents]);
  });
  it('tries once more a few seconds after a pause could not end, because the emails go out next', async () => {
    const { people } = fakeResend({ 'ana@example.com': pausedAna() });
    await resend('key').setUp();
    const waits = skipWaits();
    const answer = fetch;
    vi.stubGlobal('fetch', async (url: string, options: RequestInit) => (url.includes('ana') && !waits.includes(5000) ? new Response(null, { status: 500 }) : answer(url, options)));
    expect(await resend('key').endPauses('2027-02-06')).toEqual({ resumed: 1, failed: 0 });
    expect(people['ana@example.com'].segments).toEqual([parents]);
  });
  it.each([['segments', /\.com\/segments\?/], ['paused parents', /segment_id=/]])('tries once more a few seconds after it could not list the %s', async (_, address) => {
    const { people } = fakeResend({ 'ana@example.com': pausedAna() });
    await resend('key').setUp();
    const waits = skipWaits();
    const answer = fetch;
    vi.stubGlobal('fetch', async (url: string, options: RequestInit) => (address.test(url) && !waits.includes(5000) ? new Response(null, { status: 500 }) : answer(url, options)));
    expect(await resend('key').endPauses('2027-02-06')).toEqual({ resumed: 1, failed: 0 });
    expect(people['ana@example.com'].segments).toEqual([parents]);
  });
  it('stops the emails of a paused parent who is still on the list, because an earlier move broke off', async () => {
    const { people } = fakeResend({ 'ana@example.com': { ...pausedAna('2027-03-06'), segments: [parents, paused] } });
    await resend('key').setUp();
    expect(await resend('key').endPauses('2027-02-06')).toEqual({ resumed: 0, failed: 0 });
    expect(people['ana@example.com']).toMatchObject({ segments: [paused], properties: { paused_until: '2027-03-06' } });
  });
  // The daily run asks for the parent's lists, then for the date and the lists until both agree, and moves them in two steps.
  it.each([1, 2, 3, 4, 5, 6, 7])('keeps a new pause that comes before request %i of the daily run about that parent', async (turn) => {
    const { people } = fakeResend({ 'ana@example.com': pausedAna('2027-02-06') });
    await resend('key').setUp();
    const answer = fetch;
    let asked = 0;
    vi.stubGlobal('fetch', async (url: string, options: RequestInit) => {
      if (url.includes('ana') && ++asked === turn) await resend('key').pause('ana@example.com', '2027-03-06', '2027-01-30');
      return answer(url, options);
    });
    expect(await resend('key').endPauses('2027-02-06')).toEqual({ resumed: 0, failed: 0 });
    expect(people['ana@example.com']).toMatchObject({ segments: [paused], properties: { paused_until: '2027-03-06' } });
  });
  it.each([1, 2, 3, 4, 5, 6])('keeps the last choice of a parent who starts the emails and pauses them again before request %i', async (turn) => {
    const { people } = fakeResend({ 'ana@example.com': { ...pausedAna('2027-03-06'), segments: [parents, paused] } });
    await resend('key').setUp();
    const answer = fetch;
    let asked = 0;
    let choosing = false;
    const choose = async (choice: () => Promise<void>) => {
      choosing = true;
      await choice();
      choosing = false;
    };
    vi.stubGlobal('fetch', async (url: string, options: RequestInit) => {
      // Counts only what the daily run asks.
      const now = url.includes('ana') && !choosing ? ++asked : 0;
      if (now === turn) await choose(() => resend('key').resume('ana@example.com'));
      if (now === turn + 1) await choose(() => resend('key').pause('ana@example.com', '2027-04-03', '2027-01-30'));
      return answer(url, options);
    });
    expect(await resend('key').endPauses('2027-02-06')).toMatchObject({ failed: 0 });
    expect(asked).toBeGreaterThan(turn);
    expect(people['ana@example.com']).toMatchObject({ segments: [paused], properties: { paused_until: '2027-04-03' } });
  });
  // Without the repair they would stay on the wrong list, with nobody to notice: they aren't among the paused any more.
  it.each([1, 9])('repairs or reports a parent whose move broke off %i times after a new pause', async (times) => {
    const { people } = fakeResend({ 'ana@example.com': pausedAna('2027-02-06') });
    await resend('key').setUp();
    skipWaits();
    const answer = fetch;
    let moved = false;
    let failures = 0;
    vi.stubGlobal('fetch', async (url: string, options: RequestInit) => {
      if (moved && url.includes('ana') && failures < times) return failures++, new Response(null, { status: 500 });
      const given = await answer(url, options);
      if (options.method === 'DELETE') moved = true, people['ana@example.com'].properties!.paused_until = '2027-03-06';
      return given;
    });
    const count = await resend('key').endPauses('2027-02-06');
    if (times > 1) return expect(count).toEqual({ resumed: 0, failed: 1 });
    expect(count).toEqual({ resumed: 0, failed: 0 });
    expect(people['ana@example.com']).toMatchObject({ segments: [paused], properties: { paused_until: '2027-03-06' } });
  });
  it('stops the emails right before they go out for a parent whose pause broke off halfway', async () => {
    const { people } = fakeResend({ 'ana@example.com': { ...pausedAna('2027-02-07'), segments: [parents] }, 'ben@example.com': { ...pausedAna('2027-02-06'), segments: [parents] }, 'eva@example.com': { ...pausedAna('2027-02-07'), segments: ['segments-Other'] } }, true);
    await resend('key').setUp();
    expect(await resend('key').checkParents('2027-02-06')).toBe(0);
    expect(Object.values(people).map(({ segments }) => segments)).toEqual([[paused], [parents], ['segments-Other']]);
  });
  it.each([['segments', /\.com\/segments\?/], ['parents', /segment_id=/], ['parent', /ana/]])('tries once more a few seconds after it could not ask for the %s, because the emails go out next', async (_, address) => {
    const { people } = fakeResend({ 'ana@example.com': { ...pausedAna('2027-03-06'), segments: [parents] } });
    await resend('key').setUp();
    const waits = skipWaits();
    const answer = fetch;
    vi.stubGlobal('fetch', async (url: string, options: RequestInit) => (address.test(url) && !waits.includes(5000) ? new Response(null, { status: 500 }) : answer(url, options)));
    expect(await resend('key').checkParents('2027-02-06')).toBe(0);
    expect(people['ana@example.com'].segments).toEqual([paused]);
  });
  it.each([1, 2, 3, 4, 5, 6])('keeps the emails of a parent who starts them again before request %i of the daily run about them', async (turn) => {
    const { people } = fakeResend({ 'ana@example.com': { ...pausedAna('2027-03-06'), segments: [parents, paused] } });
    await resend('key').setUp();
    const answer = fetch;
    let asked = 0;
    vi.stubGlobal('fetch', async (url: string, options: RequestInit) => {
      if (url.includes('ana') && ++asked === turn) await resend('key').resume('ana@example.com');
      return answer(url, options);
    });
    expect(await resend('key').endPauses('2027-02-06')).toMatchObject({ failed: 0 });
    expect(asked).toBeGreaterThanOrEqual(turn);
    expect(people['ana@example.com']).toMatchObject({ segments: [parents], properties: { paused_until: null } });
  });
  // It saves the date, asks for the date and the lists, takes the parent off one, and asks for both again.
  it.each([1, 2, 3, 4, 5, 6])('pauses the emails when the daily run comes before request %i for that', async (turn) => {
    const { people } = fakeResend({ 'ana@example.com': { ...pausedAna('2027-02-06'), segments: [parents, paused] } });
    await resend('key').setUp();
    const answer = fetch;
    let asked = 0;
    vi.stubGlobal('fetch', async (url: string, options: RequestInit) => {
      if (url.includes('ana') && ++asked === turn) await resend('key').endPauses('2027-02-06');
      return answer(url, options);
    });
    await resend('key').pause('ana@example.com', '2027-03-06', '2027-02-06');
    expect(asked).toBeGreaterThanOrEqual(turn);
    expect(people['ana@example.com']).toMatchObject({ segments: [paused], properties: { paused_until: '2027-03-06' } });
  });
  it('pauses the emails even if Resend shows the old lists for a moment', async () => {
    const { people } = fakeResend({ 'ana@example.com': { ...pausedAna(), segments: [parents] } });
    await resend('key').setUp();
    skipWaits();
    const answer = fetch;
    let looks = 0;
    vi.stubGlobal('fetch', async (url: string, options: RequestInit) => (options.method === 'GET' && /ana.*\/segments/.test(url) && ++looks <= 4 ? Response.json({ data: [{ id: parents }], has_more: false }) : answer(url, options)));
    await resend('key').pause('ana@example.com', '2027-03-06', '2027-02-06');
    expect(people['ana@example.com'].segments).toEqual([paused]);
  });
  it.each([
    ['pauses', undefined, parents, paused, () => resend('key').pause('ana@example.com', '2027-03-06', '2027-02-06')],
    ['starts', '2099-03-06', paused, parents, () => resend('key').resume('ana@example.com')],
  ])('%s the emails even if Resend shows the old date for a moment, and reports it if that goes on', async (_, old, from, to, change) => {
    for (const times of [3, Infinity]) {
      const { people } = fakeResend({ 'ana@example.com': { ...pausedAna(old), segments: [from] } });
      await resend('key').setUp();
      skipWaits();
      const answer = fetch;
      let saved = false;
      let looks = 0;
      vi.stubGlobal('fetch', async (url: string, options: RequestInit) => {
        if (options.method === 'PATCH') saved = true;
        if (saved && options.method === 'GET' && /ana[^/]*$/.test(url) && ++looks <= times) return Response.json({ id: 'ana@example.com', unsubscribed: false, properties: old ? { paused_until: { value: old } } : {} });
        return answer(url, options);
      });
      if (times === 3) await change();
      else await expect(change()).rejects.toThrow('new date');
      expect(people['ana@example.com'].segments).toEqual([times === 3 ? to : from]);
    }
  });
  it.each([3, Infinity])('signs up a parent who had stopped even if Resend shows the old lists %s times and refuses to add them twice', async (times) => {
    const { people } = fakeResend({ 'ana@example.com': { unsubscribed: true, topics: [], segments: [] } });
    await resend('key').setUp();
    skipWaits();
    const answer = fetch;
    let looks = 0;
    vi.stubGlobal('fetch', async (url: string, options: RequestInit) => {
      if (/ana.*\/segments/.test(url)) {
        if (options.method === 'GET' && ++looks <= times) return Response.json({ data: [], has_more: false });
        if (options.method === 'POST' && people['ana@example.com'].segments.includes(parents)) return new Response(null, { status: 409 });
      }
      return answer(url, options);
    });
    await resend('key').subscribe('ana@example.com', ['grade-1']);
    expect(people['ana@example.com']).toMatchObject({ unsubscribed: false, topics: ['topics-Grade 1'], segments: [parents] });
  });
  it('tries again and then reports a paused parent whom Resend keeps showing among the parents before the emails go out', async () => {
    fakeResend({ 'ana@example.com': { ...pausedAna('2027-03-06'), segments: [parents] } });
    await resend('key').setUp();
    const waits = skipWaits();
    const answer = fetch;
    vi.stubGlobal('fetch', async (url: string, options: RequestInit) => (options.method === 'GET' && /ana.*\/segments/.test(url) ? Response.json({ data: [{ id: parents }], has_more: false }) : answer(url, options)));
    expect(await resend('key').checkParents('2027-02-06')).toBe(1);
    expect(waits).toContain(5000);
  });
  it.each([403, 409, 422])('leaves a parent on the other list if Resend answers %i to adding them once more', async (status) => {
    const { people } = fakeResend({ 'ana@example.com': pausedAna('2027-02-06') });
    await resend('key').setUp();
    skipWaits();
    const answer = fetch;
    let moved = false;
    vi.stubGlobal('fetch', async (url: string, options: RequestInit) => {
      if (options.method === 'POST' && moved) return new Response(null, { status });
      const given = await answer(url, options);
      // At this moment the parent pauses the emails again and starts them, which breaks off while they are still among the paused.
      if (options.method === 'DELETE' && !moved) moved = true, people['ana@example.com'].segments = [paused];
      return given;
    });
    expect(await resend('key').endPauses('2027-02-06')).toMatchObject({ failed: 1 });
    expect(people['ana@example.com'].segments).toEqual([paused]);
  });
  it.each([409, 422, 429])('reports a pause that somebody else undid if Resend answers %i to adding the parent once more', async (status) => {
    const { people } = fakeResend({ 'ana@example.com': { ...pausedAna(), segments: [parents] } });
    await resend('key').setUp();
    skipWaits();
    const answer = fetch;
    let moved = false;
    vi.stubGlobal('fetch', async (url: string, options: RequestInit) => {
      if (options.method === 'POST' && moved) return new Response(null, { status });
      const given = await answer(url, options);
      if (options.method === 'DELETE' && !moved) moved = true, people['ana@example.com'].segments = [parents];
      return given;
    });
    await expect(resend('key').pause('ana@example.com', '2027-03-06', '2027-02-06')).rejects.toThrow(`keep changing: Resend answered ${status}`);
    expect(people['ana@example.com'].segments).toEqual([parents]);
  });
  it('reports a pause if Resend answers 500 to putting the parent back on the list that we took them off', async () => {
    const { people } = fakeResend({ 'ana@example.com': { ...pausedAna(), segments: [parents] } });
    await resend('key').setUp();
    skipWaits();
    const answer = fetch;
    let moved = false;
    let refused = false;
    vi.stubGlobal('fetch', async (url: string, options: RequestInit) => {
      if (refused && options.method === 'GET' && /ana.*\/segments/.test(url)) return Response.json({ data: [{ id: paused }], has_more: false });
      const given = await answer(url, options);
      // At this moment the parent starts the emails again, and pauses them once more after the 500, which did add them.
      if (options.method === 'DELETE') moved = true, people['ana@example.com'].properties!.paused_until = null;
      if (options.method !== 'POST' || !moved) return given;
      refused = true;
      people['ana@example.com'].properties!.paused_until = '2027-03-06';
      return new Response(null, { status: 500 });
    });
    await expect(resend('key').pause('ana@example.com', '2027-03-06', '2027-02-06')).rejects.toThrow('500');
  });
  it.each([403, 429])('reports a parent who ends up on neither list if Resend answers %i to adding them once more', async (status) => {
    const { people } = fakeResend({ 'ana@example.com': pausedAna('2027-03-06') });
    await resend('key').setUp();
    skipWaits();
    const answer = fetch;
    let moved = false;
    let refused = 0;
    vi.stubGlobal('fetch', async (url: string, options: RequestInit) => {
      if (options.method === 'POST' && moved) return refused++, new Response(null, { status });
      const given = await answer(url, options);
      // At this moment a pause takes them off the other list.
      if (options.method === 'DELETE') moved = true, people['ana@example.com'].segments = [];
      return options.method === 'POST' ? new Response(null, { status: 500 }) : given;
    });
    await expect(resend('key').resume('ana@example.com')).rejects.toThrow(`keep changing: Resend answered ${status}`);
    // Only `ask` repeats it, when Resend is busy.
    expect(refused).toBe(status === 429 ? 5 : 1);
  });
  it('finishes the sign-up of a parent who had stopped if Resend shows the old lists for a moment and answers 422 to adding them twice', async () => {
    const { people } = fakeResend({ 'ana@example.com': { unsubscribed: true, topics: [], segments: [] } });
    await resend('key').setUp();
    skipWaits();
    const answer = fetch;
    let looks = 0;
    vi.stubGlobal('fetch', async (url: string, options: RequestInit) => {
      if (/ana.*\/segments/.test(url)) {
        if (options.method === 'GET' && ++looks <= 5) return Response.json({ data: [], has_more: false });
        if (options.method === 'POST' && people['ana@example.com'].segments.includes(parents)) return new Response(null, { status: 422 });
      }
      return answer(url, options);
    });
    await resend('key').subscribe('ana@example.com', ['grade-1']);
    expect(people['ana@example.com']).toMatchObject({ unsubscribed: false, segments: [parents] });
  });
  it.each([['still among the paused', false], ['on neither list', true]])('reports a parent who is %s if Resend does not find the list any more, after it found it once: %s', async (_, once) => {
    const { people } = fakeResend({ 'ana@example.com': pausedAna('2027-02-06') });
    await resend('key').setUp();
    skipWaits();
    const answer = fetch;
    let moved = !once;
    vi.stubGlobal('fetch', async (url: string, options: RequestInit) => {
      if (options.method === 'POST' && moved) return new Response(null, { status: 404 });
      const given = await answer(url, options);
      if (options.method === 'DELETE') moved = true, people['ana@example.com'].segments = [];
      return given;
    });
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    const count = await resend('key').endPauses('2027-02-06');
    const logged = [...log.mock.calls];
    log.mockRestore();
    expect(count).toMatchObject({ failed: 1 });
    expect(logged).toEqual([['A parent can\'t be put on a list: Resend answered 404 to POST contacts']]);
    expect(people['ana@example.com'].segments).toEqual(once ? [] : [paused]);
  });
  it('adds a parent again whom somebody else took off the list, if Resend refused that only before it showed them there', async () => {
    const { people } = fakeResend({ 'ana@example.com': pausedAna('2027-03-06') });
    await resend('key').setUp();
    skipWaits();
    const answer = fetch;
    const shown: Record<number, string[]> = { 2: [paused], 3: [paused], 4: [parents, paused] };
    let [looks, adds, removals] = [0, 0, 0];
    vi.stubGlobal('fetch', async (url: string, options: RequestInit) => {
      if (options.method === 'GET' && /ana.*\/segments/.test(url) && shown[++looks]) return Response.json({ data: shown[looks].map((id) => ({ id })), has_more: false });
      if (options.method === 'POST' && ++adds === 2) return new Response(null, { status: 403 });
      const given = await answer(url, options);
      if (options.method === 'DELETE' && ++removals === 2) people['ana@example.com'].segments = [];
      return given;
    });
    await resend('key').resume('ana@example.com');
    expect(adds).toBe(3);
    expect(people['ana@example.com'].segments).toEqual([parents]);
  });
  // Seven looks last through the fifth turn.
  it.each([[409, 2], [500, 2], [409, 7]])('starts the emails again if Resend adds the parent but answers %i, and then shows the old lists %i times', async (status, times) => {
    const { people } = fakeResend({ 'ana@example.com': pausedAna('2027-03-06') });
    await resend('key').setUp();
    skipWaits();
    const answer = fetch;
    let moved = false;
    let looks = 0;
    vi.stubGlobal('fetch', async (url: string, options: RequestInit) => {
      if (moved && options.method === 'GET' && /ana.*\/segments/.test(url) && ++looks <= times) return Response.json({ data: [{ id: paused }], has_more: false });
      const given = await answer(url, options);
      if (options.method === 'DELETE') moved = true;
      return options.method === 'POST' ? new Response(null, { status: moved ? 409 : status }) : given;
    });
    await resend('key').resume('ana@example.com');
    expect(looks).toBeGreaterThan(times);
    expect(people['ana@example.com'].segments).toEqual([parents]);
  });
  it('waits a moment before it reports that Resend refused to add a parent to a list', async () => {
    const { people } = fakeResend({ 'ana@example.com': pausedAna() });
    await resend('key').setUp();
    const waits = skipWaits();
    const answer = fetch;
    vi.stubGlobal('fetch', async (url: string, options: RequestInit) => {
      if (options.method === 'GET' && /ana.*\/segments/.test(url) && !waits.includes(1000)) return Response.json({ data: [{ id: paused }], has_more: false });
      const given = await answer(url, options);
      return options.method === 'POST' ? new Response(null, { status: 409 }) : given;
    });
    await resend('key').resume('ana@example.com');
    expect(people['ana@example.com'].segments).toEqual([parents]);
  });
  it('does not count a parent who starts the emails again during the daily run', async () => {
    const { people } = fakeResend({ 'ana@example.com': pausedAna('2027-03-06') });
    await resend('key').setUp();
    const answer = fetch;
    let asked = 0;
    vi.stubGlobal('fetch', async (url: string, options: RequestInit) => {
      if (url.includes('ana') && ++asked === 2) await resend('key').resume('ana@example.com');
      return answer(url, options);
    });
    expect(await resend('key').endPauses('2027-02-06')).toEqual({ resumed: 0, failed: 0 });
    expect(people['ana@example.com'].segments).toEqual([parents]);
  });
  it('counts a parent whose move was done when the first try broke off', async () => {
    const { people } = fakeResend({ 'ana@example.com': pausedAna('2027-02-06') });
    await resend('key').setUp();
    const waits = skipWaits();
    const answer = fetch;
    let moved = false;
    vi.stubGlobal('fetch', async (url: string, options: RequestInit) => {
      if (moved && url.includes('ana') && !waits.includes(5000)) return new Response(null, { status: 500 });
      if (options.method === 'DELETE') moved = true;
      return answer(url, options);
    });
    expect(await resend('key').endPauses('2027-02-06')).toEqual({ resumed: 1, failed: 0 });
    expect(people['ana@example.com'].segments).toEqual([parents]);
  });
  it.each([['goes on', true], ['reports it', false]])('%s when Resend refuses to add a parent to a list, and they are on it: %s', async (_, added) => {
    const { people } = fakeResend({ 'ana@example.com': pausedAna('2027-03-06') });
    await resend('key').setUp();
    const answer = fetch;
    vi.stubGlobal('fetch', async (url: string, options: RequestInit) => {
      if (options.method !== 'POST') return answer(url, options);
      if (added) await answer(url, options);
      return new Response(null, { status: 409 });
    });
    const resumed = resend('key').resume('ana@example.com');
    if (added) await resumed;
    else await expect(resumed).rejects.toThrow('409');
    expect(people['ana@example.com'].segments).toEqual([added ? parents : paused]);
  });
  // It asks for the date, takes it away, asks for the date and the lists, takes the parent off one, and asks for both again.
  it.each([1, 2, 3, 4, 5, 6, 7])('starts the emails again when the daily run comes before request %i for that', async (turn) => {
    const { people } = fakeResend({ 'ana@example.com': { ...pausedAna('2027-03-06'), segments: [parents, paused] } });
    await resend('key').setUp();
    const answer = fetch;
    let asked = 0;
    vi.stubGlobal('fetch', async (url: string, options: RequestInit) => {
      if (url.includes('ana') && ++asked === turn) await resend('key').endPauses('2027-02-06');
      return answer(url, options);
    });
    await resend('key').resume('ana@example.com');
    expect(asked).toBeGreaterThanOrEqual(turn);
    expect(people['ana@example.com']).toMatchObject({ segments: [parents], properties: { paused_until: null } });
  });
  it.each([
    ['ends the pauses', [parents, paused], () => resend('key').endPauses('2027-02-06'), { resumed: 1, failed: 0 }],
    ['checks the parents', [parents], () => resend('key').checkParents('2027-02-06'), 0],
  ])('finds a parent who is on neither list again when the daily run breaks off there while it %s', async (_, segments, run, result) => {
    const { people } = fakeResend({ 'ana@example.com': { ...pausedAna('2027-03-06'), segments } });
    await resend('key').setUp();
    const waits = skipWaits();
    const answer = fetch;
    let moved = false;
    vi.stubGlobal('fetch', async (url: string, options: RequestInit) => {
      if (moved && url.includes('ana') && !waits.includes(5000)) return new Response(null, { status: 500 });
      const given = await answer(url, options);
      // They started the emails again at the same moment.
      if (options.method === 'DELETE' && !moved) moved = true, Object.assign(people['ana@example.com'], { segments: [], properties: { pause_link: link, paused_until: null } });
      return given;
    });
    expect(await run()).toEqual(result);
    expect(people['ana@example.com'].segments).toEqual([parents]);
  });
  it.each([['paused', paused], ['on the list with an old date', parents]])('ends the pause of a parent who signs up again while %s', async (_, segment) => {
    const { people } = fakeResend({ 'ana@example.com': { ...pausedAna('2027-02-06'), segments: [segment] } });
    await resend('key').setUp();
    await resend('key').subscribe('ana@example.com', ['grade-2']);
    expect(people['ana@example.com']).toMatchObject({ topics: ['topics-Grade 1', 'topics-Grade 2'], segments: [parents], properties: { paused_until: null } });
  });
  it('starts the emails again without a date, even if Resend does not know that property', async () => {
    const { people } = fakeResend({ 'ana@example.com': pausedAna() });
    await resend('key').setUp();
    const answer = fetch;
    vi.stubGlobal('fetch', async (url: string, options: RequestInit) => (String(options.body).includes('paused_until') ? new Response(null, { status: 422 }) : answer(url, options)));
    await resend('key').resume('ana@example.com');
    expect(people['ana@example.com'].segments).toEqual([parents]);
  });
  it('forgets a paused parent who stops or has no grade left, and keeps the others', async () => {
    const { people } = fakeResend({
      'ana@example.com': { ...pausedAna('2027-02-06'), unsubscribed: true, topics: [] }, 'ben@example.com': { ...pausedAna('2027-02-06'), topics: [] },
      'eva@example.com': pausedAna('2027-02-06'), 'zoe@example.com': { ...pausedAna(), topics: [], segments: [parents, paused] },
    });
    await resend('key').setUp();
    expect(await resend('key').forgetUnsubscribed()).toEqual({ deleted: 3, unclear: 0 });
    expect(Object.keys(people)).toEqual(['eva@example.com']);
  });
  it('still sends and forgets before the owner has run the setup for pauses', async () => {
    const { people, named } = fakeResend({ 'ana@example.com': { unsubscribed: false, topics: ['topics-Grade 1'], segments: [parents] } });
    await resend('key').setUp();
    named.segments = named.segments.filter(({ name }) => name === 'Parents');
    expect(await resend('key').endPauses('2027-02-06')).toEqual({ resumed: 0, failed: 0 });
    expect(await resend('key').forgetUnsubscribed()).toEqual({ deleted: 0, unclear: 0 });
    await expect(resend('key').pause('ana@example.com', '2027-02-06')).rejects.toThrow('npm run newsletter -- setup');
    expect(people['ana@example.com'].segments).toEqual([parents]);
  });
  it('waits and asks again when Resend is busy, but not for long', async () => {
    const answers = [new Response(null, { status: 429, headers: { 'retry-after': '0.01' } }), Response.json({ id: 'x' }), new Response(null, { status: 429, headers: { 'retry-after': '3600' } })];
    vi.stubGlobal('fetch', async () => answers.shift());
    expect(await resend('key').ask('GET', 'contacts/x')).toEqual({ id: 'x' });
    await expect(resend('key').ask('GET', 'contacts/x')).rejects.toThrow('429');
  });
  it('never puts an address in an error', async () => {
    fakeResend();
    await expect(resend('key').ask('GET', 'contacts/ana%40example.com')).rejects.toThrow(/^Resend answered 404 to GET contacts$/);
  });
});

it('takes a day from tomorrow to half a year ahead, by the date in the Philippines', () => {
  // 1 January, 5 PM in London and already 2 January in Manila.
  const now = Date.UTC(2027, 0, 1, 17);
  expect(dateIn(0, now)).toBe('2027-01-02');
  expect(['2027-01-02', '2027-01-03', dateIn(longestPause, now), dateIn(longestPause + 1, now)].map((date) => isPauseEnd(date, now))).toEqual([false, true, true, false]);
  for (const date of ['2027-02-30', '2027-2-3', '', null, 20270203]) expect(isPauseEnd(date, now)).toBe(false);
});

it('keeps one name for each grade and week', () => expect(broadcastName('kinder', '2027-01-09')).toBe('kinder 2027-01-09'));

it('fails over a late lesson only if a parent has chosen its grade, and still sends the others', { timeout: 30_000 }, () => {
  const folder = mkdtempSync(join(tmpdir(), 'newsletter-'));
  try {
    // The week began without lessons. Since then it got one that is on the live site, and one that isn't.
    writeFileSync(join(folder, 'git'), `#!/bin/sh
case "$*" in
rev-list*) echo "$4";;
ls-tree*2027-01-02T*) ;;
*) printf 'src/content/lessons/grade-1/mathematics/which-has-more.md\\nsrc/content/lessons/grade-4/english/late.md\\n';;
esac
`, { mode: 0o755 });
    const daily = (chosen: string[] | undefined, isLive = true) => {
      writeFileSync(join(folder, 'resend.mjs'), `Date.now = () => ${saturday + hour};
        const list = (data) => Response.json({ data, has_more: false });
        const ana = ${chosen ? "{ id: 'ana', unsubscribed: false, properties: { pause_link: { value: 'ana.x' } } }" : 'undefined'};
        globalThis.fetch = async (url, { method } = {}) => {
          const { pathname, searchParams } = new URL(url);
          if (pathname === '/search.json') return ${isLive} ? Response.json([{ path: 'lessons/which-has-more/', title: 'Which has more?', language: 'en', about: '', subject: 'Mathematics', grade: 1 }]) : new Response(null, { status: 500 });
          if (method === 'POST' && pathname === '/broadcasts') return Response.json({ id: 'x' });
          if (method !== 'GET') throw new Error('Nothing else may change.');
          if (pathname === '/segments') return list([{ id: 'parents', name: 'Parents' }, { id: 'paused', name: 'Paused parents' }]);
          if (pathname === '/topics') return list(${JSON.stringify(grades.map(({ name }) => ({ id: name, name })))});
          if (pathname === '/broadcasts') return list([]);
          if (pathname === '/contacts') return list(ana && searchParams.get('segment_id') !== 'paused' ? [ana] : []);
          if (pathname === '/contacts/ana') return Response.json(ana);
          if (pathname === '/contacts/ana/segments') return list([{ id: 'parents' }]);
          return list(${JSON.stringify((chosen ?? []).map((id) => ({ id, subscription: 'opt_in' })))});
        };`);
      return spawnSync(process.execPath, ['--import', join(folder, 'resend.mjs'), 'scripts/newsletter.mjs', 'daily'], { encoding: 'utf8', env: { ...process.env, PATH: `${folder}:${process.env.PATH}`, RESEND_API_KEY: 'key' } });
    };
    const first = daily(['Grade 1']);
    expect(first).toMatchObject({ status: 0, stdout: expect.stringContaining('Grade 1: sent, with 1 new lessons.') });
    expect(first.stdout).toContain('Grade 4: not sent, because no parent has chosen it.');
    expect(daily(['Grade 4', 'Grade 1'])).toMatchObject({ status: 1, stdout: expect.stringContaining('Grade 1: sent'), stderr: expect.stringContaining("grade-4: a new lesson isn't on the live site yet. Not sent") });
    expect(daily(undefined, false)).toMatchObject({ status: 0, stdout: expect.stringContaining('Nobody has subscribed yet.') });
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
});

it('finds lessons where the script looks for them', () => {
  expect(readFileSync('scripts/newsletter.mjs', 'utf8')).toContain("'src/content/lessons', 'src/content/kindergarten'");
  expect(readdirSync('src/content/kindergarten').every((file) => file.endsWith('.yaml'))).toBe(true);
});

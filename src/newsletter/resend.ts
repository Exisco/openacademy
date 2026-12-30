/**
 * What we ask of Resend (resend.com), which keeps the parents' list. Each grade is a "topic" there, so its own page can show
 * a parent the grades with a tick for each. Everyone is in one "segment", because a broadcast goes to a segment.
 * The Worker and scripts/newsletter.mjs both use this.
 */
import { levels } from '../curriculum/levels.ts';

export const grades = levels.filter((level) => level.open).map(({ id, name }) => ({ id, name }));
export const segmentName = 'Parents';
/** Its opens and clicks are counted, which Resend sets for a whole domain. So it isn't the domain that sends login and confirm links. */
export const broadcastSender = 'Mulat <lessons@news.mulat.ph>';

interface Contact { id: string; email: string; unsubscribed: boolean }
interface Choice { id: string; subscription: 'opt_in' | 'opt_out' }
interface Named { id: string; name: string }
interface Page<T> { data: T[]; has_more: boolean }

/** Its explanation can repeat an address, so an error keeps only the number. */
export class Refused extends Error {
  status: number;
  constructor(what: string, status: number) {
    super(`Resend answered ${status} to ${what}`);
    this.status = status;
  }
}

const wait = (seconds: number) => new Promise((done) => setTimeout(done, seconds * 1000));

export function resend(key: string) {
  async function ask<T>(method: string, path: string, body?: unknown): Promise<T> {
    for (let turn = 1; ; turn++) {
      const answer = await fetch(`https://api.resend.com/${path}`, {
        method,
        // Resend refuses a request that doesn't name its program.
        headers: { Authorization: `Bearer ${key}`, 'User-Agent': 'openacademy', ...(body !== undefined && { 'Content-Type': 'application/json' }) },
        ...(body !== undefined && { body: JSON.stringify(body) }),
      });
      // Resend takes only a few requests a second. A longer pause means that something else is used up.
      const pause = Number(answer.headers.get('retry-after')) || 1;
      if (answer.status === 429 && turn < 5 && pause <= 5) {
        await wait(pause);
        continue;
      }
      if (!answer.ok) throw new Refused(`${method} ${path.split(/[/?]/)[0]}`, answer.status);
      return answer.json() as Promise<T>;
    }
  }
  async function all<T extends { id: string }>(path: string): Promise<T[]> {
    const found: T[] = [];
    for (;;) {
      const { data, has_more } = await ask<Page<T>>('GET', `${path}${path.includes('?') ? '&' : '?'}limit=100${found.length ? `&after=${found.at(-1)!.id}` : ''}`);
      found.push(...data);
      if (!has_more || !data.length) return found;
    }
  }
  const idOf = (list: Named[], name: string) => {
    const found = list.find((each) => each.name === name);
    if (!found) throw new Error(`Resend has no "${name}". Run: npm run newsletter -- setup`);
    return found.id;
  };

  return {
    all,
    ask,
    /** The segment's id, and the topics. Only `topicOf` a grade without one is an error, so a new grade doesn't stop the others. */
    async places() {
      const [segments, topics] = [await all<Named>('segments'), await all<Named>('topics')];
      return { segment: idOf(segments, segmentName), topics, topicOf: (name: string) => idOf(topics, name) };
    },
    parents: (segment: string) => all<Contact>(`contacts?segment_id=${segment}`),
    /** Makes what is missing, and leaves the rest alone. */
    async setUp() {
      const made: string[] = [];
      if (!(await all<Named>('segments')).some(({ name }) => name === segmentName)) made.push(segmentName), await ask('POST', 'segments', { name: segmentName });
      const topics = await all<Named>('topics');
      for (const { name } of grades) {
        if (topics.some((topic) => topic.name === name)) continue;
        // "opt_out" means that a parent gets a grade only after choosing it. Resend can't change this later.
        await ask('POST', 'topics', { name, description: `New ${name} lessons, once a week`, default_subscription: 'opt_out', visibility: 'public' });
        made.push(name);
      }
      return made;
    },
    /** Adds these grades to those that the address already gets. Someone who had stopped all emails gets only these. */
    async subscribe(email: string, gradeIds: string[]) {
      const { segment, topics, topicOf } = await this.places();
      const chosen = grades.filter(({ id }) => gradeIds.includes(id)).map(({ name }) => ({ id: topicOf(name), subscription: 'opt_in' }));
      const contact = `contacts/${encodeURIComponent(email)}`;
      let known: Contact;
      try {
        known = await ask<Contact>('GET', contact);
      } catch (error) {
        if (!(error instanceof Refused && error.status === 404)) throw error;
        await ask('POST', 'contacts', { email, unsubscribed: false, segments: [{ id: segment }], topics: chosen });
        return;
      }
      const others = topics.filter(({ id }) => !chosen.some((topic) => topic.id === id));
      const old = known.unsubscribed ? others.map(({ id }) => ({ id, subscription: 'opt_out' })) : [];
      await ask('PATCH', `${contact}/topics`, [...chosen, ...old]);
      // Missing if the owner added the address by hand, or made the segment again.
      if (!(await all<Named>(`${contact}/segments`)).some(({ id }) => id === segment)) await ask('POST', `${contact}/segments/${segment}`);
      await ask('PATCH', contact, { unsubscribed: false });
    },
    /** Forgets every parent who stopped all emails, at once or by taking the tick off everything. Returns how many. */
    async forgetUnsubscribed() {
      const { segment } = await this.places();
      let gone = 0;
      /** Someone on another list of this account only leaves ours. */
      const forget = async (id: string) => {
        const lists = (await all<{ id: string }>(`contacts/${id}/segments`)).map((list) => list.id);
        const elsewhere = lists.some((list) => list !== segment);
        if (elsewhere && !lists.includes(segment)) return;
        await ask('DELETE', elsewhere ? `contacts/${id}/segments/${segment}` : `contacts/${id}`);
        gone++;
      };
      // Everyone, because a parent isn't in "Parents" if the owner has made it again since.
      for (const { id, unsubscribed } of await all<Contact>('contacts')) {
        if (!unsubscribed) continue;
        // Leaves room for the parents who sign up meanwhile: see `ask`.
        await wait(0.25);
        // The list can be minutes old by now, and the parent may have signed up again since.
        if ((await ask<Contact>('GET', `contacts/${id}`)).unsubscribed) await forget(id);
      }
      // Comes last, because it asks about each parent. Any topic counts, because the owner can have given a grade's topic another name.
      for (const { id, unsubscribed } of await this.parents(segment)) {
        if (unsubscribed) continue;
        await wait(0.25);
        if (!(await all<Choice>(`contacts/${id}/topics`)).some(({ subscription }) => subscription === 'opt_in')) await forget(id);
      }
      return gone;
    },
  };
}

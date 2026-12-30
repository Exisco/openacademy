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

export function resend(key: string) {
  async function ask<T>(method: string, path: string, body?: unknown): Promise<T> {
    const answer = await fetch(`https://api.resend.com/${path}`, {
      method,
      // Resend refuses a request that doesn't name its program.
      headers: { Authorization: `Bearer ${key}`, 'User-Agent': 'openacademy', ...(body !== undefined && { 'Content-Type': 'application/json' }) },
      ...(body !== undefined && { body: JSON.stringify(body) }),
    });
    if (!answer.ok) throw new Refused(`${method} ${path.split(/[/?]/)[0]}`, answer.status);
    return answer.json() as Promise<T>;
  }
  async function all<T extends { id: string }>(path: string): Promise<T[]> {
    const found: T[] = [];
    for (;;) {
      const { data, has_more } = await ask<Page<T>>('GET', `${path}?limit=100${found.length ? `&after=${found.at(-1)!.id}` : ''}`);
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
    /** The segment's id, and each grade's topic by the grade's id. */
    async places() {
      const [segments, topics] = [await all<Named>('segments'), await all<Named>('topics')];
      return { segment: idOf(segments, segmentName), topics: Object.fromEntries(grades.map(({ id, name }) => [id, idOf(topics, name)])) };
    },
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
    /** Adds these grades to those that the address already gets. */
    async subscribe(email: string, gradeIds: string[]) {
      const { segment, topics } = await this.places();
      const chosen = gradeIds.map((id) => ({ id: topics[id], subscription: 'opt_in' }));
      const contact = `contacts/${encodeURIComponent(email)}`;
      try {
        await ask('GET', contact);
      } catch (error) {
        if (!(error instanceof Refused && error.status === 404)) throw error;
        await ask('POST', 'contacts', { email, unsubscribed: false, segments: [{ id: segment }], topics: chosen });
        return;
      }
      await ask('PATCH', `${contact}/topics`, chosen);
      await ask('PATCH', contact, { unsubscribed: false });
    },
    /** Deletes everyone who stopped all emails. Returns how many. */
    async forgetUnsubscribed() {
      const gone = (await all<Contact>('contacts')).filter((contact) => contact.unsubscribed);
      for (const { id } of gone) await ask('DELETE', `contacts/${id}`);
      return gone.length;
    },
  };
}

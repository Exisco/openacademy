/**
 * What we ask of Resend (resend.com), which keeps the parents' list. Each grade is a "topic" there, so its own page can show
 * a parent the grades with a tick for each. Everyone is in one "segment", because a broadcast goes to a segment.
 * The Worker and scripts/newsletter.mjs both use this.
 */
import { levels } from '../curriculum/levels.ts';

export const grades = levels.filter((level) => level.open).map(({ id, name }) => ({ id, name }));
export const segmentName = 'Parents';
/** The description that `setUp` gives each grade's topic. */
const topicText = /^New .+ lessons, once a week$/;
/** Its opens and clicks are counted, which Resend sets for a whole domain. So it isn't the domain that sends login and confirm links. */
export const broadcastSender = 'Mulat <lessons@news.mulat.ph>';

interface Contact { id: string; email: string; unsubscribed: boolean }
interface Choice { id: string; subscription: 'opt_in' | 'opt_out' }
interface Named { id: string; name: string }
interface Topic extends Named { description?: string | null }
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
  const listsOf = async (id: string) => (await all<{ id: string }>(`contacts/${id}/segments`)).map((list) => list.id);

  return {
    all,
    ask,
    /** The segment's id, and the topics. Only `topicOf` a grade without one is an error, so a new grade doesn't stop the others. */
    async places() {
      const [segments, topics] = [await all<Named>('segments'), await all<Topic>('topics')];
      return { segment: idOf(segments, segmentName), topics, topicOf: (name: string) => idOf(topics, name) };
    },
    /** https://resend.com/docs/api-reference/contacts/list-contacts */
    parents: (segment: string) => all<Contact>(`contacts?segment_id=${segment}`),
    /** Looks at the contacts themselves, in case Resend lists everyone. Mostly the first one is enough. */
    async hasParents(segment: string) {
      for (const { id } of await this.parents(segment)) {
        if ((await listsOf(id)).includes(segment)) return true;
        await wait(0.25);
      }
      return false;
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
    /**
     * Forgets every parent who stopped all emails, at once or by taking the tick off each grade. One without a grade
     * stays while they still get another topic, and only leaves our list if they are on another one. Returns how many it deleted,
     * how many only left our list, and how many unsubscribed but don't show whether they were a parent.
     */
    async forgetUnsubscribed() {
      const { segment, topics } = await this.places();
      // The owner can have given a grade's topic another name, but it keeps the description that `setUp` wrote.
      const ours = new Set(topics.filter(({ name, description }) => grades.some((grade) => grade.name === name) || topicText.test(description ?? '')).map(({ id }) => id));
      const topicsOf = async (id: string) => (await all<Choice>(`contacts/${id}/topics`)).filter(({ subscription }) => subscription === 'opt_in').map((topic) => topic.id);
      const count = { deleted: 0, offOurList: 0, unclear: 0 };
      // Everyone, because a parent isn't in "Parents" if the owner has made it again since. Then a grade shows that they are a parent.
      for (const { id, unsubscribed } of await all<Contact>('contacts')) {
        if (!unsubscribed) continue;
        // Leaves room for the parents who sign up meanwhile: see `ask`.
        await wait(0.25);
        const lists = await listsOf(id);
        if (!lists.includes(segment) && !(await topicsOf(id)).some((topic) => ours.has(topic))) {
          // Perhaps a parent from a "Parents" that was deleted, or a contact of the owner's. Only the owner can tell.
          if (!lists.length) count.unclear++;
          continue;
        }
        // Asked last, because the parent may have signed up again since.
        if (!(await ask<Contact>('GET', `contacts/${id}`)).unsubscribed) continue;
        await ask('DELETE', `contacts/${id}`);
        count.deleted++;
      }
      // Comes last, because it asks about each parent.
      for (const { id, unsubscribed } of await this.parents(segment)) {
        if (unsubscribed) continue;
        await wait(0.25);
        // Any topic counts, because it can be a grade's that we don't know any more. Our segment also shows that they are a parent, once they unsubscribe.
        if ((await topicsOf(id)).length) continue;
        const lists = await listsOf(id);
        // Nobody else is touched, whatever the list above held.
        if (!lists.includes(segment)) continue;
        // Asked again, because the parent may have chosen a grade since.
        if ((await topicsOf(id)).length) continue;
        // Someone who is also on another list only leaves ours.
        const elsewhere = lists.length > 1;
        await ask('DELETE', elsewhere ? `contacts/${id}/segments/${segment}` : `contacts/${id}`);
        // `subscribe` may have chosen a grade and still seen our segment just before it went. If Resend can't tell, they go back too, and the next run looks again.
        if (elsewhere && await topicsOf(id).then((chosen) => chosen.length > 0, () => true)) {
          // Tried a few times, because no later run would find them.
          for (let turn = 1; ; turn++) {
            try {
              await ask('POST', `contacts/${id}/segments/${segment}`);
              break;
            } catch (error) {
              if (turn === 5) throw error;
              await wait(turn);
            }
          }
          continue;
        }
        count[elsewhere ? 'offOurList' : 'deleted']++;
      }
      return count;
    },
  };
}

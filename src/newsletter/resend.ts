/**
 * What we ask of Resend (resend.com), which keeps the parents' list. Each grade is a "topic" there, so its own page can show
 * a parent the grades with a tick for each. Everyone is in one "segment", because a broadcast goes to a segment.
 * The Worker and scripts/newsletter.mjs both use this.
 */
import { levels } from '../curriculum/levels.ts';

export const grades = levels.filter((level) => level.open).map(({ id, name }) => ({ id, name }));
export const segmentName = 'Parents';
/** Where a parent waits while their emails are paused. No broadcast goes there. */
export const pausedName = 'Paused parents';
/** What we add to a contact: the end of the link in their emails that pauses them, and the date when a pause ends. */
const properties = [{ key: 'pause_link', type: 'string', fallback_value: 'none' }, { key: 'paused_until', type: 'string' }];
/** The description that `setUp` gives each grade's topic. */
const topicText = /^New .+ lessons, once a week$/;
/** Its opens and clicks are counted, which Resend sets for a whole domain. So it isn't the domain that sends login and confirm links. */
export const broadcastSender = 'Mulat <lessons@news.mulat.ph>';

/** Resend names the properties only when asked for one contact. */
interface Contact { id: string; email: string; unsubscribed: boolean; properties?: Record<string, { value: string | number }> }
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
  /** Lets a parent pause from their emails. The code is random, so nobody can make one for somebody else. */
  const giveLink = (id: string) => ask('PATCH', `contacts/${id}`, { properties: { pause_link: `${id}.${crypto.randomUUID().replaceAll('-', '')}` } });
  const hasLink = ({ id, properties }: Contact) => String(properties?.pause_link?.value).startsWith(`${id}.`);
  const listsOf = async (id: string) => (await all<{ id: string }>(`contacts/${id}/segments`)).map((list) => list.id);
  const pauseEndOf = async (id: string) => (await ask<Contact>('GET', `contacts/${id}`)).properties?.paused_until?.value;
  /** Moves a parent to those who are paused. The emails stop last, so whatever fails, nobody is left on neither list. */
  const stopEmails = async (id: string, segment: string, paused: string) => {
    const lists = await listsOf(id);
    if (!lists.includes(paused)) await ask('POST', `contacts/${id}/segments/${paused}`);
    if (lists.includes(segment)) await ask('DELETE', `contacts/${id}/segments/${segment}`);
  };
  /** The other way round. */
  const startEmails = async (id: string, segment: string, paused?: string) => {
    const lists = await listsOf(id);
    if (!lists.includes(segment)) await ask('POST', `contacts/${id}/segments/${segment}`);
    if (paused && lists.includes(paused)) await ask('DELETE', `contacts/${id}/segments/${paused}`);
  };

  return {
    all,
    ask,
    /** The segments' ids, and the topics. `paused` is missing until `setUp` has run again since pausing came. Only `topicOf` a grade without one is an error, so a new grade doesn't stop the others. */
    async places() {
      const [segments, topics] = [await all<Named>('segments'), await all<Topic>('topics')];
      return { segment: idOf(segments, segmentName), paused: segments.find(({ name }) => name === pausedName)?.id, topics, topicOf: (name: string) => idOf(topics, name) };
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
    /** Makes what is missing, and leaves the rest alone. What a pause needs comes last, so that a grade gets its topic even if there is no room for another segment. */
    async setUp() {
      const made: string[] = [];
      const segments = await all<Named>('segments');
      const makeSegment = async (name: string) => {
        if (!segments.some((segment) => segment.name === name)) made.push(name), await ask('POST', 'segments', { name });
      };
      await makeSegment(segmentName);
      const topics = await all<Named>('topics');
      for (const { name } of grades) {
        if (topics.some((topic) => topic.name === name)) continue;
        // "opt_out" means that a parent gets a grade only after choosing it. Resend can't change this later.
        await ask('POST', 'topics', { name, description: `New ${name} lessons, once a week`, default_subscription: 'opt_out', visibility: 'public' });
        made.push(name);
      }
      const known = await all<{ id: string; key: string }>('contact-properties');
      for (const property of properties) if (!known.some(({ key }) => key === property.key)) made.push(property.key), await ask('POST', 'contact-properties', property);
      await makeSegment(pausedName);
      return made;
    },
    /** Adds these grades to those that the address already gets. Someone who had stopped all emails gets only these. It ends a pause. */
    async subscribe(email: string, gradeIds: string[]) {
      const { segment, paused, topics, topicOf } = await this.places();
      const chosen = grades.filter(({ id }) => gradeIds.includes(id)).map(({ name }) => ({ id: topicOf(name), subscription: 'opt_in' }));
      const contact = `contacts/${encodeURIComponent(email)}`;
      let known: Contact;
      try {
        known = await ask<Contact>('GET', contact);
      } catch (error) {
        if (!(error instanceof Refused && error.status === 404)) throw error;
        const { id } = await ask<Contact>('POST', 'contacts', { email, unsubscribed: false, segments: [{ id: segment }], topics: chosen });
        await this.tryToGiveLink(id);
        return;
      }
      const others = topics.filter(({ id }) => !chosen.some((topic) => topic.id === id));
      const old = known.unsubscribed ? others.map(({ id }) => ({ id, subscription: 'opt_out' })) : [];
      await ask('PATCH', `${contact}/topics`, [...chosen, ...old]);
      // Missing if the owner added the address by hand, or made the segment again.
      await this.resume(known.id, segment, paused);
      await ask('PATCH', contact, { unsubscribed: false });
      if (!hasLink(known)) await this.tryToGiveLink(known.id);
    },
    /** Without the link a parent still gets the emails, so trouble with it doesn't stop a sign-up. `giveLinks` tries again. */
    async tryToGiveLink(id: string) {
      try {
        await giveLink(id);
      } catch (error) {
        console.error('The link that pauses the emails:', error instanceof Error ? error.message : '');
      }
    },
    /** Gives the link to every parent who has none, such as one whom the owner added by hand. Returns how many it couldn't give it to. */
    async giveLinks() {
      const { segment } = await this.places();
      let failed = 0;
      for (const { id, unsubscribed } of await this.parents(segment)) {
        if (unsubscribed) continue;
        await wait(0.25);
        try {
          if (hasLink(await ask<Contact>('GET', `contacts/${id}`))) continue;
          // Looks at the contact itself, in case Resend lists everyone.
          if ((await listsOf(id)).includes(segment)) await giveLink(id);
        } catch (error) {
          // Deleted meanwhile.
          if (!(error instanceof Refused && error.status === 404)) failed++;
        }
      }
      return failed;
    },
    /** Whose link this is and if they stopped all emails, or null if it isn't one that we gave. */
    async ownerOf(link: string) {
      const [id] = link.split('.');
      try {
        const { properties, unsubscribed } = await ask<Contact>('GET', `contacts/${encodeURIComponent(id)}`);
        return properties?.pause_link?.value === link ? { id, unsubscribed } : null;
      } catch (error) {
        if (error instanceof Refused && error.status === 404) return null;
        throw error;
      }
    },
    /** No more emails until that date. They keep their grades. */
    async pause(id: string, until: string) {
      const { segment, paused } = await this.places();
      if (!paused) throw new Error(`Resend has no "${pausedName}". Run: npm run newsletter -- setup`);
      const move = async () => {
        // The date comes first, so whatever fails, nobody is left paused without an end.
        await ask('PATCH', `contacts/${id}`, { properties: { paused_until: until } });
        await stopEmails(id, segment, paused);
      };
      await move();
      // The daily run may have ended their old pause at the same moment, and taken the new date away with the old one.
      const lists = await listsOf(id);
      if (!lists.includes(paused) || lists.includes(segment) || !(await pauseEndOf(id))) await move();
    },
    /** Puts someone among those who get the emails, whether they were paused or not. */
    async resume(id: string, segment: string, paused?: string) {
      // The date goes first, because the daily run stops the emails of someone who is on both lists with a later date.
      // So if it can't go, nothing else changes: that run would only undo it. An old date can be left on any list.
      if (await pauseEndOf(id)) await ask('PATCH', `contacts/${id}`, { properties: { paused_until: null } });
      await startEmails(id, segment, paused);
    },
    /** Starts the emails again for everyone whose pause ends today or ended before. Trouble with one doesn't stop the others. */
    async endPauses(today: string) {
      // Everything here is tried twice, because whoever is still paused when the emails go out misses them. The wait is for Resend to recover.
      const pauseBetween = 5;
      const twice = <T>(get: () => Promise<T>) => get().catch(() => wait(pauseBetween).then(get));
      const { segment, paused } = await twice(() => this.places());
      const count = { resumed: 0, failed: 0 };
      if (!paused) return count;
      const endsLater = async (id: string) => String(await pauseEndOf(id) ?? '') > today;
      /** Those we began to move. A second try must finish that, even if they aren't among the paused any more. */
      const moving = new Set<string>();
      /** Stops the emails of a parent with a later date. If the date is gone afterwards, they started the emails again at the same moment. */
      const keepPaused = async (id: string) => {
        moving.add(id);
        await stopEmails(id, segment, paused);
        if (!(await pauseEndOf(id))) await startEmails(id, segment, paused);
      };
      const end = async (id: string) => {
        // Looks at the contact itself, in case Resend lists everyone.
        const lists = await listsOf(id);
        if (!lists.includes(paused) && !moving.has(id)) return;
        // Asked last, because the parent may have chosen a later day since. On both lists, their move broke off before, and they still get the emails.
        if (await endsLater(id)) return moving.has(id) || lists.includes(segment) ? keepPaused(id) : undefined;
        moving.add(id);
        if (!lists.includes(segment)) await ask('POST', `contacts/${id}/segments/${segment}`);
        if (lists.includes(paused)) await ask('DELETE', `contacts/${id}/segments/${paused}`);
        // Asked again after the lists have changed, because a new pause during that could leave them on the wrong list or on none.
        // The date goes last, because without it we couldn't see that pause.
        if (await endsLater(id)) return keepPaused(id);
        await ask('PATCH', `contacts/${id}`, { properties: { paused_until: null } });
        count.resumed++;
      };
      let ids = (await twice(() => this.parents(paused))).map(({ id }) => id);
      for (let turn = 1; turn <= 2; turn++) {
        if (turn === 2 && ids.length) await wait(pauseBetween);
        const failed: string[] = [];
        for (const id of ids) {
          await wait(0.25);
          try {
            await end(id);
          } catch (error) {
            // Deleted meanwhile.
            if (!(error instanceof Refused && error.status === 404)) failed.push(id);
          }
        }
        ids = failed;
      }
      return { ...count, failed: ids.length };
    },
    /**
     * Forgets every parent who stopped all emails, at once or by taking the tick off each grade. One without a grade
     * stays while they still get another topic or are on another list, so that we know they were a parent once they stop that too.
     * Returns how many it deleted, and how many unsubscribed but don't show whether they were a parent.
     */
    async forgetUnsubscribed() {
      const { segment, paused, topics } = await this.places();
      const areParents = (lists: string[]) => lists.includes(segment) || Boolean(paused && lists.includes(paused));
      // The owner can have given a grade's topic another name, but it keeps the description that `setUp` wrote.
      const ours = new Set(topics.filter(({ name, description }) => grades.some((grade) => grade.name === name) || topicText.test(description ?? '')).map(({ id }) => id));
      const topicsOf = async (id: string) => (await all<Choice>(`contacts/${id}/topics`)).filter(({ subscription }) => subscription === 'opt_in').map((topic) => topic.id);
      const count = { deleted: 0, unclear: 0 };
      // Everyone, because a parent isn't in "Parents" if the owner has made it again since. Then a grade shows that they are a parent.
      for (const { id, unsubscribed } of await all<Contact>('contacts')) {
        if (!unsubscribed) continue;
        // Leaves room for the parents who sign up meanwhile: see `ask`.
        await wait(0.25);
        const lists = await listsOf(id);
        if (!areParents(lists) && !(await topicsOf(id)).some((topic) => ours.has(topic))) {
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
      const seen = new Set<string>();
      for (const { id, unsubscribed } of [...await this.parents(segment), ...(paused ? await this.parents(paused) : [])]) {
        // Someone can be in both for a moment.
        if (unsubscribed || seen.has(id)) continue;
        seen.add(id);
        await wait(0.25);
        // Any topic counts, because it can be a grade's that we don't know any more. Our segment also shows that they are a parent, once they unsubscribe.
        if ((await topicsOf(id)).length) continue;
        const lists = await listsOf(id);
        // Nobody else is touched, whatever the list above held.
        if (!areParents(lists) || lists.some((list) => list !== segment && list !== paused)) continue;
        // Asked again, because the parent may have chosen a grade since.
        if ((await topicsOf(id)).length) continue;
        await ask('DELETE', `contacts/${id}`);
        count.deleted++;
      }
      return count;
    },
  };
}

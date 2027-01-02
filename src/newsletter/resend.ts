/**
 * What we ask of Resend (resend.com), which keeps the parents' list. Each grade is a "topic" there, so its own page can show
 * a parent the grades with a tick for each. Everyone is in one "segment", because a broadcast goes to a segment.
 * The Worker and scripts/newsletter.mjs both use this.
 */
import { levels } from '../curriculum/levels.ts';
import { dateIn } from './pause.ts';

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

/** The message keeps only the number. Resend's explanation is apart, with every address taken out, for a log that needs it. */
export class Refused extends Error {
  status: number;
  reason: string;
  constructor(what: string, status: number, reason = '') {
    super(`Resend answered ${status} to ${what}`);
    this.status = status;
    this.reason = reason.replace(/\S*@\S*/g, '(address)').slice(0, 300);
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
      if (!answer.ok) throw new Refused(`${method} ${path.split(/[/?]/)[0]}`, answer.status, await answer.text().catch(() => ''));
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
  const topicsOf = async (id: string) => (await all<Choice>(`contacts/${id}/topics`)).filter(({ subscription }) => subscription === 'opt_in').map((topic) => topic.id);
  const listsOf = async (id: string) => (await all<{ id: string }>(`contacts/${id}/segments`)).map((list) => list.id);
  /** If a pause goes on after `today`. Dates written like 2027-01-09 sort as text, and no date counts as over. */
  const isPausedOn = (today: string, { properties }: Contact) => String(properties?.paused_until?.value ?? '') > today;
  /** Those whom `settle` moved because they aren't paused, also if it broke off after that. */
  const putBack = new Set<string>();
  /**
   * Puts a parent on the list that their date asks for: "Paused parents" while it is later than `today`, otherwise "Parents". Returns if they are paused.
   * The date alone decides, and it looks again after each change. So when a parent and the daily run do this at the same moment, or one of them
   * broke off before, the last to look puts it right. Whoever has just saved a date says with `wanted` if it pauses them.
   */
  const settle = async (id: string, today: string, { segment, paused }: { segment: string; paused?: string }, wanted?: boolean) => {
    const look = async () => isPausedOn(today, await ask<Contact>('GET', `contacts/${id}`));
    /** What Resend last confirmed to us here: if they are on a list. */
    const confirmed = new Map<string, boolean>();
    /** The lists that they were on after we asked for that. */
    const added = new Set<string>();
    /** Why Resend last refused to add them to a list. */
    const refusals = new Map<string, Error>();
    let waits = 0;
    for (let turn = 1; ; turn++) {
      let isPaused = await look();
      // Resend may need a moment to show the new date. If it never does, somebody else may have changed it since, so what it shows decides.
      while (wanted !== undefined && isPaused !== wanted && waits < 4) {
        await wait(++waits / 4);
        isPaused = await look();
      }
      if (isPaused && !paused) throw new Error(`Resend has no "${pausedName}". Run: npm run newsletter -- setup`);
      const [right, wrong] = isPaused ? [paused!, segment] : [segment, paused];
      const lists = await listsOf(id);
      const leaves = wrong !== undefined && lists.includes(wrong);
      const isRight = lists.includes(right) && !leaves;
      // They got on it after all, so the refusal says nothing about a later try.
      if (lists.includes(right)) refusals.delete(right);
      const refusal = refusals.get(right);
      if (isRight || turn > 6) {
        // Resend may have taken our changes and still show the old lists. That is enough for a parent, but not before the emails go out: the daily run tries again.
        const isDone = (lists.includes(right) || confirmed.get(right) === true) && (!leaves || confirmed.get(wrong) === false);
        if (!isRight && (wanted === undefined || !isDone)) throw new Error(`The lists of a parent keep changing${refusal ? `: ${refusal.message}` : ''}`);
        if (wanted !== undefined && isPaused !== wanted) throw new Error('Resend doesn\'t show the new date of a parent');
        return isPaused;
      }
      let isOn = lists.includes(right);
      // Asking again doesn't help after these answers, so from then on it only looks.
      const isFinal = refusal instanceof Refused && [403, 404, 429].includes(refusal.status);
      if (!isOn && !isFinal) await ask('POST', `contacts/${id}/segments/${right}`).then(() => {
        isOn = true;
        confirmed.set(right, true);
        added.add(right);
        refusals.delete(right);
        if (!isPaused) putBack.add(id);
      }, async (error) => {
        // They may be on it already, through us or somebody else at the same moment. Resend doesn't say so, so its lists have to show it.
        await wait(1);
        isOn = (await listsOf(id)).includes(right);
        if (isOn) {
          confirmed.set(right, true);
          added.add(right);
          refusals.delete(right);
          return;
        }
        // Not the error itself, because a 404 about the list would read as if the parent were deleted.
        if (!added.has(right)) throw new Error(`A parent can't be put on a list: ${error instanceof Error ? error.message : ''}`);
        refusals.set(right, error);
        // We put them on it before, so the lists may only be old: look again. Only a 409 can mean that they are still on it. After any other answer, just the lists can show if they are.
        if (!(error instanceof Refused && error.status === 409 && confirmed.get(right))) confirmed.delete(right);
      });
      // Somebody else may have put them back on the wrong list since we took them off it.
      if (leaves && !isOn) confirmed.delete(wrong);
      // Never off one list before they are on the other, because no later run finds someone who is on neither.
      if (leaves && isOn) await ask('DELETE', `contacts/${id}/segments/${wrong}`).then(() => {
        confirmed.set(wrong, false);
        if (!isPaused) putBack.add(id);
      }, (error) => {
        // Somebody else took them off it at the same moment.
        if (!(error instanceof Refused && error.status === 404)) throw error;
        confirmed.set(wrong, false);
      });
      // Not after the first change, which is mostly the only one. After that, Resend may need a moment to show it.
      await wait((turn - 1) / 4);
    }
  };
  /** How many seconds until a second try, for Resend to recover. What the daily run does before the emails go out is tried twice, because a mistake there changes who gets them. */
  const pauseBetween = 5;
  const twice = <T>(get: () => Promise<T>) => get().catch(() => wait(pauseBetween).then(get));
  /** Does this for each parent until `isDone`, and then once more for those where it failed. Trouble with one doesn't stop the others. Returns how many failed both times, and logs each reason once. */
  const eachTwice = async (ids: string[], work: (id: string) => Promise<void>, isDone = () => false) => {
    const reasons = new Set<string>();
    for (let turn = 1; turn <= 2; turn++) {
      if (turn === 2 && ids.length) await wait(pauseBetween);
      const failed: string[] = [];
      for (const id of ids) {
        if (isDone()) return 0;
        await wait(0.25);
        try {
          await work(id);
        } catch (error) {
          // Deleted meanwhile.
          if (error instanceof Refused && error.status === 404) continue;
          failed.push(id);
          if (turn === 2) reasons.add(error instanceof Error ? error.message : '');
        }
      }
      ids = failed;
    }
    for (const reason of reasons) console.error(reason);
    return ids.length;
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
    /**
     * Calls `found` once for each of these topics that a parent on this list gets, as soon as it sees one. Resend seems to refuse a broadcast that nobody would get.
     * Looks at the contacts themselves, in case Resend lists everyone, and stops once each topic has somebody.
     */
    async eachChosen(segment: string, topics: string[], found: (topic: string) => Promise<void>) {
      const left = new Set(topics);
      const ids = (await twice(() => this.parents(segment))).filter(({ unsubscribed }) => !unsubscribed).map(({ id }) => id);
      const failed = await eachTwice(ids, async (id) => {
        if (!(await listsOf(id)).includes(segment)) return;
        for (const topic of await topicsOf(id)) if (left.delete(topic)) await found(topic);
      }, () => !left.size);
      // Someone we couldn't ask about may get these, so they count as chosen too.
      if (failed) for (const topic of left) await found(topic);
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
      const places = await this.places();
      const { segment, topics, topicOf } = places;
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
      await this.resume(known.id, places);
      await ask('PATCH', contact, { unsubscribed: false });
      if (!hasLink(known)) await this.tryToGiveLink(known.id);
    },
    /** Without the link a parent still gets the emails, so trouble with it doesn't stop a sign-up. `checkParents` tries again. */
    async tryToGiveLink(id: string) {
      try {
        await giveLink(id);
      } catch (error) {
        console.error('The link that pauses the emails:', error instanceof Error ? error.message : '');
      }
    },
    /**
     * Right before the emails go out: gives the link to every parent who has none, such as one whom the owner added by hand, and takes off
     * the list anyone whose pause broke off halfway. Returns how many it couldn't do that for.
     */
    async checkParents(today: string) {
      const places = await twice(() => this.places());
      /** Those we began to move. A second try must finish that, whatever their date and lists are by then. */
      const moving = new Set<string>();
      const ids = (await twice(() => this.parents(places.segment))).filter(({ unsubscribed }) => !unsubscribed).map(({ id }) => id);
      return eachTwice(ids, async (id) => {
        const parent = await ask<Contact>('GET', `contacts/${id}`);
        const moves = moving.has(id) || isPausedOn(today, parent);
        if (hasLink(parent) && !moves) return;
        // Looks at the contact itself, in case Resend lists everyone.
        if (!moving.has(id) && !(await listsOf(id)).includes(places.segment)) return;
        if (moves) {
          moving.add(id);
          await settle(id, today, places);
        }
        if (!hasLink(parent)) await giveLink(id);
      });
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
    async pause(id: string, until: string, today = dateIn(0)) {
      const places = await this.places();
      if (!places.paused) throw new Error(`Resend has no "${pausedName}". Run: npm run newsletter -- setup`);
      await ask('PATCH', `contacts/${id}`, { properties: { paused_until: until } });
      await settle(id, today, places, until > today);
    },
    /** Puts someone among those who get the emails, whether they were paused or not. Asks for the places only if it isn't given them. */
    async resume(id: string, known?: { segment: string; paused?: string }) {
      const places = known ?? await this.places();
      // Resend refuses the property until `setUp` has made it, and then nobody has a date either.
      if ((await ask<Contact>('GET', `contacts/${id}`)).properties?.paused_until) await ask('PATCH', `contacts/${id}`, { properties: { paused_until: null } });
      await settle(id, dateIn(0), places, false);
    },
    /** Starts the emails again for everyone whose pause ends today or ended before. */
    async endPauses(today: string) {
      const places = await twice(() => this.places());
      const { paused } = places;
      const count = { resumed: 0, failed: 0 };
      if (!paused) return count;
      /** Those we know to be parents. A second try must finish their move, whatever their lists are by then. */
      const ours = new Set<string>();
      const ids = (await twice(() => this.parents(paused))).map(({ id }) => id);
      count.failed = await eachTwice(ids, async (id) => {
        if (!ours.has(id)) {
          // Looks at the contact itself, in case Resend lists everyone. Someone who just started the emails again may be pausing them once more, so their date decides too.
          const lists = await listsOf(id);
          if (!lists.includes(paused) && !lists.includes(places.segment)) return;
          ours.add(id);
        }
        // Not those who started the emails again themselves meanwhile.
        if (!(await settle(id, today, places)) && putBack.has(id)) count.resumed++;
      });
      return count;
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

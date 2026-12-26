/**
 * The corrections that the AI drafts from teachers' issues: which issues it may act on, what it is shown of
 * them, and what a correction may change. Anyone can write an issue, so nothing here trusts its words.
 * scripts/reviews.mjs is for the daily run, and scripts/approvals.mjs checks and announces its work.
 */
import { parse, parseDocument } from 'yaml';
import type { Helped } from '../contributors/format.ts';
import type { PlannedLesson } from '../curriculum/catalogue.ts';
import { approvesInComment, pathOf, readForm, type Reviewer } from './approvals.ts';
import { textToRead } from './text.ts';

/** Each correction has a branch of its own, so the script finds the issue it belongs to. */
export const branchFor = (issue: number) => `claude/review-${issue}`;

/** Whether this account belongs to a confirmed teacher who knows the lesson's grade, subject and language. */
export const coversPlan = (reviewers: Reviewer[], githubId: number | undefined, plan: PlannedLesson) =>
  reviewers.some((r) => r.githubId === githubId && r.levels.includes(plan.level) && r.subjects.includes(plan.subject) && r.languages.includes(plan.language));

/** Only what a person sees on GitHub, without what could hide in it: comments, tags, invisible letters and links. */
export const visible = (text: string) => text
  .replace(/<!--[\s\S]*?(-->|$)/g, '')
  .replace(/<\/?[a-z][^>]*>/gi, '')
  .replace(/\p{Cf}/gu, '')
  .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
  .replace(/^\s*\[[^\]]+\]:.*$/gm, '')
  .replace(/https?:\/\/\S+/g, '[link]')
  .slice(0, 4000);

interface Words { body: string | null; created_at: string; updated_at?: string; user: { id: number } | null }
export interface Issue extends Words { number: number; labels: { name: string }[] }
export interface Work { number: number; plan: PlannedLesson; from: string; stop: boolean; words: string[]; pull?: number }

/**
 * What the AI should do about an issue, or why it leaves it alone. `clearedAt` is when somebody we trust added
 * "fix it": what an unknown person writes after that needs a new go-ahead. `fix` is the correction so far.
 */
export function workFor({ issue, comments, reviewers, clearedAt, fix }: { issue: Issue; comments: Words[]; reviewers: Reviewer[]; clearedAt?: string; fix?: { number: number; at: string; open: boolean } }): Work | string {
  const has = (name: string) => issue.labels.some((l) => l.name === name);
  const { plan, wantsChanges, stop } = readForm(issue.body ?? '');
  if (!plan) return 'names no lesson that we know';
  const mistake = has('mistake');
  if (!mistake && !wantsChanges) return 'asks for no change';
  if (mistake && !/### Where is the mistake\?\s+In the (lesson|practice exam)/.test(issue.body ?? '')) return 'is not about the text of a lesson or exam';
  const known = coversPlan(reviewers, issue.user?.id, plan);
  if (!known && !(has('fix it') && clearedAt)) return 'waits for a go-ahead';

  const heard = comments.filter((c) => !approvesInComment(c.body ?? '') && !/^\s*\/fix\b/i.test(c.body ?? '')
    && (coversPlan(reviewers, c.user?.id, plan) || (c.user?.id === issue.user?.id && (c.updated_at ?? c.created_at) <= clearedAt!)));
  const latest = [issue, ...heard].at(-1)!.created_at;
  if (fix && fix.at >= latest) return `already has a correction, #${fix.number}`;
  return {
    number: issue.number, plan, stop, words: [issue, ...heard].map((w) => visible(w.body ?? '')),
    from: known ? 'a confirmed teacher' : 'someone we don\'t know, cleared by our team', ...(fix?.open && { pull: fix.number }),
  };
}

/** What makes a correction more than that. An empty list means that it changes only the words of this lesson and its exam. */
export function fixProblems({ plan, paths, before, after }: { plan: PlannedLesson; paths: string[]; before: (path: string) => string | undefined; after: (path: string) => string | undefined }): string[] {
  const allowed = [pathOf('lesson', plan), pathOf('exam', plan)];
  if (!paths.length) return ['Nothing changed.'];
  const others = paths.filter((path) => !allowed.includes(path));
  if (others.length) return [`Only ${allowed.join(' and ')} may change, not ${others.join(', ')}.`];
  const fixed = (file: string) => [...file.matchAll(/^(plan|author|aiUse|youtube|short|minutes|each): .*$/gm)].join('\n');
  const status = (file: string) => /^review:\n {2}status: (\w+)$/m.exec(file)?.[1];
  return paths.flatMap((path) => {
    const [old, now] = [before(path), after(path)];
    if (!old || !now) return [`${path} can't be added or removed.`];
    if (textToRead(old) === textToRead(now)) return [`${path} says the same as before, so leave it as it was.`];
    return [
      ...(fixed(old) === fixed(now) ? [] : [`${path}: leave the details at the top as they are.`]),
      ...(status(now) === 'pending' && !/^ {2}reviewers:/m.test(now) ? [] : [`${path}: its words changed, so set its review back to "status: pending", without reviewers.`]),
    ];
  });
}

type Thanks = Omit<Helped, 'date'> & { date: string };
/** A contributor's file that also thanks them for this. Entries that it already has are left out, because it may list each only once. */
export function thank(file: string, entries: Thanks[]): string {
  const key = (e: Thanks) => [e.lesson, e.part, e.did, e.date].join(' ');
  const had = new Set(((parse(file).helped ?? []) as Thanks[]).map(key));
  const added = entries.filter((e) => !had.has(key(e)));
  if (!added.length) return file;
  const person = parseDocument(file);
  if (!had.size) person.set('helped', person.createNode([]));
  for (const entry of added) person.addIn(['helped'], person.createNode(entry));
  return person.toString({ lineWidth: 0, flowCollectionPadding: false });
}

/** The address of Cloudflare's preview of this commit. */
export function previewIn(comments: { body: string | null; user: { login: string } | null }[], sha: string): string | undefined {
  const body = comments.findLast((c) => c.user?.login === 'cloudflare-workers-and-pages[bot]' && c.body?.includes(`<td>${sha.slice(0, 7)}</td>`))?.body;
  return body ? /<a href="(https:\/\/[a-z0-9.-]+\.workers\.dev)">Preview<\/a>/.exec(body)?.[1] : undefined;
}

export const announced = (sha: string) => `<!-- correction ${sha} -->`;
export function announcement({ plan, preview, sha, changes, review }: { plan: PlannedLesson; preview: string; sha: string; changes: string; review: boolean }) {
  const [lesson, exam] = [`${preview}/lessons/${plan.id}/`, `${preview}/exams/${plan.level}-${plan.subject}-${plan.id}/`];
  const en = `Thank you! An AI has drafted a correction. Read the [lesson](${lesson}) and its [practice exam](${exam}) with the changes, or see [only what changed](${changes}).`;
  const fil = `Salamat! May ginawang pagtatama ang AI. Basahin ang [aralin](${lesson}) at ang [pagsusulit](${exam}) na may mga pagbabago, o tingnan [ang binago lang](${changes}).`;
  return review
    ? `${en}\n\nIf you agree with everything now, write \`/approve\` here. If not, tell us what is still wrong.\n\n${fil}\n\nKung sang-ayon ka na sa lahat, isulat dito ang \`/approve\`. Kung hindi, sabihin sa amin kung ano pa ang mali.\n\n${announced(sha)}`
    : `${en}\n\nIt goes on the site once a person on our team has published it. If something is still wrong, tell us here.\n\n${fil}\n\nLalabas ito sa site kapag nailathala na ng aming team. Kung may mali pa, sabihin dito.\n\n${announced(sha)}`;
}

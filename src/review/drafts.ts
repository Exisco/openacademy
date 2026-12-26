/**
 * Reviews that someone has begun on this device, so that they can stop and come back. Nothing here is sent
 * anywhere: a review leaves the device when its writer presses "Create" on GitHub. Storage may be blocked or
 * damaged, and the inbox must still work, so every failure reads as "nothing saved".
 */
import { results, type Result } from './issues';

export interface Draft {
  lesson?: Exclude<Result, 'skip'>;
  exam?: Result;
  changes: string;
  /** The form was opened on GitHub with these answers. We can't see if it was sent. */
  opened: boolean;
}
export interface Saved {
  grade: string;
  subject: string;
  /** The name to show on approved lessons. It is the same each time, so they type it once. */
  name: string;
  drafts: Record<string, Draft>;
}

const key = 'lesson-reviews';
const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value);
const text = (value: unknown) => (typeof value === 'string' ? value : '');
const result = (value: unknown) => (typeof value === 'string' && Object.hasOwn(results, value) ? (value as Result) : undefined);

export const emptyDraft = (): Draft => ({ changes: '', opened: false });
export const isEmpty = ({ lesson, exam, changes }: Draft) => !lesson && !exam && !changes.trim();

export function readSaved(json: string | null): Saved {
  let saved: unknown;
  try {
    saved = JSON.parse(json ?? 'null');
  } catch {
    // Damaged, so start again.
  }
  const { grade, subject, name, drafts } = isRecord(saved) ? saved : {};
  return {
    grade: text(grade),
    subject: text(subject),
    name: text(name),
    drafts: Object.fromEntries(
      Object.entries(isRecord(drafts) ? drafts : {}).flatMap(([id, draft]): [string, Draft][] => {
        if (!isRecord(draft)) return [];
        const lesson = result(draft.lesson);
        return [[id, { lesson: lesson === 'skip' ? undefined : lesson, exam: result(draft.exam), changes: text(draft.changes), opened: draft.opened === true }]];
      }),
    ),
  };
}

export function loadSaved(): Saved {
  try {
    return readSaved(localStorage.getItem(key));
  } catch {
    return readSaved(null);
  }
}
export function save(saved: Saved) {
  try {
    localStorage.setItem(key, JSON.stringify(saved));
  } catch {
    // Not remembered, but the review can still be sent from this page.
  }
}

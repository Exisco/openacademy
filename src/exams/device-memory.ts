/**
 * What this device remembers about exams, and which lessons were opened. A finished exam sends its answers,
 * the marks before it and how far its lessons were read (src/usage/results.ts), and never a time.
 * Answers last until the tab is closed. The latest marks and lessons stay until someone clears them.
 * Storage may be blocked or damaged, and exams must still work, so every failure reads as "nothing saved".
 */
import type { LessonState } from '../usage/results';
import type { Answer } from './marking';

export interface Progress {
  /** The questions of this try, by their place in the exam's pool, in the order asked. */
  asked: number[];
  /** One for each question asked. */
  answers: Answer[];
  /** Set when the child is practising one concept, by its place in the exam. */
  concept: number | null;
  finished: boolean;
}
export interface Marks {
  right: number;
  total: number;
  /** When the try was finished. Only compared with when a lesson was read. */
  at?: number;
}

const marksKey = 'exam-marks';
const lessonsKey = 'lessons-read';
const seenKey = (exam: string) => `exam-seen:${exam}`;
const progressKey = (exam: string) => `exam-progress:${exam}`;

function read(store: () => Storage, key: string): unknown {
  try {
    return JSON.parse(store().getItem(key) ?? 'null');
  } catch {
    return null;
  }
}
function write(store: () => Storage, key: string, value: unknown) {
  try {
    if (value === null) store().removeItem(key);
    else store().setItem(key, JSON.stringify(value));
  } catch {
    // Not remembered, but the exam still works on this page.
  }
}
const thisTab = () => sessionStorage;
const thisDevice = () => localStorage;
const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const isPlace = (value: unknown, count: number): value is number => Number.isInteger(value) && (value as number) >= 0 && (value as number) < count;

/** The saved try, unless the exam has changed since and it no longer fits. */
export function loadProgress(exam: string, questions: number, concepts: number): Progress | null {
  const saved = read(thisTab, progressKey(exam));
  if (!isRecord(saved) || saved.of !== questions || !Array.isArray(saved.asked) || !Array.isArray(saved.answers)) return null;
  const { asked, answers, concept, finished } = saved;
  if (!asked.length || new Set(asked).size !== asked.length || !asked.every((q) => isPlace(q, questions)) || answers.length !== asked.length) return null;
  return {
    asked,
    answers: answers.map((a) => (Number.isInteger(a) ? a : null)),
    concept: isPlace(concept, concepts) ? concept : null,
    finished: finished === true,
  };
}
export const saveProgress = (exam: string, questions: number, progress: Progress) =>
  write(thisTab, progressKey(exam), { ...progress, of: questions });

/** How often this tab has asked each question, so a new try can bring different ones. */
export function loadTimesSeen(exam: string): number[] {
  const saved = read(thisTab, seenKey(exam));
  return Array.isArray(saved) ? saved.map((n) => (Number.isInteger(n) ? n : 0)) : [];
}
export function countAsSeen(exam: string, asked: number[]) {
  const seen = loadTimesSeen(exam);
  for (const question of asked) seen[question] = (seen[question] ?? 0) + 1;
  write(thisTab, seenKey(exam), Array.from(seen, (n) => n ?? 0));
}

export function loadMarks(): Record<string, Marks> {
  const saved = read(thisDevice, marksKey);
  if (!isRecord(saved)) return {};
  return Object.fromEntries(
    Object.entries(saved).filter(
      (entry): entry is [string, Marks & Record<string, unknown>] =>
        isRecord(entry[1]) && Number.isInteger(entry[1].right) && Number.isInteger(entry[1].total),
    ),
  );
}
export const saveMarks = (exam: string, marks: Marks) => write(thisDevice, marksKey, { ...loadMarks(), [exam]: { ...marks, at: Date.now() } });

/** When each lesson was last opened, and last finished step by step. */
function loadLessons(): Record<string, unknown> {
  const saved = read(thisDevice, lessonsKey);
  return isRecord(saved) ? saved : {};
}
export function rememberLesson(lesson: string, state: Exclude<LessonState, 'none'>) {
  const saved = loadLessons();
  const own = saved[lesson];
  write(thisDevice, lessonsKey, { ...saved, [lesson]: { ...(isRecord(own) && own), [state]: Date.now() } });
}
/** How far this lesson was read since the exam's last marks, or ever if it has none. */
export function lessonSince(lesson: string, marks?: Marks): LessonState {
  const own = loadLessons()[lesson];
  const since = (state: string) => isRecord(own) && Number(own[state]) > (marks?.at ?? 0);
  return since('finished') ? 'finished' : since('opened') ? 'opened' : 'none';
}

export const hasMemory = () => Object.keys(loadMarks()).length + Object.keys(loadLessons()).length > 0;
export function clearMemory() {
  write(thisDevice, marksKey, null);
  write(thisDevice, lessonsKey, null);
}

/**
 * What this device remembers about exams. Nothing here is ever sent anywhere.
 * Answers last until the tab is closed. The latest marks stay until someone clears them.
 * Storage may be blocked or damaged, and exams must still work, so every failure reads as "nothing saved".
 */
import type { Answer } from './marking';

export interface Progress {
  answers: Answer[];
  finished: boolean;
}
export interface Marks {
  right: number;
  total: number;
}

const marksKey = 'exam-marks';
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

/** Saved answers, unless the exam has changed length since. */
export function loadProgress(exam: string, questions: number): Progress | null {
  const saved = read(thisTab, progressKey(exam));
  if (!isRecord(saved) || !Array.isArray(saved.answers) || saved.answers.length !== questions) return null;
  return { answers: saved.answers.map((a) => (Number.isInteger(a) ? a : null)), finished: saved.finished === true };
}
export const saveProgress = (exam: string, progress: Progress | null) => write(thisTab, progressKey(exam), progress);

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
export const saveMarks = (exam: string, marks: Marks) => write(thisDevice, marksKey, { ...loadMarks(), [exam]: marks });
export const clearMarks = () => write(thisDevice, marksKey, null);

import { useEffect, useState, type ReactNode } from 'react';
import { isDemo } from '../config/site';
import { plannedLessons } from '../curriculum/catalogue';
import { levels } from '../curriculum/levels';
import { addUp, passMark, type Counts, type Kind } from '../usage/format';
import type { Backend } from './backend/types';
import { Icon, messageFor } from './ui';

export interface ExamName {
  id: string;
  title: string;
  level: string;
}
type Loaded<K extends Kind> = Record<string, Counts<K>>;

const number = (n: number) => n.toLocaleString('en-PH');
/** A share of only a few tries would mislead, so it waits for 10. */
const withShare = (part: number, whole: number) => (whole < 10 ? number(part) : `${number(part)} (${Math.round((part / whole) * 100)}%)`);

const lessonCells = ({ started, finished }: Counts<'lesson'>) => [number(started), withShare(finished, started)];
function examCells({ notPassed, passed, perfect }: Counts<'exam'>) {
  const taken = notPassed + passed + perfect;
  return [number(taken), withShare(notPassed, taken), withShare(passed + perfect, taken), withShare(perfect, taken)];
}

function Table<K extends Kind>({ kind, name, columns, items, counts, cells }: {
  kind: K;
  name: string;
  columns: string[];
  items: ExamName[];
  counts: Loaded<K>;
  cells: (counts: Counts<K>) => string[];
}) {
  const row = (label: ReactNode, own: Counts<K>, className = '') => (
    <>
      <th scope="row" className={`py-2.5 pr-4 text-left ${className || 'font-normal'}`}>{label}</th>
      {cells(own).map((text, i) => <td key={columns[i]} className={`py-2.5 pl-4 text-right whitespace-nowrap ${className}`}>{text}</td>)}
    </>
  );
  return (
    <div className="mt-4 overflow-x-auto" role="region" aria-label={name} tabIndex={0}>
      <table className="w-full min-w-[34rem] border-y border-rule text-small text-ink">
        <thead>
          <tr className="border-b border-rule-strong">
            <th scope="col" className="py-2.5 pr-4 text-left font-semibold">{name}</th>
            {columns.map((column) => <th key={column} scope="col" className="py-2.5 pl-4 text-right font-semibold">{column}</th>)}
          </tr>
          <tr className="border-b border-rule bg-paper-2">{row('All grades', addUp(kind, items.map((i) => counts[i.id])), 'font-semibold')}</tr>
        </thead>
        {levels.map((level) => {
          const own = items.filter((i) => i.level === level.id);
          return own.length > 0 && (
            <tbody key={level.id} className="border-b border-rule">
              <tr><th scope="rowgroup" colSpan={columns.length + 1} className="pt-5 pb-1 text-left font-semibold">{level.name}</th></tr>
              {own.map((item) => <tr key={item.id} className="border-t border-rule">{row(item.title, counts[item.id])}</tr>)}
            </tbody>
          );
        })}
      </table>
    </div>
  );
}

export function Numbers({ backend, published, exams }: { backend: Backend; published: string[]; exams: ExamName[] }) {
  const lessons = plannedLessons.filter((p) => published.includes(p.id));
  const [data, setData] = useState<{ lessons: Loaded<'lesson'>; exams: Loaded<'exam'> } | null>(null);
  const [error, setError] = useState('');
  useEffect(() => {
    Promise.all([backend.readCounts('lesson', published), backend.readCounts('exam', exams.map((e) => e.id))]).then(
      ([lessons, exams]) => setData({ lessons, exams }),
      (e) => setError(messageFor(e)),
    );
  }, [backend, published, exams]);

  return (
    <>
      <h1 className="masthead-title">Lesson and exam numbers</h1>
      <p className="mt-3 max-w-[60ch] text-body">These numbers count tries, not children. One child who does a lesson three times adds three. We keep nothing about who it was, so we can't tell how many children there are.</p>
      {isDemo && <p className="notice notice-warning mt-6"><Icon name="alert" /><span><strong>Sample numbers.</strong> We made these up to show the page. Nobody has been counted.</span></p>}
      {error && <p className="field-error mt-4" role="alert"><Icon name="alert" />{error}</p>}
      {!data && !error && <p className="mt-8" role="status">Adding up the numbers</p>}
      {data && (
        <>
          <section className="mt-10">
            <h2 className="text-section font-semibold">Lessons</h2>
            <p className="mt-2 max-w-[60ch] text-small">Started means someone opened step by step. Finished means they reached the last step. Reading the full page or a printed copy isn't counted.</p>
            <Table kind="lesson" name="Lesson" columns={['Started', 'Finished']} items={lessons} counts={data.lessons} cells={lessonCells} />
          </section>
          <section className="mt-12">
            <h2 className="text-section font-semibold">Practice exams</h2>
            <p className="mt-2 max-w-[60ch] text-small">The pass mark is {passMark}%. Passed includes perfect scores. An exam counts once someone sees their marks, unless they answered nothing.</p>
            <Table kind="exam" name="Exam" columns={['Taken', 'Not passed', 'Passed', 'Perfect']} items={exams} counts={data.exams} cells={examCells} />
          </section>
          <p className="mt-8 max-w-[60ch] text-small text-ink-3">Treat these as a guide. The lessons need no login, so someone could add to a number on purpose. Counts are also lost when a phone has no signal and the page is closed.</p>
        </>
      )}
    </>
  );
}

import { useEffect, useRef, useState } from 'react';
import { getSubject, type PlannedLesson } from '../curriculum/catalogue';
import { getLevel, headingsFor, languageNames, type PartKey } from '../curriculum/levels';
import { findProblems, type Problem } from '../lessons/checks';
import { emptyParts, longestPart, parts, type AiUse } from '../lessons/format';
import { renderLessonText } from '../lessons/render';
import '../styles/book.css';
import type { Backend, Draft } from './backend/types';
import { Field, Icon, messageFor } from './ui';

const hints: Record<PartKey, string> = {
  objective: 'One sentence the child can understand.',
  priorKnowledge: 'What the child should already be able to do.',
  explanation: 'The longest part. Teach one idea at a time.',
  workedExamples: 'Solve one or two together, step by step.',
  practice: 'Three to five questions. Number them.',
  selfCheck: 'Two or three questions to finish with.',
  answerKey: 'Answers to Practice and Self-check.',
  adultNote: 'How a parent with no training can help.',
};

export const newDraft = (planId: string): Draft => ({
  planId, status: 'draft', minutes: 15, materials: '', aiUse: 'none', parts: emptyParts(),
});

function Preview({ plan, draft }: { plan: PlannedLesson; draft: Draft }) {
  const { reading } = getLevel(plan.level);
  const headings = headingsFor(reading, plan.language);
  return (
    <div className="lesson border border-rule-strong bg-white p-5" data-reading={reading} lang={plan.language}>
      <h2 className="lesson-title pb-6">{plan.title}</h2>
      {parts.map(({ key }) => (
        <section key={key} className={key === 'adultNote' ? 'lesson-adult' : 'lesson-part'}>
          <h2>{headings[key]}</h2>
          {/* Safe: renderLessonText escapes HTML and drops links and images. */}
          <div className="lesson-text" dangerouslySetInnerHTML={{ __html: renderLessonText(draft.parts[key], plan.language, 'show') }} />
        </section>
      ))}
    </div>
  );
}

interface Props {
  backend: Backend;
  plan: PlannedLesson;
  initial: Draft;
  /** `initial` has changes that couldn't be saved when the teacher left it. */
  unsaved: boolean;
  onSaved: (draft: Draft) => void;
  /** The teacher left with changes that are still being saved. */
  onLeave: (draft: Draft, saving: Promise<boolean>) => void;
}

export function Editor({ backend, plan, initial, unsaved: startsUnsaved, onSaved, onLeave }: Props) {
  const [draft, setDraft] = useState(initial);
  const [save, setSave] = useState<'saved' | 'waiting' | 'saving' | 'failed'>(startsUnsaved ? 'waiting' : 'saved');
  const [error, setError] = useState('');
  const [problems, setProblems] = useState<Problem[]>([]);
  const [preview, setPreview] = useState(false);
  const latest = useRef(draft);
  const unsaved = useRef(startsUnsaved);
  const queue = useRef(Promise.resolve(true));
  const problemsBox = useRef<HTMLDivElement>(null);
  const locked = draft.status === 'submitted';

  /** Saves run one after another, so an older one can never land last. */
  function store(next: Draft): Promise<boolean> {
    queue.current = queue.current.then(async () => {
      setSave('saving');
      try {
        await backend.saveDraft(next);
        const newer = latest.current !== next;
        if (!newer) onSaved(next);
        unsaved.current = newer;
        setSave(newer ? 'waiting' : 'saved');
        setError('');
        return true;
      } catch (e) {
        setSave('failed');
        setError(messageFor(e));
        return false;
      }
    });
    return queue.current;
  }

  function change(next: Draft) {
    latest.current = next;
    unsaved.current = true;
    setDraft(next);
    setSave('waiting');
  }

  useEffect(() => {
    if (!unsaved.current) return;
    const timer = setTimeout(() => void store(draft), 1200);
    return () => clearTimeout(timer);
  }, [draft]);

  // Phones close pages without warning, so save as soon as the page is hidden or left.
  useEffect(() => {
    const onHide = () => {
      if (document.visibilityState === 'hidden' && unsaved.current) void store(latest.current);
    };
    document.addEventListener('visibilitychange', onHide);
    return () => {
      document.removeEventListener('visibilitychange', onHide);
      if (unsaved.current) onLeave(latest.current, store(latest.current));
    };
  }, []);

  async function submit() {
    const found = findProblems(draft);
    setProblems(found);
    if (found.length) {
      requestAnimationFrame(() => problemsBox.current?.focus());
      return;
    }
    const submitted: Draft = { ...draft, status: 'submitted' };
    latest.current = submitted;
    if (await store(submitted)) setDraft(submitted);
    else latest.current = draft;
  }

  const saveText = { saved: 'Saved', waiting: 'Not saved yet', saving: 'Saving', failed: 'Not saved' }[save];

  return (
    <>
      <p className="text-ui"><a className="link" href="#lessons">All lessons</a></p>
      <h1 className="masthead-title mt-4" lang={plan.language}>{plan.title}</h1>
      <p className="mt-3 text-ui text-ink-3">{getLevel(plan.level).name}, {getSubject(plan.subject).name}. Write in {languageNames[plan.language]}.</p>
      <p className="mt-3 max-w-[65ch] text-small"><strong className="font-semibold text-ink">The child should learn to:</strong> {plan.competency.text}</p>

      {!locked && draft.note && (
        <div className="notice notice-warning mt-6" role="note"><Icon name="info" /><div><strong>What to fix before you send it again:</strong><p className="mt-1 whitespace-pre-line">{draft.note}</p></div></div>
      )}
      {locked ? (
        <div className="notice notice-info mt-6" role="status"><Icon name="check" /><p><strong>Sent for review.</strong> You can read it here, but you can't change it while it's being checked.</p></div>
      ) : (
        <div className="sticky top-0 z-10 mt-6 flex flex-wrap items-center justify-between gap-3 border-y border-rule bg-white py-3">
          <button type="button" className="btn btn-ghost" aria-pressed={preview} onClick={() => setPreview(!preview)}><Icon name={preview ? 'pencil' : 'phone'} />{preview ? 'Back to writing' : 'See it as a child will'}</button>
          <p className="text-ui text-ink-3" role="status">{saveText}</p>
        </div>
      )}
      {error && <p className="field-error mt-3" role="alert"><Icon name="alert" />{error} <button type="button" className="link" onClick={() => void store(latest.current)}>Save again</button></p>}

      {preview || locked ? (
        <div className="mt-6 max-w-[40rem]"><Preview plan={plan} draft={draft} /></div>
      ) : (
        <div className="mt-8 grid max-w-[44rem] gap-8">
          <div className="grid gap-6 sm:grid-cols-[9rem_1fr]">
            <Field label="Minutes" hint="10 to 30">
              {(ids) => <input {...ids} className="input" type="number" min={10} max={30} value={draft.minutes || ''} onChange={(e) => change({ ...draft, minutes: Number(e.target.value) })} />}
            </Field>
            <Field label="What the child needs" hint="Most homes have paper and a pencil.">
              {(ids) => <input {...ids} className="input" maxLength={200} value={draft.materials} onChange={(e) => change({ ...draft, materials: e.target.value })} />}
            </Field>
          </div>

          <details className="group border-y border-rule">
            <summary className="flex cursor-pointer list-none items-center justify-between py-3 text-ui font-medium text-ink">How to add pictures<Icon name="chevron-down" className="group-open:rotate-180" /></summary>
            <div className="pb-4 text-small">
              <p>Type these lines in any part. We draw the picture for you, so you never upload images.</p>
              <pre className="code-block">{'```picture\ncount mango 5\n```'}</pre>
              <p className="mt-3">You can also write <code className="code-inline">groups egg 3 2</code>, <code className="code-inline">takeaway fish 6 2</code>, <code className="code-inline">row 5 3</code>, <code className="code-inline">bar 18 ? = 52</code>, <code className="code-inline">compare Ana 45 Ben 28 = ?</code>, <code className="code-inline">shapes triangle rhombus kite</code>, <code className="code-inline">words house sun</code>, <code className="code-inline">boxes ba-hay</code>, <code className="code-inline">coins 10 5 1</code>, <code className="code-inline">chart 1 50</code>, <code className="code-inline">jumps 5 30</code>, <code className="code-inline">tiles 3 4</code>, <code className="code-inline">grid 10 6 A:1,1/3,1/1,4</code>, <code className="code-inline">angles 90 45</code>, <code className="code-inline">protractor 60</code>, <code className="code-inline">plant</code> or <code className="code-inline">clock 3:30</code>.</p>
            </div>
          </details>

          {parts.map(({ key, heading }) => (
            <Field key={key} label={heading} hint={hints[key]}>
              {(ids) => (
                <textarea {...ids} className="textarea" lang={plan.language} maxLength={longestPart} rows={key === 'explanation' ? 10 : 4}
                  aria-invalid={problems.some((p) => p.field === key) || undefined}
                  value={draft.parts[key]} onChange={(e) => change({ ...draft, parts: { ...draft.parts, [key]: e.target.value } })} />
              )}
            </Field>
          ))}

          <Field label="Did you use AI?" hint="Families see this on the lesson.">
            {(ids) => (
              <select {...ids} className="select" value={draft.aiUse} onChange={(e) => change({ ...draft, aiUse: e.target.value as AiUse })}>
                <option value="none">No, I wrote all of it</option>
                <option value="assisted">AI helped with some parts</option>
                <option value="drafted">AI wrote most of it, and I checked and edited it</option>
              </select>
            )}
          </Field>

          {problems.length > 0 && (
            <div ref={problemsBox} tabIndex={-1} className="notice notice-warning" role="alert">
              <Icon name="alert" />
              <div><strong>Fix these before you send it:</strong><ul className="mt-2 list-[square] space-y-1 pl-5">{problems.map((p) => <li key={p.message}>{p.message}</li>)}</ul></div>
            </div>
          )}
          <div><button type="button" className="btn" disabled={save === 'saving'} onClick={() => void submit()}>Send for review</button></div>
        </div>
      )}
    </>
  );
}

import { plannedLessons, subjectsFor } from '../curriculum/catalogue';
import { languageNames, levels } from '../curriculum/levels';
import type { Draft, Teacher } from './backend/types';

export function Lessons({ teacher, drafts, published }: { teacher: Teacher; drafts: Draft[]; published: string[] }) {
  const draftFor = (id: string) => drafts.find((d) => d.planId === id);
  const open = plannedLessons.filter((p) => draftFor(p.id) || !published.includes(p.id));
  return (
    <>
      <h1 className="masthead-title">Pick a lesson to write</h1>
      <p className="mt-3 max-w-[60ch] text-body">Welcome, {teacher.name}. These lessons still need a writer. Your work saves as you type, so you can stop and come back.</p>
      {levels.map((level) =>
        subjectsFor(level.id).map((subject) => {
          const rows = open.filter((p) => p.level === level.id && p.subject === subject.id);
          if (!rows.length) return null;
          return (
            <section key={level.id + subject.id} className="mt-10">
              <h2 className="text-section font-semibold">{level.name}, {subject.name}</h2>
              <ul className="mt-4 divide-y divide-rule border-y border-rule">
                {rows.map((plan) => {
                  const draft = draftFor(plan.id);
                  return (
                    <li key={plan.id} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 py-4">
                      <div>
                        <h3 className="font-display text-sub font-semibold" lang={plan.language}>{plan.title}</h3>
                        <p className="mt-1 text-ui text-ink-3">{languageNames[plan.language]}{draft && (draft.status === 'submitted' ? '. Sent for review' : '. Draft started')}</p>
                      </div>
                      <a className={draft?.status === 'draft' ? 'btn' : 'btn btn-ghost'} href={`#write-${plan.id}`} aria-label={`${draft ? (draft.status === 'submitted' ? 'Read' : 'Continue') : 'Start'}: ${plan.title}`}>
                        {draft ? (draft.status === 'submitted' ? 'Read' : 'Continue') : 'Start'}
                      </a>
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        }),
      )}
    </>
  );
}

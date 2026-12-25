import { useEffect, useState } from 'react';
import { isDemo } from '../config/site';
import { plannedLessons } from '../curriculum/catalogue';
import { levels } from '../curriculum/levels';
import { Approvals } from './Approvals';
import { Enter, Join, LogIn, NeedsInvite, RequestInvite } from './Account';
import type { Backend, Draft, Session } from './backend/types';
import { Editor, newDraft } from './Editor';
import { Lessons } from './Lessons';
import { Numbers, type ExamName } from './Numbers';
import { Icon, messageFor } from './ui';

function useHash() {
  const [hash, setHash] = useState(location.hash.slice(1));
  useEffect(() => {
    const onChange = () => {
      setHash(location.hash.slice(1));
      scrollTo(0, 0);
      // The link that was followed is gone, so keyboards and screen readers go on from the new heading.
      requestAnimationFrame(() => {
        const heading = document.querySelector<HTMLElement>('#teacher-app h1');
        heading?.setAttribute('tabindex', '-1');
        heading?.focus({ preventScroll: true });
      });
    };
    addEventListener('hashchange', onChange);
    return () => removeEventListener('hashchange', onChange);
  }, []);
  return hash;
}

function Workspace({ backend, session, published }: { backend: Backend; session: Extract<Session, { state: 'signed-in' }>; published: string[] }) {
  const hash = useHash();
  const { teacher } = session;
  const [drafts, setDrafts] = useState<Draft[] | null>(null);
  // Lessons the teacher left before their last changes were saved. They stay in this page, and are tried again when opened.
  const [unsaved, setUnsaved] = useState<string[]>([]);
  const [error, setError] = useState('');
  const keep = (draft: Draft) => setDrafts((all) => [...(all ?? []).filter((d) => d.planId !== draft.planId), draft]);
  const isSaved = (planId: string) => setUnsaved((all) => all.filter((id) => id !== planId));

  useEffect(() => {
    if (teacher.status !== 'active') return;
    backend.listDrafts().then(setDrafts, (e) => setError(messageFor(e)));
  }, [backend, teacher.uid, teacher.status]);

  if (teacher.status === 'suspended')
    return (
      <>
        <h1 className="masthead-title">Your account is paused</h1>
        <p className="mt-4 text-lede">Contact the person who invited you.</p>
      </>
    );
  if (error) return <p className="field-error" role="alert"><Icon name="alert" />{error}</p>;
  if (!drafts) return <p role="status">Opening your lessons</p>;

  const plan = hash.startsWith('write-') ? plannedLessons.find((p) => p.id === hash.slice(6)) : undefined;
  if (plan)
    return (
      <Editor key={plan.id} backend={backend} plan={plan} initial={drafts.find((d) => d.planId === plan.id) ?? newDraft(plan.id)}
        unsaved={unsaved.includes(plan.id)}
        onSaved={(saved) => {
          keep(saved);
          isSaved(plan.id);
        }}
        onLeave={(draft, saving) => {
          keep(draft);
          void saving.then((saved) => saved ? isSaved(plan.id) : setUnsaved((all) => [...all.filter((id) => id !== plan.id), plan.id]));
        }} />
    );
  return <Lessons teacher={teacher} drafts={drafts} unsaved={unsaved} published={published} />;
}

const Welcome = () => (
  <>
    <h1 className="masthead-title">Help build these lessons</h1>
    <ol className="mt-6 list-decimal space-y-2 pl-6 text-body">
      <li>Ask for an invitation, and tell us what you do.</li>
      <li>A person checks each request. If you're approved, we email you a code.</li>
      <li>Create your account with that code and start writing.</li>
    </ol>
    <p className="mt-4 text-body">Someone else checks every lesson before it's published.</p>
    <div className="mt-6 flex flex-wrap gap-3">
      <a className="btn" href="#request">Ask for an invitation</a>
      <a className="btn btn-ghost" href="#join">I have a code</a>
      <a className="btn btn-ghost" href="#login">Log in</a>
    </div>
  </>
);

function SignedOut({ backend }: { backend: Backend }) {
  const hash = useHash();
  return (
    <div className="max-w-[36rem]">
      {hash === 'login' ? <LogIn backend={backend} /> : hash === 'join' ? <Join backend={backend} /> : hash.startsWith('request') ? <RequestInvite backend={backend} level={levels.find((l) => hash === `request-${l.id}`)} /> : <Welcome />}
    </div>
  );
}

function ApproverPages({ backend, published, exams }: { backend: Backend; published: string[]; exams: ExamName[] }) {
  const onNumbers = useHash() === 'numbers';
  const link = (href: string, label: string, current: boolean) => <a className={current ? 'btn' : 'btn btn-ghost'} href={href} aria-current={current ? 'page' : undefined}>{label}</a>;
  return (
    <>
      <nav className="mb-8 flex flex-wrap gap-3" aria-label="Approver pages">
        {link('#approve', 'Approve teachers', !onNumbers)}
        {link('#numbers', 'Lesson and exam numbers', onNumbers)}
      </nav>
      {onNumbers ? <Numbers backend={backend} published={published} exams={exams} /> : <Approvals backend={backend} />}
    </>
  );
}

export function App({ backend, published, exams }: { backend: Backend; published: string[]; exams: ExamName[] }) {
  const [session, setSession] = useState<Session>({ state: 'loading' });
  const [logOutError, setLogOutError] = useState('');
  useEffect(() => backend.watchSession(setSession), [backend]);
  // Shown even if someone is logged in, because the link may be for another person who shares this device.
  const loginToken = useHash().match(/^enter-(.+)$/)?.[1];
  // Someone on a shared computer must know if they are still logged in.
  const logOut = () => backend.logOut().then(() => setLogOutError(''), (e) => setLogOutError(messageFor(e)));
  const loggedIn = session.state !== 'loading' && session.state !== 'signed-out';

  return (
    <>
      {isDemo && (
        <div className="notice notice-info mb-8" role="note">
          <Icon name="info" />
          <div>
            <p><strong>Preview.</strong> Nothing is sent, and it all goes when you close this tab. To try it: ask for an invitation, approve it in the approval list, then join with the code you see there. The approver can also see how often lessons and exams are used.</p>
            {session.state !== 'approver' && <button type="button" className="link mt-1 py-1.5" onClick={() => void backend.askForLink('approver@example.com')}>Open the approval list</button>}
          </div>
        </div>
      )}
      {loginToken && <div className="max-w-[36rem]"><Enter key={loginToken} backend={backend} token={loginToken} /></div>}
      {!loginToken && (
        <>
          {loggedIn && <p className="mb-6 text-right text-ui"><button type="button" className="link py-2" onClick={() => void logOut()}>Log out</button></p>}
          {loggedIn && logOutError && <p className="field-error mb-6" role="alert"><Icon name="alert" />You're still logged in. {logOutError}</p>}
          {session.state === 'loading' && <p role="status">Opening</p>}
          {session.state === 'signed-out' && <SignedOut backend={backend} />}
          {session.state === 'needs-invite' && <div className="max-w-[36rem]"><NeedsInvite backend={backend} email={session.email} /></div>}
          {session.state === 'approver' && <ApproverPages backend={backend} published={published} exams={exams} />}
          {session.state === 'signed-in' && <Workspace backend={backend} session={session} published={published} />}
        </>
      )}
    </>
  );
}

import { useEffect, useState } from 'react';
import { isDemo } from '../config/site';
import { plannedLessons } from '../curriculum/catalogue';
import { levels } from '../curriculum/levels';
import { Join, LogIn, NeedsInvite, RequestInvite, ResetPassword } from './Account';
import type { Backend, Draft, Session } from './backend/types';
import { Editor, newDraft } from './Editor';
import { Lessons } from './Lessons';
import { Icon, messageFor } from './ui';

function useHash() {
  const [hash, setHash] = useState(location.hash.slice(1));
  useEffect(() => {
    const onChange = () => {
      setHash(location.hash.slice(1));
      scrollTo(0, 0);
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
  const [error, setError] = useState('');

  useEffect(() => {
    if (teacher.status !== 'active') return;
    backend.listDrafts().then(setDrafts, (e) => setError(messageFor(e)));
  }, [backend, teacher.uid, teacher.status]);

  if (teacher.status === 'pending')
    return (
      <>
        <h1 className="masthead-title">We're checking your account</h1>
        <p className="mt-4 max-w-[55ch] text-lede">Thank you for joining, {teacher.name}. A person checks each new teacher. This page opens by itself once you're approved.</p>
      </>
    );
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
        onSaved={(saved) => setDrafts((all) => [...(all ?? []).filter((d) => d.planId !== saved.planId), saved])} />
    );
  return <Lessons teacher={teacher} drafts={drafts} published={published} />;
}

function SignedOut({ backend }: { backend: Backend }) {
  const hash = useHash();
  return (
    <div className="max-w-[36rem]">
      {hash === 'login' ? <LogIn backend={backend} /> : hash.startsWith('request') ? <RequestInvite backend={backend} level={levels.find((l) => hash === `request-${l.id}`)} /> : hash === 'reset' ? <ResetPassword backend={backend} /> : <Join backend={backend} />}
    </div>
  );
}

export function App({ backend, published }: { backend: Backend; published: string[] }) {
  const [session, setSession] = useState<Session>({ state: 'loading' });
  useEffect(() => backend.watchSession(setSession), [backend]);
  const loggedIn = session.state === 'signed-in' || session.state === 'needs-invite';

  return (
    <>
      {isDemo && (
        <div className="notice notice-info mb-8" role="note"><Icon name="info" /><p><strong>Preview.</strong> Use the code WELCOME-2026 to join straight away, or APPROVAL-2026 to see manual approval. Any email and password work, and nothing is sent or kept.</p></div>
      )}
      {loggedIn && <p className="mb-6 text-right text-ui"><button type="button" className="link py-2" onClick={() => void backend.logOut()}>Log out</button></p>}
      {session.state === 'loading' && <p role="status">Opening</p>}
      {session.state === 'signed-out' && <SignedOut backend={backend} />}
      {session.state === 'needs-invite' && <div className="max-w-[36rem]"><NeedsInvite backend={backend} email={session.email} /></div>}
      {session.state === 'signed-in' && <Workspace backend={backend} session={session} published={published} />}
    </>
  );
}

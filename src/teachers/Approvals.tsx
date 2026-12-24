import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { site } from '../config/site';
import { showCode, type Approvals as ApprovalActions, type Backend, type Invite, type InviteRequest, type ResetLink, type ResetRequest } from './backend/types';
import { Icon, messageFor } from './ui';

const roles: Record<InviteRequest['role'], string> = {
  teacher: 'Teaches now',
  'retired-teacher': 'Retired teacher',
  reviewer: 'Reviews or supervises lessons',
  specialist: 'Subject or curriculum specialist',
  other: 'Other work in education',
};
const day = (time: number) => new Date(time).toLocaleDateString('en-PH', { day: 'numeric', month: 'long' });

function letterFor({ code, name, email, expiresAt }: Invite) {
  const join = new URL('#join', location.href);
  const body = `Hello ${name},\n\nYour request to help with ${site.name} is approved.\n\nYour invitation code: ${showCode(code)}\n\nCreate your account here: ${join}\nUse this email address (${email}). The code works once, until ${day(expiresAt)}. Please don't share it.\n\nThank you!`;
  return `mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent(`Your ${site.name} invitation code`)}&body=${encodeURIComponent(body)}`;
}

function resetLetterFor({ name, email }: ResetRequest, { token, expiresAt }: ResetLink) {
  const link = new URL(`#new-password-${token}`, location.href);
  const until = new Date(expiresAt).toLocaleTimeString('en-PH', { hour: 'numeric', minute: '2-digit' });
  const body = `Hello ${name},\n\nYou asked for a new ${site.name} password. Choose one here: ${link}\n\nThe link works once, until ${until}. Please don't share it. If you didn't ask for this, you can ignore it.`;
  return `mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent(`Your new ${site.name} password`)}&body=${encodeURIComponent(body)}`;
}

function List({ title, empty, children }: { title: string; empty: string; children: ReactNode[] }) {
  return (
    <section className="mt-10">
      <h2 className="text-section font-semibold">{title}{children.length > 0 && ` (${children.length})`}</h2>
      {children.length ? <ul className="mt-4 divide-y divide-rule border-y border-rule">{children}</ul> : <p className="mt-3 text-body text-ink-3">{empty}</p>}
    </section>
  );
}

const Row = ({ name, lines, children }: { name: string; lines: string[]; children: ReactNode }) => (
  <li className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 py-4">
    <div className="min-w-0 max-w-[60ch]">
      <h3 className="font-display text-sub font-semibold">{name}</h3>
      {lines.map((line) => <p key={line} className="mt-1 text-ui wrap-anywhere text-ink-2">{line}</p>)}
    </div>
    <div className="flex flex-wrap gap-3">{children}</div>
  </li>
);

export function Approvals({ backend }: { backend: Backend }) {
  const { approvals } = backend;
  const [data, setData] = useState<Awaited<ReturnType<ApprovalActions['list']>> | null>(null);
  /** Links made since this page opened, by teacher. They aren't kept anywhere else. */
  const [links, setLinks] = useState<Record<string, ResetLink>>({});
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(true);

  const run = useCallback(async (action?: Promise<void>) => {
    setBusy(true);
    setError('');
    try {
      await action;
      setData(await approvals.list());
    } catch (e) {
      setError(messageFor(e));
    } finally {
      setBusy(false);
    }
  }, [approvals]);
  useEffect(() => void run(), [run]);

  const button = (label: string, who: string, action: () => Promise<void>, main = false) => (
    <button type="button" className={main ? 'btn' : 'btn btn-ghost'} aria-label={`${label}: ${who}`} disabled={busy} onClick={() => void run(action())}>{label}</button>
  );

  return (
    <>
      <h1 className="masthead-title">Approve teachers</h1>
      <p className="mt-3 max-w-[60ch] text-body">Nobody can create an account until you approve them. Check that you know the person, or can confirm where they teach, before you approve.</p>
      {error && <p className="field-error mt-4" role="alert"><Icon name="alert" />{error}</p>}
      {!data && !error && <p className="mt-8" role="status">Opening the list</p>}
      {data && (
        <>
          <List title="Waiting for approval" empty="No one is waiting.">
            {data.requests.map((r) => (
              <Row key={r.id} name={r.name} lines={[r.email, `${roles[r.role]}. Asked on ${day(r.askedAt)}`, r.interests]}>
                {button('Approve', r.name, () => approvals.approve(r), true)}
                {button('Decline', r.name, () => approvals.decline(r.id))}
              </Row>
            ))}
          </List>
          <List title="Approved, not joined yet" empty="Everyone you approved has joined.">
            {data.invites.map((i) => (
              <Row key={i.code} name={i.name} lines={[i.email, `Code ${showCode(i.code)}. ${i.expiresAt < Date.now() ? 'Expired on' : 'Works until'} ${day(i.expiresAt)}`]}>
                <a className="btn" href={letterFor(i)} aria-label={`Email the code: ${i.name}`}>Email the code</a>
                {button('Cancel code', i.name, () => approvals.cancelInvite(i.code))}
              </Row>
            ))}
          </List>
          <List title="Forgot their password" empty="No one needs a new password.">
            {data.resets.map((r) => (
              <Row key={r.uid} name={r.name} lines={[r.email, `Asked on ${day(r.askedAt)}`, ...(links[r.uid] ? ['The link works for one hour, so send it now.'] : [])]}>
                {links[r.uid] && <a className="btn" href={resetLetterFor(r, links[r.uid])} aria-label={`Email the link: ${r.name}`}>Email the link</a>}
                {button(links[r.uid] ? 'Make a new link' : 'Make a reset link', r.name, async () => {
                  const link = await approvals.makeResetLink(r.uid);
                  setLinks((all) => ({ ...all, [r.uid]: link }));
                }, !links[r.uid])}
              </Row>
            ))}
          </List>
          <List title="Teachers" empty="No one has joined yet.">
            {data.teachers.map((t) => (
              <Row key={t.uid} name={t.name} lines={[t.email, `${t.region}. ${t.status === 'active' ? 'Can write lessons' : 'Paused'}`]}>
                {t.status === 'active' ? button('Pause', t.name, () => approvals.setStatus(t.uid, 'suspended')) : button('Let them write again', t.name, () => approvals.setStatus(t.uid, 'active'))}
              </Row>
            ))}
          </List>
        </>
      )}
    </>
  );
}

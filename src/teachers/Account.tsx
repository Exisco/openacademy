import { useState } from 'react';
import type { Backend, InviteRequest, Profile, TeachingStatus } from './backend/types';
import type { Level } from '../curriculum/levels';
import { isDemo } from '../config/site';
import { Field, Form } from './ui';

const regions = [
  'NCR – National Capital Region', 'CAR – Cordillera Administrative Region', 'Region I – Ilocos Region',
  'Region II – Cagayan Valley', 'Region III – Central Luzon', 'Region IV-A – CALABARZON', 'MIMAROPA Region',
  'Region V – Bicol Region', 'Region VI – Western Visayas', 'NIR – Negros Island Region', 'Region VII – Central Visayas',
  'Region VIII – Eastern Visayas', 'Region IX – Zamboanga Peninsula', 'Region X – Northern Mindanao',
  'Region XI – Davao Region', 'Region XII – SOCCSKSARGEN', 'Region XIII – Caraga', 'BARMM – Bangsamoro',
];

const field = (data: FormData, name: string) => String(data.get(name) ?? '');
const profileFrom = (data: FormData): Profile & { code: string } => ({
  code: field(data, 'code'),
  name: field(data, 'name'),
  region: field(data, 'region'),
  teachingStatus: field(data, 'teachingStatus') as TeachingStatus,
});

const Code = () => (
  <Field label="Invitation code" hint="It's in the email we sent you. Capital letters and dashes don't matter.">
    {(ids) => <input {...ids} className="input" name="code" autoComplete="off" autoCapitalize="characters" spellCheck={false} required />}
  </Field>
);

const Email = ({ hint = "You don't need a DepEd email." }) => (
  <Field label="Personal email" hint={hint}>
    {(ids) => <input {...ids} className="input" name="email" type="email" autoComplete="email" required />}
  </Field>
);

/** Same address as the footer link, which the preview rewrites. A new tab keeps what was typed. */
const PrivacyLink = () => <a className="link" href={document.querySelector<HTMLAnchorElement>('footer a[rel="privacy-policy"]')?.href} target="_blank">Read our privacy notice (opens a new tab)</a>;

function ProfileFields() {
  return (
    <>
      <Field label="Full name">
        {(ids) => <input {...ids} className="input" name="name" autoComplete="name" maxLength={100} required />}
      </Field>
      <fieldset className="space-y-3">
        <legend className="field-label">I am a</legend>
        <div className="flex flex-wrap gap-x-6 gap-y-3">
          {([['public', 'Public school teacher'], ['private', 'Private school teacher'], ['retired', 'Retired teacher']] as const).map(([value, label]) => (
            <label key={value} className="flex gap-3 py-1 text-ui text-ink"><input className="check" type="radio" name="teachingStatus" value={value} required /> {label}</label>
          ))}
        </div>
      </fieldset>
      <Field label="Region">
        {(ids) => (
          <select {...ids} className="select" name="region" required defaultValue="">
            <option value="" disabled>Choose your region</option>
            {regions.map((r) => <option key={r}>{r}</option>)}
          </select>
        )}
      </Field>
      <p className="text-ui text-ink-3">We keep these details to run your account. <PrivacyLink />.</p>
      <label className="flex gap-3 border-t border-rule pt-5 text-ui text-ink-2">
        <input className="check" type="checkbox" name="terms" required />
        <span className="space-y-3">
          <span className="block">I'll share only my own work, with no copied textbook pages and no learner's name, photo or work. I understand this is unpaid and done outside class hours.</span>
          <span className="block">My lessons will be free for anyone to use, share and change with credit to me, under <a className="link" href="https://creativecommons.org/licenses/by-nc-sa/4.0/" target="_blank" rel="noopener">CC BY-NC-SA 4.0 (opens a new tab)</a>. Nobody may sell them.</span>
        </span>
      </label>
    </>
  );
}

export function Join({ backend }: { backend: Backend }) {
  return (
    <>
      <h1 className="masthead-title">Create your account</h1>
      <p className="mt-3 mb-8 text-body">Already have an account? <a className="link" href="#login">Log in</a>. No code yet? <a className="link" href="#request">Ask for an invitation</a>.</p>
      <Form submit="Create my account" action={(data) => backend.signUp({ ...profileFrom(data), email: field(data, 'email') })}>
        <Code />
        <Email hint="Use the address you asked with. The code works only with that one." />
        <ProfileFields />
      </Form>
    </>
  );
}

export function RequestInvite({ backend, level }: { backend: Backend; level?: Level }) {
  const [sent, setSent] = useState(false);
  if (sent)
    return (
      <div role="status">
        <h1 className="masthead-title">Waiting for approval</h1>
        <p className="mt-4 text-lede">{isDemo ? 'This is a preview, so nothing was sent. Your request is now in the approval list above.' : "We got your request. A person reads each one. If you're approved, we'll email you a code to create your account."}</p>
        <p className="mt-6"><a className="btn btn-ghost" href="../">See the lessons</a></p>
      </div>
    );
  return (
    <>
      <h1 className="masthead-title">Ask for an invitation</h1>
      <p className="mt-3 mb-8 max-w-[55ch] text-body">For teachers, reviewers and other education professionals who want to help. We check each request before we send a code. Already have one? <a className="link" href="#join">Create your account</a>.</p>
      <Form submit="Send my request" action={async (data) => {
        await backend.requestInvite({ name: field(data, 'name'), email: field(data, 'email'), role: field(data, 'role') as InviteRequest['role'], interests: field(data, 'interests') });
        setSent(true);
      }}>
        <Field label="Full name">
          {(ids) => <input {...ids} className="input" name="name" autoComplete="name" maxLength={100} required />}
        </Field>
        <Email />
        <Field label="What do you do?">
          {(ids) => (
            <select {...ids} className="select" name="role" required defaultValue="">
              <option value="" disabled>Choose one</option>
              <option value="teacher">I teach now</option>
              <option value="retired-teacher">I'm a retired teacher</option>
              <option value="reviewer">I review or supervise lessons</option>
              <option value="specialist">I'm a subject or curriculum specialist</option>
              <option value="other">Other work in education</option>
            </select>
          )}
        </Field>
        <Field label="Which grades or subjects can you help with?" hint="For example: Grade 2 Filipino, or checking Grade 5 Mathematics.">
          {(ids) => <textarea {...ids} className="textarea" name="interests" maxLength={500} rows={3} defaultValue={level && `${level.name}: `} required />}
        </Field>
        <p className="text-ui text-ink-3">We use these details only to answer you about Mulat. <PrivacyLink />.</p>
      </Form>
    </>
  );
}

export function NeedsInvite({ backend, email }: { backend: Backend; email: string }) {
  return (
    <>
      <h1 className="masthead-title">Enter your invitation code</h1>
      <p className="mt-3 mb-8 text-body">You're logged in as {email}, but this account hasn't used an invitation code yet.</p>
      <Form submit="Finish joining" action={(data) => backend.signUp({ ...profileFrom(data), email })}>
        <Code />
        <ProfileFields />
      </Form>
    </>
  );
}

export function LogIn({ backend }: { backend: Backend }) {
  const [sentTo, setSentTo] = useState('');
  if (sentTo)
    return (
      <div role="status">
        <h1 className="masthead-title">Check your email</h1>
        <p className="mt-4 text-body">If {sentTo} has an account, we've sent it a login link. It works once, for 15 minutes.</p>
        <p className="mt-3 text-body">Nothing after a few minutes? Check your spam folder, then <button type="button" className="link" onClick={() => setSentTo('')}>ask again</button>. We send one link a minute at most.</p>
      </div>
    );
  return (
    <>
      <h1 className="masthead-title">Log in</h1>
      <p className="mt-3 mb-8 text-body">There's no password. We email you a link that logs you in.</p>
      <Form submit="Email me a login link" action={async (data) => { await backend.askForLink(field(data, 'email')); setSentTo(field(data, 'email')); }}>
        <Field label="Email">{(ids) => <input {...ids} className="input" name="email" type="email" autoComplete="email" required />}</Field>
      </Form>
      <p className="mt-6 text-body">New here? <a className="link" href="#join">Create an account with your code</a>, or <a className="link" href="#request">ask for one</a>.</p>
    </>
  );
}

/** Opened from the emailed link. It waits for a press, because some mail apps open every link to check it, which would use this one up. */
export function Enter({ backend, token }: { backend: Backend; token: string }) {
  return (
    <>
      <h1 className="masthead-title">Welcome back</h1>
      <p className="mt-3 mb-8 text-body">On a shared phone or computer, log out when you finish.</p>
      {/* A used link must not stay in the address, where going back would open it again. */}
      <Form submit="Log in" action={async () => { await backend.logIn(token); location.replace('#'); }}>{null}</Form>
      <p className="mt-6 text-ui"><a className="link" href="#login">Get a new link</a></p>
    </>
  );
}

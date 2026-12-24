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

const PasswordField = () => (
  <Field label="Password" hint="At least 8 characters.">
    {(ids) => <input {...ids} className="input" name="password" type="password" autoComplete="new-password" minLength={8} maxLength={128} required />}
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
        <span>I'll share only my own work, with no copied textbook pages and no learner's name, photo or work. I understand this is unpaid and done outside class hours.</span>
      </label>
    </>
  );
}

export function Join({ backend }: { backend: Backend }) {
  return (
    <>
      <h1 className="masthead-title">Create your account</h1>
      <p className="mt-3 mb-8 text-body">Already have an account? <a className="link" href="#login">Log in</a>. No code yet? <a className="link" href="#request">Ask for an invitation</a>.</p>
      <Form submit="Create my account" action={(data) => backend.signUp({ ...profileFrom(data), email: field(data, 'email'), password: field(data, 'password') })}>
        <Code />
        <Email hint="Use the address you asked with. The code works only with that one." />
        <PasswordField />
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
        <p className="text-ui text-ink-3">We use these details only to answer you about OpenAcademy. <PrivacyLink />.</p>
      </Form>
    </>
  );
}

export function NeedsInvite({ backend, email }: { backend: Backend; email: string }) {
  return (
    <>
      <h1 className="masthead-title">Enter your invitation code</h1>
      <p className="mt-3 mb-8 text-body">You're logged in as {email}, but this account hasn't used an invitation code yet.</p>
      <Form submit="Finish joining" action={(data) => backend.useInvite(profileFrom(data))}>
        <Code />
        <ProfileFields />
      </Form>
    </>
  );
}

export function LogIn({ backend }: { backend: Backend }) {
  return (
    <>
      <h1 className="masthead-title">Log in</h1>
      <p className="mt-3 mb-8 text-body">New here? <a className="link" href="#join">Create an account with your code</a>, or <a className="link" href="#request">ask for one</a>.</p>
      <Form submit="Log in" action={(data) => backend.logIn(field(data, 'email'), field(data, 'password'))}>
        <Field label="Email">{(ids) => <input {...ids} className="input" name="email" type="email" autoComplete="email" required />}</Field>
        <Field label="Password">{(ids) => <input {...ids} className="input" name="password" type="password" autoComplete="current-password" required />}</Field>
      </Form>
      <p className="mt-6 text-ui"><a className="link" href="#reset">I forgot my password</a></p>
    </>
  );
}

export function ResetPassword({ backend }: { backend: Backend }) {
  const [sent, setSent] = useState(false);
  return (
    <>
      <h1 className="masthead-title">Reset your password</h1>
      {sent ? (
        <p className="mt-4 text-body" role="status">We got your request. If that email has an account, one of our approvers will email you a link. A person sends it, so it can take a while. It works for one hour after they send it, so check your spam folder too. <a className="link" href="#login">Back to log in</a></p>
      ) : (
        <div className="mt-8">
          <Form submit="Ask for a reset link" action={async (data) => { await backend.askForReset(field(data, 'email')); setSent(true); }}>
            <Field label="Email">{(ids) => <input {...ids} className="input" name="email" type="email" autoComplete="email" required />}</Field>
          </Form>
        </div>
      )}
    </>
  );
}

/** Opened from the link that an approver sends. */
export function NewPassword({ backend, token }: { backend: Backend; token: string }) {
  const [saved, setSaved] = useState(false);
  if (saved)
    return (
      <div role="status">
        <h1 className="masthead-title">Your new password is saved</h1>
        <p className="mt-4 text-body">You're logged out everywhere. Log in with your new password.</p>
        <p className="mt-6"><a className="btn" href="#login">Log in</a></p>
      </div>
    );
  return (
    <>
      <h1 className="masthead-title">Choose a new password</h1>
      <p className="mt-3 mb-8 text-body">Link not working? <a className="link" href="#reset">Ask for a new one</a>.</p>
      <Form submit="Save my new password" action={async (data) => { await backend.setPassword(token, field(data, 'password')); setSaved(true); }}>
        <PasswordField />
      </Form>
    </>
  );
}

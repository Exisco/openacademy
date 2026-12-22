import { useState } from 'react';
import type { Backend, Profile, TeachingStatus } from './backend/types';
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
  <Field label="Invitation code" hint="It's in the message we sent you. Capital letters and dashes don't matter.">
    {(ids) => <input {...ids} className="input" name="code" autoComplete="off" autoCapitalize="characters" spellCheck={false} required />}
  </Field>
);

const Email = () => (
  <Field label="Personal email" hint="You don't need a DepEd email.">
    {(ids) => <input {...ids} className="input" name="email" type="email" autoComplete="email" required />}
  </Field>
);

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
      <h1 className="masthead-title">Join as a teacher</h1>
      <p className="mt-3 mb-8 text-body">Already have an account? <a className="link" href="#login">Log in</a>.</p>
      <Form submit="Create my account" action={(data) => backend.signUp({ ...profileFrom(data), email: field(data, 'email'), password: field(data, 'password') })}>
        <Code />
        <Email />
        <Field label="Password" hint="At least 8 characters.">
          {(ids) => <input {...ids} className="input" name="password" type="password" autoComplete="new-password" minLength={8} required />}
        </Field>
        <ProfileFields />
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
      <p className="mt-3 mb-8 text-body">New here? <a className="link" href="#join">Join with your invitation code</a>.</p>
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
        <p className="mt-4 text-body" role="status">If that email has an account, a reset link is on its way. Check your spam folder too. <a className="link" href="#login">Back to log in</a></p>
      ) : (
        <div className="mt-8">
          <Form submit="Send me a reset link" action={async (data) => { await backend.resetPassword(field(data, 'email')); setSent(true); }}>
            <Field label="Email">{(ids) => <input {...ids} className="input" name="email" type="email" autoComplete="email" required />}</Field>
          </Form>
        </div>
      )}
    </>
  );
}

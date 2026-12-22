import { useId, useState, type SubmitEvent, type ReactNode } from 'react';
import { icons, type IconName } from '../components/icons';
import { FriendlyError } from './backend/types';

export function Icon({ name, className = '' }: { name: IconName; className?: string }) {
  const icon = icons[name];
  return <svg className={`icon ${className}`} viewBox={icon.viewBox} aria-hidden="true" dangerouslySetInnerHTML={{ __html: icon.body }} />;
}

export function Field({ label, hint, children }: { label: string; hint?: string; children: (ids: { id: string; 'aria-describedby'?: string }) => ReactNode }) {
  const id = useId();
  return (
    <div className="space-y-2">
      <label className="field-label" htmlFor={id}>{label}</label>
      {children({ id, 'aria-describedby': hint ? `${id}-hint` : undefined })}
      {hint && <p className="field-hint" id={`${id}-hint`}>{hint}</p>}
    </div>
  );
}

export const messageFor = (error: unknown) => {
  if (error instanceof FriendlyError) return error.message;
  console.error(error);
  return 'Something went wrong on our side. Please try again.';
};

/** A form that locks while it sends and shows what went wrong next to the button. */
export function Form({ action, submit, children }: { action: (data: FormData) => Promise<void>; submit: string; children: ReactNode }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function onSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      await action(new FormData(event.currentTarget));
    } catch (e) {
      setError(messageFor(e));
    } finally {
      setBusy(false);
    }
  }
  return (
    <form className="grid gap-6" onSubmit={onSubmit}>
      {children}
      {error && <p className="field-error" role="alert"><Icon name="alert" />{error}</p>}
      <div><button className="btn" type="submit" disabled={busy} aria-busy={busy}>{busy ? 'Please wait' : submit}</button></div>
    </form>
  );
}

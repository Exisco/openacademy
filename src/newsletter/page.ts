import { dateIn, isPauseEnd, longestPause, usualPause } from './pause';

/** The page /new-lessons/. It has several parts and shows one, such as the form, "check your inbox", the confirm button or the pause. */
type Problem = 'agree' | 'day' | 'link' | 'grades' | 'email' | 'old' | 'many' | 'locked' | 'full' | 'changes' | 'stopped' | 'offline' | 'other';
const known: Record<number, Problem> = { 400: 'email', 409: 'stopped', 410: 'old', 423: 'locked', 429: 'many', 503: 'full' };

export function start(root: HTMLElement | null) {
  if (!root) return; // Not open yet.
  const { language, busy } = root.dataset;
  const problems = JSON.parse(root.dataset.problems!) as Record<Problem, string>;
  const parts = [...root.querySelectorAll<HTMLElement>('[data-part]')];
  const part = <T extends HTMLElement>(name: string) => parts.find((each) => each.dataset.part === name) as T;
  const ask = part<HTMLFormElement>('ask');
  const confirm = part<HTMLFormElement>('confirm');
  const pause = part<HTMLFormElement>('pause');
  const until = pause.querySelector<HTMLInputElement>('[name=until]')!;
  const agree = ask.querySelector<HTMLInputElement>('[name=agree]')!;
  const email = ask.querySelector<HTMLInputElement>('[name=email]')!;
  /** The pause has its own words for these, because the others are about signing up. */
  const pauseProblems: Partial<Record<Problem, Problem>> = { old: 'link', email: 'day', locked: 'changes', full: 'changes' };

  function show(name: string) {
    for (const each of parts) each.hidden = each.dataset.part !== name;
    part(name).querySelector<HTMLElement>('h2[tabindex]')?.focus();
  }
  function say(form: HTMLElement, problem?: Problem) {
    const line = form.querySelector<HTMLElement>('[data-problem]')!;
    line.hidden = !problem;
    line.textContent = problem ? problems[problem] : '';
    if (form === ask) email.setAttribute('aria-invalid', String(problem === 'email'));
  }
  /** Back to the form, for a link that can't help any more. */
  function askAgain(problem: Problem) {
    show('ask');
    say(ask, problem);
    // This part has no heading for `show` to focus, and the button that had the focus is gone.
    ask.querySelector<HTMLElement>('[name=grades]')!.focus();
  }
  /** Sends one request, with the button locked meanwhile. Undefined if it arrived. */
  async function send(form: HTMLFormElement, things: 'subscription-requests' | 'subscriptions' | 'pauses', body: object, { method = 'POST', button = form.querySelector<HTMLButtonElement>('[type=submit]')! } = {}): Promise<Problem | undefined> {
    const words = [...button.childNodes];
    button.disabled = true;
    button.ariaBusy = 'true';
    button.textContent = busy!;
    try {
      const answer = await fetch(`/api/${things}`, { method, body: JSON.stringify(body), credentials: 'omit' });
      return answer.ok ? undefined : (known[answer.status] ?? 'other');
    } catch {
      return 'offline';
    } finally {
      button.disabled = false;
      button.ariaBusy = null;
      button.replaceChildren(...words);
    }
  }

  ask.addEventListener('submit', async (event) => {
    event.preventDefault();
    const grades = new FormData(ask).getAll('grades');
    const problem = !grades.length ? 'grades' : !email.value.trim() || !email.validity.valid ? 'email' : !agree.checked ? 'agree' : undefined;
    say(ask, problem);
    if (problem === 'agree') return agree.focus();
    if (problem) return problem === 'email' ? email.focus() : ask.querySelector<HTMLElement>('[name=grades]')!.focus();
    const failed = await send(ask, 'subscription-requests', { email: email.value, grades, language });
    if (failed) say(ask, failed);
    else show('sent');
  });

  let token = '';
  // A button to press, because some mail apps open every link by themselves to check it.
  confirm.addEventListener('submit', async (event) => {
    event.preventDefault();
    say(confirm);
    const failed = await send(confirm, 'subscriptions', { token });
    if (failed && failed !== 'old') return say(confirm, failed);
    // It holds the email address, so it leaves the address bar once it is used. Until then, a reload or another language needs it there.
    history.replaceState(null, '', location.pathname);
    if (!failed) return show('done');
    askAgain(failed);
  });

  let link = '';
  until.min = dateIn(1);
  until.max = dateIn(longestPause);
  until.value = dateIn(usualPause);
  pause.addEventListener('submit', async (event) => {
    event.preventDefault();
    // Pressing Enter in the date gives the first button, which pauses.
    const button = event.submitter as HTMLButtonElement;
    const resumes = button.value === 'resume';
    const date = until.value;
    const wrong = !resumes && !isPauseEnd(date);
    say(pause, wrong ? 'day' : undefined);
    until.setAttribute('aria-invalid', String(wrong));
    if (wrong) return until.focus();
    const others = [...pause.querySelectorAll('button')].filter((each) => each !== button);
    for (const other of others) other.disabled = true;
    const failed = await send(pause, 'pauses', resumes ? { link } : { link, until: date }, { method: resumes ? 'DELETE' : 'POST', button });
    for (const other of others) other.disabled = false;
    if (failed && failed !== 'stopped') return say(pause, pauseProblems[failed] ?? failed);
    // Whoever has the link can pause the emails, so it leaves the address bar.
    history.replaceState(null, '', location.pathname);
    if (failed) return askAgain(failed);
    if (resumes) return show('resumed');
    const words = part('paused').querySelector<HTMLElement>('[data-words]')!;
    words.textContent = words.dataset.words!.replace('{date}', new Intl.DateTimeFormat(language === 'en' ? 'en-GB' : language, { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(date)));
    show('paused');
  });

  /** "#grade-2" ticks that grade. "#confirm-…" and "#pause-…" are links in our emails. */
  function readAddress() {
    const mark = location.hash.slice(1);
    if (mark.startsWith('pause-')) {
      link = mark.slice('pause-'.length);
      return show('pause');
    }
    if (!mark.startsWith('confirm-')) {
      const box = [...ask.querySelectorAll<HTMLInputElement>('[name=grades]')].find(({ value }) => value === mark);
      if (box) box.checked = true;
      return;
    }
    token = mark.slice('confirm-'.length);
    show('confirm');
  }
  addEventListener('hashchange', readAddress);
  readAddress();
  // Locked until now, because without this script the browser would send the form by itself.
  ask.querySelector<HTMLButtonElement>('[type=submit]')!.disabled = false;
}

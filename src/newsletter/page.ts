/** The form at /new-lessons/. It has four parts and shows one: the form, "check your inbox", the confirm button, and "you're on the list". */
type Problem = 'grades' | 'email' | 'old' | 'many' | 'locked' | 'full' | 'offline' | 'other';
const known: Record<number, Problem> = { 400: 'email', 410: 'old', 423: 'locked', 429: 'many', 503: 'full' };

export function start(root: HTMLElement | null) {
  if (!root) return; // Not open yet.
  const { language, busy } = root.dataset;
  const problems = JSON.parse(root.dataset.problems!) as Record<Problem, string>;
  const parts = [...root.querySelectorAll<HTMLElement>('[data-part]')];
  const part = <T extends HTMLElement>(name: string) => parts.find((each) => each.dataset.part === name) as T;
  const ask = part<HTMLFormElement>('ask');
  const confirm = part<HTMLFormElement>('confirm');
  const email = ask.querySelector<HTMLInputElement>('[name=email]')!;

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
  /** Sends one request, with the button locked meanwhile. Undefined if it arrived. */
  async function send(form: HTMLFormElement, things: 'subscription-requests' | 'subscriptions', body: object): Promise<Problem | undefined> {
    const button = form.querySelector<HTMLButtonElement>('[type=submit]')!;
    const words = [...button.childNodes];
    button.disabled = true;
    button.ariaBusy = 'true';
    button.textContent = busy!;
    try {
      const answer = await fetch(`/api/${things}`, { method: 'POST', body: JSON.stringify(body), credentials: 'omit' });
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
    const problem = !grades.length ? 'grades' : !email.value.trim() || !email.validity.valid ? 'email' : undefined;
    say(ask, problem);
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
    show('ask');
    say(ask, failed);
    // This part has no heading for `show` to focus, and the button that had the focus is gone.
    ask.querySelector<HTMLElement>('[name=grades]')!.focus();
  });

  /** "#grade-2" ticks that grade, and "#confirm-…" is the link in our email. */
  function readAddress() {
    const mark = location.hash.slice(1);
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

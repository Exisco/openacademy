/** The form in RateForm.astro. It says thank you only once the server has the score. It opens again on the next visit, because families and schools share devices. */
import { remember } from './asked';
import { sendRating } from './count';
import { isRating } from './feedback';

const form = document.querySelector<HTMLFormElement>('#rate-form')!;
const thanks = document.querySelector<HTMLElement>('#rate-thanks')!;
const button = form.querySelector('button')!;
const sending = form.querySelector<HTMLElement>('#rate-sending')!;
const problem = form.querySelector<HTMLElement>('#rate-problem')!;

const share = thanks.querySelector<HTMLElement>('#rate-share')!;
const copy = share.querySelector<HTMLButtonElement>('[data-copy]')!;
copy.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(copy.dataset.copy!);
    share.querySelector<HTMLElement>('[data-copied]')!.hidden = false;
  } catch {
    // The address stands under the button, so it can still be copied by hand.
  }
});

// Off in the page itself, so that nothing happens if this script never arrives.
button.disabled = false;
form.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (button.ariaDisabled === 'true') return;
  const chosen = new FormData(form);
  const rating = { who: chosen.get('who'), score: Number(chosen.get('score') ?? NaN) };
  if (!isRating(rating)) return;
  problem.hidden = true;
  sending.hidden = false;
  button.ariaDisabled = 'true';
  const arrived = await sendRating(rating);
  button.ariaDisabled = null;
  sending.hidden = true;
  if (!arrived) {
    problem.hidden = false;
    return;
  }
  remember('rated');
  // The card at the end of a lesson goes away, also if its window was closed meanwhile.
  dispatchEvent(new Event('rated'));
  // Asking someone who is unhappy to share would be rude, and asking before the score would sway it.
  share.hidden = rating.score < 9;
  for (const title of share.querySelectorAll<HTMLElement>('[data-share]')) title.hidden = title.dataset.share !== rating.who;
  form.hidden = true;
  thanks.hidden = false;
  thanks.focus();
});

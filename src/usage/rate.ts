/** The form on /rate-mulat/. It says thank you only once the server has the score. It opens again on the next visit, because families and schools share devices. */
import { remember } from './asked';
import { sendRating } from './count';
import { isRating } from './feedback';

const form = document.querySelector<HTMLFormElement>('#rate-form')!;
const thanks = document.querySelector<HTMLElement>('#rate-thanks')!;
const button = form.querySelector('button')!;
const sending = form.querySelector<HTMLElement>('#rate-sending')!;
const problem = form.querySelector<HTMLElement>('#rate-problem')!;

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
  form.hidden = true;
  thanks.hidden = false;
  thanks.focus();
});

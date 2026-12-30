/** The form on /rate-mulat/. It says thank you only once the server has the score. */
import { isWaiting, remember } from './asked';
import { sendRating } from './count';
import { isRating } from './feedback';

const form = document.querySelector<HTMLFormElement>('#rate-form')!;
const thanks = document.querySelector<HTMLElement>('#rate-thanks')!;
const button = form.querySelector('button')!;
const problem = form.querySelector<HTMLElement>('#rate-problem')!;

const sayThanks = () => {
  form.hidden = true;
  thanks.hidden = false;
};

if (isWaiting('rated')) sayThanks();
// Off in the page itself, so that nothing happens if this script never arrives.
button.disabled = false;
form.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (button.ariaDisabled === 'true') return;
  const chosen = new FormData(form);
  const rating = { who: chosen.get('who'), score: Number(chosen.get('score') ?? NaN) };
  if (!isRating(rating)) return;
  problem.hidden = true;
  button.ariaDisabled = 'true';
  const arrived = await sendRating(rating);
  button.ariaDisabled = null;
  if (!arrived) {
    problem.hidden = false;
    return;
  }
  remember('rated');
  sayThanks();
  thanks.focus();
});

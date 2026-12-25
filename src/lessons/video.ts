/**
 * Puts YouTube's player in the place of the button, once someone taps it. The player goes away again when the
 * child opens another step or taps Listen, because a hidden player would go on talking.
 */
import { quiet, stopListening } from './listen';

const video = document.querySelector<HTMLElement>('[data-video]')!;
const screen = video.querySelector<HTMLElement>('.lesson-screen')!;
const button = screen.querySelector('button')!;

button.addEventListener('click', () => {
  stopListening();
  const player = document.createElement('iframe');
  const settings = new URLSearchParams({ autoplay: '1', playsinline: '1', rel: '0', hl: video.dataset.language! });
  // YouTube's address that keeps no cookies until the video plays. public/_headers allows this one only.
  player.src = `https://www.youtube-nocookie.com/embed/${video.dataset.video}?${settings}`;
  player.title = video.dataset.title!;
  player.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture';
  // YouTube refuses to play (error 153) if it can't see which site asks.
  player.referrerPolicy = 'strict-origin-when-cross-origin';
  screen.replaceChildren(player);
  player.focus();
});
document.addEventListener(quiet, () => {
  if (!button.isConnected) screen.replaceChildren(button);
});
video.hidden = false;

/**
 * A lesson's video. The player goes away again when the child opens another step or taps Listen,
 * because a hidden player would go on talking.
 */
import { quiet, stopListening } from './listen';
import { playOnTap } from './player';

const close = playOnTap(document.querySelector<HTMLElement>('[data-video]')!, stopListening);
document.addEventListener(quiet, close);

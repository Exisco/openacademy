import { who, write } from './kit.mjs';

const stars = [[90, 470], [205, 590], [330, 480], [470, 560], [610, 470], [960, 480], [1010, 640], [80, 720]];
const moon = `<circle cx="715" cy="745" r="185" fill="#fff3c4" opacity="0.18"/><g stroke="#0c1b33" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"><circle cx="715" cy="745" r="140" fill="#ffe58a"/><path d="M660 790q50 44 104 0" fill="none"/></g>
<circle cx="668" cy="730" r="12" fill="#0c1b33"/><circle cx="756" cy="730" r="12" fill="#0c1b33"/><circle cx="636" cy="772" r="17" fill="#f6b86a"/><circle cx="790" cy="772" r="17" fill="#f6b86a"/>`;
// A bangka, long enough for two, in front of those who sit in it.
const boat = `<g stroke="#0c1b33" stroke-width="11" stroke-linejoin="round" stroke-linecap="round"><path d="M120 850Q540 905 960 850Q920 1000 790 1000H290Q160 1000 120 850z" fill="#c08a57"/><path d="M168 915Q540 960 912 915" fill="none"/></g>`;
const wave = (y) => `M0 ${y}${'q45-26 90 0t90 0'.repeat(6)}`;

export default {
  art: `<rect width="1080" height="1100" fill="#24386b"/>${stars.map(([x, y]) => `<path d="M${x} ${y - 13}v26M${x - 13} ${y}h26" stroke="#fff3c4" stroke-width="6" stroke-linecap="round"/>`).join('')}
${moon}${who('woman', 370, 1010, 5.6, { moves: [['M9-50l12 9', 'M9-50l15-5']] })}${boat}
<path d="${wave(965)}V1100H0z" fill="#5f9fc9"/><path d="${wave(965)}M0 1035${'q45-26 90 0t90 0'.repeat(6)}" fill="none" stroke="#0c1b33" stroke-width="8"/>
<path d="M660 1000h110M680 1062h70" stroke="#ffe58a" stroke-width="12" stroke-linecap="round"/>
${write('Realidad o', 540, 180, 132, '#fff').art}${write('pantasya?', 540, 312, 132, '#ffd15c').art}${write('Ano ang sasabihin ng anak mo?', 540, 392, 46, '#fff').art}`,
};

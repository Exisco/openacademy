import { cloud, INK, who, write } from './kit.mjs';

// Drawn here, because only the head and neck show, and the one in scenes.ts has a seam at the neck.
const duck = `<g transform="translate(108 135) scale(0.85)" stroke="#0c1b33" stroke-width="12" stroke-linejoin="round" stroke-linecap="round"><path d="M693 900V816A47 47 0 1 1 752 811V900z" fill="#fff"/><path d="M674 765H616q-10 26 21 31h41z" fill="#f08a3c"/><circle cx="703" cy="766" r="4" fill="#0c1b33"/></g>`;

export default {
  subject: 'Pagbasa',
  art: `<rect width="1080" height="1100" fill="#cbe8f8"/>${cloud(330, 560, 5)}${cloud(790, 590, 7)}
<path d="M0 860q270-60 540-10t540-10v260H0z" fill="#b5da97"/><path d="M0 860q270-60 540-10t540-10" fill="none" stroke="${INK}" stroke-width="9"/>
${duck}${who('bush', 875, 1010, 6)}${who('woman', 165, 1020, 5.5, { moves: [['M9-50l12 9', 'M9-50l17-4']] })}${who('child', 415, 1035, 5.5, { moves: [['M9-33l7 13', 'M9-33l15-3']] })}
${write('Nasaan', 540, 180, 142).art}${write('si Bibo?', 540, 316, 142, '#b8281f').art}${write('Anak mo naman ang magbabasa!', 540, 392, 46).art}`,
};

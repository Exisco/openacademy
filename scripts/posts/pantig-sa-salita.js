import { cloud, INK, who, write } from './kit.mjs';

/** Two palms with open fingers that meet, and lines outside the arms, so that it reads as clapping. */
const hand = (side) => `<g transform="scale(${side} 1) translate(13 0) rotate(20)" stroke="#0c1b33" stroke-width="8" stroke-linejoin="round" stroke-linecap="round"><path d="M-15 24Q-20 0-15-32Q-12-42-4-40Q2-48 9-40Q18-42 18-30Q21 0 13 24Q0 34-15 24z" fill="#dfab7f"/><path d="M-4-38L-3-14M9-38L8-14" fill="none" stroke-width="5"/></g>`;
const clap = (x, y, out) => `<g transform="translate(${x} ${y})">${hand(-1)}${hand(1)}<path d="M${-out}-52l-38-24M${-out - 8}-8h-44M${-out} 36l-38 24M${out}-52l38-24M${out + 8}-8h44M${out} 36l38 24" fill="none" stroke="#b8281f" stroke-width="13" stroke-linecap="round"/></g>`;

// The picture gives no number, so it doesn't answer its question.
export default {
  art: `<rect width="1080" height="1100" fill="#fde3b0"/>${cloud(420, 520, 5)}${cloud(850, 540, 6)}
<path d="M0 900q270-50 540-8t540-8v216H0z" fill="#b5da97"/><path d="M0 900q270-50 540-8t540-8" fill="none" stroke="${INK}" stroke-width="9"/>
${who('woman', 205, 1040, 6, { moves: [['M-9-50l-7 18', 'M-9-50l-6 12L-4-40'], ['M9-50l12 9', 'M9-50l6 12L4-40']] })}${who('child', 560, 1050, 6.4, { moves: [['M-9-33l-7 13', 'M-9-33l-6 9L-4-26'], ['M9-33l7 13', 'M9-33l6 9L4-26'], ['M-5-42q5 5 10 0', 'M-6-43q6 11 12 0z']] })}${who('cat', 905, 1040, 5.4)}
${clap(205, 795, 126)}${clap(560, 880, 132)}
${write('Ilang palakpak', 540, 180, 122).art}${write('ang “pusa”?', 540, 316, 136, '#b8281f').art}${write('Subukan ninyo ng anak mo!', 540, 396, 46).art}`,
};

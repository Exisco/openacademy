import { INK, who, write } from './kit.mjs';

// The pencils open to 122 degrees. No paper's corner lies beside them, because it would give the answer
// away. For the same reason, only the question mark is red.
const pencil = (turn, color) => `<g transform="translate(690 912) rotate(${turn}) scale(1.28)" stroke="${INK}" stroke-width="7" stroke-linejoin="round"><path d="M0-15H215V15H0z" fill="${color}"/><path d="M215-15L262 0 215 15z" fill="#f7e2bd"/><path d="M248-5L262 0 248 5z" fill="${INK}"/><path d="M0-15H26V15H0z" fill="#f08a80"/></g>`;

export default {
  subject: 'Math',
  art: `<rect width="1080" height="1100" fill="#bfe4f5"/>
${who('woman', 150, 1130, 6.6)}${who('child', 370, 1110, 6.6, { moves: [['M9-33l7 13', 'M9-33l15-3']] })}
<rect y="940" width="1080" height="160" fill="#c08a57"/><path d="M0 940h1080" stroke="${INK}" stroke-width="9"/>
${pencil(-122, '#ffd15c')}${pencil(0, '#e2574c')}
${write('Acute, right', 540, 182, 138).art}${write('o obtuse', 512, 320, 138).art}${write('?', 836, 320, 138, '#b8281f').art}${write('Itanong mo sa anak mo mamaya.', 540, 398, 46).art}`,
};

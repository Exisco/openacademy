import { INK, who, write } from './kit.mjs';

const grains = [[752, 758], [758, 776], [748, 790], [760, 806], [752, 824], [744, 842], [757, 856], [750, 874], [745, 892], [757, 900]];
const glass = `<g stroke="${INK}" stroke-width="9" stroke-linejoin="round" stroke-linecap="round"><path d="M650 775L672 1002Q673 1010 681 1010H789Q797 1010 798 1002L820 775z" fill="#f4fbfe"/><path d="M664 910L672 1002Q673 1010 681 1010H789Q797 1010 798 1002L806 910z" fill="#bfe4f5"/><ellipse cx="735" cy="910" rx="71" ry="14" fill="#dff3fb"/><path d="M688 940l4 40" stroke="#fff" stroke-width="10"/></g>
${grains.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="#fff"/>`).join('')}`;
const spoon = `<g transform="rotate(16 590 692)" stroke="${INK}" stroke-linecap="round" stroke-linejoin="round"><path d="M578 690L700 712" stroke-width="26"/><path d="M578 690L700 712" stroke="#c9d6dc" stroke-width="10"/><path d="M700 712q8-14 20-10 14-22 32 6 10 2 8 14 -10 20-32 16 -24-4-28-26z" fill="#c9d6dc" stroke-width="8"/><path d="M704 710q22-34 52 8 -26 8-52-8z" fill="#fff" stroke-width="6"/></g>`;
// The jar is open and partly empty. Closed and full, it would answer the question.
const jar = `<g transform="translate(935 1010)" stroke="${INK}" stroke-width="9" stroke-linejoin="round"><path d="M-68 0Q-84 0-82-20L-74-165H74L82-20Q84 0 68 0z" fill="#f4fbfe"/><path d="M-68 0Q-84 0-82-20L-78-96Q-20-122 20-100T78-98L82-20Q84 0 68 0z" fill="#fff"/><ellipse cx="0" cy="-165" rx="74" ry="13" fill="#dff3fb"/><rect x="-56" y="-78" width="112" height="58" rx="10" fill="#fff2c2"/></g>${write('ASIN', 935, 975, 40).art}`;

export default {
  art: `<rect width="1080" height="1100" fill="#d9ccf2"/>
${who('child', 430, 1120, 7.4, { moves: [['M9-33l7 13', 'M9-33l13-22']] })}${who('woman', 170, 1180, 7)}
<rect y="985" width="1080" height="120" fill="#c08a57"/><path d="M0 985h1080" stroke="${INK}" stroke-width="9"/>${glass}${spoon}${jar}
${write('Saan napunta', 540, 180, 128).art}${write('ang asin?', 540, 312, 128, '#5b3a9e').art}${write('Itanong mo sa anak mo mamaya.', 540, 392, 46).art}`,
};

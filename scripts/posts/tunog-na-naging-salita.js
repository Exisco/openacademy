import { INK, who, write } from './kit.mjs';

// The mother taps an old pot with a wooden spoon. Over it is only a question mark, because the word for the sound is the child's
// to find. Short lines show the tap, since a star-shaped burst would look like a firecracker.
const pot = `<g stroke="${INK}" stroke-width="10" stroke-linejoin="round" stroke-linecap="round"><path d="M462 806h-34v44h34M678 846h34v44h-34" fill="none"/><path d="M460 780H680V900Q680 950 630 950H510Q460 950 460 900z" fill="#c9d6dc"/><path d="M444 762H696V792H444z" fill="#dfe8ec"/><path d="M488 826v60" fill="none" stroke="#fff"/></g>`;
const spoon = `<g stroke="${INK}" stroke-linejoin="round" stroke-linecap="round"><path d="M850 824L744 792" fill="none" stroke-width="32"/><path d="M850 824L744 792" fill="none" stroke="#e8b06a" stroke-width="14"/><ellipse cx="722" cy="786" rx="40" ry="25" transform="rotate(16 722 786)" fill="#e8b06a" stroke-width="10"/></g>`;
const hit = `<path d="M716 734l-4-44M758 744l18-40M786 768l38-22" fill="none" stroke="#b8281f" stroke-width="13" stroke-linecap="round"/>`;
const bubble = `<path d="M470 470H650Q690 470 690 510V640Q690 680 650 680H610L640 738L548 680H470Q430 680 430 640V510Q430 470 470 470z" fill="#fff" stroke="${INK}" stroke-width="10" stroke-linejoin="round"/>`;
const ear = `<g stroke="#0c1b33" stroke-width="11"><ellipse cx="290" cy="800" rx="20" ry="28" fill="#e2ad7e"/><path d="M286 790q14 8 2 20" fill="none" stroke-width="7" stroke-linecap="round"/></g>`;

export default {
  art: `<rect width="1080" height="1100" fill="#fff0cd"/>
${ear}${who('child-listening', 190, 1130, 7, { moves: [['M9-33l13-3-5-11', 'M9-33l16-1-2-13']] })}${who('woman', 934, 1150, 7, { flip: true, moves: [['M9-50l12 9', 'M9-50l13 4']] })}
<rect y="950" width="1080" height="150" fill="#c08a57"/><path d="M0 950h1080" stroke="${INK}" stroke-width="9"/>
${pot}${spoon}${hit}${bubble}${write('?', 560, 646, 190, '#b8281f').art}
${write('Paano isulat', 540, 172, 138).art}${write('ang tunog nito?', 540, 306, 118).art}${write('Itanong mo sa anak mo.', 540, 396, 58).art}`,
};

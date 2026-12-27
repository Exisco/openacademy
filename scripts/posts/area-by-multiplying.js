import { INK, who, write } from './kit.mjs';

/** A mat of cloth patches. A smaller square inside each patch would change the count, so only the seams have stitches. */
function mat(rows, across) {
  const colours = ['#e0574c', '#ffd15c', '#6fb35c', '#6f8fc4'];
  const size = 100, left = 540 - (across * size) / 2, top = 640, right = left + across * size, foot = top + rows * size;
  let patches = '', seams = '';
  for (let r = 0; r < rows; r++) for (let c = 0; c < across; c++) patches += `<path d="M${left + c * size} ${top + r * size}h${size}v${size}h${-size}z" fill="${colours[(r + c) % 4]}"/>`;
  for (let c = 1; c < across; c++) seams += `M${left + c * size} ${top + 12}V${foot - 8}`;
  for (let r = 1; r < rows; r++) seams += `M${left + 12} ${top + r * size}H${right - 8}`;
  return `<g stroke="${INK}" stroke-width="12" stroke-linejoin="round">${patches}</g><path d="${seams}" fill="none" stroke="#fff" stroke-width="4" stroke-dasharray="14 11"/>`;
}

export default {
  subject: 'Math',
  art: `<rect width="1080" height="1100" fill="#ffdd75"/><rect y="520" width="1080" height="580" fill="#b23a2a"/><path d="M0 520h1080" stroke="#fff" stroke-width="14"/>
<path d="M0 700H1080M0 890H1080M180 527L60 1100M900 527L1020 1100M540 527V1100" stroke="#a03325" stroke-width="6"/>
${mat(4, 6)}${who('man', 122, 1010, 5)}${who('child', 958, 1010, 5, { flip: true, moves: [['M9-33l7 13', 'M9-33l13-3']] })}
${write('Ilang tagpi?', 540, 190, 142).art}${write('Kaya ba ng anak mo nang', 540, 290, 58).art}${write('hindi isa-isang binibilang?', 540, 360, 58).art}`,
};

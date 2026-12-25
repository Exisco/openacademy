/** The thumbnail of a lesson's video, as a page for a browser to take a picture of. The looks are in scripts/thumbnail/look.css. */
import { getPlannedLesson, getSubject } from '../curriculum/catalogue.ts';
import { getLevel } from '../curriculum/levels.ts';

const escaped = (text: string) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const fonts = [['Figtree', 'figtree-latin'], ['Andika', 'andika-latin-700-normal']];

/** `picture` is HTML for the space under the title. `root` is the repository's file:// address, and `mulat` the drawing of Mulat's face. */
export function thumbnailPage(planId: string, picture: string, root: string, mulat: string): string {
  const plan = getPlannedLesson(planId);
  const level = getLevel(plan.level);
  return `<!doctype html>
<html lang="${plan.language}">
<meta charset="utf-8">
<style>${fonts.map(([name, file]) => `@font-face { font-family: ${name}; font-weight: 600 700; font-display: block; src: url("${root}/src/assets/fonts/${file}.woff2"); }`).join('\n')}</style>
<link rel="stylesheet" href="${root}/scripts/thumbnail/look.css">
<body class="${level.reading}">
<h1>${escaped(plan.title)}</h1>
<main>${picture}</main>
<footer>${escaped(`${level.name} ${getSubject(plan.subject).name}`)}</footer>
<div id="mulat">${mulat}</div>
<script>
  // A long title gets smaller until it fits: on one line if it can stay big, otherwise on two.
  const title = document.querySelector('h1');
  const lines = () => Math.round(title.offsetHeight / parseFloat(getComputedStyle(title).lineHeight));
  const fit = () => {
    for (const [most, smallest] of [[1, 104], [2, 60]])
      for (let size = most === 1 ? 142 : 104; size >= smallest; size -= 2) {
        title.style.fontSize = size + 'px';
        if (lines() <= most && title.scrollWidth <= title.clientWidth) return;
      }
  };
  document.fonts.ready.then(fit);
</script>
`;
}

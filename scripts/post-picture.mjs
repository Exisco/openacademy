// Draws the picture of a lesson's Facebook post, from scripts/posts/<lesson>.js. Usage: npm run post-picture -- <lesson>...
import { writeFileSync } from 'node:fs';
import sharp from 'sharp';
import { drawPost } from './posts/kit.mjs';

for (const id of process.argv.slice(2)) {
  const svg = drawPost(id, (await import(`./posts/${id}.js`)).default);
  const file = new URL(`posts/${id}.png`, import.meta.url);
  // A drawing has few colours, so a palette makes the file much smaller.
  writeFileSync(file, await sharp(Buffer.from(svg)).png({ palette: true, compressionLevel: 9 }).toBuffer());
  console.log(`Saved ${file.pathname}`);
}

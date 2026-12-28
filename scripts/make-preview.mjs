// Builds a clickable copy of the site that works from any folder: every address
// becomes relative and names its index.html. The teacher area runs in demo mode.
import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, posix, relative } from 'node:path';

const out = 'dist-preview';
execFileSync('npx', ['astro', 'build', '--outDir', out], {
  stdio: 'inherit',
  env: { ...process.env, PUBLIC_DEMO: '1' },
});

const about =
  '<meta name="claude:search" content="Preview of the Mulat website: a landing page, lessons by grade to read or print, practice exams with instant marks, and a teacher area with sign-up by approval, lesson drafting and totals of lesson and exam use that runs on sample data.">';

// The preview host refuses names that start with "_". Cloudflare's settings file isn't needed there.
rmSync(`${out}/_headers`);
// Pages such as "[id].astro" give their scripts these names too.
const serveable = (path) => path.replace(/\/_+([^/]+)$/, '/$1');
for (const name of readdirSync(`${out}/assets`)) renameSync(`${out}/assets/${name}`, serveable(`${out}/assets/${name}`));

const files = readdirSync(out, { recursive: true, withFileTypes: true })
  .filter((f) => f.isFile() && /\.(html|css)$/.test(f.name))
  .map((f) => join(f.parentPath, f.name));

for (const file of files) {
  const from = dirname(relative(out, file));
  const toRelative = (address) => {
    const [path, hash] = address.split('#');
    const target = path.endsWith('/') ? `${path}index.html` : serveable(path);
    return posix.relative(`/${from}`, target) + (hash ? `#${hash}` : '');
  };
  const text = readFileSync(file, 'utf8')
    .replace(/((?:href|src|data-voice)=")(\/[^/"][^"]*|\/)(")/g, (_, a, address, b) => a + toRelative(address) + b)
    .replace(/(url\(["']?)(\/[^/"')][^"')]*)/g, (_, a, address) => a + toRelative(address))
  // The sounds of a game are a list in one attribute, where Astro writes a quote as &#34;.
    .replace(/data-sounds="[^"]*"/g, (list) => list.replace(/(&#34;|&quot;)(\/[^&]+)/g, (_, a, address) => a + toRelative(address)));
  const isHome = relative(out, file) === 'index.html';
  writeFileSync(file, isHome ? text.replace('</title>', `</title>${about}`) : text);
}
console.log(`Preview ready in ${out}/`);

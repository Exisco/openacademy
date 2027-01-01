/** Serves the built site with Cloudflare's own server, on this computer, and checks what a visitor gets. */
import { mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { afterAll, beforeAll, expect, it } from 'vitest';
import { unstable_startWorker } from 'wrangler';

let server: Awaited<ReturnType<typeof unstable_startWorker>>;
let site: URL;
/** Stands in for a video of our own, because the site may have none: 5,000 bytes that tell where they are. */
const video = 'dist/videos/test-only.mp4';
/** Finder on a Mac leaves such a file. */
const finder = 'dist/voice/.DS_Store';
beforeAll(async () => {
  writeFileSync(finder, 'test');
  mkdirSync('dist/videos', { recursive: true });
  writeFileSync(video, Uint8Array.from({ length: 5000 }, (_, at) => at % 251));
  server = await unstable_startWorker({ config: 'wrangler.jsonc', dev: { server: { port: 0 }, inspector: false, logLevel: 'error' } });
  site = await server.url;
}, 30_000);
afterAll(async () => {
  rmSync(video, { force: true });
  rmSync(finder, { force: true });
  await server?.dispose();
});

const get = (address: string) => fetch(new URL(address, site), { redirect: 'manual' });
const first = (folder: string) => `/${folder}/${readdirSync(`dist/${folder}`, { withFileTypes: true }).find((f) => f.isDirectory())!.name}/`;
const pages = ['/', '/grade-1/', first('lessons'), first('exams'), '/teachers/'];

it.each([...pages, '/no-such-page/'])('%s has the security settings', async (address) => {
  const { headers } = await get(address);
  const policy = headers.get('content-security-policy');
  for (const rule of ["default-src 'self'", "script-src 'self'", "connect-src 'self'", 'frame-src https://www.youtube-nocookie.com', "object-src 'none'", "base-uri 'none'", "form-action 'self'", "frame-ancestors 'none'"])
    expect(policy?.split('; ')).toContain(rule);
  expect(headers.get('x-content-type-options')).toBe('nosniff');
  expect(headers.get('referrer-policy')).toBe('strict-origin-when-cross-origin');
  expect(headers.get('set-cookie')).toBeNull();
});

it.each(pages)('%s opens', async (address) => {
  expect((await get(address)).status).toBe(200);
});

it('an address without its last slash goes to the page', async () => {
  const lesson = first('lessons');
  const answer = await get(lesson.slice(0, -1));
  expect(answer.status).toBe(307);
  expect(answer.headers.get('location')).toBe(lesson);
});

it.each(['/no-such-page/', '/no-such-page', '/lessons/no-such-lesson/'])('%s says that the page is missing', async (address) => {
  const answer = await get(address);
  expect(answer.status).toBe(404);
  expect(await answer.text()).toContain("Let's find your lesson");
});

it('leaves out the files of Finder', async () => {
  expect((await get('/voice/.DS_Store')).status).toBe(404);
});

it('keeps styles, scripts and fonts on the device, but asks for a fresh page each time', async () => {
  const kept = await get(`/assets/${readdirSync('dist/assets')[0]}`);
  expect(kept.headers.get('cache-control')).toBe('public, max-age=31536000, immutable');
  expect((await get('/')).headers.get('cache-control')).toBe('public, max-age=0, must-revalidate');
});

it('keeps the Kindergarten voice on the device, but the voice of a game only for a day, also when it is missing', async () => {
  const kept = async (address: string) => (await get(address)).headers.get('cache-control');
  const recording = (folder: string) => `/${folder}/${readdirSync(`dist/${folder}`).find((name) => name.endsWith('.mp3'))}`;
  expect(await kept(recording('voice'))).toBe('public, max-age=31536000, immutable');
  for (const address of [recording('voice/games'), '/voice/games/no-such-recording.mp3']) expect(await kept(address), address).toBe('public, max-age=86400');
});

it('sends a video in pieces, which iPhones need, and with the same security settings', async () => {
  const ask = (Range?: string) => fetch(new URL('/videos/test-only.mp4', site), { headers: Range ? { Range } : {} });
  const whole = await ask();
  expect(whole.status).toBe(200);
  expect(whole.headers.get('content-type')).toBe('video/mp4');
  expect(whole.headers.get('accept-ranges')).toBe('bytes');
  expect(whole.headers.get('x-content-type-options')).toBe('nosniff');
  const bytes = new Uint8Array(await whole.arrayBuffer());
  // Safari's first question.
  for (const [range, from, to] of [['bytes=0-1', 0, 1], ['bytes=1000-1999', 1000, 1999], [`bytes=${bytes.length - 10}-`, bytes.length - 10, bytes.length - 1]] as const) {
    const piece = await ask(range);
    expect(piece.status).toBe(206);
    expect(piece.headers.get('content-range')).toBe(`bytes ${from}-${to}/${bytes.length}`);
    expect(new Uint8Array(await piece.arrayBuffer())).toEqual(bytes.slice(from, to + 1));
  }
  expect((await ask(`bytes=${bytes.length}-`)).status).toBe(416);
  expect((await get('/videos/no-such-video.mp4')).status).toBe(404);
});

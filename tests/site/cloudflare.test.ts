/** Serves the built site with Cloudflare's own server, on this computer, and checks what a visitor gets. */
import { readdirSync } from 'node:fs';
import { afterAll, beforeAll, expect, it } from 'vitest';
import { unstable_startWorker } from 'wrangler';

let server: Awaited<ReturnType<typeof unstable_startWorker>>;
let site: URL;
beforeAll(async () => {
  server = await unstable_startWorker({ config: 'wrangler.jsonc', dev: { server: { port: 0 }, inspector: false, logLevel: 'error' } });
  site = await server.url;
}, 30_000);
afterAll(() => server?.dispose());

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
  expect(await answer.text()).toContain("We can't find that page");
});

it('keeps styles, scripts and fonts on the device, but asks for a fresh page each time', async () => {
  const kept = await get(`/assets/${readdirSync('dist/assets')[0]}`);
  expect(kept.headers.get('cache-control')).toBe('public, max-age=31536000, immutable');
  expect((await get('/')).headers.get('cache-control')).toBe('public, max-age=0, must-revalidate');
});

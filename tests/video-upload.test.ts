import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { plannedLessons } from '../src/curriculum/catalogue';
import { accessToken, addVideo, describeVideo, finishSignIn, hasVideo, readClient, scope, signInUrl, uploadVideo } from '../src/lessons/video-upload';

const client = { id: 'an-id', secret: 'a-secret' };
const details = describeVideo('which-has-more', 'We tell **which** has more.', 'https://example.org', 'OpenAcademy');
const video = new Uint8Array([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
const place = 'https://upload.example/session';
const json = (body: object, status = 200) => new Response(JSON.stringify(body), { status });
const done = () => json({ id: 'AbCdEfGh123', snippet: { channelTitle: 'OpenAcademy' }, status: { privacyStatus: 'unlisted', selfDeclaredMadeForKids: true } });
const started = () => new Response(null, { status: 200, headers: { location: place } });

/** Answers each request in turn, and keeps what was asked. An Error stands for a broken connection. */
function youtube(...answers: (Response | Error)[]) {
  const asked: { url: string; range?: string; body: unknown }[] = [];
  const get = (async (url: string, init: RequestInit) => {
    asked.push({ url, range: new Headers(init.headers).get('content-range') ?? undefined, body: init.body });
    const answer = answers.shift()!;
    if (answer instanceof Error) throw answer;
    return answer;
  }) as unknown as typeof fetch;
  return { asked, send: () => uploadVideo(video, details, 'token', get, async () => {}) };
}

describe('what YouTube is told', () => {
  it('is unlisted, made for kids and playable on our pages', () => {
    expect(details.status).toEqual({ privacyStatus: 'unlisted', selfDeclaredMadeForKids: true, embeddable: true });
    expect(details.snippet.title).toBe('Which has more? | Grade 1 Mathematics | OpenAcademy');
    expect(details.snippet.description).toMatch(/^We tell which has more\.\n\n.*https:\/\/example\.org\/lessons\/which-has-more\/\n\n.*Mulat/);
  });
  it.each(plannedLessons.map((p) => p.id))('has a title that fits for %s', (id) => {
    const { snippet } = describeVideo(id, 'x < y', 'https://example.org', 'OpenAcademy');
    expect(snippet.title.length).toBeLessThanOrEqual(100);
    expect(snippet.title + snippet.description).not.toMatch(/[<>]/);
  });
});

describe('uploading', () => {
  it('sends the whole video once', async () => {
    const { asked, send } = youtube(started(), done());
    expect(await send()).toEqual({ id: 'AbCdEfGh123', channel: 'OpenAcademy', privacy: 'unlisted', madeForKids: true });
    expect(JSON.parse(asked[0].body as string)).toEqual(details);
    expect(asked[1]).toMatchObject({ url: place, range: 'bytes 0-9/10' });
  });
  it('goes on from where a broken connection stopped, without starting a second video', async () => {
    const { asked, send } = youtube(started(), new Error('broken'), new Response(null, { status: 308, headers: { range: 'bytes=0-3' } }), done());
    expect((await send()).id).toBe('AbCdEfGh123');
    expect(asked.map((a) => a.range)).toEqual([undefined, 'bytes 0-9/10', 'bytes */10', 'bytes 4-9/10']);
    expect([...(asked[3].body as Uint8Array)]).toEqual([5, 6, 7, 8, 9, 10]);
  });
  it('finds out that the video had arrived', async () => {
    const { asked, send } = youtube(started(), json({}, 503), done());
    expect((await send()).id).toBe('AbCdEfGh123');
    expect(asked).toHaveLength(3);
  });
  it('gives up in the end, and explains a refusal', async () => {
    await expect(youtube(started(), ...Array.from({ length: 6 }, () => new Error('broken'))).send()).rejects.toThrow('YouTube Studio');
    await expect(youtube(json({ error: { message: 'No', errors: [{ reason: 'youtubeSignupRequired' }] } }, 401)).send()).rejects.toThrow('no YouTube channel');
    await expect(youtube(json({ error: { message: 'Too many' } }, 403)).send()).rejects.toThrow('Too many');
  });
});

describe('signing in', () => {
  const reply = (body: object, status?: number) => (async () => json(body, status)) as unknown as typeof fetch;
  it('asks only for uploads', () => {
    const asked = new URL(signInUrl(client, 'http://127.0.0.1:1234', 'state', 'challenge')).searchParams;
    expect(Object.fromEntries(asked)).toMatchObject({ scope, state: 'state', code_challenge_method: 'S256', access_type: 'offline' });
    expect(asked.has('client_secret')).toBe(false);
  });
  it('needs the box ticked, and says when to sign in again', async () => {
    expect(await finishSignIn(client, 'code', 'verifier', 'http://127.0.0.1:1', reply({ scope, refresh_token: 'lasting' }))).toBe('lasting');
    await expect(finishSignIn(client, 'code', 'verifier', 'http://127.0.0.1:1', reply({ scope: '', refresh_token: 'lasting' }))).rejects.toThrow('ticked');
    await expect(accessToken(client, 'old', reply({ error: 'invalid_grant' }, 400))).rejects.toThrow('npm run video -- login');
  });
  it('takes only the file of a desktop client', () => {
    expect(readClient('{"installed":{"client_id":"an-id","client_secret":"a-secret"}}')).toEqual(client);
    for (const file of ['{"web":{"client_id":"x","client_secret":"y"}}', 'not json']) expect(() => readClient(file)).toThrow('Desktop app');
  });
});

it('names the video in the lesson and changes nothing else', () => {
  const lesson = readFileSync('src/content/lessons/grade-1/mathematics/count-to-100.md', 'utf8');
  const added = addVideo(lesson, '-bCdEfGh_23');
  expect([hasVideo(lesson), hasVideo(added)]).toEqual([false, true]);
  expect(added.replace('youtube: "-bCdEfGh_23"\n', '')).toBe(lesson);
  expect(() => addVideo(lesson, 'short')).toThrow('short');
});

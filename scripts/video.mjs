// Uploads a lesson's video to YouTube and names it in the lesson. docs/MAINTAINING.md has the setup, under "Upload a lesson video".
// The sign-in is kept outside this repository, in a file that only you can read.
import { execFile, spawnSync } from 'node:child_process';
import { createHash, randomBytes } from 'node:crypto';
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { homedir, tmpdir } from 'node:os';
import { dirname, extname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { getPlannedLesson } from '../src/curriculum/catalogue.ts';
import { parseParts } from '../src/lessons/format.ts';
import { accessToken, addVideo, checkChannel, describeVideo, finishSignIn, hasVideo, kindOf, lessonFile, publishVideo, readClient, setThumbnail, signInUrl, Stop, uploadVideo, videoOf, watermarkPlace } from '../src/lessons/video-upload.ts';
import { thumbnailPage } from '../src/lessons/video-thumbnail.ts';

const help = `npm run video -- <command>

  login <client file>        Sign in to YouTube, once. The file comes from Google Cloud: see docs/MAINTAINING.md
  watermark <video>          Save a copy with Mulat in the corner, next to the video. Needs ffmpeg
  upload <lesson> <video> [<short>]  Upload a video, its upright Short or both, as unlisted and made for kids, and add them to the lesson
  publish <lesson>           Make the lesson's video and Short public
  thumbnail <lesson> <html>  Make a thumbnail from a picture, in the look for the lesson's grade. Needs Chrome
  use-thumbnail <lesson> <png>  Put a thumbnail on the lesson's video on YouTube
  show <lesson>              Show the titles and descriptions that the video and Short would get. Uploads nothing

For example: npm run video -- upload which-has-more ~/Movies/which-has-more-watermark.mp4 ~/Movies/which-has-more-short-watermark.mp4`;

const liveSite = 'https://openacademy.ian-09e.workers.dev';
// site.ts needs Vite, which plain Node doesn't have, so read the name as text.
const siteName = readFileSync('src/config/site.ts', 'utf8').match(/name: '([^']+)'/)[1];
const saved = join(homedir(), '.config', 'openacademy', 'youtube.json');

function readLesson(id) {
  let plan;
  try {
    plan = getPlannedLesson(id);
  } catch {
    throw new Stop(`There is no lesson "${id}". Use the last part of its address, such as which-has-more.`);
  }
  const path = lessonFile(plan);
  if (!existsSync(path)) throw new Stop(`The lesson "${id}" isn't written yet.`);
  const text = readFileSync(path, 'utf8');
  const body = text.slice(text.indexOf('\n---', 3) + 4);
  return { path, text, details: (kind) => describeVideo(id, parseParts(body).objective, liveSite, siteName, kind) };
}

const names = { youtube: 'video', short: 'Short' };

/** Whether a file is a lesson's video or its Short, from its shape. */
function kindOfFile(file) {
  if (!existsSync(file)) throw new Stop(`There is no file at ${file}.`);
  const asked = spawnSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height:format=duration', '-of', 'json', file], { encoding: 'utf8' });
  if (asked.error?.code === 'ENOENT') throw new Stop('This needs ffmpeg. On a Mac: brew install ffmpeg');
  const { streams: [picture] = [], format } = JSON.parse(asked.stdout || '{}');
  if (!picture) throw new Stop(`${file} isn't a video.`);
  return kindOf(picture.width, picture.height, Number(format.duration));
}

async function signedIn() {
  if (!existsSync(saved)) throw new Stop('Sign in first: npm run video -- login <client file>');
  const { client, token } = JSON.parse(readFileSync(saved, 'utf8'));
  return accessToken(client, token);
}

/** Chrome, wherever it is. CHROME names another one. */
const browser = () => [process.env.CHROME, '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/opt/pw-browsers/chromium', '/usr/bin/google-chrome', '/usr/bin/chromium'].find((path) => path && existsSync(path));

function show({ snippet }) {
  console.log(`Title: ${snippet.title}\n\n${snippet.description}\n`);
}

const commands = {
  async login(file) {
    if (!file && !existsSync(saved)) throw new Stop('Name the JSON file that you downloaded from Google Cloud.');
    if (file && !existsSync(file)) throw new Stop(`There is no file at ${file}.`);
    const client = file ? readClient(readFileSync(file, 'utf8')) : JSON.parse(readFileSync(saved, 'utf8')).client;
    const state = randomBytes(24).toString('base64url');
    const verifier = randomBytes(48).toString('base64url');
    // Google sends the browser back to this computer, so nobody has to copy a code.
    const server = createServer();
    await new Promise((ready) => server.listen(0, '127.0.0.1', ready));
    const redirect = `http://127.0.0.1:${server.address().port}`;
    const address = signInUrl(client, redirect, state, createHash('sha256').update(verifier).digest('base64url'));
    console.log(`Sign in, and pick the channel for lesson videos. If your browser doesn't open, go to:\n\n${address}\n`);
    execFile(process.platform === 'darwin' ? 'open' : 'xdg-open', [address], () => {});
    const code = await new Promise((resolve, reject) => {
      server.on('request', (request, answer) => {
        const said = new URL(request.url, redirect).searchParams;
        if (said.get('state') !== state) return answer.writeHead(404).end();
        answer.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8', Connection: 'close' }).end('You can close this page and go back to the terminal.');
        if (said.get('code')) resolve(said.get('code'));
        else reject(new Stop('The sign-in was cancelled.'));
      });
    }).finally(() => server.close());
    const token = await finishSignIn(client, code, verifier, redirect);
    const channel = await checkChannel(await accessToken(client, token));
    mkdirSync(dirname(saved), { recursive: true, mode: 0o700 });
    writeFileSync(saved, JSON.stringify({ client, token }), { mode: 0o600 });
    chmodSync(saved, 0o600);
    console.log(`Signed in to ${channel}. This is kept in ${saved}, which only you can read.${file ? ` You can delete ${file} now.` : ''}`);
  },

  watermark(file) {
    if (!file) throw new Stop('Name the video file.');
    const kind = kindOfFile(file);
    const copy = `${file.slice(0, file.length - extname(file).length)}-watermark.mp4`;
    if (existsSync(copy)) throw new Stop(`${copy} is already there. Move it away first.`);
    // Our videos are 1920 by 1080, or 1080 by 1920 for a Short, and the picture is sized for that.
    const place = `[1]format=rgba,colorchannelmixer=aa=0.7[mark];[0][mark]overlay=${watermarkPlace[kind]},format=yuv420p`;
    const made = spawnSync('ffmpeg', ['-v', 'error', '-n', '-i', file, '-i', 'scripts/video-watermark.png', '-filter_complex', place, '-c:v', 'libx264', '-crf', '16', '-c:a', 'copy', '-movflags', '+faststart', copy], { encoding: 'utf8' });
    if (made.error?.code === 'ENOENT') throw new Stop('This needs ffmpeg. On a Mac: brew install ffmpeg');
    if (made.status !== 0) throw new Stop(`ffmpeg couldn't add the watermark: ${made.stderr}`);
    console.log(`Saved ${copy}`);
  },

  thumbnail(id, file) {
    if (!id || !file) throw new Stop('Name the lesson and the HTML file with the picture. scripts/thumbnail has examples.');
    readLesson(id);
    if (!existsSync(file)) throw new Stop(`There is no file at ${file}.`);
    const chrome = browser();
    if (!chrome) throw new Stop('This needs Google Chrome. If it is somewhere unusual, put its path in CHROME.');
    const picture = resolve(`${id}-thumbnail.png`);
    const work = mkdtempSync(join(tmpdir(), 'thumbnail-'));
    try {
      const page = join(work, 'page.html');
      writeFileSync(page, thumbnailPage(id, readFileSync(file, 'utf8'), pathToFileURL(resolve('.')).href, readFileSync('public/mulat-face.svg', 'utf8')));
      // A profile of its own, so it works while Chrome is open. The time budget lets the fonts load and the title fit.
      const taken = spawnSync(chrome, ['--headless', '--no-sandbox', '--disable-gpu', '--hide-scrollbars', '--allow-file-access-from-files', `--user-data-dir=${join(work, 'profile')}`, '--window-size=1280,720', '--force-device-scale-factor=1', '--virtual-time-budget=3000', `--screenshot=${picture}`, pathToFileURL(page).href], { encoding: 'utf8', timeout: 60_000 });
      if (taken.status !== 0 || !existsSync(picture)) throw new Stop(`Chrome couldn't take the picture: ${taken.stderr || taken.error}`);
    } finally {
      rmSync(work, { recursive: true, force: true });
    }
    console.log(`Saved ${picture}`);
  },

  async ['use-thumbnail'](id, file) {
    if (!id || !file) throw new Stop('Name the lesson and the PNG file.');
    const video = videoOf(readLesson(id).text);
    if (!video) throw new Stop('This lesson has no video yet. Upload it first.');
    if (!existsSync(file)) throw new Stop(`There is no file at ${file}.`);
    const access = await signedIn();
    await checkChannel(access);
    await setThumbnail(video, new Uint8Array(readFileSync(file)), access);
    console.log(`Done: https://youtu.be/${video} has the new thumbnail. YouTube may show the old one for a while.`);
  },

  async upload(id, ...files) {
    if (!id || files.length < 1 || files.length > 2) throw new Stop('Name the lesson, and the video, its Short or both.');
    const lesson = readLesson(id);
    const videos = files.map((file) => ({ file, kind: kindOfFile(file) }));
    // Everything is checked before the first upload, because nothing here can delete a video.
    if (videos.length === 2 && videos[0].kind === videos[1].kind) throw new Stop(`Both files are a ${names[videos[0].kind]}. A Short is upright, and the other video is wide.`);
    for (const { kind } of videos) if (hasVideo(lesson.text, kind)) throw new Stop(`${lesson.path} already names a ${names[kind]}. Remove its "${kind}" line first if you want to replace it.`);
    for (const { kind } of videos) show(lesson.details(kind));
    const access = await signedIn();
    console.log(`Uploading to ${await checkChannel(access)}...`);
    for (const { file, kind } of videos) {
      const video = await uploadVideo(new Uint8Array(readFileSync(file)), lesson.details(kind), access);
      // Said first, so the address isn't lost if the lesson can't be changed.
      console.log(`Uploaded the ${names[kind]}: https://youtu.be/${video.id}`);
      lesson.text = addVideo(lesson.text, video.id, kind);
      writeFileSync(lesson.path, lesson.text);
      console.log(`Added to ${lesson.path}. YouTube needs a few minutes before it plays.`);
      if (video.privacy !== 'unlisted' || video.madeForKids !== true)
        console.log(`Check it in YouTube Studio: it should be unlisted and made for kids, but YouTube says "${video.privacy}" and made for kids "${video.madeForKids}".`);
    }
  },

  async publish(id) {
    if (!id) throw new Stop('Name the lesson.');
    const { path, text } = readLesson(id);
    const videos = Object.keys(names).flatMap((kind) => videoOf(text, kind) ?? []);
    if (videos.length === 0) throw new Stop(`${path} names no video or Short.`);
    const access = await signedIn();
    await checkChannel(access);
    for (const video of videos) {
      await publishVideo(video, access);
      console.log(`Public now: https://youtu.be/${video}`);
    }
  },

  show(id) {
    const { details } = readLesson(id);
    for (const kind of Object.keys(names)) show(details(kind));
  },
};

const [command, ...rest] = process.argv.slice(2);
try {
  if (!Object.hasOwn(commands, command ?? '')) {
    console.log(help);
    process.exitCode = command ? 1 : 0;
  } else await commands[command](...rest);
} catch (error) {
  if (!(error instanceof Stop)) throw error;
  console.error(error.message);
  process.exitCode = 1;
}

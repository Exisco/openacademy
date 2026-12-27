// Uploads a lesson's video to YouTube and names it in the lesson. docs/MAINTAINING.md has the setup, under "Upload a lesson video".
// The sign-in is kept outside this repository, in a file that only you can read.
import { execFile, spawnSync } from 'node:child_process';
import { createHash, randomBytes } from 'node:crypto';
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { homedir, tmpdir } from 'node:os';
import { dirname, extname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { siteAddress } from '../src/config/address.ts';
import { getPlannedLesson, plannedLessons } from '../src/curriculum/catalogue.ts';
import { parseParts } from '../src/lessons/format.ts';
import { accessToken, addToPlaylist, addVideo, checkChannel, describeVideo, findVideo, finishSignIn, hasVideo, kindOf, lessonFile, philippineTime, publishLater, publishTime, readClient, reschedule, setPrivacy, setThumbnail, signInUrl, Stop, uploadVideo, videoId, videoOf } from '../src/lessons/video-upload.ts';
import { checkVoice, fullScene, problemsOf, videoQueue } from '../src/lessons/video-full.ts';
import { shortScene, soundTimes } from '../src/lessons/video-short.ts';
import { thumbnailPage } from '../src/lessons/video-thumbnail.ts';

const help = `npm run video -- <command>

  login <client file>        Sign in to YouTube, once. The file comes from Google Cloud: see docs/MAINTAINING.md
  next [<how many>]          List the lessons that should get a video next
  make <lesson>              Make the lesson's video, Short and thumbnail, check them, and save two pictures to look at.
                             Needs the lesson's files in scripts/full, scripts/short and scripts/thumbnail, and all that the commands below need
  watermark <video>          Save a copy with Mulat in the corner, next to the video. Needs ffmpeg
  short <lesson> <js>        Make the lesson's Short from a puzzle: see scripts/short. Needs ffmpeg, and Khan Explainer in KHAN_EXPLAINER
  upload <lesson> <video> [<short>]  Upload a video, its upright Short or both, as unlisted and made for kids, and add them to the lesson
  upload <lesson> <video> --at <time>  Upload one file as private, and have YouTube make it public at that Philippine time,
                             such as 2026-12-28T17:00
  reschedule <video> <time>  Move a scheduled video to another Philippine time
  status <video>...          Say whether each video is public, unlisted or private, and when a scheduled one goes public
  publish <lesson>           Make the lesson's video and Short public
  playlist <lesson>...       Put public lesson videos in their subject's playlist, in the order to learn them
  unlist <video>...          Take replaced videos off the channel's page, by address or id. Their links still work
  thumbnail <lesson> <html>  Make a thumbnail from a picture, in the look for the lesson's grade. Needs Chrome
  use-thumbnail <lesson> <png>  Put a thumbnail on the lesson's video on YouTube
  show <lesson>              Show the titles and descriptions that the video and Short would get. Uploads nothing

For example: npm run video -- upload which-has-more ~/Movies/which-has-more-watermark.mp4 which-has-more-short.mp4`;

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
  return { path, text, details: (kind) => describeVideo(id, parseParts(body).objective, siteAddress, siteName, kind) };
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

const read = (path) => readFileSync(path, 'utf8');

function ffmpeg(problem, ...options) {
  const made = spawnSync('ffmpeg', ['-v', 'error', ...options], { encoding: 'utf8' });
  if (made.error?.code === 'ENOENT') throw new Stop('This needs ffmpeg. On a Mac: brew install ffmpeg');
  if (made.status !== 0) throw new Stop(`ffmpeg ${problem}: ${made.stderr}`);
}

/** Has Khan Explainer make a video from a scene. Gives the video, and what was printed. */
function render(id, name, scene) {
  const khan = join(process.env.KHAN_EXPLAINER ?? '', 'scripts', 'render.js');
  if (!process.env.KHAN_EXPLAINER || !existsSync(khan)) throw new Stop('This needs Khan Explainer (https://github.com/haiderfarooq3/khan-explainer). Put the path of its folder in KHAN_EXPLAINER.');
  // Kept, because Khan Explainer saves the voice there and speaks only new lines again.
  const work = join(tmpdir(), 'openacademy-videos', id);
  mkdirSync(work, { recursive: true });
  writeFileSync(join(work, `${name}.js`), scene);
  const made = spawnSync('node', [khan, `${name}.js`, `${name}.mp4`], { cwd: work, encoding: 'utf8' });
  if (made.status !== 0) throw new Stop(`Khan Explainer couldn't make the video: ${made.stderr || made.stdout}`);
  console.log(made.stdout);
  return { video: join(work, `${name}.mp4`), printed: made.stdout };
}

/** Puts Mulat in the corner. Our videos are 1920 by 1080, and the picture is sized for that. It sits above YouTube's own bar. */
function addWatermark(file, copy) {
  const place = '[1]format=rgba,colorchannelmixer=aa=0.7[mark];[0][mark]overlay=W-w-40:H-h-80,format=yuv420p';
  ffmpeg("couldn't add the watermark", '-y', '-i', file, '-i', 'scripts/video-watermark.png', '-filter_complex', place, '-c:v', 'libx264', '-crf', '16', '-c:a', 'copy', '-movflags', '+faststart', copy);
}

/** The size, length and average volume of a video. */
function measure(file) {
  const { streams: [{ width, height }], format } = JSON.parse(spawnSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height:format=duration', '-of', 'json', file], { encoding: 'utf8' }).stdout);
  const heard = spawnSync('ffmpeg', ['-i', file, '-vn', '-af', 'volumedetect', '-f', 'null', '-'], { encoding: 'utf8' }).stderr;
  return { width, height, seconds: Number(format.duration), volume: Number(heard.match(/mean_volume: (-?[\d.]+)/)?.[1]) };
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
    if (kindOfFile(file) === 'short') throw new Stop('A Short needs no watermark, because Mulat is already in it.');
    const copy = `${file.slice(0, file.length - extname(file).length)}-watermark.mp4`;
    if (existsSync(copy)) throw new Stop(`${copy} is already there. Move it away first.`);
    addWatermark(file, copy);
    console.log(`Saved ${copy}`);
  },

  short(id, file) {
    if (!id || !file) throw new Stop('Name the lesson and the file with the puzzle. scripts/short has examples.');
    readLesson(id);
    if (!existsSync(file)) throw new Stop(`There is no file at ${file}.`);
    const short = resolve(`${id}-short.mp4`);
    const { video, printed } = render(id, 'short', shortScene(id, {
      kit: read('scripts/short/kit.js'), puzzle: read(file), look: read('scripts/thumbnail/look.css'),
      font: readFileSync('src/assets/fonts/andika-latin-700-normal.woff2'), mulat: read('public/mulat-face.svg'), siteName,
    }));
    const { ticks, chime } = soundTimes(printed);
    const at = (seconds) => `adelay=${Math.round(seconds * 1000)}`;
    const sounds = [
      'aevalsrc=0.22*sin(2*PI*880*t)*exp(-28*t):d=0.3:s=48000,asplit=3[x][y][z]',
      ...ticks.map((time, i) => `[${'xyz'[i]}]${at(time)}[tick${i}]`),
      `aevalsrc=0.14*(sin(2*PI*1047*t)+sin(2*PI*1568*t))*exp(-5*t):d=0.9:s=48000,${at(chime)}[chime]`,
      '[0:a]aformat=sample_rates=48000:channel_layouts=mono[voice]',
      '[voice][tick0][tick1][tick2][chime]amix=inputs=5:normalize=0:duration=first,alimiter=limit=0.95[sound]',
    ].join(';');
    ffmpeg("couldn't add the sounds", '-y', '-i', video, '-filter_complex', sounds, '-map', '0:v', '-map', '[sound]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', short);
    console.log(`Saved ${short}`);
    return printed;
  },

  next(many = '3') {
    const lesson = (plan) => existsSync(lessonFile(plan)) && readFileSync(lessonFile(plan), 'utf8');
    const queue = videoQueue(lesson, (plan) => hasVideo(lesson(plan)));
    console.log(`${queue.length} lessons in English have no video yet. Next:`);
    for (const plan of queue.slice(0, Number(many))) console.log(`- ${plan.id}, "${plan.title}": ${lessonFile(plan)}`);
  },

  make(id) {
    if (!id) throw new Stop('Name the lesson.');
    readLesson(id);
    checkVoice(id);
    const files = { full: `scripts/full/${id}.js`, short: `scripts/short/${id}.js`, thumbnail: `scripts/thumbnail/${id}.html` };
    const missing = Object.values(files).filter((file) => !existsSync(file));
    if (missing.length) throw new Stop(`Write these first: ${missing.join(', ')}. The other files beside them are examples.`);
    const video = resolve(`${id}-video.mp4`), short = resolve(`${id}-short.mp4`);

    const full = render(id, 'full', fullScene(id, { kit: read('scripts/full/kit.js'), lesson: read(files.full), mulat: read('public/mulat-face.svg'), siteName }));
    addWatermark(full.video, video);
    console.log(`Saved ${video}`);
    const shortPrinted = commands.short(id, files.short);
    commands.thumbnail(id, files.thumbnail);

    // Khan Explainer keeps a picture of the board after each line, beside its sheet.
    const boards = (printed) => join(dirname(printed.match(/^sheet (.*)$/m)[1]), 'b%03d.jpg');
    const lines = full.printed.match(/^beat /gm).length;
    ffmpeg("couldn't make the picture to check", '-y', '-i', boards(full.printed), '-vf', `scale=480:-1,tile=4x${Math.ceil(lines / 4)}:padding=6:color=white`, '-frames:v', '1', resolve(`${id}-check-video.jpg`));
    ffmpeg("couldn't make the picture to check", '-y', '-i', boards(shortPrinted), '-i', resolve(`${id}-thumbnail.png`), '-filter_complex',
      '[0]scale=240:-1,tile=8x1[short];[1]split[a][b];[a]scale=1152:-1[big];[b]scale=168:-1,pad=768:648:300:276[small];[big][small]hstack[thumb];[short][thumb]vstack', '-frames:v', '1', resolve(`${id}-check-short.jpg`));

    const problems = [
      ...problemsOf('youtube', full.printed, measure(video)).map((problem) => `Video: ${problem}`),
      ...problemsOf('short', shortPrinted, measure(short)).map((problem) => `Short: ${problem}`),
    ];
    if (problems.length) throw new Stop(`\nFix these and run it again:\n- ${problems.join('\n- ')}`);
    console.log(`\nThe sizes, lengths, voice and text are fine. Now look at ${id}-check-video.jpg (the board after each line) and ${id}-check-short.jpg (the Short and the thumbnail).`);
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
    const flag = files.indexOf('--at');
    const at = flag < 0 ? undefined : publishTime(files.splice(flag, 2)[1] ?? '');
    if (at && files.length !== 1) throw new Stop('With --at, name one file, because the video and its Short go out on different days.');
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
      const video = await uploadVideo(new Uint8Array(readFileSync(file)), at ? publishLater(lesson.details(kind), at) : lesson.details(kind), access);
      // Said first, so the address isn't lost if the lesson can't be changed.
      console.log(`Uploaded the ${names[kind]}: https://youtu.be/${video.id}`);
      lesson.text = addVideo(lesson.text, video.id, kind);
      writeFileSync(lesson.path, lesson.text);
      console.log(`Added to ${lesson.path}. YouTube needs a few minutes before it plays.`);
      const wanted = at ? 'private' : 'unlisted';
      const inTime = !at || new Date(video.publishAt ?? NaN).getTime() === at.getTime();
      if (at && inTime) console.log(`YouTube makes it public at ${at.toISOString()}.${kind === 'youtube' ? " Until then it won't play on the lesson's page, so merge its line after that." : ''}`);
      if (!inTime) console.log(`Check it in YouTube Studio: it should be scheduled for ${at.toISOString()}, but YouTube says "${video.publishAt}".`);
      if (video.privacy !== wanted || video.madeForKids !== true)
        console.log(`Check it in YouTube Studio: it should be ${wanted} and made for kids, but YouTube says "${video.privacy}" and made for kids "${video.madeForKids}".`);
    }
  },

  async reschedule(video, time) {
    if (!video || !time) throw new Stop('Name the video, by address or id, and its new time.');
    const id = videoId(video);
    const at = publishTime(time);
    const access = await signedIn();
    await checkChannel(access);
    await reschedule(id, at, access);
    console.log(`Moved: YouTube makes https://youtu.be/${id} public on ${philippineTime(at)}, Philippine time.`);
  },

  async status(...given) {
    if (given.length === 0) throw new Stop('Name the videos, by address or id.');
    const access = await signedIn();
    await checkChannel(access);
    for (const id of given.map(videoId)) {
      const { title, status } = await findVideo(id, access);
      const when = status.publishAt ? `, public on ${philippineTime(new Date(status.publishAt))}, Philippine time` : '';
      console.log(`https://youtu.be/${id}  ${status.privacyStatus}${when}  ${title}`);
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
      await setPrivacy(video, 'public', access);
      console.log(`Public now: https://youtu.be/${video}`);
    }
  },

  async playlist(...ids) {
    if (ids.length === 0) throw new Stop('Name the lessons.');
    const lessons = ids.map(readLesson);
    for (const { path, text } of lessons) if (!videoOf(text)) throw new Stop(`${path} names no video.`);
    const videos = new Map(plannedLessons.filter((plan) => existsSync(lessonFile(plan))).flatMap((plan) => {
      const video = videoOf(read(lessonFile(plan)));
      return video ? [[plan.id, video]] : [];
    }));
    const access = await signedIn();
    await checkChannel(access);
    for (const id of ids) {
      const { title, id: list, added } = await addToPlaylist(id, videos, siteName, access);
      console.log(`${added ? 'Added to' : 'Already in'} "${title}": https://youtu.be/${videos.get(id)}\nhttps://www.youtube.com/playlist?list=${list}`);
    }
  },

  async unlist(...given) {
    if (given.length === 0) throw new Stop('Name the videos, by address or id.');
    const videos = given.map(videoId);
    // A lesson's own video should stay public.
    const used = plannedLessons.map(lessonFile).filter((path) => existsSync(path)).map((path) => [path, readFileSync(path, 'utf8')]);
    for (const video of videos) {
      const [path] = used.find(([, text]) => Object.keys(names).some((kind) => videoOf(text, kind) === video)) ?? [];
      if (path) throw new Stop(`${path} still uses ${video}. Put the new video there first.`);
    }
    const access = await signedIn();
    await checkChannel(access);
    for (const video of videos) {
      await setPrivacy(video, 'unlisted', access);
      console.log(`Unlisted now: https://youtu.be/${video}`);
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

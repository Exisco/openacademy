/**
 * Records lines with ElevenLabs: `node scripts/record-voice.mjs <folder>`, with ELEVENLABS_API_KEY
 * and the LINES that `node scripts/game-voice.mjs --check` found. What the folder holds already isn't paid for again,
 * and what isn't in LINES is deleted. It uses no packages, because it holds the key.
 */
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, renameSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { delivery as settings, gameVoice, voiceModel } from '../src/games/voice.ts';

/** `lines` is a list of { file, line, delivery }. Each one without a file is paid for. */
export async function record(folder, lines) {
  const key = process.env.ELEVENLABS_API_KEY;
  if (!key) throw new Error('Set ELEVENLABS_API_KEY');
  mkdirSync(folder, { recursive: true });
  // One at a time, because ElevenLabs limits how many it reads at once.
  for (const { file, line, delivery } of lines) {
    if (existsSync(join(folder, file))) continue;
    const response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${gameVoice}?output_format=mp3_44100_128`, {
      method: 'POST',
      headers: { 'xi-api-key': key, 'content-type': 'application/json' },
      body: JSON.stringify({ text: line, model_id: voiceModel, voice_settings: settings[delivery] }),
    });
    if (!response.ok) throw new Error(`ElevenLabs ${response.status}: ${await response.text()}`);
    // Silence at both ends goes, every line is made equally loud, and the file gets small enough for a phone.
    const quiet = 'silenceremove=start_periods=1:start_threshold=-50dB';
    // It gets its name once it is whole, because a file with the right name isn't made again.
    const half = join(folder, `${file}.part`);
    const { status, stderr } = spawnSync('ffmpeg', ['-v', 'error', '-y', '-i', '-', '-af', `${quiet},areverse,${quiet},areverse,loudnorm=I=-17:TP=-1.5:LRA=11,apad=pad_dur=0.08`, '-ac', '1', '-ar', '44100', '-b:a', '64k', '-f', 'mp3', half], { input: Buffer.from(await response.arrayBuffer()) });
    if (status !== 0) throw new Error(`ffmpeg: ${stderr}`);
    renameSync(half, join(folder, file));
    console.log(`${file}  ${line}`);
  }
}

if (import.meta.main) {
  const folder = process.argv[2];
  const lines = JSON.parse(process.env.LINES);
  mkdirSync(folder, { recursive: true });
  for (const file of readdirSync(folder)) if (!lines.some((line) => line.file === file)) rmSync(join(folder, file));
  await record(folder, lines);
}

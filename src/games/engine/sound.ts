/**
 * Three layers of sound, each with its own switch: a voice, sounds of the things, and music. The music goes quiet while the voice speaks.
 * Browsers allow sound only after a tap, so `wake` must run inside one. A file is fetched the first time it is needed,
 * and a missing one is only silence: every word is also on the screen.
 */
export type Layer = 'voice' | 'sounds' | 'music';

const loudness: Record<Layer, number> = { voice: 1, sounds: 0.55, music: 0.13 };
const underVoice = 0.045;
/** In milliseconds. A connection can hang without failing, and nothing may wait for it for long. */
const patience = { fetch: 30_000, voice: 4000, sounds: 1000 };

export class Sound {
  readonly on: Record<Layer, boolean> = { voice: true, sounds: true, music: true };
  private context?: AudioContext;
  private readonly volume = {} as Record<Layer, GainNode>;
  private readonly files = new Map<string, Promise<AudioBuffer | undefined>>();
  private speaking?: AudioBufferSourceNode;
  private rubbing?: { address: string; gain: GainNode; source: AudioBufferSourceNode };
  private playing?: AudioBufferSourceNode;
  /** The sound that rubbing asks for, until it stops. Its file may still be on the way then. */
  private rubbed?: string;
  private stopRubbing = 0;
  private asleep = true;
  /** A touch came since sound last played. If it still doesn't play, the browser can't, and isn't only waiting for a touch. */
  private touched = false;
  /** Hears which recording is being said. */
  private telling?: (index: number) => void;
  /** Goes up when something new is said, so that what was planned before it stays silent. */
  private turn = 0;

  constructor(private readonly music: string) {}

  wake(touched = true) {
    this.asleep = false;
    this.touched = touched && this.context?.state !== 'running';
    if (!this.context) {
      try {
        this.context = new AudioContext();
      } catch {
        // Some browsers have no Web Audio, such as an iPhone in Lockdown Mode. The game is silent there.
        return;
      }
      // Without this, an iPhone whose ring switch is off plays nothing.
      const { audioSession } = navigator as { audioSession?: { type: string } };
      if (audioSession) audioSession.type = 'playback';
      for (const layer of Object.keys(loudness) as Layer[]) {
        this.volume[layer] = this.context.createGain();
        this.volume[layer].gain.value = this.on[layer] ? loudness[layer] : 0;
        this.volume[layer].connect(this.context.destination);
      }
    }
    this.context.resume();
  }

  sleep() {
    this.asleep = true;
    this.hush();
    this.playing?.stop();
    this.playing = undefined;
    this.rubbing?.source.stop();
    this.rubbing = undefined;
    this.rubbed = undefined;
    this.context?.suspend();
  }

  /** While the page can't be seen, everything waits. */
  pause = (paused: boolean) => void (paused ? this.context?.suspend() : this.context?.resume());

  load(address: string): Promise<AudioBuffer | undefined> {
    let file = this.files.get(address);
    if (!file) {
      file = fetch(address, { signal: AbortSignal.timeout(patience.fetch) })
        .then((response) => (response.ok ? response.arrayBuffer() : Promise.reject(new Error(`${response.status}`))))
        .then((data) => this.context!.decodeAudioData(data))
        .catch(() => void this.files.delete(address));
      this.files.set(address, file);
    }
    return file;
  }

  private start(buffer: AudioBuffer, into: AudioNode, loop = false) {
    const source = this.context!.createBufferSource();
    source.buffer = buffer;
    source.loop = loop;
    source.connect(into);
    source.start();
    return source;
  }
  private fade(layer: Layer, to: number, seconds = 0.25) {
    this.volume[layer]?.gain.setTargetAtTime(to, this.context!.currentTime, seconds / 3);
  }

  turnOn(layer: Layer, on: boolean) {
    this.on[layer] = on;
    this.fade(layer, on ? (layer === 'music' && this.speaking ? underVoice : loudness[layer]) : 0, 0.1);
    if (layer === 'voice' && !on) this.hush();
    if (layer === 'music' && on) this.playMusic();
  }

  async playMusic() {
    if (!this.on.music || this.playing) return;
    const buffer = await this.load(this.music);
    if (buffer && !this.playing && !this.asleep) this.playing = this.start(buffer, this.volume.music, true);
  }

  async play(address: string) {
    if (!this.on.sounds) return;
    const asked = performance.now();
    const buffer = await this.load(address);
    // A sound that comes late fits nothing on the screen any more.
    if (buffer && !this.asleep && performance.now() - asked < patience.sounds) this.start(buffer, this.volume.sounds);
  }

  /** Goes on for as long as it is called again and again. */
  async rub(address: string) {
    if (!this.on.sounds) return;
    clearTimeout(this.stopRubbing);
    const asked = this.rubbed === address;
    this.rubbed = address;
    this.stopRubbing = window.setTimeout(() => {
      this.rubbed = undefined;
      this.rubbing?.gain.gain.setTargetAtTime(0, this.context!.currentTime, 0.05);
    }, 160);
    if (this.rubbing?.address !== address) {
      // Each move of the finger comes here, and a file that can't be fetched is asked for only once until it stops.
      if (asked) return;
      this.rubbing?.source.stop();
      this.rubbing = undefined;
      const buffer = await this.load(address);
      if (!buffer || this.rubbed !== address || this.rubbing) return;
      const gain = this.context!.createGain();
      gain.gain.value = 0;
      gain.connect(this.volume.sounds);
      this.rubbing = { address, gain, source: this.start(buffer, gain, true) };
    }
    this.rubbing.gain.gain.setTargetAtTime(1, this.context!.currentTime, 0.03);
  }

  hush() {
    this.turn++;
    this.telling?.(-1);
    this.telling = undefined;
    this.speaking?.stop();
    this.speaking = undefined;
    if (this.on.music) this.fade('music', loudness.music, 0.8);
  }

  /** Answers whether a recording ended in time. It never ends where the browser can't play sound. Only time while the page can be seen counts, and not while sound waits for a touch. */
  private end(source: AudioBufferSourceNode, left: number): Promise<boolean> {
    return new Promise((go) => {
      const watch = setInterval(() => {
        const running = this.context!.state === 'running';
        if (running) this.touched = false;
        if (!document.hidden && (running || this.touched)) left -= 500;
        if (left <= 0) stop(false);
      }, 500);
      const stop = (ended: boolean) => {
        clearInterval(watch);
        go(ended);
      };
      source.onended = () => stop(true);
    });
  }

  /** Says recordings one after another. `each` hears which one is being said, and then -1. Answers whether all of them were heard to the end. */
  async say(addresses: string[], each: (index: number) => void, wait = 0): Promise<boolean> {
    this.hush();
    if (!this.on.voice) return false;
    let heard = true;
    const mine = this.turn;
    this.telling = each;
    if (wait) await new Promise((go) => setTimeout(go, wait));
    for (const [i, address] of addresses.entries()) {
      const buffer = await Promise.race([this.load(address), new Promise<undefined>((go) => setTimeout(go, patience.voice))]);
      if (mine !== this.turn) return false;
      if (!buffer) {
        heard = false;
        continue;
      }
      if (this.on.music) this.fade('music', underVoice);
      each(i);
      const source = (this.speaking = this.start(buffer, this.volume.voice));
      const ended = await this.end(source, buffer.duration * 1000 + patience.voice);
      if (mine !== this.turn) return false;
      if (!ended) {
        this.hush();
        return false;
      }
      await new Promise((go) => setTimeout(go, 200));
      if (mine !== this.turn) return false;
    }
    this.hush();
    return heard;
  }
}

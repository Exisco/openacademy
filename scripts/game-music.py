"""Makes the music of the games for ages 7 to 10: python3 scripts/game-music.py. Needs mido, fluidsynth, ffmpeg and the Fluid sound font
(on Ubuntu: apt install fluidsynth fluid-soundfont-gm). The tune was written for Mulat: 24 lively bars that run on into themselves.
"""
import os, random, subprocess, tempfile
import mido
FONT = '/usr/share/sounds/sf2/FluidR3_GM.sf2'
OUT = 'src/games/sounds/music-middle.mp3'
SPEED, BARS, SR = 132, 24, 44100
TICKS = 480  # in a beat
HALF = TICKS // 2
random.seed(7)

C, Am, F, G, D7 = ('C', 36, (60, 64, 67, 72)), ('Am', 45, (60, 64, 69, 72)), ('F', 41, (60, 65, 69, 72)), ('G', 43, (59, 62, 67, 71)), ('D7', 38, (60, 62, 66, 69))
part_a = [C, Am, F, G, C, Am, (F, G), C]
part_b = [F, C, G, C, F, C, D7, G]
# Each note is (eighth of the bar, pitch, length in eighths).
tune_a = [
    [(0, 67, 1), (1, 72, 1), (2, 76, 2), (4, 74, 1), (5, 76, 1), (6, 79, 2)],
    [(0, 81, 2), (2, 79, 1), (3, 76, 3), (6, 72, 1), (7, 74, 1)],
    [(0, 72, 1), (1, 77, 1), (2, 81, 2), (4, 79, 1), (5, 77, 1), (6, 76, 1), (7, 77, 1)],
    [(0, 74, 3), (3, 71, 1), (4, 74, 2), (6, 67, 2)],
    [(0, 67, 1), (1, 72, 1), (2, 76, 2), (4, 74, 1), (5, 76, 1), (6, 79, 2)],
    [(0, 81, 2), (2, 79, 1), (3, 76, 3), (6, 79, 1), (7, 76, 1)],
    [(0, 81, 1), (1, 79, 1), (2, 77, 2), (4, 79, 1), (5, 77, 1), (6, 74, 2)],
    [(0, 72, 2), (2, 76, 1), (3, 79, 1), (4, 84, 3)],
]
tune_b = [
    [(0, 81, 1), (1, 81, 1), (3, 84, 2), (5, 81, 1), (6, 77, 2)],
    [(0, 79, 1), (1, 79, 1), (3, 76, 2), (5, 79, 3)],
    [(0, 77, 1), (1, 77, 1), (3, 74, 2), (5, 77, 1), (6, 71, 2)],
    [(0, 76, 1), (1, 76, 1), (3, 72, 2), (5, 76, 1), (6, 79, 2)],
    [(0, 81, 1), (1, 81, 1), (3, 84, 2), (5, 81, 1), (6, 77, 2)],
    [(0, 79, 1), (1, 79, 1), (3, 76, 2), (5, 72, 1), (6, 76, 2)],
    [(0, 78, 1), (1, 81, 1), (2, 78, 1), (3, 74, 2), (5, 76, 1), (6, 78, 2)],
    [(0, 79, 2), (2, 74, 2), (4, 67, 1), (5, 69, 1), (6, 71, 1), (7, 74, 1)],
]
chords, tune = part_a + part_a + part_b, tune_a + tune_a + tune_b
MARIMBA, WHISTLE, GUITAR, BASS, PLUCKED, DRUMS = 0, 1, 2, 3, 4, 9
sounds = {MARIMBA: 12, WHISTLE: 79, GUITAR: 24, BASS: 32, PLUCKED: 45}
places = {MARIMBA: 100, WHISTLE: 62, GUITAR: 84, BASS: 92, PLUCKED: 70, DRUMS: 74}

events = []
def note(channel, bar, eighth, pitch, length, loud, late=0):
    """Every second eighth comes a little late, which makes the tune bounce."""
    swing = 34 if eighth % 2 else 0
    start = bar * 8 * HALF + eighth * HALF + swing + late + random.randint(0, 6)
    events.append((start, 1, mido.Message('note_on', channel=channel, note=pitch, velocity=max(1, min(127, loud + random.randint(-6, 6))))))
    events.append((start + int(length * HALF * .92), 0, mido.Message('note_off', channel=channel, note=pitch)))

for turn in range(2):  # The second time through is kept, because the ends of the last notes ring on in it.
    for i in range(BARS):
        bar, second, last = turn * BARS + i, 8 <= i < 16, i >= 16
        for eighth, pitch, length in tune[i]:
            note(MARIMBA, bar, eighth, pitch, length, 98)
            if second: note(WHISTLE, bar, eighth, pitch, length, 74)
            if last: note(PLUCKED, bar, eighth, pitch - 12, 1, 84)
        both = chords[i] if isinstance(chords[i][0], tuple) else (chords[i], chords[i])
        # Strummed down on the beat and up after it, high on the neck, as a ukulele is.
        for eighth, down in ((0, 1), (2, 1), (3, 0), (5, 0), (6, 1), (7, 0)):
            shape = both[eighth >= 4][2]
            for n, pitch in enumerate(shape if down else shape[:0:-1]):
                note(GUITAR, bar, eighth, pitch + 0, 1.3, 74 if down else 58, n * 9)
        for eighth, up in ((0, 0), (3, 12), (4, 7), (6, 12)):
            root = both[eighth >= 4][1]
            note(BASS, bar, eighth, root + (0 if up == 7 and both[0] != both[1] else up), 1.2, 90 if up == 0 else 74)
        for eighth in range(8): note(DRUMS, bar, eighth, 70, .5, 66 if eighth % 2 == 0 else 46)  # shaker
        for eighth in (0, 4): note(DRUMS, bar, eighth, 36, .5, 58)
        if i >= 8:
            for eighth in (2, 6): note(DRUMS, bar, eighth, 39, .5, 52)  # claps
        if last:
            for eighth in (3, 7): note(DRUMS, bar, eighth, 76, .5, 50)  # wood block
        if i % 8 == 7: note(DRUMS, bar, 7, 54, .5, 54)

song = mido.MidiFile(ticks_per_beat=TICKS)
track = mido.MidiTrack(); song.tracks.append(track)
track.append(mido.MetaMessage('set_tempo', tempo=mido.bpm2tempo(SPEED)))
for channel, sound in sounds.items(): track.append(mido.Message('program_change', channel=channel, program=sound))
for channel, loud in places.items(): track.append(mido.Message('control_change', channel=channel, control=7, value=loud))
now = 0
for at, _, message in sorted(events, key=lambda e: (e[0], e[1])):
    track.append(message.copy(time=at - now)); now = at
with tempfile.TemporaryDirectory() as folder:
    song.save(f'{folder}/song.mid')
    subprocess.run(['fluidsynth', '-ni', '-g', '.6', '-r', str(SR), '-F', f'{folder}/song.wav', FONT, f'{folder}/song.mid'], check=True, stdout=subprocess.DEVNULL)
    length = BARS * 4 * 60 / SPEED
    # A gentle top and bottom, one channel, and small enough for a phone.
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{folder}/song.wav', '-af', f'atrim={length}:{2 * length},asetpts=PTS-STARTPTS,highpass=70,lowpass=9000,loudnorm=I=-18:TP=-2:LRA=9',
                    '-ac', '1', '-ar', '32000', '-b:a', '40k', OUT], check=True)
print(f'{length:.1f} seconds, {os.path.getsize(OUT) // 1024} KB')

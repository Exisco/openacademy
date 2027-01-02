"""Records lines with Kokoro, a free voice (Apache 2.0). scripts/kindergarten-voice.mjs and scripts/game-voice.mjs run it with
the folder that holds the voice, a JSON file of [name, line] or [name, line, speed], and the folder for the recordings.
The games also name the model and the voice, which are the same for now."""
import json
import os
import subprocess
import sys
import tempfile

import soundfile
from kokoro_onnx import Kokoro

voice, lines, recordings, *named = sys.argv[1:]
model, speaker = named or ("kokoro-v1.0.int8", "af_heart")
# Names that the voice would say wrongly, spelled as they sound.
said_as = {"Miso": "Meeso", "Tatay": "Tahtye"}
# Words that no English spelling gets right: what the voice makes of them, and what it should say, in its own sound letters.
sounds_like = {"Bayad po": "bˈɑːjɑd pˈoʊ", "Para po": "pˈɑːɾɑ pˈoʊ", "Salamat po": "sɑlˈɑːmɑt pˈoʊ", "carabao": "kˌæɹəbˈaʊ"}

kokoro = Kokoro(f"{voice}/{model}.onnx", f"{voice}/voices-v1.0.bin")
with open(lines, encoding="utf-8") as file:
    wanted = json.load(file)
with tempfile.TemporaryDirectory() as scratch:
    for name, line, *speed in wanted:
        text = line.replace("’", "'").replace("“", "").replace("”", "")
        for word, sound in said_as.items():
            text = text.replace(word, sound)
        pace = speed[0] if speed else 0.82
        if any(word in text for word in sounds_like):
            sounds = kokoro.tokenizer.phonemize(text, "en-us")
            for word, sound in sounds_like.items():
                wrong = kokoro.tokenizer.phonemize(word, "en-us")
                if word in text and wrong not in sounds:
                    raise SystemExit(f"{word} sounds different in: {line}")
                sounds = sounds.replace(wrong, sound)
            samples, rate = kokoro.create(sounds, voice=speaker, speed=pace, is_phonemes=True)
        else:
            samples, rate = kokoro.create(text, voice=speaker, speed=pace, lang="en-us")
        wav = os.path.join(scratch, "line.wav")
        soundfile.write(wav, samples, rate)
        mp3 = os.path.join(recordings, f"{name}.mp3")
        # It gets its name only when it is whole, because a recording that is there is never made again.
        subprocess.run(
            ["ffmpeg", "-v", "error", "-y", "-i", wav, "-af", "loudnorm=I=-17:TP=-2", "-ar", "24000", "-ac", "1", "-b:a", "48k", "-f", "mp3", f"{mp3}.part"],
            check=True,
        )
        os.replace(f"{mp3}.part", mp3)
        print(f"{name}  {len(samples) / rate:.1f} s  {line}")

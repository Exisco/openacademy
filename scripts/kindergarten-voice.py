"""Records lines with Kokoro, a free voice (Apache 2.0). scripts/kindergarten-voice.mjs runs it with the folder that holds
the voice, a JSON file of [name, line] pairs, and the folder for the recordings."""
import json
import os
import subprocess
import sys
import tempfile

import soundfile
from kokoro_onnx import Kokoro

voice, lines, recordings = sys.argv[1:]
# Names that the voice would say wrongly, spelled as they sound.
said_as = {"Miso": "Meeso", "Tatay": "Tahtye"}

kokoro = Kokoro(f"{voice}/kokoro-v1.0.int8.onnx", f"{voice}/voices-v1.0.bin")
with open(lines, encoding="utf-8") as file:
    pairs = json.load(file)
with tempfile.TemporaryDirectory() as scratch:
    for name, line in pairs:
        text = line.replace("’", "'").replace("“", "").replace("”", "")
        for word, sound in said_as.items():
            text = text.replace(word, sound)
        samples, rate = kokoro.create(text, voice="af_heart", speed=0.82, lang="en-us")
        wav = os.path.join(scratch, "line.wav")
        soundfile.write(wav, samples, rate)
        subprocess.run(
            ["ffmpeg", "-v", "error", "-y", "-i", wav, "-af", "loudnorm=I=-17:TP=-2", "-ar", "24000", "-ac", "1", "-b:a", "48k", os.path.join(recordings, f"{name}.mp3")],
            check=True,
        )
        print(f"{name}  {len(samples) / rate:.1f} s  {line}")

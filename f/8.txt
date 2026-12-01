# A quiet pad under the dialogue, synthesized: cold chords until the turn line, warm after. usage: python3 audio.py build/audio.wav
import json, pathlib, sys, numpy as np
from scipy.io import wavfile
TL = json.loads((pathlib.Path(__file__).parent / "build" / "timeline.json").read_text()); DUR = TL["total"]; L = TL["lines"]; TURN = L[TL["turn"]]["t1"]
SR = 44100; N = int(SR * DUR); out = np.zeros(N); hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def add(at, sig):
    a = int(at * SR)
    if 0 <= a < N: out[a:a + len(sig)] += sig[:N - a]
def pad(notes, dur):
    t = np.arange(int(SR * dur)) / SR
    return sum(np.sin(2 * np.pi * hz(n) * t * d) for n in notes for d in (1, 1.004, 0.997)) / (3 * len(notes)) * np.clip(t / 2.5, 0, 1) * np.clip((dur - t) / 2.5, 0, 1)
def plink(at, m, g=0.25, dec=1.6):
    t = np.arange(int(SR * 3)) / SR; add(at, g * np.exp(-t * dec) * (np.sin(2 * np.pi * hz(m) * t) + 0.3 * np.sin(4 * np.pi * hz(m) * t) * np.exp(-t * 8)))
COLD, WARM = [[50, 53, 57, 64], [46, 53, 57, 62], [43, 50, 55, 58]], [[53, 57, 60, 67], [48, 55, 60, 64], [46, 53, 58, 62]]
t0, k = 0.0, 0
while t0 < DUR: add(t0, 0.5 * pad((WARM if t0 > TURN - 2 else COLD)[k % 3], 9.0)); t0 += 6.5; k += 1
plink(0.4, 69, 0.2); plink(TURN + 0.3, 77); plink(TURN + 0.9, 81, 0.2); plink(L[-1]["t1"] + 0.3, 77); plink(L[-1]["t1"] + 0.3, 84, 0.2); plink(L[-1]["t1"] + 1.1, 89, 0.18)
t = np.arange(N) / SR; out *= np.clip((DUR - t) / 1.5, 0, 1); out = out / np.abs(out).max() * 0.7
wavfile.write(sys.argv[1], SR, (np.stack([out, out], 1) * 32767).astype(np.int16))

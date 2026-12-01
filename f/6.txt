# Voices and timing for the reel, from script.json. Reads ELEVENLABS_API_KEY from the environment or ./.env (never printed).
# usage: python3 voices.py -> build/narr/<n>.mp3 + .json, build/timeline.js|json (lines, captions, mouth loudness, turn), build/narration.wav
# script.json: {"voices": {speaker: voice_id}, "lines": [[speaker, text, pause_before_seconds], ...], "turn": line index where the mood turns, "tail": seconds}
# Lines are cached by speaker + text, so only changed lines are sent to ElevenLabs again.
import array, base64, json, math, os, pathlib, subprocess, sys, urllib.request

HERE = pathlib.Path(__file__).parent
API, FPS = "https://api.elevenlabs.io", 24
SCRIPT = json.loads((HERE / "script.json").read_text())
VOICE, LINES, TAIL = SCRIPT["voices"], SCRIPT["lines"], SCRIPT.get("tail", 2.5)

def key():
    k = os.environ.get("ELEVENLABS_API_KEY")
    env = HERE / ".env"
    if not k and env.exists():
        for line in env.read_text().splitlines():
            if line.startswith("ELEVENLABS_API_KEY="):
                k = line.split("=", 1)[1].strip().strip('"\'')
    return k or sys.exit("No ELEVENLABS_API_KEY in the environment or in " + str(env))

def tts(voice, text):
    req = urllib.request.Request(f"{API}/v1/text-to-speech/{voice}/with-timestamps?output_format=mp3_44100_128",
        data=json.dumps({"text": text, "model_id": "eleven_multilingual_v2",
                         "voice_settings": {"stability": 0.5, "similarity_boost": 0.75, "style": 0.3, "speed": 0.95}}).encode(),
        headers={"xi-api-key": key(), "Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=180) as r:
        return json.load(r)

def loudness(mp3):
    """RMS per video frame, from the decoded line. Drives the mouths."""
    pcm = array.array("h", subprocess.run(["ffmpeg", "-loglevel", "error", "-i", str(mp3), "-ac", "1", "-ar", "24000", "-f", "s16le", "-"], capture_output=True, check=True).stdout)
    step = 24000 // FPS
    return [math.sqrt(sum(v * v for v in pcm[i:i + step]) / step) for i in range(0, len(pcm) - step, step)]

out = HERE / "build" / "narr"; out.mkdir(parents=True, exist_ok=True)
lines, caps, t = [], [], 0.0
amp = {k: [] for k in VOICE}
for n, (who, text, pause) in enumerate(LINES):
    meta = out / f"{n}.json"
    if not (meta.exists() and json.loads(meta.read_text()).get("key") == who + text):
        r = tts(VOICE[who], text)
        (out / f"{n}.mp3").write_bytes(base64.b64decode(r["audio_base64"]))
        meta.write_text(json.dumps({"key": who + text, "alignment": r["alignment"]}))
    al = json.loads(meta.read_text())["alignment"]
    chars, starts, ends = al["characters"], al["character_start_times_seconds"], al["character_end_times_seconds"]
    t0 = t + pause; t1 = t0 + ends[-1]
    lines.append({"who": who, "t0": round(t0, 3), "t1": round(t1, 3), "text": text})
    words, cur = [], None                                    # captions: break at sentence ends, or before 30 characters
    for ch, a, b in zip(chars, starts, ends):
        if ch.isspace(): cur = None
        elif cur is None: cur = [ch, a, b]; words.append(cur)
        else: cur[0] += ch; cur[2] = b
    row = []
    def flush():
        if row:
            caps.append({"who": who, "t0": round(t0 + row[0][1], 3), "t1": round(t0 + row[-1][2], 3), "text": " ".join(w[0] for w in row)}); row.clear()
    for w in words:
        if row and len(" ".join(x[0] for x in row) + " " + w[0]) > 30: flush()
        row.append(w)
        if w[0][-1] in ".?!" or w[0].endswith("..."): flush()
    flush()
    rms, f0 = loudness(out / f"{n}.mp3"), round(t0 * FPS)
    for k in amp: amp[k] += [0.0] * (f0 + len(rms) - len(amp[k]))
    for i, v in enumerate(rms): amp[who][f0 + i] = v
    t = t1
for c, nxt in zip(caps, caps[1:] + [None]):                  # hold each caption until just before the next one, at most 1.2 s extra
    c["t1"] = round(min(c["t1"] + 1.2, nxt["t0"] - 0.08) if nxt else c["t1"] + 1.2, 3)
total = round(round((t + TAIL) * FPS) / FPS, 4)
for k in amp:
    top = sorted(amp[k])[int(len(amp[k]) * 0.97)] or 1
    amp[k] = [round(min(1, v / top), 2) for v in amp[k]] + [0] * (round(total * FPS) + 2 - len(amp[k]))
tl = {"lines": lines, "caps": caps, "amp": amp, "total": total, "fps": FPS, "turn": SCRIPT.get("turn", len(lines) - 1)}
(HERE / "build" / "timeline.json").write_text(json.dumps(tl))
(HERE / "build" / "timeline.js").write_text("window.TL=" + json.dumps(tl) + ";")
cmd, parts = ["ffmpeg", "-y", "-loglevel", "error"], []
for n, l in enumerate(lines):
    cmd += ["-i", str(out / f"{n}.mp3")]; parts.append(f"[{n}:a]adelay={int(l['t0'] * 1000)}:all=1[a{n}]")
mix = ";".join(parts) + ";" + "".join(f"[a{n}]" for n in range(len(lines))) + f"amix=inputs={len(lines)}:duration=longest:normalize=0,apad=whole_dur={total}[o]"
subprocess.run(cmd + ["-filter_complex", mix, "-map", "[o]", "-t", str(total), str(HERE / "build" / "narration.wav")], check=True)
print("total", total, "s;", len(caps), "captions;", sum(len(l[1].split()) for l in LINES), "words; first voice at", lines[0]["t0"], "s")
for l in lines: print(f"  {l['t0']:6.2f}-{l['t1']:6.2f} {l['who']} {l['text']}")

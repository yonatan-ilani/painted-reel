#!/bin/sh
# One command: voices + timeline -> bundle -> frames -> pad -> mix -> reel.mp4 (+ contact sheet, + a copy under 15 MB for sharing).
# Needs node, ffmpeg, Python with numpy+scipy, and an ElevenLabs key (only called for lines whose text or voice changed).
set -e; cd "$(dirname "$0")"
PY="$HOME/.cache/painted-reel/venv/bin/python3"; [ -x "$PY" ] || PY=python3
python3 voices.py
node_modules/.bin/esbuild scene.js --bundle --format=iife --outfile=build/bundle.js --log-level=warning
node render.mjs
"$PY" audio.py build/audio.wav
ffmpeg -y -loglevel error -i build/video.mp4 -i build/narration.wav -i build/audio.wav \
  -filter_complex "[1:a]volume=1.5[v];[2:a]volume=0.2[m];[v][m]amix=inputs=2:duration=longest:normalize=0,loudnorm=I=-16:TP=-1.5[a]" \
  -map 0:v -map "[a]" -c:v libx264 -crf 23 -preset slow -pix_fmt yuv420p -movflags +faststart -c:a aac -b:a 192k -ar 48000 -shortest reel.mp4
ffmpeg -y -loglevel error -i reel.mp4 -vf "fps=1/2.5,scale=240:-1,tile=9x2" -frames:v 1 reel-contact.jpg
ffmpeg -y -loglevel error -i reel.mp4 -c:v libx264 -b:v 2500k -maxrate 2900k -bufsize 5000k -preset slow -pix_fmt yuv420p -c:a aac -b:a 128k -movflags +faststart reel-share.mp4
echo "built reel.mp4 ($(ffprobe -v error -show_entries format=duration -of csv=p=0 reel.mp4) s), reel-contact.jpg, reel-share.mp4"

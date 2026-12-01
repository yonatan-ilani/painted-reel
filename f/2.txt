#!/bin/sh
# Start a painted-reel project from the skill's template and check the tools it needs.
# usage: new_reel.sh <project-folder>
set -e
HERE="$(cd "$(dirname "$0")" && pwd)"; P="$1"
[ -z "$P" ] && { echo "usage: new_reel.sh <project-folder>"; exit 1; }
[ -e "$P/scene.js" ] && { echo "$P already has a project; not overwriting"; exit 1; }
for t in node ffmpeg python3; do command -v $t >/dev/null || { echo "missing: $t (brew install $t)"; exit 1; }; done
mkdir -p "$P"; cp -R "$HERE/../template/." "$P/"; cd "$P"
npm install --silent --no-audit --no-fund
npx playwright install chromium >/dev/null 2>&1 || echo "note: could not install Playwright's Chromium; run: npx playwright install chromium"
if ! python3 -c "import numpy, scipy" 2>/dev/null; then   # the music needs numpy + scipy; keep them in a private venv
  V="$HOME/.cache/painted-reel/venv"; [ -x "$V/bin/python3" ] || python3 -m venv "$V"
  "$V/bin/python3" -c "import numpy, scipy" 2>/dev/null || "$V/bin/pip" install -q numpy scipy
fi
echo "ready: $P  (edit script.json and scene.js, put ELEVENLABS_API_KEY in $P/.env, then: sh build.sh)"

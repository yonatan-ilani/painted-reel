# Painted reel: reference

## How a frame is made

```
script.json ──▶ voices.py ──▶ build/timeline.js   lines, captions, loudness per frame, turn
                          └─▶ build/narration.wav
scene.js + kit.js ──esbuild──▶ build/bundle.js
index.html?render=1 ──render.mjs (headless Chromium, GPU)──▶ build/video.mp4   one JPEG per frame, piped to ffmpeg
audio.py ──▶ build/audio.wav
build.sh mixes voice + pad at -16 LUFS ──▶ reel.mp4, reel-contact.jpg, reel-share.mp4
```

The picture never guesses timing. Every cut, caption and mouth movement reads `window.TL`, which comes from the voices. Change the script and everything follows.

`window.seek(t)` must depend only on `t`: the renderer asks for frames by time, and the player loops them. No `Date.now`, no `Math.random` (use `rng(seed)` or the shared `R`), nothing carried over from the previous frame.

## The timeline (`window.TL`)

| Field | Meaning |
|---|---|
| `lines[i]` | `{who, t0, t1, text}`, seconds |
| `caps[i]` | `{who, t0, t1, text}`, a caption of at most about 30 characters; the kit wraps it onto two rows |
| `amp[who][frame]` | loudness 0..1 of that speaker at 24 frames per second; use `ampAt(who, t)` |
| `turn` | index of the line where the mood changes; `audio.py` goes from cold to warm chords there |
| `total`, `fps` | length in seconds, 24 |

## Kit API (`kit.js`)

- `part(geometry, baseColour, [x,y,z], paintOptions | [several], parent?)` adds a mesh and covers it in strokes. Bake scale into the geometry (`new THREE.SphereGeometry(1,36,26).scale(.3,.4,.2)`), not the mesh, or strokes distort. Strokes are children of the mesh and follow it.
- `paint(mesh, {n, len, wid, dir, jit, tilt, colors, accent, vary, lift})`. See the comments in the file. Starting points that worked:

| Surface | len | wid | jit | tilt | vary | notes |
|---|---|---|---|---|---|---|
| Wall | 0.34 | 0.03 | 0.25 | 0.05 | 0.2 | `dir` from a swirl function of the point |
| Wood (table, shelf) | 0.22–0.26 | 0.03–0.04 | 0.15 | 0.05 | 0.2 | along the grain |
| Clothing | 0.14 | 0.06 | 0.3 | 0.05 | 0.1 | combed downward; add a thin layer of lighter strokes and about 2% contrasting dashes |
| Skin | 0.07 | 0.03 | 0.45 | 0.02 | 0.06 | pale, low variation |
| Hair | 0.10 | 0.04 | 0.9 | 0.25 | 0.2 | plus a sparse lighter layer with more lift |
| Small props | 0.04–0.06 | 0.02 | 0.4 | 0.04 | 0.1 | |

- `feat(parent, geometry, material, x, y, z, rotZ)` adds a flat unpainted shape (eyes, brows, mouth, dashes) with `ink` or `white`. Place it at least 0.012 beyond the painted surface.
- `ampAt(who, t)`, `speaking(who, t)` for mouths, head turns and listening poses.
- `run({cams, order, opening, openingHold, hook, hookUntil, update, styles, capY})` starts the film. `cams` are `[from, to, lookAt]` triples; `order` has one camera per line, so the picture cuts on each change of speaker; `opening` is the hook image and holds until `openingHold` seconds into the first line.

## Building a scene

- **Compose for a portrait frame.** The horizontal view is narrow: at field of view 40 the visible width is about 0.41 × distance. A subject that should fill half the width needs the camera about five times its width away.
- **Three to five camera setups are enough:** each speaker in a medium shot, a closer one for the turn, one shot of both, and one insert for the hook.
- **Light tells the story.** One warm key, one cool directional, and blend between them on the `turn` line. Coloured light makes skin look blotchy; raise ambient before raising colour.
- **Faces:** eyes are a white ellipse, a dark iris and a lid bar; a blink scales the white and iris to 0.1 in y. Mouths are a dark ellipse scaled by loudness. This is not lip-sync and should not be described as such.
- **Readable flat things** (screens, signs, book covers with text) stay unpainted: a canvas texture on a `MeshBasicMaterial`.

## Rendering

- `render.mjs` launches Chromium with `--headless=new --use-angle=metal --enable-gpu --ignore-gpu-blocklist` and prints the renderer it got. On an Apple M4 Pro this scene took about 30–90 ms per frame; with the software renderer it took about 1.8 seconds per frame.
- On a machine without Metal, set `REEL_GL_ARGS` (for example `--use-angle=swiftshader --enable-unsafe-swiftshader`) and expect it to be slow.
- Paint texture compresses badly: the 40-second example is about 74 MB at CRF 23. `reel-share.mp4` is a 2.5 Mbit/s copy for hosting and messaging.
- Stroke counts in the tens of thousands are fine. The first frame costs more because every `paint()` runs at load.

## Voices

- `voices.py` uses ElevenLabs `POST /v1/text-to-speech/{voice_id}/with-timestamps` with model `eleven_multilingual_v2`. A voice ID from the public library works for speech even when the account's voice lookup says "not found".
- The key is read from the environment or `$P/.env`. Never echo it, log it or pass it on a command line that gets printed.
- ElevenLabs' free plan carries no commercial licence. Say so if the reel may be published.
- Kokoro (local, free) is an alternative for English narration; it has no Hebrew.

## What this look cannot do well

Say these before the user discovers them:

- **Heads are built from spheres**, so characters read as mannequins next to sculpted models. A real head needs a model made in a 3D tool, which can then be painted with the same `paint()`.
- **Acting is limited** to poses, head turns, blinks, brows and loudness-driven mouths.
- **Hands are lumps.** Keep them resting or out of frame.
- **Strokes are more uniform** than hand-painted reference work.

## Instagram facts gathered in November 2026 (recheck before relying on them)

- Reels longer than 3 minutes are not recommended to new audiences; under that, studies disagree about the best length.
- Instagram measures skips in the first 3 seconds; one sample put average watch time at 8.5 seconds.
- Publishing through the API needs a professional account, an app with `instagram_business_content_publish`, and a token that lasts 60 days and can be refreshed. The API has an `is_ai_generated` flag; set it for these reels.

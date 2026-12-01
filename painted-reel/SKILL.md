---
name: painted-reel
description: Make a short vertical reel (9:16, about 30–90 seconds) in a painted-3D look, where simple three.js models are covered in thick brush strokes, with two-voice ElevenLabs dialogue or narration, a hook on the first frame, burned-in captions and synthesized music, rendered to MP4 on this machine. Use when the user asks for a reel, short, explainer or meditation video "in the painted style", "like the envy dialogue", "painted 3D", "brush-stroke animation", or wants another video in the reels-maker series; also when they ask to change or re-render one of those videos.
---

# Painted reel

A reel is one project folder: a script, a scene, and one build command. `SK` is this skill's folder, `P` the project.

## Quick start

```sh
sh "$SK/scripts/new_reel.sh" "$P"   # copies the template, installs three + esbuild + playwright, sets up Python
# put ELEVENLABS_API_KEY=... in $P/.env (never print it, never paste it in chat)
cd "$P" && sh build.sh               # -> reel.mp4, reel-contact.jpg, reel-share.mp4 (under 15 MB)
```

The template is a finished 40-second example ("How wonderful for him"). It builds in about a minute on a Mac. Replace its script and scene; keep `kit.js`, `voices.py`, `render.mjs` and `build.sh` as they are unless the kit itself needs a new ability.

## Workflow

1. **Hook first.** Before anything else, write the hook and show it to the user with the script. See the rules below.
2. **Script** in `script.json`: speakers and their voice IDs, the lines with a pause before each, and `turn` (the line where the mood changes). Aim for 30–90 seconds; never reach 3 minutes. If the script teaches something from a tradition or an author, paraphrase, credit the source, and tell the user which claims you could not verify.
3. **Voices:** `python3 voices.py`. It only calls ElevenLabs for lines whose speaker or text changed, and prints the timing of every line. Say which key is being used and roughly how many characters.
4. **Scene** in `scene.js`: build the set and cast with `part()` and `paint()`, list the cameras, give one camera name per line in `order`, and pose everything in `update(t)`. Read [REFERENCE.md](REFERENCE.md) before writing scene code.
5. **Check stills before the full render:** `node_modules/.bin/esbuild scene.js --bundle --format=iife --outfile=build/bundle.js && node render.mjs --stills 0,3,9,20` then Read `build/stills.jpg`. Take one still per kind of shot, plus frame 0. Fix what is wrong and look again.
6. **Build:** `sh build.sh`. Read `reel-contact.jpg`. Open `reel.mp4` for the user.
7. **Report honestly.** You saw stills, not motion and not sound: say so. List what looks weak.

## Rules that came from real feedback

- **The hook is on frame one.** Three to seven large words naming the viewer's own situation, the first voice within about half a second, something already moving, and no fade-in, title card or silent establishing shot. `run({hook: [...]})` draws it; check frame 0 is not black.
- **Captions:** large, plain, one style per voice. At most three to five animated or decorated words in a whole video; more reads as childish.
- **Original characters only.** Borrow a reference's technique and mood, never its characters, scenes or premise. No likenesses of real people and no portraits of religious figures.
- **Physics has to make sense.** Things rest on surfaces; nothing hops or floats without a reason.
- **Keep action clear of Instagram's interface:** important things between about y 270 and y 1250 of 1920.
- **Ask before anything leaves the machine.** Publishing, uploading and posting need the user's explicit go-ahead each time.
- **Nothing personal goes to outside services.** Scripts sent to ElevenLabs must not contain real people's private details.

## When it goes wrong

| Symptom | Cause and fix |
|---|---|
| Render takes seconds per frame | Software rendering. `render.mjs` prints the renderer; it must say Metal (or a real GPU). See REFERENCE.md, "Rendering". |
| Surfaces look like fur or hay | Strokes too thin, tilted or contrasty. Widen them, lower `tilt` and `jit`. |
| Eyes, mouth or a screen are buried in paint | Features must sit further out than the strokes' `lift`; leave screens unpainted. |
| First frame is black | A fade-in crept back. There must be none. |
| Skin looks blotchy | Too much `vary` or strong coloured light. Keep skin `vary` near 0.06. |

More detail, the kit's API and the limits of this look: [REFERENCE.md](REFERENCE.md).

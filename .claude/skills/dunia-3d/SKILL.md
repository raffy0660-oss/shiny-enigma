---
name: dunia-3d
description: >
  The user's 3D environments for their YouTube Shorts, with the character slot left open for any model:
  the AAA throne room built in Blender (stone hall, stained glass, chandelier, gold throne, chessboard floor,
  per-emotion lighting, flood/underwater FX) and the three.js animated worlds (city, apartment, office,
  exterior) with Remotion explainer overlays. Use when the user wants a 3D set/background/world, wants to put
  their own character model (.glb/.fbx/.obj/.blend) into the castle or a 3D world, or asks for the "istana",
  "dunia 3D", "environment 3D" or the cinematic camera/lighting style. Pion Raja itself was removed at the
  user's request (28 Nov 2026): never bring the Pion character back unless asked.
---

# Dunia 3D (environment only, any character)

Talk to the user in Indonesian. The user runs this on an Android phone (Termux + PRoot Ubuntu, aarch64,
CPU only): Blender 5.0.1 from apt, no OIDN denoiser, Cycles on CPU. Keep test renders small
(540x960, 16-32 samples, `--novolume`) and only go big when the user approves the look.

## What is here

| Path | What |
|---|---|
| `istana_blender/build_castle.py` | The Blender throne room. Run: `blender -b -P build_castle.py -- --out /abs/castle.blend --render /abs/out.png [--samples 96] [--res 1080x1920] [--novolume] [--mood warm\|window\|chandelier] [--emotion hangat\|marah\|sedih\|kaget\|licik\|duit\|misteri]` |
| `build_castle.py --model FILE` | **Your own character** in Pion's place (.glb/.gltf/.fbx/.obj/.stl/.blend). Scaled to `--height` (default 4.65 units, times PION_SCALE 1.6), feet at the origin, on the red carpet, lit and shadowed by the room. `--rotz DEG` turns it to face the camera |
| `build_castle.py --nochar` | Empty room (clean plate) |
| `istana_blender/water_fx.py` | Leak, wall burst, flood, underwater look, bubbles |
| `istana_blender/emotion_sheet.py`, `light_check.py` | Lighting per emotion sheet; light check |
| `istana_blender/castle_video.py`, `comp_pion.py` | Old video pipeline that composites a 2D engine character onto the castle. It still expects the removed Pion engine: adapt it (feed your own transparent PNG frames) before use |
| `istana_blender/studio/` | Browser studio (three.js) of the castle: mood lights, camera plan, orbit cam |
| `istana_blender/remotion/` | Remotion overlay layer (dimension lines on 3D points, counters, pops, captions, cut flashes) |
| `istana_blender/PANDUAN_ISTANA3D.md` | Full castle guide (written for Pion: read "Pion" as "the character") |
| `contoh/kota_threejs/` | three.js city world + Remotion overlay + SFX + assembly (Las Vegas Sphere video) |
| `contoh/dunia_karakter_threejs/` | three.js sets (apartment, office, exterior) + `charlayer.js`: a 2D character card standing INSIDE the 3D world with occlusion, received light and real shadows. Template for new 3D-world videos |
| `engine/camplan.js`, `camease.js`, `moods.json` | Camera plan (eased zooms, per-mood tilt) and expression -> lighting mood map |
| `engine/integrate.py`, `smooth_track.py`, `sfx.py` | Compositing match (sharpness, light wrap, grain), track de-jitter, procedural SFX |
| `PANDUAN_DUNIA3D.md`, `PROMPT_AI_DUNIA3D.md` | three.js world guide (Mode 4) |
| `PANDUAN_INTEGRASI3D.md` | How a character sits inside the 3D world (shadows, contact, camera angle) |
| `PANDUAN_SINEMATIK.md`, `PANDUAN_KUALITAS.md` | Cinematic camera/light style and measured quality targets from the user's reference Shorts |
| `referensi/` | Reference images: environment, lighting, camera, integration, angles, zoom curve |

The guides were written while Pion was the star; their scene, light and camera rules still apply to
any character. Pion-specific parts (expressions, gestures, the WebGL Pion engine) no longer exist here.

Helper skills installed alongside: `blender-modeling`, `blender-materials`, `scenario-blender-expert`,
`scenario-blender-lighting-rendering` (build_castle picks up its bloom/vignette automatically),
`threejs-aaa-graphics-builder`, plus all `threejs-*` and `remotion-best-practices`.

## Phone notes (checked 28 Nov 2026)

- Use absolute paths for `--render`; a relative one fails to save.
- 540x960, 16 samples, `--novolume`, with a model: about 1.5 min to build+render, grainy (no denoiser).
  Raise samples for finals; volumetric god rays (`--novolume` off) cost much more.
- glTF import/export needs `python3-numpy` (installed). Draco-compressed .glb will not load
  (no Draco library in the Ubuntu Blender): re-export without Draco.
- Node 22 + npm (apt) and Playwright 1.64.1 with Chromium 156 for ARM64 are installed in `/root/tools/playwright`
  (three@0.186.0 there too). Chromium's SwiftShader crashes on the first WebGL draw here, so always launch through
  `require('/root/tools/playwright/launch.js').launch()`: Mesa llvmpipe via ANGLE EGL, `EGL_PLATFORM=surfaceless`,
  `--use-gl=angle --use-angle=gl-egl --ignore-gpu-blocklist --disable-gpu-sandbox` (checked 28 Nov 2026: three.js
  scene with shadows renders in ~5 s). Read pixels with `canvas.toDataURL()` + `preserveDrawingBuffer: true`.
  Serve pages over `python3 -m http.server` (ES modules do not load from file://).
- To show a result, send the PNG to the user with SendUserFile (or serve the folder on 127.0.0.1:8080).

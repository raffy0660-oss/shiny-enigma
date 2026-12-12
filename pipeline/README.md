# Shorts pipeline

One command turns a **brief** (JSON) + raw clips + a voice-over into a finished 1080x1920 mp4 with captions, camera moves,
sound effects and automatic QA. Style rules live in `../STYLE.md`.

```
python3 pipeline/run.py pipeline/briefs/<name>.json            # init vo sfx gen cut render qa
python3 pipeline/run.py pipeline/briefs/<name>.json gen cut render qa   # after changing shots in the brief
python3 pipeline/run.py pipeline/briefs/<name>.json cut t05    # re-cut one shot
```
Output: `herk-edit-kit/video-projects/<name>/renders/<name>_vN.mp4` (+ `contact_sheet.png`). `video-projects` is gitignored.

## Workflow per video (keep it cheap)
1. Download `Ai Editor.zip` from Drive into its own fresh dir. Ignore files starting with `.trashed-`.
2. Copy the raw clips to one folder under **short names** (`a1.mp4`, `a2.mp4` ...).
3. `python3 -I pipeline/scenecuts.py <raw_dir> a1 a2 ...` lists scene cuts inside each clip. A shot window must not cross one.
4. Run the `vo` step first: it transcribes and prints word start times. Use those as `"at"`.
5. Look at **few** contact sheets (`sheet.py`, ~0.5s step, one per clip) and choose windows. Each image costs tokens.
6. Write the brief (copy `briefs/TEMPLATE.json`; `briefs/pencil-short.json` is a full example), run, read the QA output, look at the contact sheet once, deliver.

## Brief fields
- `at`: shot start in ORIGINAL VO seconds (use a word start). The shot runs until the next shot's `at`.
- `in`: in-point in the raw clip (s). `mirror`: true unless the object shows readable text.
- `cam`: `{"static":[scale,cx,cy]}` (no motion), `{"zoom":[[s,cx,cy],[s,cx,cy]]}` (one eased move), or `"kfs":[[u,s,cx,cy],...]`.
  cx,cy are fractions of the SOURCE frame (0..1). Moves use `power3.inOut`.
- `hide`: `[top,bottom]` fractions to crop out creator burned-in captions (forces a minimum scale; the generator logs it).
- `ov`: overlays `{"t":"arrow"|"ring","u":0..1,"cx","cy"}` aimed at a source point; the log warns if one lands on the caption band.
- `slow`: stretch factor (1.12 = 12% slower) when a clean window is slightly too short.
- `sfx`: `{id,file,shot,at,dur,vol}`; `at` is seconds after the shot starts. Time it to the visible action. `sfx_prompts` generates missing files.
- `colors`: caption keyword colors `g` green, `b` blue, `y` yellow, `r` red.
- `mood`: informational (see STYLE.md presets).

## Guarantees / checks built in
- Glitch-free cuts (trim on decoded video, no B-frames, frame-grid aligned, 2-frame overlap under the next cut, first 6 frames verified).
- `cut.py` warns when a window contains a source scene cut or runs past the clip end.
- `qa.py`: frame count, black frames, planned-cut alignment, unplanned spikes, audio levels, contact sheet.

## Needs
Node + `npm ci` in `herk-edit-kit`, ffmpeg, python3 with numpy. ElevenLabs key is a network secret on the environment
(host `api.elevenlabs.io`); never put keys in files or chat.

## Removing creator text with VMake (optional)
1. `python3 pipeline/run.py <brief> plate` renders `renders/<name>_plate.mp4`: picture and audio only, no captions or overlays.
2. Remove text from that plate in VMake (connector `remove_elements`, or the VMake app). Via the connector it is about 50 credits per video file, billed per file, not per second.
3. Put the cleaned file in the project's `assets/` and set `"base_video": "<file>.mp4"` in the brief. Then `gen render qa` lays captions, overlays and SFX over the clean plate.
The connector needs hosts `kapkap-common.upload.vmake.ai` (upload) and `kapkap-common.stariidata.com` (media) allowed on the environment.

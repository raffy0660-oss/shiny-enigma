#!/usr/bin/env python3
"""One-command Short pipeline.
  python3 pipeline/run.py <brief.json> [steps]      steps: init vo sfx gen cut render qa   (default: all)
Examples:
  python3 pipeline/run.py pipeline/briefs/my-video.json            # everything
  python3 pipeline/run.py pipeline/briefs/my-video.json gen cut render qa   # after editing shots in the brief
  python3 pipeline/run.py pipeline/briefs/my-video.json cut t05    # re-cut one shot
ElevenLabs key is never handled here: the environment proxy injects it for api.elevenlabs.io."""
import json, os, shutil, subprocess, sys, re
HERE=os.path.dirname(os.path.abspath(__file__)); REPO=os.path.dirname(HERE)
brief_path=os.path.abspath(sys.argv[1]); brief=json.load(open(brief_path))
rest=sys.argv[2:]
STEPS=["init","vo","sfx","gen","cut","render","qa","plate"]
steps=[s for s in rest if s in STEPS] or [s for s in STEPS if s!="plate"]
extra=[s for s in rest if s not in STEPS]
PD=os.environ.get("PROJECT_DIR") or os.path.join(REPO,"herk-edit-kit","video-projects",brief["name"])
os.environ["PROJECT_DIR"]=PD
A=PD+"/assets"
def sh(*a,**k): return subprocess.run(list(a),check=True,**k)

if "init" in steps:
    os.makedirs(A+"/shots",exist_ok=True); os.makedirs(A+"/sfx",exist_ok=True); os.makedirs(PD+"/renders",exist_ok=True)
    for n in ("gsap.min.js",): shutil.copy(HERE+"/assets/"+n,A+"/"+n)
    if not os.path.isdir(A+"/fonts"): shutil.copytree(HERE+"/assets/fonts",A+"/fonts")
    json.dump({"id":brief["name"],"name":brief["name"],"width":1080,"height":1920,"fps":30},open(PD+"/meta.json","w"))
    json.dump({"$schema":"https://hyperframes.heygen.com/schema/hyperframes.json","registry":"https://raw.githubusercontent.com/heygen-com/hyperframes/main/registry","paths":{"blocks":"compositions","components":"compositions/components","assets":"assets"}},open(PD+"/hyperframes.json","w"),indent=2)
    print("init ok:",PD)

if "vo" in steps:
    if not os.path.exists(A+"/vo.mp3"): shutil.copy(brief["vo"],A+"/vo.mp3")
    if not os.path.exists(A+"/vo.json"):
        code=subprocess.run(["curl","-s","--cacert","/root/.ccr/ca-bundle.crt","-X","POST","https://api.elevenlabs.io/v1/speech-to-text","-F","model_id=scribe_v1","-F","timestamps_granularity=word","-F","language_code="+brief.get("language","en"),"-F","file=@"+A+"/vo.mp3","-o",A+"/vo.json","-w","%{http_code}"],capture_output=True,text=True).stdout
        if code!="200": sys.exit("transcription failed HTTP "+code+" (is the ElevenLabs credential saved for api.elevenlabs.io?)")
    d=json.load(open(A+"/vo.json")); print("transcript:",d.get("text","")[:300])
    words=[w for w in d["words"] if w["type"]=="word"]
    print("word times:", " ".join(f"{w['text']}@{w['start']:.2f}" for w in words))
    sh("python3","-I",HERE+"/voedit.py",A)

if "sfx" in steps:
    for name,spec in (brief.get("sfx_prompts") or {}).items():
        out=f"{A}/sfx/{name}.mp3"
        if os.path.exists(out) and os.path.getsize(out)>1000: continue
        body=json.dumps({"text":spec["text"],"duration_seconds":max(0.5,spec.get("dur",1.0)),"prompt_influence":0.6})
        code=subprocess.run(["curl","-s","--cacert","/root/.ccr/ca-bundle.crt","-X","POST","https://api.elevenlabs.io/v1/sound-generation","-H","Content-Type: application/json","-d",body,"-o",out,"-w","%{http_code}"],capture_output=True,text=True).stdout
        print("sfx",name,code)

if "gen" in steps: sh("node",HERE+"/gen.mjs",brief_path)
if "cut" in steps: sh("python3","-I",HERE+"/cut.py",brief_path,*extra)
if "render" in steps:
    os.chdir(PD)
    lint=subprocess.run(["npx","hyperframes","lint"],capture_output=True,text=True).stdout
    print([l for l in lint.splitlines() if "error(s)" in l])
    n=1
    while os.path.exists(f"renders/{brief['name']}_v{n}.mp4"): n+=1
    out=f"renders/{brief['name']}_v{n}.mp4"
    r=subprocess.run(["npx","hyperframes","render","--quality","high","--output",out],capture_output=True,text=True)
    if r.returncode: sys.exit((r.stdout+r.stderr)[-1500:])
    print("rendered:",PD+"/"+out)
if "plate" in steps:
    # picture-only render (no captions/overlays) for VMake text removal; then restore the normal composition
    os.chdir(PD); out=f"renders/{brief['name']}_plate.mp4"
    subprocess.run(["node",HERE+"/gen.mjs",brief_path],env={**os.environ,"PLATE":"1"},check=True,capture_output=True)
    r=subprocess.run(["npx","hyperframes","render","--quality","high","--output",out],capture_output=True,text=True)
    subprocess.run(["node",HERE+"/gen.mjs",brief_path],check=True,capture_output=True)
    if r.returncode: sys.exit((r.stdout+r.stderr)[-1500:])
    print("plate:",PD+"/"+out)
if "qa" in steps: sh("python3","-I",HERE+"/qa.py",brief_path)

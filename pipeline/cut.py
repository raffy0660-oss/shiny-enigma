"""Cut shots glitch-free from raw clips and verify them.
Usage: cut.py <brief.json> [shot ids...]   (needs assets/shots.json from gen.mjs)
Method: decode, then trim+setpts on the decoded video (never -ss before -i), no B-frames, CFR, frame-grid aligned.
Verifies frame count, start pts 0, first 6 frames == source frames, and that no source scene cut sits inside the window."""
import json, subprocess, sys, os
import numpy as np
brief=json.load(open(sys.argv[1])); ONLY=sys.argv[2:]
R=brief["raw_dir"].rstrip('/')+'/'
P=os.environ.get("PROJECT_DIR") or os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),"herk-edit-kit","video-projects",brief["name"])
P=P.rstrip('/')+'/assets/'
cfg=json.load(open(P+"shots.json")); FPS=cfg["fps"]
def raw(args,w=90,h=160,extra=""):
    p=subprocess.run(["ffmpeg","-v","error"]+args+["-vf",f"scale={w}:{h}:flags=area,format=gray"+extra,"-f","rawvideo","-"],capture_output=True)
    return np.frombuffer(p.stdout,dtype=np.uint8).reshape(-1,h,w).astype(np.float32)
_cc={}
def cutlist(k):
    if k not in _cc:
        p=subprocess.run(["ffmpeg","-v","error","-i",R+k+".mp4","-vf","fps=30,scale=90:160:flags=area,format=gray","-f","rawvideo","-"],capture_output=True)
        x=np.frombuffer(p.stdout,dtype=np.uint8).reshape(-1,160,90).astype(np.float32)
        d=np.abs(np.diff(x,axis=0)).mean(axis=(1,2))
        _cc[k]=([round((i+1)/30,3) for i in range(len(d)) if d[i]>28 and d[i]>2.5*np.median(d[max(0,i-8):i+9])],len(x)/30)
    return _cc[k]
bad=0
for s in cfg["shots"]:
    if ONLY and s['id'] not in ONLY: continue
    f=R+s["key"]+".mp4"; n=s["vdf"]; si=s["src_in"]; sl=s.get("slow",1)
    flip=",hflip" if s["mirror"] else ""
    cl,dur=cutlist(s['key']); end=si+(n-1)/FPS/sl
    inner=[c for c in cl if si+0.02<c<end-0.02]
    warn=""
    if inner or end>dur-0.02: warn=f" !! SOURCE CUT/END INSIDE WINDOW {si:.2f}-{end:.2f}: cuts {inner}, clip length {dur:.1f}"; bad+=1
    vf=f"trim=start={si}:end={si+(n+3)/FPS/sl:.4f},setpts=(PTS-STARTPTS)*{sl},fps={FPS},scale=1080:1920:flags=lanczos{flip},unsharp=5:5:0.35"
    out=P+"shots/"+s["id"]+".mp4"; os.makedirs(P+"shots",exist_ok=True)
    subprocess.run(["ffmpeg","-v","error","-y","-i",f,"-vf",vf,"-frames:v",str(n),"-an","-c:v","libx264","-crf","14","-preset","medium","-pix_fmt","yuv420p","-bf","0","-g","30","-r",str(FPS),"-vsync","cfr","-movflags","+faststart",out],check=True)
    cnt=int(subprocess.run(["ffprobe","-v","error","-count_frames","-select_streams","v:0","-show_entries","stream=nb_read_frames","-of","csv=p=0",out],capture_output=True,text=True).stdout.strip())
    st=float(subprocess.run(["ffprobe","-v","error","-select_streams","v:0","-show_entries","packet=pts_time","-of","csv=p=0","-read_intervals","%+#1",out],capture_output=True,text=True).stdout.split()[0])
    o=raw(["-i",out])[:6]
    r=raw(["-ss",f"{max(0,si-0.2):.4f}","-t","0.6","-i",f],extra=f",fps={FPS}"+flip) if False else None
    rp=subprocess.run(["ffmpeg","-v","error","-ss",f"{max(0,si-0.2):.4f}","-t","0.6","-i",f,"-vf",f"fps={FPS},scale=90:160:flags=area{flip},format=gray","-f","rawvideo","-"],capture_output=True)
    r=np.frombuffer(rp.stdout,dtype=np.uint8).reshape(-1,160,90).astype(np.float32)
    k0=int(round((si-max(0,si-0.2))*FPS))
    match=[int(np.argmin([np.abs(o[i]-r[j]).mean() for j in range(len(r))]))-k0 for i in range(min(6,len(o)))]
    ok=cnt==n and abs(st)<1e-6 and (all(abs(m-i)<=1 for i,m in enumerate(match)) if sl==1 else True)
    bad+=(not ok)
    print(f"{s['id']} frames {cnt}/{n} start_pts {st:.3f} first6 src offsets {match} {'OK' if ok else '<<< CHECK'}{warn}")
print("problems:",bad)

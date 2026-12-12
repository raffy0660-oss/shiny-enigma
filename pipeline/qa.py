"""QA a render. Usage: qa.py <brief.json> [render.mp4]  -> frame count, black frames, cut alignment, unplanned spikes, audio level, contact sheet"""
import json, subprocess, sys, os, numpy as np
brief=json.load(open(sys.argv[1]))
P=(os.environ.get("PROJECT_DIR") or os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),"herk-edit-kit","video-projects",brief["name"])).rstrip('/')+'/'
vid=sys.argv[2] if len(sys.argv)>2 else sorted(f for f in os.listdir(P+"renders") if f.endswith(".mp4"))[-1]
vid=vid if os.path.isabs(vid) else P+"renders/"+vid
cfg=json.load(open(P+"assets/shots.json"))
p=subprocess.run(["ffmpeg","-v","error","-i",vid,"-vf","scale=90:160:flags=area,format=gray","-f","rawvideo","-"],capture_output=True)
a=np.frombuffer(p.stdout,dtype=np.uint8).reshape(-1,160,90).astype(np.float32)
d=np.abs(np.diff(a,axis=0)).mean(axis=(1,2))
cuts=[s['sf']-1 for s in cfg['shots'][1:]]
print("render:",os.path.basename(vid))
print(f"frames {len(a)}/{cfg['total_frames']}  min luma {a.mean(axis=(1,2)).min():.1f}  {'OK' if abs(len(a)-cfg['total_frames'])<=1 and a.mean(axis=(1,2)).min()>8 else '<<< CHECK'}")
weak=[c+1 for c in cuts if d[c]<15]
print("planned cuts:",len(cuts),"weak (<15 diff, may be same-scene cut):",weak)
sp=[(i,round(float(d[i]))) for i in range(len(d)) if d[i]>30 and i not in set(cuts)]
print("unplanned spikes >30 (check by eye; hand motion is normal):",sp)
o=subprocess.run(["ffmpeg","-i",vid,"-af","volumedetect","-vn","-f","null","-"],capture_output=True,text=True).stderr
print([l.split("]")[1].strip() for l in o.splitlines() if "mean_volume" in l or "max_volume" in l])
sheet=P+"renders/contact_sheet.png"
subprocess.run(["ffmpeg","-v","error","-y","-i",vid,"-vf","fps=2,scale=180:320,tile=10x4","-frames:v","1",sheet],check=True)
print("contact sheet:",sheet)

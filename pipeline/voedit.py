"""Trim dead air from the VO. Gaps > MINGAP between words are shortened (PAD kept each side).
Usage: voedit.py <assets_dir>   (needs vo.mp3 + vo.json, writes vo_edit.wav + vo_map.json)"""
import json, subprocess, sys
P=sys.argv[1].rstrip('/')+'/'
d=json.load(open(P+"vo.json"))
w=[x for x in d['words'] if x['type']=='word']
DUR=d['audio_duration_secs']
PAD=0.10; MINGAP=0.35
cuts=[(0.0,max(0.0,w[0]['start']-0.05))]
for a,b in zip(w,w[1:]):
    if b['start']-a['end']>MINGAP: cuts.append((a['end']+PAD,b['start']-PAD))
cuts=[(round(a,3),round(b,3)) for a,b in cuts if b-a>0.02]
keep=[];cur=0.0
for a,b in cuts:
    if a>cur: keep.append((cur,a))
    cur=b
keep.append((cur,DUR))
fc="";labs=""
for i,(a,b) in enumerate(keep):
    fc+=f"[0:a]atrim={a:.3f}:{b:.3f},asetpts=PTS-STARTPTS,afade=t=in:d=0.008,afade=t=out:st={max(0,b-a-0.008):.3f}:d=0.008[k{i}];"
    labs+=f"[k{i}]"
fc+=f"{labs}concat=n={len(keep)}:v=0:a=1[o]"
subprocess.run(["ffmpeg","-v","error","-y","-i",P+"vo.mp3","-filter_complex",fc,"-map","[o]","-ar","44100","-ac","1",P+"vo_edit.wav"],check=True)
nd=float(subprocess.run(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",P+"vo_edit.wav"],capture_output=True,text=True).stdout)
json.dump({"cuts":cuts,"old_dur":DUR,"new_dur":nd},open(P+"vo_map.json","w"),indent=1)
print("dead air removed:",round(sum(b-a for a,b in cuts),2),"s  new VO duration:",round(nd,3))

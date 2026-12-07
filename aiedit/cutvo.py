import json,subprocess
d=json.load(open('vo_words.json'));w=d['words']
GAP=0.30; PRE=0.04; POST=0.06
runs=[];cur=[w[0]]
for a,b in zip(w,w[1:]):
    if b['s']-a['e']>=GAP: runs.append(cur);cur=[b]
    else: cur.append(b)
runs.append(cur)
segs=[];t=0
for i,r in enumerate(runs):
    s=max(0,r[0]['s']-PRE); e=min(d['dur'],r[-1]['e']+(POST if i<len(runs)-1 else 0.25))
    segs.append((s,e,t)); t+=e-s
json.dump({'segs':segs,'total':t},open('segs.json','w'))
# audio
fc="";ins=""
for i,(s,e,_) in enumerate(segs):
    fc+=f"[0:a]atrim={s:.3f}:{e:.3f},asetpts=PTS-STARTPTS,afade=t=in:d=0.006,afade=t=out:st={e-s-0.006:.3f}:d=0.006[a{i}];"
    ins+=f"[a{i}]"
fc+=f"{ins}concat=n={len(segs)}:v=0:a=1[o]"
subprocess.run(["ffmpeg","-y","-v","error","-i","vo.mp3","-filter_complex",fc,"-map","[o]","-ar","48000","vo_cut.wav"],check=True)
def nt(x):
    for s,e,o in segs:
        if s-1e-6<=x<=e+1e-6: return o+x-s
    return None
out=[]
for i,x in enumerate(w):
    out.append({'i':i,'w':x['w'],'s':round(nt(x['s']) if nt(x['s']) is not None else nt(x['s']+0.04),3),'e':round(nt(x['e']) or 0,3)})
json.dump(out,open('words_new.json','w'),indent=0)
print('total',round(t,2),'orig',d['dur'])
print(' '.join(f"{o['i']}:{o['w']}@{o['s']}" for o in out))

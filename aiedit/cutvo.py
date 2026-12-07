import json,subprocess
d=json.load(open('vo_words.json'));w=d['words']
# jeda dipertahankan: akhir kalimat 0.45 s, koma 0.25 s, sisanya 0.10 s (gap asli < 0.30 tidak dipotong)
def keep(prev,g):
    c=prev['w'][-1]
    return min(g,0.45 if c in '.?!' else 0.25 if c==',' else 0.10)
runs=[];cur=[w[0]];keeps=[]
for a,b in zip(w,w[1:]):
    g=b['s']-a['e']
    if g>=0.30: runs.append(cur);keeps.append(keep(a,g));cur=[b]
    else: cur.append(b)
runs.append(cur)
segs=[];t=0
for i,r in enumerate(runs):
    pre=0.04 if i==0 else keeps[i-1]*0.35
    post=0.25 if i==len(runs)-1 else keeps[i]*0.65
    s=max(0,r[0]['s']-pre); e=min(d['dur'],r[-1]['e']+post)
    segs.append((s,e,t)); t+=e-s
json.dump({'segs':segs,'total':t},open('segs.json','w'))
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
out=[{'i':i,'w':x['w'],'s':round(nt(x['s']) if nt(x['s']) is not None else nt(x['s']+0.04),3),'e':round(nt(x['e']) or 0,3)} for i,x in enumerate(w)]
json.dump(out,open('words_new.json','w'),indent=0)
print('total',round(t,2),'(sebelumnya 25.95)')

import subprocess,numpy as np,glob,sys
maj=np.array([6.35,2.23,3.48,2.33,4.38,4.09,2.52,5.19,2.39,3.66,2.29,2.88]);mnr=np.array([6.33,2.68,3.52,5.38,2.60,3.53,2.54,4.75,3.98,2.69,3.34,3.17])
N=['C','C#','D','D#','E','F','F#','G','G#','A','A#','B']
for f in sorted(glob.glob('mus_*.mp3')):
    r=subprocess.run(['ffmpeg','-v','error','-i',f,'-f','f32le','-ac','1','-ar','11025','-'],capture_output=True); x=np.frombuffer(r.stdout,np.float32)
    def key(seg):
        seg=seg[:len(seg)//4096*4096].reshape(-1,4096)*np.hanning(4096); X=np.abs(np.fft.rfft(seg,axis=1)).sum(0); fr=np.fft.rfftfreq(4096,1/11025)
        c=np.zeros(12)
        for k in range(len(fr)):
            if 60<fr[k]<2000: c[int(round(12*np.log2(fr[k]/261.63)))%12]+=X[k]**2
        best=max(((np.corrcoef(c,np.roll(p,s))[0,1],N[s]+(' maj' if p is maj else ' min')) for s in range(12) for p in (maj,mnr)))
        return '%s(%.2f)'%(best[1],best[0])
    n=len(x)//11025; print(f,[ (a,key(x[a*11025:(a+30)*11025])) for a in range(0,max(1,n-30),30)])

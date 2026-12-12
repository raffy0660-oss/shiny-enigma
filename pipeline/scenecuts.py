"""List scene cuts inside raw clips (so shots never straddle one). Usage: scenecuts.py <raw_dir> <clip> [clip...]  (clip = file name without .mp4)"""
import subprocess, numpy as np, sys
D=sys.argv[1].rstrip('/')+'/'
for k in sys.argv[2:]:
    p=subprocess.run(["ffmpeg","-v","error","-i",D+k+".mp4","-vf","fps=30,scale=90:160:flags=area,format=gray","-f","rawvideo","-"],capture_output=True)
    a=np.frombuffer(p.stdout,dtype=np.uint8).reshape(-1,160,90).astype(np.float32)
    d=np.abs(np.diff(a,axis=0)).mean(axis=(1,2))
    print(k,"dur",round(len(a)/30,1),"cuts@",[round((i+1)/30,2) for i in range(len(d)) if d[i]>28 and d[i]>2.5*np.median(d[max(0,i-8):i+9])])

import numpy as np, subprocess, sys
subprocess.run("ffmpeg -loglevel error -y -framerate 30 -i out/seq/element-%03d.png -vf scale=64:36:flags=area,format=gray -f rawvideo out/small.raw",shell=True,check=True)
a=np.fromfile('out/small.raw',dtype=np.uint8).reshape(-1,36,64).astype(float)
n=len(a);bad=[]
for i in range(1,n-1):
    dp=np.abs(a[i]-a[i-1]).mean(); dn=np.abs(a[i]-a[i+1]).mean(); dm=np.abs(a[i-1]-a[i+1]).mean()
    if min(dp,dn)>1.2 and min(dp,dn)>2.2*dm+0.4: bad.append(i)
print(n, ','.join(map(str,bad)))

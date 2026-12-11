import cv2, numpy as np, sys, json
R='ref/Referensi Detektif/'
# (video, start, dur) momen zoom terkuat
M=[("How a Mirror Rigged a Horse Race.mp4",52.6,1.8),("How a Mirror Rigged a Horse Race.mp4",12.3,1.2),
   ("Why Perfect Railroads Don't Work.mp4",8.9,1.8),("The Job Nobody Wants in Japan.mp4",24.9,1.0),
   ("Every Memory Has a Price.mp4",0.0,1.6),("Why Sailors Carried Storm Oil.mp4",19.0,1.0),
   ("Why the Second Draw Always Wins.mp4",44.3,.8)]
out={}
for v,t0,d in M:
    cap=cv2.VideoCapture(R+v); cap.set(cv2.CAP_PROP_POS_MSEC,t0*1000)
    prev=None; rows=[]
    for i in range(int(d*30)+1):
        ok,f=cap.read()
        if not ok: break
        g=cv2.cvtColor(cv2.resize(f,(180,320)),cv2.COLOR_BGR2GRAY)
        if prev is not None:
            fl=cv2.calcOpticalFlowFarneback(prev,g,None,.5,3,15,3,5,1.2,0)
            h,w=g.shape; ys,xs=np.mgrid[0:h,0:w]; cx,cy=xs-w/2,ys-h/2
            r2=(cx**2+cy**2)+1e-6
            div=(fl[...,0]*cx+fl[...,1]*cy).sum()/r2.sum()   # zoom per frame (radial)
            rot=(fl[...,1]*cx-fl[...,0]*cy).sum()/r2.sum()
            tx,ty=np.median(fl[...,0]),np.median(fl[...,1])
            rows.append((round(float(div),4),round(float(rot)*57.3,3),round(float(tx),2),round(float(ty),2)))
        prev=g
    out[f'{v[:22]}@{t0}']=rows
json.dump(out,open('zs/zoomcurve.json','w'))
for k,r in out.items():
    z=np.array([x[0] for x in r]); print(k, 'frames',len(z),'peak zoom/frame %.3f'%z.max(), 'min %.3f'%z.min())
    print('  ', ' '.join('%+.2f'%x for x in z[:54]))

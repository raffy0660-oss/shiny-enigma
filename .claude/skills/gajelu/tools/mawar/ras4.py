import numpy as np,sys
from PIL import Image
D='/tmp/claude-0/mw/'
P=np.fromfile(sys.argv[10],'f4').reshape(-1,3).astype('f8');UV=np.fromfile(D+'uv.f32','f4').reshape(-1,2).astype('f8');I=np.fromfile(D+'idx.u32','u4').reshape(-1,3)
tex=np.asarray(Image.open(D+'base.jpg').convert('RGB'));TH,TW=tex.shape[:2]
def render(view,x0,x1,y0,y1,W,out,zmin=-9,zmax=9):
    H=int(W*(y1-y0)/(x1-x0))
    if view=='front': S=np.c_[P[:,0],P[:,1],P[:,2]]
    elif view=='side': S=np.c_[-P[:,2],P[:,1],P[:,0]]
    elif view=='back': S=np.c_[-P[:,0],P[:,1],-P[:,2]]
    sx=(S[:,0]-x0)/(x1-x0)*W;sy=(y1-S[:,1])/(y1-y0)*H;sz=S[:,2]
    img=np.full((H,W,3),150,'u1');zb=np.full((H,W),-1e9)
    for t in I:
        a,b,c=t;xs=sx[[a,b,c]];ys=sy[[a,b,c]]
        bx0,bx1=int(max(0,np.floor(xs.min()))),int(min(W-1,np.ceil(xs.max())));by0,by1=int(max(0,np.floor(ys.min()))),int(min(H-1,np.ceil(ys.max())))
        if bx0>bx1 or by0>by1:continue
        if sz[[a,b,c]].max()<zmin or sz[[a,b,c]].min()>zmax:continue
        den=(ys[1]-ys[2])*(xs[0]-xs[2])+(xs[2]-xs[1])*(ys[0]-ys[2])
        if abs(den)<1e-9:continue
        gx,gy=np.meshgrid(np.arange(bx0,bx1+1)+.5,np.arange(by0,by1+1)+.5)
        l0=((ys[1]-ys[2])*(gx-xs[2])+(xs[2]-xs[1])*(gy-ys[2]))/den
        l1=((ys[2]-ys[0])*(gx-xs[2])+(xs[0]-xs[2])*(gy-ys[2]))/den;l2=1-l0-l1
        m=(l0>=-1e-6)&(l1>=-1e-6)&(l2>=-1e-6)
        if not m.any():continue
        z=l0*sz[a]+l1*sz[b]+l2*sz[c];sub=zb[by0:by1+1,bx0:bx1+1];m&=z>sub
        if not m.any():continue
        u=l0*UV[a,0]+l1*UV[b,0]+l2*UV[c,0];v=l0*UV[a,1]+l1*UV[b,1]+l2*UV[c,1]
        col=tex[np.clip((v*TH).astype(int),0,TH-1),np.clip((u*TW).astype(int),0,TW-1)]
        sub[m]=z[m];im=img[by0:by1+1,bx0:bx1+1];im[m]=col[m]
    Image.fromarray(img).save(out)
v,x0,x1,y0,y1,W,out=sys.argv[1],*map(float,sys.argv[2:7]),sys.argv[7]
render(v,x0,x1,y0,y1,int(W),out,*(map(float,sys.argv[8:10]) if len(sys.argv)>9 else []))

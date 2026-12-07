import sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import numpy as np
W,H=1080,1920
base_path,out=sys.argv[1],sys.argv[2]
FONT="/home/user/shiny-enigma/.claude/skills/gajelu/web/Montserrat-900.ttf"
NAVY=(8,14,40); ORANGE=(64,214,255); WHITE=(255,255,255)   # ORANGE = aksen cyan sekarang
im=Image.open(base_path).convert("RGB")
Z=1.30                                       # zoom + geser: Satria turun ke bagian bawah, ruang atas untuk teks
im=im.resize((round(W*Z),round(H*Z)),Image.LANCZOS)
ox=im.width-W; oy=0                          # rata kanan (wajah di kanan), rata atas
im=im.crop((ox,oy,ox+W,oy+H))
# gradient bawah (navy) supaya teks terbaca, foto tetap hidup di atas
y0,y1=860,0
g=np.zeros((H,1),np.float32)
for y in range(H):
    t=min(max((y0-y)/(y0-y1),0),1); g[y,0]=0.80*(t**1.25)
a=np.array(im).astype(np.float32); nv=np.array(NAVY,np.float32)
a=a*(1-g[:,:,None])+nv*g[:,:,None]; im=Image.fromarray(a.astype(np.uint8)).convert("RGBA")
def font(sz): return ImageFont.truetype(FONT,sz)
def fit(txt,maxw,start=190):
    sz=start
    while font(sz).getlength(txt)>maxw: sz-=2
    return sz
ML=78
d=ImageDraw.Draw(im)
# --- baris judul (ukuran sama, diselaraskan ke kiri)
l1,l2="GW PENGEN","TERKENAL."
sz=min(fit(l1,W-2*ML),fit(l2,W-2*ML)); f=font(sz)
bs=168; by=262                              # lencana mulai di bawah watermark, dalam zona aman grid 3:4 (y>240)
y1=by+bs+40; y2=y1+int(sz*1.02)
def shadowed(x,y,txt,fill):
    sh=Image.new("RGBA",im.size,(0,0,0,0)); sd=ImageDraw.Draw(sh)
    sd.text((x+7,y+10),txt,font=f,fill=(0,0,0,170),stroke_width=14,stroke_fill=(0,0,0,170))
    sh=sh.filter(ImageFilter.GaussianBlur(7)); im.alpha_composite(sh)
    ImageDraw.Draw(im).text((x,y),txt,font=f,fill=fill,stroke_width=11,stroke_fill=NAVY)
shadowed(ML,y1,l1,WHITE); shadowed(ML,y2,l2,ORANGE)
# --- lencana "1" + "BAGIAN / dari 3" di atas judul
bx=ML
d=ImageDraw.Draw(im)
d.rounded_rectangle((bx+8,by+10,bx+bs+8,by+bs+10),28,fill=(0,0,0,120))
d.rounded_rectangle((bx,by,bx+bs,by+bs),28,fill=ORANGE,outline=NAVY,width=6)
fn=font(142); nw=fn.getlength("1")
d.text((bx+bs/2-nw/2,by+bs/2-1),"1",font=fn,fill=NAVY,anchor="lm")
tx=bx+bs+30
d.text((tx,by+bs*0.36),"BAGIAN",font=font(74),fill=WHITE,anchor="ls",stroke_width=7,stroke_fill=NAVY)
d.text((tx,by+bs*0.86),"dari 3",font=font(50),fill=ORANGE,anchor="ls",stroke_width=5,stroke_fill=NAVY)
# titik progres seri (1 dari 3 menyala) di kanan lencana
cx=W-ML-150
for i in range(3):
    c=(cx+i*62,by+bs/2)
    d.ellipse((c[0]-20,c[1]-20,c[0]+20,c[1]+20),fill=ORANGE if i==0 else None,outline=ORANGE if i else NAVY,width=6 if i else 6)
wf=ImageFont.truetype(FONT,46); d=ImageDraw.Draw(im); wx,wy=40,46
d.text((wx,wy),"Gaje",font=wf,fill=(255,255,255,235),stroke_width=3,stroke_fill=(0,0,0,120))
d.text((wx+wf.getlength("Gaje"),wy),"Lu",font=wf,fill=(255,152,30,255),stroke_width=3,stroke_fill=(0,0,0,120))
im.convert("RGB").save(out,quality=95); print("saved",out)
# pratinjau tampilan grid TikTok (potong tengah 3:4)
g=im.convert("RGB").crop((0,240,W,1680)).resize((405,540),Image.LANCZOS); g.save(out.replace(".jpg","_grid.jpg"),quality=92)

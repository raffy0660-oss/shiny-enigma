import sys,glob,re
from PIL import Image, ImageDraw
d,out=sys.argv[1],sys.argv[2]; cols=int(sys.argv[3]) if len(sys.argv)>3 else 10; w=int(sys.argv[4]) if len(sys.argv)>4 else 216
fs=sorted(glob.glob(d+'/s*.jpg'))
h=int(w*16/9); rows=(len(fs)+cols-1)//cols; S=Image.new('RGB',(w*cols,h*rows))
for i,f in enumerate(fs):
    im=Image.open(f).resize((w,h)); dr=ImageDraw.Draw(im); dr.text((4,h-14),re.findall(r'_([0-9.]+)\.jpg',f)[0],fill=(255,255,0)); S.paste(im,((i%cols)*w,(i//cols)*h))
S.save(out,quality=82); print(len(fs),S.size)

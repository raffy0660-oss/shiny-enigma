#!/usr/bin/env python3
"""python3 -I tools/terkenal/sheet.py out/prefix out/sheet.jpg cols scale t1 t2 ...  (nama berkas = prefix_<t tanpa .0>.jpg)"""
import sys
from PIL import Image
pre,out,cols,scale=sys.argv[1],sys.argv[2],int(sys.argv[3]),float(sys.argv[4]); ts=sys.argv[5:]
def nm(t):
    f=float(t); return str(int(f)) if f==int(f) else repr(f)
ims=[Image.open(f'{pre}_{nm(t)}.jpg') for t in ts]; w,h=ims[0].size; rows=(len(ims)+cols-1)//cols
c=Image.new('RGB',(w*cols,h*rows),'#000')
for k,i in enumerate(ims): c.paste(i,((k%cols)*w,(k//cols)*h))
c=c.resize((int(c.width*scale),int(c.height*scale))); c.save(out); print(c.size)

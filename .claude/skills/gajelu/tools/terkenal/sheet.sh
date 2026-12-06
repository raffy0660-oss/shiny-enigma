#!/bin/bash
# bash tools/terkenal/sheet.sh <page> "<label:t,...>" <outdir> <out.jpg> [cols=8] -> kontak sheet 270x480 per sel (satu muat halaman)
page="$1"; list="$2"; dir="$3"; out="$4"; cols="${5:-8}"
PORT=${PORT:-8771} node "$(dirname "$0")/../ep4/stills.js" "$page" "$list" "$dir" "w=540&h=960" 2>&1 | grep -i -E "fail|error" ; python3 -I - "$list" "$dir" "$out" "$cols" <<'P'
import sys
from PIL import Image, ImageDraw
lst=[x.split(':') for x in sys.argv[1].split(',')]; d=sys.argv[2]; cols=int(sys.argv[4]); w,h=270,480
ims=[Image.open(f'{d}/{n}.jpg').resize((w,h)) for n,_ in lst]
rows=(len(ims)+cols-1)//cols; s=Image.new('RGB',(w*cols,h*rows))
for i,(im,(n,t)) in enumerate(zip(ims,lst)):
    s.paste(im,((i%cols)*w,(i//cols)*h)); ImageDraw.Draw(s).text(((i%cols)*w+4,(i//cols)*h+h-14),t,fill=(255,255,0))
s.save(sys.argv[3],quality=85)
P

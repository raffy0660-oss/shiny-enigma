#!/usr/bin/env python3
"""python3 -I tools/iman/montage.py <outdir-with-f_*.jpg> <out.jpg> [cols=3] [tw=640] -> lembar kontak dengan label waktu"""
import sys, glob, os
from PIL import Image, ImageDraw
d, out = sys.argv[1], sys.argv[2]; cols = int(sys.argv[3]) if len(sys.argv) > 3 else 3; tw = int(sys.argv[4]) if len(sys.argv) > 4 else 640
fs = sorted(glob.glob(os.path.join(d, 'f_*.jpg')), key=lambda f: float(os.path.basename(f)[2:-4]))
ims = [Image.open(f) for f in fs]; th = int(tw * ims[0].height / ims[0].width); rows = (len(ims) + cols - 1) // cols
S = Image.new('RGB', (cols * tw, rows * th), 'black')
for i, (f, im) in enumerate(zip(fs, ims)):
    im = im.resize((tw, th)); dr = ImageDraw.Draw(im); dr.rectangle((0, 0, 70, 18), fill=(0, 0, 0)); dr.text((4, 3), os.path.basename(f)[2:-4] + 's', fill=(255, 255, 255)); S.paste(im, ((i % cols) * tw, (i // cols) * th))
S.save(out, quality=88); print(out, len(ims))

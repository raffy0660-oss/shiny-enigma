import json, sys
from PIL import Image, ImageDraw
pre = sys.argv[1]; d = json.load(open(pre + '.json'))
for t, r in d.items():
    im = Image.open(f'{pre}_{t}.jpg').convert('RGB'); W, H = im.size
    m = Image.new('L', (W, H), 0); ImageDraw.Draw(m).polygon([tuple(p) for p in r['quad']], fill=255)
    px = im.load(); mp = m.load(); n = 0; sk = 0
    # (detektor kulit diganti: wajah = poligon proyeksi mesh wajah, valid di adegan gelap)
    for y in range(H):
        for x in range(W):
            if mp[x, y]:
                n += 1; R, G, B = px[x, y]
                if R > G > B and R - B > 25 and R > 70: sk += 1
    def lum(p):
        x, y = int(p[0]), int(p[1]); s = 0; c = 0
        for yy in range(max(0, y - 10), min(H, y + 10)):
            for xx in range(max(0, x - 10), min(W, x + 10)):
                R, G, B = px[xx, yy]; s += 0.299 * R + 0.587 * G + 0.114 * B; c += 1
        return s / max(1, c)
    lc, ln = lum(r['cheek']), lum(r['neck'])
    print(f"t={t}: wajah (poligon mesh wajah 0.4x0.4 m) {100*n/(W*H):.1f}% frame; menghadap kamera cos={r['facing']:.2f}; luminans pipi {lc:.0f} vs leher {ln:.0f} rasio {lc/max(1,ln):.2f}")

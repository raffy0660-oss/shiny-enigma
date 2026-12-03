#!/usr/bin/env python3
# Lembar kontak frame tengah shot (bernomor) untuk MELABEL ukuran shot secara visual
# (wajah voxel/stickman tidak terbaca detektor wajah Haar/DNN, jadi label dibuat manusia/analis dari lembar ini).
#   nice -n 19 python3 -I scripts/lembar_ukuran_shot.py <videodir> <out_prefix> [step_K=5]
# Menulis <out_prefix>_NN.jpg (60 tile, 10x6) + <out_prefix>_index.json (nomor tile -> video, shot, t0, t1, kata).
import sys, os, json, glob, subprocess
import numpy as np, cv2
vdir, pre = sys.argv[1], sys.argv[2]
step = int(sys.argv[3]) if len(sys.argv) > 3 else 5
items = []
for f in sorted(glob.glob('analisa_ref/kamera/*.json')):
    if os.path.basename(f).startswith('_'): continue
    v = json.load(open(f)); K = v['name'].startswith('AhaTik')
    sh = v['shots']
    sel = sh[::step] if K else [s for s in sh if s['dur'] >= 0.6]
    for s in sel:
        items.append(dict(video=v['name'], K=K, t0=s['t0'], t1=s['t1'], dur=s['dur'], kelas=s['kelas'], kata=s.get('kata', '')[:80]))
tw, th = 96, 170
# satu pass decode per video (select per nomor frame) -> cepat walau video hanya punya 1 keyframe
frames = {}
fpsd = {os.path.splitext(os.path.basename(f))[0]: json.load(open(f))['src_fps'] for f in glob.glob('analisa_ref/kamera/*.json') if not os.path.basename(f).startswith('_')}
byv = {}
for n, it in enumerate(items):
    byv.setdefault(it['video'], []).append((n, int(round((it['t0'] + it['dur'] * 0.55) * fpsd[it['video']]))))
for vid, lst in byv.items():
    lst.sort(key=lambda x: x[1])
    expr = '+'.join(f'eq(n\\,{k})' for _, k in lst)
    r = subprocess.run(['ffmpeg', '-v', 'error', '-threads', '1', '-i', os.path.join(vdir, vid + '.mp4'), '-vf', f"select='{expr}',scale={tw}:{th}",
                        '-fps_mode', 'passthrough', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-'], capture_output=True)
    fsz = tw * th * 3
    for q, (n, k) in enumerate(lst):
        b = r.stdout[q * fsz:(q + 1) * fsz]
        frames[n] = np.frombuffer(b, np.uint8).reshape(th, tw, 3).copy() if len(b) == fsz else np.zeros((th, tw, 3), np.uint8)
    print(vid[:30], len(lst), 'frame', len(r.stdout) // fsz, flush=True)
idx = {}
for p in range(0, len(items), 60):
    tiles = []
    for j, it in enumerate(items[p:p + 60]):
        n = p + j
        im = frames[n]
        cv2.rectangle(im, (0, 0), (34, 15), (0, 0, 0), -1)
        cv2.putText(im, str(n), (2, 12), cv2.FONT_HERSHEY_SIMPLEX, 0.42, (0, 255, 255), 1, cv2.LINE_AA)
        tiles.append(np.pad(im, ((0, 2), (0, 2), (0, 0)), constant_values=255))
        idx[n] = it
    while len(tiles) % 10: tiles.append(np.full_like(tiles[0], 255))
    rows = [np.hstack(tiles[i:i + 10]) for i in range(0, len(tiles), 10)]
    cv2.imwrite(f'{pre}_{p // 60:02d}.jpg', np.vstack(rows), [cv2.IMWRITE_JPEG_QUALITY, 85])
    print(f'{pre}_{p // 60:02d}.jpg', flush=True)
json.dump(idx, open(pre + '_index.json', 'w'), ensure_ascii=False, indent=0)
print(len(items), 'tile')

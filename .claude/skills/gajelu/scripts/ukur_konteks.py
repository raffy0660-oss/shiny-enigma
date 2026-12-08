#!/usr/bin/env python3
# Konteks kata -> visual (Kacaurus v2). Resumable, per video.
#   python3 -I ukur_konteks.py transkrip <video.mp4|dir> [outdir]   -> <id>_words.json (faster-whisper small, CPU int8, 2 thread)
#   python3 -I ukur_konteks.py visual    <video.mp4|dir> [outdir]   -> <id>_visual.json (perubahan visual per 1/30 s: cut, lonjakan
#        perbedaan lokal = benda/teks muncul, rasio teks putih, gerak kamera) lalu pasangkan tiap kata bermakna dengan
#        peristiwa visual terdekat (-1.0..+1.0 s), lead = t_visual - t_kata (negatif = visual lebih dulu)
#   python3 -I ukur_konteks.py sheet <id> <t0,t1,...> out.jpg <video>  -> contact sheet 5 frame per kata (t-0.4..t+0.4)
#   python3 -I ukur_konteks.py agregat [outdir]
# Video duplikat (md5 sama) dilewati. Id = 8 karakter pertama nama file.
import sys, os, json, glob, hashlib, subprocess, re
import numpy as np
OUT = '/root/gajelu/analisa_ref/konteks'
def vids(p):
    fs = sorted(glob.glob(os.path.join(p, '*.mp4'))) if os.path.isdir(p) else [p]
    seen, res = {}, []
    for f in fs:
        h = hashlib.md5(open(f, 'rb').read()).hexdigest()
        if h in seen: print('duplikat', os.path.basename(f), '=', seen[h]); continue
        seen[h] = os.path.basename(f)[:8]; res.append(f)
    return res
vid_id = lambda f: os.path.basename(f)[:8]
def transkrip(f, out):
    dst = os.path.join(out, vid_id(f) + '_words.json')
    if os.path.exists(dst): return
    from faster_whisper import WhisperModel
    m = WhisperModel('small', device='cpu', compute_type='int8', cpu_threads=2)
    au = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], capture_output=True).stdout, np.float32)
    segs, info = m.transcribe(au, language='id', word_timestamps=True, vad_filter=True, beam_size=1)
    W, S = [], []
    for s in segs:
        S.append([round(s.start, 2), round(s.end, 2), s.text.strip()])
        for w in s.words: W.append([round(w.start, 2), round(w.end, 2), w.word.strip(), round(w.probability, 2)])
    json.dump(dict(video=os.path.basename(f), lang=info.language, dur=info.duration, segments=S, words=W), open(dst, 'w'), ensure_ascii=False)
    print('ok', dst, len(W), 'kata')
def frames(f, w=180, h=320, fps=30):
    p = subprocess.Popen(['nice', '-n', '19', 'ffmpeg', '-v', 'error', '-i', f, '-vf', f'fps={fps},scale={w}:{h}', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], stdout=subprocess.PIPE)
    n = w * h * 3
    while True:
        b = p.stdout.read(n)
        if len(b) < n: break
        yield np.frombuffer(b, np.uint8).reshape(h, w, 3)
def visual(f, out):
    dst = os.path.join(out, vid_id(f) + '_visual.json')
    if os.path.exists(dst): return
    import cv2
    prev = None; rows = []
    for i, fr in enumerate(frames(f)):
        g = cv2.cvtColor(fr, cv2.COLOR_RGB2GRAY).astype(np.float32)
        hsv = cv2.cvtColor(fr, cv2.COLOR_RGB2HSV)
        white = ((hsv[..., 1] < 40) & (hsv[..., 2] > 225)).astype(np.uint8)
        thick = cv2.morphologyEx(white, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))
        text = float(((white > 0) & (thick == 0)).mean())  # goresan tipis putih ~ huruf caption
        if prev is None: rows.append([i / 30, 0, 0, 0, text]); prev = g; continue
        d = np.abs(g - prev); full = float(d.mean())
        # perbedaan lokal: sel 6x10, maksimum sel / median sel (benda muncul di satu bagian)
        cells = d[:320 // 10 * 10, :180 // 6 * 6].reshape(10, 32, 6, 30).mean((1, 3))
        loc = float(cells.max() / (np.median(cells) + 1.0))
        hist = lambda a: np.histogram(a, 32, (0, 255))[0] / a.size
        hd = float(np.abs(hist(g) - hist(prev)).sum())
        rows.append([round(i / 30, 4), round(full, 2), round(loc, 2), round(hd, 3), round(text, 4)]); prev = g
    A = np.array(rows)
    cut = (A[:, 3] > 0.35) & (A[:, 1] > 12)
    json.dump(dict(video=os.path.basename(f), cols=['t', 'diff', 'local', 'histdiff', 'text'], rows=rows, cuts=A[cut, 0].round(3).tolist()), open(dst, 'w'))
    print('ok', dst, int(cut.sum()), 'cut')
def sheet(vid, ts, outp, video):
    import cv2
    tiles = []
    for t in ts:
        row = []
        for dt in (-0.4, -0.2, 0, 0.2, 0.4):
            cmd = ['ffmpeg', '-v', 'error', '-ss', str(max(0, t + dt)), '-i', video, '-frames:v', '1', '-vf', 'scale=144:256', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-']
            b = subprocess.run(cmd, capture_output=True).stdout
            im = np.frombuffer(b, np.uint8).reshape(256, 144, 3).copy() if len(b) == 144 * 256 * 3 else np.zeros((256, 144, 3), np.uint8)
            cv2.putText(im, '%.1f' % (t + dt), (3, 14), 0, 0.4, (0, 255, 255), 1); row.append(im)
        tiles.append(np.hstack(row))
    cv2.imwrite(outp, np.vstack(tiles), [cv2.IMWRITE_JPEG_QUALITY, 80])
if __name__ == '__main__':
    cmd = sys.argv[1]
    if cmd in ('transkrip', 'visual'):
        out = sys.argv[3] if len(sys.argv) > 3 else OUT; os.makedirs(out, exist_ok=True)
        for f in vids(sys.argv[2]): (transkrip if cmd == 'transkrip' else visual)(f, out)
    elif cmd == 'sheet':
        sheet(sys.argv[2], [float(x) for x in sys.argv[3].split(',')], sys.argv[4], sys.argv[5])

def tabel(out=OUT):
    """python3 -I ukur_konteks.py tabel : anotasi_manual.json + words + visual -> konteks_tabel.json + statistik"""
    ann = json.load(open(os.path.join(out, 'anotasi_manual.json'))); res = {}; allrows = []
    for vid, rows in ann.items():
        W = json.load(open(os.path.join(out, vid + '_words.json')))['words']; V = json.load(open(os.path.join(out, vid + '_visual.json')))
        cuts = np.array(V['cuts']); A = np.array(V['rows'])
        tab = []
        for t0, kw, desc, typ in rows:
            cand = [w for w in W if abs(w[0] - t0) < 3.5 and kw.lower() in re.sub(r'[^\w]', '', w[2].lower())]
            if not cand: tab.append(dict(t=t0, kata=kw, visual=desc, jenis=typ, status='kata tidak ditemukan')); continue
            w = min(cand, key=lambda w: abs(w[0] - t0))
            dc = cuts - w[0]; near = dc[(dc > -2.0) & (dc < 2.0)]
            lead = float(near[np.argmin(np.abs(near))]) if len(near) else None
            # perubahan lokal dalam shot (benda/tangan muncul): puncak 'local' di -1..+1 s
            win = (A[:, 0] > w[0] - 1) & (A[:, 0] < w[0] + 1)
            loc_t = float(A[win][np.argmax(A[win, 2]), 0] - w[0]) if win.any() else None
            r = dict(t_kata=w[0], kata=w[2], visual=desc, jenis=typ, cut_rel=None if lead is None else round(lead, 2), lokal_rel=None if loc_t is None else round(loc_t, 2))
            tab.append(r); allrows.append(r)
        res[vid] = tab
    lr = np.array([r['cut_rel'] for r in allrows if r['cut_rel'] is not None])
    st = dict(n=len(allrows), dengan_cut_2s=len(lr), cut_rel_p25_50_75=np.percentile(lr, [25, 50, 75]).round(2).tolist(),
              visual_sebelum_kata=round(float((lr < 0).mean()), 3), dalam_0_03s_sebelum=round(float(((lr >= -0.3) & (lr < 0)).mean()), 3),
              dalam_0_06s_sesudah=round(float(((lr >= 0) & (lr <= 0.6)).mean()), 3), abs_le_05=round(float((np.abs(lr) <= 0.5).mean()), 3),
              jenis={k: sum(1 for r in allrows if r['jenis'] == k) for k in sorted(set(r['jenis'] for r in allrows))},
              cut_rel_per_jenis={k: round(float(np.median([r['cut_rel'] for r in allrows if r['jenis'] == k and r['cut_rel'] is not None] or [np.nan])), 2) for k in sorted(set(r['jenis'] for r in allrows))})
    # kepadatan: cut per menit & kata per detik per video
    dens = {}
    for f in glob.glob(os.path.join(out, '*_visual.json')):
        vid = os.path.basename(f)[:8]; V = json.load(open(f)); W = json.load(open(os.path.join(out, vid + '_words.json')))
        dur = V['rows'][-1][0]; c = [x for x in V['cuts'] if x < dur - 3]; c = [x for i, x in enumerate(c) if i == 0 or x - c[i - 1] > 0.2]
        sl = np.diff([0] + c + [dur]); tx = np.array([r[4] for r in V['rows']])
        dens[vid] = dict(dur=round(dur, 1), cut_per_menit=round(len(c) / dur * 60, 1), shot_p50=round(float(np.median(sl)), 2), shot_p90=round(float(np.percentile(sl, 90)), 2), kata_per_detik=round(len(W['words']) / dur, 2))
    st['kepadatan'] = dens
    json.dump(dict(stat=st, tabel=res), open(os.path.join(out, 'konteks_tabel.json'), 'w'), indent=1, ensure_ascii=False); print(json.dumps(st, indent=1, ensure_ascii=False))
if __name__ == '__main__' and sys.argv[1] == 'tabel': tabel()

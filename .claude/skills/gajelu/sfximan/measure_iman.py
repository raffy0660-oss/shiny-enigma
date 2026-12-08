#!/usr/bin/env python3
# measures out/iman_audio.wav (or argv[1]) : duration, LUFS, true peak, silent holes (0.5 s windows < -50 dBFS), level per window, bed vs VO, bed range. Work stems from mix_iman.py.
import sys, subprocess, json, numpy as np, soundfile as sf
SR = 48000; W = '/root/gajelu/out/iman_work'
path = sys.argv[1] if len(sys.argv) > 1 else '/root/gajelu/out/iman_audio.wav'
def ebu(p):
    r = subprocess.run(['ffmpeg', '-nostats', '-i', p, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr; t = r[r.rfind('Summary'):]
    return float(t.split('I:')[1].split()[0]), float(t.split('LRA:')[1].split()[0]), float(t.split('Peak:')[1].split()[0])
x, sr = sf.read(path); m = x.mean(1) if x.ndim > 1 else x; print(path, 'sr', sr, 'ch', x.shape[1] if x.ndim > 1 else 1, 'dur %.3f s' % (len(m) / sr))
I, LRA, TP = ebu(path); print('LUFS %.2f  LRA %.1f  true peak %.2f dBTP  sample peak %.2f dBFS' % (I, LRA, TP, 20 * np.log10(np.abs(x).max())))
w = int(0.5 * sr); n = len(m) // w; r = np.array([20 * np.log10(np.sqrt((m[i * w:(i + 1) * w] ** 2).mean()) + 1e-9) for i in range(n)])
holes = [(i * 0.5, round(r[i], 1)) for i in range(n) if r[i] < -50]; print('silent 0.5 s windows < -50 dBFS:', holes if holes else 'none', '| min window %.1f dBFS at %.1f s' % (r.min(), r.argmin() * 0.5))
print('window min in mid-film (3..139 s): %.1f dBFS' % r[6:278].min())
# stems (scaled by the same mastering gain: master / pre)
try:
    pre, _ = sf.read(W + '/pre.wav'); k = np.abs(x).max() / max(np.abs(pre).max(), 1e-9)
    vo, _ = sf.read(W + '/vo.wav'); md, _ = sf.read(W + '/music.wav'); ad, _ = sf.read(W + '/ambience.wav'); fx, _ = sf.read(W + '/sfx.wav')
    def rms(a, s, e): a = a[int(s * sr):int(e * sr)]; return 20 * np.log10(np.sqrt((a ** 2).mean()) + 1e-9)
    print('t(s)   VO     music  amb    sfx(pk)  bed(m+a)  VO-bed')
    for s in range(0, 142, 10):
        e = min(s + 10, 141.94); bed = md + ad
        v = rms(vo, s, e); b = rms(bed, s, e)
        # VO level only while speaking
        seg = vo[int(s * sr):int(e * sr), 0]; seg = seg[:len(seg) // 4800 * 4800].reshape(-1, 4800); fr = 20 * np.log10(np.sqrt((seg ** 2).mean(1)) + 1e-9); sp = fr > fr.max() - 20
        vs = 20 * np.log10(np.sqrt((seg[sp] ** 2).mean()) + 1e-9) if sp.any() else float('nan')
        print('%3d-%3d %6.1f %6.1f %6.1f %6.1f  %6.1f   %5.1f' % (s, e, v, rms(md, s, e), rms(ad, s, e), 20 * np.log10(np.abs(fx[int(s * sr):int(e * sr)]).max() + 1e-9), b, vs - b))
    # bed fluctuation: std of 2 s bed windows (dB)
    bed = (md + ad)[:, 0]; w2 = 2 * sr; nb = len(bed) // w2; bl = np.array([20 * np.log10(np.sqrt((bed[i * w2:(i + 1) * w2] ** 2).mean()) + 1e-9) for i in range(nb)])
    print('bed level std over 2 s windows %.1f dB, max jump between neighbours %.1f dB' % (bl.std(), np.abs(np.diff(bl)).max()))
    # VO integrated vs ducked bed integrated
    print('VO speaking-only LUFS-ish vs bed: see table')
except Exception as e: print('stems:', e)

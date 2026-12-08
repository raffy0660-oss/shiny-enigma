# python3 -I tools/ep4/outline_flicker_an.py <prefix> <n>   : kedip garis antar frame berurutan (1/24 s)
import sys, numpy as np
from PIL import Image
pre, n = sys.argv[1], int(sys.argv[2])
L = lambda i, k: np.asarray(Image.open(f'{pre}_{i}_{k}.jpg').convert('RGB')).astype(np.float32)
lum = lambda a: a @ np.array([.299, .587, .114], np.float32)
def dil(m, r):
    o = m.copy()
    for dy in range(-r, r + 1):
        for dx in range(-r, r + 1):
            o |= np.roll(np.roll(m, dy, 0), dx, 1)
    return o
def edges(g):   # tepi alami gambar OFF (gradien) sebagai pembanding "pop" tepi
    gx = np.abs(np.diff(g, axis=1, prepend=g[:, :1])); gy = np.abs(np.diff(g, axis=0, prepend=g[:1]))
    return np.maximum(gx, gy)
res = []
for i in range(n - 1):
    d0, d1 = lum(L(i, 'dbg')) / 255, lum(L(i + 1, 'dbg')) / 255; m0 = d0 > np.median(d0) + 0.12; m1 = d1 > np.median(d1) + 0.12; m0[:int(.06*m0.shape[0])] = False; m1[:int(.06*m1.shape[0])] = False; m0[int(.68*m0.shape[0]):int(.8*m0.shape[0])] = False; m1[int(.68*m1.shape[0]):int(.8*m1.shape[0])] = False   # buang watermark + caption   # mask garis (latar dbg sudah dinaikkan grade)
    a0, a1 = lum(L(i, 'on')), lum(L(i + 1, 'on')); o0, o1 = lum(L(i, 'off')), lum(L(i + 1, 'off'))
    reg = dil(m0 | m1, 2)
    r_on = np.abs(a1 - a0)[reg].mean(); r_off = np.abs(o1 - o0)[reg].mean()      # perubahan luma frame-ke-frame pada area garis
    pop_line = (m1 & ~dil(m0, 3)).sum() / max(m1.sum(), 1)                       # garis baru yang tidak ada dalam 3 px di frame sebelumnya
    e0 = edges(o0) > 18; e1 = edges(o1) > 18
    pop_edge = (e1 & ~dil(e0, 3)).sum() / max(e1.sum(), 1)                       # pembanding: tepi alami OFF yang sama-sama "muncul baru"
    res.append((r_on, r_off, pop_line, pop_edge, m1.mean() * 100, int(m0.sum()), int(m1.sum())))
    print(f'frame {i}->{i+1}: luma-diff area garis ON {r_on:.2f} OFF {r_off:.2f} (rasio {r_on/max(r_off,1e-6):.2f}) | garis baru >3px dari frame lalu {pop_line*100:.1f}% (tepi alami {pop_edge*100:.1f}%) | piksel garis {int(m0.sum())}->{int(m1.sum())} ({(m1.sum()-m0.sum())/max(m0.sum(),1)*100:+.1f}%)')
a = np.array(res)
print(f'RATA2: rasio luma ON/OFF {np.mean(a[:,0]/np.maximum(a[:,1],1e-6)):.2f}  garis baru {a[:,2].mean()*100:.1f}% vs tepi alami {a[:,3].mean()*100:.1f}%  luas garis {a[:,4].mean():.2f}% layar  perubahan jumlah piksel garis rata2 {np.mean(np.abs(a[:,6]-a[:,5])/np.maximum(a[:,5],1))*100:.1f}%')
# ---- versi dengan kompensasi gerak: geser global (phase correlation pada luma OFF) lalu bandingkan mask ----
def shift_est(a, b):
    A = np.fft.fft2(a - a.mean()); B = np.fft.fft2(b - b.mean()); R = A * np.conj(B); R /= np.abs(R) + 1e-6
    r = np.fft.ifft2(R).real; y, x = np.unravel_index(np.argmax(r), r.shape); h, w = a.shape
    return (y - h if y > h // 2 else y), (x - w if x > w // 2 else x)
pl, pe, sh = [], [], []
for i in range(n - 1):
    d0, d1 = lum(L(i, 'dbg')) / 255, lum(L(i + 1, 'dbg')) / 255; m0 = d0 > np.median(d0) + 0.12; m1 = d1 > np.median(d1) + 0.12
    for m in (m0, m1): m[:int(.06 * m.shape[0])] = False; m[int(.68 * m.shape[0]):int(.8 * m.shape[0])] = False
    o0, o1 = lum(L(i, 'off')), lum(L(i + 1, 'off')); dy, dx = shift_est(o1, o0)      # o0 digeser (dy,dx) ~ o1
    m0s = np.roll(np.roll(m0, dy, 0), dx, 1); e0 = np.roll(np.roll(edges(o0) > 18, dy, 0), dx, 1); e1 = edges(o1) > 18
    pl.append((m1 & ~dil(m0s, 3)).sum() / max(m1.sum(), 1)); pe.append((e1 & ~dil(e0, 3)).sum() / max(e1.sum(), 1)); sh.append((dy, dx))
print(f'KOMPENSASI GESER GLOBAL (geser/frame {sh}): garis baru {np.mean(pl)*100:.1f}% vs tepi alami {np.mean(pe)*100:.1f}% (selisih {100*(np.mean(pl)-np.mean(pe)):+.1f} poin)')

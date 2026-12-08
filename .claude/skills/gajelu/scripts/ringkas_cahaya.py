#!/usr/bin/env python3
# Cetak ringkasan hasil ukur_cahaya.py: python3 -I ringkas_cahaya.py hasil.json [label ...]
import json, sys
r = json.load(open(sys.argv[1])); labs = sys.argv[2:] or list(r)
def m(d, k='med', f=3):
    return '-' if not d else f"{d[k]:.{f}f} [{d['p25']:.{f}f}..{d['p75']:.{f}f}]"
for L in labs:
    s = r[L]['summary']; print(f"== {L} ({s['n_frames']} frame)")
    for k in ['bright', 'contrast', 'sat', 'temp_rb', 'p1', 'p2', 'p50', 'p98', 'p99', 'clip_any250_pct', 'clip_L245_pct', 'L_over_085_pct', 'bright_sat_pct', 'warm_pct', 'rim_pct', 'lit_shadow_ratio', 'lit_shadow_ratio_lin', 'shift_bmr', 'shift_bmr_band', 'shadow_chroma']:
        print(f"  {k:22s} {m(s.get(k))}")
    for reg in ['shadow_band', 'shadow_local', 'lit', 'rim']:
        g = s[reg]; print(f"  {reg:13s} hex {g['hex_median']} L {m(g['L'])} B-R {m(g['b_minus_r'],f=1)} hue {m(g['hue_of_mean'],f=0)} S {m(g['sat_mean'])} biru% {g['pct_frames_blue']:.0f}")
    w = s['warm']; print('  warm  ', {k: (m(v) if isinstance(v, dict) else v) for k, v in w.items()})
    b = s['bloom']; print('  bloom ', {k: (m(v, f=2) if isinstance(v, dict) else v) for k, v in b.items() if k != 'prof_med'})

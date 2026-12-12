"""Sumber tunggal daftar shot EP2: menulis cams2.json (untuk plate Blender) dan shots2.json (untuk timeline three.js).
Koordinat = koordinat three (x kanan, y atas, z ke kamera awal)."""
import json, pathlib
here = pathlib.Path(__file__).resolve().parent
LAB_KEY = {"from": [-.6, 3.2, 0.4], "at": [.45, 1.2, -1.6], "energy": 900, "size": 38}
CAMS = {
 # --- lab
 "lb_dial":  dict(loc="lab", pos=[.62, 1.3, -.3], tgt=[.42, 1.28, -1.75], fov=30, key=LAB_KEY),
 "lb_face":  dict(loc="lab", pos=[1.5, 1.45, .55], tgt=[.35, 1.45, -1.1], fov=30, key=LAB_KEY),
 "lb_side":  dict(loc="lab", pos=[-1.25, 1.35, -1.0], tgt=[.55, 1.3, -1.7], fov=40, key=LAB_KEY),
 "lb_end":   dict(loc="lab", pos=[.55, 1.2, 1.9], tgt=[.25, .5, -.8], fov=48, key=LAB_KEY),
 "lb_end2":  dict(loc="lab", pos=[1.9, 1.1, 1.7], tgt=[.4, .35, -.5], fov=42, key=LAB_KEY),
 "lb_eras":  dict(loc="lab", pos=[.3, 1.43, .9], tgt=[.26, 1.43, -1.75], fov=30, key=LAB_KEY, eras=True, lcd="????"),
 # --- hutan
 "cl_low":   dict(loc="clearing", pos=[1.4, .4, 4.6], tgt=[0, 2.8, -3], fov=55),
 "cl_med":   dict(loc="clearing", pos=[.7, 1.3, 2.9], tgt=[0, 1.25, 0], fov=34),
 "cl_wide":  dict(loc="clearing", pos=[3.2, 1.5, 6.0], tgt=[0, 2.4, -14], fov=40),
 "cl_sky":   dict(loc="clearing", pos=[0, 1.2, 5], tgt=[0, 9, -12], fov=60),
 "br_foot":  dict(loc="brachio", pos=[3.2, .7, 4.8], tgt=[.2, 2.0, 0], fov=52),
 "br_belly": dict(loc="brachio", pos=[.5, 1.0, 9.5], tgt=[0, 2.6, 0], fov=55),
 # --- danau
 "lk_sky":   dict(loc="lake", pos=[0, 1.5, 3], tgt=[0, 9, -14], fov=50),
 "lk_wide":  dict(loc="lake", pos=[2.6, 1.5, -1.0], tgt=[0, .9, -6], fov=40),
 "lk_rafi":  dict(loc="lake", pos=[-1.2, 1.3, -2.5], tgt=[0, 1.2, -5], fov=30),
 "lk_tri":   dict(loc="lake", pos=[1.6, .95, -2.7], tgt=[.4, .65, -5.2], fov=30),
 # --- raptor
 "rp_wide":  dict(loc="raptor", pos=[.5, 1.2, 6], tgt=[0, 1.0, -2], fov=40),
 "rp_side":  dict(loc="raptor", pos=[-6.5, 1.5, 4.5], tgt=[1.0, .8, -1], fov=48),
 # --- lembah
 "vl_wide":  dict(loc="valley", pos=[0, 1.6, 8], tgt=[0, 2.5, -14], fov=42),
 "vl_med":   dict(loc="valley", pos=[3.5, 1.6, 9], tgt=[0, 2.6, -1.5], fov=46),
 "vl_head":  dict(loc="valley", pos=[-2.4, 1.8, 2.5], tgt=[0, 2.6, -1.5], fov=38),
 "vl_back":  dict(loc="valley", pos=[0, 1.4, -9], tgt=[0, 2.4, 6], fov=45),
 # --- kolam
 "pl_wide":  dict(loc="pool", pos=[0, 1.9, 6.5], tgt=[0, .4, -3], fov=40),
 "pl_close": dict(loc="pool", pos=[1.7, 1.25, .9], tgt=[-.55, .5, -2.3], fov=38),
}
# (id, a, b, plate, zoom0, zoom1, extras)
S = [
 ("s01", 0, 2.35, "lb_dial", 1.0, 1.12), ("s02", 2.35, 4.25, "lb_face", 1.04, 1.14),
 ("s03", 4.25, 9.1, "lb_side", 1.0, 1.08), ("s04", 9.1, 14.5, "lb_side", 1.08, 1.0),
 ("s05", 14.5, 16.3, None, 1, 1), ("s06", 16.3, 19.4, "cl_low", 1.0, 1.1), ("s07", 19.4, 24.0, "cl_med", 1.0, 1.2),
 ("s08", 24.0, 29.4, "cl_wide", 1.0, 1.1), ("s09", 29.4, 34.3, "br_foot", 1.0, 1.12), ("s10", 34.3, 38.5, "br_belly", 1.0, 1.12),
 ("s11", 38.5, 41.8, "cl_sky", 1.0, 1.1), ("s12", 41.8, 44.2, "lk_sky", 1.0, 1.15), ("s13", 44.2, 49.2, "lk_wide", 1.0, 1.1),
 ("s14", 49.2, 52.7, "lk_wide", 1.1, 1.25), ("s15", 52.7, 57.9, "lk_rafi", 1.0, 1.12), ("s16", 57.9, 61.4, "lk_tri", 1.0, 1.1),
 ("s17", 61.4, 63.0, "lk_rafi", 1.08, 1.18), ("s18", 63.0, 65.7, "lk_tri", 1.0, 1.1), ("s19", 65.7, 67.5, "lk_rafi", 1.0, 1.1),
 ("s20", 67.5, 71.5, "lk_tri", 1.1, 1.0), ("s21", 71.5, 80.4, "rp_wide", 1.0, 1.15), ("s22", 80.4, 83.5, "rp_side", 1.0, 1.1),
 ("s23", 83.5, 86.5, "rp_wide", 1.05, 1.0), ("s24", 86.5, 90.2, "vl_wide", 1.0, 1.1), ("s25", 90.2, 97.1, "vl_med", 1.0, 1.2),
 ("s26", 97.1, 100.5, "vl_head", 1.0, 1.15), ("s27", 100.5, 106.3, "vl_med", 1.1, 1.0), ("s28", 106.3, 107.8, "vl_back", 1.0, 1.1),
 ("s29", 107.8, 113.2, "pl_wide", 1.0, 1.15), ("s30", 113.2, 117.95, "pl_close", 1.0, 1.15), ("s31", 117.95, 119.4, "pl_wide", 1.1, 1.0),
 ("s32", 119.4, 121.0, None, 1, 1), ("s33", 121.0, 123.6, "lb_end", 1.0, 1.1), ("s34", 123.6, 126.0, "lb_end2", 1.0, 1.15), ("s35", 126.0, 127.33, "lb_eras", 1.0, 1.18),
]
shots = [dict(id=i, a=a, b=b, plate=p, z0=z0, z1=z1) for i, a, b, p, z0, z1 in S]
assert all(abs(shots[k]["b"] - shots[k + 1]["a"]) < 1e-6 for k in range(len(shots) - 1))
json.dump(CAMS, open(here / "cams2.json", "w"), indent=1); json.dump(shots, open(here / "shots2.json", "w"), indent=1)
print(len(shots), "shot,", len(CAMS), "kamera")

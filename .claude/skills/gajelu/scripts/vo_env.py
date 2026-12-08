#!/usr/bin/env python3
"""VO envelope at 24 fps (format of web/audio3/ep3_env.json): python3 scripts/vo_env.py in.mp3 out.json
RMS per 1/24 s window (hop 1/24 s), light smoothing, normalised so the 99.5th percentile = 1."""
import sys, json, subprocess, numpy as np
src, dst = sys.argv[1], sys.argv[2]
sr = 16000
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', src, '-ac', '1', '-ar', str(sr), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
x = np.frombuffer(raw, dtype=np.float32)
hop = sr / 24.0
n = int(len(x) / hop)
env = np.array([np.sqrt(np.mean(x[int(i * hop):int((i + 1) * hop + hop * 0.5)] ** 2) + 1e-12) for i in range(n)])
env = np.convolve(env, [0.25, 0.5, 0.25], mode='same')
env = env / np.percentile(env, 99.5)
env = np.clip(env, 0, 1)
json.dump({'fps': 24, 'env': [round(float(v), 3) for v in env]}, open(dst, 'w'))
print(dst, n, 'frames', round(n / 24, 2), 's')

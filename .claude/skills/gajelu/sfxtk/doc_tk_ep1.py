#!/usr/bin/env python3
# Bangun tabel angka + cue untuk docs/TERKENAL_EP1_AUDIO.md dari terkenal/audio/ep1_mix_cues.json dan ep1_mix_measure.json (dipanggil sekali; narasi ditulis tangan di docs).
import json, os
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); C = json.load(open(R + '/terkenal/audio/ep1_mix_cues.json')); M = json.load(open(R + '/terkenal/audio/ep1_mix_measure.json'))
rows = []; cur = None
for e in sorted(C['sfx'], key=lambda e: e['t']):
    if e['file'] in ('fs_tile', 'fs_ext/es_grass'):
        if cur and cur['file'] == e['file'] and e['t'] - cur['t1'] < 0.6: cur['t1'] = e['t']; cur['n'] += 1; continue
        cur = dict(file=e['file'], t=e['t'], t1=e['t'], n=1, cue=e['cue'], src=e['src'], lic=e['lic'], d=e.get('sfx_minus_voActive')); rows.append(cur); continue
    cur = None; rows.append(dict(file=e['file'], t=e['t'], t1=e['t'], n=1, cue=e['cue'], src=e['src'], lic=e['lic'], d=e.get('sfx_minus_voActive')))
L = ['| Waktu video (s) | Cue (peristiwa di layar) | Berkas | Sumber | Lisensi | SFX terhadap VO aktif (dB) |', '|---|---|---|---|---|---|']
for r in rows:
    tt = f"{r['t']:.2f}" if r['n'] == 1 else f"{r['t']:.2f}-{r['t1']:.2f} ({r['n']}x)"
    L.append(f"| {tt} | {r['cue']} | {r['file']} | {r['src']} | {r['lic']} | {r['d'] if r['d'] is not None else '-'} |")
open('/tmp/_cue_table.md', 'w').write('\n'.join(L)); print(len(rows), 'baris')
B = ['| Jenis | Aset | Mulai-akhir (s) | Sumber |', '|---|---|---|---|']
for b in C['bed']: B.append(f"| {b['jenis']} | {b['aset']} | {b['t0']:.2f}-{b['t1']:.2f} | |")
open('/tmp/_bed_table.md', 'w').write('\n'.join(B))

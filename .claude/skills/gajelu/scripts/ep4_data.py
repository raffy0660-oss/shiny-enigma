#!/usr/bin/env python3
"""Ep4 data for the browser: python3 -I scripts/ep4_data.py   (reads audio4/*, ep4_bahan/*.mp3; writes web/audio4/)
 partN_words.json : [[start, end, "Kata,"], ...]   (format of web/audio3/ep3_words.json; punctuation restored from the naskah, VO extras without script added)
 partN_spk.json   : [[start, end, "SATRIA"|"NARASI"|...], ...]  (who speaks; Satria's narration = NARASI)
 partN_env.json   : {fps:24, env:[...]}  (voice loudness, via scripts/vo_env.py)
Timing = faster-whisper aligned to the naskah (ElevenLabs Scribe quota was empty), see docs/EP4_ANALISA.md section 1."""
import json, re, os, subprocess, sys
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
MP3 = {1: 'c022893a', 2: '5234fa7e', 3: '8ae5a81d'}
LABEL = {'Satria': 'SATRIA', 'Ucup': 'UCUP', 'Reyhan': 'REYHAN', 'Adit': 'ADIT', 'Budi': 'BUDI', 'Mawar': 'MAWAR', 'Pemilik Rumah': 'PEMILIK RUMAH', 'Semua': 'SEMUA'}
# VO extras that are real speech but not in the naskah: (part, start, end, text, speaker)
EXTRA = {1: [(28.28, 29.54, ['Aku', 'ikut,', 'aku', 'ikut!'], 'UCUP'), (151.96, 154.06, ['Atau', 'uang.', 'Banyak', 'uang.'], 'REYHAN')],
         # P2: teriakan panik "HAH! MANA! ... MANA!" (Whisper mentah 83.02-85.68) tidak masuk penyelarasan naskah; suara yang sama dengan "Mana ularnya?" Satria (84,28) -> SATRIA (cek telinga manusia)
         2: [(83.04, 83.54, ['Hah!'], 'SATRIA'), (83.78, 84.06, ['Mana!'], 'SATRIA'), (85.22, 85.68, ['Mana!'], 'SATRIA')]}
# kata hasil penyelarasan naskah yang tidak ada suaranya (Whisper mentah kosong di sana): (part, start, end) dibuang dan span pembicaranya dihapus
DROP = {2: [(89.27, 89.58)]}
os.makedirs(os.path.join(R, 'web', 'audio4'), exist_ok=True)
for n in [int(x) for x in os.environ.get('PARTS', '1,2,3').split(',')]:
    w = json.load(open(f'{R}/audio4/part{n}_words.json')); L = json.load(open(f'{R}/audio4/part{n}_lines.json'))['lines']
    out = []; used = set(); spk = []
    for ln in L:
        ws = [i for i, x in enumerate(w) if x['start'] >= ln['start'] - 0.011 and x['end'] <= ln['end'] + 0.011]
        toks = ln['text'].split()
        if len(toks) != len(ws): toks = [t for tk in toks for t in re.sub(r'-', '- ', tk).split()]            # hyphenated words are two STT words
        if len(toks) != len(ws): toks = [x['text'] for x in (w[i] for i in ws)]; print('  no punctuation for line', n, ln['idx'])
        for i, tk in zip(ws, toks): out.append([w[i]['start'], w[i]['end'], tk]); used.add(i)
        spk.append([ln['start'], ln['end'], 'NARASI' if ln['narasi'] else LABEL.get(ln['spk'], ln['spk'].upper())])
    for i, x in enumerate(w):
        if i not in used: out.append([x['start'], x['end'], x['text']])
    for a, b, toks, who in EXTRA.get(n, []):
        out = [o for o in out if not (o[0] >= a - 0.05 and o[1] <= b + 0.3 and False)]
        d = (b - a) / len(toks); out += [[round(a + k * d, 3), round(a + (k + 1) * d - 0.02, 3), t] for k, t in enumerate(toks)]
        if not any(x[2] == who and x[0] - 0.01 <= a and x[1] >= b - 0.01 for x in spk): spk.append([a, b, who])      # (a span of the same speaker that already covers the extra is kept whole)
    for a, b in DROP.get(n, []):
        out = [o for o in out if not (o[0] >= a and o[1] <= b + 0.02 and o[2] in ('Hah?', 'Mana?', 'Mana', 'ularnya?'))]; spk = [x for x in spk if not (abs(x[0] - a) < 0.05 and x[2] == 'SATRIA')]
    out.sort(key=lambda o: o[0])
    for i in range(len(out) - 1):                                        # no word may run into the next one (Whisper estimates e.g. 'loh' 28.0-29.7)
        if out[i][1] > out[i + 1][0] - 0.01: out[i][1] = round(max(out[i][0] + 0.08, out[i + 1][0] - 0.02), 3)
    spk.sort(key=lambda s: s[0])
    for i in range(len(spk) - 1):
        if spk[i][1] > spk[i + 1][0]: spk[i][1] = spk[i + 1][0]
    json.dump(out, open(f'{R}/web/audio4/part{n}_words.json', 'w'), ensure_ascii=False)
    json.dump(spk, open(f'{R}/web/audio4/part{n}_spk.json', 'w'), ensure_ascii=False)
    mp3 = [f for f in os.listdir(f'{R}/ep4_bahan') if f.startswith(MP3[n]) and f.endswith('.mp3')][0]
    subprocess.run([sys.executable, '-I', f'{R}/scripts/vo_env.py', f'{R}/ep4_bahan/{mp3}', f'{R}/web/audio4/part{n}_env.json'], check=True)
    print('part', n, len(out), 'words', len(spk), 'speaker spans')

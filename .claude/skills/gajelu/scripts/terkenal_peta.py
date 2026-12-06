#!/usr/bin/env python3
"""Peta waktu VO -> timeline 'Misi Jadi Terkenal' Ep1. python3 -I scripts/terkenal_peta.py
Membaca terkenal/audio/vo_lines.json (+vo_words.json); menulis terkenal/audio/peta_waktu.json, vo_lines_video.json dan potongan tabel markdown
terkenal/audio/_tabel_*.md (dipakai menyusun docs/TERKENAL_EP1_ANALISA.md)."""
import json, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); A = f'{R}/terkenal/audio'
FPS = 24
S = json.load(open(f'{A}/vo_lines.json'))['sentences']; W = json.load(open(f'{A}/vo_words.json'))
VO_END = S[-1]['end']
def gap_mid(i):                      # titik tengah celah hening antara kalimat i dan i+1 (VO)
    return round(0.5 * (S[i]['end'] + S[i + 1]['start']), 3)
def fq(x): return round(round(x * FPS) / FPS, 4)      # kuantisasi frame
# ------------------------------------------------------------------ JEDA (pos = detik VO asli; len = detik disisipkan; hold = gambar pada jeda milik scene 'prev' atau 'next')
def fr(n): return n / FPS
JEDA = [
 dict(id='A1', tipe='A', pos=gap_mid(1), len=3.0, hold='next', after=1, alasan='audio video kotak-kotak (klip Kacaurus) terdengar penuh; layar HP menampilkan klip sejak awal jeda', naskah='(jeda 3 detik: audio video kotak-kotak terdengar)'),
 dict(id='A2', tipe='A', pos=gap_mid(3), len=3.0, hold='next', after=3, alasan='ibu jari menggeser, klip joget (Mawar dari belakang) mulai dan terdengar penuh', naskah='(jeda 3 detik: audio video joget)'),
 dict(id='A3', tipe='A', pos=gap_mid(7), len=3.0, hold='next', after=7, alasan='geser lagi, klip kucing naik motor mini mulai dan terdengar penuh', naskah='(jeda 3 detik: audio video kucing)'),
 dict(id='J1', tipe='J', pos=gap_mid(12), len=fr(17), hold='prev', after=12, alasan='"Gw heran. Kenapa video kayak gini bisa viral?" lalu scroll berhenti, Satria menatap layar; musik menipis (storyboard S06)', naskah='(jeda beat) setelah "bisa viral?"'),
 dict(id='J2', tipe='J', pos=gap_mid(17), len=fr(19), hold='prev', after=17, alasan='setelah "kenapa gw nggak?": push sangat pelan ditahan (storyboard S08 minta beat; lihat konflik K3)', naskah='(jeda beat) setelah "kenapa gw nggak?"'),
 dict(id='J0', tipe='J', pos=gap_mid(24), len=fr(15), hold='prev', after=24, alasan='USULAN storyboard S12: wide shot teras harus menetap (tanpa ini cuma 0,8 s). Tidak ada di naskah; boleh dicoret (lihat Q3)', naskah='(tidak ada di naskah)'),
 dict(id='J3', tipe='J', pos=gap_mid(36), len=fr(17), hold='prev', after=36, alasan='setelah "Duitnya kapan cair?": framing Budi ditahan, deadpan (storyboard S17 "tahan cukup lama")', naskah='(jeda beat) setelah "Duitnya kapan cair?"'),
 dict(id='J4', tipe='J', pos=gap_mid(54), len=fr(18), hold='prev', after=54, alasan='setelah "Ucup sama ibunya Reyhan.": hening canggung, musik puitis berhenti (storyboard S23)', naskah='(jeda beat) setelah "Ucup sama ibunya Reyhan."'),
 dict(id='J5', tipe='J', pos=gap_mid(69), len=fr(17), hold='prev', after=69, alasan='setelah "Bahkan Ucup ketiduran.": Ucup tidur, presentasi Adit memudar, lalu pindah ke "Seminggu berlalu"', naskah='(jeda beat) setelah "Bahkan Ucup ketiduran."'),
 dict(id='J6', tipe='J', pos=gap_mid(82), len=fr(28), hold='prev', after=82, alasan='setelah "Dan kameranya masih nyala.": lampu REC ditahan; beat terpanjang (1,17 s, di 94 % durasi VO)', naskah='(jeda beat) setelah "Dan kameranya masih nyala."'),
]
JEDA.sort(key=lambda j: j['pos'])
for j in JEDA:
    j['len'] = round(j['len'], 4); j['alami'] = round(S[j['after'] + 1]['start'] - S[j['after']]['end'], 2)
    j['hening_total'] = round(j['len'] + j['alami'], 2) if j['tipe'] == 'J' else None
OPSI = [   # TIDAK dihitung di peta; hanya bila Irav setuju (Q3)
 dict(id='O1', pos=gap_mid(30), len=0.5, ket='setelah pengulangan "Aset nasional." (storyboard S14)'),
 dict(id='O2', pos=gap_mid(47), len=0.6, ket='setelah "Itu konsep." (storyboard S20)'),
 dict(id='O3', pos=round(0.5 * (S[65]['start'] + S[65 - 1]['end']), 3), len=0.4, ket='sebelum "Itu pesan." (storyboard S29, "jeda kecil sebelum pesan")'),
]
def V(t):
    """waktu video untuk kata/titik VO t: semua jeda dengan pos <= t sudah lewat"""
    return t + sum(j['len'] for j in JEDA if j['pos'] <= t + 1e-9)
def Vstart(t):
    """awal scene: jeda 'A' di posisi yang sama milik scene itu (belum dihitung); jeda 'J' di posisi sama sudah selesai"""
    return t + sum(j['len'] for j in JEDA if j['pos'] < t - 1e-6 or (j['tipe'] == 'J' and j['pos'] <= t + 1e-6))
def VO(tv):                           # kebalikan: waktu video -> VO (None kalau di dalam jeda)
    acc = 0.0
    for j in JEDA:
        v0 = j['pos'] + acc
        if tv < v0: break
        if tv < v0 + j['len']: return None
        acc += j['len']
    return tv - acc
TOTAL = round(sum(j['len'] for j in JEDA), 4); VID_END = V(VO_END)
# ------------------------------------------------------------------ SCENES (start = detik VO)
def ss(i): return S[i]['start']            # awal kalimat i
def cut(i): return round(S[i]['start'] - 0.10, 2)     # potong 0,10 s sebelum kata pertama (median K 0,094 s)
SC = [  # id, judul, mulai VO, pembicara, VO ringkas
 (1, 'Satria rebahan', 0.00), (2, 'Membuka TakTok', cut(1)), (3, 'Video kotak-kotak', JEDA[0]['pos']), (4, 'Video joget', JEDA[1]['pos']), (5, 'Kucing naik motor mini', JEDA[2]['pos']),
 (6, 'Satria heran', cut(11)), (7, 'Menonton sampai habis', cut(13)), (8, 'Muncul pertanyaan', cut(15)), (9, 'Menyadari keterbatasan', cut(18)), (10, 'Ide: punya teman', cut(22)),
 (11, 'Seamless zoom laptop -> teras', S[23]['end']), (12, 'Wide tim di teras', W[[w for w in range(len(W)) if W[w]['sent'] == 24][5]]['start']),
 (13, 'Ucup paling semangat', cut(25)), (14, 'Reyhan pemeran utama', cut(28)), (15, 'Adit bawa strategi', cut(31)), (16, 'Adit melirik HP', cut(33)), (17, 'Budi tanya uang', cut(35)),
 (18, 'Budi penasihat gratis', cut(37)), (19, 'Mawar datang terakhir', cut(40)), (20, 'Satria mengenali joget', cut(43)), (21, 'Tim paling tidak meyakinkan', cut(48)),
 (22, 'Video 1: puisi', cut(51)), (23, 'Hasil puisi sepi', cut(52)), (24, 'Adit sarankan tutorial', cut(55)), (25, 'Video 2: tutorial mi', cut(57)), (26, 'Mi gosong', cut(58)),
 (27, 'Ucup satu-satunya penonton', cut(60)), (28, 'Video 3: teori kerupuk', cut(63)), (29, 'Adit menyampaikan teori', cut(65)), (30, 'Berlangsung 52 menit', cut(67)), (31, 'Tidak ada penonton', cut(68)),
 (32, 'Seminggu berlalu', cut(70)), (33, 'Satria sendirian malam', cut(73)), (34, 'Hampir menghapus akun', cut(75)), (35, 'Teriakan dari luar', cut(77)), (36, 'Ucup kesandung kabel', round(S[79]['end'] + 0.02, 2)),
 (37, 'Kamera masih menyala', cut(82)), (38, 'Rekaman paling penting', cut(83)), (39, 'Pagi: HP berbunyi', 138.33)]
# kalimat per scene (indeks kalimat awal..akhir)
SENT = {1: (0, 0), 2: (1, 1), 3: (2, 3), 4: (4, 7), 5: (8, 10), 6: (11, 12), 7: (13, 14), 8: (15, 17), 9: (18, 21), 10: (22, 23), 11: (24, 24), 12: (24, 24), 13: (25, 27), 14: (28, 30), 15: (31, 32), 16: (33, 34), 17: (35, 36), 18: (37, 39), 19: (40, 42), 20: (43, 47), 21: (48, 50),
        22: (51, 51), 23: (52, 54), 24: (55, 56), 25: (57, 57), 26: (58, 59), 27: (60, 62), 28: (63, 64), 29: (65, 66), 30: (67, 67), 31: (68, 69), 32: (70, 72), 33: (73, 74), 34: (75, 76), 35: (77, 79), 36: (80, 81), 37: (82, 82), 38: (83, 83), 39: (84, 84)}
SPK = {1: 'N (mulut diam)', 2: 'N', 3: 'N', 4: 'N', 5: 'N', 6: 'N', 7: 'N (bisik)', 8: 'N', 9: 'N (hela napas)', 10: 'N', 11: 'N', 12: '(tanpa baris; jeda J0)', 13: 'N + UCUP (mulut Ucup saat dialog)', 14: 'N + REYHAN', 15: 'N + ADIT', 16: 'N',
       17: 'N + BUDI', 18: 'SATRIA (dialog) + BUDI', 19: 'N + MAWAR', 20: 'N + SATRIA (dialog) + MAWAR', 21: 'N', 22: 'N', 23: 'N', 24: 'N', 25: 'N (VO "Jadi kami bikin tutorial masak mi")', 26: 'N', 27: 'N + UCUP', 28: 'N', 29: 'ADIT',
       30: 'N', 31: 'N', 32: 'N', 33: 'N', 34: 'N (bisik)', 35: 'N + UCUP (teriak)', 36: 'N', 37: 'N (bisik)', 38: 'N', 39: 'N'}
scenes = []
for k, (sid, judul, v0) in enumerate(SC):
    v1 = SC[k + 1][2] if k + 1 < len(SC) else VO_END
    ev0 = Vstart(v0); ev1 = Vstart(v1) if k + 1 < len(SC) else VID_END
    a, b = SENT[sid]; scenes.append(dict(id=sid, judul=judul, vo0=round(v0, 2), vo1=round(v1, 2), v0=round(ev0, 2), v1=round(ev1, 2), dur=round(ev1 - ev0, 2), kal=[a, b], spk=SPK[sid], teks=' '.join(S[i]['text'] for i in range(a, b + 1))))
# ------------------------------------------------------------------ SHOT (vo cut, opsional?, deskripsi)
SHOTS = [
 (1, 0.00, 0, 'MCU Satria dari sisi kasur, push pelan ke wajah (cahaya HP)'),
 (2, cut(1), 0, 'OTS/CU layar HP: ibu jari membuka TakTok (satu shot sampai S02 selesai)'),
 (3, JEDA[0]['pos'], 0, 'CU layar HP, TAHAN (tanpa rack focus ke wajah). S03-S07 = SATU gerak kamera menerus: klip kotak-kotak -> geser -> joget -> geser -> kucing, lalu menjauh ke medium rebahan pada "Gw heran" (tanpa potong; swipe di dalam bingkai)'),
 (8, cut(15), 0, 'MCU Satria, push sangat pelan di "kenapa gw nggak?"'),
 (9, cut(18), 0, 'M ikuti Satria bangun -> sakelar -> duduk di laptop (satu shot ikut, pan <= 0,1 lebar/s)'),
 (9, 29.40, 0, 'INS CU layar laptop (software animasi, karakter 3D belum jadi), mulai di "animasi."'),
 (9, 31.20, 1, 'MCU reaksi Satria pada "Bisanya cuma rebahan" (bisa digabung ke shot sebelumnya bila perlu)'),
 (10, cut(22), 0, 'MCU Satria + laptop, push pelan; tahan senyum kecil di "Temen."'),
 (11, S[23]['end'], 0, 'SEAMLESS ZOOM: dari M laptop push terus ke layar sampai bezel keluar frame (selesai di kata "di", 38,59 VO), menyatu ke dunia teras tanpa potong; lanjut jadi S12 (settle, menetap)'),
 (13, cut(25), 0, 'M Ucup (angkat tangan/maju), push pelan'),
 (13, 42.80, 1, 'CU Satria datar saat "Aku udah siap!" (suara Ucup off-screen)'),
 (14, cut(28), 0, 'M low angle ringan Reyhan: dagu naik, menunjuk wajah TV di "aset nasional"'),
 (14, 48.55, 1, 'CU Satria datar saat "Aset nasional." diulang (off-screen)'),
 (15, cut(31), 0, 'M Adit membawa catatan, serius'),
 (15, 52.20, 0, 'INS catatan di tangan Adit (garis/simbol, TANPA tulisan baru) di kata "catatan"'),
 (15, 53.70, 1, 'M Adit kembali pada "wajib ada kucing"'),
 (16, cut(33), 0, 'OTS Adit (bahu blur), menulis sambil melirik HP'),
 (16, 56.70, 0, 'ECU mata Adit -> HP yang ditutup tangan (isi layar tidak terbaca)'),
 (17, cut(35), 0, 'MCU Budi deadpan, STATIS/drift <= 1 %/s, tahan lama (J3 ditahan di sini)'),
 (18, cut(37), 0, 'MCU Satria "Belum ada." (dialog, mulut bergerak)'),
 (18, 63.37, 0, 'MCU Budi smug "Kalau gitu gue jadi penasihat aja."'),
 (18, 65.65, 0, 'CU Budi pada "Gratis."'),
 (19, cut(40), 0, 'W singkat: Mawar masuk dari tepi frame, langkah ringan'),
 (19, 68.30, 0, 'M Mawar "Maaf telat, ya. Dandan dulu."'),
 (20, cut(43), 0, 'CU Satria: sadar (narasi, mulut diam) lalu "Tunggu... lu?" (dialog) dengan gestur kecil menunjuk Mawar'),
 (20, 74.60, 0, 'M/CU Mawar "Itu konsep." tahan 1 beat'),
 (21, cut(48), 0, 'W grup, pull-back pelan; pose khas tiap tokoh'),
 (22, cut(51), 0, 'W establishing pohon pisang + Reyhan berdiri dramatis (overlay judul 1)'),
 (22, 82.00, 0, 'M Reyhan menghadap kamera pada "di depan pohon pisang"'),
 (23, cut(52), 0, 'W: Reyhan selesai, hanya Ucup + ibu Reyhan menonton, ruang sengaja kosong'),
 (23, 85.40, 0, 'CU Reyhan (layar TV: ekspresi canggung) pada "Ucup sama ibunya Reyhan."; J4 ditahan di sini'),
 (24, cut(55), 0, 'M Adit memberi saran, yakin'),
 (25, cut(57), 0, 'M kelompok menyiapkan kompor + panci (overlay judul 2)'),
 (25, 91.28, 0, 'INS panci + mi di kompor pada "tutorial masak mi"'),
 (26, cut(58), 0, 'CU mi gosong + asap kecil ("Mi-nya gosong.")'),
 (26, 93.60, 1, 'M reaksi panik secukupnya + kompor hampir kena ("Kompornya hampir ikut.")'),
 (27, cut(60), 0, 'M Ucup, tulus kagum, menunjuk asap ("Keren, Kak!")'),
 (27, 97.40, 1, 'reaksi Satria/kelompok saat "Itu efek spesial, kan?" (off-screen)'),
 (28, cut(63), 0, 'M Adit presenter, sedikit terlalu serius (overlay judul 3)'),
 (28, 101.24, 0, 'INS kerupuk pada "Teori konspirasi kerupuk."'),
 (29, cut(65), 0, 'CU Adit "Kerupuk itu bukan sekadar makanan."'),
 (29, 105.00, 0, 'CU kerupuk diangkat pada "Itu pesan."'),
 (30, cut(67), 0, 'W Adit masih menjelaskan (gestur berulang)'),
 (30, 107.20, 1, 'M Adit posisi lain, lebih lelah (tanpa timer)'),
 (31, cut(68), 0, 'W Adit serius + Ucup tertidur di kursi ("Penontonnya nol.")'),
 (31, 109.88, 0, 'CU Ucup tertidur pada "Bahkan Ucup ketiduran." (J5 ditahan di sini)'),
 (32, cut(70), 0, 'M Satria rebahan di kamar, cahaya hari bergeser pelan ("Seminggu berlalu. Gw makin rebahan.")'),
 (32, 114.70, 0, 'W teman-teman di teras: gerak semangat tapi wajah capek'),
 (33, cut(73), 0, 'M Satria duduk sendirian, kamar gelap, HP di tangan'),
 (33, 119.60, 0, 'CU HP: jempol tepat di atas tombol hapus akun'),
 (34, cut(75), 0, 'ECU jempol + layar ("Tinggal pencet.")'),
 (34, 123.70, 0, 'CU wajah Satria menunduk ("Gw udah nyerah.")'),
 (35, cut(77), 0, 'CU Satria tersentak, kepala naik (potong bersih, tanpa whip)'),
 (35, 126.54, 0, 'W halaman malam: Ucup menjerit "Waaa—!" kaki kena kabel'),
 (35, 127.50, 0, 'INS ember: cipratan "Byur!" (sinkron suara)'),
 (36, S[79]['end'] + 0.02, 0, 'W/M rendah SATU shot: kaki Ucup - kabel - ember (kamera turun mengikuti jatuh, tidak dipotong sebelum jatuh)'),
 (37, cut(82), 0, 'INS HP/kamera di tripod: lampu REC merah menyala (J6 ditahan)'),
 (38, cut(83), 0, 'POV kamera terkunci/statis: Ucup di ember, berusaha bangun; ditahan sampai awal S39'),
 (39, 138.33, 0, 'CU HP bergetar -> tilt/pan ke wajah Satria terbangun; berhenti di framing yang menahan penasaran; potong hitam di akhir'),
]
SHOTS.sort(key=lambda s: s[1])
shots = []
for n, (sid, t, opt, d) in enumerate(SHOTS):
    t = round(t, 2); tv = round(Vstart(t) if any(abs(sc[2] - t) < 1e-6 for sc in SC) else V(t), 2)
    shots.append(dict(no=n + 2 if False else n + 1, scene=sid, vo0=t, v0=tv, opsional=bool(opt), isi=d))
for n, s in enumerate(shots): s['v1'] = shots[n + 1]['v0'] if n + 1 < len(shots) else round(VID_END, 2); s['dur'] = round(s['v1'] - s['v0'], 2)
# ------------------------------------------------------------------ SFX / MUSIK / AMBIENCE (detik VO; diubah ke video)
CUES = [
 # (tvo, durasi_video_atau_None, jenis, isi)
 (0.00, None, 'AMB', 'ambience malam kamar tipis (jangkrik jauh, kipas), mulai dari frame 0; bertahan sampai lampu menyala (S09)'),
 (0.00, None, 'MUS', 'musik pembuka minimal, deadpan, tidak dramatis (S01); tipis sampai S05'),
 (2.85, 0.4, 'SFX', 'ketuk ikon / buka app, bunyi UI halus (S02), jangan dominan'),
 (JEDA[0]['pos'], 3.0, 'KLIP', 'AUDIO KLIP kotak-kotak terdengar PENUH selama jeda A1 (3,0 s); setelah VO masuk klip diredam >= -24 dB atau mati (lihat risiko audio klip)'),
 (JEDA[1]['pos'], 3.0, 'KLIP', 'swipe halus lalu AUDIO KLIP joget PENUH selama A2 (3,0 s), lalu diredam'),
 (JEDA[2]['pos'], 3.0, 'KLIP', 'swipe halus lalu AUDIO KLIP kucing (motor mini + meong, tanpa suara bicara) PENUH selama A3 (3,0 s), lalu diredam'),
 (S[12]['end'], None, 'MUS', 'musik berhenti/menipis tepat setelah "viral?" dan tetap tipis selama J1 (S06 AUDIO)'),
 (cut(13), 2.5, 'AMB', 'audio video-video meredup bertahap, kembali ke ambience kamar (S07); scroll jari sesekali'),
 (S[17]['start'], None, 'MUS', 'musik memberi dorongan ringan rasa ingin mencoba pada "kenapa gw nggak?" (S08)'),
 (27.00, 0.3, 'SFX', 'selimut/kasur berderit saat Satria bangun (aksi terlihat)'),
 (27.35, 0.8, 'SFX', 'langkah kaki 2-3 langkah menuju sakelar'),
 (28.15, 0.1, 'SFX', 'KLIK sakelar lampu, tepat di frame jari menekan; cahaya kamar berganti HANGAT/NETRAL pada frame yang sama'),
 (28.30, None, 'AMB', 'dengung kipas/laptop halus mulai; ambience kamar terang menggantikan ambience malam'),
 (28.40, 0.3, 'SFX', 'kursi ditarik/duduk di depan laptop'),
 (26.74, None, 'SFX', 'hela napas Satria: sudah ada di VO (tag [sighs]); JANGAN ditambah suara mulut'),
 (S[22]['start'], None, 'MUS', 'musik mulai lebih optimis, tetap sederhana/komedi (S10)'),
 (S[23]['end'], 2.1, 'SFX', 'transisi laptop->teras: nada naik lembut/room tone bergeser (BUKAN woosh; Irav tidak suka). Storyboard S11 menyebut "whoosh lembut" (konflik K5). Tanpa glitch/portal'),
 (38.59, None, 'AMB', 'ambience kampung pagi (burung, lingkungan halus) mulai di "di teras" (S12); ruang kamar hilang'),
 (56.04, 1.5, 'SFX', 'pena di kertas, goresan pelan saat Adit mencatat (S16)'),
 (55.59, None, 'MUS', 'aksen misteri-komedi sangat tipis (S16), 3 s'),
 (S[35]['start'], None, 'MUS', 'S17: kering, TANPA musik (dialog Budi)'),
 (S[40]['start'], 1.2, 'SFX', 'langkah ringan Mawar masuk (S19)'),
 (S[48]['start'], None, 'MUS', 'musik komedi ringan mengantar ke montase produksi (S21), mulai pada "Ya udah."'),
 (S[51]['start'], None, 'MUS', 'musik puitis agak berlebihan tapi komedi (S22)'),
 (S[52]['start'], None, 'MUS', 'musik puitis berhenti canggung pada "Tiga menit." (S23); hening selama J4'),
 (S[55]['start'], None, 'MUS', 'musik bergeser ke nuansa tutorial memasak ringan (S24-S25)'),
 (90.9, 1.5, 'SFX', 'air dituang/panci di kompor, klik kompor gas, api menyala (aksi harus terlihat) (S25)'),
 (S[58]['start'], 1.2, 'SFX', 'desis/berdesis gosong, lalu reaksi kecil (S26)'),
 (S[63]['start'], None, 'MUS', 'musik misteri/investigasi ringan, tidak terlalu tegang (S28)'),
 (104.74, 0.34, 'MUS', 'musik investigasi BERHENTI sejenak sebelum "pesan" (S29); lanjut tipis setelah'),
 (S[67]['start'], None, 'MUS', 'musik investigasi berputar/berulang secara komedik (S30), lalu berhenti pada "menit." (S30)'),
 (S[69]['start'], 3.0, 'SFX', 'dengkuran kecil Ucup (opsional) dan suara presentasi Adit memudar (S31); tanpa gumam'),
 (S[70]['start'], None, 'MUS', 'musik montase ringan perlahan lesu (S32)'),
 (S[73]['start'], None, 'MUS', 'musik turun ke minimal dan emosional; ambience malam tipis (S33)'),
 (S[75]['start'], None, 'MUS', 'musik hampir hilang (S34); tahan hening sesuai VO'),
 (S[78]['start'], None, 'SFX', 'teriakan Ucup SUDAH ada di VO "Waaa—!" (126,57) dan "Byur!" (127,56): jangan diduplikasi suara manusia; tambah SFX air/ember byur sinkron di 127,56'),
 (128.65, 0.73, 'AMB', 'tetes air/riak ember (VO punya derau non-ucapan 128,65-129,38; jangan ditimpa hening total)'),
 (130.40, 0.4, 'SFX', 'kaki tersangkut kabel, kabel menegang/seret (S36), tepat di frame tersangkut'),
 (131.45, 0.7, 'SFX', 'cipratan air besar saat Ucup masuk ember (sinkron "ember" 131,41; "BYUR!" opsional di sini)'),
 (S[82]['start'], None, 'MUS', 'musik berhenti/turun drastis pada "Dan kameranya masih nyala." (S37); suara air + ambience terdengar'),
 (S[83]['start'], None, 'MUS', 'musik naik perlahan memberi isyarat dampak besar (S38); tahan sampai awal S39'),
 (138.33, None, 'SFX', 'HP bergetar + dering/notifikasi BERTUMPUK, makin rapat sampai akhir (S39)'),
 (S[84]['end'], None, 'SFX', 'cut hitam pada beat kuat tepat di akhir kata "berhenti." (tanpa ekor musik, tanpa dialog tambahan)'),
]
cues = [dict(tvo=round(t, 2), tv=round(V(t), 2) if not any(abs(j['pos'] - t) < 1e-6 and j['tipe'] == 'A' for j in JEDA) else round(Vstart(t), 2), durasi=d, jenis=k, isi=txt) for t, d, k, txt in CUES]
cues.sort(key=lambda c: c['tv'])
# ------------------------------------------------------------------ OVERLAY
tw = lambda i, n: [w for w in W if w['sent'] == i][n]['start']
OVL = [
 dict(id='T1', teks='VIDEO 1: PUISI DI DEPAN POHON PISANG', vo=S[51]['start'], dur=2.4, scene=22, ket='masuk 0,3 s, tahan 1,8 s, keluar 0,3 s; mulai di kata "Video" (S22)'),
 dict(id='T2', teks='VIDEO 2: TUTORIAL MASAK MI', vo=S[57]['start'], dur=2.4, scene=25, ket='mulai di kata "Jadi" (S25)'),
 dict(id='T3', teks='VIDEO 3: TEORI KONSPIRASI KERUPUK', vo=S[63]['start'], dur=2.4, scene=28, ket='mulai di "Terakhir," (S28)'),
 dict(id='BYUR', teks='BYUR!', vo=131.45, dur=0.5, scene=36, ket='OPSIONAL, kecil, 0,5 s, tidak menutup Ucup/ember; hanya di benturan S36'),
]
for o in OVL: o['v0'] = round(V(o['vo']), 2); o['v1'] = round(o['v0'] + o['dur'], 2)
# ------------------------------------------------------------------ tulis
out = dict(fps=FPS, durasi_vo=VO_END, total_jeda=TOTAL, durasi_video=round(VID_END, 3), frame_video=round(VID_END * FPS), ekor_hitam='0,4 s opsional (hening) setelah kata terakhir; potong hitam', jeda=JEDA, jeda_opsional=OPSI, scenes=scenes, shots=shots, cues=cues, overlay=OVL,
           rumus='t_video = t_vo + jumlah len semua jeda dengan pos <= t_vo (jeda A milik scene sesudahnya: scene mulai di awal jeda)')
json.dump(out, open(f'{A}/peta_waktu.json', 'w'), ensure_ascii=False, indent=1)
lv = []
for s in S: lv.append(dict(idx=s['idx'], spk=('NARASI' if s['narasi'] else s['spk']), teks=s['text'], vo0=s['start'], vo1=s['end'], v0=round(V(s['start']), 3), v1=round(V(s['end']), 3), f0=round(V(s['start']) * FPS), f1=round(V(s['end']) * FPS)))
json.dump(lv, open(f'{A}/vo_lines_video.json', 'w'), ensure_ascii=False, indent=1)
print('total jeda', TOTAL, 'durasi video', round(VID_END, 3), 'frame', round(VID_END * FPS))
for j in JEDA: print(j['id'], j['pos'], j['len'], 'alami', j['alami'], 'hening', j['hening_total'])
for s in scenes: print(s['id'], s['vo0'], s['vo1'], s['v0'], s['v1'], s['dur'])
print('shots', len(shots), 'wajib', sum(not s['opsional'] for s in shots), 'opsional', sum(s['opsional'] for s in shots))

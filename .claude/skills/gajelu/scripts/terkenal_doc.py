#!/usr/bin/env python3
"""Menulis docs/TERKENAL_EP1_ANALISA.md dari terkenal/audio/peta_waktu.json (python3 -I scripts/terkenal_doc.py)."""
import json, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); A = f'{R}/terkenal/audio'
P = json.load(open(f'{A}/peta_waktu.json')); L = json.load(open(f'{A}/vo_lines.json')); SN = L['sentences']
def f(x, d=2): return f'{x:.{d}f}'.replace('.', ',')
def esc(s): return str(s).replace('|', '/')
SC = {s['id']: s for s in P['scenes']}
# ------------------------------------------------------------------ detail visual per scene: (aksi, kamera, cahaya, properti)
D = {
1: ('Rebahan malam, menatap HP; tubuh santai hampir tidak bergerak; datar, sedikit bosan. Mulut diam (narasi).', 'MCU dari sisi kasur, push pelan 4-5 %/s ke wajah mulai frame 0 (hook, 1,5 s).', 'Kamar gelap; ambient biru dingin dari jendela; key = cahaya HP terarah di wajah; rim biru-lavender.', 'Kamar Satria, kasur+bantal+selimut, HP (layar menyala), jendela malam'),
2: ('Mengangkat HP sedikit, ibu jari jelas menekan ikon TakTok.', 'OTS (bahu blur) atau CU layar, push 3 %/s; tidak kembali ke wajah.', 'Cahaya layar memantul di jari+wajah; biru jendela tetap ambient.', 'HP dengan layar beranda + ikon TakTok (fiktif) + animasi buka app'),
3: ('Layar HP memutar klip kotak-kotak; Satria memperhatikan (mulut diam). Klip sudah jalan sejak awal jeda A1.', 'CU layar HP, TAHAN, drift <= 2 %/s; tanpa rack focus/potong ke wajah. (S03-S07 satu gerak kamera menerus).', 'Layar jadi titik terang; pantulan di mata Satria di tepi frame.', 'HP + klip 1 (video Kacaurus kotak-kotak, 7 s, dengan audio untuk A1)'),
4: ('Ibu jari menggeser (terlihat di bingkai yang sama); klip joget (Mawar dari belakang) utuh lewat layar. Tanpa angka view.', 'Sama: CU layar HP, tanpa potong ke wajah; swipe di dalam komposisi.', 'Cahaya HP dominan di foreground.', 'HP + klip 2 (Mawar joget dari belakang, 8 s)'),
5: ('Geser lagi; kucing naik motor mini; beri waktu agar absurd terbaca.', 'CU layar HP, push-in sedikit (<= 3 %/s) pada klip kucing; belum ke wajah.', 'Layar titik terang; wajah dapat pantulan.', 'HP + klip 3 (kucing + motor mini, 7,3 s)'),
6: ('Pada "Gw heran" scroll naik-turun cepat, berhenti, scroll lagi; bingung+frustrasi (bukan marah). Beat J1: scroll berhenti, menatap layar.', 'Dari CU layar menjauh PELAN ke M rebahan (mulai 16,89 VO, ±2,7 s); ini kemunculan wajah pertama; jangan bolak-balik layar/wajah.', 'Cahaya HP terarah ke wajah; biru ambient lembut.', 'Kasur, HP, Satria rebahan, jendela'),
7: ('Tetap rebahan, terus menonton sampai habis, sesekali scroll; ekspresi tetap bingung.', 'M atau OTS stabil, drift <= 1 %/s; tanpa montase layar-wajah.', 'Konsisten: HP + biru malam.', 'sama'),
8: ('Menurunkan HP, menatap kosong ke atas, lalu melihat layar lagi; beat kecil sebelum "kenapa gw nggak?".', 'MCU; push sangat pelan di "kenapa gw nggak?" (25,61 VO). J2 ditahan di akhir.', 'Sorotan HP ada; wajah sedikit lebih terbaca lewat biru ambient.', 'sama'),
9: ('Hela napas, bangun, menyalakan lampu (sakelar), duduk di laptop, memperlihatkan layar laptop berisi proyek karakter 3D yang belum berhasil dianimasikan; reaksi Satria. "Gw nggak bisa animasi" terjadi SETELAH lampu menyala dan ia di laptop (jangan rebahan).', 'M ikut bangun -> sakelar -> laptop; INS CU layar laptop di "animasi."; MCU reaksi di "Bisanya cuma rebahan".', 'Lampu kamar menyala, hangat/netral menggantikan HP; layar laptop memberi pantulan di wajah.', 'Sakelar+lampu, meja+kursi, laptop+software animasi, kasur'),
10: ('Menatap laptop, ekspresi berubah, menegakkan badan, senyum tipis (ingat punya teman).', 'MCU Satria+laptop, kembali ke wajah saat ekspresi berubah; tahan senyum di "Temen." (36,03 VO).', 'Lampu kamar tetap utama; sorotan lembut di wajah saat ide muncul.', 'laptop, kamar'),
11: ('Layar laptop mulai menampilkan teman-teman sudah berkumpul di teras (adegan SAMA dengan S12); kamera zoom masuk menembus layar sampai menjadi dunia 3D teras.', 'WAJIB seamless zoom: push terus tanpa berhenti sampai bezel keluar frame, menyatu ke teras; selesai saat "di" (38,59 VO); arah+kecepatan gerak sama setelah masuk. Bukan fade/dissolve/cut.', 'Kamar terang (lampu); gambar di layar = cahaya pagi teras; setelah menyatu pagi jadi cahaya utama.', 'Laptop + layar portal (render ulang teras), teras Satria, tokoh di pose S12'),
12: ('Semua teman sudah di teras; Satria pusat komposisi; posisi tiap tokoh mudah dikenali. Tanpa baris VO sendiri (menumpang akhir "di teras" + beat J0).', 'W vertikal; gerak melambat lalu menetap (settle) setelah zoom.', 'Cahaya pagi lembut, arah jelas; Satria sedikit lebih terang, semua wajah terbaca.', 'Teras Satria (dressTeras), Satria, Ucup, Reyhan, Adit, Budi (Mawar: lihat K2)'),
13: ('Ucup mengangkat tangan/maju, wajah antusias; "Aku udah siap!" dengan Satria menatap datar.', 'M Ucup (push pelan), lalu CU Satria datar (opsional, bisa digabung).', 'Ucup disorot lembut; latar teras sedikit redup.', 'Ucup (ekspresi senang/ketawa chibi), teras'),
14: ('Reyhan maju/dagu naik; menunjuk wajahnya (TV) di "aset nasional"; komedi, bukan pahlawan.', 'M low angle ringan; cut ke CU Satria datar saat "Aset nasional." diulang.', 'Key lembut di wajah Reyhan (layar TV).', 'Reyhan (layar TV ekspresi bangga), teras'),
15: ('Adit memegang catatan kecil, bicara serius seperti memaparkan riset.', 'M Adit, INS catatan (garis/simbol tanpa tulisan baru) di "catatan", kembali M.', 'Cahaya lembut terarah ke Adit + catatan.', 'Adit (kacamata), catatan kecil (BELUM), HP Adit'),
16: ('Mencatat sambil beberapa kali melirik HP; menutupi/menggeser HP dengan tangan. Isi HP tidak ditampilkan jelas.', 'OTS Adit, lalu ECU mata -> HP.', 'Sorotan kecil di wajah, catatan, HP; latar lembut.', 'Adit, HP, catatan, pena (BELUM)'),
17: ('Budi berdiri santai, bertanya tanpa ekspresi; yang lain di latar.', 'MCU Budi, STATIS (drift <= 1 %/s), tahan lama; J3 ditahan.', 'Budi fokus, cahaya lembut dari depan.', 'Budi (plenger), latar teman blur'),
18: ('Satria menjawab singkat "Belum ada." (dialog, mulut bergerak); Budi berubah santai & puas.', 'Shot-reverse-shot singkat; CU Budi di "Gratis."', 'Konsisten teras pagi.', 'Satria, Budi, teras'),
19: ('Mawar masuk dari tepi frame, rapi, tersenyum manis, menyapa kelompok.', 'W singkat masuk, lalu M saat bicara.', 'Cahaya pagi lembut menonjolkan Mawar, tidak glamor.', 'Mawar (topi kucing), teras, langkah'),
20: ('Satria menatap Mawar, gestur kecil seolah sadar; Mawar menjawab bangga & santai.', 'CU reaksi Satria; cut ke Mawar di "Itu konsep."; tahan 1 beat.', 'Fokus bergantian wajah Satria dan Mawar.', 'Satria, Mawar'),
21: ('Seluruh tim: Ucup antusias, Reyhan percaya diri, Adit serius dgn catatan, Budi santai, Mawar bangga, Satria setengah pasrah.', 'W grup, pull-back pelan menampilkan semua.', 'Pagi rata namun sinematik; kelompok pusat perhatian.', 'Teras, 6 tokoh, catatan Adit'),
22: ('Reyhan berdiri di depan pohon pisang, pose dramatis seperti membuat konten serius.', 'W establishing pohon pisang+Reyhan, lalu M Reyhan menghadap kamera. Overlay judul 1.', 'Cahaya siang terarah di Reyhan+pohon; latar sedikit redup (lihat K4).', 'pohon_pisang.glb, lahan, Reyhan, HP+tripod (BELUM rapi)'),
23: ('Reyhan selesai baca & menunggu reaksi; hanya Ucup + ibu Reyhan penonton; tanpa kerumunan; komposisi sengaja kosong.', 'W (jumlah penonton jelas), cut ke CU Reyhan/Satria; J4 hening.', 'Reyhan + dua penonton terbaca jelas.', 'Reyhan, Ucup, ibu Reyhan (BELUM), kursi kosong'),
24: ('Adit memberi saran yakin; kelompok mulai menyiapkan alat masak mi.', 'M Adit, lalu gerak sederhana yang menyambung ke setup memasak.', 'Area memasak jelas dan terang; kompor+alat terbaca.', 'Adit, kompor+panci+mi'),
25: ('Rekam tutorial: panci, mi, kompor, karakter mengatur proses; jangan terlalu panjang (hanya 2,2 s).', 'M karakter, INS panci/mi/kompor. Overlay judul 2.', 'Area kompor jadi fokus, detail mi+panci terlihat.', 'Kompor, panci, mi, air, HP+tripod'),
26: ('Mi gosong, asap mengepul; reaksi panik secukupnya; kompor hampir kena (tanpa bahaya ekstrem).', 'CU mi gosong, cut cepat ke reaksi+kompor.', 'Fokus panci+asap; asap tidak menutupi seluruh frame.', 'panci, mi gosong, asap kecil, api kecil'),
27: ('Ucup satu-satunya penonton, tulus kagum, menunjuk asap/mi gosong sebagai "efek".', 'M Ucup, lalu reaksi Satria/kelompok.', 'Ucup disorot lembut.', 'Ucup, asap'),
28: ('Adit pose pembicara dokumenter; kerupuk jadi objek utama.', 'M Adit, INS kerupuk; sedikit terlalu serius. Overlay judul 3.', 'Sorotan terarah Adit+kerupuk; latar lebih gelap (investigasi).', 'Adit, kerupuk, papan investigasi (BELUM)'),
29: ('Adit mengangkat/menunjuk kerupuk seperti bukti penting.', 'CU Adit, lalu CU kerupuk; jeda kecil sebelum "pesan".', 'Spotlight lembut di kerupuk+wajah Adit.', 'Adit, kerupuk'),
30: ('Adit terus menjelaskan, gestur berulang/berpindah posisi; terasa lama; TANPA timer.', 'Montase ringkas 2 sudut (tanpa angka).', 'Sama dgn S28/29, sedikit lebih lelah.', 'Adit, kerupuk, papan'),
31: ('Adit masih serius; Ucup tertidur di kursi; tidak ada penonton lain.', 'W Adit+Ucup, cut CU Ucup tidur (punchline).', 'Fokus Adit+Ucup; ekspresi tidur terbaca.', 'Ucup (lelah/Zz), kursi/dingklik'),
32: ('Montase seminggu: Satria makin sering rebahan; teman tetap bikin konten tapi lelah.', '2 shot: M Satria rebahan, W teman lelah (kamera tenang).', 'Variasi waktu terasa berlalu; subjek jelas.', 'Kamar Satria (tumpukan jajan), teras'),
33: ('Malam, Satria duduk sendirian pegang HP; jempol tepat di atas tombol hapus akun; lelah+kecewa.', 'M Satria sendirian, lalu CU HP+jempol menggantung.', 'Kamar gelap; HP sumber utama; biru malam jendela.', 'Kamar malam, HP (layar pengaturan akun)'),
34: ('Jempol hampir menyentuh tombol, berhenti; menunduk; tahan tegang tanpa gerak berlebihan.', 'ECU jempol+layar, lalu CU wajah.', 'Cahaya layar HP utama; latar sangat redup.', 'HP, tombol hapus akun'),
35: ('Satria tersentak, kepala naik; saat "Waaa—!"/"Byur!" potong ke sumber suara di luar; Ucup menjerit.', 'CU Satria kaget; potong bersih (bukan whip-pan, butir 21) ke luar.', 'Kamar gelap + HP; area luar cukup terang agar S36 terbaca.', 'Halaman malam, ember cucian, kabel, lampu teras'),
36: ('Ucup berjalan, kaki tersangkut kabel, kehilangan keseimbangan, jatuh ke ember cucian. Kabel, kaki, ember jelas.', 'W/M satu rangkaian, kamera turun mengikuti jatuh; jangan potong sebelum jatuh.', 'Ucup, kabel, ember paling terang; air terbaca.', 'Ucup, kabel panjang, ember cucian besar + air, halaman'),
37: ('Kamera yang merekam masih menyala dan menangkap kejadian; indikator rekam terlihat; tanpa teks penjelasan.', 'INS HP/kamera berlampu REC (potong), tahan sejenak (J6).', 'Ucup+ember tetap terlihat; sorotan kecil di indikator.', 'HP/kamera + tripod + LED REC (BELUM)'),
38: ('Rekaman Ucup di ember/berusaha bangun; terasa footage tak sengaja; tanpa reaksi berlebihan.', 'POV perangkat, STATIS (kontras dengan gerak sebelumnya).', 'Fokus Ucup+ember; suasana tenang.', 'sama + bingkai POV'),
39: ('Pagi; HP di dekat Satria terus bergetar/berbunyi; ia terbangun/menoleh terkejut. Berhenti di rasa penasaran.', 'CU HP bergetar -> gerak ke wajah Satria; akhiri framing menahan penasaran; potong hitam.', 'Cahaya pagi masuk kamar; HP+wajah fokus.', 'Kamar pagi, HP bergetar'),
}
out = []
w = out.append
w('# Analisa Storyboard "Misi Jadi Terkenal" Ep1 "Dua Penonton"\n')
w('Penulis-storyboard (analis), 6 Des 2026. 9:16 1080x1920, 24 fps. Bahan: `terkenal/bahan/storyboard.txt` (39 scene, bagian A-E, hasil docx Irav), `docs/NASKAH_FINAL_v2_DIALOG.md` (EP 1), VO `3be2a9ac-*.mp3` (suara Rehan). Narasi, VO, dan storyboard milik Irav: dokumen ini hanya menerjemahkan. Tidak ada dialog baru, tidak ada kode scene.\n')
w('Berkas data: `terkenal/audio/vo_words.json` (315 kata), `vo_lines.json` (85 kalimat + pembicara), `vo_spk.json`, `vo_gaps.json`, `vo_lines_video.json` (waktu video tiap kalimat untuk caption), `peta_waktu.json` (jeda, scene, shot, cue, overlay), `stt_raw.json`. Skrip: `scripts/terkenal_stt.py`, `terkenal_align.py`, `terkenal_refine.py`, `terkenal_peta.py`, `terkenal_doc.py`.\n')
tj = P['total_jeda']
w('## 1. Ringkasan\n')
nb = sum(1 for s in SN if not s.get('batas_energi', True))
w(f'''**Isi VO (diperiksa, bukan ditebak):** satu file mono 44,1 kHz, 141,64 s, SATU model suara ("Rehan"). VO memuat SEMUA 47 baris EP1 (narasi Satria + dialog Ucup, Reyhan, Adit, Budi, Satria, Mawar), bukan hanya narator: 315 kata naskah, 313 cocok langsung dengan STT (99,4 %), dua sisanya diinterpolasi ("nggak?" di "kenapa gw nggak?", STT menulis "engga"; "Ya" di "Ya udah.", STT satu kata "Yaudah"), tidak ada kata tambahan atau hilang. Dialog dibawakan suara yang sama dengan nada berbeda: F0 median narasi 138 Hz (64 kalimat), Ucup 284 Hz (6), Mawar 276 Hz (3), Reyhan 160 Hz (2), Adit 145 Hz (3), Budi 164 Hz (3), Satria-dialog 181 Hz (4). Jadi karakter terdengar berbeda tetapi bukan enam aktor; Ucup dan Mawar nyaris satu oktaf di atas narator, jangan sampai tertukar di caption.

**Jeda di VO: tidak ada jeda 3 s dan tidak ada jeda beat.** Celah antar-kalimat median 0,23 s; hanya dua yang >= 0,5 s: 7,22-7,89 s (0,67 s, setelah "Sejuta penonton.") dan 137,39-138,83 s (1,44 s, sebelum "Paginya,"; tidak ada tanda di naskah). Hening digital VO = -85 dB, jadi batas kalimat dapat diukur dari energi. Ada derau non-ucapan 0,73 s di 128,65-129,38 s (cipratan/napas, flatness 0,77, tanpa F0) di antara "Byur!" dan "Ucup kesandung kabel": kata "Ucup" baru mulai 129,38 s, bukan 129,04 s seperti kata STT. Tempo 2,22 kata/s (Kacaurus 2,2). Ekor VO setelah kata terakhir hanya 0,16 s.

**Akurasi waktu:** STT faster-whisper small CPU (Scribe kuota habis, tidak dicoba), kata diselaraskan ke naskah (Needleman-Wunsch). Batas kalimat ditempelkan ke celah hening energi 10 ms (selisih terhadap STT: awal kalimat median 0,05 s, p90 0,34 s, maks 0,81 s; akhir median 0,11 s, maks 0,62 s, jadi STT saja tidak cukup; {nb} dari 84 batas tetap memakai STT karena tidak ada celah). Cek: akhir kalimat jatuh di hening pada 82/84, awal kalimat pada 81/84. Waktu kata di dalam kalimat dipetakan linear: akurat +-0,15-0,2 s; yang perlu telinga: "Aku jadi penonton pertama"/"Aset nasional" (46-50 s) dan 126,5-129,4 s.

**Peta waktu:** VO 141,48 s (kata terakhir selesai) + {len(P['jeda'])} jeda sisipan = **{f(tj)} s** ({sum(1 for j in P['jeda'] if j['tipe']=='A')} jeda audio A x 3,0 s = 9,0 s; {sum(1 for j in P['jeda'] if j['tipe']=='J')} jeda beat J = {f(tj-9)} s) -> **durasi video {f(P['durasi_video'])} s = {P['frame_video']} frame** (+ ekor hitam hening <= 0,4 s opsional). Tempo jeda beat: 7 jeda / 2,6 menit = 2,7 per menit (aturan Irav 24: 2-3/menit), 0,63-0,79 s (J6 1,17 s di 94 % durasi, beat terpanjang). Tanpa J0 usulan: 6 jeda.

**Struktur 39 scene -> {len(P['shots'])} shot** ({sum(1 for s in P['shots'] if not s['opsional'])} wajib + {sum(1 for s in P['shots'] if s['opsional'])} reaksi opsional). Dua penggabungan penting: S03-S07 satu gerak kamera menerus (layar HP lalu menjauh ke medium) dan S11-S12 satu gerak seamless. Tidak ada "Shot 1" penjelasan di storyboard ini; nomor shot mulai 1 = detik 0.

**Yang perlu keputusan:** 5 pertanyaan di bagian 7. Aset kurang paling berat: laptop + layar portal ke teras, HP dengan 3 klip video (satu dari video Kacaurus), kamar Satria penuh isi, ibu Reyhan, halaman malam + ember + kabel, HP/kamera REC.
''')
# ------------------------------------------------------------------ 2 peta waktu
w('## 2. Peta waktu VO -> timeline\n')
w('Rumus: `t_video = t_vo + jumlah panjang jeda dengan pos <= t_vo`. Jeda A milik scene SESUDAH-nya (klip HP sudah main saat jeda mulai). Jeda J milik scene SEBELUM-nya (gambar ditahan, lalu potong ke scene berikut tepat setelah jeda). Posisi jeda = titik tengah celah hening VO. VO tidak dipercepat/dipotong; ambience/musik tetap jalan di jeda. Semua panjang jeda kelipatan 1/24 s.\n')
w('| ID | Tipe | Pos VO asli (s) | Panjang (s) | Celah alami VO | Hening total | Video mulai-selesai | VO lanjut di video | Naskah/alasan |\n|---|---|---|---|---|---|---|---|---|')
acc = 0.0
for j in P['jeda']:
    v0 = j['pos'] + acc; v1 = v0 + j['len']; acc += j['len']
    w(f"| {j['id']} | {j['tipe']} | {f(j['pos'],3)} | {f(j['len'],3)} ({round(j['len']*24)} f) | {f(j['alami'])} | {f(j['hening_total']) if j['hening_total'] else '-'} | {f(v0)} - {f(v1)} | {f(v1)} | {esc(j['naskah'])}: {esc(j['alasan'])} |")
w(f"\nTotal {f(tj,3)} s ({round(tj*24)} frame). Durasi video {f(P['durasi_video'],3)} s. Jeda opsional (TIDAK dihitung; hanya bila Irav setuju): " + '; '.join(f"{o['id']} pos {f(o['pos'])} +{f(o['len'],1)} s {o['ket']}" for o in P['jeda_opsional']) + '. Bila ketiganya dipakai: 9 jeda beat = 3,5/menit, di atas aturan 2-3/menit, jadi default MATI.\n')
w('Klip HP (kebutuhan durasi): kotak-kotak 6,96 s (jeda 3,0 + narasi 3,96), joget 7,96 s, kucing 7,27 s (dihitung dari awal jeda sampai gambar pindah). Audio klip hanya penuh selama jeda; selama VO diredam.\n')
w('### 2a. Tabel scene (39)\n')
w('Pembicara: N = narasi Satria (mulut diam, caption putih tanpa label); nama = dialog (mulut bergerak, caption berwarna). Waktu VO = detik di file mp3; waktu video = timeline 24 fps dengan jeda. Potongan jatuh 0,10 s sebelum kata pertama kalimat (median Kacaurus 0,094 s); S03-S05 dan S11/S12 tanpa potong.\n')
w('| No | VO mulai-selesai | Video mulai-selesai (durasi) | Pembicara | Teks VO | Aksi | Kamera | Pencahayaan | Properti |\n|---|---|---|---|---|---|---|---|---|')
for i in range(1, 40):
    s = SC[i]; a, k, c, pr = D[i]
    w(f"| S{i:02d} {esc(s['judul'])} | {f(s['vo0'])}-{f(s['vo1'])} | {f(s['v0'])}-{f(s['v1'])} ({f(s['dur'])}) | {esc(s['spk'])} | {esc(s['teks']) if i != 12 else '(menumpang "di teras." + J0)'} | {esc(a)} | {esc(k)} | {esc(c)} | {esc(pr)} |")
w('\n### 2b. Daftar shot (nomor = urutan nyata; "opsional" = reaksi yang boleh digabung agar mendekati butir 21 Irav)\n')
w('| Shot | Scene | VO | Video mulai-selesai (durasi) | Isi gambar | Opsional |\n|---|---|---|---|---|---|')
for s in P['shots']:
    w(f"| {s['no']} | S{s['scene']:02d} | {f(s['vo0'])} | {f(s['v0'])}-{f(s['v1'])} ({f(s['dur'])}) | {esc(s['isi'])} | {'ya' if s['opsional'] else ''} |")
nn = len(P['shots']); nw = sum(1 for s in P['shots'] if not s['opsional']); mn = P['durasi_video'] / 60
durs = sorted(s['dur'] for s in P['shots']); med = durs[len(durs) // 2]
w(f"\nUkuran: {nn} shot = {f(nn/mn,1)}/menit ({nw} wajib = {f(nw/mn,1)}/menit); median {f(med)} s, terpendek {f(durs[0])} s, terpanjang {f(durs[-1])} s. Butir 21 Irav (<= ~14 shot/menit, median >= 4 s) TIDAK tercapai karena storyboard memang 39 scene dengan banyak INS dan reaksi; Kacaurus 21,9/menit, median 2,63 s. Untuk menurunkan: coret 7 shot opsional (-> {f(nw/mn,1)}/menit) dan gabungkan S24+S25, S26, S30 menjadi gerak kamera menerus. Putusan ke Irav di K6.\n")
# ------------------------------------------------------------------ 3 audio
w('## 3. SFX, ambience, musik (detik VIDEO)\n')
w('Aturan: tanpa gumam saat karakter bicara, tanpa woosh/whoosh, setiap aksi yang terlihat punya suara tepat di frame aksi, musik/ambience tipis (VO sekitar 17-19 dB di atas bed, ducking 3-6 dB), mastering -14 LUFS puncak <= -2 dBTP, jeda VO milik Irav (jangan digeser), tidak ada hening total di tengah video. Staf tidak bisa mendengar: semua waktu dari kode/VO, perlu dicek telinga Irav.\n')
w('| Video (s) | VO (s) | Jenis | Durasi | Isi |\n|---|---|---|---|---|')
for c in P['cues']:
    w(f"| {f(c['tv'])} | {f(c['tvo'])} | {c['jenis']} | {f(c['durasi'],1) if c['durasi'] else '-'} | {esc(c['isi'])} |")
w('\n## 4. Overlay Remotion (hanya 3 judul + BYUR! opsional)\n')
w('| ID | Teks (persis storyboard) | Video mulai-selesai | VO | Scene | Catatan |\n|---|---|---|---|---|---|')
for o in P['overlay']:
    w(f"| {o['id']} | {o['teks']} | {f(o['v0'])}-{f(o['v1'])} | {f(o['vo'])} | S{o['scene']} | {esc(o['ket'])} |")
w('\nTidak ada overlay lain: tanpa judul di hook/teras, tanpa angka views, timer, notifikasi, "BERSAMBUNG" (naskah menulis *(Bersambung)* sebagai penanda, bukan teks layar). Caption narasi putih tanpa label, dialog berwarna sesuai pakaian (Irav), watermark "GajeLu" kiri atas. Waktu caption per kalimat: `vo_lines_video.json`. Caption ikut VO ("gw" dibaca "gue" oleh suara, STT menulis "gue"): pakai ejaan naskah (K7).\n')
open(f'{R}/docs/TERKENAL_EP1_ANALISA.md', 'w').write('\n'.join(out) + open(f'{R}/scripts/terkenal_bagian_b.md').read())
print('ok', len(out))

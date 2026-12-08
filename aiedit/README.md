# aiedit: video ringan dari footage mentah + voice over (contoh: "airless ball")

Pekerjaan sesi 7 Des 2026. Alur: VO di-transkrip -> jeda dipotong -> klip dicocokkan per kalimat/frasa -> zoom, panah/lingkaran merah berkeyframe -> caption per kata -> SFX per aksi -> render 1080x1920.

## Isi folder
| File | Fungsi |
|---|---|
| `vo.mp3` | VO (ElevenLabs, 30,7 s). Kata + timing: `vo_words.json` (hasil Whisper lokal, `stt.py`) |
| `cutvo.py` | Potong dead air: jeda akhir kalimat 0,45 s, koma 0,25 s, sisanya 0,10 s. Menulis `segs.json`, `words_new.json`, `vo_cut.wav` |
| `build.py` | Susun shot (`SHOTS`), zoom, overlay, caption ASS (font Anton), SFX (`SFX_EV`), mix, render |
| `assets/` | `arrow*.png`, `circle.png` (dipotong dari gambar merah Irav, alpha dari kanal hijau), `ball_icon.png`, `Anton.ttf` |
| `sfx/` | Bank SFX (dibuat dengan `earshot make`, beberapa diolah ffmpeg: remasan plastik = irisan `door/creak` dipitch naik) |
| `thumb/` | Cover Bagian 1 "Gw Pengen Terkenal" + `make_cover.py` |
| `CAPTION_BAGIAN1.md` | 8 pilihan caption "Bagian 1 \| ..." |

## Menjalankan ulang
Butuh `ffmpeg`, `python3` (Pillow, numpy, faster-whisper), `earshot` (opsional, untuk membuat SFX baru).
```bash
# 1) footage mentah: unduh Ai Editor.zip dari Drive pemilik, ekstrak, lalu:
export RAW_DIR="/path/ke/Ai Editor/Raw Footage"
cd aiedit
python3 stt.py        # transkrip lokal (opsional; vo_words.json sudah ada)
python3 cutvo.py      # potong jeda -> segs.json, words_new.json, vo_cut.wav
python3 build.py      # render semua shot + caption + audio -> airless_v3.mp4
python3 build.py --preview 5   # hanya shot ke-5
```
Catatan: `build.py` membaca `vo_cut.wav` dan `segs.json` di folder kerja. Nama klip ada di `CLIPS`. Klip `gcfctraining` (kembar) dan `itisdexton eca2` tidak dipakai karena sudah ada caption bawaan; klip Steph Curry diabaikan atas permintaan.

## Aturan editing dari Irav (urut kronologis, semua berlaku)
1. Potong dead air VO, tapi **sisakan jeda kecil** supaya bisa dicerna (v1 terlalu mengalir).
2. Zoom in / zoom out, termasuk di hook. **Jangan terlalu banyak zoom kejut** (sekarang hanya 2: "fatal flaws" dan "double-tap"); zoom pelan tetap.
3. Foto merah (panah/lingkaran) dipakai untuk memfokuskan mata ke satu hal, **jangan keseringan**. Objek **besar = panah**, objek **kecil = lingkaran**. Keduanya **berkeyframe** (masuk, mendarat, bergoyang). Lingkaran berhenti **sedikit lebih besar dari objek**. Panah pada objek besar boleh lebih besar dari objeknya.
4. **Jangan terlalu sering ganti footage**, tapi **tiap klip maksimal 2-3 detik**, dipotong per kata/frasa dan sesuai konteks ("From basketball" menampilkan bola basket, "to football" menampilkan football).
5. **SFX untuk semua aksi di video** (bola ditekan, dilempar, memantul, dipegang, jatuh), bukan hanya di transisi.
6. **Jangan memotong klip sebelum kejadian penting selesai terlihat.** Kalau awal klip kepanjangan, buang dan geser ke bagian yang penting; kejadian harus tertahan agak lama sebelum ganti.

## Pelajaran teknis
- ElevenLabs Scribe butuh kuota; cadangan: `faster-whisper small.en` lokal (decode lewat ffmpeg -> array float32, karena `av` di sini tidak mendukung `metadata_errors`).
- `loudnorm` mengeluarkan 192 kHz: wajib `aresample=48000` sebelum `amix`, kalau tidak audio terpotong.
- Zoom halus: `scale=...:eval=frame` + `crop`, bukan `zoompan`.
- Overlay berkeyframe: ekspresi `if(lt(t,..), a+(b-a)*smoothstep, ...)` pada `overlay x/y` dan `scale w`.
- Caption: ASS per kata, kata kunci kuning; letakkan di tengah-bawah (y 1190).
- Loudness akhir sekitar -13 LUFS, peak -2,7 dBFS.

## Yang tidak ada di repo (sengaja)
- Footage mentah (`Ai Editor.zip`, 740 MB) dan video hasil `.mp4`: footage berasal dari klip kreator lain dan repo ini publik. Hasil bisa dibangun ulang dengan script di atas.

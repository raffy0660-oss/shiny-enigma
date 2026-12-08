# Brief analis · Operator render (1 Des 2026)

Sumber: `BUKU_PEGANGAN_STAF.md`, `CATATAN_PERBAIKAN.md`, ffprobe 34 video referensi (lewat ukuran audio), uji `ukur_video.py`, pengamatan render ep3 (14:10–14:25).

## Aturan terukur dari referensi (format keluaran)
1. **Resolusi 1080×1920 vertikal** (K 431f05b1 1080×1920; semua K vertikal). fps sumber K bervariasi (431f05b1: 22,5 fps); GajeLu memakai 24 fps, cukup.
2. **Audio master −14 LUFS, puncak sejati sekitar −2 dBTP, LRA 3–4 LU** (33 video unik, semua dalam ±1 LU). Saat menempel audio, jangan menormalkan ulang: pakai `ep3_mix` apa adanya kecuali sound designer mengirim master baru.
3. **Akhir video:** K berakhir dengan sekitar 0,4 s hening (14/19); jangan memotong audio lebih pendek dari video atau sebaliknya. Durasi video = durasi audio ±1 frame.
4. **Tidak ada frame hitam di tengah** (titik tergelap referensi tidak pernah di bawah luma 0,07 pada 431f05b1, frame hitam 0 %).

## Pengamatan render ep3 (bukan referensi)
- 14:10 tidak ada worker; 14:16 dua worker `render_range.js` (frame 773–1546 dan 1546–2319, 24 fps) berjalan; load rata-rata naik ke 9–11 pada 4 inti. Frame di disk: 1885 pada 14:20.
- Analis berhenti dari pekerjaan berat saat worker ada; semua pengukuran audio memakai `nice -n 19`, satu ffmpeg pada satu waktu.

## Tiga perbaikan teratas
1. Setelah encode: `ffprobe` (1080×1920, 24 fps, durasi 96,5 s ±0,05, satu stream audio AAC 48 kHz), lalu kabari analis untuk menjalankan `ukur_video.py` (nice, setelah worker selesai).
2. Pastikan `ep3_final` memakai mix terbaru dari sound designer (mix lama −15,9 LUFS; kalau ada master −14, pakai yang baru).
3. Catat waktu per frame dan jumlah worker di `CATATAN_PERBAIKAN.md`; dengan 2 worker load sudah 9–11 pada 4 inti, jadi worker ketiga kemungkinan memperlambat (tafsiran, belum diukur).

## Belum diketahui
- Waktu render per frame ep3 dan penyebab kegagalan sebelumnya (log `out/ep3_frames_1080x1920.w*.log` belum dibaca analis).
- Bitrate video referensi (tidak relevan untuk gaya, belum diukur).

## Update 5 Des 2026 (analisa dalam, `gap-analysis-kacaurus.md`)
- Re-render perbaikan oklusi: P1 ±173–176 s (±72 frame), P2 ±70,5–72,2 s (±41 frame) jika Irav setuju. Ukur hasil dengan `ukur_dalam_frame.py` (±1–3 menit CPU per Part, nice 19, satu proses).

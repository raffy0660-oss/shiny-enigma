# STYLE.md: gaya editing commentary Shorts

Dipakai tiap project baru. Input dari user cukup: `Ai Editor.zip` di Google Drive (Raw Footage, Voice Over, Reference opsional). Contoh video buatan user tidak diperlukan.

## Gaya (aturan user)
- Video komentar biasa. **Tanpa Pion Raja** kecuali diminta.
- Footage mengikuti **konteks VO**: tiap clip cocok dengan kalimat yang sedang diucapkan.
- **Clip maksimal 3 detik.** Aksi yang belum selesai jangan dipotong. Buang bagian tidak berguna supaya 3 detik terisi footage yang relevan.
- **Dead air dipotong, tapi tidak brutal.** Jeda lebih dari 0,35 detik antar kata dipendekkan ke sekitar 0,20 detik, bukan dihapus.
- **Caption:** satu kata per layar, Montserrat 900 italic, ukuran kecil (84px di 1080x1920), putih dengan stroke hitam. Kata kunci kuning `#FFE23B`.
- **Kamera:** zoom pelan (keyframe, scale dan posisi) yang **fokus ke hal yang sedang dibahas**, frekuensinya mengikuti preset mood di bawah (calm: hanya shot kunci; busy: tiap shot). Gerakan antar keyframe pakai `power3.inOut` (ease-in dan ease-out).
- **Mirror (hflip) semua clip**, kecuali benda yang ditampilkan memuat kata atau kalimat (logo, label, tulisan). Yang bertulisan tidak di-flip.
- **SFX sedikit dan sesuai kejadian** (suara masang lensa, kunyah tali, remas bola, tekstur). Jangan dipasang di tiap transisi.
- **Tanpa glitch 1 sampai 5 frame.** Lihat bagian teknis.
- Teks bawaan kreator di footage: tidak perlu dikejar. User yang menyensor sendiri. Kalau cropping paksa merusak komposisi, biarkan saja dan kasih tahu user.

## Preset mood (pilih di brief: `mood`)
- **calm** (default sejak project pensil v3): shot rata-rata 1,5 sampai 2 detik, maksimal sekitar 11 shot per 20 detik. Zoom ease hanya di 2 sampai 3 shot kunci, sisanya diam. SFX sekitar 10 cue, overlay panah maksimal 2.
- **busy**: shot rata-rata 0,9 detik, zoom fokus di tiap shot, 15 sampai 20 SFX, caption berwarna per makna, panah dan cincin. Dipakai hanya kalau user minta rame.
- User sudah bilang: teks kreator yang masih kelihatan disensor sendiri oleh user, jadi tidak perlu dikejar.

## Pipeline otomatis
Semua langkah di bawah sudah otomatis di `pipeline/` (lihat `pipeline/README.md`): `python3 pipeline/run.py <brief.json>`.

## Pipeline teknis (HyperFrames di `herk-edit-kit`)
- Transkrip: ElevenLabs Scribe (`POST /v1/speech-to-text`, `scribe_v1`, word timestamps). Key hanya lewat network secret `api.elevenlabs.io`, header ditambahkan proxy. Jangan tulis atau minta key di chat.
- SFX: ElevenLabs `POST /v1/sound-generation`. Volume 0,3 sampai 0,55.
- Whisper lokal tidak bisa (host diblokir).
- VO diedit dengan atrim, concat, dan fade 8 ms. Fungsi `T(t_lama)` memetakan waktu lama ke waktu baru untuk caption, SFX, dan batas shot.
- **Potong shot tanpa glitch:**
  - Pakai `trim=start=..:end=..,setpts=PTS-STARTPTS,fps=30` pada video yang sudah didecode. Jangan pakai `-ss` sebelum `-i`, karena itu meninggalkan 2 sampai 4 frame pre-roll.
  - Encode dengan `-bf 0 -g 30 -vsync cfr -frames:v N`.
  - Semua awal shot dibulatkan ke grid 1/30 detik. `data-start` video dikurangi 0,0001.
  - Tiap shot menimpa 2 frame di bawah shot berikutnya. Shot yang bersebelahan memakai track berbeda (1 dan 2 bergantian).
  - Verifikasi 6 frame pertama tiap shot terhadap source (`cut2.py`).
- **Cek scene cut di dalam source** (diff antar frame lebih dari 28 dan lebih dari 2,5x median lokal). Pilih jendela source yang **tidak memuat cut** untuk durasi shot. Jangan mulai tepat di frame sebelum cut.
- Kamera: wrapper `.cam` dengan `transform-origin: 0 0`. Per keyframe `x = -s*xl*W`, `y = -s*yl*H`, dengan jendela dijepit ke dalam frame. Untuk clip yang di-mirror, `cx` menjadi `1 - cx`.
- Footage umumnya 720x1280 di-upscale ke 1080x1920, jadi zoom besar terasa agak lembut.
- Render: `npx hyperframes render --quality high` (sekitar 1 menit 45 detik untuk 20 detik video). Lint: `npx hyperframes lint`. Peringatan `timeline_track_too_dense` untuk caption aman diabaikan.

## QA sebelum kirim
1. Jumlah frame render sama dengan yang direncanakan, dan tidak ada frame hitam.
2. Semua cut terencana jatuh tepat di frame yang benar. Tidak ada lonjakan tak terencana di dalam shot.
3. Contact sheet seluruh render: cek mirror, fokus kamera, dan caption kreator yang masih kelihatan.
4. Level audio (`volumedetect`) wajar, lalu kirim mp4 dan ringkasan singkat dalam bahasa Indonesia.

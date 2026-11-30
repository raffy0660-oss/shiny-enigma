# QA glitch tools (episode render)
Jalankan setelah render frame (out/ep1f) atau langsung dari animasi (tanpa render).
- `jitter.js <root> <out.json>`: rekam posisi kamera + tulang (Head, tangan, kaki, Hip) semua frame lewat `window.poseOnly(t)` (tanpa render, ±5 menit).
- `snap.py <root>`: frame yang jatuh di celah antar-shot + sentakan tulang 1 frame (> 12 cm, 4x tetangganya).
- `jitan.py <root>`: getaran bolak-balik (percepatan berganti tanda tiap frame) per tulang / kamera.
- `glitch.py <root>`: lonjakan beda antar-frame yang bukan di titik cut, dari JPG hasil render.
- `flicker.py <root>`: piksel yang berubah lalu kembali (kedip/pop), dari JPG hasil render.
Target sebelum render final: 0 frame di celah shot, sentakan hanya di cut, getaran nyaris 0.
- `capaudit.js <root>`: frame yang label penutur captionnya berbeda dari penutur baris caption itu (pakai `window.capAudit()`).
- `rigrun.js <root> "n=satria,pakrt,..." out.jpg out.json` + `web/rigview.html`: semua karakter dalam T-pose diwarnai per tulang dominan (merah tangan, oranye lengan bawah, kuning lengan atas, pink bahu, biru kepala, hijau badan, ungu kaki). Titik putih = sendi Hand/Foot, hitam = pusat area tangan/kaki, hijau = socket Palm/Sole. JSON berisi jarak sendi ke telapak.
- `web/armview.html?n=pakrt,budi,wati,ucup`: close-up lengan bertekstur dengan penggaris x (titik bahu/siku/pergelangan) untuk mengukur sendi secara manual.
- `iqa.js <root> a|b`: QA adegan uji interaksi (`web/interact.html`): selisih jangkauan telapak per tangan, telapak yang masuk badan lawan, dan lompatan prop > 35 cm/frame. `iseq.js` render frame/still, `imet.js` metrik per waktu, `icam.js` kamera bebas untuk close-up.

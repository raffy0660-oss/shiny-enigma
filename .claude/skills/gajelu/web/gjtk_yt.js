// =====================================================================================================================
// LAYAR YOUTUBE channel Ucup (Ep3 "Penonton Pertama"): kanvas 2D murni, dipakai sebagai layar HP 3D (cfg.custom) atau sisipan layar penuh.
//   drawYT(g, W, H, t, o)  o = { page:'lock'|'channel'|'player'|'comments', scroll (px, 0..), subs, notif (0..n), clip:(t)=>canvas|null, clipT, press (0..1 tombol play ditekan), comments:0..1 }
// Gaya: tema gelap, palet netral YouTube, tetapi ikon/tipografi sendiri (bukan salinan logo asli). Skala dari kanvas dasar 540x960.
// =====================================================================================================================
const TAU = Math.PI * 2, clamp01 = (v) => Math.max(0, Math.min(1, v)), ss = (a, b, v) => { const t = clamp01((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const rr = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
const F = (w, s) => `${w} ${s}px Oswald, "Segoe UI", sans-serif`;
const BG = '#0f0f0f', TX = '#f1f1f1', DIM = '#aaaaaa', RED = '#ff2a2a', BLUE = '#3ea6ff';
export const YT_VIDEOS = [
  { title: 'Puisi Reyhan di Depan Pohon Pisang', meta: '48 rb x ditonton  2 minggu lalu', dur: '3:12', th: 'puisi' },
  { title: 'Tutorial Masak Mi (Gosong)', meta: '121 rb x ditonton  2 minggu lalu', dur: '2:41', th: 'mi' },
  { title: 'Teori Kerupuk 52 Menit (Dipotong Jadi 3)', meta: '63 rb x ditonton  11 hari lalu', dur: '3:00', th: 'kerupuk' },
  { title: 'Mawar Joget di Depan Warung', meta: '212 rb x ditonton  9 hari lalu', dur: '0:48', th: 'joget' },
  { title: 'Gagal Terus, Tetep Kompak (Kompilasi)', meta: '1,2 jt x ditonton  1 minggu lalu', dur: '8:20', th: 'kompilasi' },
  { title: 'Ucup Diperebutin Tuan Buas sama Koh Wilim', meta: '10 jt x ditonton  kemarin', dur: '0:58', th: 'heli' },
];
function thumb(g, kind, x, y, w, h, dream) {
  g.save(); rr(g, x, y, w, h, 14); g.clip();
  const gr = g.createLinearGradient(x, y, x, y + h);
  if (kind === 'heli') { if (dream) { g.drawImage(dream, 0, 200, 540, 304, x, y, w, h); } else { gr.addColorStop(0, '#6fc0f0'); gr.addColorStop(1, '#bfe3a8'); g.fillStyle = gr; g.fillRect(x, y, w, h); } g.fillStyle = '#d9533a'; g.beginPath(); g.ellipse(x + w * 0.5, y + h * 0.55, w * 0.16, h * 0.14, 0, 0, TAU); g.fill(); g.fillRect(x + w * 0.18, y + h * 0.4, w * 0.64, 4); }
  else if (kind === 'puisi') { gr.addColorStop(0, '#f4c97c'); gr.addColorStop(1, '#9ac27a'); g.fillStyle = gr; g.fillRect(x, y, w, h); g.fillStyle = '#4d9a4a'; for (let i = 0; i < 4; i++) { g.beginPath(); g.ellipse(x + w * (0.62 + i * 0.07), y + h * 0.35, w * 0.05, h * 0.2, -0.5 + i * 0.35, 0, TAU); g.fill(); } g.fillStyle = '#6b4a2c'; g.fillRect(x + w * 0.66, y + h * 0.4, w * 0.04, h * 0.5); g.fillStyle = '#2f5fb8'; g.beginPath(); g.arc(x + w * 0.28, y + h * 0.42, w * 0.07, 0, TAU); g.fill(); g.fillRect(x + w * 0.22, y + h * 0.5, w * 0.12, h * 0.4); }
  else if (kind === 'mi') { gr.addColorStop(0, '#c9a074'); gr.addColorStop(1, '#8a6a4c'); g.fillStyle = gr; g.fillRect(x, y, w, h); g.fillStyle = '#2a2a2e'; g.beginPath(); g.ellipse(x + w * 0.5, y + h * 0.62, w * 0.26, h * 0.2, 0, 0, TAU); g.fill(); g.strokeStyle = '#3a2a1a'; g.lineWidth = 6; for (let i = 0; i < 7; i++) { g.beginPath(); g.moveTo(x + w * (0.3 + i * 0.06), y + h * 0.6); g.bezierCurveTo(x + w * (0.3 + i * 0.06), y + h * 0.4, x + w * (0.4 + i * 0.05), y + h * 0.35, x + w * (0.45 + i * 0.04), y + h * 0.3); g.stroke(); } g.fillStyle = 'rgba(80,80,80,.6)'; for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(x + w * (0.4 + i * 0.07), y + h * (0.2 - i * 0.02), 18 + i * 3, 0, TAU); g.fill(); } }
  else if (kind === 'kerupuk') { gr.addColorStop(0, '#f2d58a'); gr.addColorStop(1, '#d9a24a'); g.fillStyle = gr; g.fillRect(x, y, w, h); g.fillStyle = '#fbf0cf'; for (let i = 0; i < 6; i++) { g.beginPath(); g.ellipse(x + w * (0.2 + i * 0.12), y + h * (0.45 + (i % 2) * 0.15), w * 0.07, h * 0.12, 0.3 * i, 0, TAU); g.fill(); } g.fillStyle = '#c8352c'; g.font = F(800, h * 0.26); g.textAlign = 'center'; g.fillText('52 MENIT', x + w / 2, y + h * 0.3); }
  else if (kind === 'joget') { gr.addColorStop(0, '#f08fb0'); gr.addColorStop(1, '#9a4a7a'); g.fillStyle = gr; g.fillRect(x, y, w, h); g.fillStyle = '#7a2f5a'; g.beginPath(); g.arc(x + w * 0.5, y + h * 0.36, w * 0.09, 0, TAU); g.fill(); g.fillStyle = '#e8c0d4'; g.fillRect(x + w * 0.44, y + h * 0.46, w * 0.12, h * 0.4); g.strokeStyle = '#e8c0d4'; g.lineWidth = 8; g.beginPath(); g.moveTo(x + w * 0.44, y + h * 0.5); g.lineTo(x + w * 0.3, y + h * 0.35); g.moveTo(x + w * 0.56, y + h * 0.5); g.lineTo(x + w * 0.7, y + h * 0.3); g.stroke(); }
  else { gr.addColorStop(0, '#5aa9ff'); gr.addColorStop(1, '#ff8f5a'); g.fillStyle = gr; g.fillRect(x, y, w, h); g.fillStyle = 'rgba(255,255,255,.9)'; g.font = F(800, h * 0.2); g.textAlign = 'center'; g.fillText('GAGAL', x + w / 2, y + h * 0.38); g.fillText('TERUS', x + w / 2, y + h * 0.62); g.fillStyle = '#fff2a8'; g.fillText('TETEP KOMPAK', x + w / 2, y + h * 0.86); }
  g.restore();
}
function avatar(g, cx, cy, r) {   // Ucup: rambut cokelat + es krim di kepala
  g.save(); g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.clip(); g.fillStyle = '#8fc4ee'; g.fillRect(cx - r, cy - r, 2 * r, 2 * r); g.fillStyle = '#5b2f3a'; g.beginPath(); g.arc(cx, cy - r * 0.05, r * 0.82, 0, TAU); g.fill(); g.fillStyle = '#f0c7a0'; g.fillRect(cx - r * 0.55, cy - r * 0.05, r * 1.1, r * 0.75); g.fillStyle = '#2a1a1a'; g.fillRect(cx - r * 0.36, cy + r * 0.12, r * 0.18, r * 0.08); g.fillRect(cx + r * 0.18, cy + r * 0.12, r * 0.18, r * 0.08);
  g.fillStyle = '#f4f0ff'; g.beginPath(); g.ellipse(cx, cy - r * 0.7, r * 0.5, r * 0.22, 0, 0, TAU); g.fill(); g.fillStyle = '#e8b36a'; g.beginPath(); g.moveTo(cx - r * 0.22, cy - r * 0.78); g.lineTo(cx + r * 0.22, cy - r * 0.78); g.lineTo(cx, cy - r * 1.4); g.fill(); g.restore();
}
const fmt = (n) => (n >= 1000 ? Math.round(n / 1000) + ' rb' : String(n));
export function drawYT(g, W, H, t, o = {}) {
  const k = W / 540; g.save(); g.scale(k, k); const w = 540, h = H / k; g.fillStyle = BG; g.fillRect(0, 0, w, h); g.textBaseline = 'alphabetic';
  const page = o.page || 'channel', subs = o.subs ?? 100000;
  function panel() {
    const cm = clamp01(o.comments || 0); if (cm <= 0) return;
   // panel komentar naik dari bawah
    const py = h - (h * 0.62) * ss(0, 1, cm); g.fillStyle = '#212121'; rr(g, 0, py, w, h * 0.7, 26); g.fill(); g.fillStyle = TX; g.textAlign = 'left'; g.font = F(700, 30); g.fillText('Komentar', 28, py + 54); g.fillStyle = DIM; g.font = F(400, 22); g.fillText('12 rb', 170, py + 54); g.fillStyle = '#3a3a3a'; g.fillRect(0, py + 76, w, 1);
    const list = o.cmSet === 'a' ? [['mawar.joget', 'tim paling nggak meyakinkan, tapi paling bikin betah', '5,1 rb', false, '#c9553a'], ['rey_ganteng', 'puisinya kerasa banget', '812', false, '#3f9a6a'], ['bu.wati_gorengan', 'ibunya bangga nak', '633', false, '#e0a23a'], ['adit.catatan', 'video viral wajib ada kucing', '401', false, '#4a7ae0']]
      : [['Tuan Buas', 'kolabnya jadi kan?', '2,4 rb', true, '#7a4be0'], ['rey_ganteng', 'puisinya kerasa banget', '812', false, '#3f9a6a'], ['bu.wati_gorengan', 'ibunya bangga nak', '633', false, '#e0a23a'], ['adit.catatan', 'video viral wajib ada kucing', '401', false, '#4a7ae0']];
    list.forEach(([nm, tx, lk, vf, col], i) => { let metaY = 0; const y = py + 104 + i * 128 + (i > 0 && o.cmSet === 'a' ? 34 : 0), u = ss(0.2 + i * 0.05, 0.7 + i * 0.05, cm); g.globalAlpha = u; g.fillStyle = col; g.beginPath(); g.arc(50, y + 22, 24, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.font = F(700, 24); g.textAlign = 'center'; g.fillText(nm[0].toUpperCase(), 50, y + 31); g.textAlign = 'left'; g.fillStyle = i === 0 ? '#fff' : DIM; g.font = F(600, 22); g.fillText('@' + nm.toLowerCase().replace(/ /g, ''), 92, y + 16); if (vf) { g.fillStyle = BLUE; g.beginPath(); g.arc(92 + g.measureText('@' + nm.toLowerCase().replace(/ /g, '')).width + 20, y + 9, 10, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.font = F(800, 15); g.textAlign = 'center'; g.fillText('✓', 92 + g.measureText('@' + nm.toLowerCase().replace(/ /g, '')).width + 20, y + 15); g.textAlign = 'left'; }
      g.fillStyle = TX; g.font = F(i === 0 ? 700 : 400, i === 0 ? 30 : 25); { const mw = 410, words = tx.split(' '); let ln = '', yy = y + 56; for (const wd of words) { const tt = ln ? ln + ' ' + wd : wd; if (g.measureText(tt).width > mw && ln) { g.fillText(ln, 92, yy); ln = wd; yy += 34; } else ln = tt; } g.fillText(ln, 92, yy); metaY = yy + 34; } g.fillStyle = DIM; g.font = F(400, 20); g.fillText('▲ ' + lk + '   ▼   Balas', 92, y + 90); g.globalAlpha = 1; });
  }
  if (page === 'lock') {   // layar kunci + tumpukan notifikasi
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#1b2a4a'); gr.addColorStop(1, '#3a2a4a'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = F(500, 120); g.fillText('07:42', w / 2, 200); g.font = F(400, 30); g.fillText('Kamis, 10 Desember', w / 2, 248);
    const n = Math.floor(o.notif ?? 0), txt = [['YouTube', 'Ucup Official: 1 subscriber baru!'], ['YouTube', 'Komentar baru: "kolabnya jadi kan?"'], ['YouTube', 'Videomu ditonton 10 jt kali'], ['YouTube', 'Tuan Buas mulai mengikuti channelmu'], ['YouTube', '+312 subscriber hari ini'], ['YouTube', 'Ucup Official: 12 komentar baru']];
    for (let i = 0; i < Math.min(n + 1, 6); i++) { const u = i === n ? ss(0, 0.25, (o.notif ?? 0) % 1) : 1, y = 330 + i * 112 + (i === n ? (1 - u) * -30 : 0); if (u <= 0) continue; g.globalAlpha = u; g.fillStyle = 'rgba(255,255,255,.14)'; rr(g, 30, y, 480, 98, 22); g.fill(); g.fillStyle = RED; rr(g, 46, y + 20, 44, 32, 9); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(62, y + 28); g.lineTo(62, y + 44); g.lineTo(76, y + 36); g.fill(); g.textAlign = 'left'; g.font = F(600, 24); g.fillText(txt[i % 6][0], 104, y + 40); g.fillStyle = 'rgba(255,255,255,.75)'; g.font = F(400, 24); g.fillText(txt[i % 6][1], 46, y + 80); g.globalAlpha = 1; }
    g.restore(); return; }
  if (page === 'player') {   // video penuh (klip mimpi) ala Shorts
    const cv = o.clip && o.clip(o.clipT ?? 0); if (cv) g.drawImage(cv, 0, 0, w, h); else { g.fillStyle = '#222'; g.fillRect(0, 0, w, h); }
    const gr = g.createLinearGradient(0, h * 0.7, 0, h); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.7)'); g.fillStyle = gr; g.fillRect(0, h * 0.7, w, h * 0.3);
    g.textAlign = 'left'; g.fillStyle = '#fff'; avatar(g, 50, h - 140, 24); g.font = F(600, 26); g.fillText('@ucup.official', 86, h - 134); g.font = F(500, 28); g.fillText('Ucup Diperebutin Tuan Buas sama Koh Wilim', 24, h - 86);
    g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(0, h - 10, w, 6); g.fillStyle = RED; g.fillRect(0, h - 10, w * clamp01((o.clipT ?? 0) / 8), 6);
    g.save(); panel(); g.restore();
    g.textAlign = 'center'; for (const [i, lb] of [['♥', '10 jt'], ['✉', '12 rb'], ['➤', 'Bagikan']].entries()) { g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.arc(w - 44, h * 0.52 + i * 96, 28, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.font = F(400, 30); g.fillText(lb[0], w - 44, h * 0.52 + i * 96 + 11); g.font = F(400, 18); g.fillText(lb[1], w - 44, h * 0.52 + i * 96 + 50); }
    g.restore(); return; }
  // ---- header + channel
  const sc = o.scroll || 0; g.save(); g.translate(0, -sc);
  const bn = g.createLinearGradient(0, 0, w, 150); bn.addColorStop(0, '#2f6fe0'); bn.addColorStop(1, '#e0603a'); g.fillStyle = bn; g.fillRect(0, 70, w, 150); g.fillStyle = 'rgba(255,255,255,.9)'; g.font = F(800, 62); g.textAlign = 'center'; g.fillText('UCUP OFFICIAL', w / 2, 168); g.font = F(500, 22); g.fillText('gagal terus, tetep kompak', w / 2, 200);
  g.fillStyle = BG; avatar(g, 90, 262, 46); g.strokeStyle = BG; g.lineWidth = 6; g.beginPath(); g.arc(90, 262, 49, 0, TAU); g.stroke();
  g.textAlign = 'left'; g.fillStyle = TX; g.font = F(700, 34); g.fillText('Ucup Official', 160, 266); g.fillStyle = DIM; g.font = F(400, 21); g.fillText('@ucup.official', 160, 292);
  const sub = fmt(subs).replace(' rb', ' rb'); g.fillStyle = '#fff'; g.font = F(700, 26); g.fillText(subs >= 100000 ? '100 rb subscriber' : sub + ' subscriber', 24, 346); g.fillStyle = DIM; g.font = F(400, 22); g.fillText('  •  87 video', 24 + g.measureText(subs >= 100000 ? '100 rb subscriber' : sub + ' subscriber').width, 346);
  g.fillStyle = '#f1f1f1'; rr(g, 24, 372, 492, 54, 27); g.fill(); g.fillStyle = '#0f0f0f'; g.font = F(700, 24); g.textAlign = 'center'; g.fillText('Subscribe', w / 2, 408);
  g.textAlign = 'left'; const tabs = ['Beranda', 'Video', 'Shorts', 'Playlist']; tabs.forEach((tb, i) => { g.fillStyle = i === 1 ? TX : DIM; g.font = F(600, 24); g.fillText(tb, 24 + i * 124, 470); }); g.fillStyle = TX; g.fillRect(148, 480, 70, 4); g.fillStyle = '#272727'; g.fillRect(0, 484, w, 2);
  const dream = o.dream || null; YT_VIDEOS.forEach((v, i) => { const y = 506 + i * 372; thumb(g, v.th, 16, y, 508, 286, dream); g.fillStyle = 'rgba(0,0,0,.8)'; rr(g, 440, y + 246, 70, 30, 7); g.fill(); g.fillStyle = '#fff'; g.font = F(600, 21); g.textAlign = 'center'; g.fillText(v.dur, 475, y + 268);
    g.textAlign = 'left'; g.fillStyle = TX; g.font = F(600, 27); g.fillText(v.title.length > 36 ? v.title.slice(0, 34) + '…' : v.title, 20, y + 322); g.fillStyle = DIM; g.font = F(400, 21); g.fillText(v.meta, 20, y + 352); });
  g.restore();
  // ---- bilah atas tetap + navigasi bawah
  g.fillStyle = BG; g.fillRect(0, 0, w, 70); g.fillStyle = TX; g.font = F(600, 30); g.textAlign = 'left'; g.fillText('←', 20, 46); g.textAlign = 'right'; g.fillText('⋮', w - 20, 46); g.fillStyle = '#272727'; g.fillRect(0, 70, w, 1);
  g.fillStyle = BG; g.fillRect(0, h - 70, w, 70); g.fillStyle = '#272727'; g.fillRect(0, h - 70, w, 1); g.fillStyle = DIM; g.font = F(500, 18); g.textAlign = 'center'; ['Beranda', 'Shorts', '+', 'Langganan', 'Kamu'].forEach((s, i) => { g.fillStyle = i === 4 ? TX : DIM; g.fillText(s, 54 + i * 108, h - 22); });
  panel();
  g.restore();
}

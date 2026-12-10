// =====================================================================================================================
// Layar-layar "Misi Jadi Terkenal": UI editor animasi 3D tiruan (laptop), UI TakTok tiruan (HP), pemutar urutan gambar (pengganti VideoTexture) dan adegan teras cadangan.
// Semua gambar = fungsi murni dari waktu t (deterministik, frame-akurat); tidak memakai <video>, Date, atau Math.random.
// =====================================================================================================================
import { TAU, clamp01, ss, lerp, rng, shade, mixHex } from './gjtk_core.js';

const FONT = '600 {s}px Oswald, "Arial Narrow", sans-serif';
const font = (s, w = 600) => `${w} ${s}px Oswald, "Arial Narrow", sans-serif`;
const rr = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };

// ---------------------------------------------------------------------------------- UI editor animasi 3D ("BLOKA 3D")
const UI = { bg: '#1f222b', panel: '#2a2e39', panel2: '#323746', line: '#3d4354', text: '#dfe3ee', dim: '#8d95aa', acc: '#f2a05a', acc2: '#6fb7c4', red: '#e5604d', ok: '#7bc47f' };
function box3(g, c, s, yaw, pitch, col, cam, lineCol = 'rgba(20,18,30,.55)') {   // gambar balok ortografis dengan 3 sisi terlihat; c=pusat [x,y,z], s=[w,h,d]
  const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
  const P = (x, y, z) => { const X = x * cy + z * sy, Z = -x * sy + z * cy, Y = y * cp - Z * sp, D = y * sp + Z * cp; return [cam.x + X * cam.k, cam.y - Y * cam.k, D]; };
  const [w, h, d] = s.map((v) => v / 2), [x, y, z] = c; const v = [[-w, -h, -d], [w, -h, -d], [w, h, -d], [-w, h, -d], [-w, -h, d], [w, -h, d], [w, h, d], [-w, h, d]].map(([a, b, e]) => P(x + a, y + b, z + e));
  const faces = [[[4, 5, 6, 7], 1.0, [0, 0, 1]], [[1, 0, 3, 2], 0.78, [0, 0, -1]], [[0, 4, 7, 3], 0.86, [-1, 0, 0]], [[5, 1, 2, 6], 0.7, [1, 0, 0]], [[3, 7, 6, 2], 1.12, [0, 1, 0]], [[0, 1, 5, 4], 0.5, [0, -1, 0]]];
  const fr = faces.map(([ix, k, n]) => { const nx = n[0] * cy + n[2] * sy, nz = -n[0] * sy + n[2] * cy, ny = n[1] * cp - nz * sp, nd = n[1] * sp + nz * cp; return { ix, k, vis: nd > 0.0, depth: ix.reduce((a, i) => a + v[i][2], 0) / 4 }; }).filter((f) => f.vis).sort((a, b) => a.depth - b.depth);
  for (const f of fr) { g.fillStyle = shade(col, f.k); g.beginPath(); f.ix.forEach((i, j) => (j ? g.lineTo(v[i][0], v[i][1]) : g.moveTo(v[i][0], v[i][1]))); g.closePath(); g.fill(); g.strokeStyle = lineCol; g.lineWidth = 1.2; g.stroke(); }
  return v;
}
function voxelChar(g, cam, yaw, pitch, t, pose) {   // Satria voxel: T-pose, lengan kiri macet/berkedut (animasi belum berhasil)
  const skin = '#ecbf96', shirt = '#e5a56c', pants = '#4e6fa3', shoe = '#f3efe6', hair = '#3a2e3a'; const parts = [];
  parts.push([[0, 0.12, 0], [0.34, 0.5, 0.2], shirt], [[0, 0.52, 0], [0.34, 0.34, 0.34], skin], [[0, 0.62, -0.01], [0.38, 0.14, 0.38], hair], [[-0.09, -0.3, 0], [0.15, 0.42, 0.17], pants], [[0.09, -0.3, 0], [0.15, 0.42, 0.17], pants], [[-0.09, -0.54, 0.03], [0.16, 0.08, 0.24], shoe], [[0.09, -0.54, 0.03], [0.16, 0.08, 0.24], shoe]);
  const gl = pose.glitch; const armL = [[-0.34 - 0.2 * Math.cos(gl), 0.26 + 0.22 * Math.sin(gl), 0], [0.44, 0.13, 0.15]], armR = [[0.34 + 0.24, 0.3, 0], [0.44, 0.13, 0.15]];
  parts.push([armL[0], armL[1], skin], [armR[0], armR[1], skin]);
  const ss2 = parts.map((p) => ({ p, d: 0 })); const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
  for (const o of ss2) { const [x, y, z] = o.p[0]; const Z = -x * sy + z * cy; o.d = y * sp + Z * cp; } ss2.sort((a, b) => a.d - b.d);
  for (const o of ss2) box3(g, o.p[0], o.p[1], yaw, pitch, o.p[2], cam);
  // wajah (muka depan kepala): dua mata + mulut datar
  const vv = box3(g, [0, 0.52, 0], [0.34, 0.34, 0.34], yaw, pitch, 'rgba(0,0,0,0)', cam, 'rgba(0,0,0,0)');
  return vv;
}
export function drawEditorUI(g, W, H, t, o = {}) {
  const sx = W / 1280, sy = H / 800; g.save(); g.scale(sx, sy); const Wd = 1280, Hd = 800; g.fillStyle = UI.bg; g.fillRect(0, 0, Wd, Hd);
  const f24 = Math.floor(t * 24), frame = (f24 % 120) + 1, glitch = (Math.floor(t * 2.4) % 5 === 3 ? 1 : 0) * (3.0 + 2.2 * Math.sin(t * 9)) + 0.0;
  // ---- bilah judul + menu
  g.fillStyle = '#171a21'; g.fillRect(0, 0, Wd, 30); g.fillStyle = UI.acc; rr(g, 10, 7, 16, 16, 4); g.fill(); g.fillStyle = '#fff'; g.fillRect(14, 11, 8, 8);
  g.font = font(15, 600); g.textBaseline = 'middle'; g.fillStyle = UI.text; let mx = 38; for (const m of ['Berkas', 'Sunting', 'Objek', 'Rig', 'Animasi', 'Render', 'Bantuan']) { g.fillText(m, mx, 16); mx += g.measureText(m).width + 22; }
  g.fillStyle = UI.dim; g.font = font(14, 500); g.textAlign = 'center'; g.fillText('BLOKA 3D  -  satria_rig_FINAL_v7_beneran.bloka', Wd / 2 + 140, 16); g.textAlign = 'left';
  for (let i = 0; i < 3; i++) { g.fillStyle = ['#e5604d', '#e8b84a', '#7bc47f'][i]; g.beginPath(); g.arc(Wd - 70 + i * 22, 15, 6, 0, TAU); g.fill(); }
  // ---- bilah alat atas
  g.fillStyle = UI.panel; g.fillRect(0, 30, Wd, 36); g.strokeStyle = UI.line; g.lineWidth = 1; g.beginPath(); g.moveTo(0, 66.5); g.lineTo(Wd, 66.5); g.stroke();
  const btn = (x, label, on) => { g.fillStyle = on ? UI.acc : UI.panel2; rr(g, x, 37, g.measureText(label).width + 22, 22, 5); g.fill(); g.fillStyle = on ? '#2a1a0a' : UI.text; g.fillText(label, x + 11, 49); return g.measureText(label).width + 30; };
  g.font = font(13, 600); let bx = 12; for (const [l, on] of [['Pose', true], ['Model', false], ['Material', false], ['Render', false]]) bx += btn(bx, l, on);
  g.fillStyle = UI.dim; g.font = font(13, 500); g.fillText('Kerangka:', 330, 49); g.fillStyle = UI.text; g.fillText('Satria_voxel  (12 tulang)', 392, 49);
  // ---- panel alat kiri
  g.fillStyle = UI.panel; g.fillRect(0, 67, 46, 470); g.strokeStyle = UI.line; g.beginPath(); g.moveTo(46.5, 67); g.lineTo(46.5, 537); g.stroke();
  const icons = ['move', 'rot', 'scale', 'bone', 'paint', 'cam', 'ik', 'mirror']; icons.forEach((ic, i) => { const x = 5, y = 76 + i * 50; g.fillStyle = i === 3 ? UI.acc : UI.panel2; rr(g, x, y, 36, 40, 7); g.fill(); g.strokeStyle = i === 3 ? '#2a1a0a' : UI.text; g.fillStyle = g.strokeStyle; g.lineWidth = 2.2; g.lineCap = 'round'; const cx = x + 18, cy = y + 20;
    if (ic === 'move') { g.beginPath(); g.moveTo(cx - 10, cy); g.lineTo(cx + 10, cy); g.moveTo(cx, cy - 10); g.lineTo(cx, cy + 10); g.stroke(); } else if (ic === 'rot') { g.beginPath(); g.arc(cx, cy, 9, 0.3, 4.9); g.stroke(); g.beginPath(); g.moveTo(cx + 9, cy - 6); g.lineTo(cx + 10, cy + 2); g.lineTo(cx + 3, cy - 2); g.fill(); } else if (ic === 'scale') { g.strokeRect(cx - 9, cy - 9, 12, 12); g.strokeRect(cx - 3, cy - 3, 12, 12); } else if (ic === 'bone') { g.beginPath(); g.moveTo(cx - 8, cy + 8); g.lineTo(cx + 8, cy - 8); g.stroke(); g.beginPath(); g.arc(cx - 8, cy + 8, 4, 0, TAU); g.arc(cx + 8, cy - 8, 4, 0, TAU); g.fill(); } else if (ic === 'paint') { g.beginPath(); g.arc(cx, cy, 9, 0, TAU); g.stroke(); g.beginPath(); g.arc(cx + 3, cy - 2, 2, 0, TAU); g.arc(cx - 3, cy - 3, 2, 0, TAU); g.arc(cx - 4, cy + 3, 2, 0, TAU); g.fill(); } else if (ic === 'cam') { g.strokeRect(cx - 10, cy - 6, 14, 12); g.beginPath(); g.moveTo(cx + 4, cy - 2); g.lineTo(cx + 11, cy - 6); g.lineTo(cx + 11, cy + 6); g.lineTo(cx + 4, cy + 2); g.closePath(); g.stroke(); } else if (ic === 'ik') { g.beginPath(); g.moveTo(cx - 9, cy + 8); g.lineTo(cx, cy - 2); g.lineTo(cx + 9, cy + 8); g.stroke(); g.beginPath(); g.arc(cx, cy - 6, 3.4, 0, TAU); g.fill(); } else { g.beginPath(); g.moveTo(cx, cy - 10); g.lineTo(cx, cy + 10); g.stroke(); g.strokeRect(cx - 11, cy - 6, 8, 12); g.strokeRect(cx + 3, cy - 6, 8, 12); } });
  // ---- viewport 3D
  const vx = 47, vy = 67, vw = 700, vh = 470; g.save(); g.beginPath(); g.rect(vx, vy, vw, vh); g.clip(); const bgG = g.createLinearGradient(0, vy, 0, vy + vh); bgG.addColorStop(0, '#3a4258'); bgG.addColorStop(1, '#262a38'); g.fillStyle = bgG; g.fillRect(vx, vy, vw, vh);
  const cam = { x: vx + vw / 2, y: vy + vh * 0.58, k: 230 }, yaw = 0.62 + 0.18 * Math.sin(t * 0.45), pitch = 0.32;
  // lantai kisi
  g.lineWidth = 1; for (let i = -10; i <= 10; i++) for (const [ax, az] of [[1, 0], [0, 1]]) { const a = i * 0.3, p0 = [ax ? a : -3, 0, ax ? -3 : a], p1 = [ax ? a : 3, 0, ax ? 3 : a]; const pr = (p) => { const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch), X = p[0] * cy + p[2] * sy, Z = -p[0] * sy + p[2] * cy, Y = (p[1] - 0.58) * cp - Z * sp; return [cam.x + X * cam.k, cam.y - Y * cam.k]; };
    const A = pr(p0), B = pr(p1); g.strokeStyle = i === 0 ? (ax ? 'rgba(229,96,77,.7)' : 'rgba(111,183,196,.7)') : 'rgba(255,255,255,.07)'; g.beginPath(); g.moveTo(A[0], A[1]); g.lineTo(B[0], B[1]); g.stroke(); }
  g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.ellipse(cam.x, cam.y + 20, 110, 28, 0, 0, TAU); g.fill();
  const cm = { x: cam.x, y: cam.y - 20, k: cam.k }; voxelChar(g, cm, yaw, pitch, t, { glitch });
  // gizmo bidang rotasi di lengan kiri (kacau)
  g.strokeStyle = 'rgba(242,160,90,.9)'; g.lineWidth = 2; g.beginPath(); g.ellipse(cm.x - 108, cm.y - 66, 34, 12, 0.3, 0, TAU); g.stroke(); g.fillStyle = UI.red; g.beginPath(); g.arc(cm.x - 108 + 34 * Math.cos(t * 3), cm.y - 66 + 12 * Math.sin(t * 3), 5, 0, TAU); g.fill();
  // tulang (overlay)
  g.strokeStyle = 'rgba(255,255,255,.7)'; g.fillStyle = '#fff'; g.lineWidth = 2; for (const [a, b] of [[[0, -2, 0], [0, 28, 0]], [[0, 28, 0], [-85, 26, 0]], [[0, 28, 0], [85, 26, 0]], [[0, 28, 0], [0, 78, 0]]]) { g.beginPath(); g.moveTo(cm.x + a[0], cm.y - 44 - a[1] * 0 + a[1]); g.lineTo(cm.x + b[0], cm.y - 44 + b[1]); g.stroke(); }
  for (const [x, y] of [[0, -8], [0, -44], [-85, -18], [85, -18]]) { g.beginPath(); g.arc(cm.x + x, cm.y + y, 4.5, 0, TAU); g.fill(); }
  g.fillStyle = 'rgba(15,17,24,.65)'; rr(g, vx + 10, vy + 10, 124, 24, 6); g.fill(); g.fillStyle = UI.text; g.font = font(13, 600); g.fillText('Perspektif  |  Solid', vx + 20, vy + 22);
  g.fillStyle = 'rgba(15,17,24,.65)'; rr(g, vx + vw - 188, vy + vh - 38, 178, 28, 7); g.fill(); g.fillStyle = UI.red; g.beginPath(); g.moveTo(vx + vw - 176, vy + vh - 14); g.lineTo(vx + vw - 168, vy + vh - 30); g.lineTo(vx + vw - 160, vy + vh - 14); g.closePath(); g.fill(); g.fillStyle = '#fff'; g.fillRect(vx + vw - 169, vy + vh - 26, 2, 6); g.font = font(12, 600); g.fillStyle = UI.text; g.fillText('IK lengan gagal', vx + vw - 152, vy + vh - 24);
  g.restore();
  // ---- panel kanan: properti + tulang
  const px = 748, pw = Wd - px; g.fillStyle = UI.panel; g.fillRect(px, 67, pw, 470); g.strokeStyle = UI.line; g.beginPath(); g.moveTo(px + 0.5, 67); g.lineTo(px + 0.5, 537); g.stroke();
  g.fillStyle = UI.panel2; g.fillRect(px, 67, pw, 26); g.fillStyle = UI.text; g.font = font(14, 700); g.fillText('Hierarki Tulang', px + 12, 81);
  const bones = [['Pinggul', 0], ['Tulang Belakang', 1], ['Kepala', 2], ['Lengan Kiri', 2], ['Lengan Kanan', 2], ['Kaki Kiri', 1], ['Kaki Kanan', 1]]; bones.forEach(([n, lv], i) => { const y = 100 + i * 24, sel = i === 3; if (sel) { g.fillStyle = 'rgba(242,160,90,.2)'; g.fillRect(px + 4, y - 2, pw - 8, 22); } g.fillStyle = sel ? UI.acc : UI.text; g.font = font(14, sel ? 700 : 500); g.fillText((lv ? '   '.repeat(lv) + '- ' : '') + n, px + 12, y + 9); g.fillStyle = UI.dim; g.beginPath(); g.arc(px + pw - 22, y + 9, 5, 0, TAU); g.fill(); });
  g.fillStyle = UI.panel2; g.fillRect(px, 280, pw, 26); g.fillStyle = UI.text; g.font = font(14, 700); g.fillText('Transformasi', px + 12, 293);
  const fld = (lab, v, y, col) => { g.fillStyle = UI.dim; g.font = font(13, 500); g.fillText(lab, px + 14, y + 11); for (let i = 0; i < 3; i++) { const x = px + 92 + i * 142; g.fillStyle = '#1b1e26'; rr(g, x, y, 130, 22, 5); g.fill(); g.fillStyle = ['#e5604d', '#7bc47f', '#6fa3e5'][i]; g.fillRect(x, y + 3, 3, 16); g.fillStyle = UI.text; g.fillText(v[i].toFixed(2), x + 16, y + 11); } };
  fld('Posisi', [0.0, 0.0, 0.0], 316); fld('Rotasi', [(-82.5 + glitch * 38).toFixed ? -82.5 + glitch * 38 : 0, 0.0, 12.0 + glitch * 20], 346); fld('Skala', [1, 1, 1], 376);
  g.fillStyle = UI.dim; g.font = font(13, 500); g.fillText('Bobot kulit', px + 14, 420); for (let i = 0; i < 10; i++) { g.fillStyle = i < 6 ? UI.acc2 : '#2c3140'; rr(g, px + 92 + i * 34, 410, 28, 14, 4); g.fill(); }
  g.fillStyle = UI.dim; g.fillText('Kunci pose', px + 14, 450); g.fillStyle = UI.panel2; rr(g, px + 92, 438, 120, 26, 7); g.fill(); g.fillStyle = UI.text; g.font = font(13, 600); g.fillText('+ Tambah kunci', px + 106, 451); g.fillStyle = '#3a3f4d'; rr(g, px + 226, 438, 120, 26, 7); g.fill(); g.fillStyle = UI.dim; g.fillText('Susun otomatis', px + 240, 451);
  g.fillStyle = UI.panel2; rr(g, px + 14, 484, pw - 28, 34, 9); g.fill(); g.fillStyle = '#4a4f5f'; g.font = font(15, 700); g.textAlign = 'center'; g.fillText('RENDER ANIMASI  (belum ada gerakan)', px + pw / 2, 501); g.textAlign = 'left';
  // ---- linimasa
  const ty = 538, th = Hd - ty; g.fillStyle = '#1a1d25'; g.fillRect(0, ty, Wd, th); g.fillStyle = UI.panel; g.fillRect(0, ty, Wd, 28); g.fillStyle = UI.text; g.font = font(13, 700); g.fillText('Linimasa', 12, ty + 15); g.fillStyle = UI.dim; g.font = font(13, 500); g.fillText('24 fps', 96, ty + 15);
  for (let i = 0; i < 4; i++) { g.fillStyle = i === 1 ? UI.acc : UI.panel2; const x = 560 + i * 36; rr(g, x, ty + 4, 28, 20, 5); g.fill(); g.fillStyle = i === 1 ? '#2a1a0a' : UI.text; if (i === 1) { g.beginPath(); g.moveTo(x + 10, ty + 8); g.lineTo(x + 20, ty + 14); g.lineTo(x + 10, ty + 20); g.fill(); } else g.fillRect(x + 9, ty + 9, 10, 10); }
  const lx = 150, lw = Wd - lx - 14, fmax = 120, tr = ['Pinggul', 'Tulang Belakang', 'Lengan Kiri', 'Lengan Kanan', 'Kaki Kiri', 'Kaki Kanan'];
  g.fillStyle = '#20232c'; g.fillRect(lx, ty + 28, lw, 22); g.font = font(11, 500); g.fillStyle = UI.dim; for (let f = 0; f <= fmax; f += 10) { const x = lx + f / fmax * lw; g.fillRect(x, ty + 38, 1, 12); g.fillText(String(f), x + 3, ty + 38); } for (let f = 0; f <= fmax; f += 2) { g.fillStyle = '#3a3f4d'; g.fillRect(lx + f / fmax * lw, ty + 45, 1, 5); }
  tr.forEach((n, i) => { const y = ty + 52 + i * 34; g.fillStyle = i % 2 ? '#1d2028' : '#21242d'; g.fillRect(0, y, Wd, 34); g.fillStyle = UI.text; g.font = font(13, 500); g.fillText(n, 14, y + 18); g.fillStyle = UI.dim; g.beginPath(); g.arc(128, y + 17, 5, 0, TAU); g.fill();
    const keys = i < 2 ? [1] : [1]; for (const f of keys) { const x = lx + f / fmax * lw; g.fillStyle = UI.acc; g.beginPath(); g.moveTo(x, y + 8); g.lineTo(x + 8, y + 17); g.lineTo(x, y + 26); g.lineTo(x - 8, y + 17); g.closePath(); g.fill(); } if (i === 2) { g.strokeStyle = UI.red; g.lineWidth = 2; g.setLineDash([4, 4]); g.beginPath(); g.moveTo(lx + 40, y + 17); g.lineTo(lx + 330, y + 17); g.stroke(); g.setLineDash([]); g.fillStyle = UI.red; g.font = font(12, 600); g.fillText('terputus', lx + 340, y + 18); } });
  const phx = lx + frame / fmax * lw; g.fillStyle = UI.red; g.fillRect(phx - 1, ty + 28, 2, th - 28); g.beginPath(); g.moveTo(phx - 8, ty + 28); g.lineTo(phx + 8, ty + 28); g.lineTo(phx, ty + 42); g.closePath(); g.fill(); g.fillStyle = UI.text; g.font = font(12, 700); g.fillText('f' + frame, phx + 10, ty + 36);
  g.restore();
}
// ---------------------------------------------------------------------------------- adegan teras cadangan (bila tak ada render teras nyata)
export function drawTerasFallback(g, W, H, t) {
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#bcd6ee'); gr.addColorStop(0.55, '#f6dcb4'); gr.addColorStop(1, '#e9c79a'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  g.fillStyle = '#e8d2ae'; g.fillRect(0, H * 0.6, W, H * 0.4); g.fillStyle = '#e8b890'; g.fillRect(W * 0.1, H * 0.15, W * 0.8, H * 0.45); g.fillStyle = '#c96a4a'; g.beginPath(); g.moveTo(W * 0.06, H * 0.16); g.lineTo(W * 0.5, H * 0.02); g.lineTo(W * 0.94, H * 0.16); g.fill();
  const cols = ['#e5a56c', '#d9503f', '#6fa7ae', '#e8d49a', '#c97a8f', '#8d9bd0']; cols.forEach((c, i) => { const x = W * (0.2 + i * 0.12), y = H * 0.66 + (i % 2) * 14, s = 38 + (i === 0 ? 8 : 0); g.fillStyle = c; g.fillRect(x - s / 2, y, s, s * 1.1); g.fillStyle = '#ecbf96'; g.fillRect(x - s * 0.45, y - s * 0.8, s * 0.9, s * 0.8); });
}
// ---------------------------------------------------------------------------------- pemutar urutan gambar
export const CLIP_DEFAULT = { kotak: { dir: 'terkenal/clips/kotak/', n: 98, fps: 24, audio: 'terkenal/clips/kotak.wav' }, joget: { dir: 'terkenal/clips/joget/', n: 96, fps: 24, audio: 'terkenal/clips/joget.wav' }, kucing: { dir: 'terkenal/clips/kucing/', n: 96, fps: 24, audio: 'terkenal/clips/kucing.wav' }, ucup: { dir: 'terkenal/clips/ucup/', n: 96, fps: 24, audio: null }, dream: { dir: 'terkenal/clips/dream/', n: 192, fps: 24, audio: null } };
const _clips = {};
export function setClipSource(name, spec) { _clips[name] = { ...(CLIP_DEFAULT[name] || {}), ...spec, imgs: null, p: null }; return _clips[name]; }   // slot swappable (ganti klip tanpa ubah kode)
export async function loadClip(name) {
  const C = (_clips[name] ??= { ...CLIP_DEFAULT[name], imgs: null, p: null }); if (C.p) return C.p;
  C.p = (async () => { try { const m = await fetch(C.dir + 'clip.json').then((r) => (r.ok ? r.json() : null)); if (m) { C.n = m.frames ?? C.n; C.fps = m.fps ?? C.fps; C.audio = m.audio ?? C.audio; C.meta = m; } } catch (e) { /* manifest opsional */ }
    const load = (i) => new Promise((res) => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = `${C.dir}f_${String(i + 1).padStart(4, '0')}.jpg`; }); C.imgs = await Promise.all(Array.from({ length: C.n }, (_, i) => load(i))); C.missing = C.imgs.filter((x) => !x).length; return C; })(); return C.p;
}
export const clipDuration = (name) => { const C = _clips[name] ?? CLIP_DEFAULT[name]; return C.n / C.fps; };
export function clipFrame(name, t, loop = true) { const C = _clips[name]; if (!C || !C.imgs) return null; let i = Math.floor(t * C.fps + 1e-6); i = loop ? ((i % C.n) + C.n) % C.n : Math.max(0, Math.min(C.n - 1, i)); return C.imgs[i] || C.imgs.find((x) => x) || null; }
export function clipIndex(name, t, loop = true) { const C = _clips[name] ?? CLIP_DEFAULT[name]; let i = Math.floor(t * C.fps + 1e-6); return loop ? ((i % C.n) + C.n) % C.n : Math.max(0, Math.min(C.n - 1, i)); }
function drawCover(g, im, x, y, w, h) { if (!im) { g.fillStyle = '#111'; g.fillRect(x, y, w, h); return; } const k = Math.max(w / im.width, h / im.height), dw = im.width * k, dh = im.height * k; g.drawImage(im, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh); }

// ---------------------------------------------------------------------------------- UI "TakTok" tiruan
function logoNote(g, cx, cy, s, a = 1) {   // glyph nada khas (balok) dengan offset cyan + magenta
  const draw = (ox, col) => { g.fillStyle = col; g.globalAlpha = a; g.save(); g.translate(cx + ox, cy); g.fillRect(-s * 0.12, -s * 0.75, s * 0.24, s * 1.15); g.beginPath(); g.arc(-s * 0.3, s * 0.4, s * 0.3, 0, TAU); g.fill(); g.beginPath(); g.moveTo(s * 0.12, -s * 0.75); g.quadraticCurveTo(s * 0.12, -s * 0.2, s * 0.55, -s * 0.18); g.lineTo(s * 0.55, -s * 0.4); g.quadraticCurveTo(s * 0.3, -s * 0.4, s * 0.12, -s * 0.75); g.fill(); g.restore(); g.globalAlpha = 1; };
  draw(-s * 0.05, '#27d8e8'); draw(s * 0.05, '#ff3b6b'); draw(0, '#ffffff');
}
const iconHeart = (g, x, y, s, col = '#fff') => { g.fillStyle = col; g.beginPath(); g.moveTo(x, y + s * 0.38); g.bezierCurveTo(x - s * 0.55, y - s * 0.05, x - s * 0.25, y - s * 0.55, x, y - s * 0.22); g.bezierCurveTo(x + s * 0.25, y - s * 0.55, x + s * 0.55, y - s * 0.05, x, y + s * 0.38); g.fill(); };
const iconBubble = (g, x, y, s) => { g.fillStyle = '#fff'; rr(g, x - s * 0.42, y - s * 0.36, s * 0.84, s * 0.62, s * 0.2); g.fill(); g.beginPath(); g.moveTo(x - s * 0.1, y + s * 0.2); g.lineTo(x - s * 0.2, y + s * 0.44); g.lineTo(x + s * 0.12, y + s * 0.2); g.fill(); g.fillStyle = 'rgba(0,0,0,.35)'; for (let i = -1; i <= 1; i++) { g.beginPath(); g.arc(x + i * s * 0.2, y - s * 0.05, s * 0.05, 0, TAU); g.fill(); } };
const iconMark = (g, x, y, s) => { g.fillStyle = '#fff'; g.beginPath(); g.moveTo(x - s * 0.28, y - s * 0.4); g.lineTo(x + s * 0.28, y - s * 0.4); g.lineTo(x + s * 0.28, y + s * 0.42); g.lineTo(x, y + s * 0.2); g.lineTo(x - s * 0.28, y + s * 0.42); g.closePath(); g.fill(); };
const iconShare = (g, x, y, s) => { g.fillStyle = '#fff'; g.beginPath(); g.moveTo(x + s * 0.45, y - s * 0.05); g.lineTo(x + s * 0.02, y - s * 0.42); g.lineTo(x + s * 0.02, y - s * 0.2); g.quadraticCurveTo(x - s * 0.45, y - s * 0.12, x - s * 0.45, y + s * 0.4); g.quadraticCurveTo(x - s * 0.25, y + s * 0.05, x + s * 0.02, y + s * 0.08); g.lineTo(x + s * 0.02, y + s * 0.3); g.closePath(); g.fill(); };

// ---------------------------------------------------------------------------------- identitas per video (pp, akun, caption, musik) - buatan sendiri, tanpa logo/akun nyata, tanpa angka
export const VIDEO_META = {
  ucup:   { acc: '@ucup.official', cap: 'Ucup jatuh ke ember', mus: 'suara asli - ucup.official', av: ['ember', '#3b86d8', '#f0b08c'], views: true },
  kotak:  { acc: '@kotak.kuning', cap: 'si kotak lari', mus: 'suara asli - kotak.kuning', av: ['kotak', '#f2c14e', '#3b3b55'] },
  joget:  { acc: '@bunga.joget', cap: 'goyang sore', mus: 'musik joget ceria', av: ['bunga', '#ff9ccf', '#ffd54a'] },
  kucing: { acc: '@kucingmotor', cap: 'ngebut dikit', mus: 'suara asli - kucingmotor', av: ['kucing', '#f0a050', '#2a2230'] },
  s1: { acc: '@bintang.malam', cap: 'langit hari ini', mus: 'lagu santai', av: ['bintang', '#ffd54a', '#5b4a9a'], bg: ['#5b4a9a', '#e58fb8'], shape: 'sun' },
  s2: { acc: '@dapur.hati', cap: 'resep cepat', mus: 'masak ria', av: ['hati', '#ff4d6d', '#ffe3e8'], bg: ['#f29a4a', '#f7d37a'], shape: 'pot' },
  s3: { acc: '@bulan.sepi', cap: 'jalan pagi', mus: 'piano pelan', av: ['bulan', '#f4e9a8', '#1c2a5a'], bg: ['#2f6f8f', '#9fd6a8'], shape: 'hill' },
  s4: { acc: '@ikan.biru', cap: 'kolam kecil', mus: 'suara air', av: ['ikan', '#3fc6c6', '#12506a'], bg: ['#0f8a9a', '#7fe0d0'], shape: 'wave' },
  s5: { acc: '@api.unggun', cap: 'malam api', mus: 'gitar santai', av: ['api', '#ff8a2a', '#3a1a1a'], bg: ['#3a1018', '#d9602a'], shape: 'sun' },
  s6: { acc: '@awan.kapas', cap: 'langit pagi', mus: 'lagu tenang', av: ['awan', '#ffffff', '#7fb3e8'], bg: ['#6fa8e8', '#f6e6d0'], shape: 'hill' },
};
function drawAvatar(g, x, y, r, kind, c1, c2) {
  g.save(); g.translate(x, y); g.beginPath(); g.arc(0, 0, r, 0, TAU); g.clip(); g.fillStyle = c2; g.fillRect(-r, -r, 2 * r, 2 * r); g.fillStyle = c1; g.strokeStyle = c1;
  if (kind === 'kotak') { rr(g, -r * 0.62, -r * 0.62, r * 1.24, r * 1.24, r * 0.2); g.fill(); g.fillStyle = c2; g.fillRect(-r * 0.3, -r * 0.18, r * 0.16, r * 0.3); g.fillRect(r * 0.14, -r * 0.18, r * 0.16, r * 0.3); }
  else if (kind === 'ember') { g.beginPath(); g.moveTo(-r * 0.5, -r * 0.45); g.lineTo(r * 0.5, -r * 0.45); g.lineTo(r * 0.38, r * 0.55); g.lineTo(-r * 0.38, r * 0.55); g.closePath(); g.fill(); g.strokeStyle = c2; g.lineWidth = r * 0.12; g.beginPath(); g.arc(0, -r * 0.45, r * 0.5, Math.PI, 0); g.stroke(); }
  else if (kind === 'bunga') { for (let i = 0; i < 5; i++) { const a = i * TAU / 5; g.beginPath(); g.arc(Math.cos(a) * r * 0.42, Math.sin(a) * r * 0.42, r * 0.3, 0, TAU); g.fill(); } g.fillStyle = c2; g.beginPath(); g.arc(0, 0, r * 0.26, 0, TAU); g.fill(); }
  else if (kind === 'kucing') { g.beginPath(); g.arc(0, r * 0.1, r * 0.62, 0, TAU); g.fill(); for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * r * 0.62, -r * 0.1); g.lineTo(s * r * 0.55, -r * 0.8); g.lineTo(s * r * 0.15, -r * 0.46); g.closePath(); g.fill(); } g.fillStyle = c2; for (const s of [-1, 1]) { g.beginPath(); g.arc(s * r * 0.25, 0, r * 0.08, 0, TAU); g.fill(); } g.beginPath(); g.arc(0, r * 0.22, r * 0.07, 0, TAU); g.fill(); g.lineWidth = 1.6; g.strokeStyle = c2; for (const s of [-1, 1]) for (const d of [-0.1, 0.1]) { g.beginPath(); g.moveTo(s * r * 0.2, r * 0.3 + d * r); g.lineTo(s * r * 0.62, r * 0.3 + d * r * 2.2); g.stroke(); } }
  else if (kind === 'bintang') { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rad = i % 2 ? r * 0.3 : r * 0.7; g.lineTo(Math.cos(a) * rad, Math.sin(a) * rad); } g.closePath(); g.fill(); }
  else if (kind === 'hati') { iconHeart(g, 0, 0, r * 1.5, c1); }
  else if (kind === 'bulan') { g.beginPath(); g.arc(0, 0, r * 0.62, 0, TAU); g.fill(); g.fillStyle = c2; g.beginPath(); g.arc(r * 0.28, -r * 0.1, r * 0.55, 0, TAU); g.fill(); }
  else if (kind === 'ikan') { g.beginPath(); g.ellipse(-r * 0.08, 0, r * 0.55, r * 0.34, 0, 0, TAU); g.fill(); g.beginPath(); g.moveTo(r * 0.4, 0); g.lineTo(r * 0.78, -r * 0.34); g.lineTo(r * 0.78, r * 0.34); g.closePath(); g.fill(); g.fillStyle = c2; g.beginPath(); g.arc(-r * 0.35, -r * 0.08, r * 0.07, 0, TAU); g.fill(); }
  else if (kind === 'api') { g.beginPath(); g.moveTo(0, -r * 0.78); g.bezierCurveTo(r * 0.7, -r * 0.1, r * 0.6, r * 0.7, 0, r * 0.7); g.bezierCurveTo(-r * 0.6, r * 0.7, -r * 0.7, -r * 0.1, 0, -r * 0.78); g.fill(); g.fillStyle = '#ffd54a'; g.beginPath(); g.arc(0, r * 0.3, r * 0.26, 0, TAU); g.fill(); }
  else if (kind === 'awan') { for (const [ox, oy, rad] of [[-0.3, 0.1, 0.32], [0.05, -0.1, 0.4], [0.35, 0.1, 0.3]]) { g.beginPath(); g.arc(ox * r, oy * r, rad * r, 0, TAU); g.fill(); } g.fillRect(-0.3 * r, 0.1 * r, 0.65 * r, 0.3 * r); }
  g.restore(); g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke();
}
function drawVideoMeta(g, W, H, name) {
  const M = VIDEO_META[name]; if (!M) return; const sc = W / 540; g.save(); g.scale(sc, sc); const rx = 484;
  drawAvatar(g, rx, 520, 31, M.av[0], M.av[1], M.av[2]); g.fillStyle = '#ff3b6b'; g.beginPath(); g.arc(rx, 556, 11, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.fillRect(rx - 5, 555, 10, 2.4); g.fillRect(rx - 1.2, 551, 2.4, 10);
  g.fillStyle = '#222'; g.beginPath(); g.arc(rx, 894, 26, 0, TAU); g.fill(); g.fillStyle = M.av[1]; g.beginPath(); g.arc(rx, 894, 11, 0, TAU); g.fill(); g.fillStyle = '#111'; g.beginPath(); g.arc(rx, 894, 3, 0, TAU); g.fill();
  if (M.views && globalThis.UCUP_VIEWS) { const v = globalThis.UCUP_VIEWS(globalThis.__feedT || 0), txt = Math.floor(v.n).toLocaleString('id-ID'), k = v.k || 0; g.save(); g.translate(22, 700); const pw = 330, ph = 56; g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = 10; g.fillStyle = `rgba(10,10,14,${0.62 + 0.2 * k})`; rr(g, 0, 0, pw, ph, 28); g.fill(); g.shadowBlur = 0; g.lineWidth = 3; g.strokeStyle = k > 0.01 ? `rgba(255,${Math.round(214 - 90 * k)},${Math.round(84 - 40 * k)},1)` : 'rgba(255,255,255,.55)'; g.stroke();
    g.fillStyle = '#fff'; g.beginPath(); g.moveTo(24, 17); g.lineTo(24, 39); g.lineTo(44, 28); g.closePath(); g.fill(); g.font = font(32 * (1 + 0.12 * k), 700); g.textBaseline = 'middle'; g.fillStyle = k > 0.01 ? '#ffd45a' : '#fff'; g.fillText(txt, 56, 30); const tw = g.measureText(txt).width; g.font = font(22, 500); g.fillStyle = 'rgba(255,255,255,.8)'; g.fillText('x ditonton', 56 + tw + 8, 31); g.restore(); }
  g.textAlign = 'left'; g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 6; g.fillStyle = '#fff'; g.font = font(25, 700); g.fillText(M.acc, 22, 772); g.font = font(21, 500); g.fillText(M.cap, 22, 804); g.font = font(18, 500); g.fillStyle = 'rgba(255,255,255,.85)'; g.fillText('♪ ' + M.mus, 22, 834); g.restore();
}
function drawVid(g, name, im, W, H) {
  const M = VIDEO_META[name];
  if (im || !M || !M.bg) { drawCover(g, im, 0, 0, W, H); return; }
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, M.bg[0]); gr.addColorStop(1, M.bg[1]); g.fillStyle = gr; g.fillRect(0, 0, W, H); const k = W / 540; g.fillStyle = 'rgba(255,255,255,.22)';
  if (M.shape === 'sun') { g.beginPath(); g.arc(W * 0.5, H * 0.38, 120 * k, 0, TAU); g.fill(); } else if (M.shape === 'pot') { rr(g, W * 0.3, H * 0.4, W * 0.4, 150 * k, 30 * k); g.fill(); } else if (M.shape === 'hill') { g.beginPath(); g.ellipse(W * 0.3, H * 0.66, 260 * k, 150 * k, 0, 0, TAU); g.fill(); g.beginPath(); g.ellipse(W * 0.8, H * 0.7, 220 * k, 120 * k, 0, 0, TAU); g.fill(); } else { for (let i = 0; i < 4; i++) { g.beginPath(); g.ellipse(W * (0.2 + i * 0.22), H * (0.5 + 0.06 * (i % 2)), 70 * k, 22 * k, 0, 0, TAU); g.fill(); } }
}
export function drawTikTokChrome(g, W, H, { tab = 1, dim = 0 } = {}) {
  const sc = W / 540; g.save(); g.scale(sc, sc);
  const tg = g.createLinearGradient(0, 0, 0, 150); tg.addColorStop(0, 'rgba(0,0,0,.5)'); tg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = tg; g.fillRect(0, 0, 540, 150);
  g.font = font(27, 600); g.textAlign = 'center'; g.fillStyle = 'rgba(255,255,255,.62)'; g.fillText('Mengikuti', 190, 78); g.fillStyle = '#fff'; g.fillText('Untuk Anda', 340, 78); g.fillRect(310, 90, 60, 4); g.textAlign = 'left';
  g.strokeStyle = '#fff'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.arc(482, 70, 11, 0, TAU); g.stroke(); g.beginPath(); g.moveTo(490, 78); g.lineTo(499, 87); g.stroke();
  // rel kanan: avatar, hati, komentar, tandai, bagikan (tanpa angka)
  const rx = 484; iconHeart(g, rx, 630, 60); iconBubble(g, rx, 710, 60); iconMark(g, rx, 790, 52); iconShare(g, rx, 868, 56);
  // bilah bawah
  const bg = g.createLinearGradient(0, 850, 0, 960); bg.addColorStop(0, 'rgba(0,0,0,0)'); bg.addColorStop(0.3, 'rgba(0,0,0,.6)'); bg.addColorStop(1, 'rgba(0,0,0,.92)'); g.fillStyle = bg; g.fillRect(0, 850, 540, 110); g.fillStyle = 'rgba(8,8,10,.94)'; g.fillRect(0, 880, 540, 80);
  const nav = ['Beranda', 'Teman', '', 'Kotak masuk', 'Profil']; g.font = font(17, 600); g.textAlign = 'center'; nav.forEach((n, i) => { const x = 78 + i * 96; if (i === 2) { g.fillStyle = '#27d8e8'; rr(g, x - 30, 896, 56, 38, 11); g.fill(); g.fillStyle = '#ff3b6b'; rr(g, x - 24, 896, 56, 38, 11); g.fill(); g.fillStyle = '#fff'; rr(g, x - 27, 896, 56, 38, 11); g.fill(); g.fillStyle = '#111'; g.fillRect(x - 12, 913.5, 24, 5); g.fillRect(x - 2.5, 904, 5, 24); return; } g.fillStyle = i === 0 ? '#fff' : 'rgba(255,255,255,.6)'; g.fillText(n, x, 945);
    g.strokeStyle = g.fillStyle; g.lineWidth = 3.5; g.lineJoin = 'round'; if (i === 0) { g.beginPath(); g.moveTo(x - 15, 914); g.lineTo(x, 898); g.lineTo(x + 15, 914); g.lineTo(x + 15, 928); g.lineTo(x - 15, 928); g.closePath(); g.fill(); } else if (i === 1) { g.beginPath(); g.arc(x - 6, 906, 6, 0, TAU); g.arc(x + 9, 908, 5, 0, TAU); g.stroke(); g.beginPath(); g.arc(x - 6, 930, 12, Math.PI, 0); g.stroke(); } else if (i === 3) { g.strokeRect(x - 15, 898, 30, 24); g.beginPath(); g.moveTo(x - 15, 898); g.lineTo(x, 912); g.lineTo(x + 15, 898); g.stroke(); } else { g.beginPath(); g.arc(x, 906, 8, 0, TAU); g.stroke(); g.beginPath(); g.arc(x, 934, 14, Math.PI, 0); g.stroke(); } });
  g.textAlign = 'left'; if (dim > 0) { g.fillStyle = `rgba(0,0,0,${dim})`; g.fillRect(0, 0, 540, 960); } g.restore();
}
const _ease = (u) => { u = clamp01(u); return u * u * u * (u * (u * 6 - 15) + 10); };
export function drawSplash(g, W, H, u) { g.fillStyle = '#0a0a0e'; g.fillRect(0, 0, W, H); const s = W * 0.2 * (0.9 + 0.1 * ss(0, 0.5, u)); logoNote(g, W / 2, H * 0.44, s, ss(0, 0.35, u)); g.fillStyle = `rgba(255,255,255,${ss(0.15, 0.55, u)})`; g.font = font(W * 0.12, 700); g.textAlign = 'center'; g.fillText('TakTok', W / 2, H * 0.58); g.textAlign = 'left'; }
export function drawHomeScreen(g, W, H, t, { openU = 0, hover = 0 } = {}) {   // layar utama HP: wallpaper pastel + grid aplikasi (TakTok di tengah)
  const gr = g.createLinearGradient(0, 0, W, H); gr.addColorStop(0, '#5c6fb5'); gr.addColorStop(0.55, '#a98ac0'); gr.addColorStop(1, '#f0a98a'); g.fillStyle = gr; g.fillRect(0, 0, W, H); g.save(); g.scale(W / 540, W / 540);
  g.fillStyle = 'rgba(255,255,255,.9)'; g.font = font(116, 600); g.textAlign = 'center'; g.fillText('23:42', 270, 200); g.font = font(28, 500); g.fillStyle = 'rgba(255,255,255,.75)'; g.fillText('Sabtu, 6 Desember', 270, 244); g.textAlign = 'left';
  const apps = [['#e8b84a', 'Catatan'], ['#6fb7c4', 'Kamera'], ['#e5604d', 'Musik'], ['#7bc47f', 'Pesan'], ['#8d9bd0', 'Foto'], ['#f2a05a', 'Peta'], ['#c97a8f', 'Jam'], ['#3f4a6a', 'Setelan']];
  let ai = 0; for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) { const x = 40 + c * 118, y = 320 + r * 150; if (r === 1 && c === 1) { const sc = 1 + hover * 0.08; g.save(); g.translate(x + 45, y + 45); g.scale(sc, sc); g.fillStyle = '#0a0a0e'; rr(g, -45, -45, 90, 90, 22); g.fill(); logoNote(g, 0, 0, 30); g.restore(); g.fillStyle = '#fff'; g.font = font(18, 500); g.textAlign = 'center'; g.fillText('TakTok', x + 45, y + 120); g.textAlign = 'left'; continue; }
    const a = apps[ai++ % apps.length]; g.fillStyle = a[0]; rr(g, x, y, 90, 90, 22); g.fill(); g.fillStyle = 'rgba(255,255,255,.35)'; rr(g, x + 22, y + 22, 46, 46, 12); g.fill(); g.fillStyle = '#fff'; g.font = font(18, 500); g.textAlign = 'center'; g.fillText(a[1], x + 45, y + 120); g.textAlign = 'left'; }
  g.fillStyle = 'rgba(255,255,255,.28)'; rr(g, 30, 870, 480, 100, 34); g.fill(); g.restore();
}
// fungsi utama: layar HP pada waktu t. cfg = { mode:'feed'|'home'|'splash'|'off', home:{openAt}, swipes:[t1,t2,...], clips:['kotak','joget','kucing'], t0, clipT0 (waktu mulai klip pertama relatif t0) }
export const FEED_DEFAULT = { t0: 0, openAt: 0.6, splashLen: 0.7, clips: ['kotak', 'joget', 'kucing'], swipes: [4.05, 8.3], swipeLen: 0.55, clipLen: 4.0, scroll: null };
export function feedState(t, cfg = FEED_DEFAULT) {
  const C = { ...FEED_DEFAULT, ...cfg }, lt = t - C.t0; let mode = 'feed', idx = 0, off = 0, clipT = 0;
  if (lt < C.openAt) mode = 'home'; else if (lt < C.openAt + C.splashLen) mode = 'splash'; else { const f0 = C.openAt + C.splashLen; clipT = lt - f0; const sw = (C.swipes || []).map((s) => s + f0 - 0); for (let i = 0; i < sw.length; i++) { if (lt >= sw[i]) idx = i + 1; } }
  let prog = 0; const f0 = C.openAt + C.splashLen; for (let i = 0; i < (C.swipes || []).length; i++) { const s0 = C.swipes[i] + f0; if (lt >= s0 - 0 && lt < s0 + C.swipeLen) { prog = (lt - s0) / C.swipeLen; idx = i; } }
  const starts = [0, ...(C.swipes || [])]; const starts2 = starts.map((s) => s + f0);
  return { mode, lt, idx, prog, p: _ease(prog), clipT: Math.max(0, lt - starts2[Math.min(idx + (prog > 0 ? 0 : 0), starts2.length - 1)]), starts: starts2, C };
}
export function drawFeed(g, W, H, t, cfg = FEED_DEFAULT) {
  globalThis.__feedT = t;
  const S = feedState(t, cfg), C = S.C, sc = W / 540; g.save();
  if (S.mode === 'home') { drawHomeScreen(g, W, H, t, { hover: ss(C.openAt - 0.35, C.openAt, S.lt) }); const z = ss(C.openAt - 0.18, C.openAt, S.lt); if (z > 0) { g.fillStyle = `rgba(10,10,14,${z})`; g.save(); const cx = W * 0.5, cy = H * 0.5; g.beginPath(); g.rect(cx - W * 0.1 - z * W, cy - W * 0.1 - z * H, W * 0.2 + 2 * z * W, W * 0.2 + 2 * z * H); g.fill(); g.restore(); } }
  else if (S.mode === 'splash') drawSplash(g, W, H, (S.lt - C.openAt) / C.splashLen);
  else { const names = C.clips, a = names[Math.min(S.idx, names.length - 1)], b = names[Math.min(S.idx + 1, names.length - 1)];
    const ta = Math.max(0, t - C.t0 - S.starts[Math.min(S.idx, S.starts.length - 1)]), tb = Math.max(0, t - C.t0 - S.starts[Math.min(S.idx + 1, S.starts.length - 1)]);
    const dy = S.p * H; g.save(); g.translate(0, -dy); drawVid(g, a, clipFrame(a, ta), W, H); drawVideoMeta(g, W, H, a); g.restore();
    if (S.prog > 0 && S.idx + 1 < names.length) { g.save(); g.translate(0, H - dy); drawVid(g, b, clipFrame(b, 0), W, H); drawVideoMeta(g, W, H, b); g.restore(); }
    drawTikTokChrome(g, W, H, {}); }
  g.restore();
}
// posisi jari (0..1 koordinat layar) pada waktu t: dipakai ibu jari 3D. mengembalikan { x, y, down(0..1) }
export function fingerState(t, cfg = FEED_DEFAULT) {
  const C = { ...FEED_DEFAULT, ...cfg }, lt = t - C.t0, f0 = C.openAt + C.splashLen; let x = 0.62, y = 1.18, down = 0;
  const tapU = ss(C.openAt - 0.5, C.openAt - 0.12, lt); if (lt < C.openAt) { x = lerp(0.7, 0.38, tapU); y = lerp(1.2, 0.42, tapU); down = ss(C.openAt - 0.2, C.openAt - 0.06, lt) * (1 - ss(C.openAt - 0.04, C.openAt + 0.1, lt)); }
  else for (const s of C.swipes || []) { const s0 = s + f0, a = lt - (s0 - 0.35); if (a > -0.2 && a < C.swipeLen + 0.55) { const rise = ss(0, 0.3, a), sw = _ease((lt - s0) / C.swipeLen), fall = ss(C.swipeLen, C.swipeLen + 0.5, lt - s0); x = 0.6 + 0.04 * Math.sin(sw * 3); y = lerp(lerp(1.15, 0.76, rise), 0.26, sw); y = lerp(y, 1.2, fall); down = rise * (1 - ss(C.swipeLen - 0.08, C.swipeLen + 0.05, lt - s0)); } }
  return { x, y, down };
}

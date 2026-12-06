// analisis popscan: node tools/ep4/popscan_an.js raw.json out.json [--min=6]
const fs = require('fs'); const [, , RAW, OUT] = process.argv; const POPPX = 6, MULT = 3.5, RATIO = 0.6, ISO = +(process.env.ISO || 2.0);   // ISO: langkah harus >= 2x langkah tetangga (lonjakan terisolasi); percepatan gestur wajar tidak ikut
const D = JSON.parse(fs.readFileSync(RAW)); const F = D.frames, W = D.W, H = D.H, N = F.length;
const proj = (vp, p) => { const x = vp[0] * p[0] + vp[4] * p[1] + vp[8] * p[2] + vp[12], y = vp[1] * p[0] + vp[5] * p[1] + vp[9] * p[2] + vp[13], w = vp[3] * p[0] + vp[7] * p[1] + vp[11] * p[2] + vp[15];
  if (w <= 0.05) return null; const nx = x / w, ny = y / w; if (Math.abs(nx) > 0.97 || Math.abs(ny) > 0.97) return null; return [(nx * 0.5 + 0.5) * W, (0.5 - ny * 0.5) * H]; };
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const ents = (f) => { const o = {}; for (const [n, c] of Object.entries(f.ch)) for (const [k, v] of Object.entries(c)) if (v) o[n + '.' + k] = v; for (const [k, v] of Object.entries(f.pr)) o['prop.' + k] = v; return o; };
const E = F.map(ents);
const cut = (j) => { const a = F[j], b = F[j + 1]; return Math.hypot(a.cp[0] - b.cp[0], a.cp[1] - b.cp[1], a.cp[2] - b.cp[2]) > 0.4 || Math.abs(a.fov - b.fov) > 3 || a.id !== b.id && false; };
const CUT = F.slice(0, -1).map((_, j) => cut(j));
// langkah j: frame j -> j+1, kamera j
const step = new Array(N - 1).fill(null).map(() => ({}));
const keys = new Set(); E.forEach((e) => Object.keys(e).forEach((k) => keys.add(k)));
for (let j = 0; j < N - 1; j++) for (const k of keys) { const a = E[j][k], b = E[j + 1][k]; if (!a || !b) continue; const pa = proj(F[j].vp, a), pb = proj(F[j].vp, b); if (pa && pb) step[j][k] = dist(pa, pb); }
const ev = [];
const med = (arr) => { arr.sort((x, y) => x - y); return arr.length ? arr[arr.length >> 1] : 0; };
for (const k of keys) {
  for (let j = 0; j < N - 1; j++) { const s = step[j][k]; if (s === undefined) continue;
    if (CUT[j]) continue; const loc = []; for (let q = Math.max(0, j - 8); q <= Math.min(N - 2, j + 8); q++) if (q !== j && step[q][k] !== undefined) loc.push(step[q][k]); const m = med(loc);
    const nb = Math.max(step[j - 1] && step[j - 1][k] !== undefined ? step[j - 1][k] : 0, step[j + 1] && step[j + 1][k] !== undefined ? step[j + 1][k] : 0);
    if (s > Math.max(POPPX, MULT * m) && s > ISO * nb) ev.push({ kind: 'JUMP', f: j + 1, t: F[j + 1].t, key: k, px: +s.toFixed(1), med: +m.toFixed(1) }); }
  for (let i = 1; i < N - 1; i++) { if (CUT[i - 1] || CUT[i]) continue; const a = E[i - 1][k], b = E[i][k], c = E[i + 1][k]; if (!a || !b || !c) continue; const vp = F[i].vp, pa = proj(vp, a), pb = proj(vp, b), pc = proj(vp, c); if (!pa || !pb || !pc) continue;
    const A = dist(pa, pb), B = dist(pb, pc), C = dist(pa, pc); if (A > POPPX && B > POPPX && C < RATIO * Math.min(A, B)) ev.push({ kind: 'POP', f: i, t: F[i].t, key: k, px: +Math.min(A, B).toFixed(1), c: +C.toFixed(1) }); } }
// muncul/hilang di tengah shot
for (let j = 0; j < N - 1; j++) { if (CUT[j]) continue; for (const k of keys) { const a = E[j][k], b = E[j + 1][k]; if (!k.endsWith('.root') && !k.endsWith('.head')) continue; const vp = F[j].vp;
  if (!a && b && proj(vp, b)) ev.push({ kind: 'APPEAR', f: j + 1, t: F[j + 1].t, key: k, px: 0 }); if (a && !b && proj(vp, a)) ev.push({ kind: 'VANISH', f: j + 1, t: F[j + 1].t, key: k, px: 0 }); } }
// kelompok: dalam 4 frame
ev.sort((a, b) => a.f - b.f); const G = [];
for (const e of ev) { const g = G.find((g) => e.f - g.f1 <= 3 && e.f >= g.f0 - 3); if (g) { g.f1 = Math.max(g.f1, e.f); g.ev.push(e); } else G.push({ f0: e.f, f1: e.f, ev: [e] }); }
const out = G.map((g) => { const keysG = [...new Set(g.ev.map((e) => e.key))], kinds = [...new Set(g.ev.map((e) => e.kind))]; return { t0: +F[g.f0].t.toFixed(3), f0: F[g.f0].f, f1: F[g.f1].f, kinds, who: [...new Set(keysG.map((k) => k.split('.')[0]))], keys: keysG.slice(0, 8), maxpx: Math.max(...g.ev.map((e) => e.px)), scene: F[g.f0].id }; });
fs.writeFileSync(OUT, JSON.stringify(out, null, 0)); console.log('events', ev.length, 'groups', out.length);
for (const g of out) console.log(g.t0.toFixed(2).padStart(7), `f${g.f0}-${g.f1}`, g.kinds.join('/'), g.who.join(','), g.maxpx, g.keys.slice(0, 4).join(' '), g.scene);

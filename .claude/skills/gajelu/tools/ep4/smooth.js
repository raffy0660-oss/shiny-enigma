// Alat ukur kehalusan gerak (deterministik, tanpa render). Memakai window.pose(t) per frame 24 fps (stage + perform + solve; + filter bila pf=1).
//   node tools/ep4/smooth.js [halaman=ep4_p3.html] [pf=0|1] [t0=0] [t1=196.21] [keluar.json]
// Per karakter, per frame: delta sudut (derajat) tiap tulang utama (Hip/Waist/Spine/Head/Clavicle/Upperarm/Forearm/Hand/Thigh/Calf/Foot)
// dan delta posisi root + telapak + kaki (meter) antar frame. POP = (a) delta > ambang mutlak (tulang 25 deg; root 12 cm; tangan/kaki 30 cm per frame) ATAU
// (b) delta > 3x median lokal (+-6 frame) dan > lantai (6 deg / 4 cm / 8 cm) = lonjakan 1 frame. JERK = delta-kedua (perubahan kecepatan) p95/maks.
// Frame di mana karakter tidak terlihat (tanpa pasangan terlihat sebelumnya) atau lompat > 1,5 m (teleport antar tempat) dilewati.
const { launch } = require('../../scripts/launch.js'); const fs = require('fs');
(async () => {
  const [page = 'ep4_p3.html', pf = '1', a = '0', b = '196.21', out = ''] = process.argv.slice(2);
  const br = await launch(); const p = await br.newPage(); p.on('pageerror', (e) => console.log('PAGEERROR', e.message.slice(0, 300)));
  await p.goto(`http://127.0.0.1:${process.env.PORT || 8771}/${page}?w=270&h=480&t=0&raw=1&pf=${pf}&${process.env.EXTRA || ""}`); await p.waitForFunction(() => window.DONE === true, null, { timeout: 600000 });
  if (process.env.PRE) await p.evaluate(process.env.PRE);
  const R = await p.evaluate(([t0, t1]) => {
    // metrik TERLIHAT (bukan quaternion lokal: twist lengan atas tak terlihat dan bisa 'flip' 180 deg tanpa efek visual): 'd' = arah tulang di dunia (tulang -> anak), 'q' = orientasi dunia penuh
    const ITEMS = [['Hip', 'q'], ['Waist', 'q'], ['Spine02', 'q'], ['Head', 'q'], ['L_Hand', 'q'], ['R_Hand', 'q'], ['L_Foot', 'q'], ['R_Foot', 'q'],
      ['L_Clavicle', 'd', 'L_Upperarm'], ['R_Clavicle', 'd', 'R_Upperarm'], ['L_Upperarm', 'd', 'L_Forearm'], ['R_Upperarm', 'd', 'R_Forearm'], ['L_Forearm', 'd', 'L_Hand'], ['R_Forearm', 'd', 'R_Hand'],
      ['L_Thigh', 'd', 'L_Calf'], ['R_Thigh', 'd', 'R_Calf'], ['L_Calf', 'd', 'L_Foot'], ['R_Calf', 'd', 'R_Foot']];
    const BONES = ITEMS.map((x) => x[0]);
    const WP = ['L_Palm', 'R_Palm', 'L_Foot', 'R_Foot', 'L_Forearm', 'R_Forearm', 'L_Calf', 'R_Calf', 'Head'];
    const TQ = new THREE_.Quaternion(), TA = new THREE_.Vector3(), TB = new THREE_.Vector3();
    const vis3 = (C, it) => { if (it[1] === 'q') { const q = C.bones[it[0]].getWorldQuaternion(TQ); return [q.x, q.y, q.z, q.w]; }
      C.bones[it[0]].getWorldPosition(TA); C.bones[it[2]].getWorldPosition(TB); TB.sub(TA).normalize(); return [TB.x, TB.y, TB.z, null]; };
    const CASTL = [sat, ucup, rey, adit, budi, mawar], f0 = Math.round(t0 * 24), f1 = Math.round(t1 * 24), rows = {};   // rows[name] = {vis:[], q:[[...]], root:[], wp:[]}
    for (const C of CASTL) rows[C.name] = { vis: [], q: [], root: [], wp: [] };
    for (let f = f0; f <= f1; f++) { window.pose(f / 24);
      for (const C of CASTL) { const r = rows[C.name], v = !!C.root.visible; r.vis.push(v);
        if (!v) { r.q.push(null); r.root.push(null); r.wp.push(null); continue; }
        r.q.push(ITEMS.map((it) => vis3(C, it)));
        r.root.push(C.root.position.toArray()); r.wp.push(WP.map((n) => { const w = wpos(C, n); return [w.x, w.y, w.z]; })); } }
    const ang = (a, b) => { if (a[3] == null) return Math.acos(Math.min(1, Math.max(-1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]))) * 180 / Math.PI;
      return angQ(a, b); };
    const angQ = (a, b) => { const d = Math.min(1, Math.abs(a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3])); return 2 * Math.acos(d) * 180 / Math.PI; };
    const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
    const med = (a) => { const s = a.slice().sort((x, y) => x - y); return s.length ? s[s.length >> 1] : 0; };
    const mx = (a) => a.reduce((x, y) => (y > x ? y : x), 0), pct = (a, p) => { if (!a.length) return 0; const s = a.slice().sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(p * s.length))]; };
    const pops = [], all = { rot: [], root: [], wp: [], jrot: [], jwp: [] }, per = {};
    const scan = (name, key, d, abs, floor, unit, f0) => {                      // d[i] = delta antara frame i-1 dan i (null bila tidak ada)
      for (let i = 0; i < d.length; i++) { if (d[i] == null) continue; const win = []; for (let k = Math.max(0, i - 6); k <= Math.min(d.length - 1, i + 6); k++) if (k !== i && d[k] != null) win.push(d[k]); const m = med(win);
        if (d[i] > abs || (d[i] > floor && d[i] > 3 * Math.max(m, floor / 6))) pops.push({ who: name, t: +((f0 + i) / 24).toFixed(3), f: f0 + i, what: key, d: +d[i].toFixed(unit === 'deg' ? 1 : 3), unit, med: +m.toFixed(unit === 'deg' ? 2 : 3) }); } };
    for (const C of CASTL) { const r = rows[C.name], n = r.vis.length; per[C.name] = { rot: [], root: [], wp: [] };
      const okp = (i) => i > 0 && r.vis[i] && r.vis[i - 1] && dist(r.root[i], r.root[i - 1]) < 1.5;
      BONES.forEach((bn, bi) => { const d = []; for (let i = 0; i < n; i++) d.push(okp(i) && r.q[i][bi] && r.q[i - 1][bi] ? ang(r.q[i][bi], r.q[i - 1][bi]) : null);
        scan(C.name, 'rot:' + bn, d, 25, 6, 'deg', f0); for (let i = 0; i < n; i++) if (d[i] != null) { all.rot.push(d[i]); per[C.name].rot.push(d[i]); if (i > 1 && d[i - 1] != null) all.jrot.push(Math.abs(d[i] - d[i - 1])); } });
      { const d = []; for (let i = 0; i < n; i++) d.push(okp(i) ? dist(r.root[i], r.root[i - 1]) : null); scan(C.name, 'root', d, 0.12, 0.04, 'm', f0); for (const x of d) if (x != null) { all.root.push(x); per[C.name].root.push(x); } }
      WP.forEach((wn, wi) => { const d = []; for (let i = 0; i < n; i++) d.push(okp(i) ? dist(r.wp[i][wi], r.wp[i - 1][wi]) : null); scan(C.name, 'pos:' + wn, d, 0.30, 0.08, 'm', f0); for (let i = 0; i < n; i++) if (d[i] != null) { all.wp.push(d[i]); per[C.name].wp.push(d[i]); if (i > 1 && d[i - 1] != null) all.jwp.push(Math.abs(d[i] - d[i - 1])); } }); }
    const st = (a) => ({ n: a.length, p50: +pct(a, 0.5).toFixed(4), p95: +pct(a, 0.95).toFixed(4), p99: +pct(a, 0.99).toFixed(4), max: +mx(a).toFixed(4) });
    return { frames: [f0, f1], pops, stats: { rot_deg: st(all.rot), root_m: st(all.root), pos_m: st(all.wp), jerk_rot_deg: st(all.jrot), jerk_pos_m: st(all.jwp) }, perChar: Object.fromEntries(Object.entries(per).map(([k, v]) => [k, { rot_p95: +pct(v.rot, 0.95).toFixed(3), rot_max: +mx(v.rot).toFixed(1), pos_p95: +pct(v.wp, 0.95).toFixed(4), root_p95: +pct(v.root, 0.95).toFixed(4) }])) };
  }, [+a, +b]);
  const byWho = {}, byWhat = {}; for (const q of R.pops) { byWho[q.who] = (byWho[q.who] || 0) + 1; const k = q.what.replace(/^(rot|pos):(L_|R_)?/, '$1:'); byWhat[k] = (byWhat[k] || 0) + 1; }
  console.log(JSON.stringify({ pf, frames: R.frames, nPop: R.pops.length, byWho, byWhat, stats: R.stats, perChar: R.perChar }));
  const top = R.pops.slice().sort((x, y) => (y.d / (y.unit === 'deg' ? 25 : 0.12)) - (x.d / (x.unit === 'deg' ? 25 : 0.12))).slice(0, 25); console.log('TOP', JSON.stringify(top));
  if (out) fs.writeFileSync(out, JSON.stringify(R)); await br.close();
})().catch((e) => { console.error('FAIL', e.message); process.exit(1); });

// Energi gerak per karakter per scene (deterministik, tanpa render). window.pose(t) per frame 24 fps.
//   PORT=8771 node tools/ep4/energi.js [halaman=ep4_p3.html] [pf=1] [t0=0] [t1=186.2] [keluar.json]
// energi sudut = rata-rata kecepatan sudut (deg/s) tulang utama (Hip, Waist, Spine02, Head, Upperarm L/R, Forearm L/R, Thigh L/R; arah tulang di dunia / orientasi dunia)
// energi root = kecepatan perpindahan root (m/s). Dilaporkan: seluruh frame, frame DIAM (root < 0,12 m/s = tidak berjalan), frame diam & tidak bicara.
const { launch } = require('../../scripts/launch.js'); const fs = require('fs');
(async () => {
  const [page = 'ep4_p3.html', pf = '1', a = '0', b = '186.2', out = ''] = process.argv.slice(2);
  const br = await launch(); const p = await br.newPage(); p.on('pageerror', (e) => console.log('PAGEERROR', e.message.slice(0, 300)));
  await p.goto(`http://127.0.0.1:${process.env.PORT || 8771}/${page}?w=270&h=480&t=0&raw=1&pf=${pf}&${process.env.EXTRA || ""}`); await p.waitForFunction(() => window.DONE === true, null, { timeout: 600000 });
  const R = await p.evaluate(async ([t0, t1]) => {
    const SPK = await (await fetch('audio4/part3_spk.json')).json(), spkAt = (t) => { let s = SPK[0]; for (const x of SPK) if (t >= x[0] - 1e-6) s = x; return s[2]; };
    const ITEMS = [['Hip', 'q'], ['Waist', 'q'], ['Spine02', 'q'], ['Head', 'q'], ['L_Upperarm', 'd', 'L_Forearm'], ['R_Upperarm', 'd', 'R_Forearm'], ['L_Forearm', 'd', 'L_Hand'], ['R_Forearm', 'd', 'R_Hand'], ['L_Thigh', 'd', 'L_Calf'], ['R_Thigh', 'd', 'R_Calf']];
    const TQ = new THREE_.Quaternion(), TA = new THREE_.Vector3(), TB = new THREE_.Vector3();
    const vis3 = (C, it) => { if (it[1] === 'q') { const q = C.bones[it[0]].getWorldQuaternion(TQ); return [q.x, q.y, q.z, q.w]; } C.bones[it[0]].getWorldPosition(TA); C.bones[it[2]].getWorldPosition(TB); TB.sub(TA).normalize(); return [TB.x, TB.y, TB.z, null]; };
    const ang = (a, b) => a[3] == null ? Math.acos(Math.min(1, Math.max(-1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]))) * 180 / Math.PI : 2 * Math.acos(Math.min(1, Math.abs(a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]))) * 180 / Math.PI;
    const NAMES = { SATRIA: sat, UCUP: ucup, REYHAN: rey, ADIT: adit, BUDI: budi, MAWAR: mawar }, SC = [[0, 19.82, 's01'], [19.82, 42.64, 's02'], [42.64, 54.86, 's03'], [54.86, 58.14, 's04'], [58.14, 76.16, 's05'], [76.16, 87.26, 's06'], [87.26, 111.68, 's07'], [111.68, 167.5, 's08'], [167.5, 184.95, 's09'], [184.95, 196.3, 's10']];
    const f0 = Math.round(t0 * 24), f1 = Math.round(t1 * 24), acc = {}; let prev = null;
    const add = (sc, nm, k, v) => { const key = sc + '|' + nm; acc[key] = acc[key] || { all: [0, 0, 0], still: [0, 0, 0], quiet: [0, 0, 0], n: 0, nStill: 0, nQuiet: 0 }; const o = acc[key]; o[k] = o[k]; return o; };
    for (let f = f0; f <= f1; f++) { const t = f / 24; window.pose(t); const sc = (SC.find((s) => t >= s[0] && t < s[1]) || SC[9])[2], sp = spkAt(t + 0.02), cur = {};
      for (const [nm, C] of Object.entries(NAMES)) { if (!C.root.visible) { cur[nm] = null; continue; } cur[nm] = { q: ITEMS.map((it) => vis3(C, it)), r: C.root.position.toArray() };
        const pr = prev && prev[nm]; if (!pr) continue; const rv = Math.hypot(cur[nm].r[0] - pr.r[0], cur[nm].r[1] - pr.r[1], cur[nm].r[2] - pr.r[2]) * 24; if (rv > 20) continue;
        let s = 0; for (let i = 0; i < ITEMS.length; i++) s += ang(cur[nm].q[i], pr.q[i]); const av = s / ITEMS.length * 24;
        const key = sc + '|' + nm, o = (acc[key] = acc[key] || { n: 0, a: 0, r: 0, ns: 0, as: 0, rs: 0, nq: 0, aq: 0 }); o.n++; o.a += av; o.r += rv;
        if (rv < 0.12) { o.ns++; o.as += av; o.rs += rv; if (sp !== nm) { o.nq++; o.aq += av; } } }
      prev = cur; }
    const o = {}; for (const [k, v] of Object.entries(acc)) o[k] = { ang: +(v.a / v.n).toFixed(2), root: +(v.r / v.n).toFixed(3), angStill: v.ns ? +(v.as / v.ns).toFixed(2) : null, angQuiet: v.nq ? +(v.aq / v.nq).toFixed(2) : null, n: v.n, nStill: v.ns, nQuiet: v.nq }; return o; }, [+a, +b]);
  const scs = ['s01', 's02', 's03', 's04', 's05', 's06', 's07', 's08', 's09', 's10'], who = ['SATRIA', 'UCUP', 'REYHAN', 'ADIT', 'BUDI', 'MAWAR'];
  console.log('ang deg/s (diam&tdk-bicara) | root m/s    ' + who.join(' '));
  for (const s of scs) console.log(s, who.map((w) => { const x = R[s + '|' + w]; return x ? `${x.ang}(${x.angQuiet ?? '-'})|${x.root}` : '-'; }).join('  '));
  const tot = {}; for (const w of who) { let n = 0, a = 0, ns = 0, aq = 0, nq = 0, r = 0; for (const s of scs) { const x = R[s + '|' + w]; if (!x) continue; n += x.n; a += x.ang * x.n; r += x.root * x.n; if (x.angQuiet != null) { nq += x.nQuiet; aq += x.angQuiet * x.nQuiet; } } tot[w] = { ang: +(a / n).toFixed(2), root: +(r / n).toFixed(3), angQuiet: +(aq / nq).toFixed(2) }; }
  console.log('TOTAL', JSON.stringify(tot)); if (out) fs.writeFileSync(out, JSON.stringify({ R, tot })); await br.close();
})().catch((e) => { console.error('FAIL', e.message); process.exit(1); });

// node tools/ep4/penetrasi.js <page> out.json [t0 t1 step]   (tanpa render; ?solid=1 lewat QS="&solid=1")  -> per frame: kedalaman telapak di badan SENDIRI, di badan karakter LAIN, dan akar-akar yang saling tumpang tindih
//   kedalaman = depthInside (bola kepala + kapsul badan dari buildCollider): 0 = di luar. Frame bermasalah = kedalaman > 1 cm. Ringkas: python3 -I tools/ep4/penetrasi.py out.json
const { launch } = require('../../scripts/launch.js');
(async () => { const [page, out, a = '0', b = '60', st = '0.0833'] = process.argv.slice(2); const br = await launch(); const p = await br.newPage(); p.on('pageerror', (e) => console.log('PAGEERROR', e.message));
  await p.goto(`http://127.0.0.1:${process.env.PORT || 8771}/${page}?w=270&h=480&t=0&raw=1${process.env.QS || ''}`); await p.waitForFunction(() => window.DONE === true, null, { timeout: 600000 });
  const res = await p.evaluate(async ([t0, t1, step]) => { const G = await import('./gjinteract.js'), J = await import('./jrig.js'); const names = ['sat', 'ucup', 'rey', 'adit', 'budi', 'mawar', 'amba'], rows = [];
    for (let t = t0; t <= t1 + 1e-6; t += step) { const id = window.pose(t); const L = names.map((n) => globalThis[n]).filter((C) => C && C.root.visible && C.col);
      for (const C of L) for (const P of ['L_', 'R_']) { if (!C.bones[P + 'Palm']) continue; const pp = J.wpos(C, P + 'Palm'); let own = G.depthInside(pp, C), oth = 0, who = ''; for (const O of L) if (O !== C) { const d = G.depthInside(pp, O); if (d > oth) { oth = d; who = O.name; } }
        if (own > 0 || oth > 0) rows.push({ t: +t.toFixed(3), id, n: C.name, P, own: +own.toFixed(4), oth: +oth.toFixed(4), who }); }
      for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const A = L[i], B = L[j], d = Math.hypot(A.root.position.x - B.root.position.x, A.root.position.z - B.root.position.z), need = A.col.torsoR + B.col.torsoR; if (d < need) rows.push({ t: +t.toFixed(3), id, n: A.name, P: 'root', own: 0, oth: +(need - d).toFixed(4), who: B.name }); }
      rows.push({ t: +t.toFixed(3), id, n: '_', P: 'frame', own: 0, oth: 0, who: '' }); }
    return rows; }, [+a, +b, +st]);
  require('fs').writeFileSync(out, JSON.stringify(res)); console.log('rows', res.length); await br.close(); })().catch((e) => { console.error('FAIL', e.message); process.exit(1); });

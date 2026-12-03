// vertex berbobot lengan/bahu/dada yang berada di tinggi kepala (sumber rambut/telinga tertarik). node susp.js n
const { launch } = require('../../scripts/launch.js');
(async () => { const n = process.argv[2]; const b = await launch(); const p = await b.newPage();
  await p.goto(`http://127.0.0.1:${process.env.PORT || 8771}/modelfix.html?n=${n}`); await p.waitForFunction(() => window.DONE === true, null, { timeout: 600000 });
  const r = await p.evaluate((n) => { const C = CH_[n]; let sm; C.root.traverse((o) => { if (o.isSkinnedMesh) sm = o; }); const g = sm.geometry, pos = g.attributes.position, si = g.attributes.skinIndex, sw = g.attributes.skinWeight, bn = sm.skeleton.bones.map((b) => b.name), nk = __NECK[n];
    const out = {}; let cnt = 0; const box = {};
    for (let k = 0; k < pos.count; k++) { const y = pos.getY(k); if (y < nk.neckY - 0.02) continue; let best = 0; for (let c = 1; c < 4; c++) if (sw.getComponent(k, c) > sw.getComponent(k, best)) best = c; const nm = bn[si.getComponent(k, best)]; if (nm === 'Head') continue;
      const key = nm; out[key] = (out[key] || 0) + 1; const x = pos.getX(k), z = pos.getZ(k); const B = box[key] = box[key] || [1e9, -1e9, 1e9, -1e9, 1e9, -1e9]; B[0] = Math.min(B[0], x); B[1] = Math.max(B[1], x); B[2] = Math.min(B[2], y); B[3] = Math.max(B[3], y); B[4] = Math.min(B[4], z); B[5] = Math.max(B[5], z); }
    return { nk, out, box }; }, n); console.log(JSON.stringify(r)); await b.close(); })();

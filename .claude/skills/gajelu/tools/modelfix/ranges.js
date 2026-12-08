// node tools/modelfix/ranges.js ep4_p1.html [fps=24] -> rentang frame (0-based) di mana Ucup/Budi tampil di bingkai (kepala atau pinggul di dalam layar, root visible). Tanpa render.
const { launch } = require('../../scripts/launch.js');
(async () => { const [page, fps = '24'] = process.argv.slice(2); const b = await launch(); const p = await b.newPage(); p.on('pageerror', (e) => console.log('PAGEERROR', e.message));
  await p.goto(`http://127.0.0.1:${process.env.PORT || 8771}/${page}?w=540&h=960&t=0&raw=1`); await p.waitForFunction(() => window.DONE === true, null, { timeout: 600000 });
  const res = await p.evaluate((fps) => { const T = globalThis, V = new T.THREE_.Vector3(), N = Math.floor(T.DURATION * fps), out = { ucup: [], budi: [] };
    const vis = (C) => { let o = C.root, ok = true; while (o) { if (o.visible === false) ok = false; o = o.parent; } if (!ok) return 0; T.THREE_ && 0; const pr = (bn) => { C.bones[bn].getWorldPosition(V); V.project(T.cam); return V.z < 1 && V.z > -1 && Math.abs(V.x) < 1.02 && Math.abs(V.y) < 1.02; };
      C.bones.Head.getWorldPosition(V); const h = V.clone().project(T.cam); C.bones.Head.getWorldPosition(V); V.y += 0.45; const t2 = V.clone().project(T.cam); const hh = Math.abs(t2.y - h.y);
      return (pr('Head') || pr('Hip') || pr('Spine02')) ? Math.max(0.01, hh) : 0; };
    for (let f = 0; f < N; f++) { window.pose(f / fps); for (const k of ['ucup', 'budi']) { const C = T[k]; C.root.updateMatrixWorld(true); out[k].push(+vis(C).toFixed(3)); } }
    return out; }, +fps);
  const outp = {}; for (const k of ['ucup', 'budi']) { const a = res[k], R = []; let s = -1; for (let f = 0; f <= a.length; f++) { const on = f < a.length && a[f] > 0; if (on && s < 0) s = f; if (!on && s >= 0) { let mx = 0; for (let g = s; g < f; g++) mx = Math.max(mx, a[g]); R.push([s, f - 1, +mx.toFixed(2)]); s = -1; } } outp[k] = R; }
  console.log(JSON.stringify(outp)); await b.close(); })().catch((e) => { console.error('FAIL', e.message); process.exit(1); });

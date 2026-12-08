// node tools/ep4/camstats.js ep4_p1.html  -> shot statistics of the camera path (no render): per segment of every scene (+ full-frame WhatsApp windows as 2D inserts)
const { launch } = require('../../scripts/launch.js');
(async () => { const [page] = process.argv.slice(2); const b = await launch(); const p = await b.newPage(); p.on('pageerror', (e) => console.log('PAGEERROR', e.message));
  await p.goto(`http://127.0.0.1:${process.env.PORT || 8771}/${page}?w=270&h=480&t=0&raw=1`); await p.waitForFunction(() => window.DONE === true, null, { timeout: 600000 });
  const res = await p.evaluate(() => { const out = []; const T = globalThis;
    const shots = []; for (const S of window.EP4_SCENES) for (const sg of S.segs) shots.push({ id: S.id, t0: sg.t0, t1: Math.min(sg.t1, T.DURATION), kind: sg.kind || 'wide', fx: (sg.fx || []).length });
    const win = T.WA4_WIN_ ? T.WA4_WIN_() : [];
    for (const sh of shots) { const n = Math.max(2, Math.round((sh.t1 - sh.t0) / 0.2)), tr = []; for (let i = 0; i <= n; i++) { const t = sh.t0 + 0.03 + (sh.t1 - sh.t0 - 0.06) * i / n; window.pose(t); const c = T.cam, tgt = (() => { const d = new T.THREE_.Vector3(); c.getWorldDirection(d); return d; })();
        tr.push({ t, pos: c.position.toArray(), dir: tgt.toArray(), fov: c.fov, d: T.dof.uniforms.focus.value }); }
      sh.tr = tr; }
    return { shots, win }; });
  require('fs').writeFileSync(process.argv[3] || '/tmp/claude-0/camtrack.json', JSON.stringify(res)); console.log('shots', res.shots.length); await b.close(); })().catch((e) => { console.error('FAIL', e.message); process.exit(1); });

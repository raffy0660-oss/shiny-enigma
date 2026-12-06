// node tools/terkenal/posehash.js <page> out.json -> hash pose per frame (kamera + semua karakter + props terlihat) untuk membuktikan frame lama tidak berubah (renderer sendiri ber-noise, jadi piksel tidak bisa dibandingkan)
const { launch } = require('../../scripts/launch.js'); const fs = require('fs'); const crypto = require('crypto');
(async () => { const [page, out] = process.argv.slice(2); const b = await launch(); const p = await b.newPage(); p.on('pageerror', (e) => console.log('PAGEERROR', e.message));
  await p.goto(`http://127.0.0.1:${process.env.PORT || 8771}/${page}?w=270&h=480&t=0&raw=1`); await p.waitForFunction(() => window.DONE === true, null, { timeout: 600000 });
  const frames = []; for (let i = 0; i <= 3742; i += 20) frames.push(i); for (let i = 3700; i <= 3742; i++) frames.push(i); const res = {};
  for (const i of frames) { const s = await p.evaluate((i) => { window.pose(i / 24); const T = globalThis, r = (v) => +v.toFixed(4), o = { cam: [...T.cam.position.toArray().map(r), r(T.cam.fov), ...T.cam.quaternion.toArray().map(r)] };
      o.c = T.CAST_REF.map((C) => [C.root.visible ? 1 : 0, ...C.root.position.toArray().map(r), ...C.root.quaternion.toArray().map(r), ...Object.keys(C.bones).flatMap((k) => C.bones[k].quaternion.toArray().map(r))]); o.p = (T.PROPS_REF || []).map((m) => (m.visible ? 1 : 0) + ':' + m.position.toArray().map(r).join(',')); return JSON.stringify(o); }, i);
    res[i] = crypto.createHash('sha1').update(s).digest('hex').slice(0, 12); }
  fs.writeFileSync(out, JSON.stringify(res)); await b.close(); })();

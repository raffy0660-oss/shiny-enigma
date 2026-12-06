// node tools/terkenal/hookmeasure.js <hook=a|b> out_prefix  -> still t=0.5/1.5 + ukuran: % frame yang ditutup wajah (poligon wajah terproyeksi), % piksel kulit di poligon, luminans pipi vs leher
const { launch } = require('../../scripts/launch.js'); const fs = require('fs');
(async () => { const [hv = 'a', pre = '/tmp/tk/hm'] = process.argv.slice(2); const b = await launch(); const p = await b.newPage(); p.on('pageerror', (e) => console.log('PAGEERROR', e.message));
  await p.goto(`http://127.0.0.1:${process.env.PORT || 8771}/terkenal_ep1.html?w=540&h=960&t=0&hook=${hv}`); await p.waitForFunction(() => window.DONE === true, null, { timeout: 900000 }); const out = {};
  for (const t of [0.5, 1.0, 1.5]) { const r = await p.evaluate(async (t) => { const url = await window.frame(t); const T = globalThis, V = (x, y, z) => new T.THREE_.Vector3(x, y, z), head = T.wpos(T.sat, 'Head'), fc = head.clone().add(V(0, 0, -0.1));
      const proj = (v) => { const q = v.clone().project(T.cam); return [(q.x * 0.5 + 0.5) * 540, (-q.y * 0.5 + 0.5) * 960]; };
      const quad = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, c]) => proj(fc.clone().add(V(0, 0.2 * a, 0.2 * c)))); return { url, quad, cheek: proj(fc.clone().add(V(0.0, -0.04, 0.0))), neck: proj(head.clone().add(V(0, 0, 0.17))) }; }, t);
    fs.writeFileSync(`${pre}_${t}.jpg`, Buffer.from(r.url.split(',')[1], 'base64')); out[t] = r; }
  await b.close(); fs.writeFileSync(`${pre}.json`, JSON.stringify(out)); })();

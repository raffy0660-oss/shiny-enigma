// node tools/tangan/ep4close.js <page> <out_prefix> "<label:t:who:dist:side:fov>,..."  close-up kamera bebas pada telapak tokoh `who` (sat|ucup|rey|adit|budi|mawar), dist m, sisi kamera (f|l|r|u)
const { launch } = require('../../scripts/launch.js'); const fs = require('fs');
(async () => { const [page, pre, list] = process.argv.slice(2); const b = await launch(); const p = await b.newPage(); p.on('pageerror', (e) => console.log('PAGEERROR', e.message));
  await p.goto(`http://127.0.0.1:${process.env.PORT || 8771}/${page}?w=720&h=1280&t=0&raw=1&cam=0,2,5,0,1,0,40`); await p.waitForFunction(() => window.DONE === true, null, { timeout: 600000 });
  for (const it of list.split(',')) { const [name, t, who, dist = 0.6, side = 'f', fov = 30] = it.split(':');
    const pos = await p.evaluate(async ([t, who, dist, side, fov]) => { await window.frame(+t); const C = globalThis[who], P = ['R_', 'L_'].map((s) => globalThis.wpos(C, s + 'Palm')); const c = P[0].clone().add(P[1]).multiplyScalar(0.5); const sep = P[0].distanceTo(P[1]); const d = Math.max(+dist, sep * 1.8);
      const o = { f: [0, 0.25, 1], l: [1, 0.3, 0.3], r: [-1, 0.3, 0.3], u: [0, 1, 0.5], b: [0, 0.2, -1] }[side]; const v = new globalThis.THREE_.Vector3(...o).normalize().multiplyScalar(d); return [c.x + v.x, c.y + v.y, c.z + v.z, c.x, c.y, c.z, +fov]; }, [t, who, dist, side, fov]);
    await p.goto(`http://127.0.0.1:${process.env.PORT || 8771}/${page}?w=720&h=1280&t=0&raw=1&cam=${pos.join(',')}`); await p.waitForFunction(() => window.DONE === true, null, { timeout: 600000 });
    const url = await p.evaluate((t) => window.frame(t), +t); fs.writeFileSync(`${pre}_${name}.jpg`, Buffer.from(url.split(',')[1], 'base64')); console.log(name, pos.map((x) => +x.toFixed(2)).join(',')); }
  await b.close(); })().catch((e) => { console.error('FAIL', e.message); process.exit(1); });

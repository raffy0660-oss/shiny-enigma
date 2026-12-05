// node shots.js "name|t|query extra;name2|t|extra" outdir  (one page load)
const { launch } = require('../../scripts/launch.js'); const fs = require('fs');
(async () => { const [list, dir, base = 'w=540&h=960'] = process.argv.slice(2); fs.mkdirSync(dir, { recursive: true }); const b = await launch(); const p = await b.newPage();
  p.on('pageerror', (e) => console.log('PAGEERROR', e.message.slice(0, 300)));
  await p.goto(`http://127.0.0.1:8771/ep4_p3.html?${base}&t=0`); await p.waitForFunction(() => window.DONE === true, null, { timeout: 400000 });
  for (const it of list.split(';')) { const [name, t, cam] = it.split('|'); const t0 = Date.now();
    const u = await p.evaluate(([t, cam]) => { globalThis.CAMOVR3 = cam ? cam.split(",").map(Number) : null; return window.frame(+t); }, [t, cam || ""]); fs.writeFileSync(`${dir}/${name}.jpg`, Buffer.from(u.split(',')[1], 'base64')); console.log(name, t, ((Date.now() - t0) / 1000).toFixed(1) + 's'); }
  await b.close(); })();

// node scripts/wf_final.js : 1080x1920, satu halaman. Render t=3,9,15,21, lalu t=3 lagi; cetak waktu per frame + md5 (determinisme).
const { launch } = require('./launch.js'); const fs = require('fs'); const crypto = require('crypto');
(async () => { const b = await launch(); const p = await b.newPage(); p.on('pageerror', (e) => console.log('PAGEERROR', e.message));
  await p.goto(`http://127.0.0.1:${process.env.PORT || 8771}/ep4_wf.html?w=1080&h=1920&t=0`); await p.waitForFunction(() => window.DONE === true, null, { timeout: 900000 });
  const md = {}; for (const [t, name] of [[3, 'a'], [9, 'b'], [15, 'c'], [21, 'd'], [3, 'a2'], [21, 'd2']]) { const t0 = Date.now(); const u = await p.evaluate((t) => window.frame(t), t); const dt = (Date.now() - t0) / 1000;
    const buf = Buffer.from(u.split(',')[1], 'base64'); fs.writeFileSync(`out/wf/F_${name}.jpg`, buf); md[name] = crypto.createHash('md5').update(buf).digest('hex'); console.log(name, 't=' + t, dt.toFixed(1) + ' s', md[name]); }
  console.log('determinisme a==a2', md.a === md.a2, ' d==d2', md.d === md.d2); await b.close(); })();

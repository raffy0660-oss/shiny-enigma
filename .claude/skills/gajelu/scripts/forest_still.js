// node scripts/forest_still.js "w=540&h=960" "1,2,3,4,5,6" [prefix]  : satu browser, satu halaman ep4_forest.html; simpan still + waktu per frame + galat konsol.
const { launch } = require('./launch.js'); const fs = require('fs'); const crypto = require('crypto');
(async () => { const [q = 'w=540&h=960', list = '1,2,3,4,5,6', pre = 'out/forest/f'] = process.argv.slice(2); const b = await launch(); const p = await b.newPage();
  p.on('pageerror', (e) => console.log('PAGEERROR', e.stack.slice(0,900))); p.on('console', (m) => { const t = m.type(); if (true) console.log(t.toUpperCase(), m.text().slice(0, 1200)); });
  const t0 = Date.now(); await p.goto(`http://127.0.0.1:${process.env.PORT || 8771}/ep4_forest.html?${q}`); await p.waitForFunction(() => window.DONE === true, null, { timeout: 900000 });
  console.log('load', ((Date.now() - t0) / 1000).toFixed(1), 's build', (await p.evaluate(() => window.__R.BUILD_S)).toFixed(1), 's', JSON.stringify(await p.evaluate(() => ({ tris: window.F.stats().total, f: window.F.stats().forest }))));
  for (const s of list.split(',')) { const [k, tt] = s.split(':'); const t1 = Date.now(); const u = await p.evaluate(([t, k]) => window.frame(t, k), [+(tt || 0), +k]); const dt = (Date.now() - t1) / 1000;
    const buf = Buffer.from(u.split(',')[1], 'base64'); fs.writeFileSync(`${pre}${k}${tt ? '_' + tt : ''}.jpg`, buf); console.log('md5', crypto.createHash('md5').update(buf).digest('hex').slice(0, 10)); console.log('still', k, tt || '', dt.toFixed(1) + ' s', JSON.stringify(await p.evaluate(() => window.TOD))); }
  await b.close(); })().catch((e) => { console.error('FAIL', e.message); process.exit(1); });

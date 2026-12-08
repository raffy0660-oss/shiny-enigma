// node scripts/wf_dbg.js "<query>" [out.jpg] : buka ep4_wf.html SATU kali, cetak semua console error/warning (galat GLSL), simpan frame.
const { launch } = require('./launch.js'); const fs = require('fs');
(async () => { const [q = 'w=540&h=960&t=3', out = 'out/wf/dbg.jpg'] = process.argv.slice(2); const b = await launch(); const p = await b.newPage();
  p.on('pageerror', (e) => console.log('PAGEERROR', e.message)); p.on('console', (m) => { const t = m.type(); if (t === 'error' || t === 'warning') console.log(t.toUpperCase(), m.text().slice(0, 1500)); });
  await p.goto(`http://127.0.0.1:${process.env.PORT || 8771}/ep4_wf.html?${q}`); await p.waitForFunction(() => window.DONE === true, null, { timeout: 600000 });
  const url = await p.evaluate((t) => window.frame(t), +(new URLSearchParams(q).get('t') || 0)); fs.writeFileSync(out, Buffer.from(url.split(',')[1], 'base64')); await b.close(); })().catch((e) => { console.error('FAIL', e.message); process.exit(1); });

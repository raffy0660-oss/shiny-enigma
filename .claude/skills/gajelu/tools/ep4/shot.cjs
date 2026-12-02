// Foto uji properti ep4: node tools/ep4/shot.cjs <sheet> <out.jpg> [query]   (SATU halaman; pastikan tidak ada browser lain)
const { launch } = require('/root/gajelu/scripts/launch.js'); const fs = require('fs');
(async () => { const b = await launch(); const p = await b.newPage(); p.on('pageerror', e => console.log('pageerror', e.message)); p.on('console', m => { const t = m.text(); if (!/GPU stall|ReadPixels/.test(t)) console.log('con', t.slice(0, 300)); });
 await p.goto(`http://127.0.0.1:8771/ep4_props.html?sheet=${process.argv[2]}&${process.argv[4] || ''}`); await p.waitForFunction(() => window.DONE === true, null, { timeout: 600000 });
 console.log(JSON.stringify(await p.evaluate(() => window.INFO))); const u = await p.evaluate(() => window.OUT); fs.writeFileSync(process.argv[3], Buffer.from(u.split(',')[1], 'base64')); await b.close(); })().catch(e => { console.error('FAIL', e.message); process.exit(1); });

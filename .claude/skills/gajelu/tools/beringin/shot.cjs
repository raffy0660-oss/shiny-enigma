const { launch } = require('/root/gajelu/scripts/launch.js'); const fs = require('fs');
(async () => { const b = await launch(); const p = await b.newPage(); p.on('pageerror', e => console.log('pageerror', e.message)); p.on('console', m => console.log('con', m.text()));
 await p.goto(`http://127.0.0.1:8771/beringin_uji.html?${process.argv[3]||''}`); await p.waitForFunction(() => window.DONE === true, null, { timeout: 600000 });
 console.log(JSON.stringify(await p.evaluate(() => window.INFO))); const u = await p.evaluate(() => window.OUT); fs.writeFileSync(process.argv[2], Buffer.from(u.split(',')[1], 'base64')); await b.close(); })().catch(e => { console.error('FAIL', e.message); process.exit(1); });

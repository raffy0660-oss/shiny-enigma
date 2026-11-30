// node rigrun.js <root> "<query>" <out.jpg> <out.json>
const { launch } = require(process.argv[2] + '/scripts/launch.js'); const fs = require('fs');
(async () => { const [root, q, oj, oj2] = process.argv.slice(2); const b = await launch(); const p = await b.newPage(); p.on('pageerror', (e) => console.log('pageerror', e.message)); p.on('console', (m) => { if (m.type() === 'error') console.log('console', m.text()); });
  await p.goto('http://127.0.0.1:8770/rigview.html?' + q); await p.waitForFunction(() => window.DONE === true, null, { timeout: 900000 });
  const [u, rep] = await p.evaluate(() => [window.OUT, window.REPORT]); fs.writeFileSync(oj, Buffer.from(u.split(',')[1], 'base64')); fs.writeFileSync(oj2, JSON.stringify(rep, null, 1)); await b.close(); })().catch((e) => { console.error('FAIL', e.message); process.exit(1); });

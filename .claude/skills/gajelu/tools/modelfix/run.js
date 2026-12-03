// node tools/modelfix/run.js "<query>" out.jpg  (halaman web/modelfix.html; PORT default 8771)
const { launch } = require('../../scripts/launch.js'); const fs = require('fs');
(async () => { const [q, o] = process.argv.slice(2); const b = await launch(); const p = await b.newPage(); p.on('pageerror', (e) => console.log('pageerror', e.message)); p.on('console', (m) => { if (m.type() === 'error') console.log('console', m.text()); });
  await p.goto(`http://127.0.0.1:${process.env.PORT || 8771}/modelfix.html?` + q); await p.waitForFunction(() => window.DONE === true, null, { timeout: 600000 });
  const u = await p.evaluate(() => window.OUT); fs.writeFileSync(o, Buffer.from(u.split(',')[1], 'base64')); await b.close(); })().catch((e) => { console.error('FAIL', e.message); process.exit(1); });

// node tools/ep2/getout.js "<page.html?query>" out.jpg   -> saves window.OUT (data URL) of pages that draw a contact sheet
const { launch } = require('../../scripts/launch.js'); const fs = require('fs');
(async () => { const [page, out] = process.argv.slice(2); const b = await launch(); const p = await b.newPage(); p.on('pageerror', (e) => console.log('pageerror', e.message)); p.on('console', (m) => { if (m.type() === 'error') console.log('console', m.text()); });
  await p.goto(`http://127.0.0.1:${process.env.PORT || 8770}/${page}`); await p.waitForFunction(() => window.DONE === true, null, { timeout: 600000 });
  const url = await p.evaluate(() => window.OUT); fs.writeFileSync(out, Buffer.from(url.split(',')[1], 'base64')); await b.close(); })().catch((e) => { console.error('FAIL', e.message); process.exit(1); });

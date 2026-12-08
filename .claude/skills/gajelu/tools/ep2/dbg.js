// node tools/ep2/dbg.js page.html "query" [seconds]  -> prints console/pageerror/failed requests until DONE or timeout
const { launch } = require('../../scripts/launch.js');
(async () => { const [page, q = '', sec = '120'] = process.argv.slice(2); const b = await launch(); const p = await b.newPage(); const T = Date.now(), ts = () => ((Date.now() - T) / 1000).toFixed(1);
  p.on('pageerror', (e) => console.log(ts(), 'PAGEERROR', e.message)); p.on('console', (m) => console.log(ts(), m.type(), m.text().slice(0, 300))); p.on('requestfailed', (r) => console.log(ts(), 'REQFAIL', r.url()));
  p.on('response', (r) => { if (r.status() >= 400) console.log(ts(), 'HTTP', r.status(), r.url()); });
  await p.goto(`http://127.0.0.1:${process.env.PORT || 8770}/${page}?${q}`);
  try { await p.waitForFunction(() => window.DONE === true, null, { timeout: +sec * 1000 }); console.log(ts(), 'DONE'); } catch (e) { console.log(ts(), 'TIMEOUT'); }
  await b.close(); })();

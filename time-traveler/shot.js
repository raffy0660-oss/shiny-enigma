// usage: node shot.js out.png "mode=char&angle=0" [w h]
const { chromium } = require('playwright');
(async () => {
  const [out, qs, w = 1280, h = 720] = process.argv.slice(2);
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: +w, height: +h } });
  const errs = [];
  p.on('pageerror', e => errs.push('PAGEERR ' + e.message));
  p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.type() + ' ' + m.text()); });
  await p.goto(`http://localhost:8123/index.html?${qs}&w=${w}&h=${h}`);
  try { await p.waitForFunction('window.__done === true', null, { timeout: 60000 }); } catch (e) { errs.push('TIMEOUT'); }
  await p.screenshot({ path: out });
  await b.close();
  if (errs.length) console.log(errs.slice(0, 8).join('\n'));
  else console.log('ok', out);
})();

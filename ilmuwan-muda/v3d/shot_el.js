const { chromium } = require('playwright');
(async () => {
  const [,, url, out, w, h, sel] = process.argv;
  const b = await chromium.launch({ args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: +w, height: +h } });
  p.on('pageerror', e => console.log('ERR', e.message));
  await p.goto(url); await p.waitForTimeout(400);
  if (sel) await p.waitForFunction('window.__ready', null, { timeout: 90000 });
  await p.screenshot({ path: out });
  await b.close();
})();

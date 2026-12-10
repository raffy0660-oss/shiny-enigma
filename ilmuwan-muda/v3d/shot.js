const { chromium } = require('playwright');
(async () => {
  const [,, url, out, scale] = process.argv;
  const b = await chromium.launch({ args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 900, height: 1600 } });
  p.on('console', m => console.log('console:', m.text())); p.on('pageerror', e => console.log('ERR', e.message));
  await p.goto(url + '?s=' + (scale || 1));
  await p.waitForFunction('window.__ready', null, { timeout: 90000 });
  await p.locator('canvas').screenshot({ path: out });
  await b.close();
})();

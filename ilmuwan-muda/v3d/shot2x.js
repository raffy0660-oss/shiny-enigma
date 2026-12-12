const { chromium } = require('playwright');
(async () => {
  const [,, url, out, scale] = process.argv;
  const b = await chromium.launch({ args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: +(scale || 1) });
  p.on('pageerror', e => console.log('ERR', e.message));
  await p.goto(url);
  await p.waitForFunction('window.__ready', null, { timeout: 180000 });
  await p.waitForTimeout(500);
  await p.screenshot({ path: out });
  await b.close();
})();

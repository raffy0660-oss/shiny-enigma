const { chromium } = require('playwright');
(async () => {
  const [,, outDir, n] = process.argv; const N = +n;
  const b = await chromium.launch({ args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  for (let i = 0; i < N; i++) {
    const a = -25 * Math.cos(Math.PI * 2 * i / N);            // smooth ease left -> right -> left
    await p.goto(`http://localhost:8765/lab5.html?a=${a.toFixed(3)}`);
    await p.waitForFunction('window.__ready', null, { timeout: 120000 });
    await p.screenshot({ path: `${outDir}/f_${String(i).padStart(3, '0')}.png` });
  }
  await b.close();
})();

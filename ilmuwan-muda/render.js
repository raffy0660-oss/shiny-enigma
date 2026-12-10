const { chromium } = require('playwright');
const fs = require('fs');
(async () => {
  const [,, svg, out, scale] = process.argv;
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 900, height: 1600 }, deviceScaleFactor: Number(scale||1) });
  await p.setContent(`<body style="margin:0">${fs.readFileSync(svg,'utf8')}</body>`);
  await p.screenshot({ path: out });
  await b.close();
})();

// node tools/iman/dbg.cjs "<page?query>" [ms]  -> cetak galat konsol/halaman lalu keluar
const { launch } = require('../../scripts/launch.js');
(async () => { const b = await launch(); const p = await b.newPage(); p.on('pageerror', (e) => console.log('PAGEERROR', e.message, (e.stack||'').split('\n').slice(0,4).join(' | '))); p.on('console', (m) => { if (['error','warning'].includes(m.type())) console.log('console.'+m.type(), m.text().slice(0,300)); });
  await p.goto(`http://127.0.0.1:${process.env.PORT || 8771}/${process.argv[2]}`); try { await p.waitForFunction(() => window.DONE === true, null, { timeout: +(process.argv[3] || 60000) }); console.log('DONE'); } catch (e) { console.log('TIMEOUT'); } await b.close(); })();

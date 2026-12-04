// node tools/ep4/outline_shots.js <page.html> "<query>" "<t[:still],...>" <prefix> [reps=3] [mode=ab|on|off|dbg]
// SATU browser, SATU halaman: tiap waktu dirender OFF lalu ON (OUTLINE.setEnabled) -> <prefix>_<k>_off.jpg / _on.jpg ; waktu per frame (median reps, berselang-seling OFF/ON) dicetak.
// Halaman harus dibuka dengan ?outline=1 di query. mode=dbg: simpan mask garis (odbg) -> _dbg.jpg
const { launch } = require('../../scripts/launch.js'); const fs = require('fs'); const crypto = require('crypto');
(async () => { const [page, q, list, pre, reps = '3', mode = 'ab'] = process.argv.slice(2); const b = await launch(); const p = await b.newPage();
  p.on('pageerror', (e) => console.log('PAGEERROR', e.stack.slice(0, 800))); p.on('console', (m) => { if (['error', 'warning'].includes(m.type())) console.log(m.type().toUpperCase(), m.text().slice(0, 400)); });
  const t0 = Date.now(); await p.goto(`http://127.0.0.1:${process.env.PORT || 8771}/${page}?${q}`); await p.waitForFunction(() => window.DONE === true, null, { timeout: 900000 }); console.log('load', ((Date.now() - t0) / 1000).toFixed(1), 's');
  const med = (a) => a.slice().sort((x, y) => x - y)[Math.floor(a.length / 2)];
  const run = async (tt, st, on) => { await p.evaluate((on) => window.OUTLINE.setEnabled(on), on); const t1 = Date.now(); const u = await p.evaluate(([t, s]) => window.frame(t, s), [tt, st]); return { dt: (Date.now() - t1) / 1000, buf: Buffer.from(u.split(',')[1], 'base64') }; };
  for (const s of list.split(',')) { const [a, b2] = s.split(':'); const tt = b2 !== undefined ? +b2 || 0 : +a, st = b2 !== undefined ? +a : 0, k = s.replace(':', '_'); const dOff = [], dOn = [];
    await run(tt, st, true); await run(tt, st, false);
    let off, on; for (let i = 0; i < +reps; i++) { off = await run(tt, st, false); dOff.push(off.dt); on = await run(tt, st, true); dOn.push(on.dt); }
    fs.writeFileSync(`${pre}_${k}_off.jpg`, off.buf); fs.writeFileSync(`${pre}_${k}_on.jpg`, on.buf);
    const gb = await p.evaluate(() => JSON.stringify(window.OUTLINE.stat));
    console.log(`t=${s} off ${med(dOff).toFixed(2)} s  on ${med(dOn).toFixed(2)} s  (+${(med(dOn) - med(dOff)).toFixed(2)} s)  gbuf ${gb}  md5on ${crypto.createHash('md5').update(on.buf).digest('hex').slice(0, 8)}`);
    if (mode === 'dbg') { await p.evaluate(() => { window.OUTLINE.uni.uDbg.value = 1; }); const d = await run(tt, st, true); fs.writeFileSync(`${pre}_${k}_dbg.jpg`, d.buf); await p.evaluate(() => { window.OUTLINE.uni.uDbg.value = 0; }); } }
  await b.close(); })().catch((e) => { console.error('FAIL', e.message); process.exit(1); });

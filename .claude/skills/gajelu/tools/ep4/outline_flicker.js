// node tools/ep4/outline_flicker.js <page.html> "<query>" <t0> <nframes> <prefix> [still=0] [timingReps=5]
// Satu browser: (1) n frame berurutan 1/24 s (OFF, ON, mask garis) -> <prefix>_<i>_{off,on,dbg}.jpg untuk analisa kedip; (2) waktu per frame: wall + CPU (seluruh pohon proses browser, /proc) OFF vs ON vs ON(+GTAO sendiri).
const { launch } = require('../../scripts/launch.js'); const fs = require('fs');
const tree = (root) => { const kids = {}; for (const d of fs.readdirSync('/proc')) if (/^\d+$/.test(d)) { try { const s = fs.readFileSync(`/proc/${d}/stat`, 'utf8'); const r = s.slice(s.lastIndexOf(')') + 2).split(' '); (kids[+r[1]] = kids[+r[1]] || []).push([+d, +r[11] + +r[12]]); } catch (e) {} } return kids; };
const cpu = (root) => { const kids = tree(root); let sum = 0; const walk = (pid) => { for (const [c, t] of kids[pid] || []) { sum += t; walk(c); } }; try { const s = fs.readFileSync(`/proc/${root}/stat`, 'utf8'); const r = s.slice(s.lastIndexOf(')') + 2).split(' '); sum += +r[11] + +r[12]; } catch (e) {} walk(root); return sum / 100; };
(async () => { const [page, q, t0, nf, pre, still = '0', reps = '5'] = process.argv.slice(2); const b = await launch(); const p = await b.newPage(); const pid = process.pid;
  p.on('pageerror', (e) => console.log('PAGEERROR', e.stack.slice(0, 800)));
  await p.goto(`http://127.0.0.1:${process.env.PORT || 8771}/${page}?${q}`); await p.waitForFunction(() => window.DONE === true, null, { timeout: 900000 });
  const fr = async (t) => { const u = await p.evaluate(([t, s]) => window.frame(t, s), [t, +still]); return Buffer.from(u.split(',')[1], 'base64'); };
  const set = (on, feed) => p.evaluate(([on, feed]) => window.OUTLINE.setEnabled(on, feed), [on, feed]);
  await set(true, true); await fr(+t0); await set(false); await fr(+t0);
  for (let i = 0; i < +nf; i++) { const t = +t0 + i / 24; await set(false); fs.writeFileSync(`${pre}_${i}_off.jpg`, await fr(t)); await set(true, true); fs.writeFileSync(`${pre}_${i}_on.jpg`, await fr(t));
    await p.evaluate(() => { window.OUTLINE.uni.uDbg.value = 1; }); fs.writeFileSync(`${pre}_${i}_dbg.jpg`, await fr(t)); await p.evaluate(() => { window.OUTLINE.uni.uDbg.value = 0; }); }
  const med = (a) => a.slice().sort((x, y) => x - y)[Math.floor(a.length / 2)]; const modes = { off: [false], on: [true, true], on_ownAO: [true, false] }; const R = { off: [], on: [], on_ownAO: [] }, C = { off: [], on: [], on_ownAO: [] };
  for (let i = 0; i < +reps; i++) for (const [k, a] of Object.entries(modes)) { await set(...a); const c0 = pid ? cpu(pid) : 0, w0 = Date.now(); await fr(+t0 + (i % 3) / 24); R[k].push((Date.now() - w0) / 1000); C[k].push(pid ? cpu(pid) - c0 : 0); }
  for (const k of Object.keys(modes)) console.log(`TIMING ${k}: wall median ${med(R[k]).toFixed(2)} s  cpu median ${med(C[k]).toFixed(2)} s  (wall ${R[k].map((x) => x.toFixed(1)).join(' ')})`);
  await b.close(); })().catch((e) => { console.error('FAIL', e.message); process.exit(1); });

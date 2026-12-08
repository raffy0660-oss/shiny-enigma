// Daemon: memuat halaman SEKALI, lalu menjalankan perintah dari <dir>/cmd_<n>.json: {frames:[t,..], prefix:'out/x', cam:[x,y,z,tx,ty,tz,fov]|null} atau {eval:'js'}; hasil -> <dir>/res_<n>.json
// Pakai: PORT=8771 node tools/terkenal/rpc.cjs <halaman.html> "<query>" <dir>
const { launch } = require('/root/gajelu/scripts/launch.js'); const fs = require('fs');
(async () => { const [page, q = 'w=540&h=960', dir = '/tmp/rpc'] = process.argv.slice(2); fs.mkdirSync(dir, { recursive: true }); for (const f of fs.readdirSync(dir)) fs.unlinkSync(dir + '/' + f);
  const b = await launch(); const p = await b.newPage(); p.on('pageerror', (e) => console.log('pageerror', e.message.slice(0, 400))); p.on('crash', () => { console.log('CRASH'); process.exit(2); });
  await p.goto(`http://127.0.0.1:${process.env.PORT || 8771}/${page}?${q}`); await p.waitForFunction(() => window.DONE === true, null, { timeout: 900000 }); fs.writeFileSync(dir + '/ready', String(Date.now())); console.log('ready');
  let n = 1; for (;;) { const f = `${dir}/cmd_${n}.json`; if (!fs.existsSync(f)) { await new Promise((r) => setTimeout(r, 250)); continue; }
    await new Promise((r) => setTimeout(r, 120)); const c = JSON.parse(fs.readFileSync(f, 'utf8')), res = { n, files: [], errors: [] };
    try { if (c.quit) { await b.close(); process.exit(0); }
      await p.evaluate((cam) => { window.CAMOVR = cam || null; }, c.cam || null);
      if (c.eval) res.value = await p.evaluate(c.eval);
      for (const t of c.frames || []) { const T = Date.now(); const u = await p.evaluate((t) => window.frame(t), +t); const ff = `${c.prefix || 'out/r'}_${t}.${u.startsWith('data:image/png') ? 'png' : 'jpg'}`; fs.writeFileSync(ff, Buffer.from(u.split(',')[1], 'base64')); res.files.push(ff); }
      if (c.after) res.after = await p.evaluate(c.after);
    } catch (e) { res.errors.push(String(e.message).slice(0, 500)); }
    fs.writeFileSync(`${dir}/res_${n}.json`, JSON.stringify(res)); n++; } })().catch((e) => { console.error('FAIL', e.message); process.exit(1); });

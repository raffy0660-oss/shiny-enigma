// node chibi_test.js out.png '{"pose":{},"face":{}}' az,el,dist,fy ...
const { chromium } = require('playwright'); const fs = require('fs');
const NM = '/home/user/shiny-enigma/ilmuwan-muda/v3d/node_modules/three/', CH = '/home/user/shiny-enigma/ilmuwan-muda/v3d/char/';
const html = `<!DOCTYPE html><html><head><script type="importmap">{"imports":{"three":"https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.js","three/addons/":"https://cdn.jsdelivr.net/npm/three@0.187.0/examples/jsm/"}}</script></head><body style="margin:0;background:#222">
<canvas id="c" width="1500" height="700"></canvas><script type="module">
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { makeChibi } from 'http://local.test/chibi.js';
const r = new THREE.WebGLRenderer({ canvas: document.getElementById('c'), antialias: true }); r.setSize(1500, 700, false); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
const sc = new THREE.Scene(); sc.background = new THREE.Color(0x8c7a99);
sc.add(new THREE.HemisphereLight(0xdfe4ff, 0x8a7480, 0.85)); const sun = new THREE.DirectionalLight(0xfff0d8, 1.1); sun.position.set(-2.5, 4, 3.5); sun.castShadow = true; sun.shadow.bias = -.0004; sun.shadow.normalBias = .006; sun.shadow.mapSize.set(2048, 2048); sun.shadow.camera.left = -1.6; sun.shadow.camera.right = 1.6; sun.shadow.camera.top = 1.6; sun.shadow.camera.bottom = -1.6; sc.add(sun);
const rim = new THREE.DirectionalLight(0x70ece0, .3); rim.position.set(3, 2, -3); sc.add(rim);
const fl = new THREE.Mesh(new THREE.CircleGeometry(4, 48), new THREE.MeshToonMaterial({ color: 0x9d8aa8 })); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; sc.add(fl);
const ch = makeChibi({ THREE, RoundedBoxGeometry, mergeVertices }); sc.add(ch.group); window.__ch = ch;
window.shot = (cells, cfg) => { ch.setPose(cfg.pose || {}); if (cfg.nohat) ch.parts.hat.visible = false; ch.paintFace(cfg.face || {}); const oh = cfg.ortho || 0, cam = oh ? new THREE.OrthographicCamera(-oh, oh, oh, -oh, .05, 50) : new THREE.PerspectiveCamera(26, 1, .05, 50), n = cells.length, w = 1500 / n; r.setScissorTest(true);
  cells.forEach(([az, el, d, fy], i) => { const a = az * Math.PI / 180, e = el * Math.PI / 180; cam.position.set(Math.sin(a) * Math.cos(e) * d, fy + Math.sin(e) * d, Math.cos(a) * Math.cos(e) * d); cam.lookAt(0, fy, 0); if (oh) { cam.left = -oh * w / 700; cam.right = oh * w / 700; } else cam.aspect = w / 700; cam.updateProjectionMatrix(); r.setViewport(i * w, 0, w, 700); r.setScissor(i * w, 0, w, 700); r.render(sc, cam); }); };
window.__ready = true;
</script></body></html>`;
(async () => {
  const [out, cfg, ...cells] = process.argv.slice(2);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 1500, height: 700 } });
  p.on('console', m => { if (!/GPU stall/.test(m.text())) console.log('console:', m.text()); }); p.on('pageerror', e => console.log('pageerror:', e.message));
  await p.route('https://cdn.jsdelivr.net/npm/three@0.187.0/**', r => r.fulfill({ body: fs.readFileSync(NM + r.request().url().split('three@0.187.0/')[1]), contentType: 'text/javascript' }));
  await p.route('http://local.test/**', r => { const f = r.request().url().replace('http://local.test/', '').split('?')[0]; if (!f) return r.fulfill({ body: html, contentType: 'text/html' }); r.fulfill({ body: fs.readFileSync(CH + f), contentType: 'text/javascript' }); });
  await p.goto('http://local.test/', { waitUntil: 'commit' });
  await p.waitForFunction(() => window.__ready, null, { timeout: 120000 });
  await p.evaluate(([c, cf]) => window.shot(c, JSON.parse(cf)), [cells.map(s => s.split(',').map(Number)), cfg]);
  await p.waitForTimeout(400); await p.screenshot({ path: out }); await b.close();
})();

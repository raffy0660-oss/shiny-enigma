// node dino_preview2.js OUT.png  -> 4 dino baru (Triceratops bayi chibi, Raptor, Brachiosaurus, Pteranodon); kapsul putih = tinggi Rafi (~1.0)
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const NM = path.resolve(__dirname, '../../v3d/node_modules/three/'); const DINO = fs.readFileSync(path.join(__dirname, 'dino2.js'), 'utf8');
const HTML = `<!DOCTYPE html><html><body style="margin:0;background:#000"><canvas id=c width=1600 height=560></canvas><script type="importmap">{"imports":{"three":"https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.js"}}</script>
<script type="module">import * as THREE from 'three'; ${DINO}
const r=new THREE.WebGLRenderer({canvas:document.getElementById('c'),antialias:true,preserveDrawingBuffer:true}); r.setSize(1600,560,false); r.setScissorTest(true); r.shadowMap.enabled=true; r.toneMapping=THREE.ACESFilmicToneMapping; r.outputColorSpace=THREE.SRGBColorSpace;
const defs=[[makeTricerababy,[2.6,1.4,3.2],[0,.6,0],1.3],[makeRaptor,[4.2,1.9,4.6],[0,.9,0],1.2],[makeBrachio,[17,6,19],[0,3.8,0],1.8],[makePtera,[8,5,9],[0,0,0],1.0]];
defs.forEach(([fn,cp,la,ref],i)=>{ const sc=new THREE.Scene(); sc.background=new THREE.Color(0x4fb3aa); sc.add(new THREE.HemisphereLight(0xfff0e0,0x3a6a60,1.4)); const sun=new THREE.DirectionalLight(0xffe8d0,2.6); sun.position.set(5,10,6); sun.castShadow=true; sun.shadow.mapSize.set(1024,1024); Object.assign(sun.shadow.camera,{left:-12,right:12,top:12,bottom:-12,far:60}); sc.add(sun);
 const g=new THREE.Mesh(new THREE.CircleGeometry(30,48),new THREE.MeshToonMaterial({color:0x2f8a7a})); g.rotation.x=-Math.PI/2; g.receiveShadow=true; sc.add(g);
 const d=fn(THREE); if(fn===makePtera) d.root.position.y=3; sc.add(d.group); if(d.walk&&fn!==makePtera) d.walk(.9);
 const refm=new THREE.Mesh(new THREE.CapsuleGeometry(.16,.55,6,12),new THREE.MeshToonMaterial({color:0xf0f0f0})); refm.position.set(i===2?3.5:(i===3?0:1.1),.43+(i===3?0:0),i===3?-6:.9); sc.add(refm);
 const cam=new THREE.PerspectiveCamera(32,400/560,.1,200); cam.position.set(...cp); cam.lookAt(...la); r.setViewport(i*400,0,400,560); r.setScissor(i*400,0,400,560); r.render(sc,cam); });
window.__ok=true;</script></body></html>`;
(async () => { const [out = 'dino_new.png'] = process.argv.slice(2);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const p = await b.newPage({ viewport: { width: 1600, height: 560 } });
  p.on('pageerror', e => console.log('ERR', e.message)); p.on('console', m => m.type() === 'error' && console.log('CON', m.text()));
  await p.route('https://cdn.jsdelivr.net/npm/three@0.187.0/**', r => r.fulfill({ body: fs.readFileSync(path.join(NM, r.request().url().split('three@0.187.0/')[1])), contentType: 'text/javascript' }));
  await p.route('http://local.test/**', r => r.fulfill({ body: HTML, contentType: 'text/html' }));
  await p.goto('http://local.test/', { waitUntil: 'load' }); await p.waitForFunction(() => window.__ok, null, { timeout: 60000 }); await p.locator('#c').screenshot({ path: out }); await b.close(); })();

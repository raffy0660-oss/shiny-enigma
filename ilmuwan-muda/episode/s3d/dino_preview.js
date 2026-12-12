// node dino_preview.js OUT.png [pose=idle|roar|walk]  -> 3 sudut pandang T. rex (preview model)
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const NM = path.resolve(__dirname, '../../v3d/node_modules/three/'); const DINO = fs.readFileSync(path.join(__dirname, 'dino.js'), 'utf8');
const HTML = `<!DOCTYPE html><html><body style="margin:0;background:#000"><canvas id=c width=1500 height=560></canvas><script type="importmap">{"imports":{"three":"https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.js"}}</script>
<script type="module">import * as THREE from 'three'; ${DINO}
const q=new URLSearchParams(location.search), pose=q.get('pose')||'idle';
const r=new THREE.WebGLRenderer({canvas:document.getElementById('c'),antialias:true,preserveDrawingBuffer:true}); r.setSize(1500,560,false); r.setScissorTest(true); r.shadowMap.enabled=true;
r.toneMapping=THREE.ACESFilmicToneMapping; r.outputColorSpace=THREE.SRGBColorSpace;
const sc=new THREE.Scene(); sc.background=new THREE.Color(0x4fb3aa);
sc.add(new THREE.HemisphereLight(0xfff0e0,0x3a6a60,1.4)); const sun=new THREE.DirectionalLight(0xffe8d0,2.6); sun.position.set(3,6,4); sun.castShadow=true; sun.shadow.mapSize.set(1024,1024); Object.assign(sun.shadow.camera,{left:-8,right:8,top:8,bottom:-8}); sc.add(sun);
const gnd=new THREE.Mesh(new THREE.CircleGeometry(6,48),new THREE.MeshToonMaterial({color:0x2f8a7a})); gnd.rotation.x=-Math.PI/2; gnd.receiveShadow=true; sc.add(gnd);
const rex=(q.get('style')==='real'?makeTRexReal:makeTRex)(THREE); sc.add(rex.group);
if(pose==='roar'){rex.setJaw(1);rex.look(0,-8);rex.root.rotation.x=-.08;} if(pose==='walk'){rex.walk(1.2);}
/* tolok ukur: kapsul setinggi Rafi chibi (~1.0) di samping */
const ref=new THREE.Mesh(new THREE.CapsuleGeometry(.16,.55,6,12),new THREE.MeshToonMaterial({color:0xf0f0f0})); ref.position.set(1.6,.43,.6); sc.add(ref);
const cam=new THREE.PerspectiveCamera(32,500/560,.1,100), views=(q.get('style')==='real')?[[9,4,10],[14,3,.5],[-8,5,-10]]:[[6.5,2.6,7.5],[10.5,2,0.5],[-6,3,-8]];
views.forEach((v,i)=>{cam.position.set(...v); cam.lookAt(0,(q.get('style')==='real')?2.2:1.2,.2); r.setViewport(i*500,0,500,560); r.setScissor(i*500,0,500,560); r.render(sc,cam);});
window.__ok=true;</script></body></html>`;
(async () => {
  const [out = 'dino.png', pose = 'idle', style = 'chibi'] = process.argv.slice(2);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const p = await b.newPage({ viewport: { width: 1500, height: 560 } });
  p.on('pageerror', e => console.log('ERR', e.message)); p.on('console', m => m.type() === 'error' && console.log('CON', m.text()));
  await p.route('https://cdn.jsdelivr.net/npm/three@0.187.0/**', r => r.fulfill({ body: fs.readFileSync(path.join(NM, r.request().url().split('three@0.187.0/')[1])), contentType: 'text/javascript' }));
  await p.route('http://local.test/**', r => r.fulfill({ body: HTML, contentType: 'text/html' }));
  await p.goto('http://local.test/?pose=' + pose + '&style=' + style, { waitUntil: 'load' }); await p.waitForFunction(() => window.__ok, null, { timeout: 60000 });
  await p.locator('#c').screenshot({ path: out }); await b.close();
})();

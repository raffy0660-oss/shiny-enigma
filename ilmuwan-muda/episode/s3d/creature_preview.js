// node creature_preview.js OUT.png FN [pose]  -> 3 sudut + close-up kepala, lighting PBR (RoomEnvironment) + matahari
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const NM = path.resolve(__dirname, '../../v3d/node_modules/three/'); const SRC = fs.readFileSync(path.join(__dirname, 'creature.js'), 'utf8');
const [out = 'c.png', FN = 'makeRexHQ', pose = 'idle'] = process.argv.slice(2);
const HTML = `<!DOCTYPE html><html><body style="margin:0;background:#000"><canvas id=c width=1600 height=600></canvas><script type="importmap">{"imports":{"three":"https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.js","three/addons/":"https://cdn.jsdelivr.net/npm/three@0.187.0/examples/jsm/"}}</script>
<script type="module">import * as THREE from 'three'; import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'; ${SRC}
const r=new THREE.WebGLRenderer({canvas:document.getElementById('c'),antialias:true,preserveDrawingBuffer:true}); r.setSize(1600,600,false); r.setScissorTest(true); r.shadowMap.enabled=true; r.shadowMap.type=THREE.VSMShadowMap; r.toneMapping=THREE.ACESFilmicToneMapping; r.toneMappingExposure=1.0; r.outputColorSpace=THREE.SRGBColorSpace;
const sc=new THREE.Scene(); const pm=new THREE.PMREMGenerator(r); sc.environment=pm.fromScene(new RoomEnvironment(),.04).texture; sc.environmentIntensity=.55; sc.background=new THREE.Color(0x9fc9c2); sc.fog=new THREE.Fog(0x9fc9c2,30,80);
sc.add(new THREE.HemisphereLight(0xdfefff,0x4a5a30,.7)); const sun=new THREE.DirectionalLight(0xfff0d8,3.2); sun.position.set(6,10,7); sun.castShadow=true; sun.shadow.mapSize.set(2048,2048); sun.shadow.radius=4; Object.assign(sun.shadow.camera,{left:-9,right:9,top:9,bottom:-9,far:40}); sun.shadow.bias=-.0004; sc.add(sun);
const rim=new THREE.DirectionalLight(0xbfe6ff,1.5); rim.position.set(-6,5,-8); sc.add(rim);
const g=new THREE.Mesh(new THREE.CircleGeometry(40,64),new THREE.MeshStandardMaterial({color:0x5d6b38,roughness:1})); g.rotation.x=-Math.PI/2; g.receiveShadow=true; sc.add(g);
const d=${FN}(THREE); sc.add(d.group); const pose='${pose}'; if(pose==='dbg'){d.body.visible=false;} if(pose==='heroR'){d.setJaw(.8); d.look(15,-10); d.lids&&d.lids(.05,.05); d.brows&&d.brows(1);} if(pose==='hero'){d.walk(1.0,.8); d.look(-12,4); d.lids&&d.lids(.32,.12);} if(pose==='roar'){d.setJaw(1); d.look(10,-14);} if(pose==='walk'){d.walk(1.3,1);}
const ref=new THREE.Mesh(new THREE.CapsuleGeometry(.16,.55,6,12),new THREE.MeshStandardMaterial({color:0xf0f0f0})); ref.position.set(1.9,.43,1.2); ref.castShadow=true; sc.add(ref);
sc.updateMatrixWorld(true); const box=new THREE.Box3().setFromObject(d.group), c=box.getCenter(new THREE.Vector3()), sz=box.getSize(new THREE.Vector3()), R=Math.max(sz.x,sz.y,sz.z);
const hp=new THREE.Vector3(); d.head.getWorldPosition(hp);
const cam=new THREE.PerspectiveCamera(30,400/600,.1,300);
const views=(pose==='hero'||pose==='heroR')?[[c.x+R*1.05,c.y+R*.02,c.z+R*1.35,c.clone().add(new THREE.Vector3(0,.2,.4))],[hp.x+2.8,hp.y+.35,hp.z+3.6,hp.clone().add(new THREE.Vector3(0,-.2,.5))],[c.x+R*1.8,c.y+R*.15,c.z+R*.25,c],[c.x-R*1.3,c.y+R*.45,c.z-R*1.4,c]]:(pose==='front'||pose==='dbg')?[[hp.x+.3,hp.y+.4,hp.z+5,hp],[hp.x+3.5,hp.y+.6,hp.z+2.5,hp],[c.x+R*1.25,c.y+R*.3,c.z+R*1.45,c],[hp.x-2.4,hp.y+.8,hp.z+2,hp]]:[[c.x+R*1.25,c.y+R*.3,c.z+R*1.45,c],[c.x+R*2.0,c.y+R*.12,c.z+.2,c],[c.x-R*1.2,c.y+R*.5,c.z-R*1.4,c],[hp.x+2.4,hp.y+.5,hp.z+2.6,hp.clone().add(new THREE.Vector3(0,-.1,.8))]];
views.forEach(([x,y,z,t],i)=>{cam.position.set(x,y,z); cam.lookAt(t); r.setViewport(i*400,0,400,600); r.setScissor(i*400,0,400,600); r.render(sc,cam);}); window.__ok=true;</script></body></html>`;
(async () => { const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const p = await b.newPage({ viewport: { width: 1600, height: 600 } });
  p.on('pageerror', e => console.log('ERR', e.message)); p.on('console', m => m.type() === 'error' && console.log('CON', m.text()));
  await p.route('https://cdn.jsdelivr.net/npm/three@0.187.0/**', r => r.fulfill({ body: fs.readFileSync(path.join(NM, r.request().url().split('three@0.187.0/')[1])), contentType: 'text/javascript' }));
  await p.route('http://local.test/**', r => r.fulfill({ body: HTML, contentType: 'text/html' }));
  await p.goto('http://local.test/', { waitUntil: 'load' }); await p.waitForFunction(() => window.__ok, null, { timeout: 180000 }); await p.locator('#c').screenshot({ path: out }); await b.close(); })();

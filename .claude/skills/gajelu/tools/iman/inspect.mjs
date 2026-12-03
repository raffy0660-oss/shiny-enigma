import {NodeIO} from '@gltf-transform/core';
import {ALL_EXTENSIONS} from '@gltf-transform/extensions';
import {MeshoptDecoder} from 'meshoptimizer';
await MeshoptDecoder.ready;
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.decoder':MeshoptDecoder});
for(const f of process.argv.slice(2)){
const d=await io.read(f);const r=d.getRoot();
let t=0,v=0,bb=[1e9,1e9,1e9,-1e9,-1e9,-1e9];
for(const m of r.listMeshes())for(const p of m.listPrimitives()){t+=(p.getIndices()?p.getIndices().getCount():p.getAttribute('POSITION').getCount())/3;const P=p.getAttribute('POSITION');v+=P.getCount();const mn=P.getMin([]),mx=P.getMax([]);for(let i=0;i<3;i++){bb[i]=Math.min(bb[i],mn[i]);bb[3+i]=Math.max(bb[3+i],mx[i])}}
console.log(f.split('/').pop(),'meshes',r.listMeshes().length,'tris',t,'verts',v,'skins',r.listSkins().length,'joints',r.listSkins().map(s=>s.listJoints().length),'anims',r.listAnimations().length,'nodes',r.listNodes().length);
console.log(' bbox',bb.map(x=>+x.toFixed(3)).join(','),'ext',r.listExtensionsUsed().map(e=>e.extensionName).join(','));
console.log(' tex',r.listTextures().map(x=>x.getMimeType()+':'+(x.getSize()||[]).join('x')+':'+x.getImage().length).join(' | '));
const sk=r.listSkins()[0];if(sk)console.log(' joints',sk.listJoints().slice(0,12).map(j=>j.getName()).join(','));
console.log(' nodes',r.listNodes().slice(0,6).map(n=>n.getName()+(n.getScale().some(s=>s!=1)?'S'+n.getScale():'')+(n.getRotation().some((x,i)=>x!=[0,0,0,1][i])?'R'+n.getRotation().map(x=>+x.toFixed(2)):'')).join(','));
}

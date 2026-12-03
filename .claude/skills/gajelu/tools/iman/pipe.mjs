// Tripo mentah (tanpa rig, ~4.8 jt segitiga, 3 tekstur 4096) -> web/lo/<nama>.glb (~140 rb segitiga)
// urutan: weld -> simplify -> dequantize -> resize 1024 -> jpeg q88 -> prune.   pakai: node pipe.mjs in.glb out.glb [target=140000]
import {NodeIO} from '@gltf-transform/core';
import {ALL_EXTENSIONS} from '@gltf-transform/extensions';
import {weld,simplify,dequantize,textureCompress,prune,dedup} from '@gltf-transform/functions';
import {MeshoptSimplifier,MeshoptDecoder} from 'meshoptimizer';
import sharp from 'sharp';
await MeshoptDecoder.ready; await MeshoptSimplifier.ready;
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.decoder':MeshoptDecoder});
const d=await io.read(process.argv[2]);
const target=+process.argv[4]||140000, err=+process.argv[5]||0.03;
const count=()=>{let t=0;for(const m of d.getRoot().listMeshes())for(const p of m.listPrimitives())t+=p.getIndices().getCount()/3;return t};
await d.transform(weld());
const t0=count();
await d.transform(simplify({simplifier:MeshoptSimplifier,ratio:target/t0,error:err,lockBorder:false}),dequantize(),
 textureCompress({encoder:sharp,targetFormat:'jpeg',resize:[1024,1024],quality:88}),prune(),dedup());
for(const e of d.getRoot().listExtensionsUsed())if(/meshopt|quantization/i.test(e.extensionName))e.dispose();
await io.write(process.argv[3],d);
console.log(process.argv[3],'tris',t0,'->',count(),'tex',d.getRoot().listTextures().map(x=>x.getMimeType()+x.getSize().join('x')+':'+x.getImage().length));

import {NodeIO} from '@gltf-transform/core';
import {ALL_EXTENSIONS} from '@gltf-transform/extensions';
import {weld,simplify,dequantize,textureCompress,prune,dedup} from '@gltf-transform/functions';
import {MeshoptSimplifier,MeshoptDecoder} from 'meshoptimizer';
import sharp from 'sharp';
await MeshoptDecoder.ready; await MeshoptSimplifier.ready;
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.decoder':MeshoptDecoder});
const d=await io.read(process.argv[2]);
const ratio=+process.argv[4]||0.0727, err=+process.argv[5]||0.02;
await d.transform(weld(),simplify({simplifier:MeshoptSimplifier,ratio,error:err,lockBorder:false}),dequantize(),
 textureCompress({encoder:sharp,targetFormat:'jpeg',resize:[1024,1024],quality:88}),prune(),dedup());
for(const m of d.getRoot().listMaterials()){m.setMetallicFactor(0);m.setRoughnessFactor(0.9);m.setMetallicRoughnessTexture(null);}
await d.transform(prune());
for(const e of d.getRoot().listExtensionsUsed())if(/meshopt|quantization/i.test(e.extensionName))e.dispose();
await io.write(process.argv[3],d);
let t=0;for(const m of d.getRoot().listMeshes())for(const p of m.listPrimitives())t+=p.getIndices().getCount()/3;
console.log('tris',t,'tex',d.getRoot().listTextures().map(x=>x.getMimeType()+x.getSize()));

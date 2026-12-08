const fs=require('fs'); const f=process.argv[2]; const b=fs.readFileSync(f); const jl=b.readUInt32LE(12); const j=JSON.parse(b.slice(20,20+jl).toString());
console.log('nodes',j.nodes.length,'skins',(j.skins||[]).length,'anims',(j.animations||[]).length,'meshes',(j.meshes||[]).length);
for (const m of j.meshes||[]) console.log(' mesh',m.name,m.primitives.map(p=>Object.keys(p.attributes).join('/')).join(' | '));
for (const s of j.skins||[]) console.log(' skin joints',s.joints.length, s.joints.slice(0,60).map(i=>j.nodes[i].name).join(' '));
for (const a of j.animations||[]) console.log(' anim',a.name,a.channels.length);
console.log(' extras', JSON.stringify(j.asset));

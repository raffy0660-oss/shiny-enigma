// Merge the animation clips of several Tripo GLBs (same skeleton) into one motion-only GLB: node hierarchy + animations, no mesh/skin/texture.
// Keeps rotation channels of every joint + Hip translation (scale channels and other translations are dropped: the retarget only uses rotations + hip height).
//   node mergemotions.js out.glb in1.glb in2.glb ...
const fs = require('fs');
const [out, ...ins] = process.argv.slice(2);
function readGlb(f) { const b = fs.readFileSync(f); const jl = b.readUInt32LE(12); const json = JSON.parse(b.slice(20, 20 + jl).toString()); const bl = b.readUInt32LE(20 + jl); const bin = b.slice(28 + jl, 28 + jl + bl); return { json, bin }; }
const COMP = { 5126: Float32Array }, NC = { SCALAR: 1, VEC3: 3, VEC4: 4 };
function accessorData(g, ai) { const a = g.json.accessors[ai], bv = g.json.bufferViews[a.bufferView], n = NC[a.type], off = (bv.byteOffset || 0) + (a.byteOffset || 0);
  if (a.componentType !== 5126) throw Error('non-float accessor in animation');
  const stride = bv.byteStride || n * 4, outA = new Float32Array(a.count * n);
  for (let i = 0; i < a.count; i++) for (let k = 0; k < n; k++) outA[i * n + k] = g.bin.readFloatLE(off + i * stride + k * 4);
  return { data: outA, type: a.type, min: a.min, max: a.max }; }
const base = readGlb(ins[0]);
const nodes = base.json.nodes.map((n) => { const o = { name: n.name }; for (const k of ['translation', 'rotation', 'scale', 'children']) if (n[k]) o[k] = n[k]; return o; });
const names = nodes.map((n) => n.name);
const chunks = []; let byteLen = 0; const accessors = [], bufferViews = [], animations = [], seen = new Set();
function addAccessor(d) { const buf = Buffer.from(d.data.buffer, d.data.byteOffset, d.data.byteLength); const pad = (4 - (byteLen % 4)) % 4; if (pad) { chunks.push(Buffer.alloc(pad)); byteLen += pad; }
  bufferViews.push({ buffer: 0, byteOffset: byteLen, byteLength: buf.length }); chunks.push(buf); byteLen += buf.length;
  const acc = { bufferView: bufferViews.length - 1, componentType: 5126, count: d.data.length / NC[d.type], type: d.type }; if (d.min) acc.min = d.min; if (d.max) acc.max = d.max; accessors.push(acc); return accessors.length - 1; }
for (const f of ins) {
  const g = readGlb(f);
  const nm = g.json.nodes.map((n) => n.name);
  for (const a of g.json.animations || []) {
    if (seen.has(a.name)) continue; seen.add(a.name);
    const samplers = [], channels = [], cache = {};
    for (const ch of a.channels) {
      const node = nm[ch.target.node], path = ch.target.path;
      if (!(path === 'rotation' || (path === 'translation' && node === 'Hip'))) continue;
      const ni = names.indexOf(node); if (ni < 0) continue;
      const s = a.samplers[ch.sampler];
      const inKey = 'i' + s.input; if (cache[inKey] === undefined) cache[inKey] = addAccessor(accessorData(g, s.input));
      const outI = addAccessor(accessorData(g, s.output));
      samplers.push({ input: cache[inKey], output: outI, interpolation: s.interpolation || 'LINEAR' });
      channels.push({ sampler: samplers.length - 1, target: { node: ni, path } });
    }
    animations.push({ name: a.name, samplers, channels });
  }
}
const json = { asset: { version: '2.0', generator: 'gajelu mergemotions' }, scene: 0, scenes: [{ nodes: base.json.scenes[base.json.scene || 0].nodes }], nodes, animations, accessors, bufferViews, buffers: [{ byteLength: byteLen }] };
let js = Buffer.from(JSON.stringify(json)); const jp = (4 - (js.length % 4)) % 4; js = Buffer.concat([js, Buffer.alloc(jp, 0x20)]);
const bin = Buffer.concat(chunks); const bp = (4 - (bin.length % 4)) % 4; const binP = Buffer.concat([bin, Buffer.alloc(bp)]);
const head = Buffer.alloc(12); head.writeUInt32LE(0x46546c67, 0); head.writeUInt32LE(2, 4); head.writeUInt32LE(12 + 8 + js.length + 8 + binP.length, 8);
const jh = Buffer.alloc(8); jh.writeUInt32LE(js.length, 0); jh.writeUInt32LE(0x4e4f534a, 4);
const bh = Buffer.alloc(8); bh.writeUInt32LE(binP.length, 0); bh.writeUInt32LE(0x004e4942, 4);
fs.writeFileSync(out, Buffer.concat([head, jh, js, bh, binP]));
console.log('clips', animations.length, 'MB', ((12 + 16 + js.length + binP.length) / 1e6).toFixed(1));
console.log(animations.map((a) => a.name).join(' '));

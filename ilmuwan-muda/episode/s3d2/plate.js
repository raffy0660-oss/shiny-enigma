/* ================= PLATE: gambar lingkungan Cycles (HDR linear + peta kedalaman) jadi latar yang menulis depth =================
   Karakter three.js dirender di atasnya: oklusi benar, DOF/bloom/tone-map sama dengan karakter. */
import { HDRLoader } from 'three/addons/loaders/HDRLoader.js';
const PLATE = { cache: {}, mesh: null, far: 120 };
{
  const g = new THREE.PlaneGeometry(2, 2);
  const m = new THREE.ShaderMaterial({
    uniforms: { tColor: { value: null }, tDepth: { value: null }, uNear: { value: .05 }, uFar: { value: 400 }, uPFar: { value: 120 }, uExp: { value: 1 }, uFlip: { value: 0 }, uKeyP: { value: new THREE.Vector3() }, uKeyR: { value: 4 }, uDim: { value: 1 }, uBoost: { value: 0 }, uKeyC: { value: new THREE.Color(1, .86, .62) }, uTan: { value: new THREE.Vector2(.3, .5) }, uCamW: { value: new THREE.Matrix4() } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }',
    fragmentShader: `varying vec2 vUv; uniform sampler2D tColor, tDepth; uniform float uNear, uFar, uPFar, uExp, uFlip, uKeyR, uDim, uBoost; uniform vec3 uKeyP, uKeyC; uniform vec2 uTan; uniform mat4 uCamW;
      void main(){ vec2 uv = vec2(vUv.x, mix(vUv.y, 1.-vUv.y, uFlip)); vec3 c = texture2D(tColor, uv).rgb * uExp; vec4 dz = texture2D(tDepth, vec2(vUv.x, 1.-vUv.y)) * 255.;
        float d = (dz.r*256. + dz.g) / 65535. * uPFar; d = d >= uPFar*.999 ? uFar*.9 : d; d = max(d, uNear*1.01);
        float zn = (uFar+uNear)/(uFar-uNear) - 2.*uFar*uNear/((uFar-uNear)*d); gl_FragDepth = zn*.5 + .5;
        if (uBoost > 0. || uDim < 1.) { float dd = min(d, uPFar*.6); vec3 vp = vec3((vUv.x*2.-1.)*uTan.x*dd, (vUv.y*2.-1.)*uTan.y*dd, -dd); vec3 wp = (uCamW * vec4(vp, 1.)).xyz; vec3 q = (wp - uKeyP) * vec3(1., .55, 1.); float pool = 1. - smoothstep(uKeyR*.25, uKeyR, length(q)); pool *= pool*(3.-2.*pool); c *= mix(uDim, 1., pool) * (1. + uBoost*pool*uKeyC); }
        gl_FragColor = vec4(c, 1.); }`,
    depthTest: false, depthWrite: true, toneMapped: false, fog: false });
  const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = -1000; mesh.userData.noToon = true; scene.add(mesh); PLATE.mesh = mesh;
}
async function loadPlate(name) {
  if (PLATE.cache[name]) return PLATE.cache[name];
  const col = await new HDRLoader().loadAsync(`/plates/${name}.hdr`); col.colorSpace = THREE.LinearSRGBColorSpace; col.minFilter = col.magFilter = THREE.LinearFilter; col.generateMipmaps = false;
  const bl = await (await fetch(`/plates/${name}.depth.png`)).blob(); const bmp = await createImageBitmap(bl, { colorSpaceConversion: 'none', premultiplyAlpha: 'none' });
  const dep = new THREE.Texture(bmp); dep.colorSpace = THREE.NoColorSpace; dep.minFilter = dep.magFilter = THREE.NearestFilter; dep.generateMipmaps = false; dep.flipY = false; dep.needsUpdate = true;
  return (PLATE.cache[name] = { col, dep });
}
function usePlate(p, exp = 1) { const u = PLATE.mesh.material.uniforms; u.tColor.value = p.col; u.tDepth.value = p.dep; u.uNear.value = camera.near; u.uFar.value = camera.far; u.uExp.value = exp; u.uFlip.value = p.col.flipY ? 0 : 1; PLATE.mesh.visible = true; }

function setKeyPool(p, r, dim, boost) { const u = PLATE.mesh.material.uniforms; u.uKeyP.value.copy(p); u.uKeyR.value = r; u.uDim.value = dim; u.uBoost.value = boost; const t = Math.tan(camera.fov * Math.PI / 360); u.uTan.value.set(t * camera.aspect, t); u.uCamW.value.copy(camera.matrixWorld); }

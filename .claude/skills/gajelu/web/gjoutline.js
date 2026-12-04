// OUTLINE HITAM ala kartun/cel (permintaan Irav 4 Des 2026). Pendekatan A: post-process dari buffer normal + depth (+ kelas "karakter"), TANPA tekstur.
// Pakai:  const OL = installOutline({ renderer, scene, cam, composer, ao, dof, W, H, Q });   // hanya bila ?outline=1 (default MATI: episode lama tidak berubah)
// Query:  ?outline=1  ow=2.5 (px objek di 1080x1920)  owc=3 (px siluet karakter)  owk=1.5 (px lipatan dalam)  oa=0.85 (opasitas)  ozr=7 (jarak acuan m)  ocol=0b0b10  odbg=1 (keluarkan mask garis)  ocrease=0.4 (ambang lipatan)
// Cara kerja:
//  1. GBufferPass (sebelum GTAO): satu render scene dengan override MeshNormalMaterial -> RT half-float (rgb = normal view-space, a = 0.5 geometri / 1.0 karakter) + depth texture.
//     Yang TIDAK dapat garis (disembunyikan dari pass ini): langit (BackSide), transparan (kabut, mist, spray, air, glow), depthWrite=false, kartu daun alphaTest, Points/Line/Sprite, userData.noOutline.
//     Karakter = SkinnedMesh (layer 5); dirender ulang dengan blend khusus yang hanya menulis alpha=1 (depth LessEqual -> hanya yang paling depan).
//     Shadow map TIDAK dirender ulang di pass ini (shadowMap.autoUpdate=false sementara); GTAO diberi G-buffer ini sehingga render normal GTAO sendiri dilewati.
//  2. OutlinePass (sebelum DOF, setelah bloom): shader layar penuh. Siluet = piksel yang lebih JAUH dari tetangga (<= 4 px) lebih dari ambang landai (garis jatuh di sisi luar objek,
//     tidak memakan objek). Lebar garis tetap dalam piksel (diskalakan H/1920) dan menipis dengan jarak objek terdekat (pow(zRef/z, 0.6), min 0.45). Lipatan dalam = beda normal pada
//     permukaan yang kedalamannya menyambung, 1.5 px. Garis memudar mengikuti kabut. Murni fungsi buffer -> deterministik per frame.
import * as THREE from 'three';
import { Pass } from 'three/addons/postprocessing/Pass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';

const CH_LAYER = 5, BL_LAYER = 6, NOOP = () => {};

export function installOutline({ renderer, scene, cam, composer, ao = null, dof = null, W, H, Q = new URLSearchParams(), hideExtra = null }) {
  const num = (k, d) => (Q.get(k) !== null && Q.get(k) !== '' ? +Q.get(k) : d);
  const depthTexture = new THREE.DepthTexture(W, H); depthTexture.format = THREE.DepthStencilFormat; depthTexture.type = THREE.UnsignedInt248Type;
  const rt = new THREE.WebGLRenderTarget(W, H, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, type: THREE.HalfFloatType, depthTexture });
  const matAll = new THREE.MeshNormalMaterial({ opacity: 0.5 });                       // alpha 0.5 = geometri non-karakter (tanpa blending: transparent=false)
  const matChar = new THREE.MeshBasicMaterial({ color: 0xffffff, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation,
    blendSrc: THREE.ZeroFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.ZeroFactor, depthWrite: false });   // hanya tulis alpha=1, rgb dipertahankan
  const matBlock = new THREE.MeshBasicMaterial({ color: 0xffffff, opacity: 0.25, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation,
    blendSrc: THREE.ZeroFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.ZeroFactor, depthWrite: false });   // blocker: tulis alpha 0.25
  const BLOCK_RE = /^(pool|river|sheet\d)$/;   // air/tirai: masuk depth (menutup garis di bawah/di belakangnya) tapi tanpa garis sendiri
  const stat = { objs: 0, hidden: 0, chars: 0, ms: 0 };

  const isExcluded = (o) => {
    if (o.userData && o.userData.noOutline) return true;
    if (o.userData && o.userData.outline === true) return false;
    if (o.isPoints || o.isLine || o.isSprite) return true;
    if (!o.isMesh) return false;
    const ms = Array.isArray(o.material) ? o.material : [o.material];
    for (const m of ms) if (!m || m.visible === false || m.transparent || m.depthWrite === false || m.side === THREE.BackSide || m.alphaTest > 0 || m.alphaMap || m.isPointsMaterial || m.isSpriteMaterial) return true;
    return false;
  };

  class GBufferPass extends Pass {
    constructor() { super(); this.needsSwap = false; this.clear = false; this.hid = []; this.blk = []; }
    setSize(w, h) { rt.setSize(w, h); }
    render(r) {
      const t0 = performance.now(), hid = this.hid; hid.length = 0; let n = 0, nc = 0;
      const blk = this.blk; blk.length = 0;
      scene.traverse((o) => { if (o.isMesh && ((o.userData && o.userData.outlineBlock) || BLOCK_RE.test(o.name)) && !(o.userData && o.userData.noOutline)) { let v = true; for (let q = o; q; q = q.parent) if (!q.visible) { v = false; break; } if (v) blk.push(o); } });
      scene.traverseVisible((o) => { n++; if (o.isSkinnedMesh) { if (!o.layers.isEnabled(CH_LAYER)) o.layers.enable(CH_LAYER); nc++; } if (isExcluded(o)) { o.visible = false; hid.push(o); } });
      if (hideExtra) hideExtra(false);
      const bo = blk.map((o) => [o.visible, o.onBeforeRender]); for (const o of blk) { o.visible = true; o.layers.enable(BL_LAYER); o.onBeforeRender = NOOP; }   // Reflector: jangan render pantulan di pass ini
      const bg = scene.background, env = scene.environment, fog = scene.fog, ca = new THREE.Color(), cAlpha = r.getClearAlpha(), auto = r.autoClear, shAuto = r.shadowMap.autoUpdate, prevRT = r.getRenderTarget(), layers0 = cam.layers.mask;
      r.getClearColor(ca); scene.background = null; scene.environment = null; scene.fog = null; r.shadowMap.autoUpdate = false; r.autoClear = false;
      r.setRenderTarget(rt); r.setClearColor(0x7777ff, 0); r.clear(true, true, true);
      scene.overrideMaterial = matAll; r.render(scene, cam);
      cam.layers.set(CH_LAYER); scene.overrideMaterial = matChar; r.render(scene, cam);
      if (blk.length) { cam.layers.set(BL_LAYER); scene.overrideMaterial = matBlock; r.render(scene, cam); }
      scene.overrideMaterial = null; cam.layers.mask = layers0;
      scene.background = bg; scene.environment = env; scene.fog = fog; r.shadowMap.autoUpdate = shAuto; r.autoClear = auto; r.setClearColor(ca, cAlpha); r.setRenderTarget(prevRT);
      if (hideExtra) hideExtra(true);
      blk.forEach((o, i) => { o.visible = bo[i][0]; o.onBeforeRender = bo[i][1]; });
      for (let i = hid.length - 1; i >= 0; i--) hid[i].visible = true;
      stat.objs = n; stat.hidden = hid.length; stat.chars = nc; stat.ms = performance.now() - t0;
    }
  }

  const col = new THREE.Color('#' + (Q.get('ocol') || '0b0b10'));
  const S = H / 1920;                                                                    // lebar dalam px di 1920 tinggi -> diskalakan supaya tampilan sama di semua resolusi
  const uni0 = {
    tDiffuse: { value: null }, tGB: { value: null }, tDepth: { value: null }, uRes: { value: new THREE.Vector2(W, H) },
    uNear: { value: cam.near }, uFar: { value: cam.far }, uW: { value: num('ow', 2.5) * S }, uWC: { value: num('owc', 3.0) * S }, uWK: { value: num('owk', 1.5) * S },
    uA: { value: num('oa', 0.85) }, uZref: { value: num('ozr', 7) }, uDbg: { value: num('odbg', 0) }, uCol: { value: col }, uFog: { value: new THREE.Vector2(0, 0) },
    uCrease: { value: num('ocrease', 0.4) }, uMaxR: { value: 4 },
  };
  const outlinePass = new ShaderPass({
    uniforms: uni0,
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform sampler2D tDiffuse, tGB, tDepth; uniform vec2 uRes, uFog; uniform float uNear, uFar, uW, uWC, uWK, uA, uZref, uDbg, uCrease, uMaxR; uniform vec3 uCol; varying vec2 vUv;
      #include <packing>
      const vec2 DIRS[8] = vec2[8](vec2(1.,0.), vec2(.7071,.7071), vec2(0.,1.), vec2(-.7071,.7071), vec2(-1.,0.), vec2(-.7071,-.7071), vec2(0.,-1.), vec2(.7071,-.7071));
      float Z(vec2 uv){ return -perspectiveDepthToViewZ(texture2D(tDepth, uv).x, uNear, uFar); }
      float ds(float z){ return clamp(pow(uZref / max(z, .1), .6), .45, 1.); }
      float fade(float z){ return uFog.y > 0. ? 1. - .85 * smoothstep(uFog.x, uFog.y, z) : 1.; }
      float cr(vec3 n0, vec2 uv, float z0, float tz){ if (abs(Z(uv) - z0) > tz) return 0.; return smoothstep(uCrease, uCrease + .28, 1. - dot(n0, texture2D(tGB, uv).rgb * 2. - 1.)); }
      void main(){
        vec3 c = texture2D(tDiffuse, vUv).rgb; vec2 px = 1. / uRes; float z0 = Z(vUv); float c0 = texture2D(tGB, vUv).a; if (c0 > .1 && c0 < .4) { gl_FragColor = vec4(uDbg > .5 ? vec3(0.) : c, 1.); return; }   // permukaan air/tirai: tanpa garis
        float zr = Z(vUv + vec2(px.x, 0.)), zl = Z(vUv - vec2(px.x, 0.)), zu = Z(vUv + vec2(0., px.y)), zd = Z(vUv - vec2(0., px.y));
        float g = max(min(abs(zr - z0), abs(zl - z0)), min(abs(zu - z0), abs(zd - z0)));    // landai lokal (satu sisi): tidak ikut melonjak di tepi
        float a = 0.;
        for (int k = 1; k <= 4; k++) { float r = float(k); if (r > uMaxR) break;
          for (int d = 0; d < 8; d++) { vec2 uv = vUv + DIRS[d] * r * px; float zt = Z(uv);
            if (z0 - zt > g * r * 1.5 + .015 * z0 + .01) { float cls = texture2D(tGB, uv).a; if (cls > .1 && cls < .4) continue; float w = (cls > .75 ? uWC : uW) * ds(zt); a = max(a, clamp(w + .5 - r, 0., 1.) * fade(zt)); } } }
        if (z0 < uFar - 1.) {                                                                  // lipatan dalam: normal beda pada permukaan yang menyambung
          vec3 n0 = texture2D(tGB, vUv).rgb * 2. - 1.; float tz = g * 1.5 + .02 * z0 + .02, wk = uWK * ds(z0);
          float cR = cr(n0, vUv + vec2(px.x, 0.), z0, tz), cD = cr(n0, vUv - vec2(0., px.y), z0, tz);
          float cL = wk > 1. ? cr(n0, vUv - vec2(px.x, 0.), z0, tz) : 0., cU = wk > 1. ? cr(n0, vUv + vec2(0., px.y), z0, tz) : 0.;
          a = max(a, max(max(cR, cD), clamp(wk - 1., 0., 1.) * max(cL, cU)) * clamp(wk, 0., 1.) * fade(z0)); }
        a *= uA;
        if (uDbg > .5) { gl_FragColor = vec4(vec3(a), 1.); return; }
        gl_FragColor = vec4(mix(c, uCol, a), 1.); }`,
  });
  const uni = outlinePass.uniforms; uni.tGB.value = rt.texture; uni.tDepth.value = depthTexture;   // ShaderPass meng-clone uniform: tekstur RT harus dipasang SESUDAH dibuat
  outlinePass.material.depthTest = false;

  const gb = new GBufferPass();
  const iAo = ao ? composer.passes.indexOf(ao) : -1;
  composer.insertPass(gb, iAo >= 0 ? iAo : 1);
  let iDof = dof ? composer.passes.indexOf(dof) : -1; if (iDof < 0) iDof = Math.max(1, composer.passes.length - 2);
  composer.insertPass(outlinePass, iDof);

  // GTAO memakai G-buffer ini (lewati render normal sendiri: hemat satu render scene); dikembalikan bila dimatikan
  const orig = ao ? { rtg: ao._renderGBuffer, depth: ao.depthTexture, normal: ao.normalTexture } : null;
  const feed = (on) => { if (!ao) return; ao._renderGBuffer = on ? false : orig.rtg; ao.depthTexture = on ? depthTexture : orig.depth; ao.normalTexture = on ? rt.texture : orig.normal;
    for (const m of [ao.gtaoMaterial, ao.pdMaterial]) { m.uniforms.tNormal.value = ao.normalTexture; m.uniforms.tDepth.value = ao.depthTexture; m.defines.NORMAL_VECTOR_TYPE = 1; m.defines.DEPTH_SWIZZLING = 'x'; m.needsUpdate = true; } };

  const ctl = {
    uni, stat, rt, gb, pass: outlinePass, enabled: true, feedAO: true,
    setEnabled(on, feedAo = on) { ctl.enabled = on; gb.enabled = on || (feedAo && !!ao); outlinePass.enabled = on; if (ao) { feed(on && feedAo); ctl.feedAO = on && feedAo; } },
    update() { uni.uNear.value = cam.near; uni.uFar.value = cam.far; const f = scene.fog; uni.uFog.value.set(f && f.isFog ? f.near : 0, f && f.isFog ? f.far : 0);
      uni.uMaxR.value = Math.max(1, Math.min(4, Math.floor(Math.max(uni.uW.value, uni.uWC.value) + 0.5))); },
  };
  outlinePass.onBeforeRender = null;
  const r0 = outlinePass.render.bind(outlinePass); outlinePass.render = (...a) => { ctl.update(); r0(...a); };
  ctl.setEnabled(true);
  return ctl;
}

// OUTLINE HITAM ala kartun/cel (permintaan Irav 4 Des 2026). Pendekatan A: post-process dari G-buffer normal + depth + id mesh + kelas. TANPA tekstur (garis hanya dari geometri).
// Pakai:  const OL = installOutline({ renderer, scene, cam, composer, ao, dof, W, H, Q });   // hanya bila ?outline=1 (default MATI: episode lama tidak berubah)
// Query (px di 1080x1920, diskalakan H/1920):  ?outline=1  ow=4.5 (benda/properti/bangunan/pohon/batu/tanah)  owk=2.5 (lipatan dalam benda)  owc=2.5 (siluet karakter)  owkc=1.2 (lipatan karakter)
//   oa=0.85 (opasitas)  ozr=7 (jarak acuan m)  ocol=0b0b10  ocrease=0.4 (ambang normal)  oid=1 (garis antar dua mesh yang bersentuhan; 0=mati)  ofoliage=1 (kartu daun alphaTest ikut bergaris)  odbg=1 (keluarkan mask)
// Keputusan Irav (4 Des): BENDA lebih TEBAL dari karakter; tetap menipis dengan jarak objek.
// G-buffer (1 render scene, MRT 2 lampiran + depth): [0] rgb = normal view-space, a = kelas ; [1] r = id mesh (bilangan bulat), g = kelas.
//   Kelas: 0 latar, 0.25 air/tirai ("blocker": ikut depth, tanpa garis sendiri), 0.5 benda, 0.65 kartu daun, 1.0 karakter (SkinnedMesh). Kelas/id/alphaTest diatur PER OBJEK lewat onBeforeRender
//   (uniform + uniformsNeedUpdate) pada satu override ShaderMaterial; sisi (side) material asli dihormati. Deterministik, tanpa random.
//   Tidak masuk G-buffer: langit (BackSide), semua transparan/depthWrite=false (kabut, mist, spray, glow), Points/Line/Sprite, alphaMap, userData.noOutline.
//   Shadow map tidak dirender ulang di pass ini; GTAO diberi G-buffer ini (render normal GTAO sendiri dilewati).
// OutlinePass (setelah bloom, sebelum DOF/grade): siluet = piksel yang lebih JAUH dari tetangga (<= 5 px) lebih dari ambang landai (garis jatuh di sisi luar objek); lebar menurut KELAS TETANGGA
//   yang lebih dekat (karakter owc, lainnya ow) x pow(zRef/z,0.6) (min 0.45). Lipatan dalam = beda normal pada permukaan menyambung (kelas piksel: karakter owkc, lainnya owk) dan beda id mesh
//   pada permukaan menyambung bila normal sedikit berbeda. Kartu daun yang bertetangga dengan kartu dari mesh yang sama tidak bergaris (hanya tepi tajuk).
import * as THREE from 'three';
import { Pass } from 'three/addons/postprocessing/Pass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';

const BLOCK_RE = /^(pool|river|sheet\d)$/;   // air/tirai

export function installOutline({ renderer, scene, cam, composer, ao = null, dof = null, W, H, Q = new URLSearchParams(), hideExtra = null }) {
  const num = (k, d) => (Q.get(k) !== null && Q.get(k) !== '' ? +Q.get(k) : d);
  const FOLIAGE = num('ofoliage', 1) !== 0;
  const depthTexture = new THREE.DepthTexture(W, H); depthTexture.format = THREE.DepthStencilFormat; depthTexture.type = THREE.UnsignedInt248Type;
  const rt = new THREE.WebGLRenderTarget(W, H, { count: 2, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, type: THREE.HalfFloatType, depthTexture });
  const tNormal = rt.textures[0], tId = rt.textures[1];
  const white = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); white.needsUpdate = true;
  const gmat = new THREE.ShaderMaterial({
    uniforms: { uId: { value: 0 }, uCls: { value: 0.5 }, uAT: { value: 0 }, uUseMap: { value: 0 }, uMap: { value: white } },
    vertexShader: `varying vec3 vN; varying vec2 vUv;
      #include <common>
      #include <batching_pars_vertex>
      #include <skinning_pars_vertex>
      #include <morphtarget_pars_vertex>
      void main(){ vUv = uv;
        #include <batching_vertex>
        #include <beginnormal_vertex>
        #include <morphnormal_vertex>
        #include <skinbase_vertex>
        #include <skinnormal_vertex>
        #include <defaultnormal_vertex>
        vN = normalize(transformedNormal);
        #include <begin_vertex>
        #include <morphtarget_vertex>
        #include <skinning_vertex>
        #include <project_vertex>
      }`,
    fragmentShader: `uniform float uId, uCls, uAT, uUseMap; uniform sampler2D uMap; varying vec3 vN; varying vec2 vUv;
      layout(location = 1) out highp vec4 gId;
      void main(){ if (uUseMap > .5 && texture2D(uMap, vUv).a < uAT) discard;
        vec3 n = normalize(vN); if (!gl_FrontFacing) n = -n;
        gl_FragColor = vec4(n * .5 + .5, uCls); gId = vec4(uId, uCls, 0., 1.); }`,
  });
  gmat.side = THREE.DoubleSide;

  // info per objek (cache): id, kelas, peta alpha, sisi
  let nextId = 1; const info = new WeakMap();
  const infoOf = (o) => { const m0 = Array.isArray(o.material) ? o.material[0] : o.material; let i = info.get(o);
    if (!i || i.m !== m0) { const card = !!(m0 && m0.alphaTest > 0); i = { m: m0, id: i ? i.id : nextId++, cls: o.isSkinnedMesh ? 1.0 : BLOCK_RE.test(o.name) || (o.userData && o.userData.outlineBlock) ? 0.25 : card ? 0.65 : 0.5,
      at: card ? m0.alphaTest : 0, map: card && m0.map ? m0.map : null, side: m0 ? m0.side : THREE.FrontSide }; info.set(o, i); } return i; };
  function hook() { const i = infoOf(this), u = gmat.uniforms; u.uId.value = i.id; u.uCls.value = i.cls; u.uAT.value = i.at; u.uUseMap.value = i.map ? 1 : 0; u.uMap.value = i.map || white; gmat.side = i.side; gmat.uniformsNeedUpdate = true; }

  const isExcluded = (o) => {
    if (o.userData && o.userData.noOutline) return true;
    if (o.userData && (o.userData.outline === true || o.userData.outlineBlock)) return false;
    if (BLOCK_RE.test(o.name) && o.isMesh) return false;
    if (o.isPoints || o.isLine || o.isSprite) return true;
    if (!o.isMesh) return false;
    const ms = Array.isArray(o.material) ? o.material : [o.material];
    for (const m of ms) if (!m || m.visible === false || m.transparent || m.depthWrite === false || m.side === THREE.BackSide || m.alphaMap || m.isPointsMaterial || m.isSpriteMaterial || (!FOLIAGE && m.alphaTest > 0)) return true;
    return false;
  };
  const stat = { objs: 0, hidden: 0, hooked: 0, ms: 0 };

  class GBufferPass extends Pass {
    constructor() { super(); this.needsSwap = false; this.clear = false; this.hid = []; this.hk = []; }
    setSize(w, h) { rt.setSize(w, h); }
    render(r) {
      const t0 = performance.now(), hid = this.hid, hk = this.hk; hid.length = 0; hk.length = 0; let n = 0;
      // blocker (air/tirai) yang sedang tampak harus ikut walau halaman menyembunyikan transparan (hideExtra): catat dulu
      const blk = []; scene.traverse((o) => { if (o.isMesh && (BLOCK_RE.test(o.name) || (o.userData && o.userData.outlineBlock)) && !(o.userData && o.userData.noOutline)) { let v = true; for (let q = o; q; q = q.parent) if (!q.visible) { v = false; break; } if (v) blk.push(o); } });
      const own = (o) => (Object.prototype.hasOwnProperty.call(o, 'onBeforeRender') ? o.onBeforeRender : null);
      scene.traverseVisible((o) => { n++; if (isExcluded(o)) { o.visible = false; hid.push(o); } else if (o.isMesh) { hk.push(o, own(o)); o.onBeforeRender = hook; } });
      if (hideExtra) hideExtra(false);
      for (const o of blk) { o.visible = true; if (hk.indexOf(o) < 0) { hk.push(o, own(o)); o.onBeforeRender = hook; } }
      const bg = scene.background, env = scene.environment, fog = scene.fog, ca = new THREE.Color(), cAlpha = r.getClearAlpha(), auto = r.autoClear, shAuto = r.shadowMap.autoUpdate, prevRT = r.getRenderTarget();
      r.getClearColor(ca); scene.background = null; scene.environment = null; scene.fog = null; r.shadowMap.autoUpdate = false; r.autoClear = false;
      r.setRenderTarget(rt); r.setClearColor(0x7777ff, 0); r.clear(true, true, true);
      scene.overrideMaterial = gmat; r.render(scene, cam); scene.overrideMaterial = null;
      scene.background = bg; scene.environment = env; scene.fog = fog; r.shadowMap.autoUpdate = shAuto; r.autoClear = auto; r.setClearColor(ca, cAlpha); r.setRenderTarget(prevRT);
      for (let i = 0; i < hk.length; i += 2) { if (hk[i + 1]) hk[i].onBeforeRender = hk[i + 1]; else delete hk[i].onBeforeRender; }
      if (hideExtra) hideExtra(true);
      for (let i = hid.length - 1; i >= 0; i--) hid[i].visible = true;
      for (const o of blk) o.visible = true;
      stat.objs = n; stat.hidden = hid.length; stat.hooked = hk.length / 2; stat.ms = performance.now() - t0;
    }
  }

  const col = new THREE.Color('#' + (Q.get('ocol') || '0b0b10'));
  const S = H / 1920;                                                                    // lebar dalam px di 1920 tinggi -> diskalakan supaya tampilan sama di semua resolusi
  const uni0 = {
    tDiffuse: { value: null }, tGB: { value: null }, tId: { value: null }, tDepth: { value: null }, uRes: { value: new THREE.Vector2(W, H) },
    uNear: { value: cam.near }, uFar: { value: cam.far }, uW: { value: num('ow', 4.5) * S }, uWK: { value: num('owk', 2.5) * S }, uWC: { value: num('owc', 2.5) * S }, uWKC: { value: num('owkc', 1.2) * S },
    uA: { value: num('oa', 0.85) }, uZref: { value: num('ozr', 7) }, uDbg: { value: num('odbg', 0) }, uCol: { value: col }, uFog: { value: new THREE.Vector2(0, 0) },
    uCrease: { value: num('ocrease', 0.4) }, uMaxR: { value: 5 }, uIdLine: { value: num('oid', 1) },
  };
  const outlinePass = new ShaderPass({
    uniforms: uni0,
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform sampler2D tDiffuse, tGB, tId, tDepth; uniform vec2 uRes, uFog; uniform float uNear, uFar, uW, uWK, uWC, uWKC, uA, uZref, uDbg, uCrease, uMaxR, uIdLine; uniform vec3 uCol; varying vec2 vUv;
      #include <packing>
      const vec2 DIRS[8] = vec2[8](vec2(1.,0.), vec2(.7071,.7071), vec2(0.,1.), vec2(-.7071,.7071), vec2(-1.,0.), vec2(-.7071,-.7071), vec2(0.,-1.), vec2(.7071,-.7071));
      float Z(vec2 uv){ return -perspectiveDepthToViewZ(texture2D(tDepth, uv).x, uNear, uFar); }
      float ds(float z){ return clamp(pow(uZref / max(z, .1), .6), .45, 1.); }
      float fade(float z){ return uFog.y > 0. ? 1. - .85 * smoothstep(uFog.x, uFog.y, z) : 1.; }
      bool isBlk(float c){ return c > .1 && c < .4; }
      // lipatan dalam antara piksel pusat (n0,id0) dan tetangga uv: beda normal ATAU beda id mesh (normal sedikit beda), pada permukaan yang kedalamannya menyambung
      float cr(vec3 n0, float id0, vec2 uv, float z0, float tz){ if (abs(Z(uv) - z0) > tz) return 0.; vec4 g = texture2D(tGB, uv); if (isBlk(g.a)) return 0.;
        if (g.a > .6 && g.a < .7 && abs(texture2D(tId, uv).r - id0) < .5) return 0.;      // kartu daun sesama mesh: normal acak antar kartu bukan lipatan
        float d = 1. - dot(n0, g.rgb * 2. - 1.); float v = smoothstep(uCrease, uCrease + .28, d);
        if (uIdLine > .5 && abs(texture2D(tId, uv).r - id0) > .5) v = max(v, smoothstep(.06, .14, d)); return v; }
      void main(){
        vec3 c = texture2D(tDiffuse, vUv).rgb; vec2 px = 1. / uRes; float z0 = Z(vUv); vec4 g0 = texture2D(tGB, vUv);
        if (isBlk(g0.a)) { gl_FragColor = vec4(uDbg > .5 ? vec3(0.) : c, 1.); return; }       // permukaan air/tirai: tanpa garis
        float id0 = texture2D(tId, vUv).r, cls0 = g0.a;
        float zr = Z(vUv + vec2(px.x, 0.)), zl = Z(vUv - vec2(px.x, 0.)), zu = Z(vUv + vec2(0., px.y)), zd = Z(vUv - vec2(0., px.y));
        float g = max(min(abs(zr - z0), abs(zl - z0)), min(abs(zu - z0), abs(zd - z0)));    // landai lokal (satu sisi): tidak ikut melonjak di tepi
        float a = 0.;
        for (int k = 1; k <= 6; k++) { float r = float(k); if (r > uMaxR) break;
          for (int d = 0; d < 8; d++) { vec2 uv = vUv + DIRS[d] * r * px; float zt = Z(uv);
            if (z0 - zt > g * r * 1.5 + .015 * z0 + .01) { vec4 gt = texture2D(tGB, uv); float cls = gt.a; if (isBlk(cls)) continue;
              if (cls > .6 && cls < .7 && cls0 > .6 && cls0 < .7 && abs(texture2D(tId, uv).r - id0) < .5) continue;    // kartu daun dengan kartu dari mesh yang sama: tanpa garis dalam tajuk
              float w = (cls > .9 ? uWC : uW) * ds(zt); a = max(a, clamp(w + .5 - r, 0., 1.) * fade(zt)); } } }
        if (z0 < uFar - 1.) {                                                                  // lipatan dalam
          vec3 n0 = g0.rgb * 2. - 1.; float tz = g * 1.5 + .02 * z0 + .02, wk = (cls0 > .9 ? uWKC : uWK) * ds(z0);
          float cR = cr(n0, id0, vUv + vec2(px.x, 0.), z0, tz), cD = cr(n0, id0, vUv - vec2(0., px.y), z0, tz);
          float cL = wk > 1. ? cr(n0, id0, vUv - vec2(px.x, 0.), z0, tz) : 0., cU = wk > 1. ? cr(n0, id0, vUv + vec2(0., px.y), z0, tz) : 0.;
          float cc = max(max(cR, cD), clamp(wk - 1., 0., 1.) * max(cL, cU));
          if (wk > 2.) { float c2 = max(max(cr(n0, id0, vUv + vec2(2. * px.x, 0.), z0, tz), cr(n0, id0, vUv - vec2(2. * px.x, 0.), z0, tz)), max(cr(n0, id0, vUv + vec2(0., 2. * px.y), z0, tz), cr(n0, id0, vUv - vec2(0., 2. * px.y), z0, tz))); cc = max(cc, clamp(wk - 2., 0., 1.) * c2); }
          a = max(a, cc * clamp(wk, 0., 1.) * fade(z0)); }
        a *= uA;
        if (uDbg > .5) { gl_FragColor = vec4(vec3(a), 1.); return; }
        gl_FragColor = vec4(mix(c, uCol, a), 1.); }`,
  });
  const uni = outlinePass.uniforms; uni.tGB.value = tNormal; uni.tId.value = tId; uni.tDepth.value = depthTexture;   // ShaderPass meng-clone uniform: tekstur RT dipasang SESUDAH dibuat
  outlinePass.material.depthTest = false;

  const gb = new GBufferPass();
  const iAo = ao ? composer.passes.indexOf(ao) : -1;
  composer.insertPass(gb, iAo >= 0 ? iAo : 1);
  let iDof = dof ? composer.passes.indexOf(dof) : -1; if (iDof < 0) iDof = Math.max(1, composer.passes.length - 2);
  composer.insertPass(outlinePass, iDof);

  // GTAO memakai G-buffer ini (lewati render normal sendiri: hemat satu render scene); dikembalikan bila dimatikan
  const orig = ao ? { rtg: ao._renderGBuffer, depth: ao.depthTexture, normal: ao.normalTexture } : null;
  const feed = (on) => { if (!ao) return; ao._renderGBuffer = on ? false : orig.rtg; ao.depthTexture = on ? depthTexture : orig.depth; ao.normalTexture = on ? tNormal : orig.normal;
    for (const m of [ao.gtaoMaterial, ao.pdMaterial]) { m.uniforms.tNormal.value = ao.normalTexture; m.uniforms.tDepth.value = ao.depthTexture; m.defines.NORMAL_VECTOR_TYPE = 1; m.defines.DEPTH_SWIZZLING = 'x'; m.needsUpdate = true; } };

  const ctl = {
    uni, stat, rt, gb, pass: outlinePass, enabled: true, feedAO: true,
    setEnabled(on, feedAo = on) { ctl.enabled = on; gb.enabled = on || (feedAo && !!ao); outlinePass.enabled = on; if (ao) { feed(on && feedAo); ctl.feedAO = on && feedAo; } },
    update() { uni.uNear.value = cam.near; uni.uFar.value = cam.far; const f = scene.fog; uni.uFog.value.set(f && f.isFog ? f.near : 0, f && f.isFog ? f.far : 0);
      uni.uMaxR.value = Math.max(1, Math.min(6, Math.floor(Math.max(uni.uW.value, uni.uWC.value) + 0.5))); },
  };
  const r0 = outlinePass.render.bind(outlinePass); outlinePass.render = (...a) => { ctl.update(); r0(...a); };
  ctl.setEnabled(true);
  return ctl;
}

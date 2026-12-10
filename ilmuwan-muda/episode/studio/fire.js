/* ================= API & PUING: api, asap hitam, bara, scorch, serpihan ================= */
const FIRE = { list: [], smoke: [], amt: 0 };
const flameMat = (seed) => new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
  uniforms: { time: { value: 0 }, seed: { value: seed }, k: { value: 1 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: `varying vec2 vUv; uniform float time; uniform float seed; uniform float k;
    float h(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
    float vn(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }
    float fbm(vec2 p){ float a=.5, s=0.; for(int i=0;i<4;i++){ s+=a*vn(p); p*=2.07; a*=.5; } return s; }
    void main(){
      vec2 uv = vUv; float t = time*1.7 + seed*10.;
      float x = (uv.x-.5)*2.;
      x += (fbm(vec2(uv.y*2.2 - t*.8, seed))-.5)*.9*uv.y;             // sway
      float wid = mix(.95, .08, pow(uv.y,.85));
      float body = smoothstep(wid, wid*.25, abs(x));
      float n = fbm(vec2(x*1.6+seed, uv.y*2.4 - t*1.7));
      float f = body * (1.-uv.y*.92) * (n*1.7+.1) * k;
      f = clamp(f, 0., 1.);
      float core = smoothstep(.35,.9,f);
      vec3 c = mix(vec3(.95,.18,.02), vec3(1.,.62,.1), smoothstep(.1,.6,f));
      c = mix(c, vec3(1.,.8,.4), core*core*.6);
      float a = smoothstep(.05,.5,f);
      gl_FragColor = vec4(c*a*1.15, a*.85);
    }` });
const flameGeo = new THREE.PlaneGeometry(1, 1); flameGeo.translate(0, .5, 0);
const [smokeTexB] = tex2d(256, 256, (g, w, h) => { const gr = g.createRadialGradient(128, 128, 4, 128, 128, 128); gr.addColorStop(0, 'rgba(40,34,36,.8)'); gr.addColorStop(.55, 'rgba(26,22,24,.4)'); gr.addColorStop(1, 'rgba(20,16,18,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
{
  const r = mulberry(77);
  // [x, y, z, width, height]
  const SPOTS = [
    [-1.25, 1.07, -1.0, .9, 1.1], [1.7, 1.07, -1.05, 1.0, 1.3], [-.2, 1.07, -2.0, .7, .9],
    [-1.9, 0, -.6, .9, 1.3], [1.9, 0, -.4, .9, 1.2], [-.8, 0, -3.0, 1.5, 2.1], [1.2, 0, -3.4, 1.3, 1.8],
    [-2.7, 0, -5.4, 1.8, 2.6], [1.8, 0, -5.4, 1.6, 2.3], [-3.3, 0, -2.0, 1.4, 2.0],
  ];
  SPOTS.forEach(([x, y, z, wd, ht], i) => {
    const grp = new THREE.Group(); grp.position.set(x, y, z);
    for (let j = 0; j < 3; j++) {
      const m = new THREE.Mesh(flameGeo, flameMat(r() * 5 + i)); m.scale.set(wd * (1 - j * .22), ht * (1 - j * .15), 1); m.position.set((r() - .5) * wd * .35, 0, (r() - .5) * .2); m.renderOrder = 6; grp.add(m);
    }
    grp.userData = { phase: r() * 6.28, big: ht, tier: i < 3 ? 1 : 0 };
    scene.add(grp); FIRE.list.push(grp);
  });
  // black smoke columns
  for (let i = 0; i < 26; i++) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTexB, transparent: true, depthWrite: false, opacity: 0 }));
    const sp = SPOTS[i % SPOTS.length]; s.userData = { sp, ph: r(), v: .25 + r() * .25, sz: 1.5 + r() * 1.6, dx: (r() - .5) * .8 }; scene.add(s); FIRE.smoke.push(s);
  }
  // embers
  const N = 150; const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3));
  const [emT] = tex2d(32, 32, (g, w, h) => { const gr = g.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, 'rgba(255,240,180,1)'); gr.addColorStop(.4, 'rgba(255,140,40,.7)'); gr.addColorStop(1, 'rgba(255,80,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  const em = new THREE.Points(geo, new THREE.PointsMaterial({ map: emT, size: .07, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, color: new THREE.Color(1.6, 1.1, .6) }));
  em.frustumCulled = false; scene.add(em);
  FIRE.embers = em; FIRE.emSeed = Array.from({ length: N }, () => ({ sp: SPOTS[Math.floor(r() * SPOTS.length)], ph: r(), v: .5 + r() * 1.0, dx: (r() - .5) * 1.6, dz: (r() - .5) * 1.2, sw: r() * 6 }));
  // fire lights
  FIRE.L1 = new THREE.PointLight(0xff7a24, 0, 9, 2); FIRE.L1.position.set(.3, 1.5, -1.2); scene.add(FIRE.L1);
  FIRE.L2 = new THREE.PointLight(0xff5a12, 0, 8, 2); FIRE.L2.position.set(-1.6, .8, .4); scene.add(FIRE.L2);
  FIRE.L3 = new THREE.PointLight(0xff9a40, 0, 8, 2); FIRE.L3.position.set(2.0, .8, .6); scene.add(FIRE.L3);
  // wreckage: scorch marks, planks, shards
  const dec = new THREE.MeshBasicMaterial({ color: 0x050303, transparent: true, opacity: .6, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
  for (const [x, z, rad] of [[-1.9, -.6, 1.0], [2.0, -.2, .9], [-.8, -3.0, 1.2], [.3, .2, 1.1], [-1.1, 1.4, .7], [1.6, 1.0, .8]]) {
    const d = new THREE.Mesh(new THREE.CircleGeometry(rad, 28), dec); d.rotation.x = -Math.PI / 2; d.position.set(x, .006, z); d.scale.set(1, 1 + r() * .5, 1); scene.add(d); FIRE.wreck = (FIRE.wreck || []).concat(d);
  }
  const plank = std(0x1a0f0a, { roughness: .9 });
  for (let i = 0; i < 16; i++) {
    const p = new THREE.Mesh(new RoundedBoxGeometry(.08 + r() * .06, .05 + r() * .04, .5 + r() * .9, 2, .01), plank);
    p.position.set(-2.6 + r() * 5.2, .04 + r() * .05, -2.2 + r() * 4.2); p.rotation.set((r() - .5) * .5, r() * 6.28, (r() - .5) * .4); p.castShadow = true; scene.add(p); FIRE.wreck.push(p);
  }
  const shard = new THREE.Mesh(new THREE.TetrahedronGeometry(.045), new THREE.MeshStandardMaterial({ color: 0xcfeef2, roughness: .05, metalness: .2, envMap: ENV, envMapIntensity: .9, flatShading: true }));
  const sh = new THREE.InstancedMesh(shard.geometry, shard.material, 60); const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), sc = new THREE.Vector3();
  for (let i = 0; i < 60; i++) { e.set(r() * 6, r() * 6, r() * 6); q.setFromEuler(e); sc.setScalar(.6 + r() * 1.6); m4.compose(new THREE.Vector3(-2.2 + r() * 4.6, .03, -1.8 + r() * 3.6), q, sc); sh.setMatrixAt(i, m4); }
  scene.add(sh); FIRE.wreck.push(sh);
}
function fireUpdate(t, amt) {
  FIRE.amt = amt; const on = amt > .01;
  FIRE.list.forEach((g, i) => { const big = g.userData.tier ? 1 : 1; g.visible = on && (amt > .6 || i % 3 === 0 || amt > .3 && i % 2 === 0);
    if (!g.visible) return; const s = Math.min(1.25, amt) * (.9 + .12 * Math.sin(t * 7 + g.userData.phase));
    g.scale.set(s, s, s); g.children.forEach(m => { m.material.uniforms.time.value = t; m.material.uniforms.k.value = Math.min(1, .55 + amt * .5); m.quaternion.copy(camera.quaternion); m.rotation.x = 0; m.rotation.z = 0; m.lookAt(camera.position.x, m.getWorldPosition(new THREE.Vector3()).y, camera.position.z); });
  });
  const fl = 1 + .18 * Math.sin(t * 21) + .12 * Math.sin(t * 13.3 + 1) + .08 * Math.sin(t * 37);
  FIRE.L1.intensity = 26 * amt * fl; FIRE.L2.intensity = 15 * amt * (1 + .2 * Math.sin(t * 17 + 2)); FIRE.L3.intensity = 14 * amt * (1 + .2 * Math.sin(t * 19 + 4));
  FIRE.smoke.forEach(s => { const u = s.userData; const ph = (t * u.v * .4 + u.ph) % 1; s.visible = on;
    s.position.set(u.sp[0] + u.dx * (1 + ph), u.sp[1] + u.sp[4] * .5 + ph * 3.2, u.sp[2] + Math.sin(t * .6 + u.ph * 9) * .15); s.scale.setScalar(u.sz * (.6 + ph * 1.5));
    const dc = s.position.distanceTo(camera.position); s.material.opacity = Math.min(1, amt) * .55 * Math.sin(ph * Math.PI) * clamp(dc / 2.2); });
  FIRE.embers.visible = on; if (on) {
    const a = FIRE.embers.geometry.attributes.position; FIRE.emSeed.forEach((e, i) => { const ph = (t * e.v * .45 + e.ph) % 1;
      a.setXYZ(i, e.sp[0] + e.dx * ph + Math.sin(t * 2 + e.sw) * .15, e.sp[1] + .3 + ph * 3.8, e.sp[2] + e.dz * ph); }); a.needsUpdate = true; }
  const w = amt > .01 ? 1 : 0; FIRE.wreck.forEach(o => o.visible = t < 5.95 || (t > 28.9 && t < 38));
}

/* ================= PROPS: mesin waktu, kertas, pulpen, asap =================
   Dibangun sebagai prop "hero": bevel halus, kuningan/tembaga dengan pantulan, kaca, cairan menyala. */
const pmrem = new THREE.PMREMGenerator(renderer);
const ENV = pmrem.fromScene(new RoomEnvironment(), 0.03).texture;
const mat = (o) => { const m = new THREE.MeshStandardMaterial(o); m.envMap = ENV; m.envMapIntensity = o.envMapIntensity ?? 1; return m; };
const M = {
  brass:  mat({ color: 0x8a6724, metalness: 1, roughness: .36, envMapIntensity: .5 }),
  brassD: mat({ color: 0x66491a, metalness: 1, roughness: .45, envMapIntensity: .4 }),
  copper: mat({ color: 0x8a4a24, metalness: 1, roughness: .34, envMapIntensity: .55 }),
  steel:  mat({ color: 0x8a909a, metalness: 1, roughness: .3, envMapIntensity: .5 }),
  dark:   mat({ color: 0x2a2634, metalness: .6, roughness: .45, envMapIntensity: .4 }),
  wood:   mat({ color: 0x6a3f27, metalness: 0, roughness: .55, envMapIntensity: .5 }),
  red:    mat({ color: 0xd8353f, metalness: .2, roughness: .3, envMapIntensity: 1 }),
  glass:  new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide,
    uniforms: { tint: { value: new THREE.Color(0x9fe8ee) }, base: { value: .04 }, rimk: { value: .38 } },
    vertexShader: 'varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.); vN = normalize(normalMatrix*normal); vV = -mv.xyz; gl_Position = projectionMatrix*mv; }',
    fragmentShader: 'uniform vec3 tint; uniform float base; uniform float rimk; varying vec3 vN; varying vec3 vV; void main(){ float f = pow(1.-abs(dot(normalize(vN), normalize(vV))), 2.6); gl_FragColor = vec4(tint, base + rimk*f); }' }),
  glow:   new THREE.MeshStandardMaterial({ color: 0x28d9c6, emissive: 0x28d9c6, emissiveIntensity: 1.5, roughness: .3, transparent: true, opacity: .93 }),
  core:   new THREE.MeshBasicMaterial({ color: new THREE.Color(0xcffff6).multiplyScalar(2.2), transparent: true, opacity: .9, toneMapped: false }),
  strip:  new THREE.MeshBasicMaterial({ color: new THREE.Color(0x5fe8d8).multiplyScalar(2.2), toneMapped: false }),
};
const RB = (w, h, d, r, m) => { const x = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 4, r), m); x.castShadow = x.receiveShadow = true; return x; };
const CY = (r1, r2, h, m, seg = 40) => { const x = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg), m); x.castShadow = x.receiveShadow = true; return x; };
const tex2d = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return [t, c]; };

const TM = { parts: {}, hands: {} };
{
  const root = new THREE.Group(); root.position.set(0.3, 1.06, -1.5); scene.add(root); TM.root = root;
  const part = (name) => { const g = new THREE.Group(); root.add(g); TM.parts[name] = g; return g; };

  /* --- base --- */
  const base = part('base');
  const slab = RB(1.56, .13, .74, .025, M.dark); slab.position.y = .105; base.add(slab);
  const trim = RB(1.6, .024, .78, .01, M.brass); trim.position.y = .182; base.add(trim);
  for (const [x, z] of [[-.68, -.3], [.68, -.3], [-.68, .3], [.68, .3]]) { const f = CY(.04, .05, .04, M.brassD, 20); f.position.set(x, .02, z); base.add(f); }
  const strip = new THREE.Mesh(new RoundedBoxGeometry(1.2, .018, .012, 2, .005), M.strip); strip.position.set(0, .11, .372); base.add(strip);
  const riv = new THREE.InstancedMesh(new THREE.SphereGeometry(.011, 10, 8), M.brassD, 30); const mm = new THREE.Matrix4();
  for (let i = 0; i < 30; i++) { mm.makeTranslation(-.72 + (i % 15) * .103, .196, i < 15 ? .355 : -.355); riv.setMatrixAt(i, mm); } base.add(riv);

  /* --- jar --- */
  const jar = part('jar'); jar.position.set(.3, .194, -.08);
  const collar = CY(.255, .27, .06, M.brass, 48); collar.position.y = .03; jar.add(collar);
  const collar2 = CY(.235, .255, .03, M.brassD, 48); collar2.position.y = .075; jar.add(collar2);
  const prof = []; for (let i = 0; i <= 10; i++) { const a = i / 10 * Math.PI / 2; prof.push(new THREE.Vector2(Math.cos(a) * .222, .09 + .46 + Math.sin(a) * .1)); }
  prof.unshift(new THREE.Vector2(.222, .09));
  const glass = new THREE.Mesh(new THREE.LatheGeometry(prof, 56), M.glass); glass.renderOrder = 3; jar.add(glass);
  const lid = CY(.07, .1, .05, M.brass, 28); lid.position.y = .09 + .46 + .1 + .02; jar.add(lid);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(.035, 20, 14), M.red); knob.position.y = lid.position.y + .06; jar.add(knob);
  const liq = CY(.2, .2, 1, M.glow, 48); liq.geometry.translate(0, .5, 0); liq.position.y = .09; jar.add(liq); TM.liq = liq;
  const liqTop = new THREE.Mesh(new THREE.CircleGeometry(.2, 40), new THREE.MeshBasicMaterial({ color: new THREE.Color(0xcffff6).multiplyScalar(2), transparent: true, opacity: .8, toneMapped: false })); liqTop.rotation.x = -Math.PI / 2; jar.add(liqTop); TM.liqTop = liqTop;
  const core = CY(.045, .045, .44, M.core, 16); core.position.y = .09 + .24; jar.add(core); TM.core = core;
  const bub = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), new THREE.MeshBasicMaterial({ color: 0xe6fffb, transparent: true, opacity: .8, toneMapped: false }), 22); jar.add(bub); TM.bub = bub;
  TM.bubSeed = Array.from({ length: 22 }, (_, i) => ({ a: Math.random() * 6.28, r: .03 + Math.random() * .14, s: .12 + Math.random() * .22, p: Math.random(), z: .008 + Math.random() * .016 }));
  TM.jarY0 = .09;

  /* --- coil + terminals --- */
  const coil = part('coil'); coil.position.copy(jar.position);
  { const pts = []; const turns = 6.5, y0 = .13, y1 = .56;
    for (let i = 0; i <= 260; i++) { const u = i / 260, a = u * turns * Math.PI * 2; pts.push(new THREE.Vector3(Math.cos(a) * .285, y0 + (y1 - y0) * u, Math.sin(a) * .285)); }
    const t = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 420, .02, 10, false), M.copper); t.castShadow = true; coil.add(t);
    const w1 = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([pts[260], new THREE.Vector3(.2, .75, .12), new THREE.Vector3(.1, .88, 0)]), 40, .012, 8), M.copper); coil.add(w1);
    const w2 = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([pts[0], new THREE.Vector3(-.36, .1, .05), new THREE.Vector3(-.55, .12, -.1)]), 40, .012, 8), M.copper); coil.add(w2);
    for (const p of [new THREE.Vector3(.1, .9, 0), new THREE.Vector3(-.55, .12, -.1)]) { const b = new THREE.Mesh(new THREE.SphereGeometry(.03, 18, 14), M.brass); b.position.copy(p); coil.add(b); }
  }

  /* --- magnets (two red horseshoes standing on their tips) --- */
  const mag = part('mag');
  for (const [x, z, ry] of [[.7, -.24, -.5], [.74, .08, .5]]) {
    const g = new THREE.Group(); g.position.set(x, .194 + .15, z); g.rotation.y = ry; mag.add(g);
    const R = .1, rr = .036;
    const arc = new THREE.Mesh(new THREE.TorusGeometry(R, rr, 18, 40, Math.PI), M.red); arc.castShadow = true; g.add(arc);
    for (const s of [-1, 1]) {
      const leg = CY(rr, rr, .1, M.red, 20); leg.position.set(s * R, -.05, 0); g.add(leg);
      const tip = CY(rr * 1.02, rr * 1.02, .05, M.steel, 20); tip.position.set(s * R, -.125, 0); g.add(tip);
      const band = CY(rr * 1.06, rr * 1.06, .006, M.brassD, 20); band.position.set(s * R, -.098, 0); g.add(band);
    }
    g.position.y = .194 + .15;
  }

  /* --- clock --- */
  const clk = part('clock'); clk.position.set(-.42, .194, -.14); clk.rotation.y = .22;
  { const post = CY(.04, .05, .24, M.brassD, 20); post.position.y = .12; clk.add(post);
    const foot = CY(.15, .17, .035, M.brass, 40); foot.position.y = .018; clk.add(foot);
    const grp = new THREE.Group(); grp.position.y = .24 + .35; clk.add(grp); TM.clockGrp = grp;
    const bez = new THREE.Mesh(new THREE.TorusGeometry(.35, .032, 20, 72), M.brass); bez.castShadow = true; grp.add(bez);
    const body = CY(.35, .35, .09, M.dark, 64); body.rotation.x = Math.PI / 2; body.position.z = -.045; grp.add(body);
    const [ft] = tex2d(512, 512, (g, w, h) => {
      const gr = g.createRadialGradient(w / 2, h / 2, 40, w / 2, h / 2, w / 2); gr.addColorStop(0, '#fff6dc'); gr.addColorStop(1, '#e6d2a0'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      g.translate(w / 2, h / 2); g.fillStyle = '#1c1410'; g.strokeStyle = '#1c1410';
      for (let i = 0; i < 60; i++) { const a = i / 60 * Math.PI * 2; g.save(); g.rotate(a); g.lineWidth = i % 5 ? 3 : 8; g.beginPath(); g.moveTo(0, -w * .46); g.lineTo(0, -w * (i % 5 ? .43 : .40)); g.stroke(); g.restore(); }
      g.font = 'bold 54px "DejaVu Serif", Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
      for (let n = 1; n <= 12; n++) { const a = n / 12 * Math.PI * 2; g.fillText(String(n), Math.sin(a) * w * .33, -Math.cos(a) * w * .33); }
      g.font = 'bold 20px "DejaVu Serif", serif'; g.fillStyle = '#7a1c1c'; g.fillText('KEMBALI', 0, 78); g.fillStyle = '#1c1410';
      g.lineWidth = 3; g.beginPath(); g.arc(0, 0, w * .485, 0, 7); g.stroke();
    });
    const face = new THREE.Mesh(new THREE.CircleGeometry(.335, 64), new THREE.MeshStandardMaterial({ map: ft, roughness: .8, metalness: 0, color: 0xb4aa94 })); face.position.z = .002; grp.add(face);
    const gl = new THREE.Mesh(new THREE.CircleGeometry(.335, 48), new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: .05, roughness: .1, clearcoat: 0, specularIntensity: .2, envMap: ENV, envMapIntensity: .6, depthWrite: false })); gl.position.z = .05; gl.renderOrder = 4; grp.add(gl);
    const hand = (len, w, z, m, tail = .04) => { const s = new THREE.Shape(); s.moveTo(-w, -tail); s.lineTo(w, -tail); s.lineTo(w * .55, len * .78); s.lineTo(0, len); s.lineTo(-w * .55, len * .78); s.closePath();
      const e = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: .006, bevelEnabled: false }), m); e.position.z = z; const g = new THREE.Group(); g.add(e); grp.add(g); return g; };
    const blk = new THREE.MeshStandardMaterial({ color: 0x15100d, roughness: .5, metalness: .3 }), rd = new THREE.MeshStandardMaterial({ color: 0xd8353f, roughness: .4, emissive: 0x400000 });
    TM.hands.h = hand(.19, .017, .01, blk); TM.hands.m = hand(.285, .012, .02, blk, .06); TM.hands.s = hand(.3, .004, .03, rd, .08);
    const cap = new THREE.Mesh(new THREE.SphereGeometry(.026, 18, 14), M.brass); cap.position.z = .04; grp.add(cap);
  }

  /* --- LCD panel --- */
  const lcd = part('lcd'); lcd.position.set(-.3, .194, .2); lcd.rotation.x = 0;
  { const box = new THREE.Group(); box.rotation.x = -.42; box.position.y = .17; lcd.add(box);
    const body = RB(.62, .36, .13, .03, M.dark); box.add(body);
    const bez = RB(.55, .29, .02, .015, M.brass); bez.position.z = .062; box.add(bez);
    const [lt, lc] = tex2d(512, 256, () => {}); TM.lcdTex = lt; TM.lcdCanvas = lc;
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(.5, .235), new THREE.MeshBasicMaterial({ map: lt, toneMapped: false })); scr.position.z = .074; box.add(scr);
    const gl = new THREE.Mesh(new THREE.PlaneGeometry(.5, .235), new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: .04, roughness: .1, clearcoat: 0, specularIntensity: .2, envMap: ENV, envMapIntensity: .6, depthWrite: false })); gl.position.z = .078; box.add(gl);
    for (let i = 0; i < 3; i++) { const k = CY(.022, .026, .035, M.brass, 20); k.rotation.x = Math.PI / 2; k.position.set(-.16 + i * .08, -.14, .075); box.add(k); const ind = new THREE.Mesh(new THREE.SphereGeometry(.009, 10, 8), i === 2 ? M.strip : M.red); ind.position.set(.18 + i * .0, -.14 + .0, .07); if (i === 2) box.add(ind); }
    const sup = RB(.5, .05, .22, .01, M.dark); sup.position.set(0, .03, -.02); lcd.add(sup);
  }

  /* --- gauge + pipes --- */
  const gauge = part('gauge'); gauge.position.set(.5, .194, .22);
  { const g = new THREE.Group(); g.position.y = .15; g.rotation.x = -.25; gauge.add(g);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(.115, .02, 16, 48), M.brass); ring.castShadow = true; g.add(ring);
    const [dt] = tex2d(256, 256, (c, w, h) => { c.fillStyle = '#f6ecd0'; c.fillRect(0, 0, w, h); c.translate(w / 2, h / 2); c.strokeStyle = '#1c1410'; c.fillStyle = '#1c1410';
      for (let i = 0; i <= 20; i++) { const a = (-135 + i * 13.5) * Math.PI / 180; c.save(); c.rotate(a); c.lineWidth = i % 5 ? 3 : 7; c.beginPath(); c.moveTo(0, -102); c.lineTo(0, i % 5 ? -88 : -78); c.stroke(); c.restore(); }
      c.fillStyle = '#c4281f'; c.beginPath(); c.arc(0, 0, 100, (-135 + 15 * 13.5 - 90) * Math.PI / 180, (-135 + 20 * 13.5 - 90) * Math.PI / 180); c.arc(0, 0, 86, (-135 + 20 * 13.5 - 90) * Math.PI / 180, (-135 + 15 * 13.5 - 90) * Math.PI / 180, true); c.fill();
      c.fillStyle = '#1c1410'; c.font = 'bold 22px "DejaVu Sans", sans-serif'; c.textAlign = 'center'; c.fillText('ENERGI', 0, 52); });
    const face = new THREE.Mesh(new THREE.CircleGeometry(.108, 40), new THREE.MeshStandardMaterial({ map: dt, roughness: .8, color: 0x8a8070 })); face.position.z = .004; g.add(face);
    const ndl = new THREE.Group(); g.add(ndl); const nm = new THREE.Mesh(new THREE.BoxGeometry(.006, .1, .004), rd0()); nm.position.set(0, .04, .012); ndl.add(nm); TM.needle = ndl;
    const nc = new THREE.Mesh(new THREE.SphereGeometry(.014, 12, 10), M.brass); nc.position.z = .014; g.add(nc);
    const stem = CY(.03, .04, .11, M.brassD, 20); stem.position.y = .05; gauge.add(stem);
    function rd0() { return new THREE.MeshStandardMaterial({ color: 0xd8353f, roughness: .4 }); } }
  const pipes = part('pipes');
  { const c1 = new THREE.CatmullRomCurve3([new THREE.Vector3(.3 + .23, .194 + .15, -.08), new THREE.Vector3(.5, .194 + .17, .0), new THREE.Vector3(.54, .194 + .12, .15)]);
    const p = new THREE.Mesh(new THREE.TubeGeometry(c1, 30, .02, 10), M.brass); p.castShadow = true; pipes.add(p);
    for (const t of [0, .5, 1]) { const r = new THREE.Mesh(new THREE.TorusGeometry(.026, .008, 10, 20), M.brassD); const pt = c1.getPoint(t), tg = c1.getTangent(t); r.position.copy(pt); r.lookAt(pt.clone().add(tg)); pipes.add(r); } }

  for (const k in TM.parts) { TM.parts[k].visible = false; }
}

/* --- LCD drawing --- */
let _lcdKey = '';
function drawLCD(text, sub, tone = 0, glitch = 0) {
  const key = text + '|' + sub + '|' + tone + '|' + glitch; if (key === _lcdKey) return; _lcdKey = key;
  const c = TM.lcdCanvas, g = c.getContext('2d'), w = 512, h = 256;
  g.fillStyle = '#021412'; g.fillRect(0, 0, w, h);
  const col = tone === 2 ? '#ff6a5c' : '#6dffe8';
  g.fillStyle = 'rgba(110,255,232,.05)'; for (let x = 0; x < w; x += 8) g.fillRect(x, 0, 1, h); for (let y = 0; y < h; y += 8) g.fillRect(0, y, w, 1);
  if (text) {
    g.save(); g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = col; g.shadowBlur = 26; g.fillStyle = col;
    let fs = 128; g.font = `bold ${fs}px "DejaVu Sans Mono", monospace`; while (g.measureText(text).width > w - 50 && fs > 40) { fs -= 6; g.font = `bold ${fs}px "DejaVu Sans Mono", monospace`; }
    if (glitch) g.translate((Math.random() - .5) * 10 * glitch, 0); g.fillText(text, w / 2, h * .42);
    g.shadowBlur = 12; g.font = 'bold 40px "DejaVu Sans Mono", monospace'; g.fillText(sub || '', w / 2, h * .8); g.restore();
    if (glitch) { g.fillStyle = col; g.globalAlpha = .5; for (let i = 0; i < 4; i++) g.fillRect(0, Math.random() * h, w, 3 + Math.random() * 6); g.globalAlpha = 1; }
  } else { g.fillStyle = 'rgba(110,255,232,.14)'; g.font = 'bold 38px "DejaVu Sans Mono", monospace'; g.textAlign = 'center'; g.fillText('STANDBY', w / 2, h / 2 + 12); }
  g.fillStyle = 'rgba(0,0,0,.18)'; for (let y = 0; y < h; y += 4) g.fillRect(0, y, w, 2);
  TM.lcdTex.needsUpdate = true;
}
drawLCD('', '');

/* --- paper note + pen on the table --- */
const NOTE = new THREE.Group(); NOTE.position.set(-.62, 1.062, -.95); NOTE.rotation.y = .32; scene.add(NOTE); NOTE.visible = false;
{
  const [pt] = tex2d(1024, 740, (g, w, h) => {
    g.fillStyle = '#f4ead0'; g.fillRect(0, 0, w, h); const r = mulberry(9);
    for (let i = 0; i < 1800; i++) { g.fillStyle = `rgba(120,90,50,${r() * .05})`; g.fillRect(r() * w, r() * h, 1 + r() * 3, 1); }
    g.fillStyle = 'rgba(0,0,0,.07)'; g.fillRect(0, h / 2 - 2, w, 4); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(0, h / 2 + 2, w, 3);
    g.strokeStyle = 'rgba(80,110,170,.35)'; g.lineWidth = 2; for (let y = 150; y < h; y += 64) { g.beginPath(); g.moveTo(40, y); g.lineTo(w - 40, y); g.stroke(); }
    g.strokeStyle = 'rgba(190,60,60,.5)'; g.beginPath(); g.moveTo(96, 40); g.lineTo(96, h - 40); g.stroke();
    g.fillStyle = '#14246e'; g.textBaseline = 'alphabetic';
    const line = (s, y, size) => { let x = 130; for (const ch of s) { g.save(); g.translate(x, y + (r() - .5) * 8); g.rotate((r() - .5) * .12); g.font = `italic bold ${size * (.93 + r() * .14)}px "DejaVu Sans", sans-serif`; g.fillText(ch, 0, 0); x += g.measureText(ch).width * 1.02; g.restore(); } };
    line('MASUKIN', 270, 104); line('PULPENNYA.', 420, 104);
    g.strokeStyle = '#14246e'; g.lineWidth = 7; g.beginPath(); g.moveTo(130, 450); for (let x = 0; x < 760; x += 20) g.lineTo(130 + x, 456 + (r() - .5) * 6); g.stroke();
    g.beginPath(); g.arc(850, 120, 44, 0, 7); g.stroke(); g.beginPath(); g.arc(850, 120, 8, 0, 7); g.fillStyle = '#14246e'; g.fill();
    g.fillStyle = 'rgba(110,70,40,.18)'; g.beginPath(); g.arc(800, 600, 60, 0, 7); g.fill(); g.strokeStyle = 'rgba(110,70,40,.3)'; g.lineWidth = 5; g.beginPath(); g.arc(800, 600, 60, 0, 7); g.stroke();
  });
  const sheet = new THREE.Mesh(new THREE.PlaneGeometry(.4, .29), new THREE.MeshStandardMaterial({ map: pt, roughness: .9, color: 0xb0a898 })); sheet.rotation.x = -Math.PI / 2; sheet.position.y = .004; sheet.receiveShadow = true; NOTE.add(sheet);
  const under = RB(.404, .004, .294, .001, std(0xe8dcc0, { roughness: .9 })); under.position.y = .0; NOTE.add(under);
}
function mulberry(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function makePen() {
  const g = new THREE.Group(); const L = .15;
  const body = CY(.0105, .0105, L, mat({ color: 0xd8353f, metalness: .15, roughness: .25, envMapIntensity: 1.2 }), 18); body.rotation.z = Math.PI / 2; g.add(body);
  const cap = CY(.0115, .0115, .04, mat({ color: 0xbdb6aa, metalness: .1, roughness: .45, envMapIntensity: .3 }), 18); cap.rotation.z = Math.PI / 2; cap.position.x = -L / 2 + .02; g.add(cap);
  const tip = new THREE.Mesh(new THREE.ConeGeometry(.0105, .03, 18), mat({ color: 0x15100d, metalness: .4, roughness: .4 })); tip.rotation.z = Math.PI / 2; tip.position.x = L / 2 + .015; g.add(tip);
  const clip = RB(.05, .003, .006, .001, M.steel); clip.position.set(-L / 2 + .02, .012, 0); g.add(clip);
  g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g;
}
const PEN = makePen(); scene.add(PEN); PEN.visible = false;
const HALO = new THREE.Sprite(new THREE.SpriteMaterial({ map: (() => { const [t] = tex2d(128, 128, (g, w, h) => { const gr = g.createRadialGradient(64, 64, 4, 64, 64, 64); gr.addColorStop(0, 'rgba(255,230,200,.9)'); gr.addColorStop(.4, 'rgba(255,170,120,.35)'); gr.addColorStop(1, 'rgba(255,150,100,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }); return t; })(), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, toneMapped: false }));
HALO.scale.set(.5, .5, .5); HALO.visible = false; scene.add(HALO);

/* --- smoke --- */
const SMOKE = [];
{ const [st] = tex2d(256, 256, (g, w, h) => { const gr = g.createRadialGradient(128, 128, 6, 128, 128, 128); gr.addColorStop(0, 'rgba(210,205,215,.55)'); gr.addColorStop(.5, 'rgba(170,165,180,.22)'); gr.addColorStop(1, 'rgba(150,145,160,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  const r = mulberry(5);
  for (let i = 0; i < 34; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: st, transparent: true, depthWrite: false, opacity: 0, color: 0xb9b3c6 })); s.userData = { x: -2.4 + r() * 4.8, y: .1 + r() * 1.6, z: -1.8 + r() * 4.6, v: .03 + r() * .06, sz: 1.2 + r() * 1.8, ph: r() * 6.28, rot: (r() - .5) * .6 }; scene.add(s); SMOKE.push(s); } }
function smokeUpdate(t, amt) {
  for (const s of SMOKE) { const u = s.userData; s.position.set(u.x + Math.sin(t * .15 + u.ph) * .25, u.y + ((t * u.v) % 1.2) - .3, u.z + Math.cos(t * .12 + u.ph) * .2); s.scale.setScalar(u.sz * (1 + .08 * Math.sin(t * .4 + u.ph))); { const dc = s.position.distanceTo(camera.position); s.material.opacity = amt * .32 * (.55 + .45 * Math.sin(t * .3 + u.ph)) * clamp(dc / 2.2); } s.material.rotation = t * u.rot * .2; s.visible = amt > .01; }
}

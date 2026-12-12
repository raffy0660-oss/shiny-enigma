/* ================= TIMELINE EP1 "10 Detik" — 3D penuh, 60 fps. renderAt(t) deterministik ================= */
Math.random = rnd0;
const WORDS = __WORDS__;
const VOENV = __VOENV__;
const DUR = 70.5;
const DIALOG = [[3.955, 6.040], [19.040, 20.495], [27.305, 29.100], [37.850, 39.945], [54.345, 55.520], [67.180, 68.495]];
const inDialog = t => DIALOG.some(([a, b]) => t >= a - .05 && t < b + .1);
const EASE = { lin: k => k, io: k => k * k * (3 - 2 * k), out: k => 1 - Math.pow(1 - k, 3), in: k => k * k * k,
  back: k => { const c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2); } };
/* kurva zoom hasil bedah referensi (kamus-kamera.md bagian 3) */
const CURV = {
  lin: k => k, io: EASE.io, out: EASE.out, in: k => k * k * k,
  punch: k => (1 - Math.pow(2, -9 * k)) / (1 - Math.pow(2, -9)),                                   // lonjakan di awal lalu decay eksponensial
  ramp: k => k < .72 ? .14 * Math.pow(k / .72, 2.2) : .14 + .86 * (1 - Math.pow(1 - (k - .72) / .28, 3)), // merambat lambat lalu rem mendadak
  spring: k => { const c1 = 1.25, c3 = c1 + 1; return 1 + c3 * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2); }, // melewati target lalu mendarat
  dbl: k => .5 * CURV.punch(clamp(k * 2)) + .5 * CURV.punch(clamp((k - .45) * 2)),                 // dua lonjakan
};
const word = (s, from = 0) => WORDS.find(w => w.t0 >= from && w.w.toLowerCase().replace(/[^a-z]/g, '') === s);
const T = (s, from) => { const w = word(s, from); if (!w) throw new Error('kata tak ketemu: ' + s); return w.t0; };
const wordAt = (t) => { for (let i = WORDS.length - 1; i >= 0; i--) if (t >= WORDS[i].t0) return WORDS[i]; return WORDS[0]; };
/* ---------- tata letak lab (meja & mesin waktu diperkecil 72%, di tepi meja) ---------- */
TM.root.position.set(.45, .86, -.5); TM.root.scale.setScalar(.45);
const toW = (x, y, z) => TM.root.localToWorld(new THREE.Vector3(x, y, z));
const JARTOP = toW(.3, .92, -.08), CLOCKC = toW(-.42, .194 + .59, -.14), LCDC = toW(-.3, .194 + .17, .24);
const STREAM = new THREE.Mesh(new THREE.CylinderGeometry(.011, .014, 1.05, 12), new THREE.MeshBasicMaterial({ color: new THREE.Color(0x9ffff0).multiplyScalar(2), transparent: true, opacity: .85, toneMapped: false })); STREAM.visible = false; scene.add(STREAM);
const JARL = new THREE.PointLight(0x5fe8d8, 0, 5, 2); JARL.position.set(JARTOP.x, JARTOP.y - .2, JARTOP.z + .3); scene.add(JARL);
const SCRL = new THREE.PointLight(0x6dffe8, 0, 2.5, 2); SCRL.position.set(LCDC.x, LCDC.y + .1, LCDC.z + .3); scene.add(SCRL);
const NOTEP = [-.7, .862, -.45], PENREST = [-.1, .875, -.25];
const ev = {}; ev.pour0 = T('tuang'); ev.pour1 = T('banget') + .3; ev.stop = T('berhenti') + .25; ev.rev0 = T('mulai', ev.stop); ev.blast = 29.0;
ev.penOut = T('kuping') - .35; ev.penHit = 43.55; ev.lcd0 = T('layar', 50); ev.lcdN = T('minus');
const REVEAL = { base: T('bikin') + .05, jar: T('wadah', 14.5) + .05, coil: T('tembaga') + .05, mag: T('magnet') + .03, clock: T('jam', 17.9) + .05, lcd: T('wadah', 14.5) + .5, gauge: T('tembaga') + .35, pipes: T('tembaga') + .3 };
/* ---------- cahaya ---------- */
const HEMI = (() => { let h; scene.traverse(o => { if (o.isHemisphereLight) h = o; }); return h; })();
scene.add(sun.target);
const LP = {
  dark:   { hemi: .10, sun: .25, rim: .5, teal: 1, win: .06, lamp: .05, jar: 2, exp: .9, bloom: .55, fog: .05, fc: 0x14101a, pane: .08, vig: .55 },
  bright: { hemi: .85, sun: 1.7, rim: 1.0, teal: 1.2, win: 1, lamp: 1, jar: .8, exp: .88, bloom: .28, fog: .008, fc: 0x2a1f2a, pane: 1, vig: .4 },
  warm:   { hemi: .75, sun: 1.5, rim: 1.0, teal: 1.5, win: .9, lamp: .9, jar: 1.6, exp: .88, bloom: .32, fog: .01, fc: 0x2a1f2a, pane: .95, vig: .45 },
  teal:   { hemi: .22, sun: .25, rim: .6, teal: 2.2, win: .1, lamp: .12, jar: 3, exp: .95, bloom: .6, fog: .025, fc: 0x0c1a1c, pane: .1, vig: .6 },
  tealHi: { hemi: .42, sun: .4, rim: .9, teal: 1.8, win: .2, lamp: .2, jar: 2.2, exp: 1, bloom: .8, fog: .02, fc: 0x0e2426, pane: .2, vig: .55 },
  smoke:  { hemi: .22, sun: .25, rim: .7, teal: 1, win: .12, lamp: .1, jar: 3, exp: .95, bloom: .5, fog: .04, fc: 0x1a1620, pane: .12, vig: .6 },
  gloom:  { hemi: .35, sun: .6, rim: .7, teal: 1.2, win: .3, lamp: .35, jar: 2, exp: .95, bloom: .4, fog: .03, fc: 0x1c1622, pane: .3, vig: .55 },
  blast:  { hemi: 1.2, sun: 2.4, rim: 1.6, teal: 3.5, win: 1.4, lamp: 1.4, jar: 8, exp: 1.0, bloom: 1.2, fog: .008, fc: 0x9affee, pane: 2, vig: .2 },
  blaze:  { hemi: .5, sun: .25, rim: .7, teal: 0.6, win: .15, lamp: .25, jar: 1, exp: 1.05, bloom: .5, fog: .02, fc: 0x1c0d08, pane: .08, vig: .6 },
  red:    { hemi: .28, sun: .35, rim: .5, teal: 1.5, win: .1, lamp: .1, jar: 4, exp: .95, bloom: .65, fog: .035, fc: 0x2a0c10, pane: .15, vig: .6 },
  night:  { hemi: .35, sun: .9, sunC: 0x86a2e8, rim: .3, teal: 0, win: 0, lamp: 0, jar: 0, exp: .95, bloom: .6, fog: .006, fc: 0x0a0f22, pane: 0, vig: .5 },
  golden: { hemi: 1.0, sun: 2.8, sunC: 0xffc27a, rim: .5, teal: 0, win: 0, lamp: 0, jar: 0, exp: .9, bloom: .32, fog: .004, fc: 0xf0b878, pane: 0, vig: .35 },
  clk:    { hemi: .35, sun: 0, rim: 0, teal: 0, win: 0, lamp: 0, jar: 0, exp: 1, bloom: .6, fog: .012, fc: 0x120c0a, pane: 0, vig: .6 },
  jar:    { hemi: .5, sun: 0, rim: 0, teal: 0, win: 0, lamp: 0, jar: 0, exp: 1, bloom: .75, fog: .02, fc: 0x0a4a48, pane: 0, vig: .5 },
  tun:    { hemi: .3, sun: 0, rim: 0, teal: 0, win: 0, lamp: 0, jar: 0, exp: 1, bloom: .9, fog: .004, fc: 0x02040a, pane: 0, vig: .4 },
};
const lpMix = (a, b, k) => { const r = {}; for (const key in a) { if (key === 'fc') r.fc = new THREE.Color(a.fc).lerp(new THREE.Color(b.fc), k); else if (key === 'sunC') r.sunC = a.sunC; else r[key] = lerp(a[key], b[key], k); } r.sunC = (k < .5 ? a : b).sunC ?? 0xffb87a; return r; };
const lp0 = (p) => { const r = { ...p }; r.fc = new THREE.Color(p.fc); r.sunC = p.sunC ?? 0xffb87a; return r; };
const LOCC = { LAB: { c: [.3, 0, -.2], ext: 4, sd: [-5, 4, 1] }, EXT: { c: [0, 0, -80], ext: 14, sd: [-8, 10, 6] }, CLK: { c: [80, 0, -80], ext: 8, sd: [0, 2, 8] }, JAR: { c: [-80, 0, -80], ext: 6, sd: [0, 5, 2] }, TUN: { c: [0, 0, -400], ext: 6, sd: [0, 2, 4] } };
function applyLight(p, flick, loc) {
  HEMI.intensity = p.hemi * flick; sun.intensity = p.sun * flick; sun.color.setHex(p.sunC); rim.intensity = p.rim; tealFill.intensity = p.teal; bnc.intensity = .6 * Math.min(1, p.hemi * 1.2);
  WINL.forEach(l => l.intensity = 5 * p.win * flick); LAMP.intensity = 4 * p.lamp * flick;
  const pc = p.pane * flick; PANES.forEach(m => m.color.setRGB(.98 * pc, .72 * pc, .47 * pc)); BULB.material.color.setRGB(1 * (.2 + p.lamp) * 3, .82 * (.2 + p.lamp) * 3, .5 * (.2 + p.lamp) * 3);
  SHAFTS.forEach(s => s.material.opacity = .26 * clamp(p.pane * .9, 0, 1) * flick);
  JARL.intensity = p.jar * (TM.level || 0);
  FX.uOL.value = ({ LAB: 1, EXT: .9, CLK: .6, JAR: .45, TUN: 0 })[loc] ?? 1; FX.uOLpx.value = 2.4 * H / 1280; FX.uRes.value.set(W, H);
  renderer.toneMappingExposure = p.exp; bloom.strength = p.bloom * .5; bloom.threshold = 1.6; bloom.radius = .55;
  scene.fog.density = p.fog; scene.fog.color.copy(p.fc); scene.background.copy(p.fc).multiplyScalar(loc === 'LAB' ? .6 : 1);
  FX.uVig.value = p.vig;
  const c = LOCC[loc]; sun.target.position.set(...c.c); sun.position.set(c.c[0] + c.sd[0], c.c[1] + c.sd[1], c.c[2] + c.sd[2]); const sc = sun.shadow.camera; if (sc.right !== c.ext) { sc.left = -c.ext; sc.right = c.ext; sc.top = c.ext; sc.bottom = -c.ext; sc.far = c.ext * 5; sc.updateProjectionMatrix(); }
}
/* ---------- kamera ---------- */
const C = (fx, fy, fz, d, yaw, el, roll = 0, fov = 30) => ({ fx, fy, fz, d, yaw, el, roll, fov });
const Hd = (dx, dy, dz, d, yaw, el, roll = 0, fov = 30) => ({ ...C(dx, dy, dz, d, yaw, el, roll, fov), head: 1 });
const SHOTS = [
  // 1 hook: terbang dari udara menukik ke jendela gedung yang terbakar (ramp: merambat lalu rem), tembus jendela
  { a: 0, b: 1.9, loc: 'EXT', L: 'night', burn: 1, curve: 'ramp', from: C(1.5, 3.2, -80, 24, 30, 24, 7, 36), to: C(2.5, 1.9, -78.7, 1.5, 4, 1, -3, 30), dof: .0, shake: [[0, .8, .5], [1.5, .4, .4]] },
  // 2 dalam lab hancur: mulai close di Rafi, pull-out + orbit (kurva spring)
  { a: 1.9, b: 3.96, loc: 'LAB', L: 'blaze', fire: 1, smoke: .35, curve: 'out', from: Hd(.05, -.15, 0, 1.25, 24, -6, 8), to: Hd(0, .0, 0, 4.0, -28, 9, 2), shake: [[1.95, .6, .5]], dof: .02 },
  // 3 "Oke. Gw bisa jelasin": punch-in wajah, dua lonjakan (di "Oke" dan "jelasin")
  { a: 3.96, b: 5.9, loc: 'LAB', L: 'blaze', fire: 1, smoke: .3, curve: 'dbl', from: Hd(0, .02, 0, 2.5, 14, 2, -3), to: Hd(0, .02, 0, .9, 5, 3, -8), shake: [[3.98, .5, .6], [5.4, .3, .5]], dof: .03 },
  // 4a "3 jam sebelumnya": gedung utuh sore hari, terbang rendah menuju pintu
  { a: 5.9, b: 7.58, loc: 'EXT', L: 'golden', burn: 0, day: 1, curve: 'ramp', from: C(-1, .9, -68, 15, -10, 2, -1, 36), to: C(.4, 1.8, -78.8, 2.4, -2, 3, 0, 30), dof: 0 },
  // 4b lab terang: Rafi masuk berjalan, kamera rendah lebar lalu mendekat
  { a: 7.58, b: 9.5, loc: 'LAB', L: 'bright', curve: 'io', from: C(.4, 1.0, .8, 5.6, -40, 5, -3, 34), to: C(.5, 1.1, .4, 3.4, -10, 3, 0, 30), dof: .015 },
  // 4c "Satu tetes" punch-in ke Rafi pegang tabung
  { a: 9.5, b: 11.1, loc: 'LAB', L: 'bright', curve: 'punch', from: Hd(.05, -.05, 0, 3.0, 14, 3, 3), to: Hd(.0, -.05, 0, 1.4, 8, 2, -2), dof: .025 },
  // 4d "lampu seminggu": tilt naik ke bohlam
  { a: 11.1, b: 11.93, loc: 'LAB', L: 'bright', curve: 'out', from: C(.35, 1.9, .1, 2.8, 12, -8, 3, 30), to: C(.2, 2.55, -.2, 1.0, 4, -22, -2, 30), dof: .02 },
  // 5 tabung digoyang: ikuti tabung, close macro
  { a: 11.93, b: 14.57, loc: 'LAB', L: 'bright', curve: 'punch', track: 'tube', from: C(0, 0, 0, 1.4, 22, 4, 4, 30), to: C(0, 0, 0, .65, 2, 2, 9, 28), dof: .05, shake: [[12.88, .5, .3]] },
  // 6 merakit di meja
  { a: 14.57, b: 15.76, loc: 'LAB', L: 'warm', curve: 'out', from: C(.3, 0.9, -.5, 3.6, 10, 78, 5), to: C(.5, 0.9, -.5, 1.9, 0, 70, -2), dof: .02 },
  { a: 15.76, b: 16.9, loc: 'LAB', L: 'warm', curve: 'punch', from: C(.6, 1.1, -.5, 2.3, 48, 20, 4), to: C(.5, 1.25, -.55, 1.1, 24, 10, 0), dof: .04 },
  { a: 16.9, b: 18.0, loc: 'LAB', L: 'warm', curve: 'io', from: C(.95, 1.15, -.45, 1.7, -42, 14, -3), to: C(.7, 1.2, -.5, .9, -16, 8, 2), dof: .05 },
  { a: 18.0, b: 19.04, loc: 'LAB', L: 'warm', curve: 'punch', from: C(.2, 1.45, -.62, 2.2, 38, 4, 3), to: C(.2, 1.42, -.62, .95, 8, 2, 0), dof: .04 },
  // 7 "Jangan tanya kenapa jam"
  { a: 19.04, b: 20.5, loc: 'LAB', L: 'bright', curve: 'punch', from: Hd(0, .0, 0, 2.2, -22, 3, 6), to: Hd(0, .0, 0, .9, -8, 2, -6), dof: .03 },
  // 8 tuang
  { a: 20.5, b: 22.9, loc: 'LAB', L: ['bright', 'teal'], curve: 'io', from: C(.8, 1.35, -.45, 2.4, 62, 12, 5), to: C(.72, 1.42, -.6, 1.15, 34, 8, 1), dof: .035 },
  // 9 menyelam ke dalam toples (cairan)
  { a: 22.9, b: 23.67, loc: 'JAR', L: 'jar', curve: 'in', from: C(-80, -4.5, -80, 2.8, 30, -12, 0, 58), to: C(-80, 3.5, -80, 2.8, 140, -6, 0, 58), flashIn: 1, dof: .0 },
  // 10 jarum jam: close-up lalu berhenti
  { a: 23.67, b: 26.2, loc: 'LAB', L: 'teal', curve: 'io', from: C(CLOCKC.x, CLOCKC.y, CLOCKC.z, 1.6, 26, 4), to: C(CLOCKC.x, CLOCKC.y, CLOCKC.z, .55, 3, 0, 0), dof: .03 },
  // 11 menyelam ke dalam jam: roda gigi berputar mundur
  { a: 26.2, b: 27.3, loc: 'CLK', L: 'clk', curve: 'ramp', from: C(80, 0, -80, 7, 0, 0, -6, 52), to: C(80, 0, -80, 1.0, 14, 4, 10, 58), flashIn: 1, dof: .0 },
  // 12 "bukan arah yang bener": wajah ngeri, miring
  { a: 27.3, b: 29.0, loc: 'LAB', L: 'red', curve: 'in', from: Hd(0, 0, 0, 1.7, 8, 0, -8), to: Hd(0, 0, 0, .8, 3, 0, 12), shake: [[27.4, .6, .35], [28.3, .6, .5]], dof: .03 },
  // 13 setelah ledakan: crane turun
  { a: 29.0, b: 31.0, loc: 'LAB', L: 'smoke', fire: .55, smoke: 1, curve: 'out', from: C(.2, .8, .8, 7.5, -14, 70, 7, 32), to: C(.25, .8, .9, 4.2, -8, 10, 2, 30), shake: [[29.0, .9, .7]], dof: .02 },
  { a: 31.0, b: 33.0, loc: 'LAB', L: 'smoke', fire: .3, smoke: .8, curve: 'io', from: C(.3, .7, .9, 3.6, -30, 6, -3), to: C(0, 1.0, .4, 2.4, -15, 12, 2), dof: .02 },
  { a: 33.0, b: 34.12, loc: 'LAB', L: 'smoke', fire: .15, smoke: .6, curve: 'io', from: C(-.45, 0.9, -.1, 1.8, 20, 35, 3), to: C(-.7, 0.9, -.45, 1.1, 10, 55, -3), dof: .03 },
  // 14 kertas: close-up top-down, punch di "masukin"
  { a: 34.12, b: 37.85, loc: 'LAB', L: 'smoke', fire: .05, smoke: .5, curve: 'dbl', from: C(-.7, 0.87, -.45, 1.0, -6, 66, 0), to: C(-.7, 0.87, -.45, .5, 2, 76, 2), dof: .04 },
  // 15 "gak pernah nulis ini"
  { a: 37.85, b: 39.95, loc: 'LAB', L: 'gloom', smoke: .4, curve: 'in', from: Hd(0, 0, 0, 2.4, -12, 5, -4), to: Hd(0, 0, 0, 1.1, -6, 3, 8), dof: .03 },
  // 16 pulpen: lewat kepala ke kuping, lalu ikuti pulpen terbang
  { a: 39.95, b: 41.45, loc: 'LAB', L: 'gloom', smoke: .3, curve: 'ramp', from: Hd(.15, .05, 0, 3.2, 38, 3, 0), to: Hd(-.12, .05, 0, .42, 78, -2, -8), dof: .02 },
  { a: 41.45, b: 43.55, loc: 'LAB', L: 'gloom', smoke: .2, curve: 'io', track: 'pen', from: C(0, 0, 0, 1.6, 12, 6, -4), to: C(0, 0, 0, .8, -10, 16, 4), dof: .03 },
  // 17 pulpen jatuh ke dalam cairan lalu hilang
  { a: 43.55, b: 44.84, loc: 'JAR', L: 'jar', curve: 'io', track: 'pen2', from: C(0, 0, 0, 2.2, 20, 8, 0, 50), to: C(0, 0, 0, 1.3, 70, -4, 0, 50), flashIn: 1, dof: .02 },
  // 18 nengok ke meja: pulpen muncul di meja
  { a: 44.84, b: 47.5, loc: 'LAB', L: 'warm', curve: 'io', from: C(.5, 1.2, -.1, 3.4, 38, 28, -6), to: C(PENREST[0], 0.92, PENREST[2], 1.2, 8, 42, 3), dof: .03 },
  { a: 47.5, b: 50.28, loc: 'LAB', L: 'warm', curve: 'io', from: C(PENREST[0], 0.92, PENREST[2], 1.2, 8, 42, 3), to: C(.2, 1.15, -.4, 2.0, -6, 22, -2), dof: .03 },
  // 19 layar kecil: "minus sepuluh detik"
  { a: 50.28, b: 54.34, loc: 'LAB', L: 'warm', curve: 'in', from: C(LCDC.x, LCDC.y, LCDC.z, 2.2, -18, 10, -2), to: C(LCDC.x, LCDC.y, LCDC.z, .62, -24, 6, 0), dof: .03 },
  // 20 "Ini bukan baterai"
  { a: 54.34, b: 55.52, loc: 'LAB', L: 'bright', curve: 'out', from: Hd(0, -.3, 0, 2.2, 6, -18, 4), to: Hd(0, -.1, 0, 1.2, 8, -8, -3), dof: .03 },
  // 21 orbit 360 mengitari Rafi
  { a: 55.52, b: 62.69, loc: 'LAB', L: ['tealHi', 'tealHi'], curve: 'io', path: (k, o) => { o.el = k < .5 ? lerp(-12, 40, EASE.io(k * 2)) : lerp(40, 5, EASE.io((k - .5) * 2)); o.d += 1.3 * Math.sin(k * Math.PI); }, from: Hd(0, -.2, 0, 2.5, 0, 3), to: Hd(0, -.2, 0, 3.6, 340, 6), dof: .02 },
  // 22 masuk ke layar LCD -> terowongan waktu
  { a: 62.69, b: 63.7, loc: 'LAB', L: 'tealHi', curve: 'ramp', from: C(LCDC.x, LCDC.y, LCDC.z, 1.5, 6, 6, 0), to: C(LCDC.x, LCDC.y, LCDC.z + .05, .12, 0, 4, 0, 26), dof: .02, shake: [[63.1, .5, .3]] },
  { a: 63.7, b: 67.18, loc: 'TUN', L: 'tun', curve: 'lin', flashIn: 1, free: (t) => {
      const K = [[63.7, 1], [64.36, 15], [65.19, 29], [66.36, 51], [67.18, 82]]; let i = 0; while (i < K.length - 2 && t > K[i + 1][0]) i++; const u = clamp((t - K[i][0]) / (K[i + 1][0] - K[i][0]));
      const z = -400 + 0 - lerp(K[i][1], K[i + 1][1], u * u * (3 - 2 * u) * .6 + u * .4); const rr = (t - 63.7) * (t > 66.3 ? 1.3 : .5);
      return { px: Math.sin(t * 1.7) * .25, py: Math.cos(t * 1.3) * .2, pz: z, lx: 0, ly: 0, lz: z - 10, roll: rr * 6, fov: lerp(55, 95, clamp((t - 63.7) / 3.4) ** 1.5) }; }, from: C(0, 0, 0, 1, 0, 0), to: C(0, 0, 0, 1, 0, 0), dof: 0 },
  // 23 "Ke mana dulu, ya?" smirk
  { a: 67.18, b: 68.5, loc: 'LAB', L: 'tealHi', curve: 'punch', from: Hd(0, -.1, 0, 2.5, 3, -14, 0), to: Hd(0, 0, 0, .95, 6, -3, -4), flashIn: 1, dof: .03 },
  { a: 68.5, b: 71, loc: 'LAB', L: 'dark', curve: 'lin', from: Hd(0, 0, 0, .95, 6, 1, -4), to: Hd(0, 0, 0, .95, 6, 1, -4), dof: .03 },
];
const FLASHES = [[1.82, .3, .9], [5.82, .35, 1], [7.5, .3, .8], [22.9, .4, .8], [26.2, .35, .8], [29.0, 1.1, 1], [43.55, .4, .9], [44.84, .35, .8], [55.52, .35, .8], [63.62, .25, .9], [64.36, .12, .35], [65.19, .12, .35], [66.36, .2, .55], [67.17, .5, 1], [68.45, .8, 1]];
const shotAt = (t) => { for (let i = SHOTS.length - 1; i >= 0; i--) if (t >= SHOTS[i].a) return [SHOTS[i], i]; return [SHOTS[0], 0]; };
const penP = new THREE.Vector3(), _hp = new THREE.Vector3(), _tp = new THREE.Vector3();
const HEADPOS = new THREE.Vector3(); const PENPOS = new THREE.Vector3();
function penPath(u) { const a = EARP, b = JARTOP.clone().add(new THREE.Vector3(0, .15, 0)), c = a.clone().lerp(b, .5); c.y += .45; c.x += .15; return a.clone().multiplyScalar((1 - u) * (1 - u)).add(c.clone().multiplyScalar(2 * (1 - u) * u)).add(b.clone().multiplyScalar(u * u)); }
const EARP = new THREE.Vector3();
function camAt(t) {
  if (window.__ppCam) { const o = window.__ppCam(); o.fx += HEADPOS.x; o.fy += HEADPOS.y; o.fz += HEADPOS.z; return { ...o, shot: shotAt(t)[0] }; }
  const [s] = shotAt(t); const k = clamp((t - s.a) / (s.b - s.a)); const e = (CURV[s.curve] || CURV.io)(k);
  if (s.free) { const f = s.free(t); return { free: f, roll: f.roll, fov: f.fov, shot: s }; }
  const o = {}; for (const key of ['fx', 'fy', 'fz', 'yaw', 'el', 'roll', 'fov']) o[key] = lerp(s.from[key], s.to[key], e);
  o.d = Math.exp(lerp(Math.log(s.from.d), Math.log(s.to.d), e));
  if (s.path) s.path(k, o);
  if (s.from.head) { o.fx += HEADPOS.x; o.fy += HEADPOS.y; o.fz += HEADPOS.z; }
  if (s.track === 'tube') { TUBE.getWorldPosition(_tp); o.fx = _tp.x; o.fy = _tp.y + .05; o.fz = _tp.z; }
  if (s.track === 'pen') { const u = clamp((t - ev.penOut) / (ev.penHit - ev.penOut)); const pp = penPath(EASE.io(u)); o.fx = pp.x; o.fy = pp.y; o.fz = pp.z; }
  if (s.track === 'pen2') { const u = clamp((t - 43.55) / 1.1); o.fx = -80; o.fy = lerp(3.5, -2.2, u * u); o.fz = -80; }
  let amp = 0; for (const [t0, dur, a] of (s.shake || [])) { const u = (t - t0) / dur; if (u >= 0 && u <= 1) amp += a * (1 - u) * (1 - u); }
  if (amp > 0) { const q = t * 38; o.fx += noise1(q) * amp * .03; o.fy += noise1(q + 40) * amp * .03; o.roll += noise1(q + 80) * amp * 1.6; }
  o.fx += noise1(t * .7) * .004; o.fy += noise1(t * .6 + 9) * .004; o.roll += noise1(t * .5 + 3) * .3;
  return { ...o, shot: s };
}
function placeCamera(o) {
  if (o.free) { const f = o.free; camera.position.set(f.px, f.py, f.pz); camera.up.set(0, 1, 0); camera.lookAt(f.lx, f.ly, f.lz); camera.rotateZ(-f.roll * D); camera.fov = f.fov; }
  else { const y = o.yaw * D, e = o.el * D; camera.position.set(o.fx + o.d * Math.sin(y) * Math.cos(e), o.fy + o.d * Math.sin(e), o.fz + o.d * Math.cos(y) * Math.cos(e)); camera.up.set(0, 1, 0); camera.lookAt(o.fx, o.fy, o.fz); camera.rotateZ(-o.roll * D); camera.fov = o.fov; }
  camera.updateProjectionMatrix(); camera.updateMatrixWorld();
}
/* ---------- properti ---------- */
const popScale = (t, t0, dur = .45) => { const k = clamp((t - t0) / dur); return k <= 0 ? 0.0001 : EASE.back(k); };
const pulse = (t, t0, d = .3) => { const u = t - t0; return u < 0 || u > 1.5 ? 0 : Math.exp(-u / d) * Math.min(1, u / .04); };
const mouthAt = t => { let s = 0; for (let k = -6; k <= 6; k++) s += VOENV[Math.max(0, Math.round(t * 100) + k * 2)] ?? 0; const e = s / 13 / 100; return clamp((e - .14) / .5) ** .9; };
const STREAMV = new THREE.Vector3(0, 1, 0);
function propsAt(t) {
  for (const name in REVEAL) { const g = TM.parts[name]; if (!g) continue; g.visible = t >= REVEAL[name]; g.scale.setScalar(Math.max(popScale(t, REVEAL[name]), .0001)); }
  TM.level = sstep(ev.pour0 + .3, ev.pour1, t) * .86 + (t > ev.pour1 ? .04 * Math.sin(t * 2) : 0);
  const lv = TM.level; TM.liq.scale.y = Math.max(lv * .52, .0001); TM.liq.visible = lv > .005; TM.liqTop.position.y = TM.jarY0 + lv * .52 + .002; TM.liqTop.visible = lv > .005;
  const surge = t > 55.5 && t < 62.69 ? 1.6 : (t > 62.69 ? 2.2 : 1);
  TM.core.visible = lv > .1; TM.core.scale.set(1 + .15 * Math.sin(t * 9) * (surge - .5), Math.max(lv * 1.1, .01), 1 + .15 * Math.sin(t * 9)); TM.core.position.y = TM.jarY0 + lv * .26;
  TM.liq.material.emissiveIntensity = (.9 + .4 * Math.sin(t * 3)) * surge * (t > ev.blast ? 1.4 : 1);
  TM.bub.visible = lv > .05; const m = new THREE.Matrix4(), sc = new THREE.Vector3(), q = new THREE.Quaternion();
  for (let i = 0; i < 22; i++) { const b = TM.bubSeed[i]; const ph = (t * b.s * surge + b.p) % 1; const a = b.a + t * .6; sc.setScalar(b.z * (1 - ph * .3)); m.compose(new THREE.Vector3(Math.cos(a) * b.r, TM.jarY0 + .02 + lv * .5 * ph, Math.sin(a) * b.r), q, sc); TM.bub.setMatrixAt(i, m); } TM.bub.instanceMatrix.needsUpdate = true;
  // aliran cairan dari mulut tabung ke atas toples
  const ps = clamp((t - ev.pour0) / .35) * (1 - clamp((t - ev.pour1 + .2) / .4));
  STREAM.visible = ps > .02 && window.__loc === 'LAB'; if (STREAM.visible) { const mo = new THREE.Vector3(0, .15, 0); TUBE.localToWorld(mo); const to = JARTOP.clone(); const dir = to.clone().sub(mo), len = dir.length(); STREAM.geometry.dispose?.(); STREAM.position.copy(mo).add(to).multiplyScalar(.5); STREAM.scale.set(ps, len / 1.05, ps); STREAM.quaternion.setFromUnitVectors(STREAMV, dir.normalize()); STREAM.material.opacity = .85 * ps; }
  // jarum jam
  let sec; if (t < ev.stop) { const ts = Math.floor(t), fr = t - ts; sec = (ts + (1 - Math.pow(1 - clamp(fr * 6), 3)) + 20) * 6; } else { const s0 = (Math.floor(ev.stop) + 1 + 20) * 6; sec = t < ev.rev0 ? s0 + Math.sin(t * 90) * 1.2 : s0 - (t - ev.rev0) * 480 * (1 + (t > 62.69 ? 3 : 0) + sstep(55, 62, t) * .8); }
  TM.hands.s.rotation.z = -sec * D; TM.hands.m.rotation.z = -(sec / 60 + 60) * D; TM.hands.h.rotation.z = -(sec / 720 + 305) * D;
  const need = lv * 1.4 + (t > ev.stop ? .35 : 0) + (t > ev.blast ? .15 : 0) + (t > 62.69 ? .45 : 0) + Math.sin(t * 7) * .02 * (lv > 0);
  TM.needle.rotation.z = -(-135 + clamp(need, 0, 1.05) * 270) * D;
  lcdAt(t);
  // catatan di meja / terbang
  NOTE.visible = (t >= 29.3 && t < 37.55) || (t >= 60.5 && t < 61.45);
  if (t >= 29.3 && t < 37.55) { NOTE.position.set(NOTEP[0], NOTEP[1], NOTEP[2]); NOTE.rotation.set(0, .32, 0); NOTE.scale.setScalar(Math.max(popScale(t, 29.6, .3), .0001)); }
  else if (NOTE.visible) { const u = EASE.io((t - 60.5) / .95); const a = new THREE.Vector3(); R.parts.armL.hg.getWorldPosition(a); NOTE.position.copy(a.lerp(JARTOP, u)); NOTE.position.y += Math.sin(u * Math.PI) * .25; NOTE.rotation.set(0, u * 8, u * 3); NOTE.scale.setScalar(1 - u * .7); }
  PAPERH.visible = (t >= 37.55 && t < 43.0) || (t >= 57.0 && t < 60.5);
  // pulpen
  PEN.visible = false; HALO.visible = false;
  if (t >= ev.penOut && t < ev.penHit) { const u = (t - ev.penOut) / (ev.penHit - ev.penOut), p = penPath(EASE.io(u)); PEN.position.copy(p); PEN.visible = true; PEN.scale.setScalar(1.6); const p2 = penPath(EASE.io(Math.min(1, u + .02))); const dir = p2.clone().sub(p).normalize(); PEN.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0, 0), dir); PEN.rotateX(u * 14); }
  else if (t >= 44.84) { PEN.visible = true; PEN.position.set(PENREST[0], PENREST[1], PENREST[2]); PEN.quaternion.setFromEuler(new THREE.Euler(0, .5, 0)); PEN.scale.setScalar(1.8 + (t < 45.3 ? (1 - (t - 44.84) / .46) * .5 : 0));
    const h = clamp((t - 44.84) / .3) * (1 - sstep(48, 50.3, t) * .75); HALO.visible = h > .01; HALO.position.set(PENREST[0], PENREST[1] + .02, PENREST[2]); HALO.scale.setScalar(.28 + .08 * Math.sin(t * 6)); HALO.material.opacity = h * .35 * (.8 + .2 * Math.sin(t * 6)); }
  if (window.__loc === 'JAR' && t >= 43.55 && t < 44.84) { const u = clamp((t - 43.55) / 1.1); PEN.visible = u < .93; PEN.position.set(-80, lerp(3.5, -2.2, u * u), -80); PEN.scale.setScalar(3.2 * (1 - sstep(.7, .95, u))); PEN.rotation.set(u * 9, 0, u * 6 + .6); }
  R.parts.pen.visible = !(t >= ev.penOut - .2);
  // tabung: terlihat dari awal sampai meledak, dan lagi di akhir; level cairan turun saat dituang
  TUBE.visible = t < 29.1 || t >= 67.0; const emp = 1 - .85 * sstep(ev.pour0 + .2, ev.pour1, t) * (t < 60 ? 1 : 0); TUBE.userData.lq.scale.y = Math.max(.12, t >= 67 ? 1 : emp); TUBE.userData.lq.position.y = -.15 + TUBE.userData.lq.scale.y * .1; TUBE.userData.liq.emissiveIntensity = 1.3 * (t >= 67 ? 1.5 : (.55 + .45 * emp)); TUBEPT.intensity = TUBE.visible ? (t >= 67 ? .25 : .03 + .06 * emp) : 0;
}
function lcdAt(t) {
  if (t < REVEAL.lcd) return; if (t < ev.lcd0) return drawLCD('', ''); if (t < ev.lcdN) return drawLCD(Math.floor(t * 8) % 2 ? '- -' : '', 'MEMULAI', 0, 0);
  if (t < 62.69) return drawLCD('-10', 'DETIK', 0, t > 55.5 ? .4 : 0); if (t < T('sepuluh', 63)) return drawLCD('-10', 'DETIK', 0, 1.5);
  if (t < T('sepuluh', 65)) return drawLCD('10', 'DETIK', 0, .6); if (t < T('seribu')) return drawLCD('10', 'TAHUN', 0, .8); if (t < 67.18) return drawLCD('1000', 'TAHUN', 2, 1.4); drawLCD('????', 'KE MANA?', 2, 1);
}
/* ---------- subtitle / kartu ---------- */
const KEY = new Set(['mundur', 'ilang', 'pulpennya', 'pulpen', 'minus', 'sepuluh', 'seribu', 'tahun', 'berhenti']);
/* pemenggalan frasa: 2-3 kata, putus di tanda baca / jeda, jangan putus setelah kata sambung, hindari kata yatim */
const FUNC = new Set(['di', 'yang', 'gw', 'ke', 'itu', 'ini', 'dan', 'terus', 'sama', 'ada', 'pas', 'tapi', 'jadi', 'biar', 'buat', 'masih', 'lagi', 'udah', 'gak', 'mau', 'aja', 'dari', 'kayak', 'cuma', 'tadi', 'waktu', 'jarum']);
const CHUNKS = (() => { const out = []; const lines = []; WORDS.forEach(x => { const L = lines[lines.length - 1]; if (L && L[0].line === x.line) L.push(x); else lines.push([x]); });
  const clean = w => w.w.replace(/[….,:?!]+/g, '').toLowerCase(), endP = w => /[….,:?!]$/.test(w.w), hard = w => /[.?!:]$|…$/.test(w.w);
  lines.forEach(L => { const n = L.length; const best = Array(n + 1).fill(Infinity), from = Array(n + 1).fill(0); best[0] = 0;
    for (let j = 1; j <= n; j++) for (let i = Math.max(0, j - 4); i < j; i++) { const k = j - i, ws = L.slice(i, j); let cost = 0;
      const chars = ws.reduce((a, w) => a + clean(w).length, 0) + k - 1; if (chars > 22) continue;
      let gapBad = false; for (let q = i + 1; q < j; q++) if (L[q].t0 - L[q - 1].t1 > .5) gapBad = true; if (gapBad) continue;
      for (let q = i; q < j - 1; q++) { if (hard(L[q])) cost += 6; else if (endP(L[q])) cost += 3; }          // jangan lintasi akhir kalimat/klausa keras
      cost += k === 1 ? (clean(ws[0]).length >= 5 ? 1.6 : 3.5) : k === 2 ? 0 : k === 3 ? .35 : 1.4;
      const lastW = ws[k - 1]; if (j < n) { if (FUNC.has(clean(lastW))) cost += 3; if (endP(lastW)) cost -= 1.2; else if (L[j].t0 - lastW.t1 > .25) cost -= .6; }
      if (j === n && k === 1) cost -= .4;
      if (best[i] + cost < best[j]) { best[j] = best[i] + cost; from[j] = i; } }
    const seg = []; for (let j = n; j > 0; j = from[j]) seg.unshift(L.slice(from[j], j)); seg.forEach(ws => out.push(ws)); });
  return out.map((ws) => ({ ws, a: ws[0].t0 - .04, b: ws[ws.length - 1].t1 + .12 })); })();
CHUNKS.forEach((c, i) => { const n = CHUNKS[i + 1]; if (n && n.a - c.b < .55) c.b = n.a; else if (n) c.b = Math.min(c.b + .25, n.a); });
const FONT = 'Oswald, "DejaVu Sans Condensed", sans-serif';
/* gaya subtitle ala kacaurus: kondensed tebal, putih, bayangan lembut, 2-3 kata sekaligus, kata kunci kuning */
function drawSubtitle(c, t) {
  const ch = CHUNKS.find(x => t >= x.a && t < x.b); if (!ch) return;
  const words = ch.ws.map(x => ({ x, s: x.w.replace(/[….,:?!]+/g, '').toUpperCase() })).filter(o => o.s);
  const fs = W * .076; c.save(); c.font = `700 ${fs}px ${FONT}`; c.letterSpacing = `${fs * .025}px`; c.textAlign = 'left'; c.textBaseline = 'middle'; c.lineJoin = 'round';
  const sp = fs * .3, widths = words.map(o => c.measureText(o.s).width); const total = widths.reduce((a, b) => a + b, 0) + sp * (words.length - 1);
  let lines = [words.map((o, i) => i)]; if (total > W * .88) { const h = Math.ceil(words.length / 2); lines = [words.slice(0, h).map((o, i) => i), words.slice(h).map((o, i) => i + h)]; }
  const k = clamp((t - ch.a) / .14), sc = 1 + .07 * (1 - EASE.out(k)); const y0 = H * .705 - (lines.length - 1) * fs * .55; c.translate(W / 2, y0); c.scale(sc, sc); c.globalAlpha = clamp((t - ch.a) / .05);
  lines.forEach((idxs, li) => { const lw = idxs.reduce((a, i) => a + widths[i], 0) + sp * (idxs.length - 1); let x = -lw / 2; const y = li * fs * 1.12;
    idxs.forEach(i => { const o = words[i]; const key = KEY.has(o.s.toLowerCase()) || (o.x.line === 18 && /MESIN|WAKTU/.test(o.s));
      c.shadowColor = 'rgba(0,0,0,.7)'; c.shadowBlur = fs * .16; c.shadowOffsetX = 0; c.shadowOffsetY = fs * .055; c.lineWidth = fs * .07; c.strokeStyle = 'rgba(0,0,0,.38)'; c.strokeText(o.s, x, y);
      c.shadowColor = 'transparent'; c.fillStyle = key ? '#ffbe2e' : '#fff'; c.fillText(o.s, x, y); x += widths[i] + sp; }); });
  c.restore();
}
/* plat nama karakter (parallelogram gelap + garis biru muda), masuk dari kiri */
function drawPlate(c, t, a0, a1, name, sub) {
  if (t < a0 || t > a1) return; const kin = EASE.out(clamp((t - a0) / .32)), kout = EASE.in(clamp((t - (a1 - .28)) / .28)); const dx = -W * 1.05 * (1 - kin) - W * 1.05 * kout;
  const x1 = W * .88, hh = W * .2, y0 = H * .5, sk = W * .022; c.save(); c.translate(dx, 0);
  c.fillStyle = 'rgba(12,8,20,.94)'; c.beginPath(); c.moveTo(0, y0 + sk); c.lineTo(x1, y0 - sk); c.lineTo(x1, y0 - sk + hh); c.lineTo(0, y0 + sk + hh); c.closePath(); c.fill();
  c.fillStyle = '#9fd3f5'; c.beginPath(); c.moveTo(0, y0 + sk + hh - W * .008); c.lineTo(x1, y0 - sk + hh - W * .008); c.lineTo(x1, y0 - sk + hh + W * .006); c.lineTo(0, y0 + sk + hh + W * .006); c.closePath(); c.fill();
  c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.font = `700 ${W * .105}px ${FONT}`; c.letterSpacing = `${W * .004}px`; c.fillStyle = '#9fd3f5'; c.fillText(name, W * .07, y0 + hh * .6);
  c.font = `700 ${W * .04}px ${FONT}`; c.letterSpacing = `${W * .012}px`; c.fillStyle = '#fff'; c.fillText(sub, W * .07, y0 + hh * .86); c.restore();
}
function drawMark(c) { c.save(); c.font = `700 ${W * .03}px ${FONT}`; c.letterSpacing = `${W * .006}px`; c.textAlign = 'left'; c.textBaseline = 'middle'; c.globalAlpha = .82; c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = W * .008;
  c.fillStyle = '#f2efe6'; c.fillText('ILMUWAN', W * .04, H * .047); const w = c.measureText('ILMUWAN ').width; c.fillStyle = '#ffbe2e'; c.fillText('MUDA', W * .04 + w, H * .047); c.restore(); }
function drawTitle(c, t) {
  const a0 = 5.88, a1 = 7.1; if (t < a0 || t > a1) return; const outK = 1 - sstep(6.45, a1, t);
  c.save(); c.globalAlpha = outK * .97; c.fillStyle = '#07040a'; c.fillRect(0, 0, W, H); c.globalAlpha = outK; c.translate(W / 2, H * .4); const sc = lerp(1.35, 1, EASE.out(clamp((t - a0) / .22))); c.scale(sc, sc);
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.font = `900 ${W * .22}px Oswald, "DejaVu Sans Condensed", sans-serif`; c.fillStyle = '#fff'; c.shadowColor = '#5fe8d8'; c.shadowBlur = W * .05; c.fillText('3 JAM', 0, 0);
  c.font = `800 ${W * .105}px Oswald, "DejaVu Sans Condensed", sans-serif`; c.shadowBlur = W * .03; c.fillStyle = '#5fe8d8'; c.fillText('SEBELUMNYA', 0, W * .21); c.restore();
}
function drawEnd(c, t) {
  if (t < 68.5) return; const k = EASE.out(clamp((t - 68.5) / .5));
  c.save(); c.fillStyle = '#07040a'; c.globalAlpha = clamp((t - 68.5) / .15); c.fillRect(0, 0, W, H); c.globalAlpha = 1; c.translate(W / 2, H * .45); c.scale(lerp(1.3, 1, k), lerp(1.3, 1, k)); c.globalAlpha = k; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.font = `900 ${W * .125}px Oswald, "DejaVu Sans Condensed", sans-serif`; c.fillStyle = '#fff'; c.shadowColor = '#5fe8d8'; c.shadowBlur = W * .06; c.fillText('BERSAMBUNG', 0, 0);
  c.font = `700 ${W * .045}px Oswald, "DejaVu Sans Condensed", sans-serif`; c.shadowBlur = W * .02; c.fillStyle = '#5fe8d8'; c.fillText('EPISODE 1  ·  10 DETIK', 0, W * .13); c.restore();
}
function flashAt(t) { let a = 0; for (const [t0, dur, amp] of FLASHES) { const u = (t - t0) / dur; if (u >= 0 && u < 1) a = Math.max(a, amp * Math.pow(1 - u, 2.2)); } return a; }
const fireAmt = (t, s) => s.fire ?? 0;
let _prevShot = -1;
/* ---------- satu frame ---------- */
function applyAll(t, dtPrev) {
  const [s, si] = shotAt(t); const loc = s.loc;
  setLoc(loc);
  // cahaya
  const spec = Array.isArray(s.L) ? s.L : [s.L, s.L]; const k = clamp((t - s.a) / (s.b - s.a));
  let out = lpMix(lp0(LP[spec[0]]), lp0(LP[spec[1]]), EASE.io(k)); const prev = si > 0 ? SHOTS[si - 1] : null;
  if (prev && prev.loc === loc && t - s.a < .25) { const ps = Array.isArray(prev.L) ? prev.L[1] : prev.L; out = lpMix(lp0(LP[ps]), out, EASE.out(clamp((t - s.a) / .25))); }
  let fl = 1; if (t > 5.8 && t < 5.9) fl = .3; if (t > ev.stop - 1.2 && t < ev.blast) fl = .75 + .25 * noise1(t * 26); if (t > 11.9 && t < 14.5) fl = .92 + .08 * noise1(t * 14);
  if (loc === 'LAB') { if (t >= ev.blast && t < ev.blast + .25) out = lpMix(lp0(LP.blast), out, EASE.out((t - ev.blast) / .25)); if (t >= 43.55 && t < 44.3) out = lpMix(lp0(LP.blast), out, EASE.out((t - 43.55) / .6) * .6 + .4 * 0 + 0); if (t > 55.5 && t < 56.5) out = lpMix(lp0(LP.blast), out, .6 + .4 * EASE.out(t - 55.5)); if (t >= 67.17 && t < 68.5) out = lpMix(lp0(LP.blast), out, EASE.out((t - 67.17) / 1.2)); }
  applyLight(out, fl, loc);
  skyMat.map = (s.L === 'night') ? SKY.night : SKY.gold; skyMat.needsUpdate = false;
  R.group.visible = loc === 'LAB'; JARW.userData.L.position.set(-80, 0, -80);
  // update lokasi
  if (loc === 'LAB') { smokeUpdate(t, s.smoke || 0); fireUpdate(t, s.fire ?? 0); propsAt(t); wallVis(camera); DUST.position.y = .05 * Math.sin(t * .8); }
  else { propsAt(t); }
  if (loc === 'EXT') extUpdate(t, s.burn ?? 0, !!s.day);
  if (loc === 'CLK') { const a0 = (Math.min(t, 25.0) - 23.67) * 1.2; const r = t > 26.27 ? Math.pow(t - 26.27, 2) * 5 : 0; clkUpdate(t, a0 - r); }
  if (loc === 'JAR') jarUpdate(t);
  if (loc === 'TUN') tunUpdate(t, camera.position.z);
  return s;
}
function rafiAt(t) {
  const B = bodyAt(t); R.setPose(B.p);
  R.group.position.set(B.x, R.group.position.y + B.hop, B.z); R.group.rotation.y = B.face * D;
  if (window.__ppCam) { R.setPose(window.__ppPose || { nod: 2, tilt: -4, turn: 0 }); R.group.rotation.y = (window.__ppYaw || 0) * D; }
  const bt = BEATS.reduce((m, t0) => { const u = t - t0; return u >= 0 && u < 1 ? Math.max(m, Math.exp(-u / .35) * Math.min(1, u / .05)) : m; }, 0);
  R.neckG.rotation.x += (bt * 4 + noise1(t * .9) * .6) * D;
  if (t >= 11.93 && t < 14.57) { R.parts.armR.sg.rotation.x += Math.sin(t * 22) * .12 * (1 - Math.abs((t - 13.2) / 1.4)); R.parts.armR.eg.rotation.x += Math.sin(t * 22 + 1) * .1; }
  if (t >= 20.5 && t < 23.4) R.parts.armR.sg.rotation.x += .0 + .1 * sstep(21, 22.2, t) * .0;
  R.group.updateMatrixWorld(true); R.headS.getWorldPosition(HEADPOS); R.parts.pen.getWorldPosition(EARP); EARP.y += .04;
  applyFace(window.__ppCam && window.__ppFace ? { ...faceAt(t), ...window.__ppFace } : faceAt(t));
}
const BEATS = WORDS.filter(x => x.w.replace(/[^a-zA-Z]/g, '').length >= 4).map(x => x.t0);
const FPS = +(Q.get('fps') || 60);
const PPBG = new THREE.Color(0.06, 0.46, 0.44);
async function renderAt(t, noOv) {
  t = clamp(t, 0, DUR);
  // 1) Rafi dulu (kamera "head" butuh posisi kepala), 2) lokasi + cahaya, 3) kamera
  const [s0] = shotAt(t); if (s0.loc === 'LAB') { setLoc('LAB'); rafiAt(t); } else { R.group.visible = false; }
  let cam = camAt(t); placeCamera(cam);
  const s = applyAll(t);
  if (window.__ppCam) { LABG.forEach(o => o.visible = false); DUST.visible = false; TUBE.visible = !!window.__ppTube; PAPERH.visible = false; TM.root.visible = false; scene.fog.density = 0; scene.background.setRGB(.07, .5, .47); sun.position.set(HEADPOS.x + .6, HEADPOS.y + 1.0, HEADPOS.z + 3); sun.target.position.copy(HEADPOS); sun.target.updateMatrixWorld(); sun.intensity = 2.2; HEMI.intensity = 1.1; sun.color.setHex(0xfff0e0); rim.intensity = .5; }
  const vpNow2 = curVP(); FX.uInvVP.value.copy(vpNow2).invert();
  // motion blur: kamera 1 frame sebelumnya (kecuali di potongan shot)
  const tp = t - 1 / FPS, [sp] = shotAt(tp);
  if (sp === s && tp >= 0) { const savePos = camera.position.clone(), saveQ = camera.quaternion.clone(), saveFov = camera.fov; placeCamera(camAt(tp)); const vpPrev2 = curVP(); camera.position.copy(savePos); camera.quaternion.copy(saveQ); camera.fov = saveFov; camera.updateProjectionMatrix(); camera.updateMatrixWorld(); FX.uPrevVP.value.copy(vpPrev2); FX.uMB.value = 1.0; }
  else { FX.uPrevVP.value.copy(vpNow2); FX.uMB.value = 0; }
  // fokus: jarak ke titik bidik
  const tgt = cam.free ? new THREE.Vector3(cam.free.lx, cam.free.ly, cam.free.lz) : new THREE.Vector3(cam.fx, cam.fy, cam.fz); FX.uFocus.value = Math.max(.3, camera.position.distanceTo(tgt)); FX.uAper.value = s.dof ?? .02;
  FX.uFlash.value = flashAt(t) * .42; FX.uAber.value = flashAt(t) > .05 ? flashAt(t) * .02 : 0; FX.uGrain.value = (t * 61.7) % 10; FX.uFade.value = 0;
  window.__cam = { pos: camera.position.toArray().map(x => +x.toFixed(2)), head: HEADPOS.toArray().map(x => +x.toFixed(2)), loc: window.__loc, shot: SHOTS.indexOf(s) };
  composer.render();
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.drawImage(glCanvas, 0, 0, W, H);
  drawTitle(ctx, t); drawEnd(ctx, t); if (!noOv) drawOverlay(ctx, t);
  return t;
}
function drawOverlay(c, t) { drawMark(c); drawPlate(c, t, .35, 2.7, 'RAFI', 'ILMUWAN MUDA'); drawSubtitle(c, t); }
window.__chunks = () => CHUNKS.map(c => [+c.a.toFixed(2), +c.b.toFixed(2), c.ws.map(w => w.w).join(" ")]);
window.renderOverlay = (t) => { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.clearRect(0, 0, W, H); drawOverlay(ctx, t); return out.toDataURL('image/png'); };
window.renderAt = renderAt; window.__studio = { SHOTS, TM, R, camAt, ev, REVEAL, JARTOP, CLOCKC, LCDC };
await document.fonts.load('700 40px Oswald'); await document.fonts.ready;
window.__ready = true;

/* ===== PREVIEW 5 dtk @30fps: A lab (2 dtk) -> zoom-menembus cahaya dial (1 dtk) -> B padang (2 dtk). Kamera selalu bergerak, cahaya fokus sempit ===== */
const CH = {};
const HANDP = V3(.8, 1.2, -1.2);
const toHand = () => { R.parts.armR.hg.add(TUBE); TUBE.position.set(0, -.06, 0); TUBE.rotation.set(0, 0, 0); };
const LABRAFI = { x: .5, z: -1.4, yaw: 146 };
const LPF = {
  lab: { hemi: .10, key: 60, rim: 12, exp: 1.0, bloom: .3, dim: .30, boost: .75, vig: .85, keyR: 1.6 },
  out: { hemi: .08, key: 80, rim: 14, exp: 1.0, bloom: .25, dim: .2, boost: .9, vig: .9, keyR: 1.6 },
};
CH.p1 = (t, u) => {
  const turn = K(u, [[.45, 0], [1.1, 1]]);
  const pose = u < .5 ? poseMix('shrug', 'idle', K(u, [[0, 0], [.4, 1]])) : u < 1.15 ? poseMix('idle', 'recoil', K(u, [[.45, 0], [.85, 1]])) : poseMix('recoil', 'reach', K(u, [[1.15, 0], [1.55, 1]]));
  rafiAt(.3, -1.1, lerp(8, 92, turn), pose, { t }); setFace(u < .5 ? 'puzzled' : u < 1.4 ? 'shock' : 'awe', t, 0); focus(.4, 1.3, -1.35, 1.5);
  const hs = K(u, [[1.3, .2], [1.9, 1.1]]); R.parts.armR.hg.scale.setScalar(HG0 * hs);
  const hp = wp(R.parts.armR.hg); HANDP.copy(hp); if (u > 1.2) atomsFrom(t, t - u + 1.2, hp, 640, 1.6, 1.0, 3);
  return 'lab';
};
CH.p2 = (t, u) => {
  const trx = K(u, [[0, 2.8], [1.5, 1.3]], EASE.out), arrive = u >= 1.5;
  const hop = u > 2.0 ? Math.abs(Math.sin((u - 2.0) * 9)) * .16 * Math.max(0, 1 - (u - 2.0) * .8) : 0;
  triAt(trx, .05, arrive ? -48 : -62, t, { walk: arrive ? 0 : 1, amp: 1.3, run: 1, lid: .1, y: hop, jaw: u > 1.7 ? .9 * Math.max(0, Math.sin((u - 1.7) * 13)) : 0 });
  const yaw = K(u, [[.5, 0], [1.1, 55]]);
  const pose = u < 1.5 ? poseMix('awe', 'recoil', K(u, [[.55, 0], [1.0, 1]])) : poseMix('recoil', 'point', K(u, [[1.5, 0], [1.9, 1]]));
  rafiAt(-.1, .1, yaw, pose, { t }); setFace(u < .5 ? 'awe' : u < 1.9 ? 'puzzled' : 'grin', t, 0);
  focus(K(u, [[0, .05], [1.6, .6]]), .95, .1, 1.8);
  if (u < .9) emit(t, { n: 700, t0: t - u, life: .9, seed: 4, conv: false, col: [.45, 1, .95], gain: 1.4, g: .2, fade: 1, org: (i, r) => { const a = r(2) * 6.28, rad = Math.sqrt(r(3)) * .3; return [Math.cos(a) * rad - .1, r(4) * 1.7, Math.sin(a) * rad]; }, vel: (i, r) => [(r(5) - .5) * .8, .3 + r(6) * .6, (r(7) - .5) * .8] });
  if (u > 1.5 && u < 2.3) dust(t, t - u + 1.5, 1.3, .1, 70);
  return 'out';
};
const FLASHP = t => t < 2.36 ? 0 : t < 2.5 ? Math.pow((t - 2.36) / .14, 2) : t < 2.8 ? Math.pow(1 - (t - 2.5) / .3, 1.8) : 0;
const DIALW = V3(.45, 1.3, -1.75);
const SUBJ = () => { const v = V3(.6, .85, .1).project(camera); return [v.x * .5 * .5625, v.y * .5]; };
function CAM2D(t) { const r = CAM2D0(t), m = .5 - .5 / r[0] - .02, mx = Math.max(0, m) * .5625; r[1] = clamp(r[1], -mx, mx); r[2] = clamp(r[2], -Math.max(0, m), Math.max(0, m)); return r; }
function CAM2D0(t) {
  const o2 = k => 1 - (1 - k) * (1 - k), i3 = k => k * k * k, o3 = k => 1 - Math.pow(1 - k, 3), lg = (a, b, k) => Math.exp(lerp(Math.log(a), Math.log(b), k));
  if (t < 2.5) {
    const a = clamp(t / 2.0);
    let z = 1 + .26 * o2(a), px = lerp(-.016, .02, a), py = lerp(.008, -.012, a), ro = lerp(.04, -.015, a);
    if (t >= 2.0) { const k = i3((t - 2.0) / .5), v = HANDP.clone().project(camera); const tx = (v.x * .5) * .5625, ty = v.y * .5; z = lg(1.26, 9, k); px = lerp(px, tx, k); py = lerp(py, ty, k); ro = lerp(ro, -.12, k); }
    return [z, px, py, ro];
  }
  const u = t - 2.5; const k = clamp(u / .7);
  if (u < .7) { const sc = SUBJ(); return [lg(8, 1.2, o3(k)), sc[0] * o3(k), sc[1] * o3(k), lerp(.10, .012, o3(k))]; }
  const b = clamp((u - .7) / 1.8), e = EASE.io(b); const sc = SUBJ(); return [lg(1.2, 1.5, e), sc[0] + lerp(.0, -.03, e), sc[1] + lerp(.0, .015, e), lerp(.012, -.03, e)];
}

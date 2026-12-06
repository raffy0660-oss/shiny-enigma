// ================= TK S09-S10 (37.14 - 46.96 s): bangun, sakelar (lampu menyala), duduk di laptop, "Gw nggak bisa animasi", ide: punya teman =================
const SW = KW(-2.13, 1.2, 0.6), CH = KW(1.4, 0.5, -0.62), CHY = Math.PI + 0.55;
const LAMP_T = 38.6;
const lampK = (t) => E3(LAMP_T, LAMP_T + 0.08, t);          // klik sakelar = fungsi t (tanpa flag): lampu hangat menggantikan HP
function satWake(t) {
  const sit0 = 36.5, sit1 = 37.0, st0 = 37.15, st1 = 37.55, c1 = 40.5;
  const BED = KW(-1.0, 0, 0.3), STAND = KW(-0.75, 0, 0.3), SWP = KW(-1.9, 0, 0.7);
  if (t < sit1 + 0.01 || t < st0) { // rebahan -> duduk di tepi kasur
    const L = lieSide(sat, t, { knees: 0.3 }); lieHold(sat, t, L, { phone: false }); const a = snapC(sat);
    sitOn(sat, V3(BED.x, 0.52, BED.z), Math.PI / 2, t); upright(sat); const b = snapC(sat); applySnap(sat, a, b, E3(sit0, sit1, t)); PH.group.visible = false; return; }
  if (t < st1) { sitOn(sat, V3(BED.x, 0.52, BED.z), Math.PI / 2, t); upright(sat); const a = snapC(sat); place(sat, STAND, 0.0); play(sat, 'standing_relax', 99); upright(sat); const b = snapC(sat); applySnap(sat, a, b, E3(st0, st1, t)); return; }
  if (t < 38.45) { pathWalk(sat, [STAND, KW(-0.75, 0, 1.0), SWP], st1, 38.45, t, { yaw1: Math.PI * 0.5 - 0.5 }); return; }
  if (t < 38.8) { place(sat, SWP, Math.PI * 0.5 - 0.5); play(sat, 'standing_relax', t); upright(sat); hand(sat, 'R_', SW.clone().add(V3(0.0, 0.0, 0.02)), { n: V3(1, 0, 0) }); return; }
  if (t < c1) { pathWalk(sat, [SWP, KW(0.0, 0, 0.6), KW(0.8, 0, -0.62), KW(1.4, 0, -0.62)], 38.8, c1, t, { yaw1: CHY }); return; }
  const k = E3(c1 - 0.2, c1 + 0.4, t); sitOn(sat, CH, CHY, t, { k }); upright(sat);
}
function satDesk(t) { satWake(t); if (t > 40.3) { const k = E3(40.3, 40.7, t); if (sat.root.visible) {
    const kb = KW(1.15, 0.8, -1.16); hand(sat, 'L_', kb.clone().add(V3(0.09, 0, 0)), { n: V3(0, 1, 0) }); hand(sat, 'R_', kb.clone().add(V3(-0.09, 0, 0)), { n: V3(0, 1, 0) });
    // 41.7+: menunjuk laptop dengan tangan kanan ("Gw nggak bisa animasi")
    if (t > 40.0 && t < 43.0) { const g = pls(40.4, 42.7, t); handBlend(sat, 'R_', KW(1.18, 1.05, -1.38), gw3(g), { n: V3(0, 0, 1) }); setHand(sat, 'R_', 'tunjuk', g); }
  } } }
globalThis.satDeskFrame = (t, camLook = true) => {
  kamarLight({ lamp: lampK(t), phone: 1 - lampK(t) * 1, k: 0.28, deskLamp: 0, monitor: 0 }); const lk = lampK(t); if (lk < 0.99) KM.setPhoneLight(wpos(sat, 'R_Palm'), 1.0 * (1 - lk));
  LAP.setScreen({ mode: 'editor', mix: 0 }); LAP.update(t); satDesk(t);
  if (t < 37.5) { /* kepala bertumpu, mulut diam */ }
  const expr = t < 38.2 ? 'tired' : t < 40.0 ? 'bored' : t < 43.08 ? 'sad' : t < 45.5 ? 'thinking' : 'happy';
  sat.setFace({ expr, blink: blinkAt(t, 0.3) });
  if (t > 40.3 && t < 46.8) { const fl = fcp(sat), tgt = t < 43.0 ? KW(1.18, 1.0, -1.38) : t < 45.2 ? KW(1.18, 1.0, -1.38) : cam.position.clone(); lookAtPoint(sat, tgt, 0.8); }
};
scn({ id: 'tk_s02', t0: 37.14, t1: 46.96, indoor: true, lightFn: (t) => ({ inSun: 0.0, inHemi: 0.1 + 0.55 * lampK(t), ex: 0.86 + 0.0 * lampK(t), env: 0.12 + 0.55 * lampK(t), sat: FOGMODE ? 0.22 : 0.38, bloom: 0.1 }),
  segs: [
    { kind: 'med', t0: 37.14, t1: 39.9, dof: 0.0022, keys: [K(37.14, KW(-0.9, 1.45, 3.6), KW(-1.2, 0.8, 0.0), 50, 'inout'), K(39.9, KW(0.3, 1.45, 3.6), KW(0.3, 0.8, -0.2), 50, 'inout')] },
    { kind: 'ins', t0: 39.9, t1: 43.08, dof: 0.003, keys: [K(39.9, KW(0.05, 1.12, -0.85), KW(1.18, 1.0, -1.4), 34, 'inout'), K(43.08, KW(0.12, 1.12, -0.88), KW(1.18, 1.0, -1.4), 33, 'inout')] },
    { kind: 'mcu', t0: 43.08, t1: 46.96, dof: 0.003, keys: [K(43.08, KW(0.4, 1.2, 0.0), KW(1.35, 0.98, -0.8), 38, 'inout'), K(46.96, KW(0.5, 1.18, -0.05), KW(1.35, 0.98, -0.8), 38, 'inout')] },
  ],
  perform(t, c) { satDeskFrame(t); } });

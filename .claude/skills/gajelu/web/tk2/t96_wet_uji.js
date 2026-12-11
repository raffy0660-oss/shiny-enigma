// ================= EP3 uji efek BASAH (Satria disiram ember oleh Bu Wati): kamar Satria pagi. Hanya untuk uji, tidak masuk render Ep2 (build: bash scripts/build_tk2.sh 96) =================
const { installWet } = await import('./gjtk_wet.js');
const WET = installWet(sat, { scene, floorY: 0.0 }); globalThis.WET = WET;
const SEAT96 = KW(-1.16, 0.52, -0.62), SYAW96 = Math.PI / 2, T_HIT = 1.2, T_CUT = 2.2, TH_REF = 1.2, SC = 0.9, RT = 0.27 * SC, HB = 0.42 * SC, GL = V3(0.05 * SC, -0.02, 0), LIPL = V3(-RT, HB, 0), BASEL = V3(0.17 * SC, 0.1, 0);
scn({ id: 'tk2_wet', t0: 0, t1: 9, indoor: true, light: { inSun: 0.0, inHemi: 0.55, env: 0.6, ex: 0.88, sat: 0.3 },
  segs: [
    { kind: 'mcu', t0: 0, t1: T_CUT, dof: 0.0, maxblur: 0.002, keys: () => [K(0, KW(0.15, 2.05, 2.1), KW(-1.05, 1.0, -1.45), 40, 'hold'), K(T_CUT, KW(0.05, 2.0, 1.95), KW(-1.1, 1.0, -1.45), 36, 'inout')] },
    { kind: 'cu', t0: T_CUT, t1: 9, dof: 0.0, maxblur: 0.002, keys: () => { POSEAT(5.0); const fc = faceFrame(sat).c.clone(), s = (d, a, b) => fc.clone().add(V3(d, a, b)); return [K(T_CUT, s(1.15, 0.05, 1.9), s(0.0, -0.3, 0.0), 40, 'inout'), K(6.0, s(0.95, 0.0, 1.6), s(0.0, -0.3, 0.0), 36, 'inout'), K(9, s(0.9, 0.0, 1.5), s(0.0, -0.3, 0.0), 34, 'inout')]; } },
  ],
  perform(t, c) {
    kamarLight({ morning: 1, lamp: 0, phone: 0.0, k: 1.0 }); KM.lights.moon.intensity *= 1.9; const hit = t >= T_HIT, k = E3(T_HIT, T_HIT + 0.3, t), sleeping = t < T_CUT; let hd;
    if (sleeping) {                                  // tidur miring di kasur; air menumbuk -> langsung terbangun (kamera memotong ke posisi duduk)
      lieSide(sat, t); sat.root.updateMatrixWorld(true); hd = wpos(sat, 'Head');
      sat.setFace({ expr: hit ? 'shocked' : 'sleep', blink: 0 }); if (hit) tiltHead(sat, 0.10 * Math.sin(t * 38) * Math.exp(-(t - T_HIT) * 2.2), 0, 0);
    } else {
      resetPose(sat); sat.root.quaternion.identity(); sitOn(sat, SEAT96, SYAW96, t); leanSpine(sat, V3(1, 0, 0), -0.05 - 0.04 * E3(T_CUT, T_CUT + 0.3, t)); sat.root.updateMatrixWorld(true); hd = wpos(sat, 'Head');
      sat.setFace({ expr: t < T_CUT + 1.4 ? 'shocked' : 'annoyed', blink: t > T_CUT + 0.9 ? blinkAt(t, 0.5) : 0 }); tiltHead(sat, 0.05 * Math.sin(t * 5) * Math.exp(-(t - T_CUT) * 0.6), -0.12, 0);
    }
    // ---- Bu Wati MEMEGANG ember: ember menempel pada TELAPAK TANGAN kanannya (posisi tangan dibatasi jangkauan lengan), tangan kiri menopang dasar; mulut besar ember miring ke bawah, air keluar dari tepi terendah mulut
    const armL = wati.armL, qRef = new THREE.Quaternion().setFromAxisAngle(V3(0, 0, 1), TH_REF), headLie = KW(-1.36, 0.745, -1.43), TGT = headLie.clone().add(V3(0.0, 0.2, 0.0));
    st('wati', V3(0, 0, 0), -Math.PI / 2, t, { expr: 'angry' }); wati.root.updateMatrixWorld(true); const soff = wpos(wati, 'R_Upperarm'), soffL = wpos(wati, 'L_Upperarm');
    const lipTarget = TGT.clone().add(V3(0.1, 0.12, 0)), palmPour = lipTarget.clone().sub(LIPL.clone().sub(GL).applyQuaternion(qRef)), shTarget = palmPour.clone().add(V3(0.78 * armL, 0.12 * armL, 0)), root = V3(shTarget.x - soff.x, 0, shTarget.z - soff.z);
    const aIn = E3(0.25, T_HIT - 0.1, t), aOut = E3(T_HIT + 0.65, T_HIT + 1.25, t), amt = aIn * (1 - aOut), th = 0.12 + (TH_REF - 0.12) * amt, shW = root.clone().add(soff), palmCarry = shW.clone().add(V3(-0.55 * armL, -0.45 * armL, 0)), palmT = palmCarry.clone().lerp(palmPour.clone().setY(palmPour.y), amt);
    const clampTo = (sh, p, k) => { const d = p.clone().sub(sh); const L = d.length(); return L > k * armL ? sh.clone().addScaledVector(d, k * armL / L) : p; };
    st('wati', root, -Math.PI / 2, t, { expr: 'angry' }); wati.root.updateMatrixWorld(true); armPalm(wati, 'R_', clampTo(wpos(wati, 'R_Upperarm'), palmT, 0.92), 0, 0, 0); wati.root.updateMatrixWorld(true);
    const grip = wpos(wati, 'R_Palm'), qq = new THREE.Quaternion().setFromAxisAngle(V3(0, 0, 1), th), bpos = grip.clone().sub(GL.clone().applyQuaternion(qq)), lip = LIPL.clone().applyQuaternion(qq).add(bpos), baseP = BASEL.clone().applyQuaternion(qq).add(bpos);
    EMBU.visible = true; EMBU.scale.setScalar(SC); EMBU.position.copy(bpos); EMBU.quaternion.copy(qq); armPalm(wati, 'L_', clampTo(wpos(wati, 'L_Upperarm'), baseP, 0.92), 0, 0, 0); wati.root.updateMatrixWorld(true);
    const flow = E3(T_HIT - 0.05, T_HIT + 0.12, t) * (1 - E3(T_HIT + 0.5, T_HIT + 0.78, t));
    WET.setPour({ from: lip, to: hit && sleeping ? hd.clone().add(V3(0.0, 0.16, 0)) : TGT, flow, width: 0.3 });
    WET.splash(T_HIT, TGT, TGT, 0.75); WET.set(k); WET.update(t, { t0: T_HIT, puddleAt: KW(-1.3, 0, -0.62) });
  } });

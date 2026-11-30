
// ================= SCENE 14 - THE SHOCK (103.00 - 105.40) =================
// Snap zoom to Satria's face: "LAH! BUDI! ITU KAN IKAN GUE!" He points at the bowl, mouth wide, brows up, leans forward; camera shake on "IKAN GUE!". Budi stays chill.
scn({ id: 's14', t0: 103.0, t1: 105.4, indoor: false,
  sfx: [[103.0, 0.6, 'record scratch'], [103.1, 0.7, 'dramatic impact boom hit'], [104.6, 0.8, 'comedic shock sting, cartoon gasp']],
  segs: [{ t0: 103.0, t1: 105.4, dof: 0.002, shake: (t) => 0.02 * pulse(104.45, 105.4, t) + 0.025 * Math.exp(-Math.max(0, t - 103.0) * 6) * (t > 103.0 ? 1 : 0), keys: () => [
    camKey(103.0, SATH().add(V3(0, -0.04, -0.05)), DLG.bud, 3.64, { ang: 0.25, fov: 36, ease: 'inout', dy: -0.02 }),
    camKey(103.3, SATH().add(V3(0, -0.04, -0.05)), DLG.bud, 1.96, { ang: 0.25, fov: 24, ease: 'inout', dy: -0.02 }),
    camKey(105.4, SATH().add(V3(0, 0.02, 0)).add(V3(0, -0.04, -0.05)), DLG.bud, 1.82, { ang: 0.25, fov: 24, ease: 'hold', dy: -0.02 })] }],
  perform(t) {
    HERO.budi.setDoor(1); HERO.budi.group.updateMatrixWorld(true); parkVario();
    budiBase(DLG.bud, Math.PI / 2, t); holdGlass(1, 0); TEA.visible = true; budiFace(t, { look: [0, 0], mouth: 'grin' }); blobUnder(budi);
    place(sat, DLG.sat, -Math.PI / 2); play(sat, 'standing_relax', t * 0.8); sat.root.updateMatrixWorld(true);
    const pnt = ss(103.35, 103.65, t); lean(sat, 0.3 * pnt, 0); sat.root.updateMatrixWorld(true);
    const sh = wpos(sat, 'R_Upperarm'), tgt = BUDH().add(V3(0, 0.55, 0)); armPalm(sat, 'R_', wpos(sat, 'R_Hand').lerp(sh.clone().add(tgt.sub(sh).setLength(sat.armL * 0.97)), pnt), 0, -0.2, -0.3);
    armPalm(sat, 'L_', at(sat, 'Hip', 0.25, 0.3, 0.05), 0, 0.4, -0.3);
    look(sat, V3(-1, 0.25, 0).normalize(), 1);
    satTalk(t, { expr: 'shocked', look: [0, 0.2], blink: 0 }); blobUnder(sat);
  } });

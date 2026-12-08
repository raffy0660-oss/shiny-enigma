
// ================= SCENE 04 - SEARCHING THE AQUARIUM (12.20 - 21.00) =================
// Satria walks back to the tank (serious), POV shot: his hand slides the decorative rock - nothing behind it. Head dips toward the glass, close-up from INSIDE the tank (fish POV):
// "kosong." - shrug, disappointed.  SFX: water bubbles, stone sliding, small comedic failure.
const S4 = { stand: null, rocks: [], base: 0, head: V3() };
const tankStand = () => wp(BD, V3(BD.anchors.tankFront.x + 0.1, 0, -0.8));
RESETS.push(() => { if (S4.rocks[2]) { S4.rocks[2].position.x = S4.base; S4.rocks[2].rotation.y = 0.0; } });
const SC04 = scn({ id: 's04', t0: 12.2, t1: 21.0, indoor: true,
  sfx: [[12.2, 8.8, 'aquarium bubbles ambience, soft'], [16.7, 0.9, 'stone sliding on gravel underwater'], [19.9, 0.7, 'small comedic failure trombone sound, short'], [20.4, 0.6, 'comedic shrug sigh']],
  setup() { const aq = BD.tankInfo.aq; S4.rocks = aq.children.filter((c) => c.geometry && c.geometry.type === 'IcosahedronGeometry'); S4.base = S4.rocks[2].position.x; S4.stand = tankStand(); },
  segs: [
    { t0: 12.2, t1: 15.9, keys: [
      { t: 12.2, pos: [OFF.B.x + 2.6, 1.4, 2.6], tgt: [OFF.B.x + 1.1, 1.1, -0.5], fov: 46, ease: 'flow' },
      { t: 15.9, pos: [OFF.B.x + 2.9, 1.4, 0.5], tgt: [OFF.B.x + 1.55, 1.2, -1.0], fov: 40, ease: 'hold' }] },
    { t0: 15.9, t1: 19.7, dof: 0.003, keys: () => { SC04.perform(16.0); const r = S4.rocks[2].getWorldPosition(V3());          // beside the tank front: his hand sliding the rock, his face behind it
      return [{ t: 15.9, pos: [r.x + 0.15, r.y + 1.05, r.z + 0.25], tgt: [r.x - 0.12, r.y, r.z + 0.05], fov: 52, ease: 'flow' }, { t: 19.7, pos: [r.x + 0.12, r.y + 0.95, r.z + 0.22], tgt: [r.x - 0.05, r.y, r.z + 0.05], fov: 50, ease: 'hold' }];   /* from above the open tank top: no glass in the way */ } },
    { t0: 19.7, t1: 21.0, dof: 0.002, keys: () => { SC04.perform(20.2); const h = S4.head.clone(); return [
      { t: 19.7, pos: [h.x + 0.08, h.y + 0.04, h.z - 0.86], tgt: [h.x, h.y - 0.04, h.z], fov: 40, ease: 'inout' },
      { t: 21.0, pos: [h.x + 0.08, h.y + 0.04, h.z - 0.82], tgt: [h.x, h.y - 0.05, h.z], fov: 37, ease: 'hold' }]; } }],
  perform(t) {
    const P0 = wp(BD, V3(0.75, 0, 0.35)), P1 = S4.stand;
    walkTo(sat, P0, P1, 12.2, 13.5, t, { yaw0: null, yaw1: Math.PI }); const walking = t < 13.5;
    if (!walking) { place(sat, P1, Math.PI); play(sat, 'standing_relax', t * 0.8); }
    const lookIn = ss(13.6, 14.3, t), dip = ss(18.6, 19.5, t) * (1 - ss(20.0, 20.4, t));
    sat.root.updateMatrixWorld(true);
    // right hand: reaches into the tank, pushes the rock aside (16.5-17.6), draws back
    const rock = S4.rocks[2]; rock.position.x = S4.base + 0.24 * ss(16.7, 17.7, t); rock.rotation.y = 0.5 * ss(16.7, 17.7, t); BD.group.updateMatrixWorld(true);
    const rp = rock.getWorldPosition(V3()), reach = pulse(16.1, 18.3, t);
    lean(sat, 0.2 * lookIn + 0.25 * ss(15.8, 16.4, t) + 0.55 * dip - 0.5 * ss(20.4, 20.9, t) * 0, 0);
    const toTank = BD.group.localToWorld(V3(BD.anchors.tank.x, 1.15, BD.anchors.tank.z)).sub(wpos(sat, 'Head')).normalize();
    if (!walking) look(sat, toTank.clone().multiplyScalar(0.9).add(V3(0, -0.2 * ss(15.8, 16.4, t), 0)), 1);
    sat.root.updateMatrixWorld(true); if (reach > 0.01) reachWeighted(sat, 'R_', rp.clone().add(V3(-0.15 + 0.2 * ss(16.7, 17.7, t), 0.03, 0.04)), { stretch: true }, reach);   // rubber-hose arm dips into the tank and slides the rock (after lean/look)
    shrug(sat, pulse(20.3, 20.95, t));
    const spk = talking(t, 'SATRIA'); sat.setFace({ expr: t > 19.9 ? 'sad' : t > 18.4 ? 'confused' : 'determined', open: spk ? Math.min(0.9, talk(t, 1.2)) : 0, look: [0, -0.1], blink: blinkAt(t, 3) }); if (spk) speakHead(sat, t, 0.8, 3);
    blobUnder(sat);
    sat.root.updateMatrixWorld(true); S4.head = wpos(sat, 'Head');
  } });

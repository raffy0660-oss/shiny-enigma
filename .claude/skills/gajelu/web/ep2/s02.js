
// ================= SCENE 02 - CALLING FATHER (2.70 - 8.30) =================
// TV room, wide: Bapak on the sofa with the remote. Giant wavy "PAAAAK!" flies in from the doorway; Bapak only moves his eyes. Hard cut -> extreme close-up, quick zoom:
// "Golek ono dewe!", frowns, tilts, points outside, then goes back to the TV.  SFX: TV ambience, exaggerated shout, comedic impact at the zoom.
let REMOTE = null;
const S2 = { seat: null, head: V3(), door: null };
const bapakAt = (t) => {
  place(wowo, S2.seat, Math.PI); play(wowo, 'sit', 99, { loop: false });
  wowo.root.updateMatrixWorld(true);
  const f = basis(wowo);
  const turnBack = ss(7.35, 7.9, t);                                             // after his line he faces the TV again
  const point = pulse(6.5, 7.45, t) * (1 - turnBack);
  if (point > 0.01) { const door = S2.door.clone(); const sh = wpos(wowo, 'L_Upperarm'); armPalm(wowo, 'L_', sh.clone().add(door.clone().sub(sh).setLength(wowo.armL * 0.95)).lerp(at(wowo, 'Hip', 0.3, 0.2, 0.0), 1 - point), 0, 0.4, -0.3); }
  else armPalm(wowo, 'L_', at(wowo, 'Hip', 0.28, 0.22, -0.02), 0.2, 0.5, -0.2);
  armPalm(wowo, 'R_', at(wowo, 'Hip', 0.38, -0.15, 0.12 + 0.01 * Math.sin(t * 2)), 0.2, -0.5, -0.2);   // remote hand resting on the belly
  const glance = ss(4.85, 5.1, t) * (1 - ss(5.7, 6.0, t));                         // eyes only: toward the doorway
  const yaw = 0.35 * ss(6.15, 6.45, t) * (1 - turnBack) - 0.06 * glance;
  look(wowo, V3(1, 0, 0).multiplyScalar(0).add(f.l.clone().multiplyScalar(0.4 * ss(6.15, 6.45, t) * (1 - turnBack) + 0.1 * glance)).add(f.f.clone().multiplyScalar(0.8)), 1);
  tiltHead(wowo, -0.07 * ss(6.3, 6.6, t) * (1 - turnBack), 0.06 * pulse(6.3, 7.3, t), 0);
  const sp = talking(t, 'BAPAK');
  wowo.setFace({ mouth: sp ? 'shout' : 'frown', open: sp ? Math.min(0.6, talk(t, 1.1)) : 0, brows: t > 6.1 && t < 7.7 ? 'angry' : 'up', look: [-0.9 * glance - 0.3 * ss(6.1, 6.3, t), 0], happyEyes: false });
  if (sp) speakHead(wowo, t, 1.2, 0.7);
  blobUnder(wowo);
  REMOTE.visible = true;
};
scn({ id: 's02', t0: 2.7, t1: 8.3, indoor: true,
  sfx: [[2.7, 5.6, 'TV sitcom ambience in the background, quiet room'], [2.9, 2.6, 'comedic exaggerated boy shout from another room echoing "PAAAK"'], [6.1, 0.6, 'comedic impact thump on quick zoom'], [7.3, 1.0, 'TV ambience comes back, laugh track']],
  setup() { S2.seat = wp(LV, V3(1.4, 0.0, 0.52)); S2.door = wp(LV, V3(-3.5, 1.2, 0.8));
    if (!REMOTE) { REMOTE = prop(new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.022, 0.17), new THREE.MeshStandardMaterial({ color: '#1b1b20', roughness: 0.5 })), wowo.bones.R_Palm); REMOTE.position.set(0, 0.02, 0.03); const b = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.005, 0.03), new THREE.MeshBasicMaterial({ color: '#ff3b3b' })); b.position.set(0, 0.014, -0.04); REMOTE.add(b); }
    bapakAt(2.7); S2.head = wpos(wowo, 'Head'); },
  segs: [
    { t0: 2.7, t1: 6.1, keys: [
      { t: 2.7, pos: [OFF.L.x - 1.3, 1.55, 5.2], tgt: [OFF.L.x + 0.6, 1.1, -0.5], fov: 54, ease: 'flow' },
      { t: 6.1, pos: [OFF.L.x - 0.8, 1.52, 4.7], tgt: [OFF.L.x + 0.9, 1.12, -0.5], fov: 50, ease: 'hold' }] },
    { t0: 6.1, t1: 8.3, shake: (t) => 0.012 * Math.exp(-Math.max(0, t - 6.25) * 4) * (t > 6.25 ? 1 : 0), dof: 0.006, keys: () => [
      { t: 6.1, pos: [S2.head.x + 0.5, S2.head.y + 0.05, S2.head.z - 2.4], tgt: [S2.head.x, S2.head.y, S2.head.z], fov: 38, ease: 'inout' },
      { t: 6.5, pos: [S2.head.x + 0.35, S2.head.y + 0.03, S2.head.z - 1.7], tgt: [S2.head.x, S2.head.y, S2.head.z], fov: 24, ease: 'inout' },     // quick zoom
      { t: 7.4, pos: [S2.head.x + 0.35, S2.head.y + 0.03, S2.head.z - 1.72], tgt: [S2.head.x, S2.head.y, S2.head.z], fov: 24, ease: 'inout' },
      { t: 8.3, pos: [S2.head.x + 0.7, S2.head.y + 0.1, S2.head.z - 2.1], tgt: [S2.head.x - 0.1, S2.head.y - 0.1, S2.head.z], fov: 38, ease: 'hold' }] }],
  perform(t) {
    bapakAt(t);
    // 3D-ish wavy text from the doorway toward Bapak (screen space): "PAAAAK!" then the bigger line
    overlay(() => { const a = toScreen(S2.door), b = toScreen(S2.head.clone().add(V3(0, 0.1, 0)));
      waveText('PAAAAK!', t, 2.9, 4.1, [-0.05 * W, 0.34 * H], [0.5 * W, 0.3 * H], 130 * W / 720, '#ffe14d');
      waveText('BAPAAAAK! IKAN AKU', t, 3.75, 5.0, [-0.1 * W, 0.4 * H], [W * 0.5, 0.42 * H], 80 * W / 720, '#ffd2a8');
      waveText('KE MANAAA?!', t, 4.4, 5.7, [-0.1 * W, 0.5 * H], [W * 0.5, 0.52 * H], 104 * W / 720, '#ff9ab3'); });
  } });

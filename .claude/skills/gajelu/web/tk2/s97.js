// ================= EP2 pratinjau lapangan (t >= 900, hanya untuk uji): ?cam=x,y,z,tx,ty,tz,fov =================
scn({ id: 'tk2_preview', t0: 900, t1: 910, indoor: false, light: { sun: 1.0 },
  segs: [{ kind: 'wide', t0: 900, t1: 910, dof: 0.0, keys: [K(900, LW(-2, 3.5, 20), LW(0, 1.4, 0), 52, 'hold'), K(910, LW(-2, 3.5, 20), LW(0, 1.4, 0), 52, 'hold')] }],
  perform(t, c) { skyOn(+(Q.get('storm') || 0)); warungLight(+(Q.get('wl') || 0)); MEJA.group.visible = WAJAN.group.visible = true; WAJAN.setFire(1); WAJAN.setSteam(1); WAJAN.update(t); HELI.group.visible = true; HELI.setRotor(0); DIAM.group.visible = true; DIAM.group.position.copy(WBU.doorStop(0.5)); WBU.setDoor(0.3);
    if (Q.get('rain')) { RAIN.group.visible = true; RAIN.setIntensity(1); RAIN.setCenter(cam.position.x, cam.position.z); RAIN.update(t); }
    standAt('sat', LW(0.2, 0, 2.6), 0, t); sat.root.position.y = 0.76; sat.root.updateMatrixWorld(true);
    standAt('tuan', LW(-4.5, 0, 4), 0.4, t); standAt('koh', LW(4.8, 0, -0.5), -0.5, t); standAt('ucup', LW(-1.8, 0, 5.5), 0, t); standAt('wati', LW(-6, 0, -5.5), 0.3, t); standAt('adit', LW(2.0, 0, 6.0), 0, t); } });

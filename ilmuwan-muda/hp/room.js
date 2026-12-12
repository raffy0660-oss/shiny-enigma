/* MOVE TABLE: push the table set back so a side-on camera never sees him standing inside it */
scene.children.forEach(o => { if (!o.isLight && !o.isPoints && o.position.y > .3 && o.position.y < 1.4 && o.position.z > -1.6 && o.position.z < .3 && o.position.x > -2.3 && o.position.x < 2.6) o.position.z -= 0.9; });
/* ------- rest of the room: walls on all sides so a 360° orbit never looks into the void ------- */
{
  const backWall = scene.children.find(o => o.isMesh && o.geometry.type === 'PlaneGeometry' && Math.abs(o.position.z + 6) < 1e-6);
  const wm = backWall.material;
  const wall = (w, x, z, ry) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, 12), wm); m.position.set(x, 4, z); m.rotation.y = ry; m.receiveShadow = true; scene.add(m); };
  wall(16, -7.5, 1.5, Math.PI / 2); wall(16, 7.5, 1.5, -Math.PI / 2); wall(16, 0, 9.4, Math.PI);
  // skirting boards
  for (const [w, x, z, ry] of [[16, -7.48, 1.5, Math.PI / 2], [16, 7.48, 1.5, -Math.PI / 2], [15, 0, 9.38, Math.PI], [15, 0, -5.98, 0]]) {
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, .18, .04), std(0x1a1014)); b.position.set(x, .09, z); b.rotation.y = ry; scene.add(b);
  }
  // left wall: second warm window (same side as the key light)
  {
    const g = new THREE.Group(); g.position.set(-7.42, 2.6, 0.6); g.rotation.y = Math.PI / 2; scene.add(g);
    g.add(new THREE.Mesh(new THREE.BoxGeometry(2.6, 3.0, .16), std(0x1a1014, { roughness: .6 })));
    const pane = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 2.7), new THREE.MeshBasicMaterial({ color: 0xfbb878 })); pane.position.z = .09; g.add(pane);
    for (const [w, h] of [[2.3, .06], [.06, 2.7]]) { const mu = new THREE.Mesh(new THREE.BoxGeometry(w, h, .2), std(0x1a1014)); mu.position.z = .1; g.add(mu); }
    const wl = new THREE.PointLight(0xffb060, 6, 9, 2); wl.position.set(-6.6, 2.6, 0.6); scene.add(wl);
  }
  // front wall: door + whiteboard full of time formulas (foreshadowing)
  {
    const door = new THREE.Mesh(new RoundedBoxGeometry(1.3, 2.4, .1, 3, .02), std(0x4a2c1e, { roughness: .7 })); door.position.set(3.2, 1.2, 9.32); scene.add(door);
    const fr = new THREE.Mesh(new THREE.BoxGeometry(1.5, 2.55, .06), std(0x1a1014)); fr.position.set(3.2, 1.27, 9.37); scene.add(fr);
    const knob = new THREE.Mesh(new THREE.SphereGeometry(.05, 16, 12), std(0xd9a820, { metalness: .8, roughness: .3 })); knob.position.set(2.7, 1.1, 9.24); scene.add(knob);
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(.5, .16), new THREE.MeshBasicMaterial({ color: 0x5fe8d8 })); sign.position.set(3.2, 2.75, 9.33); sign.rotation.y = Math.PI; scene.add(sign);
    const c = document.createElement('canvas'); c.width = 1024; c.height = 600; const g = c.getContext('2d');
    g.fillStyle = '#eef0ee'; g.fillRect(0, 0, 1024, 600);
    g.strokeStyle = '#2a3b8a'; g.fillStyle = '#2a3b8a'; g.lineWidth = 5; g.font = 'bold 58px Georgia, serif';
    g.fillText("t' = t / √(1 − v²/c²)", 60, 120); g.font = 'bold 48px Georgia, serif'; g.fillText('E = mc²', 70, 230);
    g.fillStyle = '#b8323e'; g.fillText('Δt = ?', 70, 330); g.fillText('10 s ??', 640, 520);
    g.beginPath(); g.arc(780, 260, 120, 0, Math.PI * 2); g.stroke();
    g.beginPath(); g.moveTo(780, 260); g.lineTo(780, 170); g.moveTo(780, 260); g.lineTo(840, 300); g.stroke();
    g.beginPath(); g.arc(780, 260, 150, -2.4, -1.2); g.stroke(); g.beginPath(); g.moveTo(712, 128); g.lineTo(690, 150); g.lineTo(722, 158); g.stroke();
    g.strokeStyle = '#2a3b8a'; g.beginPath(); g.moveTo(60, 420); for (let x = 0; x < 480; x += 8) g.lineTo(60 + x, 470 - 40 * Math.sin(x / 30)); g.stroke();
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
    const board = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 1.64), new THREE.MeshStandardMaterial({ map: tex, roughness: .5 }));
    board.position.set(-1.6, 2.1, 9.33); board.rotation.y = Math.PI; scene.add(board);
    const bf = new THREE.Mesh(new THREE.BoxGeometry(2.92, 1.76, .04), std(0xb9b4be, { metalness: .5, roughness: .4 })); bf.position.set(-1.6, 2.1, 9.37); scene.add(bf);
    const tray = new THREE.Mesh(new THREE.BoxGeometry(2.4, .04, .12), std(0xb9b4be)); tray.position.set(-1.6, 1.26, 9.3); scene.add(tray);
  }
  // right wall: periodic-table poster + glass cabinet with bottles
  {
    const c = document.createElement('canvas'); c.width = 900; c.height = 560; const g = c.getContext('2d');
    g.fillStyle = '#f4ead0'; g.fillRect(0, 0, 900, 560);
    const cols = ['#e8925a', '#5fe8d8', '#c48bff', '#f5c632', '#8bc8ff', '#f28bb8'];
    for (let r = 0; r < 7; r++) for (let k = 0; k < 18; k++) {
      if (r === 0 && k > 0 && k < 17) continue; if (r < 3 && k > 1 && k < 12) continue;
      g.fillStyle = cols[(r + k * 3) % 6]; g.fillRect(30 + k * 47, 70 + r * 64, 42, 58);
    }
    g.fillStyle = '#3b2418'; g.font = 'bold 40px Georgia, serif'; g.fillText('TABEL PERIODIK', 290, 50);
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
    const poster = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.37), new THREE.MeshStandardMaterial({ map: tex, roughness: .8 }));
    poster.position.set(7.44, 2.5, -0.6); poster.rotation.y = -Math.PI / 2; scene.add(poster);
    const cab = new THREE.Group(); cab.position.set(7.05, 0, 3.6); cab.rotation.y = -Math.PI / 2; scene.add(cab);
    const body = new THREE.Mesh(new THREE.BoxGeometry(1.8, 2.3, .7), std(0x3b2418, { roughness: .8 })); body.position.y = 1.15; body.castShadow = body.receiveShadow = true; cab.add(body);
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 2.0), new THREE.MeshPhysicalMaterial({ color: 0xcfe8ff, roughness: .05, transmission: .85, thickness: .05 }));
    glass.position.set(0, 1.2, .36); cab.add(glass);
    for (const y of [.55, 1.15, 1.75]) {
      const s = new THREE.Mesh(new THREE.BoxGeometry(1.6, .04, .6), std(0x5b3a28)); s.position.set(0, y, 0); cab.add(s);
      for (let i = 0; i < 4; i++) { const b = bottle(0, 0, 0, (i + Math.round(y * 3)) % 3); scene.remove(b); b.position.set(-.6 + i * .4, y + .02, 0); cab.add(b); }
    }
  }
  // bench along the front wall with glassware
  {
    const top = new THREE.Mesh(new RoundedBoxGeometry(4.2, .1, .9, 3, .03), std(0x5b3a28, { roughness: .6 })); top.position.set(-1.2, .95, 8.7); top.castShadow = top.receiveShadow = true; scene.add(top);
    const base = new THREE.Mesh(new THREE.BoxGeometry(4.1, .9, .8), std(0x2e1c14, { roughness: .9 })); base.position.set(-1.2, .45, 8.72); base.castShadow = true; scene.add(base);
    for (let i = 0; i < 6; i++) bottle(-3.0 + i * .7, 1.0, 8.6, i % 3);
  }
}

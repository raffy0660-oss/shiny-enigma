
// ================= EP3 frame loop =================
let CUR = null; const STATE = { flash: 0, black: 0, whip: 0, full: null };
window.EP3_SCENES = SCENES; Object.assign(globalThis, { sat, adit, rey, budi, pakrt, wowo, mas, amba, YARD, GRB, AMBA, INT, cam, wpos, THREE_: THREE });
window.frame = async (t) => {
  hideAll(); OVER.length = 0; for (const f of RESETS) f(); STATE.flash = STATE.black = STATE.whip = 0; STATE.full = null;
  const S = sceneAt(t); if (S !== CUR) { CUR = S; if (S.setup) S.setup(); } mood(t, S.indoor);
  const c = camera(t, S); S.perform(t, c);
  YARD.update(t); GRB.update(t); BOWL.update(t); AMBA.update(t);
  grade.uniforms.flash.value = STATE.flash; whip.uniforms.amt.value = STATE.whip;
  if (STATE.full) { og.clearRect(0, 0, W, H); STATE.full(og, t); }            // full-screen 2D (WhatsApp, address insert)
  else { if (Q.get('raw') === '1') renderer.render(scene, cam); else composer.render(); og.clearRect(0, 0, W, H); og.drawImage(renderer.domElement, 0, 0); }
  for (const fn of OVER) fn(t); caption(t); fadeBlack(STATE.black);
  return out.toDataURL('image/jpeg', 0.92);
};
// ---- QA (no rendering): pose a time, scan for camera inside geometry / in a head / actors walking through walls ----
window.pose = (t) => { hideAll(); OVER.length = 0; for (const f of RESETS) f(); const S = sceneAt(t); if (S !== CUR) { CUR = S; if (S.setup) S.setup(); }
  mood(t, S.indoor); camera(t, S); S.perform(t); scene.updateMatrixWorld(true); cam.updateMatrixWorld(true); return S.id; };
window.qaScan = (t0, t1, step = 1 / 6) => {
  const skip = new Set(), mark = (o) => o && o.traverse((c) => skip.add(c));
  for (const C of CAST) { mark(C.root); skip.add(C.blob); } PROPS.forEach(mark); mark(NOTE.group); mark(PHONE); SILS.forEach(mark);
  const obs = []; scene.traverse((o) => { if (o.isMesh && !o.isSkinnedMesh && !o.isSprite && !skip.has(o) && !(o.material && o.material.side === THREE.BackSide) && !(o.geometry && o.geometry.type === 'PlaneGeometry' && o.geometry.parameters.width > 40)) obs.push(o); });
  const rc = new THREE.Raycaster(), dirs = [V3(1, 0, 0), V3(-1, 0, 0), V3(0, 1, 0), V3(0, -1, 0), V3(0, 0, 1), V3(0, 0, -1)], res = [], prev = {};
  const vis = (o) => { for (let p = o; p; p = p.parent) if (p.visible === false) return false; return true; };
  const hit = (o, d, far) => { rc.set(o, d); rc.far = far; for (const h of rc.intersectObjects(obs, false)) if (vis(h.object)) return h; return null; };
  for (let t = t0; t <= t1 + 1e-6; t += step) { const id = window.pose(t), p = cam.position.clone(); let inside = 0, near = 9;
    for (const d of dirs) { const h = hit(p, d, 8); if (h) { near = Math.min(near, h.distance); if (h.face && h.face.normal.clone().transformDirection(h.object.matrixWorld).dot(d) > 0.05) inside++; } }
    if (inside >= 4) res.push({ t: +t.toFixed(2), id, kind: 'cam-inside', n: inside }); else if (near < 0.1) res.push({ t: +t.toFixed(2), id, kind: 'cam-touching', d: +near.toFixed(2) });
    for (const C of CAST) if (C.root.visible) { const dd = wpos(C, 'Head').distanceTo(p); if (dd < 0.38) res.push({ t: +t.toFixed(2), id, kind: 'cam-in-head', who: C.name, d: +dd.toFixed(2) }); }
    const seen = new Set(); for (const C of CAST) { if (!C.root.visible) continue; const k = C.name, q = wpos(C, 'Hip'); seen.add(k); const a = prev[k];
      if (a && a.distanceTo(q) > 0.004 && a.distanceTo(q) < 1.2) { const d = q.clone().sub(a), L = d.length(); const h = hit(a, d.normalize(), L + 0.15); if (h) res.push({ t: +t.toFixed(2), id, kind: 'walk-through', who: k, obj: h.object.name || h.object.parent?.name || '?' }); }
      prev[k] = q; }
    for (const k of Object.keys(prev)) if (!seen.has(k)) prev[k] = null; }
  return res; };
window.frame(+(Q.get('t') || 0)); document.body.appendChild(out); renderer.domElement.style.display = 'none';
window.DONE = true;
</script></body></html>

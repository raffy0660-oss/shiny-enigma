
// ================= EP1 frame loop + QA (fork _ep4_z.js) =================
let CUR = null; const STATE = { flash: 0, black: 0, whip: 0, full: null };
window.EP4_SCENES = SCENES; Object.assign(globalThis, { composer, ao, renderer, dof, sat, ucup, rey, adit, budi, mawar, wati, tuan, koh, pakrt, wowo, dr, nurse, amba: wati, GROUNDS: GROUNDH, GROUNDB: GROUNDH, cam, wpos, THREE_: THREE, TUNE, PARTS, PROPS_REF: [...PROPS, ...STAGE_PROPS], TK: globalThis.TKAPI });
window.DURATION = DURATION;
ao.setSize(Math.round(W / 2), Math.round(H / 2));      // AO setengah resolusi: ~27% lebih cepat, selisih visual rata-rata 0,6/255 (diukur 10 Des)
function stage(t) { hideAll(); OVER.length = 0; for (const f of RESETS) f(); STATE.flash = STATE.black = STATE.whip = 0; STATE.full = null;
  const S = sceneAt(t); if (S !== CUR) { CUR = S; if (S.setup) S.setup(); } const c = camera(t, S); mood(t, S, c); return { S, c }; }
const evalAt = (t) => { const r = stage(t); r.S.perform(t, r.c); globalThis.rsLightsApply && globalThis.rsLightsApply(); if (globalThis.SOLID) globalThis.SOLID.solve(CAST.filter((C) => C.root.visible)); globalThis.TKUPDATE && globalThis.TKUPDATE(t); return r; };
const evalPose = (t) => (globalThis.P3_POSEFILTER && Q.get('pf') !== '0' ? globalThis.P3_FILTER(t, evalAt, CAST) : evalAt(t));       // Part 3: pose terfilter (tanpa state antar frame)
window.frame = async (t) => {
  const { S, c } = evalPose(t);
  grade.uniforms.flash.value = STATE.flash; whip.uniforms.amt.value = STATE.whip;
  if (STATE.full) { og.clearRect(0, 0, W, H); STATE.full(og, t); }
  else { if (Q.get('raw') === '1') renderer.render(scene, cam); else composer.render(); og.clearRect(0, 0, W, H); og.drawImage(renderer.domElement, 0, 0); }
  for (const fn of OVER) fn(t); for (const fn of globalThis.POV || []) fn(t); caption(t); ending(t); fadeBlack(STATE.black);
  return out.toDataURL('image/jpeg', 0.92);
};
// ---- QA (no rendering): pose a time, scan for camera inside geometry / in a head / actors walking through walls / Mawar's hat brim through things ----
window.pose = (t) => { const { S, c } = evalPose(t); scene.updateMatrixWorld(true); cam.updateMatrixWorld(true); return S.id; };
// Mawar's hat brim: 8 outermost hat vertices expressed in the Head bone frame (measured once at the bind pose)
const HAT = (() => { restInfo(mawar); mawar.root.position.set(0, 0, 0); mawar.root.rotation.set(0, 0, 0); resetPose(mawar); mawar.root.updateMatrixWorld(true); mawar.skinned.skeleton.update();
  const sk = mawar.skinned, p = sk.geometry.attributes.position, head = mawar.bones.Head, v = V3(), pts = [], hy = wpos(mawar, 'Head').y + 0.05; let best = new Array(8).fill(null), br = new Array(8).fill(0);
  for (let i = 0; i < p.count; i++) { sk.getVertexPosition(i, v); if (v.y < hy) continue; const l = head.worldToLocal(v.clone()), a = Math.atan2(l.z, l.x), k = ((Math.round(a / (Math.PI / 4)) % 8) + 8) % 8, r = Math.hypot(l.x, l.z); if (r > br[k]) { br[k] = r; best[k] = l; } }
  return best.filter(Boolean); })();
window.hatBrim = () => HAT.map((l) => mawar.bones.Head.localToWorld(l.clone()));
window.qaScan = (t0, t1, step = 1 / 6) => {
  const skip = new Set(), mark = (o) => o && o.traverse((c) => skip.add(c));
  for (const C of CAST) { mark(C.root); skip.add(C.blob); } PROPS.forEach(mark); STAGE_PROPS.forEach(mark);
  const obs = []; scene.traverse((o) => { if (o.isMesh && !o.isSkinnedMesh && !o.isSprite && !skip.has(o) && !(o.material && o.material.side === THREE.BackSide) && !(o.geometry && o.geometry.type === 'PlaneGeometry' && o.geometry.parameters.width > 40) && !(o.geometry && o.geometry.type === 'CircleGeometry' && o.geometry.parameters.radius > 40)) obs.push(o); });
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
    for (const k of Object.keys(prev)) if (!seen.has(k)) prev[k] = null;
    if (mawar.root.visible) { const hc = wpos(mawar, 'Head'), pts = window.hatBrim();                          // hat brim through a wall/prop, or into another character
      for (const bp of pts) { const d = bp.clone().sub(hc), L = d.length(), h = hit(hc, d.normalize(), L); if (h) { res.push({ t: +t.toFixed(2), id, kind: 'hat-through', who: 'mawar', obj: h.object.name || h.object.parent?.name || '?', at: [+bp.x.toFixed(2), +bp.y.toFixed(2), +bp.z.toFixed(2)] }); break; }
        for (const C of CAST) if (C !== mawar && C.root.visible) { const hd = wpos(C, 'Head'), sp = wpos(C, 'Spine02'); if (bp.distanceTo(hd) < 0.16 || bp.distanceTo(sp) < 0.16) { res.push({ t: +t.toFixed(2), id, kind: 'hat-in-char', who: C.name }); break; } } } } }
  return res; };
// ---- pindai lonjakan gerak (popscan): per frame, sudut terbesar antar-frame tiap tulang tokoh yang terlihat + loncatan kamera. Waktu potongan (batas segmen) dilewati.
window.popScan = (t0 = 0, t1 = 155.6, thr = 28) => {
  const F = 24, ev = [], cuts = new Set(); for (const S of SCENES) { if (S.t0 >= 900) continue; for (const sg of S.segs) cuts.add(Math.round(sg.t0 * F)); }
  let prev = null; const names = {}; CAST.forEach((C) => (names[C.name] = C));
  for (let i = Math.round(t0 * F); i <= Math.round(t1 * F); i++) { const t = i / F; evalPose(t); scene.updateMatrixWorld(true); const cur = { cam: cam.position.clone(), fov: cam.fov, ch: {} };
    for (const C of CAST) if (C.root.visible) { const q = {}; for (const k in C.bones) q[k] = C.bones[k].quaternion.clone(); cur.ch[C.name] = { q, p: C.root.position.clone(), yaw: C.root.rotation.y }; }
    if (prev && !cuts.has(i)) { for (const n in cur.ch) { const a = prev.ch[n], b = cur.ch[n]; if (!a) continue; const dp = a.p.distanceTo(b.p); if (dp > 0.5) continue; let mx = 0, mb = '';
        for (const k in b.q) { const ang = 2 * Math.acos(Math.min(1, Math.abs(a.q[k].dot(b.q[k])))) * 180 / Math.PI; if (ang > mx) { mx = ang; mb = k; } } if (mx > thr) ev.push({ t: +t.toFixed(3), who: n, bone: mb, deg: +mx.toFixed(1) }); if (dp > 0.22) ev.push({ t: +t.toFixed(3), who: n, move: +dp.toFixed(2) }); }
      const dc = prev.cam.distanceTo(cur.cam); if (dc > 0.45) ev.push({ t: +t.toFixed(3), cam: +dc.toFixed(2) }); if (Math.abs(prev.fov - cur.fov) > 4) ev.push({ t: +t.toFixed(3), fov: +(cur.fov - prev.fov).toFixed(1) }); }
    prev = cur; }
  return ev; };
window.frame(+(Q.get('t') || 0)); document.body.appendChild(out); renderer.domElement.style.display = 'none';
window.DONE = true;
</script></body></html>

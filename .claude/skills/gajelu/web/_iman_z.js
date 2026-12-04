
// ================= IMAN frame loop + QA =================
const NTS = globalThis.NTS || []; for (const N of NTS) tagScene.add(N.sprite);
function stage(t) { hideAll(); const S = sceneAt(t); if (S !== CUR_S) { CUR_S = S; if (S.setup) S.setup(); } const c = camera(t, S); const u = mood(t, S, c); return { S, c, u }; }
let CUR_S = null;
Object.assign(globalThis, { HTOP, segAt, sceneAt, cam, cls, MK, ext, TL, CHARS, CAST, NAMES, M, dof, THREE_: THREE, wpos, SCENES, DURATION, W, H, grade });
window.DURATION = DURATION;
window.frame = async (t) => {
  const { S, c } = stage(t); S.perform(t, c); if (globalThis.SOLID) globalThis.SOLID.solve(CAST.filter((C) => C.root.visible)); scene.updateMatrixWorld(true);
  const done = t >= DURATION - 1e-6; const raw = Q.get('raw') === '1';
  if (raw) renderer.render(scene, cam); else composer.render();
  renderer.autoClear = false; for (const N of NTS) N.update(t, cam); if (!Q.get('tags') || Q.get('tags') !== '0') renderer.render(tagScene, cam); renderer.autoClear = true;
  og.clearRect(0, 0, W, H); og.drawImage(renderer.domElement, 0, 0); caption(t); ending(t); fadeBlack(done ? 1 : 0);
  return out.toDataURL('image/jpeg', 0.92);
};
window.pose = (t) => { const { S, c } = stage(t); S.perform(t, c); if (globalThis.SOLID) globalThis.SOLID.solve(CAST.filter((C) => C.root.visible)); scene.updateMatrixWorld(true); cam.updateMatrixWorld(true); return S.id; };
const RCQ = new THREE.Raycaster(), DIRS = [V3(1, 0, 0), V3(-1, 0, 0), V3(0, 1, 0), V3(0, -1, 0), V3(0, 0, 1), V3(0, 0, -1)];
let OBS = null;
function obstacles() { if (OBS) return OBS; const skip = new Set(); for (const C of CAST) { C.root.traverse((o) => skip.add(o)); skip.add(C.blob); } OBS = []; scene.traverse((o) => { if (o.isMesh && !o.isSkinnedMesh && !o.isSprite && !skip.has(o) && !(o.material && (o.material.side === THREE.BackSide || o.material.transparent && o.material.opacity < 0.95)) && !(o.geometry && o.geometry.type === 'PlaneGeometry' && (o.geometry.parameters.width > 40 || o.geometry.parameters.height > 40)) && !(o.geometry && o.geometry.type === 'CircleGeometry')) OBS.push(o); }); return OBS; }
const visQ = (o) => { for (let p = o; p; p = p.parent) if (p.visible === false) return false; return true; };
// qaScan: kamera di dalam geometri / dekat permukaan, kamera di kepala, tokoh menembus benda (jalur pinggul), kepala/tangan terpotong tepi bingkai
window.qaScan = (t0, t1, step = 0.25) => { const obs = obstacles(), res = [], prev = {}, hit = (o, d, far) => { RCQ.set(o, d); RCQ.far = far; for (const h of RCQ.intersectObjects(obs, false)) if (visQ(h.object)) return h; return null; };
  for (let t = t0; t <= t1 + 1e-6; t += step) { const id = window.pose(t), p = cam.position.clone(); let inside = 0, near = 9;
    for (const d of DIRS) { const h = hit(p, d, 8); if (h) { near = Math.min(near, h.distance); if (h.face && h.face.normal.clone().transformDirection(h.object.matrixWorld).dot(d) > 0.05) inside++; } }
    if (inside >= 4) res.push({ t: +t.toFixed(2), id, kind: 'cam-inside', n: inside }); else if (near < 0.1) res.push({ t: +t.toFixed(2), id, kind: 'cam-touching', d: +near.toFixed(2) });
    const seen = new Set();
    for (const C of CAST) { if (!C.root.visible) continue; const k = C.name, hd = headOf(C), dd = hd.distanceTo(p); seen.add(k); if (dd < 0.38) res.push({ t: +t.toFixed(2), id, kind: 'cam-in-head', who: k, d: +dd.toFixed(2) });
      const q = wpos(C, 'Hip'), a = prev[k]; if (a && a.distanceTo(q) > 0.004 && a.distanceTo(q) < 1.2) { const d = q.clone().sub(a), L = d.length(), h = hit(a, d.normalize(), L + 0.15); if (h) res.push({ t: +t.toFixed(2), id, kind: 'walk-through', who: k, obj: h.object.name || h.object.parent?.name || '?' }); } prev[k] = q;
      const sg = segAt(sceneAt(t), t); const full = sg.kind === 'wide' || sg.kind === 'med', chk = full || sg.subj === NAME_OF.get(C); if (!chk || sg.kind === 'tilt') continue;
      const pr = (v) => v.clone().project(cam), hc = pr(hd), tp = pr(hd.clone().add(V3(0, HTOP.get(C) * 1.0, 0)));
      if (hc.z < 1 && Math.abs(hc.x) < 0.98 && hc.y < 0.98 && hc.y > -0.98 && (tp.y > 1.0 || Math.abs(tp.x) > 1.0)) res.push({ t: +t.toFixed(2), id, kind: 'head-cropped', who: k });
      if (full && hc.z < 1 && Math.abs(hc.x) < 1 && Math.abs(hc.y) < 1) for (const P of ['L_Palm', 'R_Palm']) { const pp = pr(wpos(C, P)); if (pp.z < 1 && (Math.abs(pp.x) > 0.985 && Math.abs(pp.x) < 1.12 || Math.abs(pp.y) > 0.985 && Math.abs(pp.y) < 1.12)) res.push({ t: +t.toFixed(2), id, kind: 'hand-cropped', who: k, hand: P }); } }
    const vis = CAST.filter((C) => C.root.visible); for (let i = 0; i < vis.length; i++) for (let j = i + 1; j < vis.length; j++) { const d = wpos(vis[i], 'Hip').setY(0).distanceTo(wpos(vis[j], 'Hip').setY(0)); if (d < 0.42) res.push({ t: +t.toFixed(2), id, kind: 'char-overlap', who: vis[i].name + '/' + vis[j].name, d: +d.toFixed(2) }); }
    for (const k of Object.keys(prev)) if (!seen.has(k)) prev[k] = null; }
  return res; };
// footqa: tinggi telapak terendah di atas lantai + kecepatan geser kaki tumpu (tanpa render)
window.footqa = (t0, t1, step = 1 / 12) => { const rows = [], prev = {}; for (let t = t0; t <= t1 + 1e-6; t += step) { const id = window.pose(t);
  for (const C of CAST) { const k = C.name; if (!C.root.visible) { prev[k] = null; continue; } const L = wpos(C, 'L_Sole'), R = wpos(C, 'R_Sole'), low = soleLow(C), rp = C.root.position.clone(), dl = L.y - low, dr = R.y - low, pv = prev[k]; let sl = 0, sp = 0;
    if (pv && pv.id === id) { sp = Math.hypot(rp.x - pv.rp.x, rp.z - pv.rp.z) / step; const lowerL = dl <= dr, q = lowerL ? L : R, o = lowerL ? pv.L : pv.R, d = lowerL ? dl : dr; if (d < 0.025 && o.d < 0.025 && (lowerL === (pv.L.d <= pv.R.d))) sl = Math.hypot(q.x - o.x, q.z - o.z) / step; }
    rows.push({ t: +t.toFixed(3), id, n: k, low: +low.toFixed(4), sock: +Math.min(L.y, R.y).toFixed(4), sp: +sp.toFixed(3), sl: +sl.toFixed(3) }); prev[k] = { id, rp, L: { x: L.x, z: L.z, d: dl }, R: { x: R.x, z: R.z, d: dr } }; } } return rows; };
window.frame(+(Q.get('t') || 0)).then(() => { document.body.appendChild(out); renderer.domElement.style.display = 'none'; window.DONE = true; });
</script></body></html>

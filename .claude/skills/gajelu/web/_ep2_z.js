
// ================= EP2 frame loop =================
let CUR = null; const STATE = { bw: 0, flash: 0, black: 0, whip: 0 };
window.EP2_SCENES = SCENES; Object.assign(globalThis, { sat, wowo, budi, budi2, VARIO, CAT, BD, LV, KT, SH, BH, cam, wpos, THREE_: THREE });
// ---- Pak Wowo's TV plays audio2/tv_clip.mp4 from "Gila kamu!" (clip 3.6 s) on: frames web/tv/f_*.jpg (scripts/tv_frames.sh), clip time = 3.6 + (t - 2.7) ----
const TVI = new Map();
function tvImage(i) { if (TVI.has(i)) return TVI.get(i); const p = new Promise((res) => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = `tv/f_${String(i).padStart(5, '0')}.jpg`; });
  TVI.set(i, p); if (TVI.size > 300) TVI.delete(TVI.keys().next().value); return p; }
async function drawTV(t) { const i = Math.floor((t - 2.7) * 24) + 1; if (i < 1) return; const im = await tvImage(i); if (!im) return; LV.tv.ctx.fillStyle = '#000'; LV.tv.ctx.fillRect(0, 0, 256, 150); LV.tv.ctx.drawImage(im, 0, 2, 256, 146); LV.tv.tex.needsUpdate = true; }
const tvOn = (t) => (t >= 2.7 && t < 8.3) || (t >= 38.5 && t < 44.0);
window.frame = async (t) => {
  hideAll(); OVER.length = 0; for (const f of RESETS) f(); STATE.bw = STATE.flash = STATE.black = STATE.whip = 0;
  const S = sceneAt(t); if (S !== CUR) { CUR = S; if (S.setup) S.setup(); } lighting(S.indoor);
  TEAJ.set(0, 0, 0); const c = camera(t, S); S.perform(t, c); placeTea();
  for (const R of [LV, BD]) R.update(t); if (tvOn(t)) await drawTV(t); KT.fridgeLight.intensity = KT.fridgeLight.visible ? 0.8 : 0;
  grade.uniforms.bw.value = STATE.bw; grade.uniforms.flash.value = STATE.flash; whip.uniforms.amt.value = STATE.whip;
  if (Q.get('raw') === '1') renderer.render(scene, cam); else composer.render();
  og.clearRect(0, 0, W, H); og.drawImage(renderer.domElement, 0, 0);
  for (const fn of OVER) fn(t); caption(t); fadeBlack(STATE.black);
  return out.toDataURL('image/jpeg', 0.92);
};

// ---- QA (no rendering): pose a time, and scan a range for camera-inside-geometry, camera-in-a-head and actors walking through walls ----
window.pose = (t) => { hideAll(); OVER.length = 0; for (const f of RESETS) f(); TEAJ.set(0, 0, 0); const S = sceneAt(t); if (S !== CUR) { CUR = S; if (S.setup) S.setup(); }
  lighting(S.indoor); camera(t, S); S.perform(t); placeTea(); for (const R of [LV, BD]) R.update(t); scene.updateMatrixWorld(true); cam.updateMatrixWorld(true); return S.id; };
window.qaScan = (t0, t1, step = 1 / 6) => {
  const skip = new Set(), mark = (o) => o && o.traverse((c) => skip.add(c));
  for (const C of CAST) { mark(C.root); skip.add(C.blob); } mark(CAT && CAT.root); mark(VARIO && VARIO.root); mark(FISH.root); PROPS.forEach(mark); FXS.forEach((s) => skip.add(s));
  const obs = []; scene.traverse((o) => { if (o.isMesh && !o.isSkinnedMesh && !skip.has(o) && !(o.material && o.material.side === THREE.BackSide) && !(o.geometry && o.geometry.type === 'PlaneGeometry' && o.geometry.parameters.width > 40)) obs.push(o); });
  const rc = new THREE.Raycaster(), dirs = [V3(1, 0, 0), V3(-1, 0, 0), V3(0, 1, 0), V3(0, -1, 0), V3(0, 0, 1), V3(0, 0, -1)], out = [], prev = {};
  const vis = (o) => { for (let p = o; p; p = p.parent) if (p.visible === false) return false; return true; };
  const hit = (o, d, far) => { rc.set(o, d); rc.far = far; for (const h of rc.intersectObjects(obs, false)) if (vis(h.object)) return h; return null; };
  for (let t = t0; t <= t1 + 1e-6; t += step) { const id = window.pose(t), p = cam.position.clone(); let inside = 0, near = 9;
    for (const d of dirs) { const h = hit(p, d, 8); if (h) { near = Math.min(near, h.distance); if (h.face && h.face.normal.clone().transformDirection(h.object.matrixWorld).dot(d) > 0.05) inside++; } }
    if (inside >= 4) out.push({ t: +t.toFixed(2), id, kind: 'cam-inside', n: inside });
    else if (near < 0.1) out.push({ t: +t.toFixed(2), id, kind: 'cam-touching', d: +near.toFixed(2) });
    for (const C of CAST) if (C.root.visible) { const hd = wpos(C, 'Head'), dd = hd.distanceTo(p); if (dd < 0.38) out.push({ t: +t.toFixed(2), id, kind: 'cam-in-head', who: C.name, d: +dd.toFixed(2) }); }
    const movers = CAST.filter((C) => C.root.visible).map((C) => [C.name, wpos(C, 'Hip')]); if (VARIO && VARIO.root.visible) movers.push(['vario', VARIO.root.position.clone().add(V3(0, 0.55, 0))]); if (CAT && CAT.root.visible) movers.push(['cat', CAT.root.position.clone().add(V3(0, 0.2, 0))]);
    const seen = new Set(); for (const [k, q] of movers) { seen.add(k); const a = prev[k]; if (a && a.distanceTo(q) > 0.004 && a.distanceTo(q) < 1.2) { const d = q.clone().sub(a), L = d.length(); const h = hit(a, d.normalize(), L + 0.15); if (h) out.push({ t: +t.toFixed(2), id, kind: 'walk-through', who: k, obj: (h.object.name || h.object.parent && h.object.parent.name || h.object.geometry.type).slice(0, 24), at: h.point.toArray().map((n) => +n.toFixed(2)) }); } prev[k] = q; }
    for (const k of Object.keys(prev)) if (!seen.has(k)) prev[k] = null; }
  return out; };
window.frame(+(Q.get('t') || 0)); document.body.appendChild(out); renderer.domElement.style.display = 'none';
window.DONE = true;
</script></body></html>

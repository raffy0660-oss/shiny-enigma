
// ================= EP2 frame loop =================
let CUR = null; const STATE = { bw: 0, flash: 0, black: 0, whip: 0 };
window.EP2_SCENES = SCENES; Object.assign(globalThis, { sat, wowo, budi, budi2, VARIO, CAT, BD, LV, KT, SH, BH, cam, wpos, THREE_: THREE });
window.frame = (t) => {
  hideAll(); OVER.length = 0; for (const f of RESETS) f(); STATE.bw = STATE.flash = STATE.black = STATE.whip = 0;
  const S = sceneAt(t); if (S !== CUR) { CUR = S; if (S.setup) S.setup(); } lighting(S.indoor);
  TEAJ.set(0, 0, 0); const c = camera(t, S); S.perform(t, c); placeTea();
  for (const R of [LV, BD]) R.update(t); KT.fridgeLight.intensity = KT.fridgeLight.visible ? 2 : 0;
  grade.uniforms.bw.value = STATE.bw; grade.uniforms.flash.value = STATE.flash; whip.uniforms.amt.value = STATE.whip;
  if (Q.get('raw') === '1') renderer.render(scene, cam); else composer.render();
  og.clearRect(0, 0, W, H); og.drawImage(renderer.domElement, 0, 0);
  for (const fn of OVER) fn(t); caption(t); fadeBlack(STATE.black);
  return out.toDataURL('image/jpeg', 0.92);
};
window.frame(+(Q.get('t') || 0)); document.body.appendChild(out); renderer.domElement.style.display = 'none';
window.DONE = true;
</script></body></html>

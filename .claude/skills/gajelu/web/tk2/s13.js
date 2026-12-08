// ================= EP2 S36-S38 (112.45 - 122.20 s): ngitung ulang pakai jari -> "ada yang salah" -> tapi nggak masalah -> bayangin Play Button di pintu rumah sendiri =================
function act13(t) {
  skyOn(0); warungLight(0.8); if (t < 119.6) extras(t, { focus: PS12 });
  if (t < 119.6) {
    WBU.setDoor(0.46 / 1.75); DIAM.group.visible = true; DIAM.group.position.copy(WBU.doorStop(0.52)).add(V3(0.1, 0, 0.12)); DIAM.group.rotation.set(0, Math.PI - 0.3, 0); DIAM.update(t);
    st('sat', PS12, yawFrom(PS12, LW(0, 0, 4)), t, { expr: t < 112.9 ? 'bored' : t < 114.8 ? 'thinking' : t < 116.3 ? 'confused' : t < 117.6 ? 'embarrassed' : 'excited' });
    const cnt = E3(112.95, 113.3, t) * (1 - E3(114.7, 115.0, t)); if (cnt > 0.01) { const c = fcp(sat).add(basis(sat).f.clone().multiplyScalar(0.3)).add(V3(0, -0.2, 0)); armPalm(sat, 'R_', c.clone().add(V3(0, 0.02 * Math.sin(t * 8), 0)), 0.1, -0.3, -0.1); try { setHandMix(sat, 'R_', 'kepal', 'terbuka', 0.5 + 0.5 * Math.sin(t * 10)); } catch (e) {} lookAtPoint(sat, c, 0.8); }
    const sh = E3(116.4, 116.8, t) * (1 - E3(117.3, 117.7, t)); shrug(sat, sh); if (t > 117.7) { spread(sat, E3(117.7, 118.3, t) * 0.5, 0.35); }
    st('adit', PA12, -Math.PI / 2, t, { expr: 'bored' }); face(adit, t, { mouth: 'flat' });
    st('ucup', LW(1.2, 0, -1.6), yawFrom(LW(1.2, 0, -1.6), PS12), t, { expr: 'senang' }); sunglassesOn(ucup, 1); holdPhone(ucup, PS12, t, {});
  } else { LV.update(t); LV.setFrontDoor(0.62); const kn = LV.anchors.frontKnob(); const w = LV.group.localToWorld(V3(3.1, 0, 2.55)); DIAM.group.visible = true; DIAM.group.position.set(w.x - 0.5, 0, w.z - 0.2); DIAM.group.rotation.set(0, -0.5, 0); DIAM.update(t); }
}
scn({ id: 'tk2_s13', t0: 112.45, t1: 122.20, indoor: false, light: LIGHT_DAY,
  lightFn: (t) => (t >= 119.6 ? { sun: 0.6, ex: 0.86, bloom: 0.16, sat: 0.7, warmR: 1.08, warmB: 0.9 } : {}),
  segs: [
    CUW(sat, 112.45, 112.92, { az: 0.5, hf: 0.62, hf1: 0.54, fov: 28, push: true, dof: 0.003, tm: 112.7 }),
    { kind: 'cu', t0: 112.92, t1: 114.82, dof: 0.003, maxblur: 0.009, keys: () => { POSEAT(113.9); const h = fcp(sat), f = basis(sat).f, l = basis(sat).l; return [K(112.92, h.clone().addScaledVector(f, 1.15).addScaledVector(l, -0.35).add(V3(0, -0.1, 0)), h.clone().addScaledVector(f, 0.15).add(V3(0, -0.15, 0)), 34, 'flow'), K(114.82, h.clone().addScaledVector(f, 0.95).addScaledVector(l, -0.3).add(V3(0, -0.1, 0)), h.clone().addScaledVector(f, 0.15).add(V3(0, -0.15, 0)), 31, 'flow')]; } },
    CUW(sat, 114.82, 117.65, { az: 0.5, hf: 0.78, hf1: 0.6, fov: 30, push: true, dof: 0.0035, tm: 116.3 }),
    CUW(sat, 117.65, 119.60, { az: 0.2, hf: 0.64, hf1: 0.52, fov: 28, push: true, dof: 0.003, tm: 118.6 }),
    { kind: 'ins', t0: 119.60, t1: 122.20, dof: 0.003, maxblur: 0.01, keys: () => { const w = LV.group.localToWorld(V3(3.1, 0, 2.55)); const d = V3(w.x - 0.5, 0.3, w.z - 0.2); return [K(119.6, d.clone().add(V3(-0.9, 0.0, 1.5)), d.clone().add(V3(0, 0.1, 0)), 36, 'flow'), K(122.2, d.clone().add(V3(-0.5, 0.2, 1.05)), d.clone().add(V3(0, 0.2, 0)), 30, 'flow')]; } },
  ],
  perform(t) { act13(t); } });
// hitung ulang (overlay): 10.000.000 PENONTON / SUBSCRIBER ??? / tanda tanya (112.9-117.5)
overlayP((t) => { if (t < 112.9 || t > 117.6) return; const a = E3(112.9, 113.3, t) * (1 - E3(117.0, 117.6, t)); og.save(); og.globalAlpha = a; og.textAlign = 'left'; og.textBaseline = 'middle'; og.font = `700 ${46 * W / 720}px O`; og.lineJoin = 'round'; og.lineWidth = 8; og.strokeStyle = '#1a1230';
  const L = (txt, y, col, k) => { if (k < 0.01) return; og.globalAlpha = a * k; og.strokeText(txt, W * 0.08, H * y); og.fillStyle = col; og.fillText(txt, W * 0.08, H * y); };
  L('10.000.000 PENONTON', 0.13, '#ffd45a', E3(112.95, 113.3, t)); L('SUBSCRIBER:  ' + (t < 114.0 ? '.'.repeat(1 + Math.floor((t * 4) % 3)) : '???'), 0.185, '#ff8a8a', E3(113.6, 113.9, t));
  if (t > 114.82) { for (const [x, y, s, d] of [[0.72, 0.3, 1.0, 0], [0.84, 0.38, 0.7, 0.18], [0.64, 0.4, 0.55, 0.3]]) { const k = E3(114.82 + d, 115.05 + d, t); og.globalAlpha = a * k; og.font = `700 ${150 * s * W / 720}px O`; og.textAlign = 'center'; og.strokeText('?', W * x, H * y); og.fillStyle = '#ffffff'; og.fillText('?', W * x, H * y); } } og.restore(); });
// mimpi: vinyet lembut + kilau emas saat bayangan Play Button (117.7-122.2)
overlayP((t) => { if (t < 117.7 || t > 122.2) return; const k = E3(117.7, 118.5, t) * (1 - E3(121.9, 122.2, t)); og.save(); og.globalAlpha = 0.55 * k; const g = og.createRadialGradient(W / 2, H * 0.45, W * 0.2, W / 2, H * 0.45, W * 0.9); g.addColorStop(0, 'rgba(255,240,200,0)'); g.addColorStop(1, 'rgba(255,190,90,.65)'); og.fillStyle = g; og.fillRect(0, 0, W, H); og.restore(); });

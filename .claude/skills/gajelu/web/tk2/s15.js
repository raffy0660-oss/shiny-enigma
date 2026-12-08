// ================= EP2 S45-S49 (139.30 - 155.70 s): gemuruh, langit cerah berubah biru pekat, hujan deras, zoom out kencang -> zoom in pelan ke wajah Satria -> "Kok... kok... basah banget?" -> BYUR -> BERSAMBUNG =================
const stormK = (t) => E3(139.75, 141.7, t), rainK = (t) => E3(141.6, 144.2, t);
const runTo = (C, from, to, t0, t1, t, o = {}) => { const lin = cl((t - t0) / (t1 - t0)), P = from.clone().lerp(to, lin), yw = yawFrom(from, to); if (t < t0) { st(C === tuan ? 'tuan' : C === koh ? 'koh' : C === adit ? 'adit' : C === wati ? 'wati' : 'ucup', from, yawFrom(from, MC), t, {}); return false; }
  place(C, P, yw); if (lin < 1) { play(C, 'run', (t - t0) * 1.15); upright(C); } else play(C, 'standing_relax', t); return lin < 1; };
function act15(t) {
  const sk = stormK(t), rk = rainK(t); skyOn(sk); WAJAN.group.visible = true; WAJAN.setFire(1 - 0.5 * rk); WAJAN.setSteam(1); WAJAN.update(t); warungLight(0.5 + 0.5 * sk); MEJA.group.visible = true; HELI.group.visible = true; HELI.group.position.copy(LW(2, 0, 22)); HELI.group.rotation.set(0, Math.PI, 0); HELI.setRotor(t < 146.0 ? 0 : 4 * ss(146.0, 148.6, t)); HELI.setGrounded(true); HELI.setDoor(1); HELI.setLights(true); HELI.update(t);
  WBU.setDoor(0.46 / 1.75); DIAM.group.visible = true; DIAM.group.position.copy(WBU.doorStop(0.52)).add(V3(0.1, 0, 0.12)); DIAM.group.rotation.set(0, Math.PI - 0.3, 0); DIAM.update(t);
  RAIN.group.visible = rk > 0.01; if (rk > 0.01) { RAIN.setIntensity(rk); RAIN.setCenter(cam.position.x, cam.position.z); RAIN.update(t); }
  // Satria di atas meja: tangan pengumuman membeku, lalu menengadah, lalu diam bingung & kedinginan
  st('sat', V3(MC.x, 0.76, MC.z), 0, t, { expr: t < 139.9 ? 'smug' : t < 141.8 ? 'surprised' : t < 146.6 ? 'confused' : 'confused' }); sat.root.position.y = 0.76; sat.root.updateMatrixWorld(true);
  const fr = 1 - E3(139.9, 140.4, t); spread(sat, 0.9 * fr, 0.6); if (fr < 0.99) { lookAtPoint(sat, LW(0.2, 12, 10), 0.8 * E3(139.9, 140.6, t) * (1 - E3(143.4, 144.0, t))); } if (t > 146.5) tiltHead(sat, 0.03 * Math.sin(t * 14), 0, 0.02 * Math.sin(t * 11 + 1)); if (talking(t, 'SATRIA')) face(sat, t, { expr: 'confused' });
  if (t > 144.2 && t < 146.6) shrug(sat, 0.0); else if (t >= 146.6) { rotWorld(B(sat, 'Spine02'), basis(sat).l, 0.05); armsCrossed(sat); }
  // kerumunan: menengadah, lalu panik 144.9+
  const R0 = 144.95;
  const T0 = CR.tuan, K0 = CR.koh, U0 = CR.ucup, A0 = CR.adit, W0 = CR.wati;
  if (t < R0 - 0.2) { crowdIdle(t); } else {
    runTo(tuan, T0, LW(0.8, 0, 21.4), R0, R0 + 3.3, t); face(tuan, t, { expr: 'shocked' }); if (t > R0 + 3.3) { place(tuan, LW(0.8, 0, 21.4), 0); tuan.root.visible = false; }
    runTo(koh, K0, LW(3.4, 0, -4.2), R0 + 0.1, R0 + 1.4, t); face(koh, t, { expr: 'surprised' }); if (t > R0 + 1.5) { spread(koh, 0.9, 0.5); }
    runTo(adit, A0, LW(-3.0, 0, -5.4), R0 + 0.15, R0 + 2.0, t); face(adit, t, { mouth: 'o' }); if (t > R0 + 0.15) { for (const P of ['L_', 'R_']) armPalm(adit, P, wpos(adit, 'Head').add(V3(0, 0.3, 0)).addScaledVector(basis(adit).l, S_(P) * 0.1), 0, 0, 0.1); }
    runTo(wati, W0, LW(-4.7, 0.0, -6.4), R0 + 0.2, R0 + 1.9, t); face(wati, t, { mouth: 'o' });
    runTo(ucup, U0, LW(-1.0, 0, -5.0), R0 + 0.1, R0 + 2.4, t); sunglassesOn(ucup, 1); const bk = E3(R0 + 0.1, R0 + 0.4, t); EMBU.visible = true; EMBU.scale.setScalar(0.9); const hd = wpos(ucup, 'Head'); EMBU.position.copy(hd).add(V3(0, 0.22 - 0.0 * bk, 0)); EMBU.rotation.set(Math.PI, 0, 0.05 * Math.sin(t * 12)); EMBU.position.y -= 0.0; face(ucup, t, { expr: 'cemas' });
    KOPER.group.visible = t < R0; if (t < R0) { KOPER.group.position.copy(T0).add(V3(0.5, 0, -0.3)); } }
}
function crowdIdle(t) { for (const [k, C, ex] of [['tuan', tuan, 'serious'], ['koh', koh, 'serious'], ['ucup', ucup, 'senang'], ['adit', adit, 'bored'], ['wati', wati, 'surprised']]) { const P = CR[k]; st(k, P, yawFrom(P, MC), t, { expr: t > 140.5 ? (k === 'ucup' ? 'kaget' : 'surprised') : ex }); lookAtPoint(C, t > 140.2 ? LW(0.2, 14, 10) : MC.clone().add(V3(0, 1.1, 0)), 0.8); }
  sunglassesOn(ucup, 1); holdPhone(ucup, MC, t, {}); EMBU.visible = true; EMBU.scale.setScalar(0.9); EMBU.position.copy(CR.ucup).add(V3(0.45, 0, 0.1)); EMBU.rotation.set(0, 0.3, 0); KOPER.group.visible = true; KOPER.setOpen(0); KOPER.group.position.copy(CR.tuan).add(V3(0.5, 0, -0.3)); KOPER.group.rotation.set(0, 0.7, 0); armsCrossed(tuan); armsCrossed(koh); face(wati, t, { mouth: 'o' }); face(adit, t, { mouth: 'o' }); }
scn({ id: 'tk2_s15', t0: 139.30, t1: 155.70, indoor: false, light: { sun: 1.0, ex: 0.78 },
  lightFn: (t) => { const k = stormK(t), r = rainK(t); return { sun: 1.0 - 0.9 * k, ex: 0.78 - 0.1 * k, hemi: 0.85 - 0.25 * k, hemiSky: k > 0.5 ? '#3c58c8' : '#b8c6ff', hemiGnd: k > 0.5 ? '#27305a' : '#a8927a', sunCol: k > 0.5 ? '#8fa8ff' : '#ffd9b0', fog: k > 0.3 ? '#2a3f8a' : '#dcd6d8', fogNear: 24 - 18 * k, fogFar: 110 - 70 * k, sat: 0.6 + 0.35 * k, rim: 0.5 + 1.0 * k, bloom: 0.07 + 0.05 * k, cool: 0.25 * k, shA: 0.035 + 0.05 * k }; },
  segs: [
    { kind: 'low', t0: 139.30, t1: 141.67, dof: 0.0035, maxblur: 0.009, keys: [K(139.3, LW(0.2, 1.15, 5.6), LW(0.2, 1.62, 2.6), 33, 'flow'), K(140.3, LW(0.3, 0.9, 6.2), LW(0.2, 2.1, 2.6), 40, 'flow'), K(141.67, LW(0.3, 0.85, 6.8), LW(0.2, 3.0, 2.6), 46, 'flow')] },
    { kind: 'push', t0: 141.67, t1: 144.80, dof: 0.0035, maxblur: 0.009, keys: () => { POSEAT(143.2); const h = fcp(sat); return [K(141.67, h.clone().add(V3(0.0, -0.1, 3.6)), h.clone().add(V3(0, 0, 0)), 34, 'inout'), K(144.8, h.clone().add(V3(0.2, 0.0, 1.55)), h.clone().add(V3(0, 0, 0)), 30, 'inout')]; } },
    { kind: 'zoomout', t0: 144.80, t1: 146.68, dof: 0.0025, maxblur: 0.007, keys: () => { POSEAT(145.0); const h = fcp(sat); return [K(144.8, h.clone().add(V3(0.2, 0.0, 1.55)), h, 30, 'out'), K(145.62, LW(0.2, 3.4, 13.8), LW(0.2, 1.1, 2.6), 54, 'out'), K(146.68, LW(0.2, 3.3, 13.4), LW(0.2, 1.1, 2.6), 53, 'inout')]; } },
    { kind: 'zoomin', t0: 146.68, t1: 155.70, dof: 0.0035, maxblur: 0.009, keys: () => { POSEAT(148.0); const h = fcp(sat); return [K(146.68, LW(0.2, 3.3, 13.4), LW(0.2, 1.1, 2.6), 53, 'inout'), K(148.2, h.clone().add(V3(0.15, 0.1, 3.4)), h, 34, 'inout'), K(149.58, h.clone().add(V3(0.1, 0.05, 1.5)), h, 28, 'flow'), K(155.7, h.clone().add(V3(0.1, 0.05, 1.45)), h, 28, 'hold')]; } },
  ],
  perform(t) { act15(t); STATE.flash = 0.45 * Math.exp(-Math.pow((t - 139.82) / 0.07, 2)) + 0.3 * Math.exp(-Math.pow((t - 141.0) / 0.08, 2)) + 0.25 * Math.exp(-Math.pow((t - 143.6) / 0.07, 2)); STATE.black = ss(149.5, 149.62, t); } });
// tetes air di lensa (hujan di wajah): hanya saat zoom in terakhir
overlay((t) => { if (t < 144.9 || t > 149.58) return; const k = E3(144.9, 146.7, t) * (t > 146.68 ? 1 : 0.5); og.save(); og.globalAlpha = 0.55 * k; for (let i = 0; i < 16; i++) { const u = ((t * (0.18 + 0.05 * (i % 4)) + i * 0.137) % 1), x = W * (0.06 + 0.88 * ((i * 0.6180339) % 1)), y = H * (0.05 + u * 0.95), r = W * (0.012 + 0.012 * ((i * 7) % 3)), gr = og.createRadialGradient(x - r * 0.3, y - r * 0.3, 0, x, y, r * 1.2); gr.addColorStop(0, 'rgba(255,255,255,.7)'); gr.addColorStop(1, 'rgba(180,210,255,.12)');
  og.fillStyle = gr; og.beginPath(); og.ellipse(x, y, r, r * 1.5, 0, 0, 7); og.fill(); og.strokeStyle = 'rgba(200,225,255,.22)'; og.lineWidth = r * 0.5; og.beginPath(); og.moveTo(x, y - r * 1.5); og.lineTo(x, y - r * 7 * u); og.stroke(); } og.restore(); });
// BYUR! di layar hitam (149.58-151.6) + BERSAMBUNG (END, tanpa lapisan hitam tambahan)
END.alpha = 0;
overlay((t) => { if (t < 149.58 || t > 151.9) return; const u = t - 149.58, k = E3(149.58, 149.72, t) * (1 - E3(151.3, 151.9, t)), sc = 1 + 0.55 * Math.exp(-u * 8) * Math.cos(u * 12); og.save(); og.globalAlpha = k; og.translate(W / 2, H * 0.46); og.scale(sc, sc); og.rotate(-0.05); og.font = `700 ${230 * W / 720}px O`; og.textAlign = 'center'; og.textBaseline = 'middle'; og.lineJoin = 'round'; og.lineWidth = 22 * W / 720; og.strokeStyle = '#0a2a6a'; og.strokeText('BYUR!', 0, 0);
  const g = og.createLinearGradient(0, -110, 0, 110); g.addColorStop(0, '#bfe8ff'); g.addColorStop(1, '#2a8ae8'); og.fillStyle = g; og.fillText('BYUR!', 0, 0); og.restore(); });

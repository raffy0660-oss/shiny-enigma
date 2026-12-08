// ================= TK S32 (124.92 - 130.68 s): "Seminggu berlalu" - Satria makin rebahan (kamar berantakan, cahaya hari bergeser), teman capek di teras =================
const SDAY = (t) => E3(124.92, 127.99, t);                       // cahaya hari bergeser pelan di dalam shot (tanpa teks/kalender)
function mingguKamar(t) {
  kamarLight({ lamp: 0.55 - 0.35 * SDAY(t), phone: 0.7, k: 0.5 + 0.2 * SDAY(t), morning: 0.0 }); PH.setCfg({ ...CFG_B, clips: ['kucing', 's1', 'joget', 's2', 'kotak', 's3', 's4', 's5'], swipes: [-5, -3.5, -2.2, -1.0, 0.4, 1.4, 2.4] , t0: 118.65 + 7 - 0.0 + 0 });
  const L = lieSide(sat, t, { knees: 0.25, curl: 0.4 }); lieHold(sat, t, L); sat.setFace({ expr: 'tired', blink: blinkAt(t, 0.3) }); }
function mingguTeras(t) {
  globalThis.POSMAP = () => null; const tir = (k) => ({ ucup: { expr: 'lelah', mouth: undefined }, rey: { mouth: 'frown', brows: 'sad' }, adit: { mouth: 'frown' }, budi: { expr: 'tired' }, mawar: { expr: 'tired' } }[k]);
  for (const k of ['ucup', 'rey', 'adit', 'budi', 'mawar']) { const P = TPOS(k); const sw = 0.09 * Math.sin(t * 3.6 + P.x); standAt(k, V3(P.x + sw, 0, P.z), Math.PI + (-9.2 - P.x) * 0.06, t, { ...tir(k), fixYaw: Math.PI + (-9.2 - P.x) * 0.06, clip: k === 'ucup' ? 'cheer' : k === 'adit' ? 'wave_goodbye_01' : undefined, cw: k === 'ucup' ? 0.55 : k === 'adit' ? 0.5 : 0 }); }
}
scn({ id: 'tk_s08', t0: 124.92, t1: 130.68, indoor: true, lightFn: (t) => (t < 127.99 ? { inSun: 0, inHemi: 0.3, env: 0.3, ex: 0.88, sat: 0.25 } : { ...LT_PAGI }),
  segs: [
    { kind: 'mcu', t0: 124.92, t1: 127.99, dof: 0.003, keys: [K(124.92, KW(0.45, 1.1, -0.9), KW(-1.36, 0.86, -1.5), 36, 'inout'), K(127.99, KW(0.3, 1.1, -0.9), KW(-1.36, 0.86, -1.5), 36, 'inout')] },
    { kind: 'wide', t0: 127.99, t1: 130.68, dof: 0.0025, keys: [K(127.99, V3(-8.9, 1.5, -21.0), V3(-8.9, 0.95, -14.7), 52, 'inout'), K(130.68, V3(-8.9, 1.5, -20.2), V3(-8.9, 0.95, -14.7), 52, 'inout')] },
  ],
  perform(t, c) { if (t < 127.99) mingguKamar(t); else mingguTeras(t) } });

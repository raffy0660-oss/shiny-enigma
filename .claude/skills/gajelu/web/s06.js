// ================= TK S24-S27 (99.63 - 111.54 s): dapur, tutorial mi, MI GOSONG: cahaya api di wajah (PointLight oranye berkedip deterministik) vs ambient dapur dingin. Slot overlay T2 102.86-105.26 =================
// api(t): 0.22 gas biasa -> 1.0 saat gosong (104.94+) -> 1.3 "hampir ikut" (106.2-107.5) -> mereda. Lampu mengikuti posisi api (kompor+panci); lampu pengisi kecil dari samping = rim oranye di pipi/rambut.
const fireK = (t) => 0.22 * E3(102.7, 103.2, t) * (1 - E3(104.7, 105.0, t)) + E3(104.9, 105.6, t) * (1 + 0.3 * pls(106.2, 107.6, t)) * (1 - 0.45 * E3(108.5, 111.5, t));
const KSP = { adit: [-0.25, -0.62, 0.0], sat: [0.95, -0.6, 0.0], rey: [-0.95, 0.5, 1.0], ucup: [1.85, 0.4, -1.1], budi: [1.5, 1.05, -0.5] };      // x, z (lokal dapur), yaw
const kt = (k) => KTW(KSP[k][0], 0, KSP[k][1]);
function dapurFrame(t) {
  const f = fireK(t), burn = E3(104.9, 105.7, t), boil = E3(102.8, 103.6, t);
  kitchenLight(0.3 - 0.2 * E3(104.8, 105.4, t)); fireAt(t, f);
  KOM.setBurn(burn); KOM.setFlame(0.35 + f * 0.8); KOM.setBoil(boil); KOM.setSmoke(burn * (0.55 + 0.45 * E3(105.2, 106.5, t)) * (1 - 0.4 * E3(109, 111.5, t))); KOM.update(t);
  globalThis.POSMAP = (nm) => { const k = { SATRIA: 'sat', UCUP: 'ucup', REYHAN: 'rey', ADIT: 'adit', BUDI: 'budi' }[nm]; return k ? kt(k) : null; };
  const surprised = t > 104.9, spk = (k) => ({ adit: { mouth: surprised ? 'shout' : 'flat', brows: surprised ? 'up' : undefined }, sat: { expr: surprised ? 'shocked' : 'bored' }, rey: { mouth: surprised ? 'shout' : 'smile', brows: surprised ? 'up' : undefined }, ucup: { expr: t > 108.2 ? 'senang' : surprised ? 'shock' : 'normal', mouth: t > 108.2 ? 'smile' : undefined }, budi: { expr: surprised ? 'shocked' : 'neutral' } }[k]);
  const pan = E3(104.95, 105.35, t) * (1 - E3(107.7, 108.6, t)), fp = KOM.group.localToWorld(V3(-0.1, 1.0, 0.0)), PH0 = { adit: 0.0, sat: 1.3, rey: 2.4, ucup: 3.7, budi: 5.1 };
  const names = ['adit', 'sat', 'rey', 'ucup', 'budi'];
  for (const k of names) { const P0 = kt(k), away = P0.clone().sub(fp).setY(0).normalize(), jig = Math.sin(t * 17 + PH0[k]) * 0.012 * pan;
    if (k === 'adit' || k === 'sat') away.z *= 0.1; away.normalize(); const P = P0.clone().addScaledVector(away, (k === 'adit' || k === 'sat' ? 0.3 : 0.28) * pan).add(V3(jig, 0, jig * 0.7));
    if (k === 'budi') P.x -= 0.3 * pan * E3(105.5, 106.2, t) * (1 - E3(106.9, 107.6, t));       // Budi mundur menabrak Reyhan, Reyhan terdorong
    if (k === 'rey') P.x -= 0.08 * pan * E3(105.8, 106.4, t);
    const other = kt(names[(names.indexOf(k) + 1 + (Math.floor(t * 1.7) % 3)) % 5]), mix = 0.5 + 0.5 * Math.sin(t * 3.4 + PH0[k]), tgt = fp.clone().lerp(other.add(V3(0, 0.9, 0)), mix * 0.6);
    standAt(k, P, KSP[k][2] + (PH0[k] > 2 ? 0.15 : -0.15) * pan, t, { ...spk(k), bias: 0.35, fixYaw: KSP[k][2] + 0.1 * pan * Math.sin(t * 2.6 + PH0[k]), clip: pan > 0.02 ? 'frightened' : undefined, cw: 0.85 * pan, look: tgt, lw: 0.9 * pan });
    if (pan > 0.02) { const fl = 0.5 + 0.5 * Math.sin(t * 9 + PH0[k]); handBlend(CK[k], 'R_', wpos(CK[k], 'Head').add(V3(0.0, 0.05 + 0.12 * fl, 0.3)).add(basis(CK[k]).l.multiplyScalar(-0.1)), gw3(pan) * 0.6, { n: V3(0, 1, 0) }); } }
  // tangan di meja saat memasak; Ucup menunjuk asap ("efek spesial") 108-111; Adit menunjuk kompor 100-102
  const gA = pls(100.3, 102.5, t); if (gA > 0.01) { handBlend(adit, 'R_', wpos(adit, 'Head').add(basis(adit).f.multiplyScalar(0.3)).add(V3(0.0, -0.32, 0)), gw3(gA), { n: V3(0, 1, 0) }); setHand(adit, 'R_', 'tunjuk', gA); }
  const gS = pls(102.9, 104.8, t); if (gS > 0.01) { handBlend(sat, 'R_', KOM.group.localToWorld(V3(0.2, 0.86, 0.15)), gw3(gS), { n: V3(0, 1, 0) }); }
  const gU = pls(108.0, 111.2, t); if (gU > 0.01) { handBlend(ucup, 'R_', KOM.group.localToWorld(V3(-0.1, 1.45, 0.0)), gw3(gU), { n: V3(0, 1, 0) }); setHand(ucup, 'R_', 'tunjuk', gU); }
  const gB = pls(105.2, 107.0, t); if (gB > 0.01) { for (const C of [budi]) { handBlend(C, 'L_', wpos(C, 'Head').add(basis(C).f.multiplyScalar(0.42)).add(V3(0.0, 0.05, 0)), gw3(gB) * 0.7, { n: V3(0, 1, 0) }); } }       // reaksi kaget: tangan terangkat
}
globalThis.dapurFrame = dapurFrame;
const KL = { inHemi: 0.26, hemiSky: '#6f84d8', hemiGnd: '#4a4468', inSun: 0.0, env: 0.22, sat: 0.3, ex: 0.86, rim: 0.7, rimCol: '#a9b4ff' };       // ambient dapur dingin kebiruan; api = satu-satunya hangat
scn({ id: 'tk_s06', t0: 99.63, t1: 111.54, indoor: true, light: KL,
  segs: [
    CU(adit, 99.63, 102.76, { hf: 1.15, hf1: 1.05, fov: 40, ang: 0.3, tm: 101, fy: 0.45, dy: 0.0 }),
    { kind: 'wide', t0: 102.76, t1: 103.86, dof: 0.0025, keys: [K(102.76, KTW(0.3, 1.25, 1.08), KTW(0.35, 0.85, -0.25), 74, 'hold'), K(103.86, KTW(0.3, 1.25, 1.08), KTW(0.35, 0.85, -0.25), 74, 'hold')] },
    { kind: 'ins', t0: 103.86, t1: 104.94, dof: 0.003, keys: [K(103.86, KTW(1.0, 1.4, 1.05), KTW(0.25, 0.92, 0.05), 28, 'inout'), K(104.94, KTW(0.92, 1.35, 1.0), KTW(0.25, 0.92, 0.05), 27, 'inout')] },
    { kind: 'ins', t0: 104.94, t1: 106.18, dof: 0.003, keys: [K(104.94, KTW(1.05, 1.18, 0.6), KTW(0.25, 1.0, 0.05), 30, 'hold'), K(106.18, KTW(1.05, 1.18, 0.6), KTW(0.25, 1.0, 0.05), 30, 'hold')] },    // api dari samping: panci + mi gosong + asap
    CU(adit, 106.18, 107.57, { hf: 1.05, hf1: 1.0, fov: 40, ang: 0.35, dy: -0.15, tm: 106.9, fy: 0.45 }),    // wajah panik diterangi api dari bawah-samping
    CU(ucup, 107.57, 111.54, { push: true, hf: 1.15, hf1: 1.05, fov: 40, ang: -0.3, dy: -0.1, tm: 109, fy: 0.45 }),
  ],
  perform(t, c) { dapurFrame(t); } });

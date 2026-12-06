// ================= TK S11-S12 (46.96 - 50.58 s): SEAMLESS ZOOM kamar -> layar laptop -> teras (tanpa fade/cut) + wide teras settle =================
// Layar laptop = RENDER NYATA teras (RT 16:10) dari kamera sambungan; zoom-log kontinu (laptopPortal). Tiga render per frame: layar RT, kamar (composer), teras (composer); campur sempit hanya di sambungan.
const LT_PAGI = fogify({ sun: 1.15, sunCol: '#ffe6c4', sunDir: [-0.85, 0.38, 0.36], hemi: 0.62, hemiSky: '#a8bcf0', hemiGnd: '#c8a47c', rim: 0.9, rimCol: '#a9b4ff', ex: 0.8, fog: '#e6ddd6', fogNear: 34, fogFar: 150, sat: 0.7, knee: 0.84, shA: 0.0, shMulR: 0.93, shMulG: 0.99, shMulB: 1.08, shMulW: 0.4, liftR: 0.004, liftG: 0.006, liftB: 0.016, gainR: 0.98, gainG: 0.96, gainB: 0.93, vig: 0.1 }, { hemiSky: '#c4d2ff', fog: '#e6dede', sat: 0.45 });      // satu matahari = key (bayangan tegas), bounce hangat dari tanah (hemiGnd), rim tipis dingin, bayangan dingin; palet ep1 (tanpa emas, tanpa kabut/ungu)
globalThis.LT_PAGI = LT_PAGI;
const TERAS_CREW = ['sat', 'ucup', 'rey', 'adit', 'budi'];
const YAWF = Math.PI;
globalThis.POSMAP = (nm) => { const k = { SATRIA: 'sat', UCUP: 'ucup', REYHAN: 'rey', ADIT: 'adit', BUDI: 'budi', MAWAR: 'mawar' }[nm]; return k && TSP[k] ? TPOS(k) : null; };
function terasCrew(t, list = TERAS_CREW, o = {}) {
  const exprs = { sat: { expr: 'neutral' }, ucup: { expr: 'senang', mouth: 'smile' }, rey: { mouth: 'smile', brows: 'up' }, adit: { mouth: 'flat' }, budi: { expr: 'smug' }, mawar: { expr: 'happy', mouth: 'smile' } };
  for (const k of list) { const P = TPOS(k); standAt(k, P, YAWF + (-9.2 - P.x) * 0.06, t, { ...exprs[k], ...(o[k] || {}) }); } }
globalThis.terasCrew = terasCrew;
const roomPass = (t) => { kamarLight({ lamp: 1, phone: 0, k: 0.28 }); LAP.setScreen({ mode: 'teras', mix: 1 }); LAP.update(t); satDeskLite(t); };
function satDeskLite(t) { const CHP = KW(1.4, 0.5, -0.62); sitOn(sat, CHP, CHY, t, { k: 1 }); upright(sat); const kb = KW(1.15, 0.8, -1.16); hand(sat, 'L_', kb.clone().add(V3(0.09, 0, 0)), { n: V3(0, 1, 0) }); hand(sat, 'R_', kb.clone().add(V3(-0.09, 0, 0)), { n: V3(0, 1, 0) }); sat.setFace({ expr: 'happy', blink: blinkAt(t, 0.3) }); lookAtPoint(sat, KW(1.18, 1.0, -1.38), 0.7); }
const SMR = { indoor: true, light: { inSun: 0.0, inHemi: 0.65, env: 0.67, sat: 0.22 } }, SMT = { indoor: false, light: { ...LT_PAGI } };
function aimCam(p) { cam.position.copy(p.pos); cam.up.copy(p.up || V3(0, 1, 0)); cam.fov = p.fov; cam.aspect = W / H; cam.lookAt(p.tgt); cam.updateProjectionMatrix(); cam.updateMatrixWorld(true); }
const TKCV = [document.createElement('canvas'), document.createElement('canvas')]; for (const c of TKCV) { c.width = W; c.height = H; }
function renderPass(t, S, p, canvas) { aimCam(p); WORLD.focus(p.tgt.x, p.tgt.z, 9); mood(t, S, { tgt: p.tgt }); const d = cam.position.distanceTo(p.tgt); dof.uniforms.focus.value = d; dof.uniforms.aperture.value = 0.0012; composer.render(); const g = canvas.getContext('2d'); g.clearRect(0, 0, W, H); g.drawImage(renderer.domElement, 0, 0, W, H); }
const PU0 = 46.96, PU1 = 50.2;
function portalFrame(t) {
  const u = cl((t - PU0) / (PU1 - PU0)), st = TKP.laptopPortal(u, PORTAL.cfg); LAP.setScreen({ mode: 'teras', mix: st.screenMix }); LAP.setGlare(st.glare);
  aimCam(st.cam); globalThis.PORTAL_ST = st;
  STATE.full = (og2) => {
    // 1) layar = render nyata teras dari kamera sambungan
    hideAll(); for (const f of RESETS) f(); terasCrew(t); mood(t, SMT, { tgt: V3(...PORTAL.terasCam.tgt) }); RIG.renderScreen(scene, st.screenCam);
    // 2) kamar (komposer penuh) 3) teras nyata
    if (st.showRoom) { hideAll(); for (const f of RESETS) f(); roomPass(t); renderPass(t, SMR, st.roomPose, TKCV[0]); } else TKCV[0].getContext('2d').clearRect(0, 0, W, H);
    if (st.showTeras) { hideAll(); for (const f of RESETS) f(); terasCrew(t); renderPass(t, SMT, st.terasPose, TKCV[1]); } else TKCV[1].getContext('2d').clearRect(0, 0, W, H);
    og2.globalAlpha = 1; og2.drawImage(TKCV[0], 0, 0); og2.globalAlpha = st.alpha; og2.drawImage(TKCV[1], 0, 0); og2.globalAlpha = 1; };
}
scn({ id: 'tk_s03', t0: 46.96, t1: 50.58, indoor: true, light: { inSun: 0, inHemi: 0.65, env: 0.67 },
  segs: [{ kind: 'portal', t0: 46.96, t1: 50.58, keys: [K(46.96, KW(0.62, 1.42, -0.12), KW(1.25, 0.98, -1.4), 46, 'hold'), K(50.58, KW(0.62, 1.42, -0.12), KW(1.25, 0.98, -1.4), 46, 'hold')] }],
  perform(t, c) { roomPass(t); terasCrew(t); portalFrame(t); } });

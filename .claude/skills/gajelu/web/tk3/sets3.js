// ================= EP3: rumah sakit (kamar rawat, lorong, fasad) + dokter/perawat di tabel tokoh =================
Object.assign(CK, { dr, nurse }); Object.assign(IDLEC, { dr: 'standing_relax', nurse: 'idle' }); Object.assign(CNM, { DOKTER: dr, PERAWAT: nurse });
const { buildRumahSakit } = await import('./gjtk_ep3_rs.js'), { buildRSLorong, buildRSFasad } = await import('./gjtk_ep3_rs2.js');
const RSP = V3(700, 0, 0), LOP = V3(800, 0, 0), FAP = V3(900, 0, 0);
const RS = buildRumahSakit({}); RS.group.position.copy(RSP); scene.add(RS.group); RS.setCutaway(true);
const LO = buildRSLorong({}); LO.group.position.copy(LOP); scene.add(LO.group); const FA = buildRSFasad({}); FA.group.position.copy(FAP); scene.add(FA.group);
const RSW = (x = 0, y = 0, z = 0) => V3(700 + x, y, z), LOW = (x = 0, y = 0, z = 0) => V3(800 + x, y, z), FAW = (x = 0, y = 0, z = 0) => V3(900 + x, y, z);
const rsLights = []; for (const g of [RS.group, LO.group, FA.group]) g.traverse((o) => { if (o.isLight) rsLights.push([o, o.intensity, g]); });
const rsActive = { RS: false, LO: false, FA: false }; const rsOn = (k) => { rsActive[k] = true; };
RESETS.push(() => { rsActive.RS = rsActive.LO = rsActive.FA = false; });
const _rsPre = () => { for (const [l, , g] of rsLights) l.visible = (g === RS.group && rsActive.RS) || (g === LO.group && rsActive.LO) || (g === FA.group && rsActive.FA); };
globalThis.rsLightsApply = _rsPre; Object.assign(globalThis, { RS, LO, FA, RSW, LOW, FAW, rsOn });

// =====================================================================================================================
// API aset Ep2 "Satria Pengen Terkenal" (rework). Semua deterministik dari t / parameter.
//   buildHelikopter({scale,doorOpen}) -> { group, update(t), setRotor(rev), setDoor(u), setLights(on), setGrounded(on), anchors }
//   buildWajanRaksasa({gorengan,oilLevel}) -> { group, update(t), setSteam(u), setFire(u), anchors }
//   buildDiamondPlayButton({size}) -> { group, update(t), anchors }
//   buildKoperUang({open}) -> { group, anchors }
//   buildMejaWarung() -> { group, anchors }
//   buildHujan({w,d,h,count}) -> { group, update(t), setIntensity(u) }
// =====================================================================================================================
export { buildHelikopter } from './gjtk_ep2_heli.js';
export { buildWajanRaksasa } from './gjtk_ep2_wajan.js';
export { buildDiamondPlayButton, buildKoperUang, buildMejaWarung, buildHujan } from './gjtk_ep2_misc.js';

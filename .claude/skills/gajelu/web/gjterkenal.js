// =====================================================================================================================
// API terpadu "Kampung GajeLu - Misi Jadi Terkenal" (ep1). Semua deterministik dari t / parameter. Dokumen: docs/TERKENAL_ASET.md
//   buildKamar({night, lampOn, closed, blanket}) -> { group, anchors, props, update(t), setState({lamp,phone,nightLamp,deskLamp,monitor,morning}), setSwitch, setWardrobe, setDoor, setCutaway, counts() }
//   buildLaptop({mode, open, scale})            -> { group, update(t), setScreen({mode:'editor'|'teras'|'off', mix}), setTerasTexture, setLeds, screenWorld() }
//   laptopPortal(u, cfg), makePortalRig(r,{W,H}) -> seamless zoom layar laptop -> teras (gjtk_portal.js)
//   buildPhone({clips, cfg})                    -> { group, update(t), ready(), th(ibu jari), fingerAt(t), feedAt(t) }  layar = urutan gambar frame-akurat + UI TakTok tiruan
//   buildTikTokFeed(t, cfg)                     -> kanvas 540x960 berisi layar feed pada waktu t (tanpa HP 3D)
//   buildEmberKabel / buildKompor / buildBananaTree / buildTheoryBoard / buildKerupuk  (gjtk_props.js)
// =====================================================================================================================
import { drawFeed } from './gjtk_screens.js';
export { buildKamar } from './gjtk_kamar.js';
export { buildLaptop } from './gjtk_laptop.js';
export { laptopPortal, makePortalRig, portalProfile } from './gjtk_portal.js';
export { buildPhone, PHONE } from './gjtk_phone.js';
export { drawFeed, feedState, fingerState, loadClip, setClipSource, clipFrame, clipIndex, clipDuration, CLIP_DEFAULT, FEED_DEFAULT } from './gjtk_screens.js';
export { buildEmberKabel, buildKompor, buildBananaTree, buildTheoryBoard, buildKerupuk } from './gjtk_props.js';
export { drawEditorUI } from './gjtk_screens.js';
let _fc = null;
export function buildTikTokFeed(t, cfg) { if (!_fc) { _fc = document.createElement('canvas'); _fc.width = 540; _fc.height = 960; } drawFeed(_fc.getContext('2d'), 540, 960, t, cfg); return _fc; }

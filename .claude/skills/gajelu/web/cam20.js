// Camera keyframes for "Bang Jagang Bang" 20 s (adegan 1-3). Slow camera (Irav), 3 clean cuts (on speaker changes), no whips.
// Keys: { t, pos, tgt, fov, ease }  ease: flow | inout | hold  (see camtrack.js)
export const END = 20.6;
export const SEGS = [
  { t0: 0, t1: 1.0, name: 'hook: Reyhan shouts', keys: [
    { t: 0.0, pos: [0.05, 1.2, -16.3], tgt: [1.92, 1.15, -14.28], fov: 40, ease: 'inout' },
    { t: 1.0, pos: [0.12, 1.2, -16.2], tgt: [1.92, 1.15, -14.28], fov: 40, ease: 'hold' } ] },
  { t0: 1.0, t1: 2.95, name: 'hook: foot -> HIHUU -> wheelie', keys: [
    { t: 1.0, pos: [1.65, 0.62, -18.7], tgt: [0.98, 0.45, -15.85], fov: 40, ease: 'inout' },
    { t: 1.8, pos: [1.62, 0.64, -18.66], tgt: [0.98, 0.46, -15.85], fov: 40, ease: 'inout' },   // stillness on the foot, HIHUU lands
    { t: 2.95, pos: [1.38, 0.95, -19.2], tgt: [1.15, 0.75, -15.6], fov: 45, ease: 'hold' } ] },  // gentle pull back: crowd + wheelie
  { t0: 2.95, t1: 12.5, name: 'Satria narrates at the pos ronda -> points at the road', keys: [
    { t: 2.95, pos: [0.72, 1.42, -8.45], tgt: [2.95, 1.25, -11.05], fov: 46, ease: 'flow' },
    { t: 6.5, pos: [0.92, 1.39, -8.8], tgt: [2.95, 1.25, -11.1], fov: 43, ease: 'flow' },       // slow push while he talks
    { t: 8.7, pos: [1.2, 1.38, -8.95], tgt: [3.3, 1.22, -11.45], fov: 44, ease: 'inout' },     // small truck right: Budi peeks behind the pos ronda
    { t: 9.75, pos: [1.22, 1.38, -8.97], tgt: [3.3, 1.22, -11.45], fov: 44, ease: 'inout' },    // hold until he points at the road
    { t: 12.5, pos: [0.75, 1.46, -8.4], tgt: [1.9, 1.0, -16.0], fov: 45, ease: 'hold' } ] },    // follow his point: Adit approaching
  { t0: 12.5, t1: END, name: 'replay: Reyhan shouts -> Adit stops -> foot -> HIHUU -> wheelie, all laugh', keys: [
    { t: 12.5, pos: [1.35, 1.4, -19.9], tgt: [1.85, 1.1, -14.4], fov: 44, ease: 'inout' },   // faces of Reyhan + warga, the bike enters past the camera
    { t: 13.8, pos: [1.4, 1.32, -19.55], tgt: [1.5, 0.95, -15.4], fov: 43, ease: 'inout' },
    { t: 16.3, pos: [1.6, 0.7, -18.6], tgt: [1.02, 0.45, -15.95], fov: 41, ease: 'inout' },  // down to the foot as he checks the stand
    { t: 17.0, pos: [1.59, 0.71, -18.62], tgt: [1.02, 0.46, -15.95], fov: 41, ease: 'inout' }, // hold: kick + silent beat + HIHUU lands
    { t: 19.5, pos: [1.05, 1.4, -20.2], tgt: [1.6, 0.95, -15.1], fov: 48, ease: 'inout' },    // pull back: everyone laughing, Adit wheelies away in smoke
    { t: 20.6, pos: [1.03, 1.42, -20.28], tgt: [1.6, 0.95, -15.1], fov: 48, ease: 'hold' } ] },
];
export const segAt = (t) => SEGS.find((s) => t >= s.t0 && t < s.t1) || SEGS[SEGS.length - 1];

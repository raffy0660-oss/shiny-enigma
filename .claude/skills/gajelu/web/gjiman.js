// ================= Film "Tiga Unsur dalam Satu Cahaya": pemeran (5 siswa + Bu Tuha) =================
// Model: web/lo/<nama>.glb (Tripo tanpa rig, ~140 rb segitiga, hasil tools/iman/pipe.mjs), dipasang pada kerangka Satria (donor) sama seperti Budi/Wati.
// loadIman('rafi') -> karakter jrig (C.setFace({expr, open, blink...}), clipPose dengan motions/mawar_motions.glb).
import { loadChar } from './jrig.js';
export const IMAN_DONOR = { donor: 'satria', srcRotY: -Math.PI / 2 };
// tinggi dunia ~ 0.98 x scale (m). Siswa SMA 1,62-1,72 m, Bu Tuha berhijab 1,59 m.
export const IMAN = {
  asadun:   { scale: 1.76, label: 'ASADUN',   role: 'Siswa',    accent: '#7fb8d6', ord: 3 },   // penengah, paling tinggi
  rafi:     { scale: 1.72, label: 'RAFI',     role: 'Siswa',    accent: '#9ccf9a', ord: 4 },
  arip:     { scale: 1.64, label: 'ARIP',     role: 'Siswa',    accent: '#e8b86f', ord: 1 },
  erlangga: { scale: 1.74, label: 'ERLANGGA', role: 'Siswa',    accent: '#d99a8c', ord: 2 },
  aqifu:    { scale: 1.69, label: 'AQIFU',    role: 'Siswa',    accent: '#b9a3d9', ord: 5 },
  butuha:   { scale: 1.62, label: 'BU TUHA',  role: 'Guru PAI', accent: '#e0a56a', ord: 6 },
};
export const IMAN_NAMES = Object.keys(IMAN).sort((a, b) => IMAN[a].ord - IMAN[b].ord);
export async function loadIman(name, opts = {}) { const m = IMAN[name]; const C = await loadChar(name, { ...IMAN_DONOR, scale: m.scale, ...opts }); C.meta = m; return C; }

// Pustaka gerak terpilih (klip motions/mawar_motions.glb, 92 klip; dipilih dari kecepatan sudut p99 terendah + dilihat satu per satu; angka di docs/IMAN_GERAKAN.md)
// Tiap aksi: daftar klip berurutan prioritas. Pakai actAt(C, M, track, t, xf) agar semua perpindahan crossfade 0,4-0,6 s tanpa pop.
export const IMAN_CLIPS = {
  idle:      ['standing_relax', 'idle', 'wait'],        // napas halus, v99 9-10 deg/s, loop mulus (loopErr 0)
  dengar:    ['standing_relax', 'fold_arms', 'look_around'],   // fold_arms = bersedekap (Asadun/Aqifu), look_around = menoleh pelan
  bicara:    ['agree', 'greet_02', 'greet_03'],          // gestur tangan menjelaskan; ganti klip tiap kalimat
  angguk:    ['agree', 'headNod'],                       // headNod = prosedural (gjiman.headNod)
  geleng:    ['headShake'],                              // tidak ada klip geleng yang halus: prosedural (gjiman.headShake)
  tunjuk:    ['greet_02', 'IK pointAt (gjgrip)'],        // sapuan lengan; untuk menunjuk maket pakai pointAt
  jalan:     ['walk'],                                   // siklus 2,33 s; Hip y drift -0,23 m/siklus DIKOREKSI di actAt
  duduk:     ['sit'],                                    // crossfade dari standing_relax 0,8 s
  kerja:     ['play_mobile_game', 'standing_relax'],     // dasar tangan di depan dada, lalu IK tangan ke benda (memotong/merekatkan/menyusun)
  ambil:     ['IK reachPalm + holdProp (gjgrip)'],       // tidak ada klip ambil yang aman: lean badan + tangan IK
  hormat:    ['bow'],                                    // v27
  tepuk:     ['clap'],                                   // v17
  gelisah:   ['scared_02', 'frustrated_01'],             // Arip khawatir (v41 / v28)
  lambai:    ['wave_goodbye_01'],
};
const _qa = new THREE.Quaternion(), _ax = new THREE.Vector3();
export function rotW(bone, axisW, ang) { const pq = bone.parent.getWorldQuaternion(_qa).invert(); _ax.copy(axisW).applyQuaternion(pq).normalize(); bone.quaternion.premultiply(new THREE.Quaternion().setFromAxisAngle(_ax, ang)); }
const beat = (t, t0, dur, hz) => { const u = (t - t0) / dur; return u < 0 || u > 1 ? 0 : Math.sin(u * Math.PI * 2 * hz) * Math.sin(Math.PI * u); };
// angguk / geleng prosedural, ditambahkan SETELAH actAt (aditif, murni fungsi t, 2 getaran per dtk max -> aman dari Nyquist)
export function headNod(C, t, t0, dur = 0.9, amp = 0.2) { const k = beat(t, t0, dur, 2) * amp, left = new THREE.Vector3(1, 0, 0).applyQuaternion(C.root.getWorldQuaternion(new THREE.Quaternion())); if (C.bones.NeckTwist01) rotW(C.bones.NeckTwist01, left, k * 0.4); rotW(C.bones.Head, left, k * 0.6); C.root.updateMatrixWorld(true); }
export function headShake(C, t, t0, dur = 1.1, amp = 0.28) { const k = beat(t, t0, dur, 2.5) * amp, up = new THREE.Vector3(0, 1, 0); if (C.bones.NeckTwist01) rotW(C.bones.NeckTwist01, up, k * 0.4); rotW(C.bones.Head, up, k * 0.6); C.root.updateMatrixWorld(true); }
import * as THREE from 'three';

// ---------------- gerak halus: urutan klip dengan crossfade (murni fungsi t, aman untuk render paralel) ----------------
// track = [{ t: detik mulai, clip: 'standing_relax', speed: 1, off: 0 }, ...] terurut. Klip sebelumnya terus berjalan selama xf detik dan dicampur keluar (slerp bobot smoothstep),
// jadi tidak ada pop pose. Hip y ikut dicampur (inPlace: akar tidak berjalan; gerak tempuh diatur adegan).
import { clipPose, resetPose } from './jrig.js';
const ssx = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
// Beberapa klip Mawar (walk, dll.) tidak periodik di Hip y (walk turun 0,23 m per siklus lalu 'pop' ke atas saat loop). Dihilangkan: drift linear dikurangkan.
const _drift = new Map();
function drift(C, M, name) { if (_drift.has(name)) return _drift.get(name); const cl = M.clips[name]; let dy = 0; if (cl) { const a = clipPose(C, M, name, 0, { loop: false }), b = clipPose(C, M, name, cl.duration - 1e-3, { loop: false }); if (a && b) dy = b.y - a.y; resetPose(C); } if (Math.abs(dy) < 0.02) dy = 0; _drift.set(name, dy); return dy; }
const frac = (M, name, tt) => { const d = M.clips[name].duration; return (((tt % d) + d) % d) / d; };
export function actAt(C, M, track, t, xf = 0.5, opts = {}) {
  let i = 0; for (let k = 0; k < track.length; k++) if (track[k].t <= t) i = k;
  const seg = track[i], lt = (tt, s) => Math.max(0, tt - s.t) * (s.speed || 1) + (s.off || 0);
  resetPose(C);
  const w = i > 0 ? ssx((t - seg.t) / xf) : 1, fix = (s, tt, y) => y - drift(C, M, s.clip) * frac(M, s.clip, tt);
  if (i > 0 && w < 1) { const p = track[i - 1], tp = lt(t, p), ts = lt(t, seg); clipPose(C, M, p.clip, tp, { weight: 1, ...opts }); C.bones.Hip.position.y -= drift(C, M, p.clip) * frac(M, p.clip, tp); const hipP = C.bones.Hip.position.clone();
    const r = clipPose(C, M, seg.clip, ts, { weight: w, ...opts }); const rest = C.restHip || hipP; if (r) { C.bones.Hip.position.copy(hipP); C.bones.Hip.position.y = hipP.y + (rest.y + fix(seg, ts, r.y) - hipP.y) * w; } }
  else { const tt = lt(t, seg); const r = clipPose(C, M, seg.clip, tt, { weight: 1, ...opts }); if (r) C.bones.Hip.position.y = (C.restHip || C.bones.Hip.position).y + fix(seg, tt, r.y); }
  C.root.updateMatrixWorld(true); return seg.clip;
}

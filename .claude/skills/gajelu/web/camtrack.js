// Camera keyframe track for Kampung GajeLu (ideas from HeyGen frost-sequence-camera-orbit track.ts + motion-doctrine + animation-principles).
// A key: { t, pos:[x,y,z], tgt:[x,y,z], fov, roll=0, ease='flow'|'inout'|'hold' }
//   'flow'  : Hermite/Catmull-Rom through the keys -> the camera keeps moving THROUGH the key (no stop), velocity continuous
//   'inout' : smoothstep between this key and the next -> starts and arrives softly (hold -> move -> hold)
//   'hold'  : stays on this key until the next one
// Two keys with the same pos/tgt = a hold. End with a hold so the last frame is stable.
// Irav's rule: SLOW camera. checkSpeed() reports segments faster than the limits (push 8%/s, travel 0.6 m/s, turn 18 deg/s).
import * as THREE from 'three';

const V = (a) => new THREE.Vector3(...a);
const smooth = (x) => x * x * (3 - 2 * x);
const smoother = (x) => x * x * x * (x * (x * 6 - 15) + 10);           // C2 smootherstep: even softer starts/stops

export function cameraAt(keys, t) {
  if (!keys.length) return null;
  t = Math.max(keys[0].t, Math.min(keys[keys.length - 1].t, t));
  let i = 0; while (i < keys.length - 2 && keys[i + 1].t < t) i++;
  const a = keys[i], b = keys[Math.min(i + 1, keys.length - 1)], span = b.t - a.t;
  const raw = span > 0 ? (t - a.t) / span : 0;
  const ease = a.ease || 'flow';
  const u = ease === 'hold' ? 0 : ease === 'inout' ? smoother(raw) : raw;
  const get = (k, f, j) => (Array.isArray(k[f]) ? k[f][j] : k[f] ?? 0);
  const interp = (f, j) => {
    if (!span) return get(a, f, j);
    if (ease !== 'flow') return get(a, f, j) + (get(b, f, j) - get(a, f, j)) * u;
    const p = keys[Math.max(0, i - 1)], n = keys[Math.min(keys.length - 1, i + 2)];
    const m0 = (get(b, f, j) - get(p, f, j)) / Math.max(b.t - p.t, 1e-6), m1 = (get(n, f, j) - get(a, f, j)) / Math.max(n.t - a.t, 1e-6);
    return (2 * u ** 3 - 3 * u * u + 1) * get(a, f, j) + (u ** 3 - 2 * u * u + u) * span * m0 + (-2 * u ** 3 + 3 * u * u) * get(b, f, j) + (u ** 3 - u * u) * span * m1;
  };
  return { pos: new THREE.Vector3(interp('pos', 0), interp('pos', 1), interp('pos', 2)), tgt: new THREE.Vector3(interp('tgt', 0), interp('tgt', 1), interp('tgt', 2)),
    fov: interp('fov', 0), roll: interp('roll', 0) };
}

export function applyCamera(cam, keys, t) {
  const c = cameraAt(keys, t); if (!c) return null;
  cam.position.copy(c.pos); cam.up.set(0, 1, 0); cam.lookAt(c.tgt);
  if (c.roll) cam.rotateZ(THREE.MathUtils.degToRad(c.roll));
  cam.fov = c.fov; cam.updateProjectionMatrix(); return c;
}

// sample the track and list the moments that break the slow-camera rule
export function checkSpeed(keys, { fps = 24, maxTravel = 0.6, maxTurnDeg = 18, maxPushPct = 8 } = {}) {
  const out = []; const t0 = keys[0].t, t1 = keys[keys.length - 1].t; let prev = cameraAt(keys, t0);
  for (let t = t0 + 1 / fps; t <= t1; t += 1 / fps) {
    const c = cameraAt(keys, t), dt = 1 / fps;
    const travel = c.pos.distanceTo(prev.pos) / dt;
    const d0 = prev.tgt.clone().sub(prev.pos).normalize(), d1 = c.tgt.clone().sub(c.pos).normalize();
    const turn = THREE.MathUtils.radToDeg(Math.acos(Math.min(1, d0.dot(d1)))) / dt;
    // push = dolly along the view direction relative to the subject distance + fov zoom (a pan is not a push)
    const fwd = c.pos.clone().sub(prev.pos).dot(d0) / Math.max(0.3, prev.tgt.distanceTo(prev.pos));
    const push = Math.abs(fwd + Math.log(Math.tan(THREE.MathUtils.degToRad(prev.fov / 2)) / Math.tan(THREE.MathUtils.degToRad(c.fov / 2)))) / dt * 100;
    if (travel > maxTravel || turn > maxTurnDeg || push > maxPushPct) out.push({ t: +t.toFixed(2), travel: +travel.toFixed(2), turn: +turn.toFixed(1), push: +push.toFixed(1) });
    prev = c;
  }
  return out;
}

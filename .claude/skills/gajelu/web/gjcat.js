// Cat for Kampung GajeLu ep2 (lo/kucing.glb, Tripo quadruped, 24 bones, faces +z, 0.92 m tall in model units).
// Procedural animation on top of the Tripo skeleton: head yaw / pitch, tail swish, breathing, meow (open-mouth overlay), plus the bundled walk clip.
// Everything is a pure function of the parameters passed to pose() so frames can be rendered in any order.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

export async function loadCat(scale = 0.5) {
  const g = await new GLTFLoader().loadAsync('lo/kucing.glb'), model = g.scene, root = new THREE.Group(); root.name = 'cat'; root.add(model); root.scale.setScalar(scale);
  const bones = {}; let sk = null; model.traverse((o) => { if (o.isBone) bones[o.name] = o; if (o.isSkinnedMesh) sk = o; });
  sk.castShadow = sk.receiveShadow = true; sk.frustumCulled = false; sk.material.roughness = 0.85;
  const rest = {}; for (const [n, b] of Object.entries(bones)) rest[n] = { q: b.quaternion.clone(), p: b.position.clone() };
  const clip = g.animations[0], mixer = new THREE.AnimationMixer(model), act = mixer.clipAction(clip); act.play(); act.paused = true;
  const C = { root, model, bones, rest, sk, clip, mixer, act, scale };
  // ---- mouth overlay (open mouth + tongue), parented to the head base so it follows the head ----
  root.updateMatrixWorld(true);
  const head = bones.tripoHead_1, mouth = new THREE.Group(); mouth.name = 'meowMouth';
  const m1 = new THREE.Mesh(new THREE.CircleGeometry(0.5, 20), new THREE.MeshBasicMaterial({ color: '#3a0d10' })), m2 = new THREE.Mesh(new THREE.CircleGeometry(0.34, 16), new THREE.MeshBasicMaterial({ color: '#e0707a' }));
  m1.scale.set(0.05, 0.05, 1); m2.scale.set(0.04, 0.03, 1); m2.position.set(0, -0.16, 0.0006); mouth.add(m1, m2); mouth.userData = { m1, m2 }; mouth.visible = false;
  // face direction from the skeleton (the Tripo body is posed ~35 deg off +z), front-most head vertex = muzzle
  const bp = (n) => bones[n].getWorldPosition(new THREE.Vector3()), f = bp('tripoHead_2').sub(bp('tripoSpine_0')).setY(0).normalize();
  const pos = sk.geometry.attributes.position, v = new THREE.Vector3(); let best = -1e9, bi = -1;
  for (let i = 0; i < pos.count; i++) { v.fromBufferAttribute(pos, i); if (v.y < 0.38 || v.y > 0.55) continue; const d = v.dot(f) - 0.4 * Math.abs(v.x * f.z - v.z * f.x); if (d > best) { best = d; bi = i; } }
  let nose = new THREE.Vector3().fromBufferAttribute(pos, bi);
  { // nose = the saturated-orange texels on the face (y 0.4-0.58): average of those vertices
    const map = sk.material.map, uv = sk.geometry.attributes.uv; if (map && map.image) { const cv = document.createElement('canvas'); cv.width = map.image.width; cv.height = map.image.height; const cx = cv.getContext('2d'); cx.drawImage(map.image, 0, 0); const px = cx.getImageData(0, 0, cv.width, cv.height).data;
      const acc = new THREE.Vector3(); let n = 0, col = new THREE.Color(), hsl = {};
      for (let i = 0; i < pos.count; i++) { v.fromBufferAttribute(pos, i); if (v.y < 0.38 || v.y > 0.58 || v.dot(f) < 0.12) continue; const x = Math.min(cv.width - 1, Math.floor(uv.getX(i) * cv.width)), y = Math.min(cv.height - 1, Math.floor(uv.getY(i) * cv.height)), k = (y * cv.width + x) * 4;
        col.setRGB(px[k] / 255, px[k + 1] / 255, px[k + 2] / 255); col.getHSL(hsl); if (hsl.h > 0.02 && hsl.h < 0.1 && hsl.s > 0.6 && hsl.l > 0.4 && hsl.l < 0.7) { acc.add(v); n++; (C.noseIdx = C.noseIdx || []).push(i); } }
      if (n > 8) nose = acc.multiplyScalar(1 / n); C.noseVerts = n; } }
  C.faceDir = f.clone(); C.mouthPos = nose.clone().add(new THREE.Vector3(0, -0.03, 0)); C.mouthPos.addScaledVector(f, 0.004);
  root.add(mouth); C.headBindQ = head.getWorldQuaternion(new THREE.Quaternion()).clone(); C.headRef = head;
  C.mouth = mouth; C.mouthBaseScale = 1;
  return C;
}

const _q = new THREE.Quaternion(), _e = new THREE.Euler();
function rotWorld(b, axis, ang) { if (Math.abs(ang) < 1e-6) return; b.updateWorldMatrix(true, false); const qb = b.getWorldQuaternion(new THREE.Quaternion()), qp = b.parent.getWorldQuaternion(new THREE.Quaternion()); b.quaternion.copy(qp.invert().multiply(new THREE.Quaternion().setFromAxisAngle(axis, ang).multiply(qb))); b.updateWorldMatrix(false, true); }

// state: { t, walk:0..1 (bundled walk clip weight, phase `ph`), headYaw (rad, + = toward the cat's left in world +y rotation), headPitch (+ = look up), headRoll,
//          tail: swish amount, breath: 0..1, meow: 0..1 mouth open, ears: twitch 0..1, crouch: 0..1 (sit-ish lowering), blink }
export function poseCat(C, s) {
  const { bones, rest } = C; for (const [n, b] of Object.entries(bones)) { b.quaternion.copy(rest[n].q); b.position.copy(rest[n].p); }
  C.root.updateMatrixWorld(true);
  if (s.walk > 0.001 && s.useClip) { C.act.time = ((s.ph || 0) % C.clip.duration + C.clip.duration) % C.clip.duration; C.mixer.update(0); if (s.walk < 1) { for (const [n, b] of Object.entries(bones)) { b.quaternion.slerp(rest[n].q, 1 - s.walk); b.position.lerp(rest[n].p, 1 - s.walk); } } C.root.updateMatrixWorld(true); }
  const UP = new THREE.Vector3(0, 1, 0), RIGHT = new THREE.Vector3(1, 0, 0).applyQuaternion(C.root.getWorldQuaternion(_q)), FWD = new THREE.Vector3(0, 0, 1).applyQuaternion(C.root.getWorldQuaternion(_q));
  const t = s.t || 0;
  // breathing: root scale pulse (belly) + tiny head bob
  const br = (s.breath ?? 1) * 0.012 * Math.sin(t * 2.6); C.model.scale.set(1 + br * 0.5, 1 + br, 1 + br * 0.5);
  // tail: three joints, travelling wave
  const tw = (s.tail ?? 0.5), tailBones = [bones.bone_15, bones.bone_16, bones.bone_17];
  tailBones.forEach((b, i) => rotWorld(b, FWD, tw * 0.28 * Math.sin(t * 3.1 - i * 0.9) * (1 + i * 0.3)));
  tailBones.forEach((b, i) => rotWorld(b, RIGHT, tw * 0.06 * Math.sin(t * 2.3 - i)));
  // head: yaw around world up at the neck base, pitch around the cat's right axis, a little follow-through on the second head bone
  const yaw = s.headYaw || 0, pitch = s.headPitch || 0, roll = s.headRoll || 0;
  rotWorld(bones.tripoHead_0, UP, yaw * 0.6); rotWorld(bones.tripoHead_1, UP, yaw * 0.4);
  rotWorld(bones.tripoHead_0, RIGHT, -pitch * 0.55); rotWorld(bones.tripoHead_1, RIGHT, -pitch * 0.45); rotWorld(bones.tripoHead_1, FWD, roll);
  // ears twitch (Head_2 / Head_3 sit on the ears): flick around the forward axis
  const ew = s.ears || 0; if (ew > 0) { rotWorld(bones.tripoHead_2, FWD, ew * 0.35 * Math.sin(t * 38)); rotWorld(bones.tripoHead_3, FWD, -ew * 0.35 * Math.sin(t * 38 + 1)); }
  // hop: squash & stretch + vertical arc (hop = 0..1 within one hop); the whole cat moves, legs stay stiff like a voxel toy
  if (s.hop !== undefined) { const h = s.hop, arc = Math.sin(Math.PI * h), sq = h < 0.15 ? 1 - h / 0.15 : (h > 0.85 ? (h - 0.85) / 0.15 : 0); bones.tripoRoot.position.y += arc * 0.35 - sq * 0.07; C.model.scale.y *= 1 + 0.16 * arc - 0.14 * sq; C.model.scale.x *= 1 - 0.08 * arc + 0.06 * sq; C.model.scale.z *= 1 - 0.08 * arc + 0.06 * sq; }
  // crouch: lower the whole body, bend the legs a little (spine root down)
  if (s.crouch) { bones.tripoRoot.position.y -= s.crouch * 0.08; }
  C.root.updateMatrixWorld(true);
  // meow: open mouth overlay + jaw-drop look: head pitches up already (caller), mouth grows
  const mw = s.meow || 0; C.mouth.visible = false;   // overlay disabled (CPU/GPU skin mismatch): meow = head pitch + stretch + comic marks (see gjfx)
  if (mw > 0) { C.model.scale.y *= 1 + 0.05 * mw; C.model.scale.z *= 1 + 0.06 * mw; }
  if (C.mouth.visible && C.noseIdx && C.noseIdx.length) {                          // nose centre from the SKINNED vertices of this frame
    const v = new THREE.Vector3(), acc = new THREE.Vector3(), step = Math.max(1, Math.floor(C.noseIdx.length / 24)); let n = 0;
    for (let k = 0; k < C.noseIdx.length; k += step) { C.sk.getVertexPosition(C.noseIdx[k], v); C.sk.applyBoneTransform(C.noseIdx[k], v); v.applyMatrix4(C.sk.matrixWorld); acc.add(v); n++; }
    const nose = acc.multiplyScalar(1 / n), qH = C.headRef.getWorldQuaternion(new THREE.Quaternion()).multiply(C.headBindQ.clone().invert()), fW = C.faceDir.clone().applyQuaternion(C.model.getWorldQuaternion(new THREE.Quaternion())).applyQuaternion(qH).normalize(), dW = new THREE.Vector3(0, -1, 0).applyQuaternion(qH);
    const sc = C.root.scale.x, pos = nose.add(dW.multiplyScalar(0.028 * sc)).add(fW.clone().multiplyScalar(0.012 * sc));
    C.mouth.position.copy(C.root.worldToLocal(pos)); C.mouth.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), C.root.worldToLocal(pos.clone().add(fW)).sub(C.root.worldToLocal(pos.clone())).normalize()); }
  if (C.mouth.visible) { const { m1, m2 } = C.mouth.userData, k = C.mouthBaseScale; const w = 0.075 * (0.8 + 0.4 * mw), h = 0.012 + 0.11 * mw; m1.scale.set(w * k, h * k, 1); m2.scale.set(w * 0.62 * k, h * 0.5 * k, 1); m2.position.set(0, -h * k * 0.18, 0.0006 * k); m1.position.set(0, -h * k * 0.5, 0); }
  C.root.updateMatrixWorld(true);
}

/* bukti konsep: plate Cycles + Rafi + spotlight fokus + bayangan jatuh ke plate */
const R = makeChibi({ THREE, RoundedBoxGeometry, mergeVertices }); scene.add(R.group);
R.group.traverse(o => { if (o.isMesh) o.castShadow = !(o.material && o.material.isShaderMaterial); });
const hemi = new THREE.HemisphereLight(0x9fb8c8, 0x4a3a22, .28); scene.add(hemi);
const key = new THREE.SpotLight(0xffe2b8, 160, 30, 22 * Math.PI / 180, .6, 1.6); key.position.set(-2.5, 7, 4); key.target.position.set(0, .9, 0); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -.0004; key.shadow.radius = 5; scene.add(key, key.target);
const catcher = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.ShadowMaterial({ opacity: .6, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })); catcher.rotation.x = -Math.PI / 2; catcher.position.y = .02; catcher.receiveShadow = true; scene.add(catcher);
bloom.strength = .12; bloom.threshold = 1.2; bloom.radius = .5; renderer.toneMappingExposure = 1.0; FX.uVig.value = .35; FX.uAper.value = 0;
const plate = await loadPlate('proof'); usePlate(plate, 1);
async function renderAt(t) {
  camera.position.set(0, 1.3, 5.2); camera.lookAt(0, 1.05, 0); camera.fov = 30; camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  R.setPose({ nod: 3, tilt: -3 }); R.group.position.set(0, 0, 0); R.paintFace({ lid: .3, gy: .1 });
  const vp = new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse); FX.uInvVP.value.copy(vp).invert(); FX.uPrevVP.value.copy(vp); FX.uMB.value = 0; FX.uFocus.value = 5.2;
  composer.render(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(glCanvas, 0, 0, W, H); return t;
}
window.renderAt = renderAt; window.__ready = true;

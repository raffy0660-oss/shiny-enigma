// ================= POST: bloom + whip blur + grade/vignette/grain =================
const composer = new EffectComposer(renderer);
composer.setSize(W, H);
composer.addPass(new RenderPass(scene, cam));
const ao = new GTAOPass(scene, cam, W, H); ao.blendIntensity = 0.9; ao.updateGtaoMaterial({ radius: 0.3, distanceExponent: 1.5, thickness: 1.0, scale: 1.0, samples: 16 }); ao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 8, rings: 2, samples: 16 }); if (Q.get('ao') !== '0') composer.addPass(ao);
composer.addPass(new UnrealBloomPass(new THREE.Vector2(W, H), 0.36, 0.6, 0.78));
const whip = new ShaderPass({
  uniforms: { tDiffuse: { value: null }, amt: { value: 0 }, dir: { value: new THREE.Vector2(1, 0) } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float amt; uniform vec2 dir; varying vec2 vUv;
    void main(){ if (amt < 0.001) { gl_FragColor = texture2D(tDiffuse, vUv); return; }
      vec4 c = vec4(0.); for (int i = 0; i < 16; i++) { float f = float(i) / 15. - .5; c += texture2D(tDiffuse, vUv + dir * f * amt); } gl_FragColor = c / 16.; }`,
});
const dof = new BokehPass(scene, cam, { focus: 3.0, aperture: 0.0, maxblur: 0.008 }); composer.addPass(dof);
composer.addPass(whip);
const grade = new ShaderPass({
  uniforms: { tDiffuse: { value: null }, time: { value: 0 }, flash: { value: 0 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float time, flash; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233))) * 43758.5453); }
    void main(){ vec3 c = texture2D(tDiffuse, vUv).rgb;
      float l = dot(c, vec3(.299,.587,.114));
      c = mix(c, c * vec3(.9,.9,1.12), smoothstep(.5, 0., l) * .5);        // lavender shadows
      c = mix(c, c * vec3(1.05,1.0,.92), smoothstep(.35, 1., l) * .4);     // creamy highlights
      c *= vec3(1.075, 1.0, .87);                                            // warm golden-hour overall
      c = mix(vec3(l), c, 1.22);                                           // livelier colour (reference saturation)
      c = vec3(.065, .055, .07) + c * (vec3(.95) - vec3(.065, .055, .07));  // lifted blacks, soft whites (still matte, a bit more punch)
      vec2 q = vUv - .5; q.x *= .75; c *= 1. - smoothstep(.38, .85, length(q)) * .42;   // vignette
      c += flash;
      gl_FragColor = vec4(c, 1.); }`,
});
composer.addPass(grade);
composer.addPass(new OutputPass());


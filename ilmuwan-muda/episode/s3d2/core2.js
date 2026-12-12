/* ================= CORE: renderer + pipeline (HDR, depth, motion blur, DOF, iris, bloom, tone-map) ================= */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const Q = new URLSearchParams(location.search);
let W = +(Q.get('r') || 720), H = Math.round(W * 16 / 9);
const glCanvas = document.getElementById('gl'); glCanvas.width = W; glCanvas.height = H;
const renderer = new THREE.WebGLRenderer({ canvas: glCanvas, antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.VSMShadowMap; renderer.outputColorSpace = THREE.SRGBColorSpace;
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x000000);
const camera = new THREE.PerspectiveCamera(30, 9 / 16, 0.05, 400);
const rnd0 = Math.random;
{ let t = 1234567; Math.random = () => { t += 0x6D2B79F5; let r = Math.imul(t ^ t >>> 15, 1 | t); r ^= r + Math.imul(r ^ r >>> 7, 61 | r); return ((r ^ r >>> 14) >>> 0) / 4294967296; }; }
const D = Math.PI / 180;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sstep = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const lerp = (a, b, k) => a + (b - a) * k;
const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const noise1 = (x) => { const i = Math.floor(x), f = x - i; return lerp(hash(i), hash(i + 1), f * f * (3 - 2 * f)) * 2 - 1; };
/* ---------- post: FX (motion blur dari gerak kamera + DOF + iris + vinyet + grain + aberasi) ---------- */
const FXS = {
  uniforms: { tDiffuse: { value: null }, tDepth: { value: null }, uInvVP: { value: new THREE.Matrix4() }, uPrevVP: { value: new THREE.Matrix4() },
    uNear: { value: .05 }, uFar: { value: 400 }, uMB: { value: 1 }, uFocus: { value: 3 }, uAper: { value: 0 }, uFlash: { value: 0 }, uVig: { value: .5 }, uGrain: { value: 0 },
    uAber: { value: 0 }, uOL: { value: 0 }, uOLpx: { value: 2.4 }, uRes: { value: new THREE.Vector2(W, H) }, uIris: { value: new THREE.Vector4(2, .5, .5, 9 / 16) }, uTone: { value: new THREE.Vector3(1, 1, 1) }, uFade: { value: 0 }, uCam: { value: new THREE.Vector4(1, 0, 0, 0) }, uTint: { value: new THREE.Vector3(1, 1, 1) } },
  vertexShader: 'varying vec2 vUv0; void main(){ vUv0 = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: `
  varying vec2 vUv0; uniform vec4 uCam; uniform vec3 uTint; uniform sampler2D tDiffuse, tDepth; uniform mat4 uInvVP, uPrevVP; uniform float uOL, uOLpx; uniform vec2 uRes; uniform float uNear, uFar, uMB, uFocus, uAper, uFlash, uVig, uGrain, uAber, uFade; uniform vec4 uIris; uniform vec3 uTone;
  float lin(float d){ float z = d*2.-1.; return 2.*uNear*uFar/(uFar+uNear - z*(uFar-uNear)); }
  float h21(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)))*43758.5453); }
  void main(){
    vec2 vUv; { vec2 q = vUv0-.5; q.x *= .5625; float cr = cos(uCam.w), sr = sin(uCam.w); q = vec2(cr*q.x - sr*q.y, sr*q.x + cr*q.y); q /= uCam.x; q += uCam.yz; q.x /= .5625; vUv = q+.5; }
    float d = min(texture2D(tDepth, vUv).x, .99995);
    vec4 wp = uInvVP * vec4(vUv*2.-1., d*2.-1., 1.); wp /= wp.w;
    vec4 pp = uPrevVP * wp; vec2 uvPrev = pp.xy/pp.w*.5+.5;
    vec2 vel = (vUv - uvPrev) * uMB; float vl = length(vel); if (vl > .07) vel *= .07/vl;
    float z = lin(d); float coc = clamp(abs(1./z - 1./uFocus)*uAper, 0., .03);
    vec3 acc = vec3(0.); float jit = h21(vUv*vec2(913.,517.)+uGrain);
    const int N = 14;
    for (int i=0;i<N;i++){
      float t = (float(i)+jit)/float(N); float a = float(i)*2.39996;
      vec2 o = vel*(t-.5) + vec2(cos(a)*.5625, sin(a))*sqrt(t)*coc;
      acc += texture2D(tDiffuse, vUv+o).rgb;
    }
    vec3 c = acc/float(N);
    if (uOL > 0.){ vec2 px = vec2(uOLpx)/uRes; float zc = lin(texture2D(tDepth, vUv).x);
      float zl = lin(texture2D(tDepth, vUv-vec2(px.x,0.)).x), zr = lin(texture2D(tDepth, vUv+vec2(px.x,0.)).x), zu = lin(texture2D(tDepth, vUv+vec2(0.,px.y)).x), zd = lin(texture2D(tDepth, vUv-vec2(0.,px.y)).x);
      float lap = max((zl+zr+zu+zd-4.*zc)/zc, 0.); float e = smoothstep(.03, .09, lap) * uOL * (1.-smoothstep(.004,.014,coc)) * (1.-smoothstep(.012,.045,vl)) * (1.-clamp(uFlash*2.,0.,1.));
      c = mix(c, vec3(.012,.008,.012), e); }
    if (uAber > 0.){ vec2 r = (vUv-.5)*uAber; c.r = texture2D(tDiffuse, vUv + r).r*.5 + c.r*.5; c.b = texture2D(tDiffuse, vUv - r).b*.5 + c.b*.5; }
    c *= uTone * uTint;
    c += uFlash;
    vec2 q = vUv0-.5; c *= 1. - uVig*smoothstep(.25,.95,length(q*vec2(1.,.8)))*1.15;
    c += (h21(vUv0*vec2(731.,373.)+uGrain*3.)-.5)*.012;
    vec2 ip = (vUv0 - uIris.yz)*vec2(1./uIris.w, 1.); float ir = length(ip);
    if (uIris.x < 1.9){ float e = smoothstep(uIris.x+.004, uIris.x-.004, ir); float ring = smoothstep(uIris.x+.02, uIris.x, ir)*smoothstep(uIris.x-.03, uIris.x, ir); c = mix(vec3(0.), c, e) + ring*vec3(.9,.7,.4)*.25; }
    c *= 1.-uFade;
    gl_FragColor = vec4(c, 1.);
  }` };
const rtSamples = +(Q.get('aa') ?? 4);
const rtMain = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: rtSamples, depthTexture: new THREE.DepthTexture(W, H, THREE.UnsignedIntType) });
const composer = new EffectComposer(renderer, rtMain);
composer.setPixelRatio(1); composer.setSize(W, H);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(W, H), 0.3, 0.7, 0.9); composer.addPass(bloom);
const fxPass = new ShaderPass(new THREE.ShaderMaterial({ uniforms: FXS.uniforms, vertexShader: FXS.vertexShader, fragmentShader: FXS.fragmentShader }), 'tDiffuse');
{ const r = fxPass.render.bind(fxPass); fxPass.render = (rend, wb, rb, dt, mk) => { FXS.uniforms.tDepth.value = rb.depthTexture; r(rend, wb, rb, dt, mk); }; }
composer.addPass(fxPass); composer.addPass(new OutputPass());
const FX = FXS.uniforms;
const vpNow = new THREE.Matrix4(), vpPrev = new THREE.Matrix4();
function setPrevVP(m) { FX.uPrevVP.value.copy(m); }
function curVP() { return new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse); }
const out = document.getElementById('out'), ctx = out.getContext('2d', { alpha: true }); out.width = W; out.height = H;

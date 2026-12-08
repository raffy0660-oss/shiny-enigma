<!doctype html>
<html><head><meta charset="utf-8">
<style>@font-face{font-family:M;src:url(Montserrat-900.ttf)}@font-face{font-family:O;src:url(Oswald.ttf)}html,body{margin:0;background:#000}canvas{display:block}</style>
<script type="importmap">{"imports":{"three":"./node_modules/three/build/three.module.js","three/addons/":"./node_modules/three/examples/jsm/"}}</script>
</head><body>
<script type="module">
import * as THREE from 'three';
import { loadChar, loadMotor, resetPose, aim, ik, wpos, makeSource, clipPose } from './jrig.js';
import { buildKampung } from './kampung.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';

const Q = new URLSearchParams(location.search);
const W = +(Q.get('w') || 720), H = +(Q.get('h') || 1280);
await document.fonts.load('900 40px M').catch(() => {}); await document.fonts.load('700 40px O').catch(() => {});
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H); renderer.setPixelRatio(1);
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene();
scene.fog = new THREE.Fog(new THREE.Color('#f0bf92'), 13, 55);       // warm afternoon haze
const cam = new THREE.PerspectiveCamera(40, W / H, 0.03, 150);
const WORLD = buildKampung(scene, renderer); window.WORLD = WORLD; window.R3 = renderer; window.SC = scene;

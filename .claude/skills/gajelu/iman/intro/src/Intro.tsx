import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig, Easing} from 'remotion';
import {Logo} from './Logo';
import {ensureFonts} from './fonts';
import {ExplosionLayer} from './ExplosionLayer';
import {ParticlesLayer} from './ParticlesLayer';
import {WispLayer} from './WispLayer';
import {Grain} from './Grain';
import {Title} from './Title';
import {T, ss, camera, easeOut, easeInOut, clamp} from './timeline';

const LOGO_H = 560; // tinggi logo pada skala 1 (px)

const kf = (t: number, pts: [number, number][], ease = easeInOut) => {
  if (t <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) {
    if (t <= pts[i][0]) {
      const [t0, v0] = pts[i - 1];
      const [t1, v1] = pts[i];
      return v0 + (v1 - v0) * ease((t - t0) / (t1 - t0));
    }
  }
  return pts[pts.length - 1][1];
};

const LogoLayer: React.FC<{t: number}> = ({t}) => {
  const cam = camera(t);
  const scale = kf(t, [
    [T.logoIn, 0.52],
    [5.5, 0.84],
    [7.2, 0.9],
    [8.6, 1.0],
    [9.9, 1.34],
    [11.5, 0.97],
    [13.2, 0.9],
  ], (x) => x);
  // easing per segmen agar tetap halus
  const sc = kf(t, [
    [T.logoIn, 0.52],
    [5.6, 0.86],
    [7.4, 0.9],
    [8.9, 1.0],
    [10.1, 1.32],
    [11.7, 0.97],
    [13.2, 0.9],
  ]);
  void scale;
  const appear = easeOut(clamp((t - T.logoIn) / 0.7), 2.0);
  const out = 1 - ss(T.logoOut, T.logoOut + 0.75, t);
  const opacity = appear * out;
  if (opacity <= 0.002) return null;
  const blur = (1 - easeOut(clamp((t - T.logoIn) / 1.1), 2)) * 14 + ss(T.logoOut, T.logoOut + 0.75, t) * 7;
  const w = (LOGO_H * 1230) / 1260;
  const rotY = Math.sin(t * 0.55) * 3.4 + (t - 8) * 0.25;
  const rotX = Math.cos(t * 0.43) * 1.6;
  const sweepA = clamp((t - T.sweepSpec) / 1.25);
  const sweepB = clamp((t - 10.95) / 0.9);
  const sweep = t < 10 ? (sweepA > 0 && sweepA < 1 ? easeInOut(sweepA) : null) : sweepB > 0 && sweepB < 1 ? easeInOut(sweepB) : null;
  const sweepStrength = t < 10 ? 0.85 : 0.55;
  // pendaratan: sedikit overshoot
  const settle = 1 + 0.025 * Math.exp(-Math.max(0, t - 5.5) * 2.2) * Math.cos(Math.max(0, t - 5.5) * 7);
  // cahaya hangat di belakang logo
  const back = ss(T.logoIn + 0.3, 5.8, t) * (1 - ss(6.2, 7.5, t)) * 0.55 + 0.1 * ss(7, 8.5, t) * out;
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', perspective: 1800, opacity}}>
      <div
        style={{
          position: 'absolute',
          width: 900,
          height: 900,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(255,170,80,0.55) 0%, rgba(255,140,60,0.16) 38%, rgba(255,120,40,0) 68%)',
          opacity: back,
          translate: `${-cam.x * 1.0}px ${-cam.y * 1.0}px`,
          scale: sc * 1.1,
        }}
      />
      <div
        style={{
          width: w,
          height: LOGO_H,
          translate: `${-cam.x * 1.0}px ${-cam.y * 1.0 + 4}px`,
          scale: String(sc * settle * (1 + (cam.zoom - 1) * 0.6)),
          rotate: `${Math.sin(t * 0.31) * 0.4}deg`,
          transform: `rotateY(${rotY}deg) rotateX(${rotX}deg)`,
          filter: `blur(${blur}px) drop-shadow(0 18px 38px rgba(0,0,0,0.55))`,
          transformStyle: 'preserve-3d',
        }}
      >
        <Logo id="lg" sweep={sweep} sweepStrength={sweepStrength} style={{width: w, height: LOGO_H}} />
      </div>
    </AbsoluteFill>
  );
};

export const Intro: React.FC = () => {
  ensureFonts();
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;

  // kilatan hangat 5.0 - 6.7
  const wash = ss(4.95, 5.55, t) * (1 - ss(5.85, 6.8, t));
  const bangFlash = Math.exp(-(t - T.bang) * 9) * (t >= T.bang ? 1 : 0);
  const fade = ss(T.fadeOut, T.end - 0.1, t);
  const vign = 0.82;

  return (
    <AbsoluteFill style={{background: '#040406'}}>
      {/* latar: gradasi dalam */}
      <AbsoluteFill
        style={{
          background: 'radial-gradient(ellipse 75% 70% at 50% 48%, #12151c 0%, #0a0c11 45%, #040406 100%)',
        }}
      />
      <AbsoluteFill style={{opacity: ss(0, 1.5, t) * (1 - ss(3, 4.5, t)), background: 'radial-gradient(ellipse 50% 45% at 30% 62%, rgba(46,78,120,0.16) 0%, rgba(46,78,120,0) 70%), radial-gradient(ellipse 40% 40% at 72% 30%, rgba(90,70,60,0.10) 0%, rgba(90,70,60,0) 70%)'}} />
      <ParticlesLayer layer="back" />
      <ExplosionLayer />
      {/* cuci cahaya hangat */}
      <AbsoluteFill
        style={{
          opacity: wash * 0.55,
          mixBlendMode: 'screen',
          background:
            'radial-gradient(ellipse 80% 90% at 28% 12%, rgba(255,236,205,1) 0%, rgba(255,205,150,0.85) 38%, rgba(255,170,100,0.35) 75%, rgba(255,150,80,0.1) 100%)',
        }}
      />
      <LogoLayer t={t} />
      <ExplosionLayer front />
      <WispLayer />
      <ParticlesLayer layer="front" />
      <AbsoluteFill style={{opacity: bangFlash * 0.18, background: 'rgb(255,200,150)', mixBlendMode: 'screen'}} />
      <Title />
      {/* vignette */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse 72% 72% at 50% 50%, rgba(0,0,0,0) 40%, rgba(0,0,0,${vign}) 100%)`,
        }}
      />
      <Grain strength={1 - fade} />
      <AbsoluteFill style={{background: '#000', opacity: fade}} />
    </AbsoluteFill>
  );
};
void interpolate;
void Easing;

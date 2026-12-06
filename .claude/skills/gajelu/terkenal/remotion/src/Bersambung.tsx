import React from 'react';
import {AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {ensureFonts} from './fonts';
import {GREEN} from './Title';

const INK = '#14213D';
const ORANGE = '#FF8A1F';
const YELLOW = '#FFD23F';

// Ending 5 detik: teks muncul di ~2.2 s, tertahan sampai akhir (tidak keluar, video berhenti di sini).
export const Bersambung: React.FC = () => {
  ensureFonts();
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t0 = Math.round(2.2 * fps);
  const p = spring({frame: frame - t0, fps, config: {damping: 13, stiffness: 150, mass: 0.8}});
  const letters = 'BERSAMBUNG'.split('');
  const barP = interpolate(frame, [t0 + 6, t0 + 22], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.16, 1, 0.3, 1)});
  const dotsN = Math.min(3, Math.max(0, Math.floor((frame - (t0 + 22)) / 8) + 1));
  const idle = interpolate(frame, [t0 + 20, 119], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{background: GREEN}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 380, display: 'flex', flexDirection: 'column', alignItems: 'center', transform: `scale(${1 + idle * 0.03})`}}>
        <div style={{display: 'flex'}}>
          {letters.map((c, i) => {
            const lp = spring({frame: frame - t0 - i * 2, fps, config: {damping: 11, stiffness: 190, mass: 0.6}});
            return (
              <div key={i} style={{overflow: 'hidden', height: 170, display: 'flex', alignItems: 'flex-end'}}>
                <div style={{transform: `translateY(${(1 - lp) * 170}px)`, fontFamily: 'Oswald', fontWeight: 700, fontSize: 138, letterSpacing: 4, color: '#fff', WebkitTextStroke: '20px ' + INK, paintOrder: 'stroke fill', lineHeight: 1.2}}>{c}</div>
              </div>
            );
          })}
        </div>
        <div style={{marginTop: 6, height: 18, width: 760 * barP, background: ORANGE, border: `6px solid ${INK}`, borderRadius: 14, boxSizing: 'content-box', opacity: p}} />
        <div style={{marginTop: 18, display: 'flex', gap: 22, height: 40, opacity: p}}>
          {[0, 1, 2].map((i) => (
            <div key={i} style={{width: 26, height: 26, borderRadius: 13, background: YELLOW, border: `5px solid ${INK}`, transform: `scale(${i < dotsN ? 1 : 0})`}} />
          ))}
        </div>
      </div>
    </AbsoluteFill>
  );
};

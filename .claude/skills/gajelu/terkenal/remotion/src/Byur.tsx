import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {ensureFonts} from './fonts';
import {GREEN} from './Title';

export const Byur: React.FC = () => {
  ensureFonts();
  const frame = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const pop = spring({frame, fps, config: {damping: 9, stiffness: 260, mass: 0.6}});
  const fade = interpolate(frame, [durationInFrames - 4, durationInFrames - 1], [1, 0], {extrapolateLeft: 'clamp'});
  const rot = -7 + interpolate(frame, [0, durationInFrames], [0, 3]);
  return (
    <AbsoluteFill style={{background: GREEN, alignItems: 'center', justifyContent: 'flex-start'}}>
      <div style={{marginTop: 330, transform: `scale(${0.4 + 0.6 * pop}) rotate(${rot}deg)`, opacity: fade, fontFamily: 'Oswald', fontWeight: 700, fontSize: 170, letterSpacing: 4, color: '#fff', WebkitTextStroke: '22px #14213D', paintOrder: 'stroke fill', textShadow: '10px 10px 0 #14213D'}}>
        BYUR!
      </div>
    </AbsoluteFill>
  );
};

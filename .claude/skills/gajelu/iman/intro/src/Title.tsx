import React from 'react';
import {useCurrentFrame, useVideoConfig, Easing, interpolate} from 'remotion';
import {T} from './timeline';

const Line: React.FC<{text: string; t0: number; size: number; gold?: boolean; t: number}> = ({text, t0, size, gold, t}) => {
  const chars = Array.from(text);
  const n = chars.length;
  // tracking melebar halus selama judul tampil
  const track = interpolate(t, [T.title, T.fadeOut + 0.6], [0.2, 0.34], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.quad)});
  return (
    <div style={{display: 'flex', justifyContent: 'center', whiteSpace: 'pre', fontFamily: 'Cinzel, serif', fontWeight: 500, fontSize: size, lineHeight: 1.18, paddingLeft: track * size}}>
      {chars.map((ch, i) => {
        const d = t0 + i * 0.032;
        const p = interpolate(t, [d, d + 0.75], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.16, 1, 0.3, 1)});
        const sweep = interpolate(t, [T.title + 0.6, T.title + 2.0], [-0.3, 1.3], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
        const pos = i / Math.max(1, n - 1);
        const hl = Math.max(0, 1 - Math.abs(pos - sweep) * 5);
        const baseCol = gold ? [236, 200, 128] : [244, 240, 232];
        const c = baseCol.map((v) => Math.round(v + (255 - v) * hl * 0.9));
        return (
          <span
            key={i}
            style={{
              display: 'inline-block',
              opacity: p,
              translate: `0 ${(1 - p) * 18}px`,
              filter: `blur(${(1 - p) * 7}px)`,
              marginRight: `${track * size * (1 - 0.3 * (1 - p))}px`,
              color: `rgb(${c[0]},${c[1]},${c[2]})`,
              textShadow: gold ? '0 2px 26px rgba(255,170,60,0.28)' : '0 2px 22px rgba(0,0,0,0.6)',
            }}
          >
            {ch}
          </span>
        );
      })}
    </div>
  );
};

export const Title: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  if (t < T.title - 0.1) return null;
  const lineP = interpolate(t, [T.title + 0.9, T.title + 1.9], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.65, 0, 0.35, 1)});
  const subP = interpolate(t, [T.sub, T.sub + 0.9], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.16, 1, 0.3, 1)});
  const subTrack = interpolate(t, [T.sub, T.fadeOut + 0.6], [0.42, 0.58], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <div style={{position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 0, paddingTop: 10}}>
      <Line text="TIGA UNSUR DALAM" t0={T.title} size={92} t={t} />
      <Line text="SATU CAHAYA" t0={T.title + 0.4} size={92} gold t={t} />
      <div style={{marginTop: 46, height: 2, width: 520 * lineP, background: 'linear-gradient(90deg, rgba(236,200,128,0), rgba(236,200,128,0.95) 50%, rgba(236,200,128,0))', opacity: 0.9}} />
      <div
        style={{
          marginTop: 38,
          fontFamily: 'Montserrat, sans-serif',
          fontWeight: 400,
          fontSize: 28,
          letterSpacing: `${subTrack}em`,
          marginRight: `-${subTrack}em`,
          color: '#d9c79c',
          opacity: subP,
          translate: `0 ${(1 - subP) * 12}px`,
          filter: `blur(${(1 - subP) * 5}px)`,
        }}
      >
        IMAN • ISLAM • IHSAN
      </div>
    </div>
  );
};

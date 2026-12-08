import React from 'react';
import {AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {ensureFonts} from './fonts';

export const GREEN = '#00FF00'; // latar kunci (chroma key). Tidak ada warna hijau/sian di desain.
const INK = '#14213D'; // kontur gelap: tepi anti-alias menjadi gelap, bukan hijau
const ORANGE = '#FF8A1F';
const YELLOW = '#FFD23F';

export type TitleProps = {tag: string; lines: string[]};

const stroke = (w: number): React.CSSProperties => ({
  WebkitTextStroke: `${w}px ${INK}`,
  paintOrder: 'stroke fill',
});

const Bracket: React.FC<{x: number; y: number; flipX?: boolean; flipY?: boolean; p: number}> = ({x, y, flipX, flipY, p}) => (
  <div
    style={{
      position: 'absolute',
      left: x,
      top: y,
      width: 70,
      height: 70,
      opacity: p,
      transform: `scale(${flipX ? -1 : 1}, ${flipY ? -1 : 1}) translate(${(1 - p) * -18}px, ${(1 - p) * -18}px)`,
      borderLeft: `10px solid ${YELLOW}`,
      borderTop: `10px solid ${YELLOW}`,
      borderRadius: '10px 0 0 0',
      boxShadow: `inset 0 0 0 0 ${INK}`,
      filter: `drop-shadow(0 0 0 ${INK})`,
      outline: `0px solid ${INK}`,
    }}
  />
);

export const Title: React.FC<TitleProps> = ({tag, lines}) => {
  ensureFonts();
  const frame = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const IN = Math.round(0.3 * fps);
  const OUT = Math.round(0.3 * fps);
  const outStart = durationInFrames - OUT;
  const exitP = interpolate(frame, [outStart, durationInFrames - 1], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.5, 0, 0.9, 0.4)});
  const enter = (d: number) => spring({frame: frame - d, fps, config: {damping: 15, stiffness: 170, mass: 0.7}, durationInFrames: IN + 8});
  const barP = interpolate(frame, [3, IN + 6], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.16, 1, 0.3, 1)});
  const tagP = enter(0);
  const breathe = 1 + interpolate(frame, [IN, outStart], [0, 0.018], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}); // dorong masuk sangat pelan saat ditahan
  const W = 1080, H = 1920;
  const boxW = 900, boxH = 250 + lines.length * 150;
  const cx = W / 2, top = 270;
  return (
    <AbsoluteFill style={{background: GREEN}}>
      <AbsoluteFill style={{transform: `translateY(${-exitP * 70}px) scale(${breathe})`, opacity: 1 - exitP, transformOrigin: `${cx}px ${top + boxH / 2}px`}}>
        <Bracket x={cx - boxW / 2} y={top} p={barP} />
        <Bracket x={cx + boxW / 2 - 70} y={top} flipX p={barP} />
        <Bracket x={cx - boxW / 2} y={top + boxH - 70} flipY p={barP} />
        <Bracket x={cx + boxW / 2 - 70} y={top + boxH - 70} flipX flipY p={barP} />
        <div style={{position: 'absolute', left: cx - boxW / 2, top: top + 30, width: boxW, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
          <div
            style={{
              transform: `translateY(${(1 - tagP) * -50}px) scale(${0.7 + 0.3 * tagP})`,
              opacity: Math.min(1, tagP * 1.6),
              background: ORANGE,
              border: `8px solid ${INK}`,
              borderRadius: 18,
              padding: '2px 34px 0',
              fontFamily: 'Oswald',
              fontWeight: 700,
              fontSize: 64,
              letterSpacing: 6,
              color: '#fff',
              ...stroke(0),
              textShadow: `4px 4px 0 ${INK}`,
              lineHeight: 1.25,
            }}
          >
            {tag}
          </div>
          <div style={{marginTop: 22, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
            {lines.map((ln, i) => {
              const p = enter(4 + i * 3);
              return (
                <div key={i} style={{overflow: 'hidden', height: 150, display: 'flex', alignItems: 'flex-end', padding: '0 20px'}}>
                  <div
                    style={{
                      transform: `translateY(${(1 - p) * 150}px)`,
                      fontFamily: 'Oswald',
                      fontWeight: 700,
                      fontSize: 118,
                      lineHeight: 1.2,
                      letterSpacing: 3,
                      color: '#fff',
                      whiteSpace: 'nowrap',
                      ...stroke(18),
                    }}
                  >
                    {ln}
                  </div>
                </div>
              );
            })}
          </div>
          <div style={{marginTop: 10, height: 16, width: 620 * barP, background: YELLOW, border: `5px solid ${INK}`, borderRadius: 12, boxSizing: 'content-box'}} />
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

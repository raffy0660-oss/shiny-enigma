import React from 'react';
import {random, useCurrentFrame, useVideoConfig} from 'remotion';
import {getSprites} from './sprites';
import {T, ss, clamp, parallaxTransform} from './timeline';
import {useCanvas} from './useCanvas';

type Streak = {tb: number; life: number; y0: number; vx: number; A: number; om: number; ph: number; L: number; wd: number; v: number; pk: number; xo: number};
type Cloud = {x0: number; y0: number; vx: number; vy: number; s: number; v: number; flip: number; tb: number; kind: number; pk: number};

let streaks: Streak[] | null = null;
let clouds: Cloud[] | null = null;

const getStreaks = () => {
  if (streaks) return streaks;
  const out: Streak[] = [];
  for (let i = 0; i < 150; i++) {
    const r = (k: string) => random(`ws-${i}-${k}`);
    out.push({
      tb: T.smokeA + 0.6 + r('tb') * 2.6, life: 1.5 + r('lf') * 1.7,
      y0: 0.12 + 0.76 * r('y'), vx: 0.35 + 0.5 * r('vx'), A: 0.03 + 0.09 * r('A'), om: 1.2 + 2 * r('om'),
      ph: r('ph') * 6.28, L: 0.28 + 0.5 * r('L'), wd: 0.35 + 0.5 * r('w'), v: Math.floor(r('v') * 4),
      pk: 0.16 + 0.34 * r('pk'), xo: -0.25 + 1.5 * r('xo'),
    });
  }
  streaks = out;
  return out;
};

const getClouds = () => {
  if (clouds) return clouds;
  const out: Cloud[] = [];
  // gumpalan tepi atas/bawah
  for (let i = 0; i < 46; i++) {
    const r = (k: string) => random(`wc-${i}-${k}`);
    const top = i % 2 === 0;
    out.push({
      x0: -0.1 + 1.2 * r('x'), y0: top ? -0.02 + 0.14 * r('y') : 0.88 + 0.14 * r('y'),
      vx: 0.02 + 0.05 * r('vx'), vy: (top ? -1 : 1) * 0.004, s: 0.13 + 0.17 * r('s'),
      v: Math.floor(r('v') * 6), flip: r('f') < 0.5 ? 1 : -1, tb: T.smokeA - 0.4 + r('tb') * 0.6, kind: 0, pk: 0.7 + 0.3 * r('pk'),
    });
  }
  // awan sapuan utama
  for (let i = 0; i < 70; i++) {
    const r = (k: string) => random(`wm-${i}-${k}`);
    out.push({
      x0: -0.5 + 0.9 * r('x'), y0: 0.5 + (r('y') - 0.5) * 0.7, vx: 0.55 + 0.25 * r('vx'),
      vy: (r('vy') - 0.5) * 0.06, s: 0.12 + 0.2 * r('s'), v: Math.floor(r('v') * 6), flip: r('f') < 0.5 ? 1 : -1,
      tb: T.smokeB + 0.1, kind: 1, pk: 0.2 + 0.2 * r('pk'),
    });
  }
  clouds = out;
  return out;
};

export const WispLayer: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps, width: W, height: H} = useVideoConfig();
  const t = frame / fps;

  const ref = useCanvas((ctx) => {
    if (t < T.smokeA - 0.6 || t > 12.6) return;
    const bank = getSprites();
    parallaxTransform(ctx, t, W, H, 1.25);

    // gumpalan putih
    const cl = getClouds();
    for (const c of cl) {
      const tp = t - c.tb;
      if (tp < 0) continue;
      let al: number;
      let x: number;
      let y: number;
      if (c.kind === 0) {
        al = c.pk * Math.sin(Math.PI * clamp(tp / 2.2)) ** 1.3;
        x = (c.x0 + c.vx * tp) * W;
        y = (c.y0 + c.vy * tp) * H;
      } else {
        const life = 1.9;
        al = c.pk * Math.sin(Math.PI * clamp(tp / life)) ** 1.1;
        x = (c.x0 + c.vx * tp * 1.0) * W + tp * 0;
        y = (c.y0 + c.vy * tp) * H;
      }
      if (al <= 0.004) continue;
      const rad = c.s * H * (1 + 0.3 * clamp(tp / 2));
      ctx.globalAlpha = al;
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(c.flip, 1);
      ctx.drawImage(bank.puffs[c.v].white, -rad, -rad, rad * 2, rad * 2);
      ctx.restore();
    }

    // helai tipis
    const st = getStreaks();
    for (const s of st) {
      const tp = t - s.tb;
      if (tp < 0 || tp > s.life) continue;
      const u = tp / s.life;
      const al = s.pk * Math.sin(Math.PI * u) ** 1.2;
      if (al < 0.004) continue;
      const pos = (q: number) => ({
        x: (s.xo - 0.1 + s.vx * q) * W,
        y: (s.y0 + s.A * Math.sin(q * s.om + s.ph)) * H - 0.02 * H * q,
      });
      const p = pos(tp);
      const p2 = pos(tp + 0.05);
      const ang = Math.atan2(p2.y - p.y, p2.x - p.x);
      const L = s.L * W * 0.5 * (0.7 + 0.5 * u);
      const Wd = L * 0.375 * s.wd;
      ctx.save();
      ctx.globalAlpha = al;
      ctx.translate(p.x, p.y);
      ctx.rotate(ang);
      ctx.drawImage(bank.streaks[s.v], -L, -Wd, L * 2, Wd * 2);
      ctx.restore();
    }
  });

  return <canvas ref={ref} width={W} height={H} style={{position: 'absolute', inset: 0}} />;
};

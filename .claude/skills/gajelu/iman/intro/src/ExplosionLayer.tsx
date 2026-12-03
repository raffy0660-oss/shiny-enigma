import React from 'react';
import {random, useCurrentFrame, useVideoConfig} from 'remotion';
import {getSprites, tinted} from './sprites';
import {T, ss, clamp, parallaxTransform} from './timeline';
import {useCanvas} from './useCanvas';

type Puff = {
  dx: number;
  dy: number;
  dz: number;
  speed: number;
  delay: number;
  s0: number;
  s1: number;
  v: number;
  flip: number;
  fade0: number;
  bounce: number;
  rise: number;
};

let puffs: Puff[] | null = null;
const getPuffs = (): Puff[] => {
  if (puffs) return puffs;
  const out: Puff[] = [];
  const N1 = 230;
  const N2 = 150;
  for (let i = 0; i < N1 + N2; i++) {
    const r = (k: string) => random(`pf-${i}-${k}`);
    const gen2 = i >= N1;
    const th = r('th') * Math.PI * 2;
    const z = r('z') * 2 - 1;
    const sdir = Math.sqrt(1 - z * z);
    // bias ke atas-bawah-kiri-kanan agar ada "lengan" tak simetris
    const lobe = 1 + 0.35 * Math.sin(th * 3 + 1.3) + 0.2 * Math.sin(th * 5 + 0.2);
    out.push({
      dx: sdir * Math.cos(th),
      dy: sdir * Math.sin(th) * 0.92,
      dz: z,
      speed: (gen2 ? 0.3 + 0.55 * Math.pow(r('sp'), 0.7) : 0.25 + 0.75 * Math.pow(r('sp'), 0.55)) * lobe,
      delay: gen2 ? 0.12 + r('dl') * 1.6 : r('dl') * 0.22,
      s0: gen2 ? 0.02 + 0.03 * r('s0') : 0.028 + 0.04 * r('s0'),
      s1: gen2 ? 0.07 + 0.09 * r('s1') : 0.07 + 0.1 * r('s1'),
      v: Math.floor(r('v') * 6),
      flip: r('f') < 0.5 ? 1 : -1,
      fade0: T.bang + 1.65 + r('fd') * 1.1,
      bounce: r('b'),
      rise: 0.02 + 0.05 * r('rs'),
    });
  }
  out.sort((a, b) => a.dz - b.dz);
  puffs = out;
  return out;
};

export const ExplosionLayer: React.FC<{front?: boolean}> = ({front = false}) => {
  const frame = useCurrentFrame();
  const {fps, width: W, height: H} = useVideoConfig();
  const t = frame / fps;

  const ref = useCanvas((ctx) => {
    const tau = t - T.bang;
    const bank = getSprites();
    parallaxTransform(ctx, t, W, H, 0.55);
    const cx = W / 2;
    const cy = H / 2;

    // --- bola gelap sebelum ledakan
    if (t > T.orbIn && tau < 0.35 && !front) {
      const a = ss(T.orbIn, T.orbIn + 0.7, t);
      const pulse = 1 + 0.05 * Math.sin((t - T.orbIn) * 9) * ss(2.2, 2.9, t);
      const swell = tau > 0 ? 1 + tau * 3 : 1;
      const rad = (14 + 22 * ss(T.orbIn, T.bang, t)) * pulse * swell * (H / 1080);
      ctx.globalAlpha = a * (tau > 0 ? 1 - ss(0, 0.3, tau) : 1);
      const g = ctx.createRadialGradient(cx - rad * 0.35, cy - rad * 0.4, rad * 0.1, cx, cy, rad);
      g.addColorStop(0, '#303642');
      g.addColorStop(0.55, '#0c0e13');
      g.addColorStop(1, '#030305');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, cy, rad, 0, Math.PI * 2);
      ctx.fill();
      // rim hangat yang menguat
      const warm = ss(2.4, T.bang, t);
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = a * warm * 0.7;
      const rg = ctx.createRadialGradient(cx, cy, rad * 0.85, cx, cy, rad * 1.5);
      rg.addColorStop(0, 'rgba(255,120,40,0.55)');
      rg.addColorStop(1, 'rgba(255,90,20,0)');
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.arc(cx, cy, rad * 1.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalCompositeOperation = 'source-over';
    }
    if (tau < 0) return;
    if (front && (t < 4.2 || t > 5.5)) return;

    const hot = Math.exp(-tau / 1.2) + 0.3 * Math.exp(-tau / 3.5);
    const light = ss(5.0, 5.55, t) * (1 - ss(6.15, 6.7, t));
    const late = ss(4.7, 6.4, t);
    const ps = getPuffs();
    const glow = tinted(bank.glow, 'g', 'rgb(255,120,40)');
    const glowW = tinted(bank.glow, 'gw', 'rgb(255,226,190)');

    // --- bara/glow dari dalam (di belakang asap)
    ctx.globalCompositeOperation = 'lighter';
    if (!front) {
      const r = H * (0.16 + 0.2 * (1 - Math.exp(-tau * 2)));
      ctx.globalAlpha = Math.min(1, hot * 0.75);
      ctx.drawImage(glow, cx - r, cy - r, r * 2, r * 2);
      for (let i = 0; i < 46; i++) {
        const a = random(`eg-${i}-a`) * Math.PI * 2;
        const d = Math.sqrt(random(`eg-${i}-d`)) * H * (0.1 + 0.2 * (1 - Math.exp(-tau * 1.6)));
        const rr = H * (0.02 + 0.05 * random(`eg-${i}-r`));
        const fl = 0.55 + 0.45 * Math.sin(t * (1.3 + random(`eg-${i}-f`) * 2) + i * 2.1);
        ctx.globalAlpha = Math.min(1, hot * 0.5 * fl);
        ctx.drawImage(glow, cx + Math.cos(a) * d - rr, cy + Math.sin(a) * d - rr, rr * 2, rr * 2);
      }
    }
    ctx.globalCompositeOperation = 'source-over';

    // --- gumpalan asap
    const reach = 1 + 1.5 * late * late;
    for (let i = 0; i < ps.length; i++) {
      const p = ps[i];
      const tp = Math.max(0, tau - p.delay);
      if (tau < p.delay) continue;
      const k = 2.1;
      const dist = p.speed * (0.4 * (1 - Math.exp(-k * tp)) / k + 0.04 * tp) * reach;
      const x = cx + p.dx * dist * H + Math.sin(tp * 0.9 + p.bounce * 6) * 0.01 * H * tp;
      const y = cy + p.dy * dist * H - p.rise * Math.pow(tp, 1.2) * H;
      const grow = 1 - Math.exp(-tp * 1.5);
      const rad = (p.s0 + (p.s1 - p.s0) * grow) * H * 0.74 * (1 + 0.12 * p.dz) * (1 + 0.5 * late);
      const fin = ss(0, 0.18, tp);
      const fout = 1 - ss(p.fade0 - T.bang, p.fade0 - T.bang + 1.0, tau);
      let al = fin * fout * 0.96;
      if (front) {
        if (p.dz < 0.35) continue;
        al *= 0.3 * ss(4.2, 4.7, t) * (1 - ss(4.95, 5.45, t));
      }
      if (al <= 0.003) continue;
      const sp = bank.puffs[p.v];
      const ex = (p.flip < 0 ? -1 : 1);
      ctx.globalAlpha = al;
      if (ex === 1) {
        ctx.drawImage(sp.dark, x - rad, y - rad, rad * 2, rad * 2);
      } else {
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(-1, 1);
        ctx.drawImage(sp.dark, -rad, -rad, rad * 2, rad * 2);
        ctx.restore();
      }
      if (light > 0.01) {
        ctx.globalAlpha = al * light;
        if (ex === 1) ctx.drawImage(sp.cream, x - rad, y - rad, rad * 2, rad * 2);
        else {
          ctx.save();
          ctx.translate(x, y);
          ctx.scale(-1, 1);
          ctx.drawImage(sp.cream, -rad, -rad, rad * 2, rad * 2);
          ctx.restore();
        }
      }
      // tepi menyala oranye pada gumpalan bagian dalam
      const inner = 1 - clamp(dist / (0.3 * reach));
      if (inner > 0 && hot > 0.03 && !front) {
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = al * Math.min(1, hot * 0.5) * Math.min(1, inner * 1.2) * (1 - light);
        ctx.drawImage(sp.rim, x - rad, y - rad, rad * 2, rad * 2);
        ctx.globalCompositeOperation = 'source-over';
      }
    }

    if (front) return;
    // --- kilatan awal + cincin kejut tipis
    ctx.globalCompositeOperation = 'lighter';
    const f = Math.exp(-tau * 8);
    if (f > 0.01) {
      const r = H * 0.5 * (0.5 + 0.5 * (1 - f));
      ctx.globalAlpha = Math.min(1, f * 0.7);
      ctx.drawImage(glowW, cx - r, cy - r, r * 2, r * 2);
    }
    const ringR = H * 0.95 * (1 - Math.exp(-tau * 2.2));
    const ringA = 0.22 * Math.exp(-tau * 2.6);
    if (ringA > 0.01) {
      ctx.globalAlpha = ringA;
      ctx.lineWidth = 2 + 10 * Math.exp(-tau * 3);
      ctx.strokeStyle = 'rgb(255,190,140)';
      ctx.beginPath();
      ctx.arc(cx, cy, ringR, 0, Math.PI * 2);
      ctx.stroke();
    }
  });

  return <canvas ref={ref} width={W} height={H} style={{position: 'absolute', inset: 0}} />;
};

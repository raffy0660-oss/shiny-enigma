import React from 'react';
import {random, useCurrentFrame, useVideoConfig} from 'remotion';
import {getSprites, tinted} from './sprites';
import {T, ss, clamp, easeInOut, parallaxTransform} from './timeline';
import {useCanvas} from './useCanvas';

type Bk = {
  x0: number;
  y0: number;
  z: number; // 0 fokus .. 1 jauh dari fokus
  vx: number;
  vy: number;
  ph: number;
  fq: number;
  pop: 'dust' | 'gold';
  col: number;
  size: number;
  near: boolean;
};

let bokeh: Bk[] | null = null;
const getBokeh = (): Bk[] => {
  if (bokeh) return bokeh;
  const out: Bk[] = [];
  // debu halus latar gelap (0-3 s)
  for (let i = 0; i < 150; i++) {
    const r = (k: string) => random(`du-${i}-${k}`);
    const big = r('big') < 0.12;
    out.push({
      x0: r('x'), y0: r('y'), z: big ? 0.6 + 0.4 * r('z') : r('z') * 0.5,
      vx: (r('vx') - 0.3) * 0.012, vy: -(0.004 + 0.012 * r('vy')),
      ph: r('ph') * 6.28, fq: 0.3 + r('fq') * 0.8, pop: 'dust', col: r('c'),
      size: big ? 1 : 0.2 + 0.5 * r('s'), near: big && r('n') < 0.5,
    });
  }
  // bokeh emas
  for (let i = 0; i < 120; i++) {
    const r = (k: string) => random(`bk-${i}-${k}`);
    out.push({
      x0: r('x'), y0: r('y'), z: Math.pow(r('z'), 0.9),
      vx: (r('vx') - 0.35) * 0.02, vy: -(0.006 + 0.02 * r('vy')),
      ph: r('ph') * 6.28, fq: 0.35 + r('fq') * 0.9, pop: 'gold', col: r('c'),
      size: 0.5 + r('s') * 0.9, near: r('z') > 0.82,
    });
  }
  bokeh = out;
  return out;
};

type Ember = {th: number; sp: number; k: number; life: number; sz: number; ph: number; lift: number; hue: number};
let embers: Ember[] | null = null;
const getEmbers = (): Ember[] => {
  if (embers) return embers;
  const out: Ember[] = [];
  for (let i = 0; i < 170; i++) {
    const r = (k: string) => random(`em-${i}-${k}`);
    out.push({
      th: r('th') * Math.PI * 2, sp: 0.18 + 1.25 * Math.pow(r('sp'), 1.4), k: 1.2 + r('k') * 1.2,
      life: 1.0 + r('l') * 2.6, sz: 0.8 + r('sz') * 2.2, ph: r('ph') * 6.28, lift: 0.01 + 0.06 * r('lf'), hue: r('h'),
    });
  }
  embers = out;
  return out;
};

type Glint = {t0: number; s: number; vx: number; vy: number; life: number; sz: number; ph: number};
let glints: Glint[] | null = null;
const getGlints = (): Glint[] => {
  if (glints) return glints;
  const out: Glint[] = [];
  for (let i = 0; i < 190; i++) {
    const r = (k: string) => random(`gl-${i}-${k}`);
    out.push({
      t0: T.lightLine + r('t') * 1.9, s: 0, vx: (r('vx') - 0.5) * 0.05, vy: (r('vy') - 0.7) * 0.06,
      life: 0.9 + r('l') * 1.7, sz: 0.7 + r('z') * 1.8, ph: r('p') * 6.28,
    });
  }
  glints = out;
  return out;
};

/** Titik pada lintasan garis cahaya, s in [0,1] */
export const arcPoint = (s: number, W: number, H: number) => {
  const rx = W * 0.5;
  const ry = H * 0.17;
  const x = -rx * Math.cos(Math.PI * s);
  const y = ry * Math.sin(Math.PI * s);
  const a = (-9 * Math.PI) / 180;
  return {
    x: W * 0.5 + x * Math.cos(a) - y * Math.sin(a),
    y: H * 0.5 + 18 + x * Math.sin(a) + y * Math.cos(a),
  };
};

const paletteGold = ['rgb(255,184,82)', 'rgb(255,208,128)', 'rgb(255,236,190)', 'rgb(255,160,70)'];

export const ParticlesLayer: React.FC<{layer: 'back' | 'front'}> = ({layer}) => {
  const frame = useCurrentFrame();
  const {fps, width: W, height: H} = useVideoConfig();
  const t = frame / fps;

  const ref = useCanvas((ctx) => {
    const bank = getSprites();
    const front = layer === 'front';
    ctx.globalCompositeOperation = 'lighter';

    // ---- bokeh & debu
    const dustA = (ss(0, 1.2, t) * 0.85 + 0.15) * (1 - 0.65 * ss(T.bang, T.bang + 0.6, t)) * (1 - 0.35 * ss(6, 7, t));
    const goldA = ss(T.bokehGold, T.bokehGold + 1.1, t) * (1 - 0.55 * ss(11.2, 12.6, t));
    const fz = 0.18 + 0.25 * Math.sin(t * 0.35) + 0.2 * ss(7, 10, t); // tarikan fokus
    const list = getBokeh();
    parallaxTransform(ctx, t, W, H, 0); // ctx diatur manual di bawah
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    for (let i = 0; i < list.length; i++) {
      const b = list[i];
      if (b.near !== front) continue;
      const env = b.pop === 'dust' ? dustA : goldA;
      if (env < 0.01) continue;
      const depth = 0.15 + 0.85 * (1 - b.z * 0.6) * (b.near ? 1.6 : 1);
      const c = {x: 0, y: 0};
      {
        // gerak: mengambang + parallax kamera
        const cam = (() => {
          const cx = Math.sin(t * 0.37) * 16 + Math.sin(t * 0.91 + 1) * 5;
          const cy = Math.cos(t * 0.29) * 10 + Math.sin(t * 0.7) * 3;
          return {x: cx, y: cy};
        })();
        c.x = (b.x0 + b.vx * t + Math.sin(t * b.fq + b.ph) * 0.006) * (W + 400);
        c.y = (b.y0 + b.vy * t + Math.cos(t * b.fq * 0.8 + b.ph) * 0.006) * (H + 400);
        c.x = ((((c.x - cam.x * depth * 2.2) % (W + 400)) + (W + 400)) % (W + 400)) - 200;
        c.y = ((((c.y - cam.y * depth * 2.2) % (H + 400)) + (H + 400)) % (H + 400)) - 200;
      }
      const coc = Math.abs(b.z - fz);
      let rad: number;
      let alpha: number;
      if (b.pop === 'dust') {
        rad = 1.4 + b.size * 2.8 + (b.z > 0.55 ? 14 + 22 * b.z * b.size : coc * 10);
        alpha = (b.z > 0.55 ? 0.11 : 0.75 + 0.5 * b.size) * env;
      } else {
        rad = 3 + b.size * 5 + coc * coc * 120 * (b.near ? 1.4 : 1);
        alpha = Math.min(1, (0.2 + 38 / (rad * rad + 30) * 4) * (b.near ? 0.55 : 1)) * env;
      }
      const tw = 0.72 + 0.28 * Math.sin(t * b.fq * 1.7 + b.ph);
      alpha *= tw;
      if (b.pop === 'gold') alpha *= 1.05;
      if (alpha < 0.004) continue;
      ctx.globalAlpha = Math.min(1, alpha);
      const col = b.pop === 'dust' ? (b.col < 0.7 ? 'rgb(200,214,238)' : 'rgb(255,226,196)') : paletteGold[Math.floor(b.col * 4) % 4];
      const spr = rad < 6 ? bank.dot : bank.bokeh;
      const tint = tinted(spr, spr === bank.dot ? 'dot' : 'bk', col);
      ctx.drawImage(tint, c.x - rad, c.y - rad, rad * 2, rad * 2);
    }

    if (!front) return;

    // ---- bara dari ledakan
    const tau = t - T.bang;
    if (tau > 0 && tau < 4) {
      const em = getEmbers();
      const cx = W / 2;
      const cy = H / 2;
      for (let i = 0; i < em.length; i++) {
        const e = em[i];
        if (tau > e.life) continue;
        const pos = (tt: number) => {
          const d = (e.sp * (1 - Math.exp(-e.k * tt))) / e.k * H * 1.0;
          return {
            x: cx + Math.cos(e.th) * d + Math.sin(tt * 2 + e.ph) * 3,
            y: cy + Math.sin(e.th) * d - e.lift * H * tt * tt,
          };
        };
        const p1 = pos(tau);
        const p0 = pos(Math.max(0, tau - 0.045));
        const age = tau / e.life;
        const a = Math.pow(1 - age, 1.4) * (0.75 + 0.25 * Math.sin(tau * 11 + e.ph));
        // putih-panas -> oranye -> merah tua
        const r = 255;
        const g = Math.round(210 - 150 * Math.min(1, age * 1.3) - 40 * e.hue);
        const bl = Math.round(150 - 130 * Math.min(1, age * 2.2));
        ctx.globalAlpha = Math.min(1, a);
        ctx.strokeStyle = `rgb(${r},${Math.max(40, g)},${Math.max(10, bl)})`;
        ctx.lineCap = 'round';
        ctx.lineWidth = e.sz * (1 - age * 0.5);
        ctx.beginPath();
        ctx.moveTo(p0.x, p0.y);
        ctx.lineTo(p1.x, p1.y);
        ctx.stroke();
        if (e.sz > 2) {
          ctx.globalAlpha = a * 0.35;
          const gl = tinted(bank.glow, 'ge', 'rgb(255,130,50)');
          ctx.drawImage(gl, p1.x - 9, p1.y - 9, 18, 18);
        }
      }
    }

    // ---- percikan emas saat logo muncul (kilatan hangat)
    {
      const t1 = t - 5.4;
      if (t1 > 0 && t1 < 2.6) {
        const gl = tinted(bank.glow, 'gg', 'rgb(255,198,110)');
        for (let i = 0; i < 90; i++) {
          const r = (k: string) => random(`sp-${i}-${k}`);
          const th = r('a') * Math.PI * 2;
          const sp = (0.08 + 0.5 * Math.pow(r('s'), 1.3)) * H;
          const life = 1.2 + r('l') * 1.4;
          if (t1 > life) continue;
          const d = sp * (1 - Math.exp(-2.0 * t1)) / 2.0;
          const x = W / 2 + Math.cos(th) * d * 1.3;
          const y = H / 2 + Math.sin(th) * d - 14 * t1;
          const age = t1 / life;
          const a = Math.pow(1 - age, 1.5) * (0.7 + 0.3 * Math.sin(t1 * 6 + r('p') * 6));
          const rad = 2.2 + r('z') * 5;
          ctx.globalAlpha = Math.min(1, a * 0.8 * ss(0, 0.2, t1));
          ctx.drawImage(gl, x - rad * 2, y - rad * 2, rad * 4, rad * 4);
        }
      }
    }

    // ---- garis cahaya emas tipis + kilau
    const ls = (t - T.lightLine) / 1.7;
    if (ls > -0.05 && ls < 1.5) {
      const head = (ls < 0.5 ? 2 * ls * ls : 1 - Math.pow(-2 * clamp(ls, 0, 1) + 2, 2) / 2) * 1.12 - 0.04;
      const tail = 0.55;
      const N = 110;
      const gold = (a: number) => `rgba(255,${Math.round(205 + 40 * a)},${Math.round(130 + 110 * a)},`;
      const fadeAll = 1 - ss(0.95, 1.4, ls);
      ctx.lineCap = 'round';
      for (const pass of [0, 1]) {
        let prev: {x: number; y: number} | null = null;
        for (let k = 0; k <= N; k++) {
          const f = k / N; // 0 ekor .. 1 kepala
          const s = head - tail * (1 - f);
          if (s < 0 || s > 1) {
            prev = null;
            continue;
          }
          const p = arcPoint(s, W, H);
          if (prev) {
            const a = Math.pow(f, 2.2) * fadeAll;
            ctx.beginPath();
            ctx.moveTo(prev.x, prev.y);
            ctx.lineTo(p.x, p.y);
            if (pass === 0) {
              ctx.strokeStyle = gold(0.2) + (a * 0.26).toFixed(3) + ')';
              ctx.lineWidth = 16 * f + 3;
            } else {
              ctx.strokeStyle = gold(f) + Math.min(1, a * 1.1).toFixed(3) + ')';
              ctx.lineWidth = 0.8 + 3.8 * f;
            }
            ctx.globalAlpha = 1;
            ctx.stroke();
          }
          prev = p;
        }
      }
      // kepala + flare anamorfik halus
      if (head > 0 && head < 1.0) {
        const hp = arcPoint(head, W, H);
        const hv = fadeAll;
        const gw = tinted(bank.glow, 'gh', 'rgb(255,236,200)');
        ctx.globalAlpha = 0.85 * hv;
        ctx.drawImage(gw, hp.x - 42, hp.y - 42, 84, 84);
        ctx.globalAlpha = 0.9 * hv;
        ctx.drawImage(tinted(bank.dot, 'dh', 'rgb(255,255,255)'), hp.x - 9, hp.y - 9, 18, 18);
        // streak horizontal tipis
        const st = tinted(bank.glow, 'gs', 'rgb(255,214,150)');
        ctx.globalAlpha = 0.5 * hv;
        ctx.drawImage(st, hp.x - 340, hp.y - 5, 680, 10);
        // hantu lensa
        const cxm = W / 2;
        const cym = H / 2;
        for (let g = 1; g <= 3; g++) {
          const gx = cxm + (cxm - hp.x) * 0.38 * g;
          const gy = cym + (cym - hp.y) * 0.38 * g;
          const gr = 14 + g * 11;
          ctx.globalAlpha = 0.1 * hv / g;
          ctx.drawImage(tinted(bank.bokeh, 'lf' + g, g === 2 ? 'rgb(140,190,255)' : 'rgb(255,190,110)'), gx - gr, gy - gr, gr * 2, gr * 2);
        }
      }
      // serpihan kilau yang tertinggal
      const gl = getGlints();
      const sparkT = tinted(bank.glow, 'sk', 'rgb(255,214,150)');
      for (let i = 0; i < gl.length; i++) {
        const g = gl[i];
        const age = t - g.t0;
        if (age < 0 || age > g.life) continue;
        const frac = clamp((g.t0 - T.lightLine) / 1.7);
        const sPos = (frac < 0.5 ? 2 * frac * frac : 1 - Math.pow(-2 * frac + 2, 2) / 2) * 1.1 - 0.04 - 0.05;
        if (sPos < 0 || sPos > 1) continue;
        const p = arcPoint(sPos, W, H);
        const x = p.x + g.vx * W * age + Math.sin(age * 3 + g.ph) * 6;
        const y = p.y + g.vy * H * age + 8 * age * age;
        const a = Math.pow(1 - age / g.life, 1.4) * (0.6 + 0.4 * Math.sin(age * 9 + g.ph));
        const rr = 2 + g.sz * 3;
        ctx.globalAlpha = Math.min(1, a * 0.9);
        ctx.drawImage(sparkT, x - rr, y - rr, rr * 2, rr * 2);
      }
    }
  });

  return <canvas ref={ref} width={W} height={H} style={{position: 'absolute', inset: 0}} />;
};

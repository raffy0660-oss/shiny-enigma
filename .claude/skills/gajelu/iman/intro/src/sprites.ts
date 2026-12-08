import {fbm3, smoothstep} from './noise';

export type Tint = 'dark' | 'cream' | 'white' | 'rim';
export type PuffSet = Record<Tint, HTMLCanvasElement>;

const mk = (w: number, h: number) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
};

const PUFF = 192;

// Satu gumpalan asap berbentuk bola ber-bump, tersinari dari kiri-atas.
const genPuff = (seed: number): PuffSet => {
  const S = PUFF;
  const hgt = new Float32Array(S * S);
  const alp = new Float32Array(S * S);
  const edge = new Float32Array(S * S);
  const nz = new Float32Array(S * S);
  const sd = seed * 13.37;
  for (let j = 0; j < S; j++) {
    const y = (j + 0.5) / S * 2 - 1;
    for (let i = 0; i < S; i++) {
      const x = (i + 0.5) / S * 2 - 1;
      const r = Math.hypot(x, y);
      const k = j * S + i;
      if (r >= 1) continue;
      const n1 = fbm3(x * 1.7 + sd, y * 1.7 + sd * 0.3, 0.5, 5);
      const n3 = fbm3(x * 5.2 + sd + 9, y * 5.2, 1.5, 3);
      const re = r + (n1 - 0.5) * 0.85;
      const a = smoothstep(0.97, 0.5, re) * (0.88 + 0.24 * (n3 - 0.5));
      alp[k] = Math.max(0, Math.min(1, a));
      hgt[k] = Math.sqrt(Math.max(0, 1 - r * r)) * 0.75 + (n1 - 0.5) * 0.7 + (n3 - 0.5) * 0.22;
      edge[k] = smoothstep(0.22, 0.6, re) * (1 - smoothstep(0.62, 1.0, re));
      nz[k] = n3;
    }
  }
  const out: Record<Tint, ImageData> = {
    dark: new ImageData(S, S),
    cream: new ImageData(S, S),
    white: new ImageData(S, S),
    rim: new ImageData(S, S),
  };
  const L = [-0.5, -0.6, 0.62];
  const ll = Math.hypot(L[0], L[1], L[2]);
  L[0] /= ll;
  L[1] /= ll;
  L[2] /= ll;
  for (let j = 1; j < S - 1; j++) {
    for (let i = 1; i < S - 1; i++) {
      const k = j * S + i;
      const a = alp[k];
      if (a <= 0.001) continue;
      const dx = (hgt[k + 1] - hgt[k - 1]) * S * 0.5;
      const dy = (hgt[k + S] - hgt[k - S]) * S * 0.5;
      let nx = -dx * 0.11;
      let ny = -dy * 0.11;
      let nzv = 1;
      const nl = Math.hypot(nx, ny, nzv);
      nx /= nl;
      ny /= nl;
      nzv /= nl;
      const dif = nx * L[0] + ny * L[1] + nzv * L[2];
      const wrap = Math.pow(Math.max(0, dif * 0.5 + 0.5), 1.9);
      const tex = 0.8 + 0.4 * nz[k];
      const lum = (0.28 + 0.95 * wrap) * tex;
      const o = k * 4;
      const A = Math.round(a * 255);
      // gelap: arang kebiruan
      out.dark.data[o] = Math.min(255, (0.012 + 0.2 * Math.pow(lum, 2.8)) * 255);
      out.dark.data[o + 1] = Math.min(255, (0.013 + 0.2 * Math.pow(lum, 2.8)) * 255);
      out.dark.data[o + 2] = Math.min(255, (0.018 + 0.235 * Math.pow(lum, 2.8)) * 255);
      out.dark.data[o + 3] = A;
      out.cream.data[o] = Math.min(255, (0.55 + 0.75 * lum) * 255);
      out.cream.data[o + 1] = Math.min(255, (0.46 + 0.68 * lum) * 255);
      out.cream.data[o + 2] = Math.min(255, (0.34 + 0.55 * lum) * 255);
      out.cream.data[o + 3] = A;
      out.white.data[o] = Math.min(255, (0.62 + 0.55 * lum) * 255);
      out.white.data[o + 1] = Math.min(255, (0.64 + 0.55 * lum) * 255);
      out.white.data[o + 2] = Math.min(255, (0.7 + 0.5 * lum) * 255);
      out.white.data[o + 3] = A;
      // tepi menyala oranye (bara terlihat dari dalam)
      const e = edge[k] * Math.pow(nz[k], 2.6) * 3.2;
      const eE = Math.min(1, e);
      out.rim.data[o] = 255;
      out.rim.data[o + 1] = Math.round(110 + 60 * nz[k]);
      out.rim.data[o + 2] = 30;
      out.rim.data[o + 3] = Math.round(eE * 255 * a);
    }
  }
  const res = {} as PuffSet;
  (Object.keys(out) as Tint[]).forEach((t) => {
    const c = mk(S, S);
    c.getContext('2d')!.putImageData(out[t], 0, 0);
    res[t] = c;
  });
  return res;
};

// Helai asap memanjang (untuk sapuan asap putih)
const genStreak = (seed: number): HTMLCanvasElement => {
  const W = 256;
  const H = 96;
  const img = new ImageData(W, H);
  const sd = seed * 7.7;
  for (let j = 0; j < H; j++) {
    const y = (j + 0.5) / H * 2 - 1;
    for (let i = 0; i < W; i++) {
      const x = (i + 0.5) / W * 2 - 1;
      const env = Math.max(0, 1 - Math.pow(Math.abs(x), 2.4)) * Math.max(0, 1 - Math.pow(Math.abs(y), 1.5));
      if (env <= 0) continue;
      const n = fbm3(x * 1.6 + sd, y * 3.4 + sd * 0.5, 0.7, 5);
      const rid = 1 - Math.abs(2 * n - 1);
      const n2 = fbm3(x * 4 + sd, y * 6, 3.1, 3);
      const a = env * (0.1 + 0.95 * Math.pow(rid, 2.4)) * (0.7 + 0.5 * n2);
      const lum = 0.78 + 0.22 * n2;
      const o = (j * W + i) * 4;
      img.data[o] = 255 * Math.min(1, lum);
      img.data[o + 1] = 255 * Math.min(1, lum * 0.99);
      img.data[o + 2] = 255;
      img.data[o + 3] = Math.min(255, a * 255);
    }
  }
  const c = mk(W, H);
  c.getContext('2d')!.putImageData(img, 0, 0);
  return c;
};

const radial = (size: number, stops: [number, string][]) => {
  const c = mk(size, size);
  const g = c.getContext('2d')!;
  const gr = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  stops.forEach(([o, col]) => gr.addColorStop(o, col));
  g.fillStyle = gr;
  g.fillRect(0, 0, size, size);
  return c;
};

export type SpriteBank = {
  puffs: PuffSet[];
  streaks: HTMLCanvasElement[];
  glow: HTMLCanvasElement; // lembut
  bokeh: HTMLCanvasElement; // cakram dengan tepi sedikit lebih terang
  dot: HTMLCanvasElement; // titik tajam
};

let bank: SpriteBank | null = null;
export const getSprites = (): SpriteBank => {
  if (bank) return bank;
  const bokeh = (() => {
    const s = 256;
    const c = mk(s, s);
    const g = c.getContext('2d')!;
    const gr = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    gr.addColorStop(0, 'rgba(255,255,255,0.55)');
    gr.addColorStop(0.7, 'rgba(255,255,255,0.7)');
    gr.addColorStop(0.9, 'rgba(255,255,255,0.95)');
    gr.addColorStop(0.97, 'rgba(255,255,255,0.35)');
    gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr;
    g.fillRect(0, 0, s, s);
    return c;
  })();
  bank = {
    puffs: [1, 2, 3, 4, 5, 6].map(genPuff),
    streaks: [1, 2, 3, 4].map(genStreak),
    glow: radial(256, [
      [0, 'rgba(255,255,255,1)'],
      [0.25, 'rgba(255,255,255,0.45)'],
      [0.6, 'rgba(255,255,255,0.1)'],
      [1, 'rgba(255,255,255,0)'],
    ]),
    bokeh,
    dot: radial(64, [
      [0, 'rgba(255,255,255,1)'],
      [0.35, 'rgba(255,255,255,0.8)'],
      [1, 'rgba(255,255,255,0)'],
    ]),
  };
  return bank;
};

// Tint sprite putih menjadi warna tertentu (dengan cache)
const tintCache = new Map<string, HTMLCanvasElement>();
export const tinted = (src: HTMLCanvasElement, key: string, color: string) => {
  const k = key + color;
  const hit = tintCache.get(k);
  if (hit) return hit;
  const c = mk(src.width, src.height);
  const g = c.getContext('2d')!;
  g.drawImage(src, 0, 0);
  g.globalCompositeOperation = 'source-in';
  g.fillStyle = color;
  g.fillRect(0, 0, c.width, c.height);
  tintCache.set(k, c);
  return c;
};

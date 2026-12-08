// Noise nilai 3D deterministik (tanpa Math.random). Dipakai untuk asap volumetrik.
const SIZE = 256;
const MASK = SIZE - 1;

const mulberry32 = (seed: number) => {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

const perm = new Uint8Array(SIZE * 2);
const val = new Float32Array(SIZE);
(() => {
  const rnd = mulberry32(20241203);
  const idx = Array.from({length: SIZE}, (_, i) => i);
  for (let i = SIZE - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [idx[i], idx[j]] = [idx[j], idx[i]];
  }
  for (let i = 0; i < SIZE * 2; i++) perm[i] = idx[i & MASK];
  for (let i = 0; i < SIZE; i++) val[i] = rnd();
})();

export const noise3 = (x: number, y: number, z: number): number => {
  const xf = Math.floor(x);
  const yf = Math.floor(y);
  const zf = Math.floor(z);
  const fx = x - xf;
  const fy = y - yf;
  const fz = z - zf;
  const ux = fx * fx * fx * (fx * (fx * 6 - 15) + 10);
  const uy = fy * fy * fy * (fy * (fy * 6 - 15) + 10);
  const uz = fz * fz * fz * (fz * (fz * 6 - 15) + 10);
  const xi = xf & MASK;
  const yi = yf & MASK;
  const zi = zf & MASK;
  const a = perm[xi] + yi;
  const b = perm[xi + 1] + yi;
  const aa = perm[a] + zi;
  const ab = perm[a + 1] + zi;
  const ba = perm[b] + zi;
  const bb = perm[b + 1] + zi;
  const v000 = val[perm[aa]];
  const v100 = val[perm[ba]];
  const v010 = val[perm[ab]];
  const v110 = val[perm[bb]];
  const v001 = val[perm[aa + 1]];
  const v101 = val[perm[ba + 1]];
  const v011 = val[perm[ab + 1]];
  const v111 = val[perm[bb + 1]];
  const x00 = v000 + (v100 - v000) * ux;
  const x10 = v010 + (v110 - v010) * ux;
  const x01 = v001 + (v101 - v001) * ux;
  const x11 = v011 + (v111 - v011) * ux;
  const y0 = x00 + (x10 - x00) * uy;
  const y1 = x01 + (x11 - x01) * uy;
  return y0 + (y1 - y0) * uz;
};

export const fbm3 = (x: number, y: number, z: number, oct: number): number => {
  let s = 0;
  let amp = 0.5;
  let norm = 0;
  let px = x;
  let py = y;
  let pz = z;
  for (let i = 0; i < oct; i++) {
    s += amp * noise3(px, py, pz);
    norm += amp;
    // rotasi kecil + skala agar oktaf tidak sejajar sumbu
    const nx = 1.6 * px - 1.2 * py + 17.1;
    const ny = 1.2 * px + 1.6 * py + 5.3;
    px = nx;
    py = ny;
    pz = pz * 1.9 + 3.7;
    amp *= 0.5;
  }
  return s / norm;
};

export const smoothstep = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

export const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
export {mulberry32};

// Garis waktu intro (detik). Semua animasi diturunkan dari sini.
export const FPS = 30;
export const DURATION_S = 15.5;
export const DURATION = Math.round(DURATION_S * FPS); // 465 frame

export const T = {
  orbIn: 1.7,
  bang: 3.0,
  logoIn: 4.7,
  warmPeak: 5.7,
  clear: 6.9,
  bokehGold: 6.4,
  sweepSpec: 8.0,
  smokeA: 8.7,
  smokeB: 9.9,
  lightLine: 9.7,
  calm: 11.8,
  logoOut: 12.3,
  title: 12.5,
  sub: 13.35,
  fadeOut: 14.85,
  end: 15.5,
};

export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const ss = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
export const easeOut = (t: number, p = 3) => 1 - Math.pow(1 - clamp(t), p);
export const easeInOut = (t: number) => {
  t = clamp(t);
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
};
export const mixn = (a: number, b: number, t: number) => a + (b - a) * t;

// Kamera lambat (px pada 1920x1080) + dorong masuk
export const camera = (t: number) => {
  const x = Math.sin(t * 0.37) * 16 + Math.sin(t * 0.91 + 1) * 5;
  const y = Math.cos(t * 0.29) * 10 + Math.sin(t * 0.7) * 3;
  // guncangan saat ledakan
  const tau = t - T.bang;
  const shake = tau > 0 ? Math.exp(-tau * 6) : 0;
  const sx = Math.sin(tau * 61) * 9 * shake;
  const sy = Math.cos(tau * 53) * 7 * shake;
  const zoom = 1 + 0.045 * ss(0, 12.5, t) + 0.01 * shake;
  return {x: x + sx, y: y + sy, zoom};
};

/** Terapkan paralaks lapisan pada ctx (kedalaman 0 = diam, 1 = ikut kamera penuh) */
export const parallaxTransform = (
  ctx: CanvasRenderingContext2D,
  t: number,
  W: number,
  H: number,
  depth: number,
) => {
  const c = camera(t);
  const z = 1 + (c.zoom - 1) * depth;
  ctx.translate(W / 2 - c.x * depth, H / 2 - c.y * depth);
  ctx.scale(z, z);
  ctx.translate(-W / 2, -H / 2);
};

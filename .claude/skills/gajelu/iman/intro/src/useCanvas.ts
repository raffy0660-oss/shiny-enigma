import {useLayoutEffect, useRef} from 'react';
import {continueRender, delayRender} from 'remotion';

export const useCanvas = (draw: (ctx: CanvasRenderingContext2D) => void) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const c = ref.current;
    if (!c) return;
    const ctx = c.getContext('2d', {willReadFrequently: true});
    if (!ctx) return;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, c.width, c.height);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.save();
    draw(ctx);
    ctx.restore();
    // beri compositor waktu merasterisasi seluruh kanvas sebelum tangkapan layar
    const h = delayRender('canvas-raster');
    let raf2 = 0;
    const raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => continueRender(h));
    });
    return () => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
      continueRender(h);
    };
  });
  return ref;
};

import React from 'react';
import {random, useCurrentFrame, useVideoConfig} from 'remotion';
import {mulberry32} from './noise';
import {useCanvas} from './useCanvas';

const TILE = 256;
let tiles: HTMLCanvasElement[] | null = null;
const getTiles = () => {
  if (tiles) return tiles;
  tiles = [0, 1, 2, 3].map((k) => {
    const rnd = mulberry32(991 + k * 17);
    const c = document.createElement('canvas');
    c.width = TILE;
    c.height = TILE;
    const g = c.getContext('2d')!;
    const img = g.createImageData(TILE, TILE);
    for (let i = 0; i < TILE * TILE; i++) {
      // gauss kasar, dipusatkan ke 0 -> hanya menambah terang tipis
      const n = (rnd() + rnd() + rnd() - 1.5) / 1.5;
      const v = Math.max(0, n) * 255;
      img.data[i * 4] = v;
      img.data[i * 4 + 1] = v * 0.98;
      img.data[i * 4 + 2] = v * 0.94;
      img.data[i * 4 + 3] = 255;
    }
    g.putImageData(img, 0, 0);
    return c;
  });
  return tiles;
};

export const Grain: React.FC<{strength?: number}> = ({strength = 1}) => {
  const frame = useCurrentFrame();
  const {width: W, height: H} = useVideoConfig();
  const ref = useCanvas((ctx) => {
    const ts = getTiles();
    const k = Math.floor(random(`gk-${frame}`) * 4);
    const ox = Math.floor(random(`gx-${frame}`) * TILE);
    const oy = Math.floor(random(`gy-${frame}`) * TILE);
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = 0.05 * strength;
    for (let y = -oy; y < H; y += TILE) {
      for (let x = -ox; x < W; x += TILE) {
        ctx.drawImage(ts[k], x, y);
      }
    }
  });
  return <canvas ref={ref} width={W} height={H} style={{position: 'absolute', inset: 0}} />;
};

// ================= EP3 S28-S31 (92.42 - 115.23 s): "Cup... kenapa nggak bilang?" -> "Aku kan penonton pertama Kakak" -> Satria diam lama -> "Seratus ribu. Silver Play Button" =================
const silverBtn = (t, a) => { OVER.push(() => { const x = og.canvas.width, y = og.canvas.height, cx = x * 0.5, cy = y * 0.30 + Math.sin(t * 2) * 8, r = x * 0.2 * (0.8 + 0.2 * a); og.save(); og.globalAlpha = a; const gr = og.createLinearGradient(cx - r, cy - r, cx + r, cy + r); gr.addColorStop(0, '#f4f7fb'); gr.addColorStop(0.5, '#a9b4c2'); gr.addColorStop(1, '#e8eef6'); og.fillStyle = gr; og.beginPath(); og.roundRect(cx - r * 1.2, cy - r * 0.85, r * 2.4, r * 1.7, r * 0.18); og.fill(); og.strokeStyle = '#6b7684'; og.lineWidth = 6; og.stroke(); og.fillStyle = '#fff'; og.beginPath(); og.moveTo(cx - r * 0.3, cy - r * 0.42); og.lineTo(cx - r * 0.3, cy + r * 0.42); og.lineTo(cx + r * 0.5, cy); og.closePath(); og.fill(); og.restore(); }); };
scn({ id: 'tk3_s10', t0: 92.42, t1: 115.23, indoor: true, bounds: RBND, light: { inSun: 0.0, inHemi: 0.55, env: 0.6, ex: 0.88, sat: 0.3 },
  segs: [
    CU(sat, 92.42, 94.0, { hf: 0.9, fov: 30, ang: 0.8, fy: 0.5 }),
    CUU(94.0, 101.0, { hf: 0.9, fov: 30, ang: 0.3, fy: 0.32, push: true }),
    CU(sat, 101.0, 110.4, { hf: 0.9, fov: 32, ang: 0.8, fy: 0.32, push: true }),
    CU(sat, 110.4, 115.23, { hf: 0.9, fov: 30, ang: 0.8, fy: 0.5 }),
  ],
  perform(t) { hosp(t, { noPhone: true, ucup: t < 101 ? 'senang' : 'senang', sat: t < 94 ? 'sad' : t < 110.4 ? 'sad' : 'excited' }); if (t > 112.0) silverBtn(t, E3(112.0, 112.8, t) * (1 - E3(114.9, 115.2, t))); } });

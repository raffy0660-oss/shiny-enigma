// ================= EP3 S41-S45 (143.48 - 166.90 s): Satria iseng menggulir channel lagi -> berhenti di video "Ucup Diperebutin Tuan Buas sama Koh Wilim" -> play -> klip mimpi -> komentar teratas "Tuan Buas: kolabnya jadi kan?" -> layar menghitam =================
const sc13 = (t) => { if (t < 145.6) return 150 * (t - 143.5) * 1.0 + 40 * Math.sin(t * 3); const u = Math.max(0, Math.min(1, (t - 145.6) / (147.6 - 145.6))); return 313 + (1950 - 313) * (u * u * (3 - 2 * u)); };
const tamat = (g, W2, H2, t) => { const k = E3(166.35, 166.95, t); if (k <= 0) return; g.fillStyle = 'rgba(0,0,0,' + k + ')'; g.fillRect(0, 0, W2, H2); const a = E3(167.05, 167.7, t); if (a > 0) { g.globalAlpha = a; g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 ' + Math.round(W2 * 0.17) + 'px Montserrat, Oswald, sans-serif'; g.shadowColor = 'rgba(255,255,255,.35)'; g.shadowBlur = 24; g.fillText('TAMAT', W2 / 2, H2 / 2); g.globalAlpha = 1; g.shadowBlur = 0; } };
scn({ id: 'tk3_s13', t0: 143.48, t1: 168.9, indoor: true, bounds: RBND, light: { inSun: 0.0, inHemi: 0.55, env: 0.6, ex: 0.88, sat: 0.3 },
  segs: [{ kind: 'cu', t0: 143.48, t1: 168.9, dof: 0.0, maxblur: 0.002, keys: [K(143.48, V3(0, 0, 5), V3(0, 0, 0), 40, 'hold'), K(168.9, V3(0, 0, 5), V3(0, 0, 0), 40, 'hold')] }],
  perform(t) { hosp(t, { noPhone: true });
    if (t < 153.7) { const tap = t > 153.2 ? [0.5, 0.58, Math.min(1, (t - 153.2) / 0.5)] : null; ytInsert(t, { page: 'channel', scroll: sc13(t), subs: 100000, tap }); }
    else if (t < 161.75) ytInsert(t, { page: 'player', clipT: t - 153.7 });
    else ytInsert(t, { page: 'player', clipT: 7.99, comments: E3(161.75, 162.8, t), cmSet: 'b', after: tamat });
  } });

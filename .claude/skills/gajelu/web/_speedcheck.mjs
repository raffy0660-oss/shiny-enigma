import { checkSpeed } from './camtrack.js';
import { SEGS } from './cam20.js';
for (const s of SEGS) { const f = checkSpeed(s.keys, { maxTravel: 0.9, maxTurnDeg: 20, maxPushPct: 10 });
  const worst = f.reduce((m, x) => ({ travel: Math.max(m.travel, x.travel), turn: Math.max(m.turn, x.turn), push: Math.max(m.push, x.push) }), { travel: 0, turn: 0, push: 0 });
  console.log(s.name.padEnd(70), 'frames over limit:', f.length, 'worst', JSON.stringify(worst), f.length ? 'at ' + f[0].t + '..' + f[f.length - 1].t : ''); }

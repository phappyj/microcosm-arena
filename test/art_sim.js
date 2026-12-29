// node test/art_sim.js — computer vs computer duels: matches must end, terrain must crater,
// and a higher-level computer should beat a lower one more often. Also checks the 3 shells.
const A = require('../artillery.js');
function duel(seed, lv0, lv1) {
  const m = new A.Match({ seed, level: lv1 });
  let steps = 0;
  while (m.phase !== 'over' && m.turns < 60 && steps < 400000) {
    if (m.phase === 'aim') {
      const plan = m.aiPlan(m.turn, m.turn === 0 ? lv0 : lv1);
      m.current().weapon = plan.weapon; m.setAim(plan.angle, plan.power); m.fire();
    }
    m.step(); steps++;
  }
  return m;
}
let ended = 0, turns = [], wins = { low: 0, high: 0 }, solidBefore, solidAfter;
for (let s = 1; s <= 40; s++) {
  const m = duel(s, 1, 6);
  if (m.phase === 'over') ended++;
  turns.push(m.turns);
  if (m.winner === 1) wins.high++; else if (m.winner === 0) wins.low++;
}
console.log('lv1 (left) vs lv6 (right): ended', ended + '/40', 'avg shots', (turns.reduce((a, b) => a + b) / 40).toFixed(1), 'wins low/high', wins.low, wins.high);
let even = { left: 0, right: 0 };
for (let s = 1; s <= 40; s++) { const m = duel(100 + s, 3, 3); if (m.winner === 0) even.left++; else if (m.winner === 1) even.right++; }
console.log('lv3 vs lv3 wins left/right', even.left, even.right);
// first-shot accuracy of a level-1 computer (how far from the target its first shell lands)
const errs = [];
for (let s = 1; s <= 30; s++) { const m = new A.Match({ seed: s }); const p = m.aiPlan(1, 1); const r = m.predict(1, p.angle, p.power); errs.push(r.direct ? 0 : Math.hypot(r.x - m.units[0].x, r.y - m.units[0].y)); }
errs.sort((a, b) => a - b);
console.log('level-1 first shot miss distance median', Math.round(errs[15]), 'px');
// shells
const m = new A.Match({ seed: 9 });
const before = m.mask.reduce((a, b) => a + b, 0);
m.units[0].weapon = 'digger'; m.setAim(25, 55); m.fire();
let digged = false; while (m.phase === 'flying' || m.phase === 'settle') { m.step(); if (m.events.some(e => e.type === 'dig')) digged = true; }
console.log('digger bores then bursts:', digged, 'agar removed px', before - m.mask.reduce((a, b) => a + b, 0));
const m2 = new A.Match({ seed: 9 }); m2.units[0].weapon = 'split'; m2.setAim(55, 62); m2.fire();
let booms = 0, split = false; while (m2.phase === 'flying' || m2.phase === 'settle') { m2.step(); }
m2.events.forEach(e => { if (e.type === 'boom') booms++; if (e.type === 'split') split = true; });
console.log('split shot splits:', split, 'blasts', booms);
const m3 = new A.Match({ seed: 9 }); let walked = 0; for (let i = 0; i < 200; i++) if (m3.walk(1)) walked++;
console.log('walk stops when fuel runs out:', walked, '<=', A.FUEL);

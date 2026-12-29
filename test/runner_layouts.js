// node test/runner_layouts.js — for each stage, tries 16 layouts and picks the one whose
// "human-like" robot win rate is closest to the target, so difficulty rises step by step.
const R = require('../runner.js');
const TARGET = [null, 1.0, 0.95, 0.8, 0.9, 0.8, 0.75, 0.75, 0.65, 0.6, 0.55];
function gateValue(count, g, weapon) { if (g.op === 'wpn') return weapon >= 5 ? count : count * 1.35 + 5; return R.applyGate(count, g); }
function play(n, layout, kind, seed) {
  const g = new R.Game(n, { seed, layout, continues: kind === 'human' ? 1 : 0 });
  const rnd = R.rng(seed * 13 + 1); const choice = {};
  for (let s = 0; s < 60 * 120 && g.phase !== 'win' && g.phase !== 'fail'; s++) {
    const ahead = g.stage.items.filter(it => it.z > g.z - 5 && !(it.used || it.done));
    const gate = ahead.find(it => it.k === 'gates'), mob = ahead.find(it => it.k === 'mob' && it.n > 0);
    let tx = g.tx;
    if (gate) {
      if (choice[gate.z] === undefined) { const v = gate.gates.map(q => gateValue(g.count, q, g.weapon)); const best = v[0] >= v[1] ? 0 : 1; choice[gate.z] = kind === 'good' ? best : (rnd() < 0.8 ? best : 1 - best); }
      tx = choice[gate.z] === 0 ? -75 : 75;
    }
    if ((kind === 'good' || (mob && mob.z % 3 > 0.6)) && mob && (!gate || mob.z < gate.z) && mob.x1 - mob.x0 < 2 * R.LANE) tx = mob.x0 < 0 ? 75 : -75;
    g.setTarget(tx); g.step();
    if (g.phase === 'fail' && g.canContinue()) g.doContinue();
  }
  return g;
}
const layouts = [0], stars = [null];
for (let n = 1; n <= 10; n++) {
  let best = null;
  for (let v = 0; v < 16; v++) {
    const good = play(n, v, 'good', 1);
    if (good.phase !== 'win') continue;
    let w = 0; for (let s = 1; s <= 40; s++) if (play(n, v, 'human', s).phase === 'win') w++;
    const rate = w / 40, err = Math.abs(rate - TARGET[n]);
    if (!best || err < best.err) best = { v, rate, err, good: good.count };
  }
  layouts.push(best.v); stars.push([Math.max(5, Math.round(best.good * 0.12)), Math.max(10, Math.round(best.good * 0.4))]);
  console.log('stage', n, 'layout', best.v, 'human-like win', Math.round(best.rate * 100) + '%', 'target', TARGET[n] * 100 + '%', 'good robot keeps', best.good);
}
console.log('LAYOUT = ' + JSON.stringify(layouts));
console.log('STARS = ' + JSON.stringify(stars));

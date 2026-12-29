// node test/runner_balance.js [hard]  — plays every stage with three robot players.
// good: picks the better gate and dodges crowds it can dodge. ok: right gate 75% of the time, never dodges.
// random: picks a side at random. Shows remaining swarm (0 = lost) and the star cut-offs.
const R = require('../runner.js');
const hard = process.argv[2] === 'hard';
function gateValue(count, g, weapon) {
  if (g.op === 'wpn') return weapon >= 5 ? count : count * 1.35 + 5;
  return R.applyGate(count, g);
}
function play(n, kind, seed) {
  const g = new R.Game(n, { hard, seed, continues: kind === 'human' ? 1 : 0 });
  const rnd = R.rng(seed * 13 + 1);
  let choice = {};
  for (let s = 0; s < 60 * 120 && g.phase !== 'win' && g.phase !== 'fail'; s++) {
    const ahead = g.stage.items.filter(it => it.z > g.z - 5 && !(it.used || it.done));
    const gate = ahead.find(it => it.k === 'gates');
    const mob = ahead.find(it => it.k === 'mob' && it.n > 0);
    let tx = g.tx;
    if (gate) {
      if (choice[gate.z] === undefined) {
        const [a, b] = gate.gates.map(q => gateValue(g.count, q, g.weapon));
        const best = a >= b ? 0 : 1;
        if (kind === 'good') choice[gate.z] = best;
        else if (kind === 'ok' || kind === 'human') choice[gate.z] = rnd() < (kind === 'human' ? 0.8 : 0.75) ? best : 1 - best;
        else choice[gate.z] = rnd() < 0.5 ? 0 : 1;
      }
      tx = choice[gate.z] === 0 ? -75 : 75;
    }
    if ((kind === 'good' || (kind === 'human' && mob && (mob.z % 3) > 0.6)) && mob && (!gate || mob.z < gate.z) && mob.x1 - mob.x0 < 2 * R.LANE) {
      tx = mob.x0 < 0 ? 75 : -75;  // dodge to the other side
    }
    g.setTarget(tx);
    g.step();
    if (g.phase === 'fail' && g.canContinue()) g.doContinue();
  }
  return g;
}
console.log((hard ? 'HARD ' : '') + 'stage | good (stars, weapon, peak) | ok avg / win% | random avg / win% | star cut-offs | human-like (80% right gate, dodges most, 1 continue) win%');
for (let n = 1; n <= 10; n++) {
  const a = play(n, 'good', 1);
  const res = (kind) => { let sum = 0, w = 0; for (let s = 1; s <= 30; s++) { const g = play(n, kind, s); sum += g.count; if (g.phase === 'win') w++; } return (sum / 30).toFixed(0) + ' / ' + Math.round(w / 30 * 100) + '%'; };
  console.log(String(n).padStart(2), '|', a.phase === 'win' ? a.count + ' (' + a.stars + '*, wpn' + a.weapon + ', peak ' + a.peak + ', ' + a.t.toFixed(0) + 's)' : 'LOST at z ' + Math.round(a.z) + '/' + Math.round(a.stage.length),
    '|', res('ok'), '|', res('random'), '|', a.stage.stars.join('/') + ' est ' + a.stage.est, '|', res('human'));
}
// star cut-offs to paste into runner.js: 2 stars at 12% and 3 stars at 40% of the good robot's swarm
const cut = [null];
for (let n = 1; n <= 10; n++) { const g = play(n, 'good', 1); cut.push([Math.max(5, Math.round(g.count * 0.12)), Math.max(10, Math.round(g.count * 0.4))]); }
console.log('STARS = ' + JSON.stringify(cut));

// Robot players for the balance scripts.
// good: better gate (genes valued by the crowds coming up), dodges what it can.
// human: better gate 4 times in 5, dodges most crowds, uses its one continue.
// ok: better gate 3 times in 4, never dodges. random: random side.
// nogene: like good, but never takes a gene gate unless both sides are genes (shows what genes are worth).
const R = require('../runner.js');
function geneWorth(g, gene) {
  if (g.genes[gene] >= R.MAX_GENE) return g.count + 5;
  const ahead = g.stage.items.filter(it => it.k === 'mob' && !it.done && it.z > g.z).slice(0, 3);
  const helps = ahead.filter(m => R.COUNTER[m.kind] === gene).length;
  const boss = g.stage.boss ? 0.12 : 0;
  return g.count * (1.06 + 0.22 * helps + boss);
}
function value(g, gate, kind) {
  if (gate.op === 'gene') return kind === 'nogene' ? -1 : geneWorth(g, gate.v);
  return R.applyGate(g.count, gate);
}
function play(n, kind, seed, opts = {}) {
  const g = new R.Game(n, { hard: opts.hard, seed, layout: opts.layout, lastMix: opts.lastMix, continues: kind === 'human' ? 1 : 0 });
  const rnd = R.rng(seed * 13 + 1); const choice = {};
  for (let s = 0; s < 60 * 150 && g.phase !== 'win' && g.phase !== 'fail'; s++) {
    const ahead = g.stage.items.filter(it => it.z > g.z - 5 && !(it.used || it.done));
    const gate = ahead.find(it => it.k === 'gates'), mob = ahead.find(it => it.k === 'mob' && it.n > 0);
    let tx = g.tx;
    if (gate) {
      if (choice[gate.z] === undefined) {
        const v = gate.gates.map(q => value(g, q, kind));
        const best = v[0] >= v[1] ? 0 : 1;
        const p = kind === 'good' || kind === 'nogene' ? 1 : kind === 'human' ? 0.8 : kind === 'ok' ? 0.75 : 0.5;
        choice[gate.z] = rnd() < p ? best : 1 - best;
      }
      tx = choice[gate.z] === 0 ? -75 : 75;
    }
    const dodges = kind === 'good' || kind === 'nogene' || (kind === 'human' && Math.floor(mob ? mob.start : 0) % 3 !== 0);
    if (dodges && mob && (!gate || mob.z < gate.z) && mob.x1 - mob.x0 < 2 * R.LANE) tx = mob.x0 < 0 ? 75 : -75;
    g.setTarget(tx); g.step();
    if (g.phase === 'fail' && g.canContinue()) g.doContinue();
  }
  return g;
}
module.exports = { play, R };

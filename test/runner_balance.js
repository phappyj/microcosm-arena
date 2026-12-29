// node test/runner_balance.js [hard] — plays every stage with robot players (see test/bots.js).
const { play, R } = require('./bots.js');
const hard = process.argv[2] === 'hard';
const rate = (n, kind, o = {}) => { let w = 0; for (let s = 1; s <= 30; s++) if (play(n, kind, s, { hard, ...o }).phase === 'win') w++; return Math.round(w / 30 * 100) + '%'; };
console.log((hard ? 'HARD ' : '') + 'stage | good robot (left, stars, genes, seconds) | good without genes | human-like win | ok win | random win');
for (let n = 1; n <= 10; n++) {
  const a = play(n, 'good', 1, { hard }), ng = play(n, 'nogene', 1, { hard });
  const gs = 'L' + a.genes.legs + ' S' + a.genes.shell + ' P' + a.genes.poison;
  console.log(String(n).padStart(2), '|', a.phase === 'win' ? a.count + ' ' + a.stars + '* ' + gs + ' ' + a.t.toFixed(0) + 's' : 'LOST',
    '|', ng.phase === 'win' ? ng.count : 'LOST', '|', rate(n, 'human'), '|', rate(n, 'ok'), '|', rate(n, 'random'));
}
// bosses that adapt: the same good robot against each adapted boss
for (const n of [3, 6, 10]) {
  const out = ['none', 'legs', 'shell', 'poison'].map(k => {
    const mix = k === 'none' ? null : { legs: 0, shell: 0, poison: 0, [k]: 3 };
    const g = play(n, 'good', 1, { hard, lastMix: mix });
    return k + '→' + (g.stage.boss.adapt || '-') + ':' + (g.phase === 'win' ? g.count : 'LOST');
  });
  console.log('boss', n, out.join('  '));
}

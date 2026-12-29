// node test/runner_stars.js — star cut-offs from the human-like robot: among its wins,
// 2 stars at the 40th percentile of swarm left and 3 stars at the 80th. Prints STARS for runner.js.
const { play } = require('./bots.js');
const out = [null];
for (let n = 1; n <= 10; n++) {
  const left = [];
  for (let s = 1; s <= 60; s++) { const g = play(n, 'human', s); if (g.phase === 'win') left.push(g.count); }
  left.sort((a, b) => a - b);
  const q = (p) => left[Math.min(left.length - 1, Math.floor(p * left.length))] || 10;
  out.push([Math.max(5, q(0.4)), Math.max(10, q(0.8))]);
  console.log('stage', n, 'wins', left.length + '/60', 'swarm left min/median/max', left[0], q(0.5), left[left.length - 1]);
}
console.log('STARS = ' + JSON.stringify(out));

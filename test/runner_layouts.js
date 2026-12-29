// node test/runner_layouts.js — for each stage, tries 20 layouts and keeps one where the good robot wins,
// genes clearly help (good robot without genes keeps less), and the human-like robot's win rate is
// closest to the target, so difficulty rises step by step. Prints LAYOUT and STARS for runner.js.
const { play } = require('./bots.js');
const TARGET = [null, 1.0, 0.95, 0.8, 0.9, 0.8, 0.75, 0.75, 0.65, 0.6, 0.55];
const layouts = [0], stars = [null];
for (let n = 1; n <= 10; n++) {
  let best = null;
  for (let v = 0; v < 20; v++) {
    const good = play(n, 'good', 1, { layout: v });
    if (good.phase !== 'win') continue;
    const ng = play(n, 'nogene', 1, { layout: v });
    const geneGain = ng.phase === 'win' ? good.count / ng.count : 9;
    let w = 0; for (let s = 1; s <= 30; s++) if (play(n, 'human', s, { layout: v }).phase === 'win') w++;
    const rate = w / 30;
    const err = Math.abs(rate - TARGET[n]) + (n >= 2 && geneGain < 1.2 ? 0.25 : 0);
    if (!best || err < best.err) best = { v, rate, err, good: good.count, geneGain };
  }
  if (!best) { console.log('stage', n, 'NO LAYOUT WHERE THE GOOD ROBOT WINS'); layouts.push(0); stars.push([60, 200]); continue; }
  layouts.push(best.v); stars.push([Math.max(5, Math.round(best.good * 0.25)), Math.max(10, Math.round(best.good * 0.6))]);
  console.log('stage', n, 'layout', best.v, 'human-like win', Math.round(best.rate * 100) + '%', 'target', Math.round(TARGET[n] * 100) + '%',
    'good keeps', best.good, 'genes worth x' + (best.geneGain >= 9 ? 'inf (lost without)' : best.geneGain.toFixed(2)));
}
console.log('LAYOUT = ' + JSON.stringify(layouts));
console.log('STARS = ' + JSON.stringify(stars));

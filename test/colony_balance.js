// node test/balance.js  — checks that no species or stat spread wins almost always.
const S = require('../colony/sim.js');
const r = S.rng(12345);
const N = +process.argv[2] || 600;
const sp = {}, spread = {};
let draws = 0, t0 = Date.now(), lens = [];
for (let i = 0; i < N; i++) {
  const a = S.randomColony(r), b = S.randomColony(r);
  const bt = new S.Battle(a, b, Math.floor(r() * 1e9));
  const w = bt.runToEnd();
  lens.push(bt.t);
  if (w === -1) { draws++; continue; }
  const win = w === 0 ? a : b, lose = w === 0 ? b : a;
  for (const [c, res] of [[win, 1], [lose, 0]]) {
    sp[c.species] = sp[c.species] || [0, 0]; sp[c.species][0] += res; sp[c.species][1]++;
    const top = ['size', 'body', 'aggr'].sort((x, y) => c[y] - c[x])[0];
    spread[top] = spread[top] || [0, 0]; spread[top][0] += res; spread[top][1]++;
  }
}
const pct = ([w, n]) => (100 * w / n).toFixed(1) + '% of ' + n;
console.log('species win rate', Object.fromEntries(Object.entries(sp).map(([k, v]) => [k, pct(v)])));
console.log('main stat win rate', Object.fromEntries(Object.entries(spread).map(([k, v]) => [k, pct(v)])));
console.log('draws', draws, 'avg battle sec', (lens.reduce((a, b) => a + b) / lens.length).toFixed(1),
  'ran to 30s', lens.filter(x => x >= 29.99).length, 'ms', Date.now() - t0);
// determinism
const c1 = { species: 'zip', size: 5, body: 5, aggr: 5 }, c2 = { species: 'moss', size: 7, body: 3, aggr: 5 };
const x = new S.Battle(c1, c2, 42), y = new S.Battle(c1, c2, 42);
x.runToEnd(); y.runToEnd();
console.log('deterministic', JSON.stringify(x.stats()) === JSON.stringify(y.stats()));

// Plays every adventure stage many times with a computer stand-in for the player,
// to check each stage can be won, gets harder along the way, and ends in reasonable time.
var A = require('../artillery.js'), Q = require('../quests.js');
function duel(opts, playerLv, seedShift) {
  opts = Object.assign({}, opts, { seed: opts.seed + seedShift * 7919 });
  var m = new A.Match(opts), guard = 0;
  while (m.phase !== 'over' && guard++ < 400000) {
    if (m.phase === 'aim') {
      if (m.turns > 60) break;
      var side = m.turn;
      if (side === 1) { var mv = m.aiMove(1); for (var i = 0; i < Math.abs(mv); i++) m.walk(mv > 0 ? 1 : -1); }
      var p = m.aiPlan(side, side === 0 ? playerLv : null);
      var u = m.current(); u.weapon = p.weapon; m.setAim(p.angle, p.power); m.fire();
    }
    m.step(); m.events.length = 0; m.dirty.length = 0;
  }
  return m;
}
var p = Q.freshProgress(); p.shells = ['bounce', 'mega'];
var N = +process.argv[2] || 24, ok = true;
Q.STAGES.forEach(function (st) {
  var opts = Q.stageOptions(p, st.id), w = 0, shots = 0, ended = 0, acid = 0;
  for (var i = 0; i < N; i++) {
    var m = duel(opts, 4, i);
    if (m.phase === 'over') ended++;
    if (m.winner === 0) w++;
    shots += m.turns;
    if (m.acid && m.acid.y < 400) acid++;
  }
  console.log('stage', st.id, st.biome, 'player-stand-in wins', w + '/' + N, 'ended', ended + '/' + N, 'avg shots', (shots / N).toFixed(1), st.biome === 'marsh' ? 'acid passed y400 in ' + acid : '');
  if (ended < N * 0.9) ok = false;
});
var d = Q.pickDaily('2026-12-29'); console.log('daily', d.join(','), 'distinct kinds', new Set(d.map(function (id) { return Q.questById(id).kind; })).size === 3);
// progress rules
var pr = Q.freshProgress();
var out = Q.recordResult(pr, 1, { won: true, shots: 5, moved: 3, hp: 60, direct: 1, finish: 'spore', used: { spore: 5 } }, '2026-12-29');
console.log('stage 1 stars', out.stars.join(','), 'coins', out.coins, 'stage 2 open', Q.stageUnlocked(pr, 2), 'stage 3 open', Q.stageUnlocked(pr, 3));
var out3 = Q.recordResult(pr, 3, { won: true, shots: 6, moved: 0, hp: 70, direct: 0, finish: 'split', used: { split: 2 } }, '2026-12-29');
console.log('stage 3 unlocks', out3.unlocked, 'ammo', JSON.stringify(Q.myAmmo(pr)));
console.log('buy leaf with', pr.coins, 'coins:', Q.buySkin(pr, 'leaf'), 'left', pr.coins);

// new shells and land rules
(function () {
  var m = new A.Match({ seed: 5, biome: 'meadow', myAmmo: { bounce: 2, mega: 1 } }), bounces = 0, boom = null;
  m.units[0].weapon = 'bounce'; m.setAim(70, 55); m.fire();
  for (var i = 0; i < 6000 && m.phase === 'flying'; i++) { m.step(); m.events.forEach(function (e) { if (e.type === 'bounce') bounces++; if (e.type === 'boom') boom = e; }); m.events.length = 0; }
  console.log('bouncer bounces then bursts:', bounces, 'bounces,', boom ? 'burst r' + boom.r : 'no burst');
  if (!(bounces >= 1 && boom)) ok = false;
  var c = new A.Match({ seed: 505, biome: 'crystal' }), hardBefore = 0, hardAfter = 0, k;
  for (k = 0; k < c.mask.length; k++) if (c.mask[k] === 2) hardBefore++;
  for (k = 0; k < 40; k++) A.carve(c.mask, 300, 150 + k * 6, 40);
  for (k = 0; k < c.mask.length; k++) if (c.mask[k] === 2) hardAfter++;
  console.log('crystal survives blasts:', hardBefore, '->', hardAfter);
  if (!(hardBefore > 500 && hardAfter === hardBefore)) ok = false;
  var s = new A.Match(Q.stageOptions(Q.freshProgress(), 9)); s.acid.y = 0; s.units[0].weapon = 'spore'; s.setAim(80, 20); s.fire();
  var hpBefore = s.units[0].hp, acidHit = false;
  for (i = 0; i < 6000 && s.phase !== 'aim' || i === 0; i++) { s.step(); s.events.forEach(function (e) { if (e.type === 'acid') acidHit = true; }); s.events.length = 0; if (s.phase === 'over') break; }
  console.log('acid burns who stands in it:', acidHit, hpBefore, '->', s.units[0].hp);
  if (!acidHit) ok = false;
})();
process.exit(ok ? 0 : 1);

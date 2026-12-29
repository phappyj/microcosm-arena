/* MICROCOSM 진화 런너 — game rules only (no drawing), so the same code runs in the page and in tests.
   World: x from -LANE to +LANE (left/right), z grows forward. The swarm runs forward by itself;
   the player drags left/right through gates. Gates add numbers or genes:
     legs   (빠른 다리): faster sideways, faster shooting, strikes first when crowds meet
     shell  (단단한 껍질): loses fewer cells in clashes and to boss slams, a little slower sideways
     poison (독): every hit poisons; poisoned crowds and bosses keep losing health
   Rival crowds come in kinds, each beaten best by one gene:
     spike (가시떼) costs about twice as many cells in a clash -> shell;
     armor (갑각떼) takes almost nothing from bullets -> poison (poison ignores the armor);
     rush (질주떼) charges at you and hits hard -> legs (fast legs strike first).  plain crowds have no trick.
   Adapted bosses: acid (melts shells), antitoxin (poison stops working), web (catches fast legs).
   Bosses adapt to the gene the player used most in their previous run. */
(function (root) {
  'use strict';

  var LANE = 150, SPEED = 230, MOVE = 650, DT = 1 / 60, ROW_GAP = 270;
  var BULLET_SPEED = 760, BULLET_RANGE = 620, MAX_COUNT = 9999, MAX_GENE = 3, BOSS_STOP = 230;
  var GENES = ['legs', 'shell', 'poison'];
  var COUNTER = { spike: 'shell', armor: 'poison', rush: 'legs' };   // crowd kind -> the gene that beats it
  // How a boss adapts to the gene you leaned on last time.
  var ADAPT = { shell: 'acid', poison: 'antitoxin', legs: 'web' };

  function rng(seed) {
    var t = seed >>> 0;
    return function () {
      t += 0x6D2B79F5;
      var r = Math.imul(t ^ (t >>> 15), 1 | t);
      r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
      return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
    };
  }

  // secs: about how long an average swarm needs to beat it; loss: share of that swarm it takes.
  var BOSSES = {
    3: { id: 'sporeking', secs: 9, loss: 0.45, every: 2.2 },
    6: { id: 'slimelord', secs: 10, loss: 0.40, every: 2.0 },
    10: { id: 'abysscore', secs: 11, loss: 0.40, every: 1.8 }
  };

  var NUM_PAIRS = [
    [['add', 10], ['add', -5]],
    [['add', 10], ['mul', 2]],
    [['mul', 2], ['add', -5]],
    [['add', 15], ['add', -10]],
    [['mul', 2], ['div', 2]],
    [['add', 20], ['add', 10]],
    [['mul', 2], ['add', -10]],
    [['add', 25], ['div', 2]],
    [['mul', 2], ['add', -15]],
    [['add', -5], ['add', 30]]
  ];
  // Which crowd kinds each stage uses (new kinds are introduced one at a time).
  var KINDS = [null, ['plain'], ['plain', 'spike'], ['spike', 'plain'], ['armor', 'plain', 'spike'], ['rush', 'plain', 'armor'],
    ['spike', 'armor', 'rush'], ['armor', 'rush', 'spike'], ['rush', 'spike', 'armor'], ['spike', 'armor', 'rush'], ['armor', 'rush', 'spike']];
  var KIND_MUL = { plain: 1, spike: 1, armor: 1, rush: 1 };

  function gateRow(z, a, b) {
    return {
      k: 'gates', z: z, used: false,
      gates: [
        { x0: -LANE, x1: 0, op: a[0], v: a[1], hits: 0 },
        { x0: 0, x1: LANE, op: b[0], v: b[1], hits: 0 }
      ]
    };
  }

  // Each stage: 1..10. Crowd sizes follow "est", the swarm of a player who takes the better
  // gate 3 times in 4, so a player who keeps picking the worse gate falls behind.
  function buildStage(n, hard, variant, lastMix) {
    var r = rng(1000 + n * 7919 + (variant == null ? LAYOUT[n] : variant) * 104729);
    var rows = 5 + n, items = [], z = 420;
    var hardMul = hard ? 1.35 : 1;
    var frac = [0, 0.30, 0.36, 0.42, 0.48, 0.52, 0.50, 0.62, 0.68, 0.74, 0.80][n];
    var est = 20;
    var kinds = KINDS[n];
    // plan crowd kinds first, so gene gates can show up before the crowds they help with
    var plan = [];
    for (var i = 0; i < rows; i++) plan.push(kinds[Math.floor(r() * kinds.length)]);

    for (i = 0; i < rows; i++) {
      var row;
      var upcoming = plan[Math.min(rows - 1, i + 1)];
      var geneRow = n === 1 ? (i === 1 || i === 3) : (i % 2 === 1 || (i === 0 && n >= 4));
      if (geneRow) {
        var want = COUNTER[upcoming] || GENES[Math.floor(r() * 3)];
        var other = r() < 0.5 ? ['gene', GENES[(GENES.indexOf(want) + 1 + Math.floor(r() * 2)) % 3]] : NUM_PAIRS[Math.floor(r() * 3)][Math.floor(r() * 2)];
        row = r() < 0.5 ? gateRow(z, ['gene', want], other) : gateRow(z, other, ['gene', want]);
      } else {
        var p = NUM_PAIRS[Math.min(NUM_PAIRS.length - 1, Math.floor(r() * (4 + n * 0.6)))];
        row = r() < 0.5 ? gateRow(z, p[0], p[1]) : gateRow(z, p[1], p[0]);
      }
      items.push(row);
      var o1 = applyGate(est, row.gates[0]), o2 = applyGate(est, row.gates[1]);
      est = Math.max(o1, o2) * 0.75 + Math.min(o1, o2) * 0.25;

      if (i >= 1) {
        var kind = plan[i];
        var size = Math.max(3, Math.round(est * frac * KIND_MUL[kind] * (0.85 + r() * 0.3) * hardMul));
        var full = r() < 0.45 + n * 0.03;
        var left = r() < 0.5;
        items.push({
          k: 'mob', kind: kind, z: z + ROW_GAP * 0.55, n: size, hp: size, start: size, tox: 0,
          x0: full ? -LANE : (left ? -LANE : 0), x1: full ? LANE : (left ? 0 : LANE), done: false
        });
        if (full) est = Math.max(10, est - size * 0.5);
      }
      z += ROW_GAP;
    }

    var boss = null, end;
    if (BOSSES[n]) {
      var b = BOSSES[n];
      var rate = 9, dmg = 0.6 + 0.18 * Math.sqrt(est * 2.2);
      var hp = Math.round(rate * dmg * b.secs * hardMul);
      var slams = b.secs / b.every;
      boss = {
        id: b.id, z: z + 380, hp: hp, max: hp, tox: 0,
        atk: Math.max(2, Math.round(est * b.loss / slams * hardMul)), every: b.every, t: b.every, warn: 0,
        adapt: adaptFrom(lastMix)
      };
      end = boss.z - BOSS_STOP;
      est = est * (1 - b.loss);
    } else {
      var lk = kinds[Math.floor(r() * kinds.length)];
      var last = Math.max(5, Math.round(est * (frac + 0.1) * KIND_MUL[lk] * hardMul));
      items.push({ k: 'mob', kind: lk, z: z + 180, n: last, hp: last, start: last, tox: 0, x0: -LANE, x1: LANE, done: false, final: true });
      end = z + 380;
      est = est - last * 0.5;
    }
    return {
      n: n, hard: !!hard, items: items, boss: boss, length: end, est: Math.round(Math.max(10, est)),
      stars: STARS[n].map(function (v) { return Math.round(v * (hard ? 0.75 : 1)); })
    };
  }

  // The gene used most last run (ties and empty runs give no adaptation).
  function adaptFrom(mix) {
    if (!mix) return null;
    var best = null, top = 0, tie = false;
    GENES.forEach(function (g) {
      var v = mix[g] || 0;
      if (v > top) { top = v; best = g; tie = false; } else if (v === top && v > 0) tie = true;
    });
    return best && !tie ? ADAPT[best] : null;
  }

  // Layout per stage (picked with test/runner_layouts.js) and star cut-offs for 2 and 3 stars
  // (test/runner_stars.js: 40th and 80th percentile of what a human-like robot keeps; hard mode 75%).
  var LAYOUT = [0, 0, 0, 1, 9, 9, 0, 13, 4, 2, 1];
  var STARS = [null, [70, 170], [76, 147], [44, 190], [44, 123], [19, 34], [26, 72], [43, 68], [54, 79], [78, 161], [89, 109]];

  function applyGate(count, g) {
    if (g.op === 'add') return count + g.v;
    if (g.op === 'mul') return count * g.v;
    if (g.op === 'div') return Math.floor(count / g.v);
    return count;
  }

  // ---------- one run ----------
  function Game(n, opts) {
    opts = opts || {};
    this.stage = buildStage(n, opts.hard, opts.layout, opts.lastMix);
    this.n = n;
    this.x = 0; this.tx = 0; this.z = 0;
    this.count = 20;
    this.genes = { legs: 0, shell: 0, poison: 0 };
    this.bullets = [];
    this.fire = 0;
    this.lossAcc = 0;
    this.phase = 'run';
    this.fightWith = null;
    this.t = 0;
    this.continues = opts.continues == null ? 1 : opts.continues;
    this.events = [];
    this.r = rng(opts.seed || (n * 31 + 7));
    this.peak = this.count;
  }

  Game.prototype.spread = function () { return Math.min(64, 8 + Math.sqrt(this.count) * 3.1); };
  Game.prototype.setTarget = function (x) { this.tx = Math.max(-LANE + 8, Math.min(LANE - 8, x)); };
  Game.prototype.emit = function (e) { this.events.push(e); };

  Game.prototype.sideSpeed = function () { return MOVE * (1 + 0.3 * this.genes.legs) * (1 - 0.08 * this.genes.shell); };
  Game.prototype.firepower = function () {
    var b = this.stage.boss, web = b && b.adapt === 'web' && this.phase === 'boss';
    return { rate: 9 * (1 + (web ? 0 : 0.18 * this.genes.legs)), dmg: 0.6 + 0.18 * Math.sqrt(this.count) };
  };
  // share of losses that get through the shell
  Game.prototype.shellCut = function (vsBoss) {
    var b = this.stage.boss;
    if (vsBoss && b && b.adapt === 'acid') return 1;
    return 1 - 0.28 * this.genes.shell;
  };

  Game.prototype.step = function () {
    if (this.phase === 'win' || this.phase === 'fail') return;
    var dt = DT, i, it, items = this.stage.items;
    this.t += dt;

    var dx = this.tx - this.x, mv = this.sideSpeed() * dt;
    this.x += Math.abs(dx) < mv ? dx : (dx > 0 ? mv : -mv);

    if (this.phase === 'run') this.z += SPEED * dt;
    if (this.stage.boss && this.phase === 'run' && this.z >= this.stage.length) {
      this.z = this.stage.length; this.phase = 'boss'; this.emit({ type: 'boss', adapt: this.stage.boss.adapt });
    }

    for (i = 0; i < items.length; i++) {
      it = items[i];
      if (it.k !== 'mob' || it.done || it.n <= 0) continue;
      // rushers charge once you are close
      if (it.kind === 'rush' && this.phase === 'run') {
        var gap = it.z - this.z;
        if (gap > 0 && gap < 650) it.z -= 230 * dt;
      }
      // poison keeps eating a crowd
      if (it.tox > 0) {
        it.hp -= it.tox * (1 + 0.07 * it.start) * dt;
        it.n = Math.max(0, Math.ceil(it.hp));
        if (it.n <= 0) { it.done = true; this.emit({ type: 'mobDown', it: it }); if (this.fightWith === it) this.endFight(); }
      }
    }
    var boss = this.stage.boss;
    if (boss && boss.tox > 0 && boss.hp > 0) {
      boss.hp -= boss.tox * dt;
      if (boss.hp <= 0) { boss.hp = 0; this.win(); return; }
    }

    this.shoot(dt);
    this.moveBullets(dt);
    if (this.phase === 'win') return;

    for (i = 0; i < items.length; i++) {
      it = items[i];
      if (it.k === 'gates' && !it.used && this.z >= it.z) {
        it.used = true;
        var g = this.x < 0 ? it.gates[0] : it.gates[1];
        var before = this.count;
        if (g.op === 'gene') {
          if (this.genes[g.v] < MAX_GENE) { this.genes[g.v]++; this.emit({ type: 'gene', gene: g.v, level: this.genes[g.v] }); }
          else { this.count = Math.min(MAX_COUNT, this.count + 5); this.emit({ type: 'gate', g: g, good: true, diff: 5 }); }
        } else {
          this.count = Math.max(0, Math.min(MAX_COUNT, applyGate(this.count, g)));
          this.emit({ type: 'gate', g: g, good: this.count >= before, diff: this.count - before });
        }
        if (this.count <= 0) return this.lose(null);
      }
      if (it.k === 'mob' && !it.done && it.n > 0 && this.phase === 'run' && this.z >= it.z - 14) {
        if (this.x + this.spread() * 0.5 > it.x0 && this.x - this.spread() * 0.5 < it.x1) this.startFight(it);
        else it.done = true;
      }
    }

    if (this.phase === 'fight') this.fight();
    if (this.phase === 'boss') this.bossTick(dt);
    if (this.count > this.peak) this.peak = this.count;
    if (!this.stage.boss && this.phase === 'run' && this.z >= this.stage.length) this.win();
  };

  Game.prototype.startFight = function (m) {
    this.phase = 'fight'; this.fightWith = m;
    // fast legs strike first: a share of the crowd falls before the clash (double against rushers)
    var first = Math.floor(m.n * Math.min(0.9, 0.08 * this.genes.legs * (m.kind === 'rush' ? 3.5 : 1)));
    if (first > 0) { m.n -= first; m.hp = m.n; this.emit({ type: 'firstStrike', n: first }); }
    this.emit({ type: 'clash', n: m.n, kind: m.kind });
    if (m.n <= 0) this.endFight();
  };

  Game.prototype.endFight = function () {
    if (this.fightWith) this.fightWith.done = true;
    this.fightWith = null;
    if (this.phase === 'fight') { this.phase = 'run'; this.emit({ type: 'fightWon' }); }
  };

  Game.prototype.fight = function () {
    var m = this.fightWith;
    if (!m) { this.phase = 'run'; return; }
    var k = Math.max(1, Math.round(Math.min(this.count, m.n) * 0.09));
    k = Math.min(k, m.n);
    var hurt = k * (m.kind === 'spike' ? 2.2 : m.kind === 'rush' ? 1.6 : 1) * this.shellCut(false);
    this.lossAcc += hurt;
    var lost = Math.min(this.count, Math.floor(this.lossAcc));
    this.lossAcc -= lost;
    this.count -= lost; m.n -= k; m.hp = m.n;
    if (this.count <= 0) return this.lose(m);
    if (m.n <= 0) this.endFight();
  };

  Game.prototype.shoot = function (dt) {
    if (this.count <= 0 || this.phase === 'fight') return;
    var f = this.firepower();
    this.fire += dt * f.rate;
    while (this.fire >= 1) {
      this.fire -= 1;
      var s = this.spread();
      this.bullets.push({ x: this.x + (this.r() - 0.5) * s * 1.4, z: this.z + 20, d: 0, dmg: f.dmg });
    }
  };

  Game.prototype.moveBullets = function (dt) {
    var items = this.stage.items, boss = this.stage.boss, P = this.genes.poison;
    for (var b = this.bullets.length - 1; b >= 0; b--) {
      var bu = this.bullets[b], step = BULLET_SPEED * dt, hit = false;
      var z0 = bu.z, z1 = bu.z + step;
      for (var i = 0; i < items.length && !hit; i++) {
        var it = items[i];
        if (it.z < z0 || it.z > z1) continue;
        if (it.k === 'gates' && !it.used) {
          var g = bu.x < 0 ? it.gates[0] : it.gates[1];
          if (g.op === 'add') {
            g.hits++;
            if (g.hits % 3 === 0 && g.v < 40) { g.v++; this.emit({ type: 'gateUp', g: g }); }
          }
          hit = true;
        } else if (it.k === 'mob' && !it.done && it.n > 0 && bu.x > it.x0 && bu.x < it.x1) {
          it.hp -= bu.dmg * (it.kind === 'armor' ? 0.15 : 1);
          if (P > it.tox) it.tox = P;
          it.n = Math.max(0, Math.ceil(it.hp));
          if (it.n <= 0) { it.done = true; this.emit({ type: 'mobDown', it: it }); }
          hit = true;
        }
      }
      if (!hit && boss && boss.hp > 0 && z1 >= boss.z - 40) {
        boss.hp -= bu.dmg * (boss.adapt === 'antitoxin' ? 0.75 : 1);
        // poison builds up to a steady drain
        var tox = bu.dmg * 9 * 0.22 * P * (boss.adapt === 'antitoxin' ? 0 : 1);
        if (tox > boss.tox) boss.tox = tox;
        this.emit({ type: 'bossHit' });
        if (boss.hp <= 0) { boss.hp = 0; this.win(); }
        hit = true;
      }
      bu.z = z1; bu.d += step;
      if (hit || bu.d > BULLET_RANGE) this.bullets.splice(b, 1);
    }
  };

  Game.prototype.bossTick = function (dt) {
    var b = this.stage.boss;
    if (b.hp <= 0) return;
    b.t -= dt;
    if (b.t <= 0.7 && !b.warn) { b.warn = 1; this.emit({ type: 'bossWarn' }); }
    if (b.t <= 0) {
      b.t = b.every; b.warn = 0;
      var atk = b.atk * (b.adapt === 'web' ? 1.5 : b.adapt === 'acid' ? 1.4 : 1);
      var loss = Math.min(this.count, Math.round(atk * this.shellCut(true)));
      this.count -= loss;
      this.emit({ type: 'bossSlam', loss: loss });
      if (this.count <= 0) this.lose(null);
    }
  };

  Game.prototype.win = function () {
    if (this.phase === 'win') return;
    this.phase = 'win';
    var s = this.stage.stars;
    this.stars = this.count >= s[1] ? 3 : this.count >= s[0] ? 2 : 1;
    this.emit({ type: 'win', stars: this.stars });
  };

  Game.prototype.lose = function (by) {
    this.count = 0; this.phase = 'fail'; this.lostTo = by;
    this.emit({ type: 'fail' });
  };

  Game.prototype.canContinue = function () { return this.phase === 'fail' && this.continues > 0; };
  Game.prototype.doContinue = function () {
    if (!this.canContinue()) return false;
    this.continues--;
    this.count = 20;
    if (this.lostTo) { this.lostTo.done = true; this.lostTo.n = 0; this.lostTo = null; }
    this.fightWith = null;
    this.phase = this.stage.boss && this.z >= this.stage.length ? 'boss' : 'run';
    if (this.stage.boss) { this.stage.boss.t = this.stage.boss.every; this.stage.boss.warn = 0; }
    this.emit({ type: 'continue' });
    return true;
  };

  var api = {
    LANE: LANE, SPEED: SPEED, DT: DT, BULLET_RANGE: BULLET_RANGE, BOSS_STOP: BOSS_STOP, MAX_GENE: MAX_GENE,
    STAGES: 10, FREE_STAGES: 5, BOSSES: BOSSES, STARS: STARS, LAYOUT: LAYOUT, GENES: GENES, COUNTER: COUNTER, ADAPT: ADAPT,
    rng: rng, buildStage: buildStage, applyGate: applyGate, adaptFrom: adaptFrom, Game: Game
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Runner = api;
})(this);

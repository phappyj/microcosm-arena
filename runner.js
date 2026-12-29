/* MICROCOSM 스웜 러너 — game rules only (no drawing), so the same code runs in the page and in tests.
   World: x from -LANE to +LANE (left/right), z grows forward. The swarm runs forward by itself;
   the player only drags left/right. */
(function (root) {
  'use strict';

  var LANE = 150;          // half width of the track
  var SPEED = 230;         // forward speed, units per second
  var MOVE = 700;          // sideways speed toward the finger
  var DT = 1 / 60;
  var ROW_GAP = 270;       // distance between gate rows
  var BULLET_SPEED = 760;
  var BULLET_RANGE = 620;
  var MAX_COUNT = 9999;
  var MAX_WEAPON = 5;
  var BOSS_STOP = 230;     // swarm stops this far in front of a boss

  function rng(seed) {
    var t = seed >>> 0;
    return function () {
      t += 0x6D2B79F5;
      var r = Math.imul(t ^ (t >>> 15), 1 | t);
      r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
      return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
    };
  }

  // ---------- stages ----------
  // Bosses are original MICROCOSM creatures.
  // secs: about how long a strong swarm needs to beat it; loss: share of that swarm it takes.
  var BOSSES = {
    3: { id: 'sporeking', secs: 9, loss: 0.45, every: 2.2 },
    6: { id: 'slimelord', secs: 10, loss: 0.36, every: 2.0 },
    10: { id: 'abysscore', secs: 12, loss: 0.5, every: 1.8 }
  };

  // Gate pairs: [left, right]. Good and bad are mixed so the choice matters.
  var PAIRS = [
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

  // Each stage: 1..10. Returns a fresh list of things on the track.
  // Crowd sizes follow "est", the swarm of a player who takes the better gate 3 times in 4,
  // so a player who keeps picking the worse gate falls behind and starts losing to the crowds.
  function buildStage(n, hard, variant) {
    var r = rng(1000 + n * 7919 + (variant == null ? LAYOUT[n] : variant) * 104729);
    var rows = 5 + n;
    var items = [];
    var z = 420;
    var hardMul = hard ? 1.6 : 1;
    var frac = [0, 0.27, 0.31, 0.36, 0.40, 0.38, 0.33, 0.50, 0.56, 0.61, 0.66][n]; // crowd size vs an average player's swarm
    var est = 20, wpn = 1;
    var weaponRows = { 1: true };
    weaponRows[Math.max(3, rows - 3)] = true;

    for (var i = 0; i < rows; i++) {
      var g;
      if (weaponRows[i]) {
        var other = PAIRS[Math.floor(r() * 3)][Math.floor(r() * 2)];
        g = r() < 0.5 ? [['wpn', 1], other] : [other, ['wpn', 1]];
      } else {
        var p = PAIRS[Math.min(PAIRS.length - 1, Math.floor(r() * (4 + n * 0.6)))];
        g = r() < 0.5 ? [p[0], p[1]] : [p[1], p[0]];
      }
      var row = {
        k: 'gates', z: z, used: false,
        gates: [
          { x0: -LANE, x1: 0, op: g[0][0], v: g[0][1], hits: 0 },
          { x0: 0, x1: LANE, op: g[1][0], v: g[1][1], hits: 0 }
        ]
      };
      items.push(row);
      var hasW = row.gates[0].op === 'wpn' || row.gates[1].op === 'wpn';
      if (hasW) { wpn = Math.min(MAX_WEAPON, wpn + 1); }
      else {
        var o1 = applyGate(est, row.gates[0]), o2 = applyGate(est, row.gates[1]);
        est = Math.max(o1, o2) * 0.75 + Math.min(o1, o2) * 0.25;
      }

      if (i >= 1) {
        var size = Math.max(3, Math.round(est * frac * (0.85 + r() * 0.3) * hardMul));
        var full = r() < 0.45 + n * 0.03;           // full width = can't dodge
        var left = r() < 0.5;
        items.push({
          k: 'mob', z: z + ROW_GAP * 0.55, n: size, hp: size, start: size,
          x0: full ? -LANE : (left ? -LANE : 0), x1: full ? LANE : (left ? 0 : LANE), done: false
        });
        if (full) est = Math.max(10, est - size * 0.5);
      }
      z += ROW_GAP;
    }

    var boss = null, end;
    if (BOSSES[n]) {
      var b = BOSSES[n];
      var rate = 6 + wpn * 2, dmg = (0.6 + 0.18 * Math.sqrt(est * 2.2)) * (1 + 0.35 * (wpn - 1));
      var hp = Math.round(rate * dmg * b.secs * hardMul);
      var slams = b.secs / b.every;
      boss = { id: b.id, z: z + 380, hp: hp, max: hp, atk: Math.max(2, Math.round(est * b.loss / slams * hardMul)), every: b.every, t: b.every, warn: 0 };
      end = boss.z - BOSS_STOP;
      est = est * (1 - b.loss);
    } else {
      var last = Math.max(5, Math.round(est * (frac + 0.1) * hardMul));
      items.push({ k: 'mob', z: z + 180, n: last, hp: last, start: last, x0: -LANE, x1: LANE, done: false, final: true });
      end = z + 380;
      est = est - last * 0.5;
    }
    est = Math.max(10, est);
    return {
      n: n, hard: !!hard, items: items, boss: boss, length: end, est: Math.round(est),
      stars: STARS[n].map(function (v) { return Math.round(v * (hard ? 0.75 : 1)); })
    };
  }

  // Which layout each stage uses (picked with test/runner_layouts.js so difficulty rises step by step).
  var LAYOUT = [0, 0, 8, 5, 6, 4, 4, 10, 0, 0, 7];

  // Swarm left at the end for 2 and 3 stars: 12% and 40% of what a strong robot player keeps
  // (printed by test/runner_balance.js; hard mode uses 75% of these).
  var STARS = [null, [79, 265], [150, 499], [81, 270], [125, 417], [154, 512], [240, 802], [331, 1104], [342, 1139], [317, 1058], [66, 221]];

  // ---------- one run ----------
  function Game(n, opts) {
    opts = opts || {};
    this.stage = buildStage(n, opts.hard, opts.layout);
    this.n = n;
    this.x = 0; this.tx = 0; this.z = 0;
    this.count = 20;
    this.weapon = 1;
    this.bullets = [];
    this.fire = 0;
    this.phase = 'run';         // run | fight | boss | win | fail
    this.fightWith = null;
    this.t = 0;
    this.continues = opts.continues == null ? 1 : opts.continues;
    this.events = [];           // for drawing: {type, ...}
    this.r = rng(opts.seed || (n * 31 + 7));
    this.peak = this.count;
  }

  Game.prototype.spread = function () { return Math.min(64, 8 + Math.sqrt(this.count) * 3.1); };
  Game.prototype.setTarget = function (x) { this.tx = Math.max(-LANE + 8, Math.min(LANE - 8, x)); };
  Game.prototype.emit = function (e) { this.events.push(e); };

  function applyGate(count, g) {
    if (g.op === 'add') return count + g.v;
    if (g.op === 'mul') return count * g.v;
    if (g.op === 'div') return Math.floor(count / g.v);
    return count;
  }

  Game.prototype.step = function () {
    if (this.phase === 'win' || this.phase === 'fail') return;
    var dt = DT, i, it;
    this.t += dt;

    // sideways
    var dx = this.tx - this.x, mv = MOVE * dt;
    this.x += Math.abs(dx) < mv ? dx : (dx > 0 ? mv : -mv);

    // forward
    if (this.phase === 'run') this.z += SPEED * dt;
    if (this.stage.boss && this.phase === 'run' && this.z >= this.stage.length) {
      this.z = this.stage.length; this.phase = 'boss'; this.emit({ type: 'boss' });
    }

    this.shoot(dt);
    this.moveBullets(dt);

    var items = this.stage.items;
    for (i = 0; i < items.length; i++) {
      it = items[i];
      if (it.k === 'gates' && !it.used && this.z >= it.z) {
        it.used = true;
        var g = this.x < 0 ? it.gates[0] : it.gates[1];
        var before = this.count;
        if (g.op === 'wpn') {
          if (this.weapon < MAX_WEAPON) this.weapon++;
          this.emit({ type: 'gate', g: g, good: true, text: 'wpn' });
        } else {
          this.count = Math.max(0, Math.min(MAX_COUNT, applyGate(this.count, g)));
          this.emit({ type: 'gate', g: g, good: this.count >= before, diff: this.count - before });
        }
        if (this.count <= 0) return this.lose(null);
      }
      if (it.k === 'mob' && !it.done && it.n > 0 && this.phase === 'run' && this.z >= it.z - 14) {
        if (this.x + this.spread() * 0.5 > it.x0 && this.x - this.spread() * 0.5 < it.x1) {
          this.phase = 'fight'; this.fightWith = it; this.emit({ type: 'clash', n: it.n });
        } else it.done = true;   // dodged
      }
    }

    if (this.phase === 'fight') this.fight();
    if (this.phase === 'boss') this.bossTick(dt);

    if (this.count > this.peak) this.peak = this.count;
    if (!this.stage.boss && this.phase === 'run' && this.z >= this.stage.length) this.win();
  };

  Game.prototype.firepower = function () {
    return { rate: 6 + this.weapon * 2, dmg: (0.6 + 0.18 * Math.sqrt(this.count)) * (1 + 0.35 * (this.weapon - 1)) };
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
    var items = this.stage.items, boss = this.stage.boss;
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
          it.hp -= bu.dmg;
          it.n = Math.max(0, Math.ceil(it.hp));
          if (it.n <= 0) { it.done = true; this.emit({ type: 'mobDown', it: it }); }
          hit = true;
        }
      }
      if (!hit && boss && boss.hp > 0 && z1 >= boss.z - 40) {
        boss.hp -= bu.dmg;
        this.emit({ type: 'bossHit' });
        if (boss.hp <= 0) { boss.hp = 0; this.win(); }
        hit = true;
      }
      bu.z = z1; bu.d += step;
      if (hit || bu.d > BULLET_RANGE) this.bullets.splice(b, 1);
    }
  };

  Game.prototype.fight = function () {
    var m = this.fightWith;
    var k = Math.max(1, Math.round(Math.min(this.count, m.n) * 0.09));
    k = Math.min(k, this.count, m.n);
    this.count -= k; m.n -= k; m.hp = m.n;
    if (m.n <= 0) {
      m.done = true; this.phase = 'run'; this.fightWith = null;
      this.emit({ type: 'fightWon' });
      if (this.count <= 0) return this.lose(m);
    } else if (this.count <= 0) {
      this.lose(m);
    }
  };

  Game.prototype.bossTick = function (dt) {
    var b = this.stage.boss;
    if (b.hp <= 0) return;
    b.t -= dt;
    if (b.t <= 0.7 && !b.warn) { b.warn = 1; this.emit({ type: 'bossWarn' }); }
    if (b.t <= 0) {
      b.t = b.every; b.warn = 0;
      var loss = Math.min(this.count, b.atk);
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

  // One continue per run: back to 20, the crowd that beat you is gone, boss keeps its health.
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
    LANE: LANE, SPEED: SPEED, DT: DT, BULLET_RANGE: BULLET_RANGE, BOSS_STOP: BOSS_STOP,
    STAGES: 10, FREE_STAGES: 5, BOSSES: BOSSES, STARS: STARS, LAYOUT: LAYOUT,
    rng: rng, buildStage: buildStage, applyGate: applyGate, Game: Game
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Runner = api;
})(this);

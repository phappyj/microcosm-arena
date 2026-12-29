/* MICROCOSM 군단 대결 — battle simulation (pure logic, no drawing).
   Same seed + same colonies = same battle, so shared links replay exactly. */
(function (root) {
  'use strict';

  var W = 360, H = 480;          // arena size in logical pixels
  var DURATION = 30;             // seconds
  var DT = 1 / 60;               // fixed step
  var BUDGET = 15;               // colony size + body + aggression must be <= 15
  var MIN = 1, MAX = 10;

  // Original species (our own designs). Paid species change the play style, not raw power.
  var SPECIES = {
    lumi: { id: 'lumi', paid: false, hp: 1.00, dmg: 1.00, spd: 1.00, armor: 0.00, regen: 0.0 },
    bark: { id: 'bark', paid: true,  hp: 1.00, dmg: 0.90, spd: 0.80, armor: 0.12, regen: 0.0 },
    zip:  { id: 'zip',  paid: true,  hp: 0.92, dmg: 1.02, spd: 1.38, armor: 0.00, regen: 0.0 },
    moss: { id: 'moss', paid: true,  hp: 0.95, dmg: 0.95, spd: 0.95, armor: 0.00, regen: 0.85 }
  };

  function rng(seed) {             // mulberry32
    var t = seed >>> 0;
    return function () {
      t += 0x6D2B79F5;
      var r = Math.imul(t ^ (t >>> 15), 1 | t);
      r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
      return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
    };
  }

  function clampInt(v, lo, hi) {
    v = Math.round(Number(v));
    if (!isFinite(v)) v = lo;
    return Math.max(lo, Math.min(hi, v));
  }

  // Makes any input a legal colony: each stat 1..10 and total <= BUDGET.
  function normalize(c) {
    var out = {
      species: SPECIES[c && c.species] ? c.species : 'lumi',
      size: clampInt(c && c.size, MIN, MAX),
      body: clampInt(c && c.body, MIN, MAX),
      aggr: clampInt(c && c.aggr, MIN, MAX)
    };
    var keys = ['aggr', 'body', 'size'];
    var i = 0;
    while (out.size + out.body + out.aggr > BUDGET) {
      var k = keys[i % 3];
      if (out[k] > MIN) out[k]--;
      i++;
    }
    return out;
  }

  function randomColony(r) {
    var ids = Object.keys(SPECIES);
    var c = { species: ids[Math.floor(r() * ids.length)], size: 1, body: 1, aggr: 1 };
    var left = BUDGET - 3, keys = ['size', 'body', 'aggr'];
    while (left > 0) {
      var k = keys[Math.floor(r() * 3)];
      if (c[k] < MAX) { c[k]++; left--; }
    }
    return c;
  }

  function makeUnits(col, side, r) {
    var sp = SPECIES[col.species];
    var n = 10 + col.size * 3;                      // 13 .. 40 creatures
    var units = [];
    var baseY = side === 0 ? H * 0.80 : H * 0.20;
    for (var i = 0; i < n; i++) {
      var ang = r() * Math.PI * 2, rad = Math.sqrt(r()) * 70;
      var maxhp = (18 + col.body * 10) * sp.hp;
      units.push({
        side: side,
        x: W / 2 + Math.cos(ang) * rad,
        y: baseY + Math.sin(ang) * rad * 0.6,
        vx: 0, vy: 0,
        r: 3 + col.body * 0.55,
        hp: maxhp, maxhp: maxhp,
        spd: (62 - col.body * 3.2) * sp.spd,      // px per second
        dmg: (1.6 + col.body * 0.5) * sp.dmg,
        armor: sp.armor,
        regen: sp.regen,
        aggr: col.aggr,
        cd: r() * 0.6,
        alive: true,
        hit: 0                                      // flash timer for drawing
      });
    }
    return units;
  }

  function Battle(colA, colB, seed) {
    this.seed = seed >>> 0;
    this.r = rng(this.seed);
    this.a = normalize(colA);
    this.b = normalize(colB);
    this.units = makeUnits(this.a, 0, this.r).concat(makeUnits(this.b, 1, this.r));
    this.t = 0;
    this.done = false;
    this.events = [];   // deaths since last read: {x,y,side}
  }

  Battle.prototype.centroid = function (side) {
    var sx = 0, sy = 0, n = 0, u = this.units;
    for (var i = 0; i < u.length; i++) if (u[i].alive && u[i].side === side) { sx += u[i].x; sy += u[i].y; n++; }
    return n ? { x: sx / n, y: sy / n, n: n } : { x: W / 2, y: H / 2, n: 0 };
  };

  Battle.prototype.step = function () {
    if (this.done) return;
    var u = this.units, r = this.r, n = u.length, i, j;
    var cen = [this.centroid(0), this.centroid(1)];

    for (i = 0; i < n; i++) {
      var a = u[i];
      if (!a.alive) continue;
      if (a.hit > 0) a.hit -= DT;
      if (a.regen && a.hp < a.maxhp) a.hp = Math.min(a.maxhp, a.hp + a.regen * DT);

      // nearest enemy
      var best = null, bd = 1e9;
      for (j = 0; j < n; j++) {
        var b = u[j];
        if (!b.alive || b.side === a.side) continue;
        var dx = b.x - a.x, dy = b.y - a.y, d = dx * dx + dy * dy;
        if (d < bd) { bd = d; best = b; }
      }
      bd = Math.sqrt(bd);

      var engage = 40 + a.aggr * 18;
      var own = cen[a.side], foe = cen[1 - a.side];
      var tx, ty, speed = a.spd;
      var hurt = a.hp < a.maxhp * 0.3;
      var careful = (10 - a.aggr) / 10;           // low aggression = keeps formation, retreats when hurt

      if (hurt && r() < careful * 0.08) {
        tx = own.x - (foe.x - own.x) * 0.3; ty = own.y - (foe.y - own.y) * 0.3; speed *= 1.1;
      } else if (best && bd < engage) {
        tx = best.x; ty = best.y; speed *= 0.85 + a.aggr * 0.03;
      } else {
        // move as a group toward the enemy, low aggression stays tighter
        var w = 0.25 + a.aggr * 0.05;
        tx = own.x * (1 - w) + foe.x * w; ty = own.y * (1 - w) + foe.y * w;
        speed *= 0.6;
      }

      var mx = tx - a.x, my = ty - a.y, ml = Math.sqrt(mx * mx + my * my) || 1;
      var ax = mx / ml * speed, ay = my / ml * speed;

      // separation from friends
      for (j = 0; j < n; j++) {
        var f = u[j];
        if (f === a || !f.alive || f.side !== a.side) continue;
        var sx = a.x - f.x, sy = a.y - f.y, sd = sx * sx + sy * sy, min = (a.r + f.r + 2);
        if (sd < min * min && sd > 0.0001) {
          var s = Math.sqrt(sd), push = (min - s) / min * 60;
          ax += sx / s * push; ay += sy / s * push;
        }
      }

      a.vx = a.vx * 0.8 + ax * 0.2 + (r() - 0.5) * 6;
      a.vy = a.vy * 0.8 + ay * 0.2 + (r() - 0.5) * 6;

      // attack
      a.cd -= DT;
      if (best && bd < a.r + best.r + 3 && a.cd <= 0) {
        var dmg = a.dmg * (0.8 + r() * 0.4) * (1 + (a.aggr - 5) * 0.17);
        dmg *= (1 - best.armor) * (1 + (best.aggr - 5) * 0.015);   // reckless colonies take more damage
        best.hp -= dmg;
        best.hit = 0.12;
        a.cd = 1.0 - a.aggr * 0.05;
        if (best.hp <= 0 && best.alive) {
          best.alive = false;
          this.events.push({ x: best.x, y: best.y, side: best.side });
        }
      }
    }

    for (i = 0; i < n; i++) {
      var m = u[i];
      if (!m.alive) continue;
      m.x += m.vx * DT; m.y += m.vy * DT;
      if (m.x < m.r) { m.x = m.r; m.vx *= -0.5; }
      if (m.x > W - m.r) { m.x = W - m.r; m.vx *= -0.5; }
      if (m.y < m.r) { m.y = m.r; m.vy *= -0.5; }
      if (m.y > H - m.r) { m.y = H - m.r; m.vy *= -0.5; }
    }

    this.t += DT;
    var s = this.stats();
    if (this.t >= DURATION || s[0].alive === 0 || s[1].alive === 0) this.done = true;
  };

  Battle.prototype.stats = function () {
    var out = [{ alive: 0, total: 0, hp: 0, maxhp: 0 }, { alive: 0, total: 0, hp: 0, maxhp: 0 }];
    for (var i = 0; i < this.units.length; i++) {
      var x = this.units[i], o = out[x.side];
      o.total++; o.maxhp += x.maxhp;
      if (x.alive) { o.alive++; o.hp += Math.max(0, x.hp); }
    }
    return out;
  };

  // 0 = side A wins, 1 = side B wins, -1 = draw. Judged by remaining health share.
  Battle.prototype.winner = function () {
    var s = this.stats();
    if (s[0].alive === 0 && s[1].alive === 0) return -1;
    if (s[1].alive === 0) return 0;
    if (s[0].alive === 0) return 1;
    var pa = s[0].hp / s[0].maxhp, pb = s[1].hp / s[1].maxhp;
    if (Math.abs(pa - pb) < 0.02) return -1;
    return pa > pb ? 0 : 1;
  };

  Battle.prototype.runToEnd = function () { while (!this.done) this.step(); return this.winner(); };

  var api = {
    W: W, H: H, DURATION: DURATION, DT: DT, BUDGET: BUDGET, MIN: MIN, MAX: MAX,
    SPECIES: SPECIES, rng: rng, normalize: normalize, randomColony: randomColony, Battle: Battle
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.MicroSim = api;
})(this);

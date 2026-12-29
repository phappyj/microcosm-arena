/* MICROCOSM 포자 포격전 — game rules only (no drawing), so the page and the tests share them.
   A turn-based artillery duel between two spore cannons on a petri-dish of agar.
   World is W x H pixels; the ground is a bitmap (0 air, 1 agar, 2 hard crystal), so every blast leaves a crater.
   Each turn: move a little (fuel), aim (angle + power), pick a shell, fire. Wind changes every turn.
   Biomes change the ground: meadow (soft agar), crystal (hard crystal that blasts can't break),
   marsh (acid that rises every round and burns whoever stands in it). */
(function (root) {
  'use strict';

  var W = 600, H = 500;
  var G = 320;                 // gravity, px/s^2
  var VMAX = 560;              // launch speed at power 100
  var DT = 1 / 120;            // physics step
  var FUEL = 70;               // px a unit may walk per turn
  var BODY = 11;               // unit body radius
  var MAX_HP = 100;
  var WIND_MAX = 70;           // px/s^2 sideways push at wind 10
  var ACID_DMG = 12;           // per turn spent standing in acid

  // shells: r = blast radius, dmg = damage at the centre, uses = default ammo
  var WEAPONS = {
    spore:  { id: 'spore',  r: 30, dmg: 36, uses: Infinity },
    split:  { id: 'split',  r: 18, dmg: 17, uses: 2 },        // splits into 3 after the top of its arc
    digger: { id: 'digger', r: 25, dmg: 32, uses: 2 },        // bores through agar, then bursts
    bounce: { id: 'bounce', r: 22, dmg: 27, uses: 2 },        // bounces off the ground twice, then bursts
    mega:   { id: 'mega',   r: 44, dmg: 46, uses: 1 }         // one huge spore, a little heavier
  };
  var ORDER = ['spore', 'split', 'digger', 'bounce', 'mega'];

  function rng(seed) {
    var t = seed >>> 0;
    return function () {
      t += 0x6D2B79F5;
      var r = Math.imul(t ^ (t >>> 15), 1 | t);
      r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
      return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
    };
  }

  // ---------- terrain ----------
  function makeTerrain(seed, biome) {
    var r = rng(seed), mask = new Uint8Array(W * H), top = new Float32Array(W);
    var p = [r() * 6.28, r() * 6.28, r() * 6.28, r() * 6.28];
    var hill = 0.6 + r() * 0.5;                     // a ridge in the middle so straight shots don't work
    var base = biome === 'marsh' ? 0.70 : 0.66;
    for (var x = 0; x < W; x++) {
      var u = x / W;
      var h = H * base
        - 26 * Math.sin(u * 6.28 * 1.2 + p[0])
        - 14 * Math.sin(u * 6.28 * 2.7 + p[1])
        - 7 * Math.sin(u * 6.28 * 5.3 + p[2])
        - 95 * hill * Math.exp(-Math.pow((u - 0.5) / 0.13, 2))
        - 3 * Math.sin(u * 6.28 * 11 + p[3]);
      if (biome === 'marsh') h += 28 * Math.exp(-Math.pow((u - 0.32) / 0.07, 2)) + 28 * Math.exp(-Math.pow((u - 0.68) / 0.07, 2));   // two low pits
      top[x] = Math.max(H * 0.28, Math.min(H * 0.88, h));
    }
    // flatten the two starting spots a little
    [W * 0.15, W * 0.85].forEach(function (cx) {
      var b = top[Math.round(cx)];
      for (var x = Math.round(cx - 18); x <= Math.round(cx + 18); x++) top[x] = b * 0.7 + top[x] * 0.3;
    });
    for (x = 0; x < W; x++) for (var y = Math.ceil(top[x]); y < H; y++) mask[y * W + x] = 1;
    if (biome === 'crystal') {
      // a hard spire on the ridge and a few buried crystal lumps; blasts can't break them
      var cx0 = W * 0.5 + (r() - 0.5) * 30, ct = top[Math.round(cx0)];
      for (y = Math.round(ct - 46); y < Math.min(H, ct + 60); y++) {
        var half = 9 + (y - (ct - 46)) * 0.12;
        for (x = Math.round(cx0 - half); x <= Math.round(cx0 + half); x++) if (x >= 0 && x < W && y >= 0) mask[y * W + x] = 2;
      }
      for (var k = 0; k < 3; k++) {
        var lx = W * (0.3 + r() * 0.4), ly = top[Math.round(lx)] + 30 + r() * 60, lr = 9 + r() * 8;
        if (Math.abs(lx - cx0) < 30) continue;
        for (y = Math.round(ly - lr); y <= ly + lr; y++) for (x = Math.round(lx - lr); x <= lx + lr; x++) {
          if (x < 0 || x >= W || y < 0 || y >= H) continue;
          if (Math.abs(x - lx) + Math.abs(y - ly) * 1.3 < lr && mask[y * W + x]) mask[y * W + x] = 2;
        }
      }
    }
    return mask;
  }

  function solid(mask, x, y) {
    x = Math.floor(x); y = Math.floor(y);
    if (x < 0 || x >= W || y >= H) return false;
    if (y < 0) return false;
    return mask[y * W + x] > 0;
  }
  function hard(mask, x, y) {
    x = Math.floor(x); y = Math.floor(y);
    if (x < 0 || x >= W || y < 0 || y >= H) return false;
    return mask[y * W + x] === 2;
  }

  // removes soft agar only; returns the bounding box that changed, for redrawing
  function carve(mask, cx, cy, r) {
    var x0 = Math.max(0, Math.floor(cx - r)), x1 = Math.min(W - 1, Math.ceil(cx + r));
    var y0 = Math.max(0, Math.floor(cy - r)), y1 = Math.min(H - 1, Math.ceil(cy + r));
    var removed = 0;
    for (var y = y0; y <= y1; y++) for (var x = x0; x <= x1; x++) {
      var dx = x - cx, dy = y - cy;
      if (dx * dx + dy * dy <= r * r && mask[y * W + x] === 1) { mask[y * W + x] = 0; removed++; }
    }
    return { x0: x0, y0: y0, x1: x1, y1: y1, removed: removed };
  }

  function groundBelow(mask, x, y) {   // first solid pixel at or below y in column x (H if none)
    for (var yy = Math.max(0, Math.floor(y)); yy < H; yy++) if (solid(mask, x, yy)) return yy;
    return H;
  }

  // ---------- match ----------
  // opts: seed, level, biome, windScale, acid {start, rise}, foeHp, foeAmmo, myAmmo, personality
  function Match(opts) {
    opts = opts || {};
    this.seed = (opts.seed || 1) >>> 0;
    this.r = rng(this.seed * 7 + 3);
    this.biome = opts.biome || 'meadow';
    this.mask = makeTerrain(this.seed, this.biome);
    this.level = opts.level || 1;
    this.personality = opts.personality || 'steady';
    this.windScale = opts.windScale == null ? 1 : opts.windScale;
    this.acid = opts.acid ? { y: opts.acid.start, rise: opts.acid.rise } : null;
    this.units = [this.unit(0, W * 0.15, MAX_HP, opts.myAmmo), this.unit(1, W * 0.85, opts.foeHp || MAX_HP, opts.foeAmmo)];
    this.turn = 0;                 // whose turn: 0 = player, 1 = computer
    this.turns = 0;                // shots fired so far
    this.wind = 0; this.newWind();
    this.shots = [];               // shells in the air
    this.phase = 'aim';            // aim | flying | settle | over
    this.events = [];
    this.winner = -1;
    this.dirty = [];               // terrain boxes to redraw
    this.stats = { direct: 0, dmgTaken: 0, dmgDealt: 0, finish: null, used: {} };   // the player's side, for star goals and quests
  }

  Match.prototype.unit = function (side, x, hp, ammo) {
    var a = { spore: Infinity, split: WEAPONS.split.uses, digger: WEAPONS.digger.uses, bounce: 0, mega: 0 };
    if (ammo) for (var k in ammo) a[k] = ammo[k];
    var u = { side: side, x: x, y: 0, hp: hp, maxHp: hp, fuel: FUEL, moved: 0, angle: side === 0 ? 50 : 130, power: 65, vy: 0, fallFrom: null,
      ammo: a, weapon: 'spore', shots: 0 };
    u.y = groundBelow(this.mask, x, 0);
    return u;
  };

  Match.prototype.emit = function (e) { this.events.push(e); };
  Match.prototype.newWind = function () {
    var w = (this.r() * 2 - 1) * (3 + Math.min(7, this.turns * 0.8)) * this.windScale;   // grows a little over the match
    this.wind = Math.round(Math.max(-10, Math.min(10, w)) * 10) / 10;
  };
  Match.prototype.current = function () { return this.units[this.turn]; };

  // walk left (-1) or right (+1) one step; climbs small slopes, uses fuel
  Match.prototype.walk = function (dir) {
    if (this.phase !== 'aim') return false;
    var u = this.current();
    if (u.fuel <= 0) return false;
    var nx = u.x + dir;
    if (nx < 8 || nx > W - 8) return false;
    var ny = groundBelow(this.mask, nx, u.y - 6);
    if (ny < u.y - 5) return false;          // too steep
    u.x = nx; u.fuel -= 1; u.moved += 1;
    if (ny > u.y) { u.fallFrom = u.fallFrom == null ? u.y : u.fallFrom; }
    u.y = Math.min(ny, H + 50);
    if (u.fallFrom != null && u.y - u.fallFrom < 1) u.fallFrom = null;
    this.landCheck(u);
    return true;
  };

  Match.prototype.setAim = function (angle, power) {
    var u = this.current();
    u.angle = Math.max(0, Math.min(180, angle));
    u.power = Math.max(10, Math.min(100, power));
  };

  Match.prototype.muzzle = function (u) {
    var a = u.angle * Math.PI / 180;
    return { x: u.x + Math.cos(a) * 16, y: u.y - 10 - Math.sin(a) * 16 };
  };

  Match.prototype.fire = function () {
    if (this.phase !== 'aim') return false;
    var u = this.current(), w = u.weapon;
    if (!(u.ammo[w] > 0)) w = u.weapon = 'spore';
    if (u.ammo[w] !== Infinity) u.ammo[w]--;
    var a = u.angle * Math.PI / 180, v = VMAX * u.power / 100, m = this.muzzle(u);
    this.shots.push({ kind: w, x: m.x, y: m.y, vx: Math.cos(a) * v, vy: -Math.sin(a) * v, t: 0, dig: 0, bounces: 0, owner: u.side, trail: [] });
    this.phase = 'flying';
    this.turns++; u.shots++;
    if (u.side === 0) this.stats.used[w] = (this.stats.used[w] || 0) + 1;
    this.emit({ type: 'fire', side: u.side, kind: w });
    if (u.ammo[w] === 0) u.weapon = 'spore';
    return true;
  };

  // advance one physics step
  Match.prototype.step = function () {
    if (this.phase === 'flying') this.stepShots();
    else if (this.phase === 'settle') this.stepSettle();
  };

  // which way the ground faces at a point (unit vector pointing to open air)
  Match.prototype.normalAt = function (x, y) {
    var nx = 0, ny = 0;
    for (var a = 0; a < 16; a++) {
      var ang = a / 16 * Math.PI * 2, px = x + Math.cos(ang) * 5, py = y + Math.sin(ang) * 5;
      if (solid(this.mask, px, py)) { nx -= Math.cos(ang); ny -= Math.sin(ang); }
    }
    var l = Math.hypot(nx, ny);
    return l < 0.01 ? { x: 0, y: -1 } : { x: nx / l, y: ny / l };
  };

  Match.prototype.stepShots = function () {
    var ax = this.wind / 10 * WIND_MAX;
    for (var i = this.shots.length - 1; i >= 0; i--) {
      var s = this.shots[i];
      s.t += DT;
      if (s.dig > 0) {                                    // digger boring through agar
        var sp = Math.hypot(s.vx, s.vy) || 1;
        s.x += s.vx / sp * 260 * DT; s.y += s.vy / sp * 260 * DT;
        var box = carve(this.mask, s.x, s.y, 7); if (box.removed) this.dirty.push(box);
        s.dig -= DT;
        if (s.dig <= 0 || hard(this.mask, s.x, s.y) || this.hitUnit(s) || s.y > H || s.x < 0 || s.x > W) { this.shots.splice(i, 1); this.explode(s.x, s.y, s.kind, s.owner); }
        continue;
      }
      var px = s.x, py = s.y;
      s.vx += ax * DT; s.vy += G * (s.kind === 'mega' ? 1.12 : 1) * DT;
      s.x += s.vx * DT; s.y += s.vy * DT;
      if ((s.t * 120 | 0) % 3 === 0) { s.trail.push([s.x, s.y]); if (s.trail.length > 40) s.trail.shift(); }
      if (s.kind === 'split' && s.vy > 0) {               // past the top of the arc: three shards
        this.shots.splice(i, 1);
        for (var k = -1; k <= 1; k++) this.shots.push({ kind: 'shard', x: s.x, y: s.y, vx: s.vx + k * 75, vy: s.vy, t: 0, dig: 0, bounces: 0, owner: s.owner, trail: [] });
        this.emit({ type: 'split', x: s.x, y: s.y });
        continue;
      }
      if (s.x < -80 || s.x > W + 80 || s.y > H + 30) { this.shots.splice(i, 1); this.emit({ type: 'miss', owner: s.owner }); continue; }
      var onUnit = this.hitUnit(s);
      if (onUnit || solid(this.mask, s.x, s.y)) {
        if (s.kind === 'digger' && !onUnit && !hard(this.mask, s.x, s.y)) { s.dig = 0.42; this.emit({ type: 'dig', x: s.x, y: s.y }); continue; }
        if (s.kind === 'bounce' && !onUnit && s.bounces < 2) {
          var n = this.normalAt(s.x, s.y), dot = s.vx * n.x + s.vy * n.y;
          s.x = px; s.y = py;
          if (dot < 0) { s.vx = (s.vx - 2 * dot * n.x) * 0.62; s.vy = (s.vy - 2 * dot * n.y) * 0.62; }
          else { s.vx *= 0.62; s.vy = -Math.abs(s.vy) * 0.62; }
          s.bounces++;
          this.emit({ type: 'bounce', x: s.x, y: s.y });
          continue;
        }
        this.shots.splice(i, 1);
        this.explode(s.x, s.y, s.kind, s.owner);
      }
    }
    if (!this.shots.length && this.phase === 'flying') this.phase = 'settle';
  };

  Match.prototype.hitUnit = function (s) {
    for (var i = 0; i < 2; i++) {
      var u = this.units[i];
      if (u.hp <= 0) continue;
      if (s.t < 0.08 && u.side === s.owner) continue;     // don't hit yourself leaving the barrel
      var dx = s.x - u.x, dy = s.y - (u.y - 9);
      if (dx * dx + dy * dy < (BODY + 2) * (BODY + 2)) return true;
    }
    return false;
  };

  Match.prototype.explode = function (x, y, kind, owner) {
    var w = kind === 'shard' ? WEAPONS.split : WEAPONS[kind];
    var box = carve(this.mask, x, y, w.r);
    this.dirty.push(box);
    var hits = [];
    for (var i = 0; i < 2; i++) {
      var u = this.units[i];
      if (u.hp <= 0) continue;
      var d = Math.hypot(u.x - x, (u.y - 9) - y) - BODY;
      if (d < w.r) {
        var dmg = Math.round(w.dmg * Math.max(0.15, 1 - Math.max(0, d) / w.r));
        u.hp = Math.max(0, u.hp - dmg);
        var direct = dmg >= w.dmg * 0.9;
        hits.push({ side: u.side, dmg: dmg, direct: direct, ko: u.hp === 0 });
        if (u.side === 0) this.stats.dmgTaken += dmg;
        else if (owner === 0) { this.stats.dmgDealt += dmg; if (direct) this.stats.direct++; }
        if (u.side === 1 && u.hp === 0 && owner === 0) this.stats.finish = kind === 'shard' ? 'split' : kind;
      }
    }
    this.emit({ type: 'boom', x: x, y: y, r: w.r, kind: kind, hits: hits, removed: box.removed, owner: owner });
  };

  // units fall into craters; long falls hurt
  Match.prototype.stepSettle = function () {
    var moving = false;
    for (var i = 0; i < 2; i++) {
      var u = this.units[i];
      if (u.hp <= 0 && u.y > H) continue;
      if (!solid(this.mask, u.x, u.y) && u.y < H + 40) {
        if (u.fallFrom == null) u.fallFrom = u.y;
        u.vy = Math.min(420, u.vy + G * DT);
        u.y += u.vy * DT;
        var g = groundBelow(this.mask, u.x, u.y - u.vy * DT);
        if (g <= u.y) { u.y = g; this.landCheck(u); } else moving = true;
        if (u.y >= H + 40) { this.hurt(u, u.hp, 'fall'); this.emit({ type: 'sank', side: u.side }); }
      } else if (u.fallFrom != null) this.landCheck(u);
    }
    if (!moving) this.endTurn();
  };

  Match.prototype.hurt = function (u, dmg, why) {
    if (u.hp <= 0 || dmg <= 0) return;
    u.hp = Math.max(0, u.hp - dmg);
    if (u.side === 0) this.stats.dmgTaken += dmg;
    if (u.side === 1 && u.hp === 0 && !this.stats.finish) this.stats.finish = why;
  };

  Match.prototype.landCheck = function (u) {
    if (u.fallFrom == null) return;
    var fall = u.y - u.fallFrom;
    u.fallFrom = null; u.vy = 0;
    if (fall > 30 && u.hp > 0) {
      var dmg = Math.round((fall - 30) * 0.4);
      if (dmg > 0) { this.hurt(u, dmg, 'fall'); this.emit({ type: 'fall', side: u.side, dmg: dmg }); }
    }
  };

  Match.prototype.endTurn = function () {
    // acid: whoever just shot burns if standing in it; after each full round it rises
    if (this.acid) {
      var me = this.current();
      if (me.hp > 0 && me.y > this.acid.y) { this.hurt(me, ACID_DMG, 'acid'); this.emit({ type: 'acid', side: me.side, dmg: ACID_DMG }); }
      if (this.turn === 1) { this.acid.y -= this.acid.rise; this.emit({ type: 'acidRise', y: this.acid.y }); }
    }
    var a = this.units[0].hp > 0, b = this.units[1].hp > 0;
    if (!a || !b) {
      this.phase = 'over';
      this.winner = a ? 0 : b ? 1 : -1;
      this.emit({ type: 'over', winner: this.winner });
      return;
    }
    this.turn = 1 - this.turn;
    this.current().fuel = FUEL;
    this.newWind();
    this.phase = 'aim';
    this.emit({ type: 'turn', side: this.turn, wind: this.wind });
  };

  // Predict where a plain shell lands (no carving). Used for the first-shot hint and by the computer.
  Match.prototype.predict = function (side, angle, power, maxPoints) {
    var u = this.units[side], a = angle * Math.PI / 180, v = VMAX * power / 100;
    var m = { x: u.x + Math.cos(a) * 16, y: u.y - 10 - Math.sin(a) * 16 };
    var x = m.x, y = m.y, vx = Math.cos(a) * v, vy = -Math.sin(a) * v, ax = this.wind / 10 * WIND_MAX, t = 0;
    var pts = [], other = this.units[1 - side];
    for (var n = 0; n < 2400; n++) {
      vx += ax * DT; vy += G * DT; x += vx * DT; y += vy * DT; t += DT;
      if (maxPoints && n % 6 === 0) pts.push([x, y]);
      if (x < -80 || x > W + 80 || y > H + 30) return { x: x, y: y, miss: true, pts: pts };
      var dx = x - other.x, dy = y - (other.y - 9);
      if (dx * dx + dy * dy < (BODY + 2) * (BODY + 2)) return { x: x, y: y, direct: true, pts: pts };
      if (t > 0.08 && Math.hypot(x - u.x, y - (u.y - 9)) < BODY + 2) return { x: x, y: y, self: true, pts: pts };
      if (solid(this.mask, x, y)) return { x: x, y: y, hard: hard(this.mask, x, y), pts: pts };
    }
    return { x: x, y: y, miss: true, pts: pts };
  };

  // ---------- computer opponent ----------
  // Personalities: steady (plain), sniper (sharp aim, plain shells), bomber (loves split shots),
  // driller (bores through ridges), wobbly (shaky aim), mover (walks before it shoots).
  var PERSONA = {
    steady:  { err: 1.0, split: 0.3,  digger: 1, bounce: 0.3, mega: 0.5 },
    sniper:  { err: 0.62, split: 0.05, digger: 0.6, bounce: 0.1, mega: 0.4 },
    bomber:  { err: 1.05, split: 0.8,  digger: 0.6, bounce: 0.3, mega: 0.7 },
    driller: { err: 0.95, split: 0.15, digger: 1, bounce: 0.2, mega: 0.5 },
    wobbly:  { err: 1.55, split: 0.25, digger: 0.7, bounce: 0.4, mega: 0.4 },
    mover:   { err: 1.0, split: 0.3,  digger: 0.9, bounce: 0.5, mega: 0.5, walks: true }
  };

  // how far the computer wants to walk this turn (signed steps); only the mover walks
  Match.prototype.aiMove = function (side) {
    side = side == null ? 1 : side;
    var p = PERSONA[this.personality] || PERSONA.steady, u = this.units[side];
    if (!p.walks || u.fuel <= 0) return 0;
    var dir = this.r() < 0.5 ? -1 : 1;
    if (this.acid && u.y > this.acid.y - 20) dir = u.x > W / 2 ? 1 : -1;  // climb out of rising acid toward the edge
    return dir * Math.round(u.fuel * (0.4 + this.r() * 0.5));
  };

  // Searches angles and powers for the best landing spot, then adds aiming error that
  // gets smaller each shot (it "walks in" like a person) and with its level.
  Match.prototype.aiPlan = function (side, level) {
    side = side == null ? 1 : side;
    var me = this.units[side], foe = this.units[1 - side];
    var per = PERSONA[this.personality] || PERSONA.steady;
    var best = null, a0 = side === 1 ? 95 : 5;
    for (var ang = a0; ang <= a0 + 80; ang += 2.5) {
      for (var pw = 25; pw <= 100; pw += 3) {
        var p = this.predict(side, ang, pw, 0);
        if (p.miss || p.self) continue;
        var d = p.direct ? 0 : Math.hypot(p.x - foe.x, p.y - (foe.y - 9));
        var selfD = Math.hypot(p.x - me.x, p.y - (me.y - 9));
        if (selfD < 48) d += 200;
        if (!best || d < best.d) best = { ang: ang, pw: pw, d: d, hard: p.hard };
      }
    }
    if (!best) best = { ang: side === 1 ? 135 : 45, pw: 70, d: 999 };
    var weapon = 'spore', roll = this.r();
    if (best.d > 26 && !best.hard && me.ammo.digger > 0 && roll < per.digger) weapon = 'digger';   // blocked by a ridge: bore through
    else if (me.ammo.mega > 0 && best.d < 22 && me.shots >= 2 && roll < per.mega) weapon = 'mega';
    else if (me.ammo.split > 0 && roll < per.split) weapon = 'split';
    else if (me.ammo.bounce > 0 && best.d > 26 && roll < per.bounce + 0.3) weapon = 'bounce';
    var lv = level == null ? this.level : level, shot = me.shots;
    var aErr = Math.max(0.6, 7.5 - lv * 0.9) * Math.pow(0.72, shot) * per.err;
    var pErr = Math.max(1.0, 7 - lv * 0.8) * Math.pow(0.72, shot) * per.err;
    var g = function (r) { return (r() + r() + r() - 1.5) * 1.15; };     // roughly normal noise
    return { angle: best.ang + g(this.r) * aErr, power: Math.max(15, Math.min(100, best.pw + g(this.r) * pErr)), weapon: weapon, aimError: best.d };
  };

  var api = {
    W: W, H: H, G: G, VMAX: VMAX, DT: DT, FUEL: FUEL, BODY: BODY, MAX_HP: MAX_HP, WEAPONS: WEAPONS, ORDER: ORDER, WIND_MAX: WIND_MAX,
    ACID_DMG: ACID_DMG, PERSONA: PERSONA,
    rng: rng, makeTerrain: makeTerrain, solid: solid, hard: hard, carve: carve, groundBelow: groundBelow, Match: Match
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Artillery = api;
})(this);

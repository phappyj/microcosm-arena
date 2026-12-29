/* MICROCOSM 포자 포격전 — screens, drawing, touch, computer turns. Rules live in artillery.js. */
(function () {
  'use strict';
  var C = window.MC_CONFIG || {};
  var A = window.Artillery;
  var $ = function (id) { return document.getElementById(id); };
  var W = A.W, H = A.H;

  // ---------- text ----------
  var T = {
    ko: {
      title: '포자 포격전', subtitle: '바람을 읽고 각도와 힘을 정해 상대 포자포를 맞혀요',
      how1: '화면을 뒤로 당겨서 각도와 힘을 정하고 발사해요',
      how2: '바람은 차례마다 바뀌어요. 위쪽 화살표와 숫자를 보세요',
      how3: '분열탄은 셋으로 갈라지고, 굴착탄은 언덕을 뚫고 터져요',
      footer: '모든 생물과 이름은 MICROCOSM이 직접 만든 거예요.',
      fire: '발사', quit: '나가기', share: '결과 공유하기', home: '처음으로',
      start: function (lv) { return '대결 시작 · 상대 Lv' + lv; },
      record: function (lv, best) { return '지금 상대 Lv' + lv + ' · 최고 기록 Lv' + best; },
      me: function (hp) { return '나 ' + hp; },
      foe: function (lv, hp) { return '상대 Lv' + lv + ' ' + hp; },
      wind: function (w) { return w === 0 ? '바람 없음' : '바람 ' + (w < 0 ? '← ' : '') + Math.abs(w).toFixed(1) + (w > 0 ? ' →' : ''); },
      myTurn: '내 차례: 화면을 뒤로 당겨 조준하세요',
      myTurnNext: '내 차례',
      foeTurn: '상대가 조준하고 있어요…',
      flying: '날아가는 중…',
      aim: function (a, p) { return '각도 ' + Math.round(a) + '° · 힘 ' + Math.round(p); },
      angDown: '각도 −', angUp: '각도 +', powDown: '힘 −', powUp: '힘 +',
      walkL: '◀ 이동', walkR: '이동 ▶',
      fuel: function (f) { return '이동 연료 ' + Math.round(f); },
      weapons: { spore: '포자탄', split: '분열탄', digger: '굴착탄' },
      weaponHint: { spore: '기본', split: '셋으로 갈라짐', digger: '땅을 뚫음' },
      left: function (n) { return n === Infinity ? '무제한' : n + '발 남음'; },
      win: '승리!', lose: '패배',
      winSub: function (n) { return n + '발 만에 상대 포자포를 쓰러뜨렸어요'; },
      loseSub: '상대 포자포가 이겼어요',
      next: function (lv) { return '다음 상대 Lv' + lv; },
      retry: function (lv) { return '다시 도전 · Lv' + lv; },
      direct: '정통!', fall: '추락',
      shareText: function (lv, n) { return 'MICROCOSM 포자 포격전 Lv' + lv + ' 상대를 ' + n + '발 만에 이겼어요'; },
      copied: '링크를 복사했어요.'
    },
    en: {
      title: 'Spore Siege', subtitle: 'Read the wind, set angle and power, hit the other spore cannon',
      how1: 'Drag back on the field to set angle and power, then fire',
      how2: 'The wind changes every turn. Check the arrow and number at the top',
      how3: 'Split shots break into three; digger shells bore through hills',
      footer: 'All creatures and names are original MICROCOSM designs.',
      fire: 'Fire', quit: 'Quit', share: 'Share result', home: 'Home',
      start: function (lv) { return 'Start duel · rival Lv' + lv; },
      record: function (lv, best) { return 'Current rival Lv' + lv + ' · best Lv' + best; },
      me: function (hp) { return 'You ' + hp; },
      foe: function (lv, hp) { return 'Rival Lv' + lv + ' ' + hp; },
      wind: function (w) { return w === 0 ? 'No wind' : 'Wind ' + (w < 0 ? '← ' : '') + Math.abs(w).toFixed(1) + (w > 0 ? ' →' : ''); },
      myTurn: 'Your turn: drag back on the field to aim',
      myTurnNext: 'Your turn',
      foeTurn: 'Your rival is aiming…',
      flying: 'In the air…',
      aim: function (a, p) { return 'Angle ' + Math.round(a) + '° · Power ' + Math.round(p); },
      angDown: 'Angle −', angUp: 'Angle +', powDown: 'Power −', powUp: 'Power +',
      walkL: '◀ Move', walkR: 'Move ▶',
      fuel: function (f) { return 'Move fuel ' + Math.round(f); },
      weapons: { spore: 'Spore shell', split: 'Split shot', digger: 'Digger' },
      weaponHint: { spore: 'basic', split: 'breaks in 3', digger: 'bores through' },
      left: function (n) { return n === Infinity ? 'unlimited' : n + ' left'; },
      win: 'Victory!', lose: 'Defeat',
      winSub: function (n) { return 'You took down the rival in ' + n + ' shots'; },
      loseSub: 'The rival spore cannon won',
      next: function (lv) { return 'Next rival Lv' + lv; },
      retry: function (lv) { return 'Try again · Lv' + lv; },
      direct: 'Direct hit!', fall: 'Fall',
      shareText: function (lv, n) { return 'Beat a Lv' + lv + ' rival in ' + n + ' shots in MICROCOSM Spore Siege'; },
      copied: 'Link copied.'
    }
  };
  var store = {
    get: function (k, d) { try { var v = localStorage.getItem('ss_' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem('ss_' + k, JSON.stringify(v)); } catch (e) {} }
  };
  var lang = store.get('lang', (navigator.language || 'ko').toLowerCase().indexOf('ko') === 0 ? 'ko' : 'en');
  function t(k) { return T[lang][k]; }
  var level = store.get('level', 1), best = store.get('best', 1);
  var vib = true;
  function buzz(p) { if (vib && navigator.vibrate) { try { navigator.vibrate(p); } catch (e) {} } }

  // ---------- GA4 (only if an ID is set) ----------
  function track(name, params) { if (window.gtag && C.GA4_ID) window.gtag('event', name, params || {}); }
  if (C.GA4_ID) {
    var gs = document.createElement('script');
    gs.async = true; gs.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(C.GA4_ID);
    document.head.appendChild(gs);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date()); window.gtag('config', C.GA4_ID);
  }

  var ME = '#62f0d0', FOE = '#ff8a6b';

  // ---------- terrain picture ----------
  // tex holds the colour of every agar pixel; the offscreen canvas shows only pixels still in the mask
  function TerrainView(match) {
    this.m = match;
    this.c = document.createElement('canvas'); this.c.width = W; this.c.height = H;
    this.g = this.c.getContext('2d');
    this.img = this.g.createImageData(W, H);
    this.tex = new Uint32Array(W * H);
    this.px = new Uint32Array(this.img.data.buffer);
    var r = A.rng(match.seed * 13 + 5), top = new Float32Array(W);
    for (var x = 0; x < W; x++) top[x] = A.groundBelow(match.mask, x, 0);
    var spots = []; for (var i = 0; i < 40; i++) spots.push([r() * W, H * 0.4 + r() * H * 0.6, 3 + r() * 9]);
    for (var y = 0; y < H; y++) for (x = 0; x < W; x++) {
      var depth = y - top[x], n = (r() - 0.5) * 18;
      var R0, G0, B0;
      if (depth < 4) { R0 = 120; G0 = 230; B0 = 170; }                // bright skin on top
      else { var f = Math.min(1, depth / 160); R0 = 26 + 30 * (1 - f); G0 = 92 + 60 * (1 - f); B0 = 84 + 30 * (1 - f); }
      for (var s = 0; s < spots.length; s++) {                      // little colonies inside the agar
        var dx = x - spots[s][0], dy = y - spots[s][1];
        if (dx * dx + dy * dy < spots[s][2] * spots[s][2] && depth > 8) { R0 += 30; G0 += 40; B0 += 10; break; }
      }
      this.tex[y * W + x] = rgba(R0 + n, G0 + n, B0 + n, 255);
    }
    this.redraw(0, 0, W - 1, H - 1);
  }
  function clamp8(v) { return Math.max(0, Math.min(255, Math.round(v))); }
  function rgba(r, g, b, a) { return (clamp8(a) << 24) | (clamp8(b) << 16) | (clamp8(g) << 8) | clamp8(r); }
  TerrainView.prototype.redraw = function (x0, y0, x1, y1) {
    var mask = this.m.mask;
    x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0)); x1 = Math.min(W - 1, Math.ceil(x1)); y1 = Math.min(H - 1, Math.ceil(y1));
    for (var y = y0; y <= y1; y++) for (var x = x0; x <= x1; x++) {
      var i = y * W + x;
      this.px[i] = mask[i] ? this.tex[i] : 0;
    }
    this.g.putImageData(this.img, 0, 0, x0, y0, x1 - x0 + 1, y1 - y0 + 1);
  };
  // darken the rim of a crater
  TerrainView.prototype.scorch = function (cx, cy, r) {
    var rr = r + 5, mask = this.m.mask;
    for (var y = Math.max(0, Math.floor(cy - rr)); y <= Math.min(H - 1, Math.ceil(cy + rr)); y++)
      for (var x = Math.max(0, Math.floor(cx - rr)); x <= Math.min(W - 1, Math.ceil(cx + rr)); x++) {
        var d = Math.hypot(x - cx, y - cy), i = y * W + x;
        if (d > r - 1 && d < rr && mask[i]) {
          var c = this.tex[i], k = 0.45 + 0.4 * (d - r) / 5;
          this.tex[i] = rgba((c & 255) * k, ((c >> 8) & 255) * k, ((c >> 16) & 255) * k, 255);
        }
      }
    this.redraw(cx - rr - 1, cy - rr - 1, cx + rr + 1, cy + rr + 1);
  };

  // ---------- drawing ----------
  var cv = $('cv'), ctx = cv.getContext('2d');
  var dpr = Math.min(window.devicePixelRatio || 1, 2);
  cv.width = W * dpr; cv.height = H * dpr;
  var shake = 0, parts = [], popups = [], flashes = [], motes = [];
  for (var mi = 0; mi < 26; mi++) motes.push({ x: Math.random() * W, y: Math.random() * H * 0.55, s: 1 + Math.random() * 1.8 });

  function drawSky(g, wind, time) {
    var sky = g.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, '#041416'); sky.addColorStop(1, '#0a2e31');
    g.fillStyle = sky; g.fillRect(0, 0, W, H);
    // petri dish rim
    g.strokeStyle = 'rgba(127,227,196,0.10)'; g.lineWidth = 3;
    g.beginPath(); g.ellipse(W / 2, H * 0.62, W * 0.62, H * 0.62, 0, 0, Math.PI * 2); g.stroke();
    // floating motes drift with the wind
    g.fillStyle = 'rgba(200,255,240,0.35)';
    for (var i = 0; i < motes.length; i++) {
      var m = motes[i];
      m.x += wind * 0.06 * m.s + 0.05; m.y += Math.sin(time + i) * 0.05;
      if (m.x > W + 5) m.x = -5; if (m.x < -5) m.x = W + 5;
      g.beginPath(); g.arc(m.x, m.y, m.s, 0, Math.PI * 2); g.fill();
    }
  }

  function drawUnit(g, u, time, isTurn, label) {
    if (u.hp <= 0 && u.y > H) return;
    var col = u.side === 0 ? ME : FOE;
    // draw a little larger than the hit box so it reads on a phone
    g.save(); g.translate(u.x, u.y); g.scale(1.35, 1.35); g.translate(-u.x, -u.y);
    var by = u.y - 9;
    var bob = Math.sin(time * 3 + u.side) * 0.8;
    // little feet (cilia)
    g.strokeStyle = col; g.lineWidth = 2; g.lineCap = 'round';
    for (var k = -2; k <= 2; k++) { g.beginPath(); g.moveTo(u.x + k * 4, by + 6); g.lineTo(u.x + k * 5, u.y + 1 + Math.sin(time * 8 + k) * 0.8); g.stroke(); }
    // barrel: a living tube
    var a = u.angle * Math.PI / 180;
    g.strokeStyle = '#0b2b2a'; g.lineWidth = 8;
    g.beginPath(); g.moveTo(u.x, by + bob); g.lineTo(u.x + Math.cos(a) * 17, by + bob - Math.sin(a) * 17); g.stroke();
    g.strokeStyle = col; g.lineWidth = 5;
    g.beginPath(); g.moveTo(u.x, by + bob); g.lineTo(u.x + Math.cos(a) * 16, by + bob - Math.sin(a) * 16); g.stroke();
    g.fillStyle = '#ffffff'; g.beginPath(); g.arc(u.x + Math.cos(a) * 17, by + bob - Math.sin(a) * 17, 2.6, 0, Math.PI * 2); g.fill();
    // body
    var gr = g.createRadialGradient(u.x - 4, by - 4 + bob, 2, u.x, by + bob, 13);
    gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.3, col); gr.addColorStop(1, u.side === 0 ? '#1d6e5c' : '#7a2f22');
    g.fillStyle = gr; g.beginPath(); g.ellipse(u.x, by + bob, 12, 10, 0, 0, Math.PI * 2); g.fill();
    // nucleus
    g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.arc(u.x + (u.side === 0 ? 3 : -3), by + 1 + bob, 3.5, 0, Math.PI * 2); g.fill();
    if (u.hit && time - u.hit < 0.15) { g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.ellipse(u.x, by + bob, 13, 11, 0, 0, Math.PI * 2); g.fill(); }
    g.restore();
    // name tag (text, not colour, says who is who)
    textOut(g, label, u.x, u.y - 44, 19, isTurn ? '#ffffff' : 'rgba(255,255,255,.75)');
    if (isTurn) { g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(u.x - 7, u.y - 34); g.lineTo(u.x + 7, u.y - 34); g.lineTo(u.x, u.y - 27); g.closePath(); g.fill(); }
  }

  function textOut(g, s, x, y, size, color) {
    g.font = '800 ' + size + 'px system-ui,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.lineWidth = Math.max(3, size / 5); g.strokeStyle = 'rgba(0,0,0,.75)'; g.strokeText(s, x, y);
    g.fillStyle = color; g.fillText(s, x, y);
  }

  function drawShot(g, s, time) {
    for (var i = 0; i < s.trail.length; i++) {
      g.globalAlpha = (i / s.trail.length) * 0.5; g.fillStyle = '#e9fffa';
      g.beginPath(); g.arc(s.trail[i][0], s.trail[i][1], 1.4, 0, Math.PI * 2); g.fill();
    }
    g.globalAlpha = 1;
    var col = s.owner === 0 ? ME : FOE;
    if (s.kind === 'digger') {
      var a = Math.atan2(s.vy, s.vx);
      g.save(); g.translate(s.x, s.y); g.rotate(a);
      g.fillStyle = '#d8b27a'; g.beginPath(); g.moveTo(9, 0); g.lineTo(-5, -4); g.lineTo(-5, 4); g.closePath(); g.fill();
      g.strokeStyle = 'rgba(0,0,0,.5)'; g.lineWidth = 1; g.beginPath(); g.moveTo(-2, -3); g.lineTo(2, 2); g.moveTo(1, -3); g.lineTo(5, 1); g.stroke();
      g.restore();
      return;
    }
    var r = s.kind === 'shard' ? 3 : s.kind === 'split' ? 5 : 5.5;
    var gl = g.createRadialGradient(s.x, s.y, 0, s.x, s.y, r * 3);
    gl.addColorStop(0, '#ffffff'); gl.addColorStop(0.35, col); gl.addColorStop(1, col + '00');
    g.fillStyle = gl; g.beginPath(); g.arc(s.x, s.y, r * 3, 0, Math.PI * 2); g.fill();
    if (s.kind === 'split') { g.fillStyle = '#ffffff'; for (var k = 0; k < 3; k++) { var aa = time * 10 + k * 2.09; g.beginPath(); g.arc(s.x + Math.cos(aa) * 4, s.y + Math.sin(aa) * 4, 1.6, 0, Math.PI * 2); g.fill(); } }
  }

  function drawAim(g, m, u, hint) {
    var a = u.angle * Math.PI / 180, mz = m.muzzle(u), len = 20 + u.power * 0.7;
    g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 2.5;
    g.beginPath(); g.moveTo(mz.x, mz.y); g.lineTo(mz.x + Math.cos(a) * len, mz.y - Math.sin(a) * len); g.stroke();
    var hx = mz.x + Math.cos(a) * len, hy = mz.y - Math.sin(a) * len;
    g.fillStyle = '#ffffff'; g.beginPath();
    g.moveTo(hx + Math.cos(a) * 7, hy - Math.sin(a) * 7);
    g.lineTo(hx + Math.cos(a + 2.5) * 7, hy - Math.sin(a + 2.5) * 7);
    g.lineTo(hx + Math.cos(a - 2.5) * 7, hy - Math.sin(a - 2.5) * 7); g.closePath(); g.fill();
    if (hint) {                                     // first shot of a duel: show the whole arc
      var p = m.predict(u.side, u.angle, u.power, 1);
      g.fillStyle = 'rgba(255,255,255,.55)';
      for (var i = 1; i < p.pts.length; i += 2) { g.beginPath(); g.arc(p.pts[i][0], p.pts[i][1], 1.8, 0, Math.PI * 2); g.fill(); }
    }
  }

  function render(m, view, time, g, opts) {
    g = g || ctx; opts = opts || {};
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    var sx = 0, sy = 0;
    if (shake > 0.3) { sx = (Math.random() - 0.5) * shake; sy = (Math.random() - 0.5) * shake; shake *= 0.88; } else shake = 0;
    g.translate(sx, sy);
    drawSky(g, m.wind, time);
    g.drawImage(view.c, 0, 0, W, H);
    // flashes
    for (var f = flashes.length - 1; f >= 0; f--) {
      var fl = flashes[f]; fl.life -= 0.035;
      if (fl.life <= 0) { flashes.splice(f, 1); continue; }
      var rr = fl.r * (1.6 - fl.life * 0.6);
      var gr = g.createRadialGradient(fl.x, fl.y, 0, fl.x, fl.y, rr);
      gr.addColorStop(0, 'rgba(255,255,255,' + fl.life + ')'); gr.addColorStop(0.5, 'rgba(255,220,150,' + fl.life * 0.6 + ')'); gr.addColorStop(1, 'rgba(255,150,80,0)');
      g.fillStyle = gr; g.beginPath(); g.arc(fl.x, fl.y, rr, 0, Math.PI * 2); g.fill();
    }
    var aimingMe = m.phase === 'aim' && (m.turn === 0 || opts.showFoeAim);
    drawUnit(g, m.units[0], time, m.phase === 'aim' && m.turn === 0, opts.meName || t('me')(m.units[0].hp).split(' ')[0]);
    drawUnit(g, m.units[1], time, m.phase === 'aim' && m.turn === 1, opts.foeName || ('Lv' + m.level));
    if (aimingMe) drawAim(g, m, m.current(), opts.hint);
    for (var s = 0; s < m.shots.length; s++) drawShot(g, m.shots[s], time);
    for (var i = parts.length - 1; i >= 0; i--) {
      var q = parts[i]; q.vy += 0.18; q.x += q.vx; q.y += q.vy; q.life -= 0.015;
      if (q.life <= 0 || q.y > H) { parts.splice(i, 1); continue; }
      g.globalAlpha = Math.min(1, q.life * 1.6); g.fillStyle = q.c; g.fillRect(q.x, q.y, q.s, q.s);
    }
    g.globalAlpha = 1;
    for (var j = popups.length - 1; j >= 0; j--) {
      var u = popups[j]; u.life -= 0.014; u.y -= 0.6;
      if (u.life <= 0) { popups.splice(j, 1); continue; }
      g.globalAlpha = Math.min(1, u.life * 2); textOut(g, u.text, u.x, u.y, u.size, u.color);
    }
    g.globalAlpha = 1;
  }

  // ---------- game flow ----------
  var match = null, view = null, raf = 0, time = 0, last = 0, acc = 0, running = false, aiTimer = 0, aiAnim = null, firstShot = true;

  function newMatch() {
    match = new A.Match({ seed: (Date.now() ^ (Math.random() * 1e9)) >>> 0, level: level });
    view = new TerrainView(match);
    parts = []; popups = []; flashes = []; shake = 0; firstShot = true; aiAnim = null; clearTimeout(aiTimer);
    $('resultOver').classList.add('hide');
    $('home').classList.add('hide'); $('play').classList.remove('hide');
    track('play_start', { level: level });
    running = true; last = 0; acc = 0;
    cancelAnimationFrame(raf); raf = requestAnimationFrame(loop);
    updateUI();
  }

  function onEvents() {
    while (match.events.length) {
      var e = match.events.shift();
      if (e.type === 'fire') { buzz(15); if (e.side === 0) { firstShot = false; track('weapon_use', { kind: e.kind }); } }
      else if (e.type === 'boom') {
        view.scorch(e.x, e.y, e.r);
        flashes.push({ x: e.x, y: e.y, r: e.r * 1.4, life: 1 });
        shake = Math.max(shake, e.r * 0.45);
        var n = Math.min(70, 12 + Math.round(e.removed / 25));
        for (var k = 0; k < n; k++) {
          var a = -Math.PI * Math.random(), v = 1.2 + Math.random() * 3.8;
          parts.push({ x: e.x, y: e.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 0.8, life: 0.8 + Math.random() * 0.6, s: 1.5 + Math.random() * 2.5, c: Math.random() < 0.3 ? '#ffd9a0' : (Math.random() < 0.5 ? '#2f8a73' : '#78e6aa') });
        }
        e.hits.forEach(function (h) {
          var u = match.units[h.side]; u.hit = time;
          popups.push({ text: '−' + h.dmg, x: u.x, y: u.y - 62, size: 30, color: h.side === 0 ? '#ffb3a3' : '#fff2a8', life: 1.2 });
          if (h.dmg >= A.WEAPONS.spore.dmg * 0.9) popups.push({ text: t('direct'), x: u.x, y: u.y - 90, size: 22, color: '#ffffff', life: 1.2 });
        });
        buzz(e.hits.length ? [40, 30, 60] : 35);
      } else if (e.type === 'dig') { shake = Math.max(shake, 2); buzz(10); }
      else if (e.type === 'split') { flashes.push({ x: e.x, y: e.y, r: 10, life: 0.6 }); }
      else if (e.type === 'fall') { var fu = match.units[e.side]; popups.push({ text: t('fall') + ' −' + e.dmg, x: fu.x, y: fu.y - 62, size: 22, color: '#ffb3a3', life: 1.2 }); }
      else if (e.type === 'turn') { if (e.side === 1) scheduleAI(); }
      else if (e.type === 'over') { setTimeout(showResult, 900); }
    }
    if (match.dirty.length) {
      match.dirty.forEach(function (b) { view.redraw(b.x0, b.y0, b.x1, b.y1); });
      match.dirty.length = 0;
    }
  }

  function scheduleAI() {
    clearTimeout(aiTimer);
    aiTimer = setTimeout(function () {
      if (!running || match.phase !== 'aim' || match.turn !== 1) return;
      var u = match.current(), plan = match.aiPlan(1);
      u.weapon = plan.weapon;
      aiAnim = { from: [u.angle, u.power], to: [plan.angle, plan.power], t: 0 };
    }, 650);
  }

  function loop(now) {
    if (!running) return;
    if (!last) last = now;
    var dt = Math.min(0.05, (now - last) / 1000); last = now; time += dt;
    if (aiAnim && match.phase === 'aim' && match.turn === 1) {      // the rival visibly swings its barrel, then fires
      aiAnim.t += dt / 0.9;
      var k = Math.min(1, aiAnim.t), e = k * k * (3 - 2 * k);
      match.setAim(aiAnim.from[0] + (aiAnim.to[0] - aiAnim.from[0]) * e, aiAnim.from[1] + (aiAnim.to[1] - aiAnim.from[1]) * e);
      if (aiAnim.t >= 1.25) { aiAnim = null; match.fire(); }
    }
    acc += dt;
    while (acc >= A.DT) { match.step(); acc -= A.DT; }
    if (walking && match.phase === 'aim' && match.turn === 0) { for (var w = 0; w < 2; w++) match.walk(walking); }
    onEvents();
    render(match, view, time, ctx, { hint: firstShot && match.turn === 0 });
    updateUI();
    raf = requestAnimationFrame(loop);
  }

  function updateUI() {
    var me = match.units[0], foe = match.units[1], mine = match.phase === 'aim' && match.turn === 0;
    $('meLabel').textContent = t('me')(me.hp);
    $('foeLabel').textContent = t('foe')(match.level, foe.hp);
    $('hpMe').firstChild.style.width = me.hp + '%';
    $('hpFoe').firstChild.style.width = foe.hp + '%';
    $('windLabel').textContent = t('wind')(match.wind);
    $('turnLabel').textContent = match.phase === 'flying' || match.phase === 'settle' ? t('flying') : match.turn === 0 ? (firstShot ? t('myTurn') : t('myTurnNext')) : t('foeTurn');
    $('aimLabel').textContent = t('aim')(me.angle, me.power);
    $('fuelLabel').textContent = t('fuel')(me.fuel);
    $('fuelBar').style.width = (me.fuel / A.FUEL * 100) + '%';
    ['fireBtn', 'angDown', 'angUp', 'powDown', 'powUp', 'walkL', 'walkR'].forEach(function (id) { $(id).disabled = !mine; });
    var btns = $('wpnRow').children;
    for (var i = 0; i < btns.length; i++) {
      var id = btns[i].getAttribute('data-w');
      btns[i].className = 'wpn' + (me.weapon === id ? ' on' : '');
      btns[i].disabled = !mine || !(me.ammo[id] > 0);
      btns[i].lastChild.textContent = t('left')(me.ammo[id]);
    }
  }

  // ---------- input ----------
  var drag = null;
  function toWorld(e) { var r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H }; }
  $('arena').addEventListener('pointerdown', function (e) {
    if (!match || match.phase !== 'aim' || match.turn !== 0) return;
    drag = toWorld(e);
    try { $('arena').setPointerCapture(e.pointerId); } catch (er) {}
  });
  $('arena').addEventListener('pointermove', function (e) {
    if (!drag || match.phase !== 'aim' || match.turn !== 0) return;
    var p = toWorld(e), dx = drag.x - p.x, dy = drag.y - p.y;   // pull back: the shot goes the other way
    var len = Math.hypot(dx, dy);
    if (len < 6) return;
    match.setAim(Math.atan2(-dy, dx) * 180 / Math.PI < 0 ? (dx > 0 ? 0 : 180) : Math.atan2(-dy, dx) * 180 / Math.PI, Math.min(100, len / 2.2));
  });
  ['pointerup', 'pointercancel'].forEach(function (n) { $('arena').addEventListener(n, function () { drag = null; }); });

  function nudge(da, dp) { var u = match.current(); match.setAim(u.angle + da, u.power + dp); }
  function holdBtn(id, fn) {
    var timer = 0, el = $(id);
    var go = function (e) { e.preventDefault(); if (el.disabled) return; fn(); timer = setInterval(fn, 90); };
    var stop = function () { clearInterval(timer); };
    el.addEventListener('pointerdown', go);
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (n) { el.addEventListener(n, stop); });
  }
  holdBtn('angDown', function () { nudge(-1, 0); });
  holdBtn('angUp', function () { nudge(1, 0); });
  holdBtn('powDown', function () { nudge(0, -1); });
  holdBtn('powUp', function () { nudge(0, 1); });
  var walking = 0;
  ['walkL', 'walkR'].forEach(function (id) {
    var el = $(id), dir = id === 'walkL' ? -1 : 1;
    el.addEventListener('pointerdown', function (e) { e.preventDefault(); if (!el.disabled) walking = dir; });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (n) { el.addEventListener(n, function () { walking = 0; }); });
  });
  $('fireBtn').onclick = function () { if (match && match.turn === 0) match.fire(); };
  window.addEventListener('keydown', function (e) {
    if (!match || !running || match.phase !== 'aim' || match.turn !== 0) return;
    if (e.key === 'ArrowLeft') nudge(1, 0); else if (e.key === 'ArrowRight') nudge(-1, 0);
    else if (e.key === 'ArrowUp') nudge(0, 1); else if (e.key === 'ArrowDown') nudge(0, -1);
    else if (e.key === ' ' || e.key === 'Enter') match.fire();
  });

  function buildWeapons() {
    var row = $('wpnRow'); row.innerHTML = '';
    ['spore', 'split', 'digger'].forEach(function (id) {
      var b = document.createElement('button'); b.type = 'button'; b.setAttribute('data-w', id);
      var n = document.createElement('b'); n.textContent = t('weapons')[id];
      var s = document.createElement('span'); s.textContent = '';
      b.appendChild(n); b.appendChild(s);
      b.onclick = function () { if (match && match.turn === 0 && match.units[0].ammo[id] > 0) { match.units[0].weapon = id; updateUI(); } };
      row.appendChild(b);
    });
  }

  // ---------- result ----------
  function showResult() {
    var won = match.winner === 0, shots = match.units[0].shots;
    $('resultOver').classList.remove('hide');
    $('shareMsg').textContent = ''; $('shareLink').classList.add('hide');
    $('resTitle').textContent = won ? t('win') : t('lose');
    $('resSub').textContent = won ? t('winSub')(shots) : t('loseSub');
    track('match_end', { result: won ? 'win' : 'lose', shots: shots, level: match.level });
    if (won) {
      var beat = match.level;
      level = beat + 1; store.set('level', level);
      if (level > best) { best = level; store.set('best', best); }
      track('level_reached', { level: level });
      $('nextBtn').textContent = t('next')(level);
      $('shareBtn').classList.remove('hide');
      $('shareBtn').setAttribute('data-lv', beat); $('shareBtn').setAttribute('data-n', shots);
    } else {
      $('nextBtn').textContent = t('retry')(level);
      $('shareBtn').classList.add('hide');
    }
  }
  $('nextBtn').onclick = newMatch;
  $('homeBtn').onclick = goHome;
  $('quitBtn').onclick = goHome;
  function goHome() {
    running = false; cancelAnimationFrame(raf); clearTimeout(aiTimer);
    $('play').classList.add('hide'); $('home').classList.remove('hide');
    $('resultOver').classList.add('hide');
    renderHome();
  }
  $('startBtn').onclick = newMatch;
  $('shareBtn').onclick = function () {
    var url = location.origin && location.origin !== 'null' ? location.origin + location.pathname : location.href.split('?')[0];
    var text = t('shareText')(this.getAttribute('data-lv'), this.getAttribute('data-n'));
    track('share_click', { level: level });
    var showLink = function () { var el = $('shareLink'); el.value = url; el.classList.remove('hide'); el.select(); };
    var copy = function () {
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text + ' ' + url).then(function () { $('shareMsg').textContent = t('copied'); }, showLink);
      else showLink();
    };
    if (navigator.share) navigator.share({ title: 'MICROCOSM', text: text, url: url }).catch(function (e) { if (!e || e.name !== 'AbortError') copy(); });
    else copy();
  };

  // ---------- home ----------
  function renderTexts() {
    document.documentElement.lang = lang;
    $('langBtn').textContent = lang === 'ko' ? 'EN' : '한국어';
    var nodes = document.querySelectorAll('[data-t]');
    for (var i = 0; i < nodes.length; i++) { var v = T[lang][nodes[i].getAttribute('data-t')]; if (typeof v === 'string') nodes[i].textContent = v; }
    ['angDown', 'angUp', 'powDown', 'powUp', 'walkL', 'walkR'].forEach(function (id) { $(id).textContent = t(id); });
    buildWeapons();
    renderHome();
    if (match) updateUI();
  }
  function renderHome() {
    $('startBtn').textContent = t('start')(level);
    $('recordLine').textContent = t('record')(level, best);
  }
  $('langBtn').onclick = function () { lang = lang === 'ko' ? 'en' : 'ko'; store.set('lang', lang); renderTexts(); };

  // a still picture of a duel for the home screen
  function drawHero() {
    var hc = $('heroCv'), hg = hc.getContext('2d');
    hc.width = W * dpr; hc.height = H * dpr;
    var m = new A.Match({ seed: 42 }), v = new TerrainView(m);
    m.setAim(48, 72);
    m.units[1].angle = 128;
    m.shots.push({ kind: 'spore', x: W * 0.46, y: H * 0.18, vx: 1, vy: 0, t: 1, dig: 0, owner: 0, trail: m.predict(0, 48, 72, 1).pts.slice(0, 30) });
    render(m, v, 1, hg, { meName: lang === 'ko' ? '나' : 'You', foeName: 'Lv1' });
  }

  window.SS_TEST = { match: function () { return match; } };
  renderTexts();
  try { drawHero(); } catch (e) {}
})();

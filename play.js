/* MICROCOSM 스웜 러너 — screens, drawing, touch, progress, full-version unlock. Rules live in runner.js. */
(function () {
  'use strict';
  var C = window.MC_CONFIG || {};
  var R = window.Runner;
  var $ = function (id) { return document.getElementById(id); };

  // ---------- text ----------
  var T = {
    ko: {
      title: '스웜 러너', subtitle: '좌우로 끌어서 문을 고르고, 군단을 불려 보스를 깨요',
      stagesTitle: '스테이지', optionsTitle: '설정', footer: '모든 생물과 이름은 MICROCOSM이 직접 만든 거예요.',
      quit: '나가기', hint: '좌우로 끌어서 문을 고르세요',
      upsell: '스테이지 6~10과 보스 2마리는 정식판에서 열려요.',
      next: '다음 스테이지', cont: '한 번 더 (1회)', retry: '다시 하기', share: '결과 공유하기', home: '처음으로',
      haveKey: '이미 사셨나요? 메일로 받은 라이선스 키를 넣어 주세요.', unlock: '정식판 열기', close: '닫기',
      start: function (n) { return '스테이지 ' + n + ' 시작'; },
      stage: function (n) { return '스테이지 ' + n; },
      weapon: function (w) { return '무기 Lv' + w; },
      boss: '보스', locked: '정식판', notYet: '잠김',
      normal: '보통', hard: '하드 모드', hardLock: '하드 모드 · 정식판',
      vibOn: '진동 켜짐', vibOff: '진동 꺼짐',
      skins: ['청록 세포', '황금 세포', '보라 세포', '분홍 세포'],
      skinLock: '정식판',
      buyOpen: function (p) { return '정식판 열기' + (p ? ' · ' + p : ''); },
      buyTitle: function (p) { return 'MICROCOSM 스웜 러너 정식판' + (p ? ' ' + p : '') + ' (한 번 결제)'; },
      buyItems: ['스테이지 6~10 (보스 점액군주·심연핵 포함)', '하드 모드: 더 큰 적 군단과 더 센 보스', '군단 색 스킨 3가지'],
      buyBtn: 'Gumroad에서 구매하기',
      buyFine: '결제와 라이선스 키 발송은 Gumroad가 처리해요. 키는 이 휴대폰에만 저장돼요. 가격은 Gumroad 상품 페이지에 나온 금액이에요.',
      notReady: '구매 기능을 준비하고 있어요. 조금만 기다려 주세요.',
      checking: '확인하고 있어요…', keyOk: '정식판이 열렸어요.',
      keyBad: '키를 확인하지 못했어요. 메일에 있는 키를 그대로 붙여 넣어 주세요.',
      keyNet: '연결이 안 됐어요. 잠시 뒤에 다시 해 주세요.',
      clear: '클리어!', fail: '군단이 사라졌어요',
      left: function (n) { return '남은 군단 ' + n + '마리'; },
      failSub: function (n) { return '스테이지 ' + n + '에서 졌어요'; },
      allClear: '모든 스테이지를 깼어요!',
      wpnGate: '무기+1', bossHp: '체력',
      bosses: { sporeking: '포자왕', slimelord: '점액군주', abysscore: '심연핵' },
      shareText: function (n, s, c) { return 'MICROCOSM 스웜 러너 스테이지 ' + n + ' ' + s + ' 군단 ' + c + '마리로 클리어'; },
      copied: '링크를 복사했어요.', bossIn: '보스 등장!'
    },
    en: {
      title: 'Swarm Runner', subtitle: 'Drag to pick gates, grow your swarm, beat the boss',
      stagesTitle: 'Stages', optionsTitle: 'Options', footer: 'All creatures and names are original MICROCOSM designs.',
      quit: 'Quit', hint: 'Drag left or right to pick a gate',
      upsell: 'Stages 6–10 and 2 more bosses are in the full version.',
      next: 'Next stage', cont: 'One more try (once)', retry: 'Retry', share: 'Share result', home: 'Home',
      haveKey: 'Already bought it? Paste the license key from your email.', unlock: 'Unlock full version', close: 'Close',
      start: function (n) { return 'Start stage ' + n; },
      stage: function (n) { return 'Stage ' + n; },
      weapon: function (w) { return 'Weapon Lv' + w; },
      boss: 'Boss', locked: 'Full', notYet: 'Locked',
      normal: 'Normal', hard: 'Hard mode', hardLock: 'Hard mode · Full',
      vibOn: 'Vibration on', vibOff: 'Vibration off',
      skins: ['Teal cells', 'Gold cells', 'Violet cells', 'Pink cells'],
      skinLock: 'Full',
      buyOpen: function (p) { return 'Unlock full version' + (p ? ' · ' + p : ''); },
      buyTitle: function (p) { return 'MICROCOSM Swarm Runner full version' + (p ? ' ' + p : '') + ' (one-time)'; },
      buyItems: ['Stages 6–10 (bosses Slime Lord and Abyss Core)', 'Hard mode: bigger rival crowds, tougher bosses', '3 swarm color skins'],
      buyBtn: 'Buy on Gumroad',
      buyFine: 'Payment and the license key are handled by Gumroad. Your key is stored only on this phone. The price is the one shown on the Gumroad page.',
      notReady: 'Purchases are being set up. Please check back soon.',
      checking: 'Checking…', keyOk: 'Full version unlocked.',
      keyBad: "That key didn't check out. Paste it exactly as it appears in your email.",
      keyNet: "Couldn't connect. Please try again in a moment.",
      clear: 'Cleared!', fail: 'Your swarm is gone',
      left: function (n) { return n + ' left in your swarm'; },
      failSub: function (n) { return 'Lost on stage ' + n; },
      allClear: 'You beat every stage!',
      wpnGate: 'Gun +1', bossHp: 'HP',
      bosses: { sporeking: 'Spore King', slimelord: 'Slime Lord', abysscore: 'Abyss Core' },
      shareText: function (n, s, c) { return 'MICROCOSM Swarm Runner stage ' + n + ' ' + s + ' cleared with ' + c + ' left'; },
      copied: 'Link copied.', bossIn: 'Boss!'
    }
  };

  var store = {
    get: function (k, d) { try { var v = localStorage.getItem('sr_' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem('sr_' + k, JSON.stringify(v)); } catch (e) {} }
  };
  var lang = store.get('lang', (navigator.language || 'ko').toLowerCase().indexOf('ko') === 0 ? 'ko' : 'en');
  function t(k) { return T[lang][k]; }

  var SKINS = ['#62f0d0', '#ffd25e', '#c79bff', '#ff8fb6'];
  var FOE = '#ff9447', GOOD = '#4aa8ff', BAD = '#ff5d7a';

  // ---------- GA4 (only if an ID is set; never sends keys) ----------
  function track(name, params) { if (window.gtag && C.GA4_ID) window.gtag('event', name, params || {}); }
  if (C.GA4_ID) {
    var gs = document.createElement('script');
    gs.async = true; gs.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(C.GA4_ID);
    document.head.appendChild(gs);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date()); window.gtag('config', C.GA4_ID);
  }

  // ---------- progress ----------
  var full = !!store.get('full', false);
  var stars = store.get('stars', {});            // { "1": 3, ... }
  var hard = full && !!store.get('hard', false);
  var skin = full ? store.get('skin', 0) : 0;
  var vib = store.get('vib', true);
  var chosen = nextStage();

  function cleared(n) { return !!stars[(hard ? 'h' : '') + n]; }
  function starOf(n) { return stars[(hard ? 'h' : '') + n] || 0; }
  function maxOpen() {
    var m = 1;
    for (var n = 1; n <= R.STAGES; n++) if (cleared(n)) m = n + 1;
    return Math.min(R.STAGES, m);
  }
  function needsFull(n) { return n > R.FREE_STAGES && !full; }
  function nextStage() { return maxOpen(); }
  function starText(n) { var s = ''; for (var i = 0; i < 3; i++) s += i < n ? '★' : '☆'; return s; }

  function buzz(p) { if (vib && navigator.vibrate) { try { navigator.vibrate(p); } catch (e) {} } }

  // ---------- home ----------
  function renderTexts() {
    document.documentElement.lang = lang;
    $('langBtn').textContent = lang === 'ko' ? 'EN' : '한국어';
    var nodes = document.querySelectorAll('[data-t]');
    for (var i = 0; i < nodes.length; i++) {
      var v = T[lang][nodes[i].getAttribute('data-t')];
      if (typeof v === 'string') nodes[i].textContent = v;
    }
    var price = C.PRICE_LABEL || '';
    $('buyOpen').textContent = t('buyOpen')(price);
    $('upsellBtn').textContent = t('buyOpen')(price);
    $('buyTitle').textContent = t('buyTitle')(price);
    var ul = $('buyList'); ul.innerHTML = '';
    t('buyItems').forEach(function (s) { var li = document.createElement('li'); li.textContent = s; ul.appendChild(li); });
    $('buyBtn').textContent = t('buyBtn');
    $('buyFine').textContent = t('buyFine');
    renderHome();
  }

  function renderHome() {
    var open = maxOpen();
    if (chosen > open) chosen = open;
    $('startBtn').textContent = t('start')(chosen);
    var grid = $('stageGrid'); grid.innerHTML = '';
    for (var n = 1; n <= R.STAGES; n++) (function (n) {
      var b = document.createElement('button');
      b.type = 'button';
      var lockedByPay = needsFull(n), lockedByProgress = n > open;
      b.className = 'tile' + (R.BOSSES[n] ? ' boss' : '') + (n === chosen ? ' on' : '') + (lockedByPay || lockedByProgress ? ' lock' : '');
      var bb = document.createElement('b'); bb.textContent = n;
      var sp = document.createElement('span');
      sp.textContent = lockedByPay ? t('locked') : lockedByProgress ? t('notYet') : (R.BOSSES[n] && !cleared(n) ? t('boss') : starText(starOf(n)));
      b.appendChild(bb); b.appendChild(sp);
      b.setAttribute('aria-label', t('stage')(n));
      b.onclick = function () {
        if (lockedByPay) { openBuy('stage_' + n); return; }
        if (lockedByProgress) return;
        chosen = n; renderHome();
      };
      grid.appendChild(b);
    })(n);

    var mr = $('modeRow'); mr.innerHTML = '';
    [['normal', false], ['hard', true]].forEach(function (m) {
      var b = document.createElement('button'); b.type = 'button';
      b.className = 'opt' + (hard === m[1] ? ' on' : '') + (m[1] && !full ? ' lock' : '');
      b.textContent = m[1] && !full ? t('hardLock') : t(m[0]);
      b.onclick = function () {
        if (m[1] && !full) { openBuy('hard'); return; }
        hard = m[1]; store.set('hard', hard); chosen = nextStage(); renderHome();
      };
      mr.appendChild(b);
    });

    var sr = $('skinRow'); sr.innerHTML = '';
    SKINS.forEach(function (c, i) {
      var b = document.createElement('button'); b.type = 'button';
      var lock = i > 0 && !full;
      b.className = 'opt' + (skin === i ? ' on' : '') + (lock ? ' lock' : '');
      var dot = document.createElement('span'); dot.className = 'skin'; dot.style.background = c;
      b.appendChild(dot);
      b.appendChild(document.createTextNode(lock ? t('skinLock') : t('skins')[i]));
      b.setAttribute('aria-label', t('skins')[i]);
      b.onclick = function () { if (lock) { openBuy('skin'); return; } skin = i; store.set('skin', skin); renderHome(); };
      sr.appendChild(b);
    });

    $('vibBtn').textContent = vib ? t('vibOn') : t('vibOff');
    $('vibBtn').className = 'opt' + (vib ? ' on' : '');
    $('buyOpen').classList.toggle('hide', full);
  }
  $('vibBtn').onclick = function () { vib = !vib; store.set('vib', vib); renderHome(); };
  $('langBtn').onclick = function () { lang = lang === 'ko' ? 'en' : 'ko'; store.set('lang', lang); renderTexts(); };
  $('startBtn').onclick = function () { startStage(chosen); };

  // ---------- drawing helpers ----------
  var W = 360, H = 640, HOR = 168, D = 260;
  var cv = $('cv'), ctx = cv.getContext('2d');
  var dpr = Math.min(window.devicePixelRatio || 1, 2);
  cv.width = W * dpr; cv.height = H * dpr;
  var sprites = {};

  function sprite(color, r, spiky) {
    var key = color + '|' + r + '|' + (spiky ? 1 : 0);
    if (sprites[key]) return sprites[key];
    var pad = r * 1.6, size = Math.ceil((r + pad) * 2 * dpr);
    var c = document.createElement('canvas'); c.width = c.height = size;
    var g = c.getContext('2d'), m = size / 2, rr = r * dpr;
    var grad = g.createRadialGradient(m, m, 0, m, m, (r + pad) * dpr);
    grad.addColorStop(0, color + '99'); grad.addColorStop(0.4, color + '2a'); grad.addColorStop(1, color + '00');
    g.fillStyle = grad; g.fillRect(0, 0, size, size);
    g.fillStyle = color; g.beginPath();
    if (spiky) {
      for (var i = 0; i < 14; i++) {
        var a = i / 14 * Math.PI * 2, rad = i % 2 ? rr * 0.7 : rr * 1.15;
        if (i === 0) g.moveTo(m + Math.cos(a) * rad, m + Math.sin(a) * rad); else g.lineTo(m + Math.cos(a) * rad, m + Math.sin(a) * rad);
      }
      g.closePath();
    } else g.arc(m, m, rr, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = 'rgba(255,255,255,.6)';
    g.beginPath(); g.arc(m - rr * 0.3, m - rr * 0.35, rr * 0.32, 0, Math.PI * 2); g.fill();
    sprites[key] = { c: c, half: size / 2 / dpr };
    return sprites[key];
  }

  var cam = { z: 0, x: 0, shake: 0, sx: 0, sy: 0 };
  function proj(x, z) {
    var dz = z - cam.z;
    if (dz < -40) return null;
    var p = D / (D + Math.max(dz, -30));
    return { x: W / 2 + (x - cam.x * 0.35) * p * 1.05 + cam.sx, y: HOR + (H + 60 - HOR) * p + cam.sy, p: p };
  }

  function drawWorldBg(g, time) {
    var sky = ctx.createLinearGradient(0, 0, 0, HOR + 40);
    sky.addColorStop(0, '#04191c'); sky.addColorStop(1, '#0b3a3a');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
    // drifting background cells
    for (var i = 0; i < 14; i++) {
      var bx = (i * 97 + time * 6 * (i % 3 + 1)) % (W + 60) - 30, by = 30 + (i * 53) % (HOR - 20);
      ctx.globalAlpha = 0.10 + (i % 4) * 0.04; ctx.fillStyle = '#7fe3c4';
      ctx.beginPath(); ctx.arc(bx, by, 6 + (i % 5) * 5, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    // track (membrane channel)
    var a = proj(-R.LANE - 20, cam.z + 4000), b = proj(R.LANE + 20, cam.z + 4000), c = proj(R.LANE + 20, cam.z - 30), d = proj(-R.LANE - 20, cam.z - 30);
    var tr = ctx.createLinearGradient(0, HOR, 0, H);
    tr.addColorStop(0, '#0d3b3c'); tr.addColorStop(1, '#0a2226');
    ctx.fillStyle = tr;
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.lineTo(c.x, c.y); ctx.lineTo(d.x, d.y); ctx.closePath(); ctx.fill();
    // moving cross stripes
    ctx.strokeStyle = 'rgba(127,227,196,0.10)'; ctx.lineWidth = 1;
    var start = Math.floor(cam.z / 80) * 80;
    for (var z = start; z < cam.z + 2400; z += 80) {
      var l = proj(-R.LANE, z), r = proj(R.LANE, z);
      if (!l) continue;
      ctx.beginPath(); ctx.moveTo(l.x, l.y); ctx.lineTo(r.x, r.y); ctx.stroke();
    }
    // edges and centre line
    ctx.strokeStyle = 'rgba(127,227,196,0.35)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(d.x, d.y); ctx.moveTo(b.x, b.y); ctx.lineTo(c.x, c.y); ctx.stroke();
    var m1 = proj(0, cam.z + 4000), m2 = proj(0, cam.z - 30);
    ctx.setLineDash([10, 14]); ctx.strokeStyle = 'rgba(127,227,196,0.18)';
    ctx.beginPath(); ctx.moveTo(m1.x, m1.y); ctx.lineTo(m2.x, m2.y); ctx.stroke(); ctx.setLineDash([]);
  }

  function gateLabel(gt) {
    if (gt.op === 'add') return (gt.v >= 0 ? '+' : '−') + Math.abs(gt.v);
    if (gt.op === 'mul') return '×' + gt.v;
    if (gt.op === 'div') return '÷' + gt.v;
    return t('wpnGate');
  }
  function gateGood(gt) { return gt.op === 'mul' || gt.op === 'wpn' || (gt.op === 'add' && gt.v >= 0); }

  function drawGates(it, now) {
    for (var k = 0; k < 2; k++) {
      var gt = it.gates[k];
      var l = proj(gt.x0 + 6, it.z), r = proj(gt.x1 - 6, it.z);
      if (!l) return;
      var hgt = 92 * l.p, col = gateGood(gt) ? GOOD : BAD;
      var flash = gt.flash && now - gt.flash < 0.12;
      ctx.globalAlpha = it.used ? 0.18 : 0.78;
      ctx.fillStyle = flash ? '#ffffff' : col;
      roundRect(l.x, l.y - hgt, r.x - l.x, hgt, 8 * l.p); ctx.fill();
      ctx.globalAlpha = it.used ? 0.25 : 1;
      ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = Math.max(1, 2.5 * l.p);
      roundRect(l.x, l.y - hgt, r.x - l.x, hgt, 8 * l.p); ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.font = '800 ' + Math.round((gt.op === 'wpn' ? 26 : 40) * l.p) + 'px system-ui,sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(gateLabel(gt), (l.x + r.x) / 2, l.y - hgt / 2);
      ctx.globalAlpha = 1;
    }
  }

  function roundRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.closePath();
  }

  function label(text, x, y, size, color) {
    ctx.font = '900 ' + size + 'px system-ui,sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.lineWidth = Math.max(3, size / 6); ctx.strokeStyle = 'rgba(0,0,0,.75)';
    ctx.strokeText(text, x, y); ctx.fillStyle = color || '#fff'; ctx.fillText(text, x, y);
  }

  // place n dots inside a box in a stable pattern (golden angle)
  function cluster(cx, cz, rx, rz, n, color, spiky, time, wob) {
    var vis = Math.min(n, spiky ? 70 : 130);
    for (var i = 0; i < vis; i++) {
      var f = Math.sqrt((i + 0.5) / vis), a = i * 2.39996;
      var x = cx + Math.cos(a) * f * rx + Math.sin(time * 6 + i) * wob;
      var z = cz + Math.sin(a) * f * rz;
      var p = proj(x, z);
      if (!p) continue;
      var sp = sprite(color, 6, spiky);
      var s = sp.half * p.p * 1.25;
      ctx.drawImage(sp.c, p.x - s, p.y - s - Math.abs(Math.sin(time * 9 + i)) * 3 * p.p, s * 2, s * 2);
    }
  }

  var popups = [], parts = [];
  function popup(text, color, x, y, size) {
    size = Math.min(size || 30, Math.round(300 / Math.max(3, String(text).length) * 1.1));
    var half = String(text).length * size * 0.32 + 8;
    x = Math.max(half, Math.min(W - half, x));
    popups.push({ text: text, color: color, x: x, y: y, life: 1, size: size });
  }
  function burst(x, y, color, k) {
    for (var i = 0; i < k; i++) {
      var a = Math.random() * Math.PI * 2, v = 1 + Math.random() * 3.5;
      parts.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1, life: 0.6 + Math.random() * 0.5, c: color, s: 1.5 + Math.random() * 2.5 });
    }
  }

  function drawGame(g, time) {
    var col = SKINS[skin] || SKINS[0];
    cam.z = g.z - 70; cam.x += (g.x - cam.x) * 0.15;
    if (cam.shake > 0) { cam.shake *= 0.86; cam.sx = (Math.random() - 0.5) * cam.shake; cam.sy = (Math.random() - 0.5) * cam.shake; if (cam.shake < 0.3) cam.shake = cam.sx = cam.sy = 0; }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawWorldBg(g, time);

    // far to near
    var list = g.stage.items.filter(function (it) { return it.z > cam.z - 20 && it.z < cam.z + 2600; }).sort(function (a, b) { return b.z - a.z; });
    var boss = g.stage.boss;
    if (boss && boss.z < cam.z + 2600) drawBoss(boss, time);
    if (!boss) {
      var fl = proj(-R.LANE, g.stage.length), fr = proj(R.LANE, g.stage.length);
      if (fl) { ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.fillRect(fl.x, fl.y - 3 * fl.p, fr.x - fl.x, 6 * fl.p); }
    }
    list.forEach(function (it) {
      if (it.k === 'gates') drawGates(it, time);
      else if (it.k === 'mob' && it.n > 0 && !it.done || (it === g.fightWith && it.n > 0)) {
        var cx = (it.x0 + it.x1) / 2, rx = (it.x1 - it.x0) / 2 - 12;
        var rz = Math.min(60, 12 + Math.sqrt(it.n) * 3);
        cluster(cx, it.z + rz, rx, rz, it.n, FOE, true, time, 1.5);
        var lp = proj(cx, it.z + rz * 2 + 10);
        if (lp) label(String(it.n), lp.x, lp.y - 36 * lp.p, Math.max(14, Math.round(38 * lp.p)), '#ffd2b0');
      }
    });

    // bullets
    ctx.fillStyle = '#e9fffa';
    for (var b = 0; b < g.bullets.length; b++) {
      var bu = g.bullets[b], p1 = proj(bu.x, bu.z), p2 = proj(bu.x, bu.z - 30);
      if (!p1 || !p2) continue;
      ctx.globalAlpha = 0.9; ctx.strokeStyle = col; ctx.lineWidth = Math.max(1.5, 4 * p1.p);
      ctx.beginPath(); ctx.moveTo(p2.x, p2.y - 14 * p2.p); ctx.lineTo(p1.x, p1.y - 14 * p1.p); ctx.stroke();
    }
    ctx.globalAlpha = 1;

    // swarm
    if (g.count > 0) {
      var spread = g.spread();
      cluster(g.x, g.z, spread, spread * 0.55, g.count, col, false, time, 1.2);
      var sp = proj(g.x, g.z + spread * 0.6);
      label(String(g.count), sp.x, sp.y - 58 * sp.p, 34, '#ffffff');
    }

    // particles and popups (screen space)
    for (var i = parts.length - 1; i >= 0; i--) {
      var q = parts[i]; q.x += q.vx; q.y += q.vy; q.vy += 0.08; q.life -= 0.016;
      if (q.life <= 0) { parts.splice(i, 1); continue; }
      ctx.globalAlpha = Math.min(1, q.life * 1.5); ctx.fillStyle = q.c;
      ctx.beginPath(); ctx.arc(q.x, q.y, q.s, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    for (var j = popups.length - 1; j >= 0; j--) {
      var u = popups[j]; u.life -= 0.018; u.y -= 1.1;
      if (u.life <= 0) { popups.splice(j, 1); continue; }
      ctx.globalAlpha = Math.min(1, u.life * 2);
      var sc = 1 + (1 - u.life) * 0.35;
      label(u.text, u.x, u.y, Math.round(u.size * sc), u.color);
    }
    ctx.globalAlpha = 1;
  }

  function drawBoss(b, time) {
    var p = proj(0, b.z);
    if (!p) return;
    var pulse = 1 + Math.sin(time * 3) * 0.04 + (b.warn ? Math.sin(time * 40) * 0.05 : 0);
    var r = 95 * p.p * pulse;
    var cx = p.x, cy = p.y - r * 0.9;
    var tone = b.id === 'sporeking' ? '#b6e35a' : b.id === 'slimelord' ? '#5ad1b0' : '#a25cff';
    // tendrils
    ctx.strokeStyle = tone; ctx.lineWidth = Math.max(2, 9 * p.p); ctx.lineCap = 'round';
    for (var i = 0; i < 7; i++) {
      var a = Math.PI * (0.15 + i / 6 * 0.7), w = Math.sin(time * 2 + i) * 0.25;
      ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * r * 0.7, cy + Math.sin(a) * r * 0.7);
      ctx.quadraticCurveTo(cx + Math.cos(a + w) * r * 1.4, cy + Math.sin(a + w) * r * 1.3, cx + Math.cos(a - w) * r * 1.8, cy + Math.sin(a) * r * 1.6);
      ctx.stroke();
    }
    var gr = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.3, r * 0.1, cx, cy, r);
    gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.25, tone); gr.addColorStop(1, '#10251f');
    ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
    // nucleus rings
    ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = Math.max(1, 4 * p.p);
    ctx.beginPath(); ctx.arc(cx + r * 0.15, cy + r * 0.1, r * 0.38, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx + r * 0.15, cy + r * 0.1, r * 0.18, 0, Math.PI * 2); ctx.stroke();
    // name and health
    var name = t('bosses')[b.id];
    label(name, cx, cy - r - 30 * p.p, Math.max(14, Math.round(30 * p.p)), '#ffffff');
    var bw = Math.max(90, 220 * p.p), by = cy - r - 12 * p.p;
    ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(cx - bw / 2, by - 6, bw, 12);
    ctx.fillStyle = tone; ctx.fillRect(cx - bw / 2, by - 6, bw * Math.max(0, b.hp / b.max), 12);
    label(t('bossHp') + ' ' + Math.ceil(b.hp), cx, by + 18, 13, '#ffffff');
  }

  // ---------- play loop ----------
  var game = null, raf = 0, last = 0, acc = 0, time = 0, running = false, curStage = 1;

  function fitCanvas() {
    var vw = window.innerWidth, vh = window.innerHeight;
    var scale = Math.min(vw / W, vh / H);
    cv.style.width = Math.round(W * scale) + 'px';
    cv.style.height = Math.round(H * scale) + 'px';
  }
  window.addEventListener('resize', fitCanvas);

  function startStage(n) {
    if (needsFull(n)) { openBuy('stage_' + n); return; }
    curStage = n;
    game = new R.Game(n, { hard: hard, seed: (Date.now() >>> 0) });
    popups = []; parts = []; cam.x = 0; cam.shake = 0;
    $('home').classList.add('hide'); $('play').classList.remove('hide');
    $('resultOver').classList.add('hide');
    $('hint').style.opacity = 1;
    setTimeout(function () { $('hint').style.opacity = 0; }, 2200);
    fitCanvas();
    track('play_start', { stage: n, hard: hard ? 1 : 0 });
    running = true; last = 0; acc = 0;
    cancelAnimationFrame(raf); raf = requestAnimationFrame(loop);
  }

  function handleEvents() {
    while (game.events.length) {
      var e = game.events.shift();
      var sp = proj(game.x, game.z + 40) || { x: W / 2, y: H * 0.8 };
      if (e.type === 'gate') {
        var good = e.good;
        var txt = e.text === 'wpn' ? t('wpnGate') : (e.diff >= 0 ? '+' : '−') + Math.abs(e.diff);
        popup(txt, good ? '#9fd8ff' : '#ff9eae', sp.x, sp.y - 110, 34);
        burst(sp.x, sp.y - 80, good ? GOOD : BAD, 18);
        if (!good) cam.shake = Math.max(cam.shake, 6);
        buzz(good ? 12 : 30);
      } else if (e.type === 'gateUp') {
        e.g.flash = time;
      } else if (e.type === 'clash') {
        cam.shake = Math.max(cam.shake, 9); buzz(35);
      } else if (e.type === 'mobDown') {
        var mp = proj((e.it.x0 + e.it.x1) / 2, e.it.z);
        if (mp) burst(mp.x, mp.y - 20, FOE, 22);
      } else if (e.type === 'fightWon') {
        burst(sp.x, sp.y - 60, '#ffffff', 16);
      } else if (e.type === 'boss') {
        popup(t('bossIn'), '#ffd25e', W / 2, H * 0.42, 40); buzz([40, 60, 40]);
      } else if (e.type === 'bossWarn') {
        cam.shake = Math.max(cam.shake, 3);
      } else if (e.type === 'bossSlam') {
        cam.shake = 18; buzz(70);
        if (e.loss) popup('−' + e.loss, '#ff9eae', sp.x, sp.y - 110, 36);
        burst(sp.x, sp.y - 50, BAD, 26);
      } else if (e.type === 'bossHit') {
        if (Math.random() < 0.15) { var bp = proj((Math.random() - 0.5) * 120, game.stage.boss.z); if (bp) burst(bp.x, bp.y - 90 * bp.p, '#ffffff', 2); }
      } else if (e.type === 'win') {
        buzz([30, 40, 30]); setTimeout(showResult, 650);
      } else if (e.type === 'fail') {
        cam.shake = 14; buzz(120); setTimeout(showResult, 650);
      }
    }
  }

  function loop(now) {
    if (!running) return;
    if (!last) last = now;
    var dt = Math.min(0.1, (now - last) / 1000); last = now;
    acc += dt; time += dt;
    while (acc >= R.DT) { game.step(); acc -= R.DT; }
    handleEvents();
    drawGame(game, time);
    $('hudStage').textContent = t('stage')(curStage) + (hard ? ' · ' + t('hard') : '');
    $('hudWeapon').textContent = t('weapon')(game.weapon);
    raf = requestAnimationFrame(loop);
  }

  // touch / mouse: drag moves the swarm by the same distance the finger moves
  var drag = null;
  function worldPerPx() { return (R.LANE * 2) / (cv.getBoundingClientRect().width * 0.78); }
  $('play').addEventListener('pointerdown', function (e) {
    if (!game || e.target.closest('.over') || e.target.id === 'quit') return;
    drag = { x: e.clientX, tx: game.tx };
    try { $('play').setPointerCapture(e.pointerId); } catch (er) {}
  });
  $('play').addEventListener('pointermove', function (e) {
    if (!drag || !game) return;
    game.setTarget(drag.tx + (e.clientX - drag.x) * worldPerPx());
  });
  ['pointerup', 'pointercancel'].forEach(function (n) { $('play').addEventListener(n, function () { drag = null; }); });
  window.addEventListener('keydown', function (e) {
    if (!game || !running) return;
    if (e.key === 'ArrowLeft') game.setTarget(game.tx - 40);
    if (e.key === 'ArrowRight') game.setTarget(game.tx + 40);
  });

  // ---------- result ----------
  function showResult() {
    var g = game, won = g.phase === 'win';
    $('resultOver').classList.remove('hide');
    $('shareMsg').textContent = ''; $('shareLink').classList.add('hide');
    $('resTitle').textContent = won ? t('clear') : t('fail');
    $('resStars').textContent = won ? starText(g.stars) : '';
    $('resSub').textContent = won ? t('left')(g.count) : t('failSub')(curStage);
    $('contBtn').classList.toggle('hide', won || !g.canContinue());
    $('shareBtn').classList.toggle('hide', !won);
    var hasNext = curStage < R.STAGES;
    $('nextBtn').classList.toggle('hide', !won || !hasNext);
    var showUpsell = won && curStage === R.FREE_STAGES && !full;
    $('resUpsell').classList.toggle('hide', !showUpsell);
    if (showUpsell) $('nextBtn').classList.add('hide');
    if (won) {
      var key = (hard ? 'h' : '') + curStage;
      var firstTime = !stars[key];
      if (!stars[key] || stars[key] < g.stars) { stars[key] = g.stars; store.set('stars', stars); }
      track('stage_clear', { stage: curStage, stars: g.stars, hard: hard ? 1 : 0 });
      if (firstTime && hasNext) track('stage_reached', { stage: curStage + 1, hard: hard ? 1 : 0 });
      if (!hasNext) $('resSub').textContent = t('left')(g.count) + ' · ' + t('allClear');
    } else {
      track('stage_fail', { stage: curStage, hard: hard ? 1 : 0 });
    }
  }
  $('contBtn').onclick = function () {
    if (game && game.doContinue()) { $('resultOver').classList.add('hide'); buzz(20); }
  };
  $('retryBtn').onclick = function () { startStage(curStage); };
  $('nextBtn').onclick = function () { startStage(curStage + 1); };
  $('upsellBtn').onclick = function () { openBuy('after_stage5'); };
  $('homeBtn').onclick = goHome;
  $('quit').onclick = goHome;
  function goHome() {
    running = false; cancelAnimationFrame(raf);
    $('play').classList.add('hide'); $('home').classList.remove('hide');
    chosen = Math.min(maxOpen(), full ? R.STAGES : R.FREE_STAGES);
    renderHome();
  }

  function shareUrl() { return location.origin && location.origin !== 'null' ? location.origin + location.pathname : location.href.split('?')[0]; }
  function showLink(url) { var el = $('shareLink'); el.value = url; el.classList.remove('hide'); el.select(); }
  $('shareBtn').onclick = function () {
    var url = shareUrl(), text = t('shareText')(curStage, starText(game.stars), game.count);
    track('share_click', { stage: curStage });
    var copy = function () {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text + ' ' + url).then(function () { $('shareMsg').textContent = t('copied'); }, function () { showLink(url); });
      } else showLink(url);
    };
    if (navigator.share) navigator.share({ title: 'MICROCOSM', text: text, url: url }).catch(function (e) { if (!e || e.name !== 'AbortError') copy(); });
    else copy();
  };

  // ---------- buy / unlock ----------
  function msg(id, text, kind) { var el = $(id); el.textContent = text; el.className = 'msg' + (kind ? ' ' + kind : ''); }
  function openBuy(from) {
    msg('keyMsg', '');
    $('buyModal').classList.remove('hide');
    track('full_click', { from: from || 'button' });
  }
  $('buyOpen').onclick = function () { openBuy('home'); };
  $('buyClose').onclick = function () { $('buyModal').classList.add('hide'); };
  $('buyModal').onclick = function (e) { if (e.target === this) this.classList.add('hide'); };
  $('buyBtn').href = C.GUMROAD_URL || '#';
  $('buyBtn').onclick = function (e) {
    track('buy_click', {});
    if (!C.GUMROAD_URL) { e.preventDefault(); msg('keyMsg', t('notReady'), 'err'); }
  };
  $('keyBtn').onclick = function () {
    var key = $('keyInput').value.trim();
    if (!C.WORKER_URL) { msg('keyMsg', t('notReady'), 'err'); return; }
    if (!/^[A-Za-z0-9-]{8,64}$/.test(key)) { msg('keyMsg', t('keyBad'), 'err'); return; }
    msg('keyMsg', t('checking'));
    fetch(C.WORKER_URL.replace(/\/$/, '') + '/unlock', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ license_key: key })
    }).then(function (r) { return r.json(); }).then(function (j) {
      if (j && j.ok) {
        full = true; store.set('full', true); store.set('license', key);
        msg('keyMsg', t('keyOk'), 'ok');
        track('unlock_success', {});
        renderHome();
        setTimeout(function () { $('buyModal').classList.add('hide'); }, 1200);
      } else msg('keyMsg', t('keyBad'), 'err');
    }).catch(function () { msg('keyMsg', t('keyNet'), 'err'); });
  };

  // ---------- home preview: a small demo run that plays by itself ----------
  var hero = $('heroCv'), hctx = hero.getContext('2d');
  hero.width = 360 * dpr; hero.height = 220 * dpr;
  var demo = null, demoT = 0, demoRaf = 0;
  function demoLoop(now) {
    if ($('home').classList.contains('hide')) { demoRaf = requestAnimationFrame(demoLoop); return; }
    if (!demo || demo.phase === 'win' || demo.phase === 'fail' || demo.z > 2600) demo = new R.Game(2, { seed: 5 });
    var gate = demo.stage.items.find(function (it) { return it.k === 'gates' && !it.used && it.z > demo.z; });
    if (gate) {
      var a = R.applyGate(demo.count, gate.gates[0]) + (gate.gates[0].op === 'wpn' ? 30 : 0);
      var b = R.applyGate(demo.count, gate.gates[1]) + (gate.gates[1].op === 'wpn' ? 30 : 0);
      demo.setTarget(a >= b ? -75 : 75);
    }
    demo.step(); demo.events.length = 0;
    demoT += 1 / 60;
    var saveCtx = ctx, saveH = H;
    ctx = hctx; H = 220 * 1.6;
    hctx.save(); hctx.setTransform(dpr, 0, 0, dpr, 0, 0); hctx.translate(0, -125); hctx.scale(1, 1);
    // reuse the game renderer on the small canvas
    var keepPop = popups, keepParts = parts; popups = []; parts = [];
    drawGameOn(demo, demoT);
    popups = keepPop; parts = keepParts;
    hctx.restore();
    ctx = saveCtx; H = saveH;
    demoRaf = requestAnimationFrame(demoLoop);
  }
  function drawGameOn(g, tm) {
    var col = SKINS[skin] || SKINS[0];
    cam.z = g.z - 70; cam.x += (g.x - cam.x) * 0.15; cam.sx = cam.sy = 0;
    drawWorldBg(g, tm);
    g.stage.items.filter(function (it) { return it.z > cam.z - 20 && it.z < cam.z + 2000; })
      .sort(function (a, b) { return b.z - a.z; })
      .forEach(function (it) {
        if (it.k === 'gates') drawGates(it, tm);
        else if (it.k === 'mob' && it.n > 0 && !it.done) cluster((it.x0 + it.x1) / 2, it.z + 20, (it.x1 - it.x0) / 2 - 12, 20, it.n, FOE, true, tm, 1.5);
      });
    if (g.count > 0) {
      var spread = g.spread();
      cluster(g.x, g.z, spread, spread * 0.55, g.count, col, false, tm, 1.2);
      var sp = proj(g.x, g.z + spread * 0.6);
      label(String(g.count), sp.x, sp.y - 58 * sp.p, 34, '#ffffff');
    }
  }

  // read-only hook for the headless tests in test/
  window.SR_TEST = { game: function () { return game; } };

  renderTexts();
  demoRaf = requestAnimationFrame(demoLoop);
})();

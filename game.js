/* MICROCOSM 군단 대결 — screens, drawing, free-play limit, unlock and league. */
(function () {
  'use strict';
  var C = window.MC_CONFIG || {};
  var S = window.MicroSim;
  var $ = function (id) { return document.getElementById(id); };

  // ---------- text (Korean / English) ----------
  var T = {
    ko: {
      title: '군단 대결', subtitle: '숫자 3개로 만드는 30초 생존 대결',
      pickSpecies: '1. 종 고르기', setStats: '2. 숫자 3개 정하기', custom: '3. 군단 이름과 색',
      start: '대결 시작', league: '이번 주 리그', enterLeague: '이 군단으로 이번 주 리그 출전 등록',
      foeTop: '상대 (위쪽, 네모)', mineBottom: '내 군단 (아래쪽, 동그라미)', speed2: '2배 빠르게 보기', speed1: '보통 속도로 보기',
      mineLeft: '내 군단 남은 수', foeLeft: '상대 남은 수', time: '걸린 시간', record: '내 전적',
      share: '결과 공유하기', watch: 'MICROCOSM 다음 EP 보기', again: '다시 하기',
      footer: '모든 생물과 이름은 MICROCOSM이 직접 만든 것이에요. 대결 결과는 시뮬레이션이에요.',
      haveKey: '이미 사셨나요? 메일로 받은 라이선스 키를 넣어 주세요.', unlock: '출전권 열기', close: '닫기',
      replayWatch: '대결 다시 보기 (무료)', replayChallenge: '이 군단에게 도전하기',
      size: '군체 크기', sizeHint: '마릿수 (많을수록 떼로 싸워요)',
      body: '몸집', bodyHint: '크기·체력 (클수록 느려요)',
      aggr: '공격성', aggrHint: '돌진과 공격 속도 (높으면 덜 버텨요)',
      pointsLeft: function (n) { return '남은 포인트 ' + n + ' / 합계 최대 ' + S.BUDGET; },
      playsLeft: function (n) { return '오늘 남은 무료 대결 ' + n + '판'; },
      unlimited: '출전권 사용 중 · 대결 무제한',
      noPlays: '오늘 무료 대결 3판을 다 했어요. 내일 다시 오거나 출전권으로 계속할 수 있어요.',
      buyOpen: function (p) { return '출전권 ' + p + ' · 무제한 대결 + 쇼츠 출전'; },
      buyTitle: function (p) { return 'MICROCOSM 출전권 ' + p + ' (한 번 결제)'; },
      buyItems: ['대결 무제한', '새 종 3가지: 바크·지프·모스', '군단 이름과 색 꾸미기',
        '이번 주 리그 출전: 리그 대결은 MICROCOSM 쇼츠 에피소드로 만들어져요'],
      buyBtn: 'Gumroad에서 구매하기',
      buyFine: '결제와 라이선스 키 발송은 Gumroad에서 처리돼요. 키는 이 휴대폰에만 저장돼요. 출전 군단이 많으면 모든 이름이 영상에 나오지 않을 수 있어요.',
      notReady: '구매 기능을 준비하고 있어요. 조금만 기다려 주세요.',
      checking: '확인하고 있어요…', keyOk: '출전권이 열렸어요. 이제 무제한으로 대결할 수 있어요.',
      keyBad: '키를 확인하지 못했어요. 메일에 있는 키를 그대로 붙여 넣어 주세요.',
      keyNet: '연결이 안 됐어요. 잠시 뒤에 다시 해 주세요.',
      locked: '출전권', customLock: '이름과 색 꾸미기는 출전권으로 열려요.',
      defaultName: '내 군단', foeName: '야생 군단',
      win: '승리!', lose: '패배', draw: '무승부',
      subWin: '내 군단이 살아남았어요', subLose: '상대 군단이 살아남았어요', subDraw: '둘 다 비슷하게 버텼어요',
      sec: '초', recordFmt: function (w, l) { return w + '승 ' + l + '패'; },
      units: function (n) { return n + '마리'; },
      shareText: function (res, name) { return 'MICROCOSM 군단 대결에서 ' + name + '이(가) ' + res + '. 같은 대결 다시 보기 →'; },
      copied: '링크를 복사했어요.',
      replayFrom: function (a, b) { return '친구가 보낸 대결이에요: ' + a + ' vs ' + b; },
      leagueInfo: function (w) { return w + ' 리그 · 한 출전권당 한 군단 · 다시 등록하면 그 주 군단이 바뀌어요'; },
      leagueOk: '이번 주 리그에 등록됐어요.', leagueBad: '등록하지 못했어요. 잠시 뒤에 다시 해 주세요.',
      leagueCount: function (n) { return '이번 주 출전 ' + n + '팀'; },
      species: {
        lumi: ['루미', '균형형 · 기본 종'], bark: ['바크', '단단한 껍질 · 느림'],
        zip: ['지프', '아주 빠름 · 약한 몸'], moss: ['모스', '조금씩 회복 · 약한 공격']
      }
    },
    en: {
      title: 'Colony Battle', subtitle: 'Set 3 numbers, watch a 30-second survival battle',
      pickSpecies: '1. Pick a species', setStats: '2. Set 3 numbers', custom: '3. Colony name and color',
      start: 'Start battle', league: "This week's league", enterLeague: "Enter this colony in this week's league",
      foeTop: 'Rival (top, squares)', mineBottom: 'Yours (bottom, circles)', speed2: 'Watch at 2x', speed1: 'Watch at normal speed',
      mineLeft: 'Yours left', foeLeft: 'Rival left', time: 'Time', record: 'Your record',
      share: 'Share result', watch: 'Watch the next MICROCOSM episode', again: 'Play again',
      footer: 'All creatures and names are original MICROCOSM designs. Battles are simulations.',
      haveKey: 'Already bought it? Paste the license key from your email.', unlock: 'Unlock pass', close: 'Close',
      replayWatch: 'Watch this battle (free)', replayChallenge: 'Challenge this colony',
      size: 'Colony size', sizeHint: 'How many (more = swarm)',
      body: 'Body', bodyHint: 'Size and health (bigger = slower)',
      aggr: 'Aggression', aggrHint: 'Charge and attack speed (higher = less durable)',
      pointsLeft: function (n) { return n + ' points left / max total ' + S.BUDGET; },
      playsLeft: function (n) { return n + ' free battles left today'; },
      unlimited: 'Pass active · unlimited battles',
      noPlays: "You've used today's 3 free battles. Come back tomorrow or keep going with a pass.",
      buyOpen: function (p) { return p + ' pass · unlimited battles + enter the shorts'; },
      buyTitle: function (p) { return 'MICROCOSM pass ' + p + ' (one-time)'; },
      buyItems: ['Unlimited battles', '3 new species: Bark, Zip, Moss', 'Custom colony name and color',
        "Enter this week's league: league battles become a MICROCOSM shorts episode"],
      buyBtn: 'Buy on Gumroad',
      buyFine: 'Payment and the license key are handled by Gumroad. Your key is stored only on this phone. With many entries, not every name may appear on screen.',
      notReady: 'Purchases are being set up. Please check back soon.',
      checking: 'Checking…', keyOk: 'Pass unlocked. Battle as much as you like.',
      keyBad: "That key didn't check out. Paste it exactly as it appears in your email.",
      keyNet: "Couldn't connect. Please try again in a moment.",
      locked: 'Pass', customLock: 'Name and color unlock with the pass.',
      defaultName: 'My colony', foeName: 'Wild colony',
      win: 'Victory!', lose: 'Defeat', draw: 'Draw',
      subWin: 'Your colony survived', subLose: 'The rival colony survived', subDraw: 'Both held on about equally',
      sec: 's', recordFmt: function (w, l) { return w + 'W ' + l + 'L'; },
      units: function (n) { return String(n); },
      shareText: function (res, name) { return name + ' — ' + res + ' in MICROCOSM Colony Battle. Watch the same battle →'; },
      copied: 'Link copied.',
      replayFrom: function (a, b) { return 'A friend sent you a battle: ' + a + ' vs ' + b; },
      leagueInfo: function (w) { return 'League ' + w + ' · one colony per pass · entering again replaces it for that week'; },
      leagueOk: "Entered in this week's league.", leagueBad: "Couldn't enter. Please try again in a moment.",
      leagueCount: function (n) { return n + ' colonies this week'; },
      species: {
        lumi: ['Lumi', 'Balanced · starter'], bark: ['Bark', 'Hard shell · slow'],
        zip: ['Zip', 'Very fast · fragile'], moss: ['Moss', 'Slowly heals · weak bite']
      }
    }
  };

  var store = {
    get: function (k, d) { try { var v = localStorage.getItem('mc_' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem('mc_' + k, JSON.stringify(v)); } catch (e) {} }
  };

  var lang = store.get('lang', (navigator.language || 'ko').toLowerCase().indexOf('ko') === 0 ? 'ko' : 'en');
  function t(k) { return T[lang][k]; }

  var COLORS = ['#7fe3c4', '#8fb8ff', '#ffcf6b', '#ff9ec7', '#c6a6ff', '#9be37f', '#ff9b6b', '#f2f2f2'];
  var FOE_COLOR = '#c9d3d8';

  // ---------- analytics (GA4, only if an ID is set; never sends keys or names) ----------
  function track(name, params) {
    if (window.gtag && C.GA4_ID) window.gtag('event', name, params || {});
  }
  if (C.GA4_ID) {
    var gs = document.createElement('script');
    gs.async = true; gs.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(C.GA4_ID);
    document.head.appendChild(gs);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date()); window.gtag('config', C.GA4_ID);
  }

  // ---------- state ----------
  var unlocked = !!store.get('unlocked', false);
  var colony = store.get('colony', { species: 'lumi', size: 5, body: 5, aggr: 5 });
  colony = S.normalize(colony);
  var colonyName = store.get('name', '');
  var colonyColor = store.get('color', COLORS[0]);
  if (!unlocked) { colony.species = 'lumi'; }
  var record = store.get('record', { w: 0, l: 0 });
  var replay = parseReplay();

  function kstDay() { return new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10); }
  function playsLeft() {
    if (unlocked) return Infinity;
    var p = store.get('plays', { d: '', n: 0 });
    if (p.d !== kstDay()) return C.FREE_PER_DAY || 3;
    return Math.max(0, (C.FREE_PER_DAY || 3) - p.n);
  }
  function usePlay() {
    if (unlocked) return;
    var p = store.get('plays', { d: '', n: 0 });
    if (p.d !== kstDay()) p = { d: kstDay(), n: 0 };
    p.n++; store.set('plays', p);
  }
  function myName() { return (unlocked && colonyName.trim()) ? colonyName.trim() : t('defaultName'); }
  function myColor() { return unlocked ? colonyColor : COLORS[0]; }

  // ---------- home screen ----------
  function renderTexts() {
    document.documentElement.lang = lang;
    $('langBtn').textContent = lang === 'ko' ? 'EN' : '한국어';
    var nodes = document.querySelectorAll('[data-t]');
    for (var i = 0; i < nodes.length; i++) {
      var v = T[lang][nodes[i].getAttribute('data-t')];
      if (typeof v === 'string') nodes[i].textContent = v;
    }
    $('buyOpen').textContent = t('buyOpen')(C.PRICE_LABEL || '$9');
    $('buyTitle').textContent = t('buyTitle')(C.PRICE_LABEL || '$9');
    var ul = $('buyList'); ul.innerHTML = '';
    t('buyItems').forEach(function (s) { var li = document.createElement('li'); li.textContent = s; ul.appendChild(li); });
    $('buyBtn').textContent = t('buyBtn');
    $('buyFine').textContent = t('buyFine');
    $('colonyName').placeholder = t('defaultName');
    renderHome();
  }

  function renderHome() {
    var box = $('speciesBox'); box.innerHTML = '';
    Object.keys(S.SPECIES).forEach(function (id) {
      var sp = S.SPECIES[id], txt = t('species')[id];
      var b = document.createElement('button');
      b.className = 'sp' + (colony.species === id ? ' on' : '') + (sp.paid && !unlocked ? ' lock' : '');
      var bb = document.createElement('b'); bb.textContent = txt[0];
      var ss = document.createElement('span'); ss.textContent = txt[1];
      b.appendChild(bb); b.appendChild(ss);
      if (sp.paid && !unlocked) { var tg = document.createElement('span'); tg.className = 'tag'; tg.textContent = t('locked'); b.appendChild(tg); }
      b.onclick = function () {
        if (sp.paid && !unlocked) { openBuy('species'); return; }
        colony.species = id; save(); renderHome();
      };
      box.appendChild(b);
    });

    var sb = $('statsBox'); sb.innerHTML = '';
    [['size', 'sizeHint'], ['body', 'bodyHint'], ['aggr', 'aggrHint']].forEach(function (p) {
      var k = p[0];
      var row = document.createElement('div'); row.className = 'stat';
      var lbl = document.createElement('div'); lbl.className = 'lbl';
      var lb = document.createElement('b'); lb.textContent = t(k);
      var ls = document.createElement('span'); ls.textContent = t(p[1]);
      lbl.appendChild(lb); lbl.appendChild(ls);
      var st = document.createElement('div'); st.className = 'step';
      var minus = document.createElement('button'); minus.textContent = '−'; minus.setAttribute('aria-label', t(k) + ' -');
      var out = document.createElement('output'); out.textContent = colony[k];
      var plus = document.createElement('button'); plus.textContent = '+'; plus.setAttribute('aria-label', t(k) + ' +');
      minus.onclick = function () { if (colony[k] > S.MIN) { colony[k]--; save(); renderHome(); } };
      plus.onclick = function () { if (colony[k] < S.MAX && used() < S.BUDGET) { colony[k]++; save(); renderHome(); } };
      st.appendChild(minus); st.appendChild(out); st.appendChild(plus);
      row.appendChild(lbl); row.appendChild(st); sb.appendChild(row);
    });
    $('pointsLeft').textContent = t('pointsLeft')(S.BUDGET - used());

    var nameIn = $('colonyName');
    nameIn.value = colonyName; nameIn.disabled = !unlocked;
    var cb = $('colorBox'); cb.innerHTML = '';
    COLORS.forEach(function (c) {
      var b = document.createElement('button');
      b.style.background = c; b.className = myColor() === c ? 'on' : '';
      b.setAttribute('aria-label', c);
      b.onclick = function () { if (!unlocked) { openBuy('color'); return; } colonyColor = c; save(); renderHome(); };
      cb.appendChild(b);
    });
    $('customLock').textContent = unlocked ? '' : t('customLock');

    var left = playsLeft();
    $('playsLeft').textContent = unlocked ? t('unlimited') : (left > 0 ? t('playsLeft')(left) : t('noPlays'));
    $('startBtn').disabled = left <= 0;
    $('buyOpen').classList.toggle('hide', unlocked);
    $('leagueCard').classList.toggle('hide', !unlocked);
    if (unlocked) $('leagueInfo').textContent = t('leagueInfo')(isoWeek());

    if (replay) {
      $('replayBanner').classList.remove('hide');
      $('replayText').textContent = t('replayFrom')(replay.an, replay.bn);
    }
  }
  function used() { return colony.size + colony.body + colony.aggr; }
  function save() {
    store.set('colony', colony); store.set('name', colonyName); store.set('color', colonyColor);
  }
  $('colonyName').addEventListener('input', function (e) { colonyName = e.target.value.slice(0, 16); save(); });
  $('langBtn').onclick = function () { lang = lang === 'ko' ? 'en' : 'ko'; store.set('lang', lang); renderTexts(); };

  // ---------- share links (same seed + colonies = same battle) ----------
  function encCol(c) { return [c.species, c.size, c.body, c.aggr].join('.'); }
  function decCol(s) {
    var p = String(s || '').split('.');
    return S.normalize({ species: p[0], size: p[1], body: p[2], aggr: p[3] });
  }
  function cleanName(s, d) {
    s = String(s || '').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, 16);
    return s || d;
  }
  function parseReplay() {
    try {
      var q = new URLSearchParams(location.search);
      if (!q.get('a') || !q.get('b') || !q.get('s')) return null;
      return {
        a: decCol(q.get('a')), b: decCol(q.get('b')), seed: (parseInt(q.get('s'), 10) >>> 0),
        an: cleanName(q.get('an'), T[lang].defaultName), bn: cleanName(q.get('bn'), T[lang].foeName),
        ac: /^#[0-9a-f]{6}$/i.test(q.get('ac') || '') ? q.get('ac') : COLORS[0]
      };
    } catch (e) { return null; }
  }
  function shareUrl(m) {
    var base = location.origin && location.origin !== 'null' ? location.origin + location.pathname : location.href.split('?')[0];
    var q = new URLSearchParams({ a: encCol(m.a), b: encCol(m.b), s: String(m.seed), an: m.an, bn: m.bn, ac: m.ac });
    return base + '?' + q.toString();
  }

  // ---------- battle ----------
  var cv = $('cv'), ctx = cv.getContext('2d');
  var dpr = Math.min(window.devicePixelRatio || 1, 2);
  cv.width = S.W * dpr; cv.height = S.H * dpr;
  var match = null, battle = null, speed = 1, raf = 0, last = 0, acc = 0, particles = [], sprites = {}, isReplay = false;

  function sprite(color, r, square) {
    var key = color + r.toFixed(1) + (square ? 's' : 'c');
    if (sprites[key]) return sprites[key];
    var pad = r * 2.2, size = Math.ceil((r + pad) * 2 * dpr);
    var c = document.createElement('canvas'); c.width = c.height = size;
    var g = c.getContext('2d'), m = size / 2;
    var grad = g.createRadialGradient(m, m, 0, m, m, (r + pad) * dpr);
    grad.addColorStop(0, color + 'aa'); grad.addColorStop(0.35, color + '33'); grad.addColorStop(1, color + '00');
    g.fillStyle = grad; g.fillRect(0, 0, size, size);
    g.fillStyle = color;
    g.beginPath();
    if (square) {
      var h = r * dpr * 0.95;
      g.moveTo(m, m - h * 1.2); g.lineTo(m + h * 1.2, m); g.lineTo(m, m + h * 1.2); g.lineTo(m - h * 1.2, m); g.closePath();
    } else g.arc(m, m, r * dpr, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = 'rgba(255,255,255,.55)';
    g.beginPath(); g.arc(m - r * dpr * 0.3, m - r * dpr * 0.3, r * dpr * 0.3, 0, Math.PI * 2); g.fill();
    sprites[key] = { c: c, half: size / 2 / dpr };
    return sprites[key];
  }

  function drawBackground() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var g = ctx.createRadialGradient(S.W / 2, S.H / 2, 40, S.W / 2, S.H / 2, S.H * 0.7);
    g.addColorStop(0, '#0f1a20'); g.addColorStop(1, '#05080a');
    ctx.fillStyle = g; ctx.fillRect(0, 0, S.W, S.H);
    ctx.strokeStyle = 'rgba(127,227,196,0.05)'; ctx.lineWidth = 1;
    for (var x = 0; x <= S.W; x += 24) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, S.H); ctx.stroke(); }
    for (var y = 0; y <= S.H; y += 24) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(S.W, y); ctx.stroke(); }
  }

  function draw() {
    drawBackground();
    // spores from fallen creatures
    for (var i = particles.length - 1; i >= 0; i--) {
      var p = particles[i];
      p.x += p.vx; p.y += p.vy; p.vx *= 0.96; p.vy *= 0.96; p.life -= 0.016;
      if (p.life <= 0) { particles.splice(i, 1); continue; }
      ctx.globalAlpha = Math.max(0, p.life) * 0.8;
      ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(p.x, p.y, p.s, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    var u = battle.units;
    for (var j = 0; j < u.length; j++) {
      var a = u[j];
      if (!a.alive) continue;
      var col = a.side === 0 ? match.ac : FOE_COLOR;
      var sp = sprite(col, a.r, a.side === 1);
      ctx.globalAlpha = 0.45 + 0.55 * Math.max(0, a.hp / a.maxhp);
      ctx.drawImage(sp.c, a.x - sp.half, a.y - sp.half, sp.half * 2, sp.half * 2);
      if (a.hit > 0) {
        ctx.globalAlpha = 0.8; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.arc(a.x, a.y, a.r + 2, 0, Math.PI * 2); ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
  }

  function hud() {
    var s = battle.stats();
    $('hudMine').textContent = match.an + ' · ' + t('units')(s[0].alive) + ' / ' + s[0].total;
    $('hudFoe').textContent = match.bn + ' · ' + t('units')(s[1].alive) + ' / ' + s[1].total;
    $('timer').textContent = battle.t.toFixed(1) + ' / ' + S.DURATION + t('sec');
  }

  function loop(now) {
    if (!last) last = now;
    acc += Math.min(0.1, (now - last) / 1000) * speed; last = now;
    while (acc >= S.DT && !battle.done) {
      battle.step(); acc -= S.DT;
      while (battle.events.length) {
        var e = battle.events.shift(), c = e.side === 0 ? match.ac : FOE_COLOR;
        for (var k = 0; k < 9; k++) {
          var ang = Math.random() * Math.PI * 2, v = 0.4 + Math.random() * 1.4;
          particles.push({ x: e.x, y: e.y, vx: Math.cos(ang) * v, vy: Math.sin(ang) * v, life: 0.9 + Math.random() * 0.6, s: 1 + Math.random() * 1.6, c: c });
        }
      }
    }
    draw(); hud();
    if (battle.done) { setTimeout(showResult, 700); return; }
    raf = requestAnimationFrame(loop);
  }

  function startMatch(m, replayOnly) {
    match = m; isReplay = !!replayOnly;
    battle = new S.Battle(m.a, m.b, m.seed);
    particles = []; speed = 1; acc = 0; last = 0;
    $('speedBtn').textContent = t('speed2');
    show('battle');
    track('play_start', { species: m.a.species, size: m.a.size, body: m.a.body, aggr: m.a.aggr, replay: isReplay ? 1 : 0 });
    cancelAnimationFrame(raf); raf = requestAnimationFrame(loop);
  }

  $('speedBtn').onclick = function () {
    speed = speed === 1 ? 2 : 1;
    this.textContent = speed === 1 ? t('speed2') : t('speed1');
  };

  function newSeed() { return Math.floor(Math.random() * 4294967295) >>> 0; }

  $('startBtn').onclick = function () {
    if (playsLeft() <= 0) { openBuy('limit'); return; }
    usePlay();
    var r = S.rng(newSeed());
    var foe = S.randomColony(r);
    startMatch({ a: S.normalize(colony), b: foe, seed: newSeed(), an: myName(), bn: t('foeName'), ac: myColor() }, false);
  };

  $('replayWatch').onclick = function () {
    startMatch({ a: replay.a, b: replay.b, seed: replay.seed, an: replay.an, bn: replay.bn, ac: replay.ac }, true);
  };
  $('replayChallenge').onclick = function () {
    if (playsLeft() <= 0) { openBuy('limit'); return; }
    usePlay();
    startMatch({ a: S.normalize(colony), b: replay.a, seed: newSeed(), an: myName(), bn: replay.an, ac: myColor() }, false);
  };

  // ---------- result ----------
  var lastResult = null;
  function showResult() {
    var w = battle.winner(), s = battle.stats();
    var key = w === 0 ? 'win' : w === 1 ? 'lose' : 'draw';
    if (!isReplay) {
      if (w === 0) record.w++; else if (w === 1) record.l++;
      store.set('record', record);
    }
    lastResult = key;
    $('resTitle').textContent = t(key);
    $('resSub').textContent = t(key === 'win' ? 'subWin' : key === 'lose' ? 'subLose' : 'subDraw');
    $('resMine').textContent = s[0].alive + ' / ' + s[0].total;
    $('resFoe').textContent = s[1].alive + ' / ' + s[1].total;
    $('resTime').textContent = battle.t.toFixed(1) + t('sec');
    $('resRecord').textContent = t('recordFmt')(record.w, record.l);
    $('shareMsg').textContent = '';
    show('result');
    track('play_end', { result: key, seconds: Math.round(battle.t), replay: isReplay ? 1 : 0 });
  }

  function showLink(url) {
    var el = $('shareLink'); el.value = url; el.classList.remove('hide'); el.focus(); el.select();
  }
  function copyLink(text, url) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text + ' ' + url).then(function () { $('shareMsg').textContent = t('copied'); }, function () { showLink(url); });
    } else showLink(url);
  }
  $('shareBtn').onclick = function () {
    var url = shareUrl(match), text = t('shareText')(t(lastResult), match.an);
    track('share_click', { result: lastResult });
    $('shareLink').classList.add('hide');
    if (navigator.share) {
      navigator.share({ title: 'MICROCOSM', text: text, url: url }).catch(function (e) {
        if (!e || e.name !== 'AbortError') copyLink(text, url);
      });
    } else copyLink(text, url);
  };
  $('watchBtn').href = C.YOUTUBE_URL || 'https://www.youtube.com/@microcosm_sim';
  $('againBtn').onclick = function () { show('home'); renderHome(); };

  function show(id) {
    ['home', 'battle', 'result'].forEach(function (x) { $(x).classList.toggle('hide', x !== id); });
    window.scrollTo(0, 0);
  }

  // ---------- buy / unlock ----------
  function openBuy(from) {
    $('keyMsg').textContent = ''; $('keyMsg').className = 'msg';
    $('buyModal').classList.remove('hide');
    track('buy_open', { from: from || 'button' });
  }
  $('buyOpen').onclick = function () { openBuy('button'); };
  $('buyClose').onclick = function () { $('buyModal').classList.add('hide'); };
  $('buyModal').onclick = function (e) { if (e.target === this) this.classList.add('hide'); };
  $('buyBtn').href = C.GUMROAD_URL || '#';
  $('buyBtn').onclick = function (e) {
    track('buy_click', {});
    if (!C.GUMROAD_URL) { e.preventDefault(); msg('keyMsg', t('notReady'), 'err'); }
  };
  function msg(id, text, kind) { var el = $(id); el.textContent = text; el.className = 'msg' + (kind ? ' ' + kind : ''); }

  function api(path, body) {
    return fetch(C.WORKER_URL.replace(/\/$/, '') + path, {
      method: body ? 'POST' : 'GET',
      headers: body ? { 'Content-Type': 'application/json' } : {},
      body: body ? JSON.stringify(body) : undefined
    }).then(function (r) { return r.json().then(function (j) { j._status = r.status; return j; }); });
  }

  $('keyBtn').onclick = function () {
    var key = $('keyInput').value.trim();
    if (!C.WORKER_URL) { msg('keyMsg', t('notReady'), 'err'); return; }
    if (!/^[A-Za-z0-9-]{8,64}$/.test(key)) { msg('keyMsg', t('keyBad'), 'err'); return; }
    msg('keyMsg', t('checking'));
    api('/unlock', { license_key: key }).then(function (j) {
      if (j.ok) {
        unlocked = true; store.set('unlocked', true); store.set('license', key);
        msg('keyMsg', t('keyOk'), 'ok');
        track('unlock_success', {});
        renderHome(); loadLeague();
        setTimeout(function () { $('buyModal').classList.add('hide'); }, 1200);
      } else msg('keyMsg', t('keyBad'), 'err');
    }).catch(function () { msg('keyMsg', t('keyNet'), 'err'); });
  };

  // ---------- weekly league (pass holders) ----------
  function isoWeek() {
    var d = new Date(Date.now() + 9 * 3600e3);
    var day = d.getUTCDay() || 7;
    d.setUTCDate(d.getUTCDate() + 4 - day);
    var y = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
    var w = Math.ceil(((d - y) / 864e5 + 1) / 7);
    return d.getUTCFullYear() + '-W' + (w < 10 ? '0' : '') + w;
  }
  $('enterLeague').onclick = function () {
    if (!C.WORKER_URL) { msg('leagueMsg', t('notReady'), 'err'); return; }
    var c = S.normalize(colony);
    msg('leagueMsg', t('checking'));
    api('/enter', {
      license_key: store.get('license', ''), name: myName(), color: myColor(),
      species: c.species, size: c.size, body: c.body, aggr: c.aggr, wins: record.w
    }).then(function (j) {
      if (j.ok) { msg('leagueMsg', t('leagueOk'), 'ok'); loadLeague(); }
      else msg('leagueMsg', t('leagueBad'), 'err');
    }).catch(function () { msg('leagueMsg', t('keyNet'), 'err'); });
  };
  function loadLeague() {
    if (!unlocked || !C.WORKER_URL) return;
    api('/league').then(function (j) {
      if (!j.ok) return;
      var ul = $('leagueList'); ul.innerHTML = '';
      var head = document.createElement('li'); head.textContent = t('leagueCount')(j.count || 0); ul.appendChild(head);
      (j.entries || []).slice(0, 20).forEach(function (e) {
        var li = document.createElement('li');
        var a = document.createElement('span'); a.textContent = e.colony_name;
        var b = document.createElement('span');
        b.textContent = (T[lang].species[e.species] || [e.species])[0] + ' ' + e.size + '·' + e.body + '·' + e.aggr;
        li.appendChild(a); li.appendChild(b); ul.appendChild(li);
      });
    }).catch(function () {});
  }

  renderTexts();
  loadLeague();
})();

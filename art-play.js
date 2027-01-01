/* MICROCOSM 포자 포격전 — screens, drawing, touch, computer turns.
   Rules live in artillery.js; stages, quests and looks live in quests.js. */
(function () {
  'use strict';
  var C = window.MC_CONFIG || {};
  var A = window.Artillery, Q = window.Quests;
  var $ = function (id) { return document.getElementById(id); };
  var W = A.W, H = A.H;

  // ---------- text ----------
  var T = {
    ko: {
      title: '포자 포격전', subtitle: '바람을 읽고 쏘는 차례 포격 대결. 3개 지역, 12스테이지',
      how1: '화면을 뒤로 당겨서 각도와 힘을 정하고 발사해요',
      how2: '바람은 차례마다 바뀌어요. 위쪽 화살표와 숫자를 보세요',
      how3: '별 목표를 채우면 포자를 받아요. 포자로 새 모습을 사요',
      footer: '모든 생물과 이름은 MICROCOSM이 직접 만든 거예요.',
      adv: function (n) { return n > 12 ? '모험 · 전부 깼어요!' : '모험 이어하기 · ' + n + '스테이지'; },
      advSub: function (s) { return '별 ' + s + ' / 36'; },
      free: function (lv) { return '자유 대전 · 상대 Lv' + lv; },
      collect: '꾸미기', looks: '내 포자포 모습', shells: '포탄',
      coins: function (n) { return '포자 ' + n; }, starsChip: function (n) { return '별 ' + n + ' / 36'; },
      dailyTitle: '오늘의 퀘스트', dailyBonus: function (done) { return done ? '오늘 퀘스트를 다 끝냈어요. 보너스 포자 40개를 받았어요.' : '셋 다 끝내면 보너스 포자 40개를 더 줘요.'; },
      qDone: '완료', mapTitle: '모험 지도', back: '뒤로', go: '출전', close: '닫기',
      lockTxt: '앞 스테이지를 깨면 열려요', boss: '대장',
      starsTxt: function (n) { return '별 ' + n + '/3'; },
      fire: '발사', quit: '나가기', share: '결과 공유하기', home: '처음으로',
      me: function (hp) { return '나 ' + hp; },
      wind: function (w) { return w === 0 ? '바람 없음' : '바람 ' + (w < 0 ? '← ' : '') + Math.abs(w).toFixed(1) + (w > 0 ? ' →' : ''); },
      myTurn: '내 차례: 화면을 뒤로 당겨 조준하세요', myTurnNext: '내 차례', foeTurn: '상대가 조준하고 있어요…', foeMove: '상대가 자리를 옮겨요…', flying: '날아가는 중…',
      banMe: '내 차례', banFoe: '상대 차례',
      aim: function (a, p, n) { return '각도 ' + Math.round(a) + '° · 힘 ' + Math.round(p) + ' · 쏜 횟수 ' + n; },
      angDown: '각도 −', angUp: '각도 +', powDown: '힘 −', powUp: '힘 +', walkL: '◀ 이동', walkR: '이동 ▶',
      fuel: function (f) { return '이동 연료 ' + Math.round(f); },
      weapons: { spore: '포자탄', split: '분열탄', digger: '굴착탄', bounce: '튕김탄', mega: '왕포자탄' },
      weaponHint: { spore: '기본, 무제한', split: '공중에서 셋으로 갈라져요', digger: '흙을 뚫고 들어가 터져요', bounce: '땅에서 두 번 튕긴 뒤 터져요', mega: '아주 크게 터져요, 한 판에 1발' },
      shellLock: function (n) { return n + '스테이지를 깨면 열려요'; }, shellOpen: '열림',
      left: function (n) { return n === Infinity ? '무제한' : n + '발'; },
      win: '승리!', lose: '패배', winSub: function (n) { return n + '발 만에 상대를 쓰러뜨렸어요'; }, loseSub: '이번엔 상대가 이겼어요. 다시 해 볼까요?',
      met: '달성', notMet: '못함', reward: function (n) { return n > 0 ? '포자 +' + n : ''; },
      questDone: function (q) { return '퀘스트 완료: ' + q; }, bonusDone: '오늘 퀘스트 전부 완료: 보너스 +40',
      unlocked: function (w) { return '새 포탄이 열렸어요: ' + w; },
      nextStage: function (n) { return '다음 스테이지 · ' + n; }, toMap: '모험 지도로', retry: '다시 도전',
      nextFree: function (lv) { return '다음 상대 Lv' + lv; }, retryFree: function (lv) { return '다시 도전 · Lv' + lv; },
      direct: '정통!', fall: '추락', acid: '산성', ko: 'KO!', bounce: '퉁!',
      buy: function (n) { return '포자 ' + n + '개로 사기'; }, use: '쓰기', using: '쓰는 중', need: function (n) { return '포자 ' + n + '개 필요'; },
      freeFoe: function (lv) { return '떠돌이 Lv' + lv; },
      shareText: function (s) { return 'MICROCOSM 포자 포격전 ' + s; },
      shareStage: function (n, st) { return n + '스테이지를 별 ' + st + '개로 깼어요'; }, shareFree: function (lv, n) { return 'Lv' + lv + ' 상대를 ' + n + '발 만에 이겼어요'; },
      copied: '링크를 복사했어요.'
    },
    en: {
      title: 'Spore Siege', subtitle: 'Turn-based artillery. 3 lands, 12 stages',
      how1: 'Drag back on the field to set angle and power, then fire',
      how2: 'The wind changes every turn. Check the arrow and number at the top',
      how3: 'Star goals give spores. Spend spores on new looks',
      footer: 'All creatures and names are original MICROCOSM designs.',
      adv: function (n) { return n > 12 ? 'Adventure · all cleared!' : 'Continue adventure · stage ' + n; },
      advSub: function (s) { return s + ' / 36 stars'; },
      free: function (lv) { return 'Free duel · rival Lv' + lv; },
      collect: 'Looks', looks: 'Your cannon', shells: 'Shells',
      coins: function (n) { return n + ' spores'; }, starsChip: function (n) { return n + ' / 36 stars'; },
      dailyTitle: 'Daily quests', dailyBonus: function (done) { return done ? 'All done today. You got the 40-spore bonus.' : 'Finish all three for a 40-spore bonus.'; },
      qDone: 'Done', mapTitle: 'Adventure map', back: 'Back', go: 'Fight', close: 'Close',
      lockTxt: 'Clear the stage before', boss: 'Boss',
      starsTxt: function (n) { return n + '/3 stars'; },
      fire: 'Fire', quit: 'Quit', share: 'Share result', home: 'Home',
      me: function (hp) { return 'You ' + hp; },
      wind: function (w) { return w === 0 ? 'No wind' : 'Wind ' + (w < 0 ? '← ' : '') + Math.abs(w).toFixed(1) + (w > 0 ? ' →' : ''); },
      myTurn: 'Your turn: drag back on the field to aim', myTurnNext: 'Your turn', foeTurn: 'Your rival is aiming…', foeMove: 'Your rival is moving…', flying: 'In the air…',
      banMe: 'Your turn', banFoe: 'Rival\'s turn',
      aim: function (a, p, n) { return 'Angle ' + Math.round(a) + '° · Power ' + Math.round(p) + ' · Shots ' + n; },
      angDown: 'Angle −', angUp: 'Angle +', powDown: 'Power −', powUp: 'Power +', walkL: '◀ Move', walkR: 'Move ▶',
      fuel: function (f) { return 'Move fuel ' + Math.round(f); },
      weapons: { spore: 'Spore', split: 'Split', digger: 'Digger', bounce: 'Bouncer', mega: 'Mega' },
      weaponHint: { spore: 'Basic, unlimited', split: 'Breaks into three in the air', digger: 'Bores into ground, then bursts', bounce: 'Bounces twice, then bursts', mega: 'Huge blast, one per duel' },
      shellLock: function (n) { return 'Clear stage ' + n + ' to unlock'; }, shellOpen: 'Unlocked',
      left: function (n) { return n === Infinity ? '∞' : n + ' left'; },
      win: 'Victory!', lose: 'Defeat', winSub: function (n) { return 'You took down the rival in ' + n + ' shots'; }, loseSub: 'The rival won this time. Try again?',
      met: 'Done', notMet: 'Missed', reward: function (n) { return n > 0 ? '+' + n + ' spores' : ''; },
      questDone: function (q) { return 'Quest done: ' + q; }, bonusDone: 'All daily quests done: +40 bonus',
      unlocked: function (w) { return 'New shell unlocked: ' + w; },
      nextStage: function (n) { return 'Next stage · ' + n; }, toMap: 'Adventure map', retry: 'Try again',
      nextFree: function (lv) { return 'Next rival Lv' + lv; }, retryFree: function (lv) { return 'Try again · Lv' + lv; },
      direct: 'Direct hit!', fall: 'Fall', acid: 'Acid', ko: 'KO!', bounce: 'Boing!',
      buy: function (n) { return 'Buy for ' + n; }, use: 'Use', using: 'In use', need: function (n) { return 'Needs ' + n + ' spores'; },
      freeFoe: function (lv) { return 'Drifter Lv' + lv; },
      shareText: function (s) { return 'MICROCOSM Spore Siege: ' + s; },
      shareStage: function (n, st) { return 'cleared stage ' + n + ' with ' + st + ' stars'; }, shareFree: function (lv, n) { return 'beat a Lv' + lv + ' rival in ' + n + ' shots'; },
      copied: 'Link copied.'
    }
  };
  var store = {
    get: function (k, d) { try { var v = localStorage.getItem('ss_' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem('ss_' + k, JSON.stringify(v)); } catch (e) {} }
  };
  // The player's own pick wins. Otherwise: on CrazyGames the SDK's locale (English until it answers, and when it
  // gives none), elsewhere the browser's language.
  var langPicked = store.get('lang', null) !== null;
  function langOf(loc) { return String(loc || '').toLowerCase().indexOf('ko') === 0 ? 'ko' : 'en'; }
  var lang = store.get('lang', (C.PLATFORM || 'web') === 'crazygames' ? 'en' : langOf(navigator.language || 'ko'));
  function t(k) { return T[lang][k]; }
  var level = store.get('level', 1), best = store.get('best', 1);
  var prog = store.get('prog', null) || Q.freshProgress();
  ['stars', 'skins', 'shells'].forEach(function (k) { if (!prog[k]) prog[k] = Q.freshProgress()[k]; });
  function saveProg() { store.set('prog', prog); }
  function today() { return Q.dayKey(new Date()); }
  var vib = true;
  function buzz(p) { if (vib && navigator.vibrate) { try { navigator.vibrate(p); } catch (e) {} } }

  // ---------- GA4 (only if an ID is set) ----------
  function track(name, params) { if (window.gtag && C.GA4_ID) window.gtag('event', name, params || {}); count(name, params); }

  // ---------- our own counter: play_start, stage_clear, sky_ad_view, sky_ad_click ----------
  // Sends one row per event to Supabase: event, stage, ad, source, platform. No id, no time from the device, nothing personal.
  var CNT = C.COUNTER || {}, COUNTED = { play_start: 1, stage_clear: 1, sky_ad_view: 1, sky_ad_click: 1 };
  function visitSource() {
    var p = (C.PLATFORM || 'web');
    if (p === 'itch') return 'itch.io';
    var u = '', r = '';
    try { u = (new URLSearchParams(location.search).get('utm_source') || '').toLowerCase(); } catch (e) {}
    try { r = document.referrer ? new URL(document.referrer).hostname.toLowerCase() : ''; } catch (e) {}
    var s = u || r;
    if (!s) return 'direct';
    if (/youtube|youtu\.be/.test(s)) return 'youtube';
    if (/itch/.test(s)) return 'itch.io';
    if (r && r === location.hostname && !u) return 'direct';
    return 'other';
  }
  var SOURCE = visitSource();
  function count(name, params) {
    if (!COUNTED[name] || !CNT.URL || !CNT.KEY || (C.PLATFORM || 'web') === 'crazygames' || !window.fetch) return;
    var p = params || {}, row = { event: name, source: SOURCE, platform: C.PLATFORM || 'web' };
    if ((name === 'stage_clear' || name === 'play_start') && p.stage >= 1 && p.stage <= 12) row.stage = p.stage | 0;
    if (/^sky_ad_/.test(name) && /^[a-z0-9_]{1,20}$/.test(p.ad || '')) row.ad = p.ad;
    try {
      window.fetch(CNT.URL.replace(/\/$/, '') + '/rest/v1/spore_events', {
        method: 'POST', keepalive: true, mode: 'cors', credentials: 'omit', referrerPolicy: 'no-referrer',
        headers: { 'Content-Type': 'application/json', apikey: CNT.KEY, Authorization: 'Bearer ' + CNT.KEY, Prefer: 'return=minimal' },
        body: JSON.stringify(row)
      }).catch(function () {});
    } catch (e) {}
  }
  if (C.GA4_ID) {
    var gs = document.createElement('script');
    gs.async = true; gs.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(C.GA4_ID);
    document.head.appendChild(gs);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date()); window.gtag('config', C.GA4_ID);
  }

  // ---------- platform: CrazyGames SDK and a between-rounds ad hook ----------
  var PLATFORM = C.PLATFORM || 'web', CG = null, cgPlaying = false;
  if (PLATFORM === 'crazygames' && window.CrazyGames && window.CrazyGames.SDK) {
    try {
      var sdk = window.CrazyGames.SDK, ip = sdk.init();
      var ready = function () {
        if (sdk.environment === 'crazygames' || sdk.environment === 'local') { CG = sdk; if (cgPlaying) gameplay(true); }
        cgLocale();
      };
      if (ip && ip.then) ip.then(ready, function () { CG = null; }); else ready();
    } catch (e) { CG = null; }
  }
  // CrazyGames asks games to follow SDK.user.systemInfo.locale and fall back to English.
  var booted = false;
  function cgLocale() {
    if (langPicked) return;
    var loc = '';
    try { loc = window.CrazyGames.SDK.user.systemInfo.locale; } catch (e) {}
    var next = langOf(loc);
    if (next === lang) return;
    lang = next;
    if (booted) renderTexts();
  }
  function gameplay(on) { cgPlaying = on; if (CG && CG.game) { try { if (on) CG.game.gameplayStart(); else CG.game.gameplayStop(); } catch (e) {} } }
  // Runs next() after an ad break between rounds, where a platform offers one; otherwise at once.
  // window.MC_AD_BREAK lets another ad service (for example Google's H5 games ads, once approved) plug in later.
  function adBreak(next) {
    var done = false, go = function () { if (!done) { done = true; next(); } };
    if (CG && CG.ad && (CG.environment === 'crazygames' || CG.environment === 'local')) {
      try { CG.ad.requestAd('midgame', { adStarted: function () {}, adFinished: go, adError: go }); } catch (e) { go(); }
      setTimeout(go, 90000);
      return;
    }
    if (typeof window.MC_AD_BREAK === 'function') { try { window.MC_AD_BREAK(go); } catch (e) { go(); } setTimeout(go, 90000); return; }
    go();
  }
  function withBreak(fn) { return function () { track('round_break', { platform: PLATFORM }); adBreak(fn); }; }

  // ---------- the blimp in the sky: our own sites ----------
  var ADS = PLATFORM === 'crazygames' ? [] : (C.HOUSE_ADS || []);
  var blimp = null;
  function newBlimp() {
    if (!ADS.length) return null;
    var i = store.get('ad_i', 0) % ADS.length; store.set('ad_i', i + 1);
    var dir = Math.random() < 0.5 ? 1 : -1;
    track('sky_ad_view', { ad: ADS[i].id });
    return { ad: ADS[i], x: 150 + Math.random() * 300, y: 74, dir: dir, rect: null };
  }
  function drawBlimp(g, b, time, still) {
    if (!b) return;
    if (!still) { b.x += b.dir * 0.4; if (b.x > W + 260) b.x = -260; if (b.x < -260) b.x = W + 260; }
    var x = b.x, y = b.y + Math.sin(time * 0.9) * 3, d = b.dir, ad = b.ad, S = 1.35;
    g.save(); g.translate(x, y); g.scale(S, S); g.translate(-x, -y);
    var text = ad[lang] || ad.en;
    g.font = '800 17px system-ui,sans-serif';
    var mt = g.measureText(text), tw = Math.max((mt && mt.width) || text.length * 9, 110) + 26, bh = 42;
    // the banner trails behind the blimp
    var bx = d > 0 ? x - 34 - tw : x + 34, by = y - bh / 2;
    g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 1.2;
    g.beginPath(); g.moveTo(x - d * 30, y - 4); g.lineTo(d > 0 ? bx + tw : bx, by + 4); g.moveTo(x - d * 30, y + 4); g.lineTo(d > 0 ? bx + tw : bx, by + bh - 4); g.stroke();
    var wav = Math.sin(time * 3) * 1.5;
    g.fillStyle = 'rgba(8,18,20,.82)'; roundRect(g, bx, by + wav, tw, bh, 8); g.fill();
    g.strokeStyle = ad.color; g.lineWidth = 2; roundRect(g, bx, by + wav, tw, bh, 8); g.stroke();
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = '#ffffff'; g.font = '800 17px system-ui,sans-serif'; g.fillText(text, bx + tw / 2, by + wav + 15);
    g.fillStyle = ad.color; g.font = '700 12px system-ui,sans-serif'; g.fillText(ad.brand + '  ›', bx + tw / 2, by + wav + 31);
    g.fillStyle = 'rgba(255,255,255,.55)'; g.font = '700 9px system-ui,sans-serif'; g.textAlign = 'left'; g.fillText('AD', bx + 5, by + wav + 8);
    // the blimp: a soft spore balloon with fins and a little cabin
    g.save(); g.translate(x, y); g.scale(d, 1);
    g.fillStyle = '#5a4a8a'; g.beginPath(); g.moveTo(-24, 0); g.lineTo(-36, -12); g.lineTo(-30, 0); g.lineTo(-36, 12); g.closePath(); g.fill();
    var gr = g.createLinearGradient(0, -16, 0, 16); gr.addColorStop(0, '#d9ccff'); gr.addColorStop(1, '#7a66c8');
    g.fillStyle = gr; g.beginPath(); g.ellipse(0, 0, 30, 15, 0, 0, Math.PI * 2); g.fill();
    g.strokeStyle = 'rgba(40,20,80,.45)'; g.lineWidth = 1; g.beginPath(); g.ellipse(0, 0, 30, 15, 0, 0, Math.PI * 2); g.moveTo(-30, 0); g.lineTo(30, 0); g.stroke();
    g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.ellipse(6, -7, 12, 3.5, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#3a2a5a'; roundRect(g, -8, 13, 16, 7, 3); g.fill();
    g.fillStyle = '#ffd25e'; g.fillRect(-5, 15, 3, 3); g.fillRect(1, 15, 3, 3);
    var sp = time * 18; g.strokeStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.moveTo(-38, Math.sin(sp) * 6); g.lineTo(-38, -Math.sin(sp) * 6); g.stroke();
    g.restore();
    g.restore();
    var left = Math.min(bx, x - 40), right = Math.max(bx + tw, x + 40), sx = function (v) { return x + (v - x) * S; }, sy = function (v) { return y + (v - y) * S; };
    b.rect = { x0: sx(left - 6), y0: sy(by - 8), x1: sx(right + 6), y1: sy(by + bh + 12) };
  }
  function blimpHit(p) { var r = blimp && blimp.rect; return !!(r && p.x >= r.x0 && p.x <= r.x1 && p.y >= r.y0 && p.y <= r.y1); }
  function openAd() {
    var ad = blimp.ad;
    track('sky_ad_click', { ad: ad.id, mode: mode.type, stage: mode.id || 0 });
    try { window.open(ad.url, '_blank', 'noopener'); } catch (e) {}
  }

  // ---------- looks ----------
  var SHELL_COL = { spore: '#e9fffa', split: '#ffe37a', digger: '#d8b27a', bounce: '#8fd8ff', mega: '#ff9fe0' };
  var FOE_LOOK = {
    jelly: { body: '#ff9fb2', dark: '#8a2f45', acc: 'drip' },
    round: { body: '#ffb36b', dark: '#7a4a1a', acc: 'brows' },
    spiky: { body: '#ff7a6b', dark: '#7a2a22', acc: 'spikes' },
    horn:  { body: '#ffa36b', dark: '#7a3f1a', acc: 'bighorn' },
    gem:   { body: '#a6b8ff', dark: '#2a3a7a', acc: 'gem' },
    drill: { body: '#ffc86b', dark: '#7a5a1a', acc: 'drill' },
    eye:   { body: '#d0a6ff', dark: '#4a2a7a', acc: 'none', cyclops: true },
    crown: { body: '#ff9fe0', dark: '#7a2a62', acc: 'tiara' },
    legs:  { body: '#e6ff8a', dark: '#5a6e1a', acc: 'legs' },
    king:  { body: '#c8ff6b', dark: '#4a6e12', acc: 'crown' }
  };
  function skinById(id) { var s = Q.SKINS[0]; Q.SKINS.forEach(function (k) { if (k.id === id) s = k; }); return s; }

  // ---------- biome palettes ----------
  var PAL = {
    meadow:  { sky: ['#041416', '#0b3133'], skin: [128, 236, 176], deep: [26, 92, 84], top: [56, 152, 114], spot: [30, 40, 10], deb: ['#2f8a73', '#78e6aa', '#ffd9a0'], hard: [120, 220, 255] },
    crystal: { sky: ['#07061a', '#1a1840'], skin: [176, 190, 255], deep: [34, 34, 88], top: [84, 80, 160], spot: [30, 20, 40], deb: ['#6a64c8', '#b6b0ff', '#e0f6ff'], hard: [110, 230, 255] },
    marsh:   { sky: ['#0b1006', '#26300f'], skin: [170, 200, 90], deep: [58, 50, 26], top: [104, 100, 46], spot: [20, 30, -6], deb: ['#5a5226', '#a8b85a', '#d6ff6b'], hard: [120, 220, 255] }
  };

  // ---------- terrain picture ----------
  function TerrainView(match) {
    this.m = match;
    var P = PAL[match.biome] || PAL.meadow;
    this.c = document.createElement('canvas'); this.c.width = W; this.c.height = H;
    this.g = this.c.getContext('2d');
    this.img = this.g.createImageData(W, H);
    this.tex = new Uint32Array(W * H);
    this.px = new Uint32Array(this.img.data.buffer);
    var r = A.rng(match.seed * 13 + 5), top = new Float32Array(W), mask = match.mask;
    for (var x = 0; x < W; x++) top[x] = A.groundBelow(mask, x, 0);
    var spots = []; for (var i = 0; i < 46; i++) spots.push([r() * W, H * 0.4 + r() * H * 0.6, 3 + r() * 9]);
    for (var y = 0; y < H; y++) for (x = 0; x < W; x++) {
      var idx = y * W + x, depth = y - top[x], n = (r() - 0.5) * 16, R0, G0, B0;
      if (mask[idx] === 2) {                                         // crystal: bright facets
        var f2 = ((x * 3 + y * 5) % 23) / 23, edge = (x + y) % 9 === 0 ? 40 : 0;
        R0 = P.hard[0] * (0.55 + f2 * 0.45) + edge; G0 = P.hard[1] * (0.6 + f2 * 0.4) + edge; B0 = P.hard[2];
      } else if (depth < 4) { R0 = P.skin[0]; G0 = P.skin[1]; B0 = P.skin[2]; }
      else if (depth < 12) { R0 = P.top[0]; G0 = P.top[1]; B0 = P.top[2]; }
      else {
        var f = Math.min(1, depth / 170);
        R0 = P.deep[0] + 30 * (1 - f); G0 = P.deep[1] + 50 * (1 - f); B0 = P.deep[2] + 30 * (1 - f);
        if (((x >> 3) + (y >> 4)) % 7 === 0) { R0 -= 8; G0 -= 8; B0 -= 8; }     // faint layers
        for (var s = 0; s < spots.length; s++) {
          var dx = x - spots[s][0], dy = y - spots[s][1];
          if (dx * dx + dy * dy < spots[s][2] * spots[s][2]) { R0 += P.spot[0]; G0 += P.spot[1]; B0 += P.spot[2]; break; }
        }
      }
      this.tex[idx] = rgba(R0 + n, G0 + n, B0 + n, 255);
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
  TerrainView.prototype.scorch = function (cx, cy, r) {        // darken the rim of a crater
    var rr = r + 5, mask = this.m.mask;
    for (var y = Math.max(0, Math.floor(cy - rr)); y <= Math.min(H - 1, Math.ceil(cy + rr)); y++)
      for (var x = Math.max(0, Math.floor(cx - rr)); x <= Math.min(W - 1, Math.ceil(cx + rr)); x++) {
        var d = Math.hypot(x - cx, y - cy), i = y * W + x;
        if (d > r - 1 && d < rr && mask[i] === 1) {
          var c = this.tex[i], k = 0.45 + 0.4 * (d - r) / 5;
          this.tex[i] = rgba((c & 255) * k, ((c >> 8) & 255) * k, ((c >> 16) & 255) * k, 255);
        }
      }
    this.redraw(cx - rr - 1, cy - rr - 1, cx + rr + 1, cy + rr + 1);
  };

  // ---------- backdrop: far layers drawn once per duel ----------
  function makeBackdrop(biome, seed) {
    var c = document.createElement('canvas'); c.width = W; c.height = H;
    var g = c.getContext('2d'), P = PAL[biome] || PAL.meadow, r = A.rng(seed * 31 + 9);
    var sky = g.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, P.sky[0]); sky.addColorStop(1, P.sky[1]);
    g.fillStyle = sky; g.fillRect(0, 0, W, H);
    var i, x, y;
    if (biome === 'crystal') {
      for (i = 0; i < 70; i++) { g.fillStyle = 'rgba(200,220,255,' + (0.15 + r() * 0.4) + ')'; g.fillRect(r() * W, r() * H * 0.6, 1.5, 1.5); }
      [[0.35, 'rgba(70,70,150,.35)'], [0.55, 'rgba(50,48,120,.55)']].forEach(function (L, li) {   // two rows of far crystal spires
        g.fillStyle = L[1];
        for (x = -20; x < W + 20; x += 34 + r() * 30) {
          var h = H * (0.18 + r() * 0.22), b = H * (L[0] + 0.28);
          g.beginPath(); g.moveTo(x - 14, b); g.lineTo(x - 4, b - h); g.lineTo(x + 2, b - h - 12); g.lineTo(x + 12, b); g.closePath(); g.fill();
        }
        if (li === 0) { g.fillStyle = 'rgba(30,28,70,.8)'; for (x = 0; x < W; x += 40 + r() * 30) { g.beginPath(); g.moveTo(x - 18, 0); g.lineTo(x, 30 + r() * 50); g.lineTo(x + 18, 0); g.fill(); } }  // ceiling teeth
      });
    } else if (biome === 'marsh') {
      [[0.5, 'rgba(40,52,18,.55)'], [0.62, 'rgba(28,36,12,.8)']].forEach(function (L) {   // reeds and dead stalks
        g.strokeStyle = L[1]; g.lineCap = 'round';
        for (x = 0; x < W; x += 6 + r() * 10) { var h2 = 40 + r() * 90, b2 = H * L[0] + 60; g.lineWidth = 2 + r() * 2; g.beginPath(); g.moveTo(x, b2); g.quadraticCurveTo(x + (r() - 0.5) * 20, b2 - h2 * 0.6, x + (r() - 0.5) * 30, b2 - h2); g.stroke(); }
      });
      var fog = g.createLinearGradient(0, H * 0.3, 0, H * 0.7); fog.addColorStop(0, 'rgba(180,200,120,0)'); fog.addColorStop(1, 'rgba(180,200,120,.12)');
      g.fillStyle = fog; g.fillRect(0, 0, W, H);
      g.fillStyle = 'rgba(230,255,150,.6)'; for (i = 0; i < 14; i++) { g.beginPath(); g.arc(r() * W, H * 0.15 + r() * H * 0.3, 1.2 + r(), 0, 7); g.fill(); }   // fireflies, frozen
    } else {
      g.strokeStyle = 'rgba(127,227,196,0.10)'; g.lineWidth = 3;                       // the petri dish rim
      g.beginPath(); g.ellipse(W / 2, H * 0.62, W * 0.62, H * 0.62, 0, 0, Math.PI * 2); g.stroke();
      [[0.48, 'rgba(40,120,110,.25)'], [0.58, 'rgba(30,96,90,.45)']].forEach(function (L) {   // soft far colony hills
        g.fillStyle = L[1];
        for (x = -30; x < W + 30; x += 50 + r() * 50) { var rr = 30 + r() * 50; g.beginPath(); g.arc(x, H * L[0] + rr * 0.6, rr, Math.PI, 0); g.fill(); }
      });
      for (i = 0; i < 10; i++) {                                                     // big lazy cells floating far away
        x = r() * W; y = r() * H * 0.4; var cr = 8 + r() * 16;
        g.strokeStyle = 'rgba(160,255,230,.12)'; g.lineWidth = 2; g.beginPath(); g.arc(x, y, cr, 0, 7); g.stroke();
        g.fillStyle = 'rgba(160,255,230,.07)'; g.beginPath(); g.arc(x + cr * 0.2, y, cr * 0.35, 0, 7); g.fill();
      }
    }
    return c;
  }

  // ---------- creatures ----------
  // o: x, y (feet), body, dark, acc, cyclops, face, look {x,y}, t, angle, scale, side, hitAge
  function drawCreature(g, o) {
    var s = o.scale || 1.35, t = o.t || 0, face = o.face || 'idle';
    g.save(); g.translate(o.x, o.y); g.scale(s, s);
    var hop = face === 'win' ? -Math.abs(Math.sin(t * 7)) * 6 : 0;
    var sq = 1, sqy = 1;
    if (face === 'hit') { var k = Math.max(0, 1 - (o.hitAge || 0) / 0.45); sq = 1 + 0.22 * k * Math.cos((o.hitAge || 0) * 30); sqy = 2 - sq; }
    else if (face === 'ko') { sqy = 0.78; sq = 1.12; }
    // shadow
    g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.ellipse(0, 1, 12, 3, 0, 0, 7); g.fill();
    g.translate(0, hop);
    // feet
    var legs = o.acc === 'legs' ? 2.1 : 1;
    g.strokeStyle = o.dark; g.lineWidth = 2.4; g.lineCap = 'round';
    for (var f = -2; f <= 2; f++) {
      var sw = Math.sin(t * 8 + f) * 0.9;
      g.beginPath(); g.moveTo(f * 3.8, -5 * legs + 1); g.lineTo(f * 4.8 + sw, 1 - (face === 'win' ? 0 : 0)); g.stroke();
    }
    g.translate(0, -(legs - 1) * 5);
    var by = -9 + Math.sin(t * 3 + (o.side || 0)) * 0.6;
    // barrel: a living tube along the aim
    if (face !== 'ko' && o.angle != null) {
      var a = o.angle * Math.PI / 180, bl = 17;
      g.strokeStyle = 'rgba(0,0,0,.45)'; g.lineWidth = 8.5;
      g.beginPath(); g.moveTo(0, by); g.lineTo(Math.cos(a) * bl, by - Math.sin(a) * bl); g.stroke();
      g.strokeStyle = o.dark; g.lineWidth = 7;
      g.beginPath(); g.moveTo(0, by); g.lineTo(Math.cos(a) * bl, by - Math.sin(a) * bl); g.stroke();
      g.strokeStyle = o.body; g.lineWidth = 4;
      g.beginPath(); g.moveTo(0, by); g.lineTo(Math.cos(a) * (bl - 1), by - Math.sin(a) * (bl - 1)); g.stroke();
      g.fillStyle = '#fff'; g.beginPath(); g.arc(Math.cos(a) * bl, by - Math.sin(a) * bl, 2.6, 0, 7); g.fill();
    }
    g.save(); g.translate(0, by); g.scale(sq, sqy);
    accBack(g, o, t);
    // body blob
    var rx = 12.5, ry = o.acc === 'drip' ? 11 : 10.5;
    g.beginPath();
    for (var i = 0; i <= 28; i++) {
      var an = i / 28 * Math.PI * 2, wob = 1 + 0.045 * Math.sin(an * 3 + t * 4) + (o.acc === 'drip' && Math.sin(an) > 0.6 ? 0.12 * Math.sin(t * 2 + an * 5) : 0);
      var px = Math.cos(an) * rx * wob, py = Math.sin(an) * ry * wob;
      if (i) g.lineTo(px, py); else g.moveTo(px, py);
    }
    g.closePath();
    var gr = g.createRadialGradient(-4, -5, 1, 0, 0, 15);
    gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.28, o.body); gr.addColorStop(1, o.dark);
    g.fillStyle = gr; g.fill();
    g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 1; g.stroke();
    g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.ellipse(-5, -5, 3.2, 2, -0.5, 0, 7); g.fill();
    g.fillStyle = 'rgba(0,0,0,.12)'; g.beginPath(); g.arc(6, 4, 2.2, 0, 7); g.arc(-3, 6, 1.4, 0, 7); g.fill();
    drawFace(g, o, t, face);
    accFront(g, o, t);
    if (face === 'hit' && (o.hitAge || 0) < 0.12) { g.fillStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.ellipse(0, 0, 13.5, 11.5, 0, 0, 7); g.fill(); }
    g.restore();
    g.restore();
  }

  function drawFace(g, o, t, face) {
    var lx = o.look ? o.look.x : 0, ly = o.look ? o.look.y : 0;
    var blink = face === 'idle' || face === 'aim' ? ((t + (o.side || 0) * 1.3) % 3.4) < 0.12 : false;
    var eyes = o.cyclops ? [[0, -2, 4.2]] : [[-4.2, -2, 2.9], [4.2, -2, 2.9]];
    g.lineCap = 'round'; g.lineJoin = 'round';
    eyes.forEach(function (e) {
      var ex = e[0] + lx * 1.2, ey = e[1], er = e[2];
      g.strokeStyle = '#1a1010'; g.lineWidth = 1.6;
      if (face === 'hit') { g.beginPath(); g.moveTo(ex - er, ey - er * 0.8); g.lineTo(ex + er * 0.3 * (e[0] < 0 ? 1 : -1) * 2, ey); g.lineTo(ex - er, ey + er * 0.8); if (e[0] > 0 || o.cyclops) { g.moveTo(ex + er, ey - er * 0.8); g.lineTo(ex - er * 0.6, ey); g.lineTo(ex + er, ey + er * 0.8); } g.stroke(); return; }
      if (face === 'win') { g.beginPath(); g.arc(ex, ey + 1, er * 0.9, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); return; }
      if (face === 'ko') { g.beginPath(); g.moveTo(ex - er * 0.8, ey - er * 0.8); g.lineTo(ex + er * 0.8, ey + er * 0.8); g.moveTo(ex + er * 0.8, ey - er * 0.8); g.lineTo(ex - er * 0.8, ey + er * 0.8); g.stroke(); return; }
      if (blink) { g.beginPath(); g.moveTo(ex - er, ey); g.lineTo(ex + er, ey); g.stroke(); return; }
      g.fillStyle = '#fff'; g.beginPath(); g.ellipse(ex, ey, er, er * 1.15, 0, 0, 7); g.fill(); g.stroke();
      g.fillStyle = '#1a1010'; g.beginPath(); g.arc(ex + lx * er * 0.45, ey + ly * er * 0.4 + 0.3, er * 0.52, 0, 7); g.fill();
      g.fillStyle = '#fff'; g.beginPath(); g.arc(ex + lx * er * 0.45 - 0.7, ey - 0.6, er * 0.18, 0, 7); g.fill();
      if (face === 'aim') { g.fillStyle = o.dark; g.beginPath(); g.ellipse(ex, ey - er * 0.75, er * 1.15, er * 0.55, 0, 0, 7); g.fill(); }
      if (face === 'sad') { g.beginPath(); g.moveTo(ex - er, ey - er * 1.5 + (e[0] < 0 ? 1.4 : -0.2)); g.lineTo(ex + er, ey - er * 1.5 + (e[0] < 0 ? -0.2 : 1.4)); g.stroke(); }
    });
    if (o.acc === 'brows' && face !== 'ko') {
      g.strokeStyle = o.dark; g.lineWidth = 2.2;
      g.beginPath(); g.moveTo(-7, -7.5); g.lineTo(-2, -6.2); g.moveTo(7, -7.5); g.lineTo(2, -6.2); g.stroke();
    }
    // mouth
    g.strokeStyle = '#1a1010'; g.lineWidth = 1.5; g.fillStyle = '#5a1420';
    var mx = lx * 1.2, my = 4;
    g.beginPath();
    if (face === 'win') { g.moveTo(mx - 4, my - 1); g.quadraticCurveTo(mx, my + 5, mx + 4, my - 1); g.closePath(); g.fill(); g.stroke(); }
    else if (face === 'hit') { g.ellipse(mx, my + 0.5, 2, 2.6, 0, 0, 7); g.fill(); g.stroke(); }
    else if (face === 'ko') { g.moveTo(mx - 3.5, my + 1); g.quadraticCurveTo(mx - 1.7, my - 1, mx, my + 1); g.quadraticCurveTo(mx + 1.7, my + 3, mx + 3.5, my + 1); g.stroke(); }
    else if (face === 'sad') { g.moveTo(mx - 3, my + 2); g.quadraticCurveTo(mx, my - 1, mx + 3, my + 2); g.stroke(); }
    else if (face === 'aim') { g.moveTo(mx - 2.5, my + 0.5); g.lineTo(mx + 2.5, my); g.stroke(); }
    else { g.moveTo(mx - 3, my); g.quadraticCurveTo(mx, my + 3, mx + 3, my); g.stroke(); }
    if (face === 'win' || face === 'idle') { g.fillStyle = 'rgba(255,120,140,.35)'; g.beginPath(); g.arc(-8, 2.5, 2, 0, 7); g.arc(8, 2.5, 2, 0, 7); g.fill(); }
  }

  function star(g, x, y, r, n) { g.beginPath(); for (var i = 0; i < n * 2; i++) { var a = i / (n * 2) * Math.PI * 2 - Math.PI / 2, rr = i % 2 ? r * 0.45 : r; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.closePath(); }
  function accBack(g, o, t) {
    if (o.acc === 'spikes') {
      g.fillStyle = o.dark;
      for (var i = 0; i < 7; i++) { var a = Math.PI * (1.05 + i * 0.15); g.beginPath(); g.moveTo(Math.cos(a - 0.12) * 11, Math.sin(a - 0.12) * 9); g.lineTo(Math.cos(a) * 17, Math.sin(a) * 15); g.lineTo(Math.cos(a + 0.12) * 11, Math.sin(a + 0.12) * 9); g.fill(); }
    } else if (o.acc === 'bighorn') {
      g.strokeStyle = '#f3e2c0'; g.lineWidth = 3.4; g.lineCap = 'round';
      g.beginPath(); g.moveTo(-6, -8); g.quadraticCurveTo(-15, -14, -12, -22); g.moveTo(6, -8); g.quadraticCurveTo(15, -14, 12, -22); g.stroke();
    }
  }
  function accFront(g, o, t) {
    var a = o.acc;
    if (a === 'leaf') {
      g.strokeStyle = '#3c7a22'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(0, -10); g.lineTo(0, -15); g.stroke();
      g.fillStyle = '#8ff07a'; g.beginPath(); g.ellipse(-4, -16, 4.5, 2.2, -0.5 + Math.sin(t * 2) * 0.1, 0, 7); g.fill();
      g.fillStyle = '#6fd65a'; g.beginPath(); g.ellipse(4, -17, 4.5, 2.2, 0.5 - Math.sin(t * 2) * 0.1, 0, 7); g.fill();
    } else if (a === 'bubbles') {
      for (var i = 0; i < 3; i++) { var an = t * 1.6 + i * 2.09; g.strokeStyle = 'rgba(200,240,255,.85)'; g.lineWidth = 1; g.fillStyle = 'rgba(200,240,255,.25)'; g.beginPath(); g.arc(Math.cos(an) * 16, Math.sin(an) * 7 - 4, 2.6, 0, 7); g.fill(); g.stroke(); }
    } else if (a === 'star') {
      g.fillStyle = '#fff6c0'; star(g, 7.5, 4.5, 3.6, 5); g.fill(); g.strokeStyle = '#a07a10'; g.lineWidth = 0.8; g.stroke();
    } else if (a === 'crystal') {
      g.fillStyle = '#e6d6ff'; g.beginPath(); g.moveTo(-3, -9); g.lineTo(0, -21); g.lineTo(3, -9); g.closePath(); g.fill();
      g.fillStyle = '#a07cff'; g.beginPath(); g.moveTo(0, -21); g.lineTo(3, -9); g.lineTo(0.5, -9); g.closePath(); g.fill();
    } else if (a === 'crown' || a === 'tiara') {
      var big = a === 'crown';
      g.fillStyle = '#ffd25e'; g.strokeStyle = '#8a5a10'; g.lineWidth = 0.8;
      g.beginPath(); g.moveTo(-6, -9); g.lineTo(-6, big ? -17 : -14); g.lineTo(-3, big ? -13 : -12); g.lineTo(0, big ? -18 : -15.5); g.lineTo(3, big ? -13 : -12); g.lineTo(6, big ? -17 : -14); g.lineTo(6, -9); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = big ? '#ff6b8a' : '#7fe0ff'; g.beginPath(); g.arc(0, -11.5, 1.4, 0, 7); g.fill();
    } else if (a === 'gem') {
      g.fillStyle = '#e8f4ff'; g.beginPath(); g.moveTo(0, -12); g.lineTo(3, -9); g.lineTo(0, -6.5); g.lineTo(-3, -9); g.closePath(); g.fill();
      g.strokeStyle = '#5a7aff'; g.lineWidth = 0.8; g.stroke();
    } else if (a === 'drill') {
      g.fillStyle = '#c9cdd6'; g.beginPath(); g.moveTo(-4, -8); g.lineTo(0, -20); g.lineTo(4, -8); g.closePath(); g.fill();
      g.strokeStyle = '#6a6e78'; g.lineWidth = 0.9; for (var k = 0; k < 3; k++) { var yy = -10 - k * 3 - (t * 6 % 3); g.beginPath(); g.moveTo(-3 + k * 0.8, yy); g.lineTo(3 - k * 0.8, yy - 1.5); g.stroke(); }
    }
  }

  // which face a unit shows now
  function faceOf(u, m, time) {
    if (m.phase === 'over') return u.hp <= 0 ? 'ko' : (m.winner === u.side ? 'win' : 'idle');
    if (u.hit && time - u.hit < 0.55) return 'hit';
    if (u.hp < u.maxHp * 0.3) return 'sad';
    if (m.phase === 'aim' && m.turn === u.side) return 'aim';
    return 'idle';
  }
  function lookOf(u) { var a = u.angle * Math.PI / 180; return { x: Math.cos(a), y: -Math.sin(a) * 0.6 }; }

  // ---------- drawing ----------
  var cv = $('cv'), ctx = cv.getContext('2d');
  var dpr = Math.min(window.devicePixelRatio || 1, 2);
  cv.width = W * dpr; cv.height = H * dpr;
  var shake = 0, parts = [], popups = [], flashes = [], rings = [], sparks = [], smoke = [], motes = [], banner = null, whiteout = 0, slow = 0;
  function resetFx() { parts = []; popups = []; flashes = []; rings = []; sparks = []; smoke = []; banner = null; whiteout = 0; slow = 0; shake = 0; }
  function seedMotes(biome) {
    motes = [];
    for (var i = 0; i < 30; i++) motes.push({ x: Math.random() * W, y: Math.random() * H * 0.6, s: 0.8 + Math.random() * 1.8, p: Math.random() * 6 });
  }

  function drawSky(g, m, time, backdrop) {
    g.drawImage(backdrop, 0, 0, W, H);
    var biome = m.biome, i, q;
    for (i = 0; i < motes.length; i++) {
      q = motes[i];
      q.x += m.wind * 0.06 * q.s + 0.05; q.y += Math.sin(time + i) * 0.05;
      if (q.x > W + 5) q.x = -5; if (q.x < -5) q.x = W + 5;
      if (biome === 'crystal') { var tw = 0.4 + 0.6 * Math.abs(Math.sin(time * 2 + q.p)); g.fillStyle = 'rgba(220,240,255,' + (tw * 0.8) + ')'; g.fillRect(q.x - q.s / 2, q.y - 0.4, q.s * 1.6, 0.8); g.fillRect(q.x + q.s * 0.3 - 0.4, q.y - q.s / 2 - 0.4, 0.8, q.s * 1.6); }
      else if (biome === 'marsh') { g.fillStyle = 'rgba(220,255,140,' + (0.25 + 0.5 * Math.abs(Math.sin(time * 1.5 + q.p))) + ')'; g.beginPath(); g.arc(q.x, q.y, q.s * 0.9, 0, 7); g.fill(); }
      else { g.strokeStyle = 'rgba(200,255,240,0.35)'; g.lineWidth = 0.8; g.beginPath(); g.arc(q.x, q.y, q.s * 1.4, 0, 7); g.stroke(); }
    }
  }

  function drawAcid(g, m, time) {
    if (!m.acid) return;
    var y0 = m.acid.y;
    var gr = g.createLinearGradient(0, y0 - 6, 0, H);
    gr.addColorStop(0, 'rgba(200,255,80,.75)'); gr.addColorStop(0.2, 'rgba(120,200,40,.6)'); gr.addColorStop(1, 'rgba(60,120,20,.7)');
    g.fillStyle = gr; g.beginPath(); g.moveTo(0, H);
    for (var x = 0; x <= W; x += 10) g.lineTo(x, y0 + Math.sin(x * 0.05 + time * 2) * 2.2);
    g.lineTo(W, H); g.closePath(); g.fill();
    g.fillStyle = 'rgba(230,255,160,.7)';
    for (var i = 0; i < 9; i++) { var bx = (i * 71 + time * 18) % W, ph = (time * 0.9 + i * 0.37) % 1; g.beginPath(); g.arc(bx, y0 + 8 - ph * 10, 1.5 + ph * 1.5, 0, 7); g.fill(); }
  }

  function textOut(g, s, x, y, size, color) {
    g.font = '900 ' + size + 'px system-ui,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.lineJoin = 'round'; g.lineWidth = Math.max(3, size / 4.5); g.strokeStyle = 'rgba(0,0,0,.8)'; g.strokeText(s, x, y);
    g.fillStyle = color; g.fillText(s, x, y);
  }

  function drawUnit(g, m, u, time, label, look, boss) {
    if (u.hp <= 0 && u.y > H) return;
    var isTurn = m.phase === 'aim' && m.turn === u.side;
    drawCreature(g, { x: u.x, y: u.y, body: look.body, dark: look.dark, acc: look.acc, cyclops: look.cyclops, face: faceOf(u, m, time), look: lookOf(u),
      t: time, angle: u.angle, scale: boss ? 1.6 : 1.35, side: u.side, hitAge: time - (u.hit || -9) });
    var lift = boss ? 52 : 46;
    textOut(g, label, u.x, u.y - lift, 18, isTurn ? '#ffffff' : 'rgba(255,255,255,.72)');
    if (isTurn) { var bob = Math.sin(time * 6) * 2; g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(u.x - 7, u.y - lift + 11 + bob); g.lineTo(u.x + 7, u.y - lift + 11 + bob); g.lineTo(u.x, u.y - lift + 18 + bob); g.closePath(); g.fill(); }
  }

  function drawShot(g, s, time) {
    var col = SHELL_COL[s.kind === 'shard' ? 'split' : s.kind] || '#fff';
    for (var i = 0; i < s.trail.length; i++) {
      g.globalAlpha = (i / s.trail.length) * 0.55; g.fillStyle = col;
      g.beginPath(); g.arc(s.trail[i][0], s.trail[i][1], 1.3 + i / s.trail.length * 1.2, 0, 7); g.fill();
    }
    g.globalAlpha = 1;
    if (s.kind === 'digger') {
      var a = Math.atan2(s.vy, s.vx);
      g.save(); g.translate(s.x, s.y); g.rotate(a);
      g.fillStyle = '#d8b27a'; g.beginPath(); g.moveTo(10, 0); g.lineTo(-5, -4.5); g.lineTo(-5, 4.5); g.closePath(); g.fill();
      g.strokeStyle = 'rgba(0,0,0,.5)'; g.lineWidth = 1; var sp = (time * 40) % 4; g.beginPath(); g.moveTo(-2 + sp, -3); g.lineTo(2 + sp, 2); g.moveTo(-5 + sp, -3); g.lineTo(-1 + sp, 2); g.stroke();
      g.restore();
      return;
    }
    var r = s.kind === 'shard' ? 3 : s.kind === 'mega' ? 9 : s.kind === 'split' ? 5 : 5.5;
    var gl = g.createRadialGradient(s.x, s.y, 0, s.x, s.y, r * 3);
    gl.addColorStop(0, '#ffffff'); gl.addColorStop(0.35, col); gl.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gl; g.beginPath(); g.arc(s.x, s.y, r * 3, 0, 7); g.fill();
    if (s.kind === 'split') { g.fillStyle = '#ffffff'; for (var k = 0; k < 3; k++) { var aa = time * 10 + k * 2.09; g.beginPath(); g.arc(s.x + Math.cos(aa) * 4, s.y + Math.sin(aa) * 4, 1.6, 0, 7); g.fill(); } }
    if (s.kind === 'bounce') { g.strokeStyle = '#ffffff'; g.lineWidth = 1.4; g.beginPath(); g.arc(s.x, s.y, r + 2 + Math.sin(time * 20), 0, 7); g.stroke(); }
    if (s.kind === 'mega') { g.fillStyle = 'rgba(90,20,60,.6)'; g.beginPath(); g.arc(s.x - 2, s.y - 1, 2, 0, 7); g.arc(s.x + 3, s.y + 2, 1.4, 0, 7); g.fill(); }
  }

  function drawAim(g, m, u, hint) {
    var a = u.angle * Math.PI / 180, mz = m.muzzle(u), len = 20 + u.power * 0.7;
    g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 3; g.setLineDash([6, 5]);
    g.beginPath(); g.moveTo(mz.x, mz.y); g.lineTo(mz.x + Math.cos(a) * len, mz.y - Math.sin(a) * len); g.stroke(); g.setLineDash([]);
    var hx = mz.x + Math.cos(a) * len, hy = mz.y - Math.sin(a) * len;
    g.fillStyle = '#ffffff'; g.beginPath();
    g.moveTo(hx + Math.cos(a) * 8, hy - Math.sin(a) * 8);
    g.lineTo(hx + Math.cos(a + 2.5) * 8, hy - Math.sin(a + 2.5) * 8);
    g.lineTo(hx + Math.cos(a - 2.5) * 8, hy - Math.sin(a - 2.5) * 8); g.closePath(); g.fill();
    // power meter arc around the cannon
    g.strokeStyle = 'rgba(255,210,94,.9)'; g.lineWidth = 3.5; g.beginPath(); g.arc(u.x, u.y - 12, 30, -a - 0.35, -a - 0.35 + 0.7 * u.power / 100 * 2); g.stroke();
    if (hint) {
      var p = m.predict(u.side, u.angle, u.power, 1);
      g.fillStyle = 'rgba(255,255,255,.55)';
      for (var i = 1; i < p.pts.length; i += 2) { g.beginPath(); g.arc(p.pts[i][0], p.pts[i][1], 1.8, 0, 7); g.fill(); }
    }
  }

  function drawWind(g, w, time) {
    var cx = W / 2, cy = 22, len = Math.abs(w) * 9;
    g.fillStyle = 'rgba(0,0,0,.45)'; roundRect(g, cx - 70, cy - 14, 140, 28, 14); g.fill();
    if (w === 0) { textOut(g, '—', cx, cy, 16, '#fff'); return; }
    var dir = w > 0 ? 1 : -1, sx = cx - dir * len / 2 - dir * 6;
    g.strokeStyle = '#ffffff'; g.lineWidth = 3.5; g.lineCap = 'round';
    g.beginPath(); g.moveTo(sx, cy); g.lineTo(sx + dir * len, cy); g.stroke();
    g.fillStyle = '#fff'; g.beginPath(); g.moveTo(sx + dir * (len + 9), cy); g.lineTo(sx + dir * len, cy - 6); g.lineTo(sx + dir * len, cy + 6); g.closePath(); g.fill();
    for (var i = 0; i < 3; i++) { var ph = (time * 1.3 + i / 3) % 1; g.globalAlpha = 1 - ph; g.fillStyle = '#bff'; g.fillRect(sx + dir * ph * len - 1, cy - 9 + i * 9, 2, 2); }
    g.globalAlpha = 1;
  }
  function roundRect(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }

  function render(m, view, time, g, opts) {
    g = g || ctx; opts = opts || {};
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    var sx = 0, sy = 0;
    if (shake > 0.3) { sx = (Math.random() - 0.5) * shake; sy = (Math.random() - 0.5) * shake; shake *= 0.88; } else shake = 0;
    g.translate(sx, sy);
    drawSky(g, m, time, opts.backdrop);
    if (opts.blimp) drawBlimp(g, opts.blimp, time, opts.still);
    g.drawImage(view.c, 0, 0, W, H);
    drawAcid(g, m, time);
    var i, q;
    for (i = smoke.length - 1; i >= 0; i--) {
      q = smoke[i]; q.life -= 0.01; q.r += 0.35; q.y -= 0.25; q.x += m.wind * 0.03;
      if (q.life <= 0) { smoke.splice(i, 1); continue; }
      g.fillStyle = 'rgba(40,46,46,' + q.life * 0.45 + ')'; g.beginPath(); g.arc(q.x, q.y, q.r, 0, 7); g.fill();
    }
    for (i = flashes.length - 1; i >= 0; i--) {
      var fl = flashes[i]; fl.life -= 0.035;
      if (fl.life <= 0) { flashes.splice(i, 1); continue; }
      var rr = fl.r * (1.6 - fl.life * 0.6);
      var gr = g.createRadialGradient(fl.x, fl.y, 0, fl.x, fl.y, rr);
      gr.addColorStop(0, 'rgba(255,255,255,' + fl.life + ')'); gr.addColorStop(0.45, 'rgba(255,230,150,' + fl.life * 0.65 + ')'); gr.addColorStop(1, 'rgba(255,150,80,0)');
      g.fillStyle = gr; g.beginPath(); g.arc(fl.x, fl.y, rr, 0, 7); g.fill();
    }
    for (i = rings.length - 1; i >= 0; i--) {
      q = rings[i]; q.life -= 0.04; q.r += q.v;
      if (q.life <= 0) { rings.splice(i, 1); continue; }
      g.strokeStyle = 'rgba(255,255,255,' + q.life * 0.8 + ')'; g.lineWidth = 3 * q.life + 0.5; g.beginPath(); g.arc(q.x, q.y, q.r, 0, 7); g.stroke();
    }
    var L = opts.looks || {};
    drawUnit(g, m, m.units[0], time, opts.meName || t('me')(m.units[0].hp).split(' ')[0], L.me || skinById('basic'), false);
    drawUnit(g, m, m.units[1], time, opts.foeName || ('Lv' + m.level), L.foe || FOE_LOOK.round, opts.boss);
    if (m.phase === 'aim' && m.turn === 0 && !opts.noAim) drawAim(g, m, m.current(), opts.hint);
    for (var s = 0; s < m.shots.length; s++) drawShot(g, m.shots[s], time);
    for (i = parts.length - 1; i >= 0; i--) {
      q = parts[i]; q.vy += 0.18; q.x += q.vx; q.y += q.vy; q.life -= 0.015; q.rot += q.vr;
      if (q.life <= 0 || q.y > H) { parts.splice(i, 1); continue; }
      g.globalAlpha = Math.min(1, q.life * 1.6); g.fillStyle = q.c;
      g.save(); g.translate(q.x, q.y); g.rotate(q.rot); g.fillRect(-q.s / 2, -q.s / 2, q.s, q.s * 0.7); g.restore();
    }
    g.globalAlpha = 1;
    g.globalCompositeOperation = 'lighter';
    for (i = sparks.length - 1; i >= 0; i--) {
      q = sparks[i]; q.vy += 0.08; q.x += q.vx; q.y += q.vy; q.life -= 0.03;
      if (q.life <= 0) { sparks.splice(i, 1); continue; }
      g.strokeStyle = 'rgba(255,' + (200 + 55 * q.life | 0) + ',140,' + q.life + ')'; g.lineWidth = 2;
      g.beginPath(); g.moveTo(q.x, q.y); g.lineTo(q.x - q.vx * 2.2, q.y - q.vy * 2.2); g.stroke();
    }
    g.globalCompositeOperation = 'source-over';
    for (i = popups.length - 1; i >= 0; i--) {
      var u = popups[i]; u.life -= 0.013; u.y -= 0.55; u.age = (u.age || 0) + 0.016;
      if (u.life <= 0) { popups.splice(i, 1); continue; }
      var pop = 1 + 0.7 * Math.max(0, 1 - u.age * 6);
      g.globalAlpha = Math.min(1, u.life * 2); textOut(g, u.text, u.x, u.y, u.size * pop, u.color);
    }
    g.globalAlpha = 1;
    if (!opts.noWind) drawWind(g, m.wind, time);
    if (banner) {
      banner.life -= 0.018;
      if (banner.life <= 0) banner = null;
      else {
        var k = banner.life, sl = k > 0.8 ? (k - 0.8) / 0.2 : 0;
        g.globalAlpha = Math.min(1, k * 3);
        g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(0, H * 0.36, W, 56);
        textOut(g, banner.text, W / 2 + sl * 200, H * 0.36 + 28, 34, banner.color);
        g.globalAlpha = 1;
      }
    }
    if (whiteout > 0) { g.fillStyle = 'rgba(255,255,255,' + whiteout + ')'; g.fillRect(-10, -10, W + 20, H + 20); whiteout *= 0.82; if (whiteout < 0.02) whiteout = 0; }
  }

  // ---------- game flow ----------
  var match = null, view = null, backdrop = null, raf = 0, time = 0, last = 0, acc = 0, running = false, aiTimer = 0, aiAnim = null, aiWalk = 0, firstShot = true;
  var mode = { type: 'free' }, looks = null, foeName = '', isBoss = false, shownHp = [100, 100];

  function startStage(id) {
    mode = { type: 'stage', id: id };
    var st = Q.STAGES[id - 1];
    track('stage_start', { stage: id, biome: st.biome });
    begin(Q.stageOptions(prog, id), FOE_LOOK[st.foe.look], st.foe[lang], !!st.boss);
  }
  function startFree() {
    mode = { type: 'free' };
    var biomes = ['meadow', 'crystal', 'marsh'], b = biomes[(level - 1) % 3], br = Q.BIOME_RULES[b];
    var lookIds = Object.keys(FOE_LOOK), lk = lookIds[(level * 3) % lookIds.length];
    var pers = ['steady', 'wobbly', 'bomber', 'driller', 'mover', 'sniper'][(level - 1) % 6];
    begin({ seed: (Date.now() ^ (Math.random() * 1e9)) >>> 0, level: level, biome: b, windScale: br.windScale, acid: br.acid, myAmmo: Q.myAmmo(prog), personality: pers },
      FOE_LOOK[lk], t('freeFoe')(level), false);
  }
  function begin(opts, foeLook, name, boss) {
    match = new A.Match(opts);
    view = new TerrainView(match);
    backdrop = makeBackdrop(match.biome, match.seed);
    seedMotes(match.biome);
    looks = { me: skinById(prog.skin), foe: foeLook }; foeName = name; isBoss = boss;
    shownHp = [match.units[0].hp, match.units[1].hp];
    resetFx(); firstShot = true; aiAnim = null; aiWalk = 0; clearTimeout(aiTimer);
    blimp = newBlimp();
    gameplay(true);
    $('resultOver').classList.add('hide'); $('stageOver').classList.add('hide');
    show('play');
    buildWeapons(); renderGoals();
    banner = { text: t('banMe'), color: '#ffffff', life: 1 };
    track('play_start', { mode: mode.type, stage: mode.id || 0, level: match.level });
    running = true; last = 0; acc = 0;
    cancelAnimationFrame(raf); raf = requestAnimationFrame(loop);
    updateUI();
  }

  function onEvents() {
    while (match.events.length) {
      var e = match.events.shift();
      if (e.type === 'fire') { buzz(15); if (e.side === 0) { firstShot = false; track('weapon_use', { kind: e.kind }); } smoke.push({ x: match.muzzle(match.units[e.side]).x, y: match.muzzle(match.units[e.side]).y, r: 4, life: 0.6 }); }
      else if (e.type === 'boom') boom(e);
      else if (e.type === 'dig') { shake = Math.max(shake, 2); buzz(10); for (var d = 0; d < 6; d++) parts.push(debris(e.x, e.y, 1.5)); }
      else if (e.type === 'bounce') { popups.push({ text: t('bounce'), x: e.x, y: e.y - 16, size: 16, color: '#bfefff', life: 0.8 }); rings.push({ x: e.x, y: e.y, r: 4, v: 1.6, life: 0.7 }); buzz(8); }
      else if (e.type === 'split') { flashes.push({ x: e.x, y: e.y, r: 12, life: 0.6 }); rings.push({ x: e.x, y: e.y, r: 3, v: 1.4, life: 0.6 }); }
      else if (e.type === 'fall') { var fu = match.units[e.side]; fu.hit = time; popups.push({ text: t('fall') + ' −' + e.dmg, x: fu.x, y: fu.y - 66, size: 22, color: '#ffb3a3', life: 1.2 }); }
      else if (e.type === 'acid') { var au = match.units[e.side]; au.hit = time; popups.push({ text: t('acid') + ' −' + e.dmg, x: au.x, y: au.y - 66, size: 22, color: '#e6ff8a', life: 1.2 }); buzz(30); }
      else if (e.type === 'turn') {
        banner = { text: e.side === 0 ? t('banMe') : t('banFoe'), color: e.side === 0 ? '#ffffff' : '#ffd0c4', life: 1 };
        if (e.side === 1) scheduleAI();
      } else if (e.type === 'over') { setTimeout(showResult, 1300); }
    }
    if (match.dirty.length) {
      match.dirty.forEach(function (b) { view.redraw(b.x0, b.y0, b.x1, b.y1); });
      match.dirty.length = 0;
    }
  }
  function debris(x, y, sp) {
    var P = PAL[match.biome] || PAL.meadow, a = -Math.PI * Math.random(), v = (1.2 + Math.random() * 3.8) * (sp || 1);
    return { x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 0.8, life: 0.8 + Math.random() * 0.6, s: 2 + Math.random() * 3, c: P.deb[(Math.random() * 3) | 0], rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.4 };
  }
  function boom(e) {
    var big = e.kind === 'mega';
    view.scorch(e.x, e.y, e.r);
    flashes.push({ x: e.x, y: e.y, r: e.r * 1.5, life: 1 });
    rings.push({ x: e.x, y: e.y, r: e.r * 0.4, v: big ? 3.2 : 2.2, life: 1 });
    if (big) { rings.push({ x: e.x, y: e.y, r: e.r * 0.2, v: 4.5, life: 0.8 }); whiteout = 0.5; }
    shake = Math.max(shake, e.r * (big ? 0.7 : 0.45));
    var n = Math.min(80, 14 + Math.round(e.removed / 22)), k;
    for (k = 0; k < n; k++) parts.push(debris(e.x, e.y, big ? 1.5 : 1));
    for (k = 0; k < (big ? 30 : 14); k++) { var a = Math.random() * Math.PI * 2, v = 2 + Math.random() * 4.5; sparks.push({ x: e.x, y: e.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1, life: 0.6 + Math.random() * 0.4 }); }
    for (k = 0; k < (big ? 7 : 4); k++) smoke.push({ x: e.x + (Math.random() - 0.5) * e.r, y: e.y + (Math.random() - 0.5) * e.r * 0.5, r: 6 + Math.random() * 8, life: 0.9 });
    var ko = false;
    e.hits.forEach(function (h) {
      var u = match.units[h.side]; u.hit = time;
      popups.push({ text: '−' + h.dmg, x: u.x + (Math.random() - 0.5) * 10, y: u.y - 68, size: 32, color: h.side === 0 ? '#ffb3a3' : '#fff2a8', life: 1.2 });
      if (h.direct) popups.push({ text: t('direct'), x: u.x, y: u.y - 96, size: 22, color: '#ffffff', life: 1.2 });
      if (h.ko) ko = true;
    });
    if (ko) { slow = 1; popups.push({ text: t('ko'), x: W / 2, y: H * 0.3, size: 56, color: '#ffd25e', life: 1.6 }); whiteout = Math.max(whiteout, 0.35); }
    buzz(e.hits.length ? (ko ? [60, 40, 120] : [40, 30, 60]) : 35);
  }

  function scheduleAI() {
    clearTimeout(aiTimer);
    aiTimer = setTimeout(function () {
      if (!running || match.phase !== 'aim' || match.turn !== 1) return;
      aiWalk = match.aiMove(1);
      if (!aiWalk) planAI();
    }, 650);
  }
  function planAI() {
    var u = match.current(), plan = match.aiPlan(1);
    u.weapon = plan.weapon;
    aiAnim = { from: [u.angle, u.power], to: [plan.angle, plan.power], t: 0 };
  }

  function loop(now) {
    if (!running) return;
    if (!last) last = now;
    var dt = Math.min(0.05, (now - last) / 1000); last = now;
    var sdt = dt;
    if (slow > 0) { sdt = dt * 0.3; slow -= dt / 0.9; if (slow < 0) slow = 0; }
    time += dt;
    if (aiWalk && match.phase === 'aim' && match.turn === 1) {        // the mover shuffles first
      var dir = aiWalk > 0 ? 1 : -1;
      for (var w2 = 0; w2 < 2 && aiWalk; w2++) { if (!match.walk(dir)) { aiWalk = 0; break; } aiWalk -= dir; }
      if (!aiWalk) setTimeout(function () { if (running && match.phase === 'aim' && match.turn === 1) planAI(); }, 250);
    }
    if (aiAnim && match.phase === 'aim' && match.turn === 1) {      // the rival visibly swings its barrel, then fires
      aiAnim.t += dt / 0.9;
      var k = Math.min(1, aiAnim.t), e = k * k * (3 - 2 * k);
      match.setAim(aiAnim.from[0] + (aiAnim.to[0] - aiAnim.from[0]) * e, aiAnim.from[1] + (aiAnim.to[1] - aiAnim.from[1]) * e);
      if (aiAnim.t >= 1.25) { aiAnim = null; match.fire(); }
    }
    acc += sdt;
    while (acc >= A.DT) { match.step(); acc -= A.DT; }
    if (walking && match.phase === 'aim' && match.turn === 0) { for (var w = 0; w < 2; w++) match.walk(walking); }
    onEvents();
    render(match, view, time, ctx, { hint: firstShot && match.turn === 0, backdrop: backdrop, looks: looks, foeName: shortName(foeName), boss: isBoss, blimp: blimp });
    updateUI(dt);
    raf = requestAnimationFrame(loop);
  }
  function shortName(n) { var p = n.split(' '); return p[p.length - 1]; }

  function updateUI(dt) {
    var me = match.units[0], foe = match.units[1], mine = match.phase === 'aim' && match.turn === 0;
    $('meLabel').textContent = t('me')(me.hp);
    $('foeLabel').textContent = foeName + ' ' + foe.hp;
    [me, foe].forEach(function (u, i) {
      shownHp[i] = shownHp[i] > u.hp ? Math.max(u.hp, shownHp[i] - (dt || 0) * 40) : u.hp;   // the white part drains after a hit
      var bar = $(i ? 'hpFoe' : 'hpMe');
      bar.querySelector('.fill').style.width = (u.hp / u.maxHp * 100) + '%';
      bar.querySelector('.lag').style.width = (shownHp[i] / u.maxHp * 100) + '%';
    });
    $('windLabel').textContent = t('wind')(match.wind);
    $('turnLabel').textContent = match.phase === 'flying' || match.phase === 'settle' ? t('flying') : match.turn === 0 ? (firstShot ? t('myTurn') : t('myTurnNext')) : (aiWalk ? t('foeMove') : t('foeTurn'));
    $('aimLabel').textContent = t('aim')(me.angle, me.power, me.shots);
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

  function renderGoals() {
    var row = $('goalRow'); row.innerHTML = '';
    if (mode.type !== 'stage') return;
    Q.STAGES[mode.id - 1].goals.forEach(function (g) {
      var s = document.createElement('span'); s.textContent = '★ ' + Q.goalText(g, lang, t('weapons')); row.appendChild(s);
    });
  }

  // ---------- input ----------
  var drag = null;
  function toWorld(e) { var r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H }; }
  var tap = null;
  $('arena').addEventListener('pointerdown', function (e) {
    tap = toWorld(e);
    if (!match || match.phase !== 'aim' || match.turn !== 0) return;
    drag = toWorld(e);
    try { $('arena').setPointerCapture(e.pointerId); } catch (er) {}
  });
  $('arena').addEventListener('pointermove', function (e) {
    if (!drag || match.phase !== 'aim' || match.turn !== 0) return;
    var p = toWorld(e), dx = drag.x - p.x, dy = drag.y - p.y;   // pull back: the shot goes the other way
    var len = Math.hypot(dx, dy);
    if (len < 6) return;
    var ang = Math.atan2(-dy, dx) * 180 / Math.PI;
    match.setAim(ang < 0 ? (dx > 0 ? 0 : 180) : ang, Math.min(100, len / 2.2));
  });
  $('arena').addEventListener('pointerup', function (e) {
    var p = toWorld(e);
    if (tap && Math.hypot(p.x - tap.x, p.y - tap.y) < 10 && blimpHit(p)) openAd();   // a tap on the blimp, not an aim drag
    tap = null; drag = null;
  });
  $('arena').addEventListener('pointercancel', function () { tap = null; drag = null; });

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
    var me = match ? match.units[0] : null;
    var list = A.ORDER.filter(function (id) { return id === 'spore' || id === 'split' || id === 'digger' || (me && me.ammo[id] > 0); });
    row.style.gridTemplateColumns = 'repeat(' + list.length + ',minmax(0,1fr))';
    list.forEach(function (id) {
      var b = document.createElement('button'); b.type = 'button'; b.setAttribute('data-w', id);
      var dot = document.createElement('i'); dot.style.background = SHELL_COL[id];
      var n = document.createElement('b'); n.textContent = t('weapons')[id];
      var s = document.createElement('span'); s.textContent = '';
      b.appendChild(dot); b.appendChild(n); b.appendChild(s);
      b.title = t('weaponHint')[id];
      b.onclick = function () { if (match && match.turn === 0 && match.units[0].ammo[id] > 0) { match.units[0].weapon = id; updateUI(); } };
      row.appendChild(b);
    });
  }

  // ---------- result ----------
  function li(text, ok) {
    var el = document.createElement('li'), a = document.createElement('span'); a.textContent = text; el.appendChild(a);
    if (ok != null) { var e = document.createElement('em'); e.className = ok ? 'ok' : 'no'; e.textContent = ok ? t('met') : t('notMet'); el.appendChild(e); }
    return el;
  }
  function showResult() {
    var won = match.winner === 0, me = match.units[0];
    var res = { won: won, shots: me.shots, moved: me.moved, hp: me.hp, direct: match.stats.direct, finish: match.stats.finish, used: match.stats.used };
    gameplay(false);
    var out = Q.recordResult(prog, mode.type === 'stage' ? mode.id : null, res, today());
    saveProg();
    $('resultOver').classList.remove('hide');
    $('shareMsg').textContent = ''; $('shareLink').classList.add('hide');
    $('resTitle').textContent = won ? t('win') : t('lose');
    $('resSub').textContent = won ? t('winSub')(me.shots) : t('loseSub');
    track('match_end', { result: won ? 'win' : 'lose', shots: me.shots, mode: mode.type, stage: mode.id || 0, level: match.level });
    var goals = $('resGoals'); goals.innerHTML = '';
    var starsEl = $('resStars'), extra = $('resExtra'); extra.innerHTML = '';
    var shareText = '';
    if (mode.type === 'stage') {
      var st = Q.STAGES[mode.id - 1], n = out.stars.filter(Boolean).length;
      starsEl.classList.remove('hide');
      var ss = starsEl.children; for (var i = 0; i < 3; i++) ss[i].className = out.stars[i] ? 'on' : '';
      st.goals.forEach(function (g, i) { goals.appendChild(li(Q.goalText(g, lang, t('weapons')), out.stars[i])); });
      if (won) { track('stage_clear', { stage: mode.id, stars: n }); shareText = t('shareStage')(mode.id, n); }
      if (out.unlocked) { extra.appendChild(li(t('unlocked')(t('weapons')[out.unlocked]))); track('unlock', { item: out.unlocked }); }
      var next = mode.id + 1;
      if (won && next <= 12) { $('nextBtn').textContent = t('nextStage')(next); $('nextBtn').onclick = withBreak(function () { openStage(next); }); }
      else if (won) { $('nextBtn').textContent = t('toMap'); $('nextBtn').onclick = openMap; }
      else { $('nextBtn').textContent = t('retry'); $('nextBtn').onclick = withBreak(function () { startStage(mode.id); }); }
      $('againBtn').textContent = won ? t('retry') : t('toMap');
      $('againBtn').onclick = won ? withBreak(function () { startStage(mode.id); }) : openMap;
    } else {
      starsEl.classList.add('hide');
      if (won) {
        var beat = match.level;
        level = beat + 1; store.set('level', level);
        if (level > best) { best = level; store.set('best', best); }
        track('level_reached', { level: level });
        shareText = t('shareFree')(beat, me.shots);
        $('nextBtn').textContent = t('nextFree')(level);
      } else $('nextBtn').textContent = t('retryFree')(level);
      $('nextBtn').onclick = withBreak(startFree);
      $('againBtn').textContent = t('toMap'); $('againBtn').onclick = openMap;
    }
    $('resReward').textContent = t('reward')(out.coins);
    out.quests.forEach(function (id) { var q = Q.questById(id); extra.appendChild(li(t('questDone')(q[lang]))); track('quest_complete', { quest: id }); });
    if (out.bonus) { extra.appendChild(li(t('bonusDone'))); track('daily_all_done', { date: today() }); }
    $('shareBtn').classList.toggle('hide', !won || PLATFORM === 'crazygames');
    $('shareBtn').setAttribute('data-s', shareText);
  }
  $('homeBtn').onclick = goHome;
  $('quitBtn').onclick = function () { if (mode.type === 'stage') openMap(); else goHome(); };
  $('shareBtn').onclick = function () {
    var url = location.origin && location.origin !== 'null' ? location.origin + location.pathname : location.href.split('?')[0];
    var text = t('shareText')(this.getAttribute('data-s'));
    track('share_click', { mode: mode.type, stage: mode.id || 0 });
    var showLink = function () { var el = $('shareLink'); el.value = url; el.classList.remove('hide'); el.select(); };
    var copy = function () {
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text + ' ' + url).then(function () { $('shareMsg').textContent = t('copied'); }, showLink);
      else showLink();
    };
    if (navigator.share) navigator.share({ title: 'MICROCOSM', text: text, url: url }).catch(function (e) { if (!e || e.name !== 'AbortError') copy(); });
    else copy();
  };

  // ---------- screens ----------
  function show(id) {
    ['home', 'map', 'collect', 'play'].forEach(function (s) { $(s).classList.toggle('hide', s !== id); });
    if (id !== 'play') { if (running) gameplay(false); running = false; cancelAnimationFrame(raf); clearTimeout(aiTimer); $('resultOver').classList.add('hide'); }
    try { window.scrollTo(0, 0); } catch (e) {}
  }
  function goHome() { show('home'); renderHome(); }

  // a little portrait of a creature, for the map, the stage card and the looks screen
  function portrait(cvs, look, opts) {
    opts = opts || {};
    var w = +(cvs.getAttribute('data-w') || cvs.width), h = +(cvs.getAttribute('data-h') || cvs.height);
    cvs.setAttribute('data-w', w); cvs.setAttribute('data-h', h);
    cvs.width = w * dpr; cvs.height = h * dpr; cvs.style.width = '100%';
    var g = cvs.getContext('2d');
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    var bg = g.createLinearGradient(0, 0, 0, h), P = PAL[opts.biome || 'meadow'];
    bg.addColorStop(0, P.sky[0]); bg.addColorStop(1, P.sky[1]); g.fillStyle = bg; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgb(' + P.top.join(',') + ')'; g.beginPath(); g.ellipse(w / 2, h + h * 0.05, w * 0.7, h * 0.28, 0, 0, 7); g.fill();
    if (opts.lock) { g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(0, 0, w, h); textOut(g, '?', w / 2, h / 2, h * 0.5, '#9fb'); return; }
    drawCreature(g, { x: w / 2, y: h * 0.86, body: look.body, dark: look.dark, acc: look.acc, cyclops: look.cyclops, face: opts.face || 'idle', look: { x: opts.side ? -0.6 : 0.6, y: 0 },
      t: opts.t || 0.6, angle: opts.side ? 140 : 40, scale: (h / 50) * (opts.boss ? 1.15 : 1), side: opts.side || 0 });
  }

  function openMap() {
    show('map');
    $('mapCoins').textContent = t('coins')(prog.coins);
    $('mapStars').textContent = t('starsChip')(Q.totalStars(prog));
    var list = $('mapList'); list.innerHTML = '';
    Q.BIOMES.forEach(function (b) {
      var sec = document.createElement('div'); sec.className = 'biome ' + b.id;
      var h = document.createElement('h3'); h.textContent = b[lang]; sec.appendChild(h);
      var p = document.createElement('p'); p.textContent = lang === 'ko' ? b.koNote : b.enNote; sec.appendChild(p);
      var grid = document.createElement('div'); grid.className = 'nodes';
      Q.STAGES.filter(function (s) { return s.biome === b.id; }).forEach(function (st) {
        var open = Q.stageUnlocked(prog, st.id), n = Q.starCount(prog, st.id);
        var nd = document.createElement('button'); nd.type = 'button'; nd.className = 'node' + (open ? '' : ' lock') + (st.boss ? ' boss' : '');
        nd.setAttribute('data-stage', st.id);
        var c = document.createElement('canvas'); c.width = 160; c.height = 66; nd.appendChild(c);
        var nm = document.createElement('b'); nm.textContent = st.id + '. ' + (st.boss ? t('boss') + ' · ' : '') + (open ? shortName(st.foe[lang]) : '???'); nd.appendChild(nm);
        var sub = document.createElement('span');
        if (open) { sub.className = 'stars'; sub.textContent = '★'.repeat(n) + '☆'.repeat(3 - n) + ' ' + t('starsTxt')(n); }
        else sub.textContent = t('lockTxt');
        nd.appendChild(sub);
        nd.onclick = function () { if (open) openStage(st.id); };
        grid.appendChild(nd);
        portrait(c, FOE_LOOK[st.foe.look], { biome: st.biome, side: 1, lock: !open, boss: st.boss, t: st.id });
      });
      sec.appendChild(grid); list.appendChild(sec);
    });
  }

  function openStage(id) {
    var st = Q.STAGES[id - 1], b = Q.BIOMES.filter(function (x) { return x.id === st.biome; })[0];
    if (!$('play').classList.contains('hide')) show('map');
    $('resultOver').classList.add('hide');
    $('stageOver').classList.remove('hide');
    $('stBiome').textContent = id + (lang === 'ko' ? '스테이지 · ' : ' · ') + b[lang] + (st.boss ? ' · ' + t('boss') : '');
    $('stName').textContent = st.foe[lang];
    $('stPersona').textContent = Q.PERSONA_TEXT[st.foe.persona][lang] + ' · HP ' + st.foe.hp;
    $('stNote').textContent = lang === 'ko' ? b.koNote : b.enNote;
    var gl = $('stGoals'); gl.innerHTML = '';
    var have = prog.stars[id] || [];
    st.goals.forEach(function (g, i) { gl.appendChild(li('★ ' + Q.goalText(g, lang, t('weapons')), have[i] ? true : null)); });
    var c = $('stCv'); c.width = 220; c.height = 150;
    portrait(c, FOE_LOOK[st.foe.look], { biome: st.biome, side: 1, boss: st.boss, face: 'aim', t: 0.5 });
    $('stGo').onclick = function () { startStage(id); };
  }
  $('stClose').onclick = function () { $('stageOver').classList.add('hide'); };

  function openCollect() {
    show('collect');
    $('colCoins').textContent = t('coins')(prog.coins);
    var list = $('skinList'); list.innerHTML = '';
    Q.SKINS.forEach(function (s) {
      var own = prog.skins.indexOf(s.id) >= 0, on = prog.skin === s.id;
      var card = document.createElement('div'); card.className = 'skin' + (on ? ' on' : '');
      var c = document.createElement('canvas'); c.width = 150; c.height = 90; card.appendChild(c);
      var nm = document.createElement('b'); nm.textContent = s[lang]; card.appendChild(nm);
      var btn = document.createElement('button'); btn.type = 'button';
      btn.className = 'btn ' + (on ? 'ghost' : own ? 'primary' : prog.coins >= s.cost ? 'gold-btn' : 'ghost');
      btn.textContent = on ? t('using') : own ? t('use') : prog.coins >= s.cost ? t('buy')(s.cost) : t('need')(s.cost);
      btn.disabled = on || (!own && prog.coins < s.cost);
      btn.setAttribute('data-skin', s.id);
      btn.onclick = function () {
        var bought = !own;
        if (Q.buySkin(prog, s.id)) { saveProg(); if (bought) track('skin_buy', { skin: s.id }); openCollect(); }
      };
      card.appendChild(btn); list.appendChild(card);
      portrait(c, s, { face: on ? 'win' : 'idle', t: 0.9 });
    });
    var sl = $('shellList'); sl.innerHTML = '';
    A.ORDER.forEach(function (id) {
      var row = document.createElement('div'); row.className = 'shell';
      var dot = document.createElement('i'); dot.style.background = SHELL_COL[id]; row.appendChild(dot);
      var nm = document.createElement('b'); var lock = Q.SHELL_UNLOCK[id];
      var open = !lock || prog.shells.indexOf(id) >= 0;
      nm.textContent = t('weapons')[id] + ' · ' + (open ? t('shellOpen') : t('shellLock')(lock)); row.appendChild(nm);
      var hint = document.createElement('span'); hint.textContent = t('weaponHint')[id]; row.appendChild(hint);
      sl.appendChild(row);
    });
  }

  function renderDaily() {
    var d = Q.ensureDaily(prog, today()); saveProg();
    var list = $('dailyList'); list.innerHTML = '';
    d.ids.forEach(function (id) {
      var q = Q.questById(id), n = d.prog[id] || 0, done = !!d.done[id];
      var row = document.createElement('div'); row.className = 'q' + (done ? ' done' : '');
      var tx = document.createElement('div'); tx.className = 't'; tx.textContent = q[lang] + ' · ' + n + '/' + q.n; row.appendChild(tx);
      var r = document.createElement('div'); r.className = 'r'; r.textContent = done ? t('qDone') : '+' + Q.DAILY_REWARD; row.appendChild(r);
      var bar = document.createElement('div'); bar.className = 'bar'; var f = document.createElement('i'); f.className = 'fill'; f.style.width = (n / q.n * 100) + '%'; bar.appendChild(f); row.appendChild(bar);
      list.appendChild(row);
    });
    $('dailyBonus').textContent = t('dailyBonus')(d.bonus);
  }

  function nextStageId() { for (var i = 1; i <= 12; i++) if (!Q.starCount(prog, i)) return i; return 13; }
  function renderHome() {
    var n = nextStageId();
    $('advBtn').innerHTML = '';
    $('advBtn').appendChild(document.createTextNode(t('adv')(n)));
    var sm = document.createElement('small'); sm.textContent = t('advSub')(Q.totalStars(prog)); $('advBtn').appendChild(sm);
    $('freeBtn').textContent = t('free')(level);
    $('coinChip').textContent = t('coins')(prog.coins);
    $('starChip').textContent = t('starsChip')(Q.totalStars(prog));
    renderDaily();
    try { drawHero(); } catch (e) { if (window.SS_DEBUG) throw e; }
  }
  $('advBtn').onclick = function () { var n = nextStageId(); openMap(); if (n <= 12) openStage(n); };
  $('freeBtn').onclick = startFree;
  $('collectBtn').onclick = openCollect;
  $('mapBack').onclick = goHome;
  $('colBack').onclick = goHome;

  function renderTexts() {
    document.documentElement.lang = lang;
    $('langBtn').textContent = lang === 'ko' ? 'EN' : '한국어';
    var nodes = document.querySelectorAll('[data-t]');
    for (var i = 0; i < nodes.length; i++) { var v = T[lang][nodes[i].getAttribute('data-t')]; if (typeof v === 'string') nodes[i].textContent = v; }
    ['angDown', 'angUp', 'powDown', 'powUp', 'walkL', 'walkR'].forEach(function (id) { $(id).textContent = t(id); });
    if (match) { buildWeapons(); renderGoals(); updateUI(); }
    renderHome();
  }
  $('langBtn').onclick = function () { lang = lang === 'ko' ? 'en' : 'ko'; langPicked = true; store.set('lang', lang); renderTexts(); };

  // a still picture of a duel for the home screen
  function drawHero() {
    var hc = $('heroCv'), hg = hc.getContext('2d');
    hc.width = W * dpr; hc.height = H * dpr;
    var m = new A.Match({ seed: 42, biome: 'crystal' }), v = new TerrainView(m), bd = makeBackdrop('crystal', 42);
    var save = { parts: parts, popups: popups, flashes: flashes, rings: rings, sparks: sparks, smoke: smoke, banner: banner, shake: shake, motes: motes };
    seedMotes('crystal'); resetFx();
    m.setAim(58, 80);
    m.units[1].angle = 128; m.units[1].hit = 0.8;
    var tr = m.predict(0, 58, 80, 1).pts, at = Math.max(2, Math.floor(tr.length * 0.55));
    m.shots.push({ kind: 'spore', x: tr[at][0], y: tr[at][1], vx: 1, vy: 0, t: 1, dig: 0, owner: 0, trail: tr.slice(Math.max(0, at - 28), at) });
    popups.push({ text: '−36', x: m.units[1].x, y: m.units[1].y - 70, size: 30, color: '#fff2a8', life: 1, age: 1 });
    render(m, v, 1, hg, { meName: lang === 'ko' ? '나' : 'You', foeName: lang === 'ko' ? '반짝이' : 'Glint', backdrop: bd, looks: { me: skinById(prog.skin), foe: FOE_LOOK.gem }, noAim: true });
    parts = save.parts; popups = save.popups; flashes = save.flashes; rings = save.rings; sparks = save.sparks; smoke = save.smoke; banner = save.banner; shake = save.shake; motes = save.motes;
  }

  window.SS_TEST = { art: { drawCreature: drawCreature, TerrainView: TerrainView, makeBackdrop: makeBackdrop, FOE_LOOK: FOE_LOOK, skinById: skinById, drawBlimp: drawBlimp }, blimp: function () { return blimp; }, adBreak: adBreak, match: function () { return match; }, prog: function () { return prog; }, mode: function () { return mode; }, startStage: startStage, startFree: startFree, openMap: openMap, openCollect: openCollect, openStage: openStage };
  booted = true;
  renderTexts();
  // On CrazyGames a new player lands straight in the first duel (their rule: gameplay at once, one click at most).
  // A player who has cleared any stage starts on the home screen as usual.
  if (PLATFORM === 'crazygames' && !Object.keys(prog.stars || {}).some(function (k) { return prog.stars[k] && prog.stars[k][0]; })) startStage(1);
})();

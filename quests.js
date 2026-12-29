/* MICROCOSM 포자 포격전 — adventure stages, star goals, daily quests, rewards and looks.
   Pure data and rules (no drawing, no storage), so the page and the tests share them. */
(function (root) {
  'use strict';

  var BIOMES = [
    { id: 'meadow',  ko: '한천 들판', en: 'Agar Meadow',  koNote: '부드러운 땅이라 어디든 패여요', enNote: 'Soft ground, every blast digs in' },
    { id: 'crystal', ko: '수정 동굴', en: 'Crystal Cave', koNote: '파란 수정은 폭발로 안 부서지고, 바람이 약해요', enNote: 'Blue crystal never breaks; the wind is calm' },
    { id: 'marsh',   ko: '산성 늪',   en: 'Acid Marsh',   koNote: '한 바퀴마다 산성 물이 차올라요. 물에 서 있으면 아파요', enNote: 'Acid rises each round and burns whoever stands in it' }
  ];

  // goal kinds: win, shots (win in n shots or fewer), hp (win with at least n hp), noMove, finish (last hit with a shell), direct (n direct hits)
  var STAGES = [
    { id: 1,  biome: 'meadow',  seed: 101, foe: { look: 'jelly',  persona: 'wobbly',  level: 1, hp: 80,  ko: '말랑이', en: 'Squish' },
      goals: [{ k: 'win' }, { k: 'shots', n: 6 }, { k: 'hp', n: 50 }] },
    { id: 2,  biome: 'meadow',  seed: 202, foe: { look: 'round',  persona: 'steady',  level: 2, hp: 90, ko: '통통이', en: 'Pudge' },
      goals: [{ k: 'win' }, { k: 'noMove' }, { k: 'direct', n: 1 }] },
    { id: 3,  biome: 'meadow',  seed: 303, foe: { look: 'spiky',  persona: 'bomber',  level: 2, hp: 100, ko: '펑펑이', en: 'Popper' },
      goals: [{ k: 'win' }, { k: 'finish', w: 'split' }, { k: 'shots', n: 7 }], unlock: 'bounce' },
    { id: 4,  biome: 'meadow',  seed: 404, boss: true, foe: { look: 'horn', persona: 'mover', level: 3, hp: 130, ko: '들판 대장 무른뿔', en: 'Softhorn, Meadow Chief', ammo: { split: 2, digger: 2 } },
      goals: [{ k: 'win' }, { k: 'hp', n: 40 }, { k: 'shots', n: 9 }] },
    { id: 5,  biome: 'crystal', seed: 505, foe: { look: 'gem',    persona: 'sniper',  level: 3, hp: 100, ko: '반짝이', en: 'Glint' },
      goals: [{ k: 'win' }, { k: 'finish', w: 'bounce' }, { k: 'hp', n: 50 }] },
    { id: 6,  biome: 'crystal', seed: 606, foe: { look: 'drill',  persona: 'driller', level: 4, hp: 100, ko: '뚫뚫이', en: 'Borer', ammo: { digger: 3 } },
      goals: [{ k: 'win' }, { k: 'shots', n: 7 }, { k: 'direct', n: 2 }] },
    { id: 7,  biome: 'crystal', seed: 707, foe: { look: 'eye',    persona: 'sniper',  level: 4, hp: 95, ko: '외눈 거울이', en: 'Mirror-eye' },
      goals: [{ k: 'win' }, { k: 'noMove' }, { k: 'hp', n: 40 }], unlock: 'mega' },
    { id: 8,  biome: 'crystal', seed: 808, boss: true, foe: { look: 'crown', persona: 'bomber', level: 4, hp: 135, ko: '수정 여왕 반사비', en: 'Queen Refracta', ammo: { split: 3, mega: 1 } },
      goals: [{ k: 'win' }, { k: 'shots', n: 10 }, { k: 'hp', n: 30 }] },
    { id: 9,  biome: 'marsh',   seed: 909, foe: { look: 'jelly',  persona: 'wobbly',  level: 4, hp: 100, ko: '질척이', en: 'Gloop' },
      goals: [{ k: 'win' }, { k: 'shots', n: 7 }, { k: 'hp', n: 50 }] },
    { id: 10, biome: 'marsh',   seed: 1010, foe: { look: 'legs',  persona: 'mover',   level: 4, hp: 100, ko: '거품이', en: 'Bubbles', ammo: { bounce: 2 } },
      goals: [{ k: 'win' }, { k: 'finish', w: 'digger' }, { k: 'direct', n: 1 }] },
    { id: 11, biome: 'marsh',   seed: 1111, foe: { look: 'spiky', persona: 'sniper',  level: 4, hp: 95, ko: '독침이', en: 'Stinger' },
      goals: [{ k: 'win' }, { k: 'noMove' }, { k: 'shots', n: 8 }] },
    { id: 12, biome: 'marsh',   seed: 1212, boss: true, foe: { look: 'king', persona: 'driller', level: 5, hp: 125, ko: '늪의 왕 그르렁', en: 'Grumble, Marsh King', ammo: { digger: 3, mega: 1, split: 2 } },
      goals: [{ k: 'win' }, { k: 'hp', n: 30 }, { k: 'shots', n: 11 }] }
  ];

  var BIOME_RULES = {
    meadow:  { windScale: 1 },
    crystal: { windScale: 0.55 },
    marsh:   { windScale: 1.3, acid: { start: 465, rise: 11 } }
  };

  var PERSONA_TEXT = {
    steady:  { ko: '차분하게 조금씩 맞춰 와요', en: 'Calm, closes in shot by shot' },
    sniper:  { ko: '조준이 정확해요. 오래 끌면 위험해요', en: 'Sharp aim. Don\'t let it drag on' },
    bomber:  { ko: '분열탄을 좋아해요', en: 'Loves split shots' },
    driller: { ko: '언덕을 뚫고 들어와요', en: 'Bores through hills' },
    wobbly:  { ko: '조준이 흔들흔들해요', en: 'Shaky aim' },
    mover:   { ko: '쏘기 전에 자리를 옮겨요', en: 'Moves before it shoots' }
  };

  // ---------- star goals ----------
  // result: { won, shots, moved, hp, direct, finish }
  function goalMet(goal, res) {
    if (!res.won) return false;
    switch (goal.k) {
      case 'win': return true;
      case 'shots': return res.shots <= goal.n;
      case 'hp': return res.hp >= goal.n;
      case 'noMove': return res.moved === 0;
      case 'finish': return res.finish === goal.w;
      case 'direct': return res.direct >= goal.n;
    }
    return false;
  }
  function goalText(goal, lang, W) {
    var ko = lang === 'ko', wn = function (w) { return W ? W[w] : w; };
    switch (goal.k) {
      case 'win': return ko ? '이기기' : 'Win';
      case 'shots': return ko ? goal.n + '발 안에 이기기' : 'Win in ' + goal.n + ' shots or fewer';
      case 'hp': return ko ? '체력 ' + goal.n + ' 이상 남기고 이기기' : 'Win with ' + goal.n + '+ HP left';
      case 'noMove': return ko ? '한 걸음도 안 움직이고 이기기' : 'Win without moving';
      case 'finish': return ko ? wn(goal.w) + '으로 마무리하기' : 'Finish with the ' + wn(goal.w);
      case 'direct': return ko ? '정통 ' + goal.n + '번 맞히기' : 'Land ' + goal.n + ' direct hit' + (goal.n > 1 ? 's' : '');
    }
    return '';
  }

  // ---------- daily quests ----------
  var DAILY_POOL = [
    { id: 'win2',      kind: 'wins',     n: 2, ko: '아무 대결이나 2번 이기기', en: 'Win any 2 duels' },
    { id: 'win3',      kind: 'wins',     n: 3, ko: '아무 대결이나 3번 이기기', en: 'Win any 3 duels' },
    { id: 'play3',     kind: 'plays',    n: 3, ko: '대결 3판 하기', en: 'Play 3 duels' },
    { id: 'direct2',   kind: 'direct',   n: 2, ko: '정통 2번 맞히기', en: 'Land 2 direct hits' },
    { id: 'direct4',   kind: 'direct',   n: 4, ko: '정통 4번 맞히기', en: 'Land 4 direct hits' },
    { id: 'split1',    kind: 'finish',   n: 1, w: 'split',  ko: '분열탄으로 1번 마무리하기', en: 'Finish a rival with a split shot' },
    { id: 'digger1',   kind: 'finish',   n: 1, w: 'digger', ko: '굴착탄으로 1번 마무리하기', en: 'Finish a rival with a digger' },
    { id: 'still1',    kind: 'noMove',   n: 1, ko: '안 움직이고 1번 이기기', en: 'Win once without moving' },
    { id: 'quick1',    kind: 'quick',    n: 1, ko: '5발 안에 1번 이기기', en: 'Win once in 5 shots or fewer' },
    { id: 'dig3',      kind: 'use',      n: 3, w: 'digger', ko: '굴착탄 3번 쏘기', en: 'Fire 3 digger shells' },
    { id: 'splituse3', kind: 'use',      n: 3, w: 'split',  ko: '분열탄 3번 쏘기', en: 'Fire 3 split shots' },
    { id: 'stars3',    kind: 'stars3',   n: 1, ko: '모험 스테이지 하나를 별 3개로 깨기', en: 'Clear an adventure stage with 3 stars' }
  ];
  var DAILY_REWARD = 20, DAILY_BONUS = 40;

  function dayKey(date) {
    var d = date || new Date();
    var m = d.getMonth() + 1, dd = d.getDate();
    return d.getFullYear() + '-' + (m < 10 ? '0' : '') + m + '-' + (dd < 10 ? '0' : '') + dd;
  }
  function hash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }

  // three quests a day, different kinds, the same for everyone on that date
  function pickDaily(key) {
    var r = hash('ss-' + key), picked = [], kinds = {};
    var pool = DAILY_POOL.slice();
    while (picked.length < 3 && pool.length) {
      r = (Math.imul(r ^ (r >>> 13), 2246822507) + 0x9E3779B9) >>> 0;
      var i = r % pool.length, q = pool.splice(i, 1)[0];
      if (kinds[q.kind]) continue;
      kinds[q.kind] = 1; picked.push(q.id);
    }
    return picked;
  }
  function questById(id) { for (var i = 0; i < DAILY_POOL.length; i++) if (DAILY_POOL[i].id === id) return DAILY_POOL[i]; return null; }

  // how much one finished duel moves a quest forward
  function questGain(q, res) {
    switch (q.kind) {
      case 'wins': return res.won ? 1 : 0;
      case 'plays': return 1;
      case 'direct': return res.direct || 0;
      case 'finish': return res.won && res.finish === q.w ? 1 : 0;
      case 'noMove': return res.won && res.moved === 0 ? 1 : 0;
      case 'quick': return res.won && res.shots <= 5 ? 1 : 0;
      case 'use': return (res.used && res.used[q.w]) || 0;
      case 'stars3': return res.stageStars === 3 ? 1 : 0;
    }
    return 0;
  }

  // ---------- looks (skins) and shells ----------
  var SKINS = [
    { id: 'basic',  cost: 0,   body: '#62f0d0', dark: '#1d6e5c', acc: 'none',    ko: '기본 포자', en: 'Classic' },
    { id: 'leaf',   cost: 40,  body: '#8ff07a', dark: '#2f6e22', acc: 'leaf',    ko: '새싹 모자', en: 'Sprout hat' },
    { id: 'bubble', cost: 60,  body: '#7fd0ff', dark: '#22507a', acc: 'bubbles', ko: '거품 고리', en: 'Bubble ring' },
    { id: 'star',   cost: 80,  body: '#ffd86b', dark: '#7a5a12', acc: 'star',    ko: '별 스티커', en: 'Star sticker' },
    { id: 'horn',   cost: 110, body: '#c9a0ff', dark: '#4b2a7a', acc: 'crystal', ko: '수정 뿔', en: 'Crystal horn' },
    { id: 'gold',   cost: 160, body: '#ffe9a8', dark: '#9a7420', acc: 'crown',   ko: '황금 왕관', en: 'Golden crown' }
  ];
  var SHELL_UNLOCK = { bounce: 3, mega: 7 };     // clearing this stage unlocks the shell
  var STAR_COINS = 10, CLEAR_COINS = 15;

  // ---------- progress (a plain object the page saves) ----------
  function freshProgress() {
    return { coins: 0, stars: {}, skins: ['basic'], skin: 'basic', shells: [], daily: null };
  }
  function ensureDaily(p, key) {
    if (!p.daily || p.daily.date !== key) p.daily = { date: key, ids: pickDaily(key), prog: {}, done: {}, bonus: false };
    return p.daily;
  }
  function stageUnlocked(p, id) { return id === 1 || !!(p.stars[id - 1] && p.stars[id - 1][0]); }
  function starCount(p, id) { var s = p.stars[id]; return s ? s.filter(Boolean).length : 0; }
  function totalStars(p) { var n = 0; for (var k in p.stars) n += starCount(p, +k); return n; }
  function myAmmo(p) {
    var a = { split: 2, digger: 2, bounce: 0, mega: 0 };
    if (p.shells.indexOf('bounce') >= 0) a.bounce = 2;
    if (p.shells.indexOf('mega') >= 0) a.mega = 1;
    return a;
  }

  // Apply one finished duel. stageId may be null (free duel). Returns what changed, for the result screen.
  function recordResult(p, stageId, res, key) {
    var out = { stars: null, newStars: 0, coins: 0, quests: [], bonus: false, unlocked: null };
    if (stageId) {
      var st = STAGES[stageId - 1], prev = p.stars[stageId] || [false, false, false];
      var now = st.goals.map(function (g, i) { return prev[i] || goalMet(g, res); });
      out.stars = st.goals.map(function (g) { return goalMet(g, res); });
      var gained = 0; now.forEach(function (v, i) { if (v && !prev[i]) gained++; });
      if (now[0] && !prev[0]) out.coins += CLEAR_COINS;
      out.newStars = gained; out.coins += gained * STAR_COINS;
      p.stars[stageId] = now;
      res.stageStars = out.stars.filter(Boolean).length;
      if (st.unlock && now[0] && p.shells.indexOf(st.unlock) < 0) { p.shells.push(st.unlock); out.unlocked = st.unlock; }
    }
    var d = ensureDaily(p, key);
    d.ids.forEach(function (id) {
      if (d.done[id]) return;
      var q = questById(id); if (!q) return;
      d.prog[id] = Math.min(q.n, (d.prog[id] || 0) + questGain(q, res));
      if (d.prog[id] >= q.n) { d.done[id] = true; out.coins += DAILY_REWARD; out.quests.push(id); }
    });
    if (!d.bonus && d.ids.every(function (id) { return d.done[id]; })) { d.bonus = true; out.bonus = true; out.coins += DAILY_BONUS; }
    p.coins += out.coins;
    return out;
  }

  function buySkin(p, id) {
    var s = null; SKINS.forEach(function (k) { if (k.id === id) s = k; });
    if (!s) return false;
    if (p.skins.indexOf(id) >= 0) { p.skin = id; return true; }
    if (p.coins < s.cost) return false;
    p.coins -= s.cost; p.skins.push(id); p.skin = id;
    return true;
  }

  // the match options for a stage
  function stageOptions(p, id) {
    var st = STAGES[id - 1], br = BIOME_RULES[st.biome];
    return { seed: st.seed, level: st.foe.level, biome: st.biome, windScale: br.windScale, acid: br.acid, foeHp: st.foe.hp,
      foeAmmo: st.foe.ammo, myAmmo: myAmmo(p), personality: st.foe.persona };
  }

  var api = {
    BIOMES: BIOMES, STAGES: STAGES, BIOME_RULES: BIOME_RULES, PERSONA_TEXT: PERSONA_TEXT, DAILY_POOL: DAILY_POOL, SKINS: SKINS,
    SHELL_UNLOCK: SHELL_UNLOCK, DAILY_REWARD: DAILY_REWARD, DAILY_BONUS: DAILY_BONUS, STAR_COINS: STAR_COINS, CLEAR_COINS: CLEAR_COINS,
    goalMet: goalMet, goalText: goalText, dayKey: dayKey, pickDaily: pickDaily, questById: questById, questGain: questGain,
    freshProgress: freshProgress, ensureDaily: ensureDaily, stageUnlocked: stageUnlocked, starCount: starCount, totalStars: totalStars,
    myAmmo: myAmmo, recordResult: recordResult, buySkin: buySkin, stageOptions: stageOptions
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Quests = api;
})(this);

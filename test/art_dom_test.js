// NODE_PATH=<folder with jsdom>/node_modules node test/art_dom_test.js
// Loads the page headless: home, adventure map, a stage played to the end, stars, quests, looks, free duel.
const fs = require('fs'), path = require('path');
const { JSDOM } = require('jsdom');
const root = path.join(__dirname, '..');
function page(store, cfg) {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8').replace(/<script src="[^"]+"><\/script>/g, '');
  const dom = new JSDOM(html, { url: 'https://phappyj.github.io/microcosm-arena/', runScripts: 'outside-only', pretendToBeVisual: true });
  const w = dom.window;
  for (const k in (store || {})) w.localStorage.setItem(k, store[k]);
  w.HTMLCanvasElement.prototype.getContext = function () {
    return new Proxy({}, { get: (t, p) => p in t ? t[p] : p === 'createImageData' ? (W, H) => ({ data: new Uint8ClampedArray(W * H * 4) }) : p.startsWith('create') ? () => ({ addColorStop() {} }) : () => {}, set: (t, p, v) => (t[p] = v, true) });
  };
  let now = 0;
  w.requestAnimationFrame = (f) => setTimeout(() => f(now += 50), 0);
  w.cancelAnimationFrame = (id) => clearTimeout(id);
  w.navigator.vibrate = () => true;
  w.scrollTo = () => {};
  w.gtagEvents = [];
  w.open = (u) => { w.opened = (w.opened || []).concat(u); return null; };
  if (cfg && cfg.sdk) w.CrazyGames = { SDK: cfg.sdk };
  w.eval(cfg && cfg.config ? cfg.config : fs.readFileSync(path.join(root, 'config.js'), 'utf8'));
  w.eval(fs.readFileSync(path.join(root, 'artillery.js'), 'utf8'));
  w.eval(fs.readFileSync(path.join(root, 'quests.js'), 'utf8'));
  w.eval(fs.readFileSync(path.join(root, 'art-play.js'), 'utf8'));
  const orig = w.gtag; w.gtag = function (a, b, c) { if (a === 'event') w.gtagEvents.push(b); return orig && orig.apply(this, arguments); };
  return w;
}
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) process.exitCode = 1; };
const wait = (ms) => new Promise(r => setTimeout(r, ms));
async function until(fn, ms = 40000) { const t0 = Date.now(); while (!fn() && Date.now() - t0 < ms) await wait(5); return fn(); }
async function playOut(w, lv) {
  const m = () => w.SS_TEST.match(), $ = (id) => w.document.getElementById(id);
  let guard = 0;
  while (m().phase !== 'over' && guard++ < 600) {
    if (m().phase === 'aim' && m().turn === 0) { const p = m().aiPlan(0, lv); m().units[0].weapon = p.weapon; m().setAim(p.angle, p.power); $('fireBtn').click(); }
    await wait(15);
  }
  await until(() => !$('resultOver').classList.contains('hide'));
}
(async () => {
  let w = page({ ss_lang: '"ko"' });
  let $ = (id) => w.document.getElementById(id);
  const m = () => w.SS_TEST.match();
  ok(/1스테이지/.test($('advBtn').textContent) && /Lv1/.test($('freeBtn').textContent), 'home: ' + $('advBtn').textContent + ' / ' + $('freeBtn').textContent);
  ok($('dailyList').children.length === 3, 'three daily quests: ' + [...$('dailyList').querySelectorAll('.t')].map(e => e.textContent).join(' | '));
  $('advBtn').click();
  ok(!$('map').classList.contains('hide') && w.document.querySelectorAll('.node').length === 12, 'adventure map shows 12 stages in 3 lands');
  ok(w.document.querySelectorAll('.node.lock').length === 11, 'only stage 1 is open at first');
  ok(!$('stageOver').classList.contains('hide') && /말랑이/.test($('stName').textContent), 'stage card opens: ' + $('stName').textContent + ' · ' + $('stPersona').textContent);
  ok($('stGoals').children.length === 3, 'stage card lists 3 star goals: ' + [...$('stGoals').children].map(e => e.textContent).join(' | '));
  $('stGo').click();
  ok(!$('play').classList.contains('hide') && m().biome === 'meadow' && m().units[1].hp === 80, 'stage 1 starts in the meadow, rival HP 80');
  ok($('goalRow').children.length === 3, 'goals shown during play');
  const r = { left: 0, top: 0, width: 600, height: 500 };
  $('cv').getBoundingClientRect = () => r;
  const ev = (type, x, y) => { const e = new w.Event(type, { bubbles: true }); e.clientX = x; e.clientY = y; e.pointerId = 1; $('arena').dispatchEvent(e); };
  ev('pointerdown', 300, 200); ev('pointermove', 220, 280); ev('pointerup', 220, 280);
  ok(Math.abs(m().units[0].angle - 45) < 1 && Math.abs(m().units[0].power - 51.4) < 1, 'drag sets angle and power');
  await playOut(w, 9);
  const won = m().winner === 0;
  ok(!$('resultOver').classList.contains('hide'), 'result: ' + $('resTitle').textContent + ' · ' + $('resSub').textContent);
  ok($('resGoals').children.length === 3 && [...$('resGoals').querySelectorAll('em')].every(e => /달성|못함/.test(e.textContent)), 'goals marked in words: ' + [...$('resGoals').children].map(e => e.textContent).join(' | '));
  const p = w.SS_TEST.prog();
  ok(!won || (p.coins > 0 && Q_stage2Open(p)), 'win gives spores and opens stage 2: ' + p.coins + ' spores');
  const names = w.gtagEvents;
  ok(['play_start', 'stage_start', 'weapon_use', 'match_end'].every(n => names.includes(n)) && (!won || names.includes('stage_clear')), 'GA4 events: ' + [...new Set(names)].join(', '));
  ok(Object.keys(p.daily.prog).length > 0 || p.daily.ids.every(id => !/play|direct|use/.test(id)), 'daily quest progress saved: ' + JSON.stringify(p.daily.prog));
  ok(!!w.localStorage.getItem('ss_prog'), 'progress saved on the phone');
  // stage 3 already cleared: the bouncer shell shows up in the shell row
  w = page({ ss_lang: '"ko"', ss_prog: JSON.stringify({ coins: 120, stars: { 1: [true, true, true], 2: [true, false, false], 3: [true, false, true] }, skins: ['basic'], skin: 'basic', shells: ['bounce'], daily: null }) });
  $ = (id) => w.document.getElementById(id);
  w.SS_TEST.startStage(4);
  ok([...$('wpnRow').children].map(b => b.getAttribute('data-w')).join(',') === 'spore,split,digger,bounce', 'unlocked bouncer shell in the row: ' + [...$('wpnRow').children].map(b => b.textContent).join(' | '));
  ok(w.SS_TEST.match().units[1].hp === 130 && w.SS_TEST.match().personality === 'mover', 'stage 4 boss: HP 130, moves before shooting');
  // marsh acid
  w.SS_TEST.startStage(9);
  ok(w.SS_TEST.match().acid && w.SS_TEST.match().biome === 'marsh', 'marsh stage has rising acid');
  // looks: buy the sprout hat with 120 spores
  $('quitBtn').click();
  $('mapBack').click();
  $('collectBtn').click();
  ok(!$('collect').classList.contains('hide') && $('skinList').children.length === 6, 'looks screen lists 6 looks');
  const buy = w.document.querySelector('[data-skin="leaf"]');
  buy.click();
  ok(w.SS_TEST.prog().skin === 'leaf' && w.SS_TEST.prog().coins === 80, 'bought sprout hat: ' + w.SS_TEST.prog().coins + ' spores left');
  ok(w.gtagEvents.includes('skin_buy'), 'GA4 skin_buy sent');
  ok(/수정 동굴|열림|7스테이지/.test($('shellList').textContent), 'shell list says how to unlock: ' + $('shellList').textContent.slice(0, 80));
  // free duel still works
  $('colBack').click();
  $('freeBtn').click();
  ok(w.SS_TEST.mode().type === 'free' && w.SS_TEST.match().phase === 'aim', 'free duel starts');
  await playOut(w, 9);
  ok(!$('resultOver').classList.contains('hide') && w.gtagEvents.includes('match_end'), 'free duel ends: ' + $('resTitle').textContent);
  // English
  w.SS_TEST.openMap(); $('mapBack').click();
  $('langBtn').click();
  ok(/Continue adventure|Adventure/.test($('advBtn').textContent) && /Daily quests/.test($('dailyBox').textContent), 'English texts: ' + $('advBtn').textContent);
  // the blimp in the sky shows our own sites; a tap on it opens the site and records a click
  w = page({ ss_lang: '"ko"' });
  $ = (id) => w.document.getElementById(id);
  w.SS_TEST.startFree();
  await wait(80);
  const b = w.SS_TEST.blimp();
  ok(b && /aicostdesk|yecheukpan/.test(b.ad.url) && w.gtagEvents.includes('sky_ad_view'), 'sky blimp shows our site: ' + (b && b.ad.brand));
  b.rect = { x0: 100, y0: 40, x1: 300, y1: 100 };
  $('cv').getBoundingClientRect = () => ({ left: 0, top: 0, width: 600, height: 500 });
  const ev2 = (type, x, y) => { const e = new w.Event(type, { bubbles: true }); e.clientX = x; e.clientY = y; e.pointerId = 1; $('arena').dispatchEvent(e); };
  w.SS_TEST.blimp().rect = { x0: 100, y0: 40, x1: 300, y1: 100 };
  ev2('pointerdown', 200, 70); w.SS_TEST.blimp().rect = { x0: 100, y0: 40, x1: 300, y1: 100 }; ev2('pointerup', 202, 71);
  ok((w.opened || []).length === 1 && /utm_source=spore_siege/.test(w.opened[0]) && w.gtagEvents.includes('sky_ad_click'), 'tap on blimp opens the site with a click event: ' + (w.opened || [])[0]);
  ev2('pointerdown', 200, 300); ev2('pointermove', 150, 360); ev2('pointerup', 150, 360);
  ok((w.opened || []).length === 1, 'aiming drag does not open the ad');
  // CrazyGames build: SDK ads between rounds, no blimp, no share, no GA4
  const calls = [];
  const sdk = { environment: 'crazygames', init: () => Promise.resolve(), game: { gameplayStart: () => calls.push('start'), gameplayStop: () => calls.push('stop') },
    ad: { requestAd: (kind, cb) => { calls.push('ad:' + kind); setTimeout(() => { cb.adStarted(); cb.adFinished(); }, 5); } } };
  const cgConfig = fs.readFileSync(path.join(root, 'config.js'), 'utf8').replace(/PLATFORM: '[a-z]+'/, "PLATFORM: 'crazygames'").replace(/GA4_ID: '[^']*'/, "GA4_ID: ''");
  w = page({ ss_lang: '"en"' }, { sdk, config: cgConfig });
  $ = (id) => w.document.getElementById(id);
  await wait(20);
  w.SS_TEST.startFree();
  ok(!w.SS_TEST.blimp() && calls.includes('start'), 'CrazyGames: no blimp, gameplay start sent');
  await playOut(w, 9);
  ok(calls.includes('stop') && $('shareBtn').classList.contains('hide'), 'CrazyGames: gameplay stop at the result, no share button');
  $('nextBtn').click();
  await until(() => w.SS_TEST.match().phase === 'aim' && w.SS_TEST.match().units[0].shots === 0, 3000);
  ok(calls.includes('ad:midgame') && w.SS_TEST.match().units[0].shots === 0, 'CrazyGames: a midgame ad plays before the next round: ' + calls.join(','));
  ok(!w.document.querySelector('script[src*="googletagmanager"]') && !w.dataLayer, 'CrazyGames: our GA4 is off');
  console.log('done'); process.exit(process.exitCode || 0);
})().catch(e => { console.error(e); process.exit(1); });
function Q_stage2Open(p) { return !!(p.stars[1] && p.stars[1][0]); }

// NODE_PATH=<folder with jsdom>/node_modules node test/counter_test.js
// Our own counter: which rows the page sends, and that it sends nothing personal or when switched off.
const fs = require('fs'), path = require('path');
const { JSDOM } = require('jsdom');
const root = path.join(__dirname, '..');
const base = fs.readFileSync(path.join(root, 'config.js'), 'utf8').replace(/COUNTER: \{[^}]*\}/, "COUNTER: { URL: '', KEY: '' }");
const on = base.replace(/COUNTER: \{[^}]*\}/, "COUNTER: { URL: 'https://example.supabase.co', KEY: 'anon-test-key' }");
function page(cfg, opts) {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8').replace(/<script src="[^"]+"><\/script>/g, '');
  const dom = new JSDOM(html, Object.assign({ url: 'https://phappyj.github.io/microcosm-arena/', runScripts: 'outside-only', pretendToBeVisual: true }, opts || {}));
  const w = dom.window, sent = [];
  w.HTMLCanvasElement.prototype.getContext = function () {
    return new Proxy({}, { get: (t, p) => p in t ? t[p] : p === 'createImageData' ? (W, H) => ({ data: new Uint8ClampedArray(W * H * 4) }) : p.startsWith('create') ? () => ({ addColorStop() {} }) : () => {}, set: (t, p, v) => (t[p] = v, true) });
  };
  let now = 0;
  w.requestAnimationFrame = (f) => setTimeout(() => f(now += 50), 0);
  w.cancelAnimationFrame = (id) => clearTimeout(id);
  w.navigator.vibrate = () => true; w.scrollTo = () => {}; w.open = () => null;
  w.fetch = (url, init) => { sent.push({ url, init, row: JSON.parse(init.body) }); return Promise.resolve({ ok: true }); };
  w.localStorage.setItem('ss_lang', '"en"');
  w.eval(cfg);
  ['artillery.js', 'quests.js', 'art-play.js'].forEach(f => w.eval(fs.readFileSync(path.join(root, f), 'utf8')));
  return { w, sent };
}
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) process.exitCode = 1; };
const wait = (ms) => new Promise(r => setTimeout(r, ms));
async function playOut(w) {
  const m = () => w.SS_TEST.match();
  let guard = 0;
  while (m().phase !== 'over' && guard++ < 600) {
    if (m().phase === 'aim' && m().turn === 0) { const p = m().aiPlan(0, 9); m().units[0].weapon = p.weapon; m().setAim(p.angle, p.power); w.document.getElementById('fireBtn').click(); }
    await wait(15);
  }
  const t0 = Date.now();
  while (w.document.getElementById('resultOver').classList.contains('hide') && Date.now() - t0 < 40000) await wait(10);
}
(async () => {
  // off when URL/KEY are empty
  let { w, sent } = page(base);
  w.SS_TEST.startStage(1); await playOut(w);
  ok(sent.length === 0, 'counter off when URL/KEY are empty: no requests');

  // on, visitor from YouTube
  ({ w, sent } = page(on, { referrer: 'https://m.youtube.com/' }));
  w.SS_TEST.startStage(1); await wait(80); await playOut(w);
  const rows = sent.map(s => s.row);
  ok(rows.some(r => r.event === 'play_start' && r.stage === 1), 'play_start sent with stage 1');
  ok(rows.some(r => r.event === 'sky_ad_view' && /^(aicostdesk|yecheukpan)$/.test(r.ad)), 'sky_ad_view sent with ad name');
  const won = w.SS_TEST.match().winner === 0;
  ok(!won || rows.some(r => r.event === 'stage_clear' && r.stage === 1), 'stage_clear sent on a win (won: ' + won + ')');
  ok(rows.every(r => r.source === 'youtube' && r.platform === 'web'), 'source youtube, platform web');
  const keys = new Set(rows.flatMap(r => Object.keys(r)));
  ok([...keys].every(k => ['event', 'stage', 'ad', 'source', 'platform'].includes(k)), 'only event/stage/ad/source/platform: ' + [...keys].join(','));
  ok(rows.every(r => ['play_start', 'stage_clear', 'sky_ad_view', 'sky_ad_click'].includes(r.event)), 'only the four counted events: ' + [...new Set(rows.map(r => r.event))].join(','));
  const s0 = sent[0];
  ok(s0.url === 'https://example.supabase.co/rest/v1/spore_events' && s0.init.headers.apikey === 'anon-test-key' && s0.init.credentials === 'omit' && s0.init.referrerPolicy === 'no-referrer', 'posts to the table with the anon key, no cookies, no referrer');
  // blimp click
  const b = w.SS_TEST.blimp();
  if (b) {
    w.SS_TEST.startFree(); await wait(80);
    const bb = w.SS_TEST.blimp(); const $ = (id) => w.document.getElementById(id);
    $('cv').getBoundingClientRect = () => ({ left: 0, top: 0, width: 600, height: 500 });
    const ev = (type, x, y) => { const e = new w.Event(type, { bubbles: true }); e.clientX = x; e.clientY = y; e.pointerId = 1; $('arena').dispatchEvent(e); };
    w.SS_TEST.blimp().rect = { x0: 100, y0: 40, x1: 300, y1: 100 }; ev('pointerdown', 200, 70); w.SS_TEST.blimp().rect = { x0: 100, y0: 40, x1: 300, y1: 100 }; ev('pointerup', 202, 71);
    ok(sent.some(s => s.row.event === 'sky_ad_click' && s.row.ad === bb.ad.id), 'sky_ad_click sent with ' + bb.ad.id);
  }
  // direct visit and utm
  ({ w, sent } = page(on));
  w.SS_TEST.startFree(); await wait(30);
  ok(sent.length > 0 && sent.every(s => s.row.source === 'direct'), 'no referrer: source direct');
  ({ w, sent } = page(on, { url: 'https://phappyj.github.io/microcosm-arena/?utm_source=itch' }));
  w.SS_TEST.startFree(); await wait(30);
  ok(sent.every(s => s.row.source === 'itch.io'), 'utm_source=itch: source itch.io');
  ({ w, sent } = page(on, { referrer: 'https://www.google.com/' }));
  w.SS_TEST.startFree(); await wait(30);
  ok(sent.every(s => s.row.source === 'other'), 'other site: source other');
  // itch build
  ({ w, sent } = page(on.replace(/PLATFORM: '[a-z]+'/, "PLATFORM: 'itch'")));
  w.SS_TEST.startFree(); await wait(30);
  ok(sent.length > 0 && sent.every(s => s.row.source === 'itch.io' && s.row.platform === 'itch'), 'itch build: platform itch, source itch.io');
  // CrazyGames build: off even with a URL/KEY
  ({ w, sent } = page(on.replace(/PLATFORM: '[a-z]+'/, "PLATFORM: 'crazygames'").replace(/GA4_ID: '[^']*'/, "GA4_ID: ''")));
  w.SS_TEST.startFree(); await wait(30); await playOut(w);
  ok(sent.length === 0, 'CrazyGames build sends nothing');
  // fetch failing must not break the game
  ({ w, sent } = page(on));
  w.fetch = () => Promise.reject(new Error('offline'));
  w.SS_TEST.startStage(1); await playOut(w);
  ok(w.SS_TEST.match().phase === 'over', 'game finishes when the counter is unreachable');
  // read script
  const { summarize } = require(path.join(root, 'tools', 'counts.js'));
  const txt = summarize([{ day: '2026-12-30', event: 'play_start', stage: 1, ad: null, source: 'youtube', platform: 'web', n: 3 }, { day: '2026-12-29', event: 'sky_ad_click', stage: null, ad: 'yecheukpan', source: 'direct', platform: 'web', n: 1 }], '2026-12-30');
  ok(/## Today 2026-12-30[\s\S]*\| play_start \| 3 \| 3 \|/.test(txt) && /## Total[\s\S]*yecheukpan: view 0, click 1/.test(txt), 'counts.js prints today and total');
  setTimeout(() => process.exit(), 50);
})();

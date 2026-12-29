// NODE_PATH=<folder with jsdom>/node_modules node test/dom_test.js
// Loads the page headless, plays battles, checks the daily limit, unlock and share link.
const fs = require('fs'), path = require('path');
const { JSDOM } = require('jsdom');
const root = path.join(__dirname, '..');
function page(url, store, cfg) {
  const html = fs.readFileSync(path.join(root, 'colony', 'index.html'), 'utf8').replace(/<script src="[^"]+"><\/script>/g, '');
  const dom = new JSDOM(html, { url, runScripts: 'outside-only', pretendToBeVisual: true });
  const w = dom.window;
  if (store) for (const k in store) w.localStorage.setItem(k, store[k]);
  w.HTMLCanvasElement.prototype.getContext = function () {
    return new Proxy({}, { get: (t, p) => p in t ? t[p] : (p === 'createRadialGradient' ? () => ({ addColorStop() {} }) : () => {}), set: (t, p, v) => (t[p] = v, true) });
  };
  w.scrollTo = () => {};
  w.requestAnimationFrame = (f) => setTimeout(() => f(Date.now()), 0);
  w.cancelAnimationFrame = (id) => clearTimeout(id);
  w.eval(fs.readFileSync(path.join(root, 'colony', 'config.js'), 'utf8'));
  Object.assign(w.MC_CONFIG, cfg || {});
  w.eval(fs.readFileSync(path.join(root, 'colony', 'sim.js'), 'utf8'));
  w.eval(fs.readFileSync(path.join(root, 'colony', 'game.js'), 'utf8'));
  return w;
}
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) process.exitCode = 1; };
const wait = (ms) => new Promise(r => setTimeout(r, ms));
(async () => {
  let w = page('https://phappyj.github.io/microcosm-arena/');
  const $ = (id) => w.document.getElementById(id);
  ok($('playsLeft').textContent.includes('3'), 'starts with 3 free battles: ' + $('playsLeft').textContent);
  ok(w.document.querySelectorAll('.sp.lock').length === 3, '3 species locked for free players');
  // budget: try to push size to 10
  for (let i = 0; i < 12; i++) w.document.querySelectorAll('.step button')[1].click();
  const vals = [...w.document.querySelectorAll('.step output')].map(o => +o.textContent);
  ok(vals.reduce((a, b) => a + b) <= 15, 'points never pass 15: ' + vals.join('/'));
  for (let n = 0; n < 3; n++) {
    $('startBtn').click();
    // speed up: run the battle to the end directly
    for (let k = 0; k < 400 && $('result').classList.contains('hide'); k++) { $('speedBtn').click(); await wait(25); }
  }
  // fast-forward: wait until result appears
  let tries = 0; while ($('result').classList.contains('hide') && tries++ < 4000) await wait(20);
  ok(!$('result').classList.contains('hide'), 'result screen shows: ' + $('resTitle').textContent + ' ' + $('resMine').textContent + ' vs ' + $('resFoe').textContent);
  $('againBtn').click();
  ok($('startBtn').disabled, 'after 3 battles start is disabled: ' + $('playsLeft').textContent);
  // share link from the last battle
  $('startBtn').disabled = false; // (test only) look at result buttons of the finished battle
  let copied = '';
  w.navigator.share = undefined;
  Object.defineProperty(w.navigator, 'clipboard', { value: { writeText: (s) => { copied = s; return Promise.resolve(); } }, configurable: true });
  $('shareBtn').click(); await wait(10);
  const link = copied.slice(copied.indexOf('https://'));
  ok(/\?a=.+&b=.+&s=\d+/.test(link), 'share link built: ' + link);

  // replay opens free and gives the same battle
  const w2 = page(link, { mc_plays: JSON.stringify({ d: new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10), n: 3 }) });
  const $2 = (id) => w2.document.getElementById(id);
  ok(!$2('replayBanner').classList.contains('hide'), 'replay banner shows: ' + $2('replayText').textContent);
  $2('replayWatch').click();
  tries = 0; while ($2('result').classList.contains('hide') && tries++ < 6000) { $2('speedBtn').click(); await wait(20); }
  ok($2('resMine').textContent === $('resMine').textContent && $2('resFoe').textContent === $('resFoe').textContent,
    'replay matches original: ' + $2('resMine').textContent + ' vs ' + $2('resFoe').textContent);

  // unlock with a fake Worker
  const w3 = page('https://phappyj.github.io/microcosm-arena/', null, { WORKER_URL: 'https://worker.test' });
  const $3 = (id) => w3.document.getElementById(id);
  let sent = null; const urls = [];
  w3.fetch = (u, o) => { sent = { u, o }; urls.push(u); const body = JSON.parse(o.body || '{}');
    return Promise.resolve({ status: 200, json: () => Promise.resolve({ ok: body.license_key === 'GOOD-KEY-1234' }) }); };
  $3('buyOpen').click();
  $3('keyInput').value = 'WRONG-KEY-0000'; $3('keyBtn').click(); await wait(20);
  ok($3('keyMsg').className.includes('err'), 'wrong key refused: ' + $3('keyMsg').textContent);
  $3('keyInput').value = 'GOOD-KEY-1234'; $3('keyBtn').click(); await wait(20);
  ok(urls.includes('https://worker.test/unlock') && urls.includes('https://worker.test/league'), 'unlock calls the Worker, then loads the league');
  ok(w3.document.querySelectorAll('.sp.lock').length === 0 && !$3('colonyName').disabled, 'species and name unlocked');
  ok($3('playsLeft').textContent.toLowerCase().includes('unlimited') || $3('playsLeft').textContent.includes('무제한'), 'unlimited plays: ' + $3('playsLeft').textContent);
  ok(!$3('leagueCard').classList.contains('hide'), 'league card shows for pass holders');
  console.log('done');
})().catch(e => { console.error(e); process.exitCode = 1; });

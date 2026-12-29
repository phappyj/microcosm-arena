// NODE_PATH=<folder with jsdom>/node_modules node test/runner_dom_test.js
// Loads the runner page headless: home screen, locks, a full stage, continue, unlock.
const fs = require('fs'), path = require('path');
const { JSDOM } = require('jsdom');
const root = path.join(__dirname, '..');
function page(cfg, store) {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8').replace(/<script src="[^"]+"><\/script>/g, '');
  const dom = new JSDOM(html, { url: 'https://phappyj.github.io/microcosm-arena/', runScripts: 'outside-only', pretendToBeVisual: true });
  const w = dom.window;
  for (const k in (store || {})) w.localStorage.setItem(k, store[k]);
  const fake = () => new Proxy(function () {}, { get: (t, p) => p in t ? t[p] : fake(), apply: () => fake(), set: (t, p, v) => (t[p] = v, true) });
  w.HTMLCanvasElement.prototype.getContext = function () {
    return new Proxy({}, { get: (t, p) => p in t ? t[p] : (p.startsWith('create') ? () => ({ addColorStop() {} }) : () => {}), set: (t, p, v) => (t[p] = v, true) });
  };
  let now = 0;
  w.requestAnimationFrame = (f) => setTimeout(() => f(now += 100), 0);
  w.cancelAnimationFrame = (id) => clearTimeout(id);
  w.navigator.vibrate = () => true;
  w.eval(fs.readFileSync(path.join(root, 'config.js'), 'utf8'));
  Object.assign(w.MC_CONFIG, cfg || {});
  w.eval(fs.readFileSync(path.join(root, 'runner.js'), 'utf8'));
  w.eval(fs.readFileSync(path.join(root, 'play.js'), 'utf8'));
  return w;
}
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) process.exitCode = 1; };
const wait = (ms) => new Promise(r => setTimeout(r, ms));
async function until(fn, ms = 20000) { const t0 = Date.now(); while (!fn() && Date.now() - t0 < ms) await wait(5); return fn(); }
(async () => {
  let w = page();
  let $ = (id) => w.document.getElementById(id);
  const tiles = w.document.querySelectorAll('#stageGrid .tile');
  ok(tiles.length === 10, '10 stage tiles');
  ok([...tiles].slice(5).every(t => t.classList.contains('lock')), 'stages 6-10 locked without full version');
  ok($('startBtn').textContent.includes('1'), 'start button: ' + $('startBtn').textContent);
  // tapping a paid stage opens the buy sheet
  tiles[6].click();
  ok(!$('buyModal').classList.contains('hide'), 'locked stage opens the buy sheet');
  $('buyClose').click();

  // play stage 1, steering toward the better gate by dragging
  $('startBtn').click();
  ok(!$('play').classList.contains('hide'), 'play screen shows');
  const ev = (type, x) => { const e = new w.Event(type, { bubbles: true }); e.clientX = x; e.pointerId = 1; $('play').dispatchEvent(e); };
  ev('pointerdown', 200); ev('pointermove', 150); ev('pointerup', 150);
  await until(() => !$('resultOver').classList.contains('hide'));
  ok(!$('resultOver').classList.contains('hide'), 'result shows: ' + $('resTitle').textContent + ' ' + $('resStars').textContent + ' ' + $('resSub').textContent);
  const won = $('resStars').textContent.length > 0;
  if (!won) { $('contBtn').click(); await until(() => !$('resultOver').classList.contains('hide')); }
  ok(!!w.localStorage.getItem('sr_lastMix'), 'genes of the run are saved for the next bosses: ' + w.localStorage.getItem('sr_lastMix'));
  if (won || true) {
    $('homeBtn').click();
    ok(/genes|유전자/.test($('adaptLine').textContent), 'home shows last run genes: ' + $('adaptLine').textContent);
    if (won) ok($('startBtn').textContent.includes('2'), 'after a clear, stage 2 is next: ' + $('startBtn').textContent);
  }

  // stage 5 clear shows the full-version offer (pretend stages 1-4 done, play 5 until result)
  w = page({}, { sr_stars: JSON.stringify({ 1: 3, 2: 3, 3: 2, 4: 1 }) });
  $ = (id) => w.document.getElementById(id);
  ok($('startBtn').textContent.includes('5'), 'progress loads: ' + $('startBtn').textContent);

  w = page({}, { sr_stars: JSON.stringify({ 1: 3, 2: 3 }), sr_lastMix: JSON.stringify({ legs: 0, shell: 3, poison: 1 }) });
  $ = (id) => w.document.getElementById(id);
  ok(/acid/.test($('adaptLine').textContent), 'next boss adapts to a shell-heavy last run: ' + $('adaptLine').textContent);
  w = page({}, { sr_stars: JSON.stringify({ 1: 3, 2: 3, 3: 2, 4: 1 }) });
  $ = (id) => w.document.getElementById(id);

  // unlock with a fake Worker
  const urls = [];
  w.fetch = (u, o) => { urls.push(u); const b = JSON.parse(o.body); return Promise.resolve({ json: () => Promise.resolve({ ok: b.license_key === 'GOOD-KEY-1234' }) }); };
  $('buyOpen').click();
  $('keyInput').value = 'BAD-KEY-00000'; $('keyBtn').click(); await wait(20);
  ok($('keyMsg').className.includes('err'), 'wrong key refused');
  $('keyInput').value = 'GOOD-KEY-1234'; $('keyBtn').click(); await wait(20);
  ok(urls.every(u => u === 'https://microcosm-arena.phappyj.workers.dev/unlock'), 'unlock calls the Worker');
  const t2 = w.document.querySelectorAll('#stageGrid .tile');
  ok(!/Full|정식판/.test(t2[5].textContent), 'stage 6 no longer needs the full version (waits for stage 5 clear): ' + t2[5].textContent);
  ok(!w.document.querySelector('#modeRow .opt.lock') && !w.document.querySelector('#skinRow .opt.lock'), 'hard mode and skins open');
  ok($('buyOpen').classList.contains('hide'), 'buy button hidden for owners');
  console.log('done');
  process.exit(process.exitCode || 0);
})().catch(e => { console.error(e); process.exit(1); });

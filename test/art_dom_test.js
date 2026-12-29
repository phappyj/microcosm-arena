// NODE_PATH=<folder with jsdom>/node_modules node test/art_dom_test.js
// Loads the artillery page headless and plays a duel: aim by dragging, fire, rival's turn, result.
const fs = require('fs'), path = require('path');
const { JSDOM } = require('jsdom');
const root = path.join(__dirname, '..');
function page(store) {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8').replace(/<script src="[^"]+"><\/script>/g, '');
  const dom = new JSDOM(html, { url: 'https://phappyj.github.io/microcosm-arena/', runScripts: 'outside-only', pretendToBeVisual: true });
  const w = dom.window;
  for (const k in (store || {})) w.localStorage.setItem(k, store[k]);
  w.HTMLCanvasElement.prototype.getContext = function () {
    const self = this;
    return new Proxy({}, { get: (t, p) => p in t ? t[p] : p === 'createImageData' ? (W, H) => ({ data: new Uint8ClampedArray(W * H * 4) }) : p.startsWith('create') ? () => ({ addColorStop() {} }) : () => {}, set: (t, p, v) => (t[p] = v, true) });
  };
  let now = 0;
  w.requestAnimationFrame = (f) => setTimeout(() => f(now += 50), 0);
  w.cancelAnimationFrame = (id) => clearTimeout(id);
  w.navigator.vibrate = () => true;
  w.gtagEvents = [];
  w.eval(fs.readFileSync(path.join(root, 'config.js'), 'utf8'));
  w.eval(fs.readFileSync(path.join(root, 'artillery.js'), 'utf8'));
  w.eval(fs.readFileSync(path.join(root, 'art-play.js'), 'utf8'));
  const orig = w.gtag; w.gtag = function (a, b, c) { if (a === 'event') w.gtagEvents.push(b); return orig && orig.apply(this, arguments); };
  return w;
}
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) process.exitCode = 1; };
const wait = (ms) => new Promise(r => setTimeout(r, ms));
async function until(fn, ms = 30000) { const t0 = Date.now(); while (!fn() && Date.now() - t0 < ms) await wait(5); return fn(); }
(async () => {
  const w = page();
  const $ = (id) => w.document.getElementById(id);
  ok(/Lv1/.test($('startBtn').textContent), 'home: ' + $('startBtn').textContent);
  $('startBtn').click();
  ok(!$('play').classList.contains('hide'), 'battle screen shows');
  const m = () => w.SS_TEST.match();
  ok(m().turn === 0 && m().phase === 'aim', 'player starts');
  ok(/Wind|바람/.test($('windLabel').textContent), 'wind shown as text: ' + $('windLabel').textContent);
  // drag back-left-down to aim up-right
  const r = { left: 0, top: 0, width: 600, height: 500 };
  $('cv').getBoundingClientRect = () => r;
  const ev = (type, x, y) => { const e = new w.Event(type, { bubbles: true }); e.clientX = x; e.clientY = y; e.pointerId = 1; $('arena').dispatchEvent(e); };
  ev('pointerdown', 300, 200); ev('pointermove', 220, 280); ev('pointerup', 220, 280);
  const u = m().units[0];
  ok(Math.abs(u.angle - 45) < 1 && Math.abs(u.power - 51.4) < 1, 'drag sets angle and power: ' + u.angle.toFixed(1) + ' ' + u.power.toFixed(1));
  // play the whole duel: the player copies the computer's plan so the test finishes
  let guard = 0;
  while (m().phase !== 'over' && guard++ < 400) {
    if (m().phase === 'aim' && m().turn === 0) { const p = m().aiPlan(0, 8); m().units[0].weapon = p.weapon; m().setAim(p.angle, p.power); $('fireBtn').click(); }
    await wait(20);
  }
  await until(() => !$('resultOver').classList.contains('hide'));
  ok(!$('resultOver').classList.contains('hide'), 'result shows: ' + $('resTitle').textContent + ' / ' + $('resSub').textContent);
  ok(m().units[1].shots > 0, 'the rival took its turns: ' + m().units[1].shots + ' shots');
  const names = w.gtagEvents;
  ok(['play_start', 'match_end'].every(n => names.includes(n)), 'GA4 events sent: ' + [...new Set(names)].join(', '));
  $('nextBtn').click();
  ok(m().phase === 'aim' && m().units[0].hp === 100, 'quick rematch starts a fresh duel');
  console.log('done'); process.exit(process.exitCode || 0);
})().catch(e => { console.error(e); process.exit(1); });

// NODE_PATH=<folder with jsdom and @napi-rs/canvas>/node_modules node test/art_frames.js <out dir>
// Draws real frames of a duel with the page's own drawing code, at phone width (380 px).
const fs = require('fs'), path = require('path');
const { JSDOM } = require('jsdom');
const { createCanvas, ImageData } = require('@napi-rs/canvas');
const root = path.join(__dirname, '..'), out = process.argv[2] || '.';
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8').replace(/<script src="[^"]+"><\/script>/g, '');
const dom = new JSDOM(html, { url: 'https://phappyj.github.io/microcosm-arena/', runScripts: 'outside-only', pretendToBeVisual: true });
const w = dom.window;
Object.defineProperty(w, 'devicePixelRatio', { value: 2 });
w.HTMLCanvasElement.prototype.getContext = function () {
  if (!this._nc) this._nc = createCanvas(this.width || 300, this.height || 150);
  const ctx = this._nc.getContext('2d');
  if (!ctx._wrapped) {
    const di = ctx.drawImage.bind(ctx); ctx.drawImage = (img, ...a) => di(img._nc || img, ...a);
    // this canvas library crashes on putImageData with a dirty rectangle, so copy the rectangle out first
    const put = ctx.putImageData.bind(ctx);
    ctx.putImageData = (img, dx, dy, x, y, ww, hh) => {
      if (ww === undefined) return put(img, dx, dy);
      const sub = new ImageData(ww, hh);
      for (let row = 0; row < hh; row++) sub.data.set(img.data.subarray(((y + row) * img.width + x) * 4, ((y + row) * img.width + x + ww) * 4), row * ww * 4);
      put(sub, dx + x, dy + y);
    };
    ctx._wrapped = true;
  }
  return ctx;
};
w.document.getElementById('cv').width = 1200; w.document.getElementById('cv').height = 1000;
w.document.getElementById('heroCv').width = 1200; w.document.getElementById('heroCv').height = 1000;
w.scrollTo = () => {};
let now = 0, rafs = [];
w.requestAnimationFrame = (f) => { rafs.push(f); return rafs.length; };
w.cancelAnimationFrame = () => {};
const timers = [];
w.setTimeout = (f, ms) => { timers.push({ f, at: now + (ms || 0) }); return timers.length; };
w.clearTimeout = () => {};
const tick = (n) => { for (let i = 0; i < n; i++) { now += 1000 / 60; const fs2 = rafs; rafs = []; fs2.forEach(f => f(now)); for (let j = timers.length - 1; j >= 0; j--) if (timers[j].at <= now) { const t = timers.splice(j, 1)[0]; t.f(); } } };
w.eval(fs.readFileSync(path.join(root, 'config.js'), 'utf8').replace("'G-B5BGR5PRFN'", "''"));
w.eval(fs.readFileSync(path.join(root, 'artillery.js'), 'utf8'));
w.eval(fs.readFileSync(path.join(root, 'quests.js'), 'utf8'));
w.localStorage.setItem('ss_lang', '"ko"');
w.localStorage.setItem('ss_prog', JSON.stringify({ coins: 140, stars: { 1: [true, true, true], 2: [true, true, false], 3: [true, false, true], 4: [true, false, false], 5: [true, true, true], 6: [true, false, false], 7: [true, true, false], 8: [true, false, false] }, skins: ['basic', 'leaf'], skin: 'leaf', shells: ['bounce', 'mega'], daily: null }));
w.SS_DEBUG = true;
w.eval(fs.readFileSync(path.join(root, 'art-play.js'), 'utf8'));
const frames = [];
function save(name, id, el) {
  const src = el || w.document.getElementById(id || 'cv')._nc;
  const c = createCanvas(380, Math.round(380 * src.height / src.width));
  c.getContext('2d').drawImage(src, 0, 0, c.width, c.height);
  fs.writeFileSync(path.join(out, name), c.toBuffer('image/png'));
  frames.push(c);
}
const $ = (id) => w.document.getElementById(id);
const m = () => w.SS_TEST.match();
save('0-home.png', 'heroCv');
// map portraits: stitch the node canvases of the map into one picture
w.SS_TEST.openMap();
const nodes = [...w.document.querySelectorAll('.node canvas')];
const mp = createCanvas(4 * 170, 3 * 76); const mg = mp.getContext('2d'); mg.fillStyle = '#111'; mg.fillRect(0, 0, mp.width, mp.height);
nodes.forEach((c, i) => mg.drawImage(c._nc, (i % 4) * 170 + 5, Math.floor(i / 4) * 76 + 5, 160, 66));
fs.writeFileSync(path.join(out, '1-map-portraits.png'), mp.toBuffer('image/png'));
w.SS_TEST.openCollect();
const sk = [...w.document.querySelectorAll('.skin canvas')];
const cp = createCanvas(6 * 155, 95); const cg = cp.getContext('2d'); cg.fillStyle = '#111'; cg.fillRect(0, 0, cp.width, cp.height);
sk.forEach((c, i) => cg.drawImage(c._nc, i * 155 + 2, 2, 150, 90));
fs.writeFileSync(path.join(out, '2-looks.png'), cp.toBuffer('image/png'));
function fireAndWatch(weapon, lv, shotName, boomName) {
  let k = 0; while (!(m().phase === 'aim' && m().turn === 0) && m().phase !== 'over' && k++ < 3000) tick(1);
  if (m().phase === 'over') return;
  const q = m().aiPlan(0, lv); m().setAim(q.angle, q.power); m().units[0].weapon = weapon;
  if (shotName) { tick(2); save(shotName); }
  $('fireBtn').click();
  k = 0; while (!m().events.some(e => e.type === 'boom') && m().phase === 'flying' && k++ < 900) tick(1);
  tick(5); if (boomName) save(boomName);
}
// one duel per land
[[1, 'meadow'], [5, 'crystal'], [9, 'marsh']].forEach(([id, b], n) => {
  w.SS_TEST.startStage(id); tick(12);
  save((3 + n * 3) + '-' + b + '-aim.png');
  fireAndWatch(n === 0 ? 'split' : n === 1 ? 'bounce' : 'mega', 5, null, (4 + n * 3) + '-' + b + '-boom.png');
  for (let r = 0; r < 3; r++) fireAndWatch(r === 1 ? 'digger' : 'spore', 6);
  let k = 0; while (m().phase === 'flying' && k++ < 900) tick(1); tick(30);
  save((5 + n * 3) + '-' + b + '-later.png');
});
const sheet = createCanvas(390 * 3 + 10, (frames[1].height + 10) * 3 + 10);
const g = sheet.getContext('2d'); g.fillStyle = '#222'; g.fillRect(0, 0, sheet.width, sheet.height);
frames.slice(1, 10).forEach((f, i) => g.drawImage(f, 10 + (i % 3) * 390, 10 + Math.floor(i / 3) * (f.height + 10)));
fs.writeFileSync(path.join(out, 'sheet.png'), sheet.toBuffer('image/png'));
console.log('saved', frames.length, 'frames at 380 px wide; phase', m().phase, 'hp', m().units.map(u => u.hp).join('/'));

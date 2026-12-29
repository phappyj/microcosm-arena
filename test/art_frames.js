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
let now = 0, rafs = [];
w.requestAnimationFrame = (f) => { rafs.push(f); return rafs.length; };
w.cancelAnimationFrame = () => {};
const timers = [];
w.setTimeout = (f, ms) => { timers.push({ f, at: now + (ms || 0) }); return timers.length; };
w.clearTimeout = () => {};
const tick = (n) => { for (let i = 0; i < n; i++) { now += 1000 / 60; const fs2 = rafs; rafs = []; fs2.forEach(f => f(now)); for (let j = timers.length - 1; j >= 0; j--) if (timers[j].at <= now) { const t = timers.splice(j, 1)[0]; t.f(); } } };
w.eval(fs.readFileSync(path.join(root, 'config.js'), 'utf8').replace("'G-B5BGR5PRFN'", "''"));
w.eval(fs.readFileSync(path.join(root, 'artillery.js'), 'utf8'));
w.eval(fs.readFileSync(path.join(root, 'art-play.js'), 'utf8'));
const frames = [];
function save(name, id) {
  const src = w.document.getElementById(id || 'cv')._nc;
  const c = createCanvas(380, Math.round(380 * src.height / src.width));
  c.getContext('2d').drawImage(src, 0, 0, c.width, c.height);
  fs.writeFileSync(path.join(out, name), c.toBuffer('image/png'));
  frames.push(c);
}
save('0-home.png', 'heroCv');
w.document.getElementById('startBtn').click();
tick(10);
const m = () => w.SS_TEST.match();
m().setAim(52, 74); tick(5); save('1-aim-hint.png');
const p = m().aiPlan(0, 6); m().setAim(p.angle, p.power); m().units[0].weapon = 'split';
w.document.getElementById('fireBtn').click(); tick(40); save('2-split-flying.png');
let k = 0; while (!m().events.length && m().phase === 'flying' && k++ < 600) tick(1);
k = 0; while (m().phase === 'flying' && k++ < 600) tick(1);
tick(4); save('3-explosion.png');
// let the rival play and the player answer a few times
for (let r = 0; r < 4 && m().phase !== 'over'; r++) {
  k = 0; while (!(m().phase === 'aim' && m().turn === 0) && m().phase !== 'over' && k++ < 2000) tick(1);
  if (m().phase === 'over') break;
  const q = m().aiPlan(0, 5); m().setAim(q.angle, q.power); m().units[0].weapon = r === 1 ? 'digger' : 'spore';
  w.document.getElementById('fireBtn').click();
  if (r === 1) { k = 0; while (!m().shots.some(s => s.dig > 0) && m().phase === 'flying' && k++ < 900) tick(1); tick(8); save('4-digger.png'); }
}
k = 0; while (m().phase === 'flying' && k++ < 900) tick(1); tick(3);
save('5-craters.png');
const sheet = createCanvas(390 * 3 + 10, (frames[1].height + 10) * 2 + 10);
const g = sheet.getContext('2d'); g.fillStyle = '#222'; g.fillRect(0, 0, sheet.width, sheet.height);
frames.slice(0, 6).forEach((f, i) => g.drawImage(f, 10 + (i % 3) * 390, 10 + Math.floor(i / 3) * (f.height + 10)));
fs.writeFileSync(path.join(out, 'sheet.png'), sheet.toBuffer('image/png'));
console.log('saved', frames.length, 'frames at 380 px wide; phase', m().phase, 'hp', m().units.map(u => u.hp).join('/'));

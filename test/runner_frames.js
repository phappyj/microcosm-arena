// NODE_PATH=<folder with jsdom and @napi-rs/canvas>/node_modules node test/runner_frames.js <out dir>
// Draws real game frames (same play.js drawing code) at phone width and saves them as PNG.
const fs = require('fs'), path = require('path');
const { JSDOM } = require('jsdom');
const { createCanvas, GlobalFonts } = require('@napi-rs/canvas');
const root = path.join(__dirname, '..'), out = process.argv[2] || '.';
function page(store) {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8').replace(/<script src="[^"]+"><\/script>/g, '');
  const dom = new JSDOM(html, { url: 'https://phappyj.github.io/microcosm-arena/', runScripts: 'outside-only', pretendToBeVisual: true });
  const w = dom.window;
  for (const k in (store || {})) w.localStorage.setItem(k, store[k]);
  Object.defineProperty(w, 'devicePixelRatio', { value: 2 });
  w.HTMLCanvasElement.prototype.getContext = function () {
    if (!this._nc) this._nc = createCanvas(this.width || 300, this.height || 150);
    const ctx = this._nc.getContext('2d');
    if (!ctx._wrapped) {
      const di = ctx.drawImage.bind(ctx);
      ctx.drawImage = (img, ...a) => di(img._nc || img, ...a);
      ctx._wrapped = true;
    }
    return ctx;
  };
  let now = 0; w._raf = [];
  w.requestAnimationFrame = (f) => { w._raf.push(f); return w._raf.length; };
  w.cancelAnimationFrame = () => {};
  // play.js sizes these canvases after it first asks for them; give them their final size up front
  w.document.getElementById('cv').width = 720; w.document.getElementById('cv').height = 1280;
  w.document.getElementById('heroCv').width = 720; w.document.getElementById('heroCv').height = 440;
  w.eval(fs.readFileSync(path.join(root, 'config.js'), 'utf8'));
  w.eval(fs.readFileSync(path.join(root, 'runner.js'), 'utf8'));
  w.eval(fs.readFileSync(path.join(root, 'play.js'), 'utf8'));
  w.tick = (n) => { for (let i = 0; i < n; i++) { const fs2 = w._raf; w._raf = []; fs2.forEach(f => f(now += 1000 / 60)); } };
  return w;
}
function save(w, name, id) {
  const el = w.document.getElementById(id || 'cv');
  const src = el._nc, scale = 380 / (src.width / 2);
  const c = createCanvas(380, Math.round(src.height / 2 * scale));
  c.getContext('2d').drawImage(src, 0, 0, c.width, c.height);
  fs.writeFileSync(path.join(out, name), c.toBuffer('image/png'));
  return c;
}
const frames = [];
let w = page();
w.tick(80); frames.push(save(w, '0-home-demo.png', 'heroCv'));
w.document.getElementById('startBtn').click();
w.tick(60); frames.push(save(w, '1-start.png'));
// drag right a bit like a finger
const play = w.document.getElementById('play');
const ev = (type, x) => { const e = new w.Event(type, { bubbles: true }); e.clientX = x; e.pointerId = 1; play.dispatchEvent(e); };
ev('pointerdown', 100); ev('pointermove', 160); ev('pointerup', 160);
w.tick(130); frames.push(save(w, '2-gate.png'));
w.tick(160); frames.push(save(w, '3-crowd.png'));
// boss stage
w = page({ sr_stars: JSON.stringify({ 1: 3, 2: 3 }) });
w.document.getElementById('startBtn').click();
const R = w.Runner;
function steer(w, n) { // plays like a careful player: better gate, dodge crowds it can dodge
  for (let i = 0; i < n; i++) {
    const g = w.SR_TEST.game(); if (!g) return;
    const ahead = g.stage.items.filter(it => it.z > g.z - 5 && !(it.used || it.done));
    const gate = ahead.find(it => it.k === 'gates'), mob = ahead.find(it => it.k === 'mob' && it.n > 0);
    let tx = g.tx;
    if (gate) { const v = gate.gates.map(q => q.op === 'wpn' ? g.count * 1.35 + 5 : R.applyGate(g.count, q)); tx = v[0] >= v[1] ? -75 : 75; }
    if (mob && (!gate || mob.z < gate.z) && mob.x1 - mob.x0 < 2 * R.LANE) tx = mob.x0 < 0 ? 75 : -75;
    g.setTarget(tx); w.tick(1);
  }
}
steer(w, 60 * 8); frames.push(save(w, '4-run-stage3.png'));
let k = 0; while (w.SR_TEST.game().phase !== 'boss' && k++ < 60 * 30) steer(w, 1);
steer(w, 60 * 3); frames.push(save(w, '5-boss.png'));
// contact sheet
const sheet = createCanvas(380 * 3 + 40, frames[1].height * 2 + 30);
const sc = sheet.getContext('2d'); sc.fillStyle = '#222'; sc.fillRect(0, 0, sheet.width, sheet.height);
frames.slice(1).forEach((f, i) => sc.drawImage(f, 10 + (i % 3) * 390, 10 + Math.floor(i / 3) * (f.height + 10)));
fs.writeFileSync(path.join(out, 'sheet.png'), sheet.toBuffer('image/png'));
console.log('saved', frames.length, 'frames, phone width 380px, height', frames[1].height);

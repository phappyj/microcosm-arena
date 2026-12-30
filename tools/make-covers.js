// NODE_PATH=<folder with jsdom and @napi-rs/canvas>/node_modules node tools/make-covers.js
// Draws store covers with the game's own art: dist/covers/landscape-1920x1080.png, portrait-800x1200.png,
// square-800x800.png (CrazyGames sizes) and itch-630x500.png. Only the title is written on them.
const fs = require('fs'), path = require('path');
const { JSDOM } = require('jsdom');
const { createCanvas, ImageData } = require('@napi-rs/canvas');
const root = path.join(__dirname, '..'), out = path.join(root, 'dist', 'covers');
fs.mkdirSync(out, { recursive: true });
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8').replace(/<script src="[^"]+"><\/script>/g, '');
const w = new JSDOM(html, { url: 'https://example.org/', runScripts: 'outside-only', pretendToBeVisual: true }).window;
w.HTMLCanvasElement.prototype.getContext = function () {
  if (!this._nc) this._nc = createCanvas(this.width || 300, this.height || 150);
  const ctx = this._nc.getContext('2d');
  if (!ctx._wrapped) {
    const di = ctx.drawImage.bind(ctx); ctx.drawImage = (img, ...a) => di(img._nc || img, ...a);
    const put = ctx.putImageData.bind(ctx);
    ctx.putImageData = (img, dx, dy, x, y, ww, hh) => {
      if (ww === undefined) return put(img, dx, dy);
      const sub = new ImageData(ww, hh);
      for (let r = 0; r < hh; r++) sub.data.set(img.data.subarray(((y + r) * img.width + x) * 4, ((y + r) * img.width + x + ww) * 4), r * ww * 4);
      put(sub, dx + x, dy + y);
    };
    ctx._wrapped = true;
  }
  return ctx;
};
w.requestAnimationFrame = () => 0; w.cancelAnimationFrame = () => {}; w.scrollTo = () => {};
w.eval(fs.readFileSync(path.join(root, 'config.js'), 'utf8').replace(/GA4_ID: '[^']*'/, "GA4_ID: ''"));
['artillery.js', 'quests.js', 'art-play.js'].forEach(f => w.eval(fs.readFileSync(path.join(root, f), 'utf8')));
const A = w.Artillery, ART = w.SS_TEST.art;
// drawn as shapes at full size (not the 600x500 game bitmap), so covers stay sharp
function rnd(seed) { let t = seed >>> 0; return () => { t += 0x6D2B79F5; let r = Math.imul(t ^ (t >>> 15), 1 | t); r ^= r + Math.imul(r ^ (r >>> 7), 61 | r); return ((r ^ (r >>> 14)) >>> 0) / 4294967296; }; }
function ground(CW, CH, x) { const u = x / CW; return CH * (0.74 - 0.05 * Math.sin(u * 7.5 + 1) - 0.03 * Math.sin(u * 17 + 2) - 0.22 * Math.exp(-Math.pow((u - 0.5) / 0.12, 2))); }
function cover(name, CW, CH, title) {
  const c = createCanvas(CW, CH), g = c.getContext('2d'), r = rnd(7), U = Math.min(CW, CH) / 500;
  const sky = g.createLinearGradient(0, 0, 0, CH); sky.addColorStop(0, '#07061a'); sky.addColorStop(1, '#1f1c4c');
  g.fillStyle = sky; g.fillRect(0, 0, CW, CH);
  for (let i = 0; i < 160; i++) { g.fillStyle = 'rgba(210,225,255,' + (0.2 + r() * 0.6) + ')'; const sz = (1 + r() * 2) * U; g.fillRect(r() * CW, r() * CH * 0.65, sz, sz); }
  [[0.5, 'rgba(70,70,150,.35)', 0.3], [0.62, 'rgba(50,48,120,.6)', 0.42]].forEach(([b0, col, hh]) => {
    g.fillStyle = col;
    for (let x = -40 * U; x < CW + 40 * U; x += (46 + r() * 50) * U) { const h = CH * (hh * 0.5 + r() * hh * 0.6), b = CH * b0 + 40 * U; g.beginPath(); g.moveTo(x - 20 * U, b); g.lineTo(x - 5 * U, b - h); g.lineTo(x + 3 * U, b - h - 16 * U); g.lineTo(x + 18 * U, b); g.closePath(); g.fill(); }
  });
  g.fillStyle = 'rgba(28,26,66,.9)'; for (let x = 0; x < CW; x += (50 + r() * 40) * U) { g.beginPath(); g.moveTo(x - 24 * U, 0); g.lineTo(x, (40 + r() * 60) * U); g.lineTo(x + 24 * U, 0); g.fill(); }
  // ground with a bright skin on top
  g.beginPath(); g.moveTo(0, CH); for (let x = 0; x <= CW; x += 4) g.lineTo(x, ground(CW, CH, x)); g.lineTo(CW, CH); g.closePath();
  const gg = g.createLinearGradient(0, CH * 0.45, 0, CH); gg.addColorStop(0, '#56509e'); gg.addColorStop(0.3, '#34306c'); gg.addColorStop(1, '#1c1a44'); g.fillStyle = gg; g.fill();
  g.save(); g.clip();
  for (let i = 0; i < 40; i++) { g.fillStyle = 'rgba(150,140,230,' + (0.08 + r() * 0.12) + ')'; g.beginPath(); g.arc(r() * CW, CH * 0.6 + r() * CH * 0.4, (8 + r() * 26) * U, 0, 7); g.fill(); }
  // a hard crystal spire on the ridge and a few buried crystals
  const cx = CW * 0.5, ct = ground(CW, CH, cx);
  const cg = g.createLinearGradient(cx - 30 * U, 0, cx + 30 * U, 0); cg.addColorStop(0, '#5fd8ff'); cg.addColorStop(0.5, '#c9f4ff'); cg.addColorStop(1, '#3aa8e8');
  g.restore();
  g.fillStyle = cg; g.beginPath(); g.moveTo(cx - 20 * U, ct + 40 * U); g.lineTo(cx - 12 * U, ct - 70 * U); g.lineTo(cx, ct - 92 * U); g.lineTo(cx + 12 * U, ct - 70 * U); g.lineTo(cx + 20 * U, ct + 40 * U); g.closePath(); g.fill();
  g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 2 * U; g.beginPath(); g.moveTo(cx, ct - 92 * U); g.lineTo(cx + 2 * U, ct + 30 * U); g.stroke();
  [[0.32, 0.12], [0.7, 0.16]].forEach(([fx, dy]) => { const x = CW * fx, y = ground(CW, CH, x) + CH * dy, z = 16 * U; g.fillStyle = cg; g.beginPath(); g.moveTo(x, y - z); g.lineTo(x + z, y); g.lineTo(x, y + z); g.lineTo(x - z, y); g.closePath(); g.fill(); });
  g.strokeStyle = '#b6b0ff'; g.lineWidth = 5 * U; g.lineJoin = 'round'; g.beginPath(); for (let x = 0; x <= CW; x += 4) { const y = ground(CW, CH, x) + 2 * U; if (x) g.lineTo(x, y); else g.moveTo(x, y); } g.stroke();
  const s = Math.min(CW, CH) / 500;                       // creature size follows the short side
  const me = { x: CW * 0.22, y: ground(CW, CH, CW * 0.22) }, foe = { x: CW * 0.78, y: ground(CW, CH, CW * 0.78) };
  g.fillStyle = 'rgba(0,0,0,0)';
  // a shell flying from one cannon toward the other, with its trail
  const p0 = { x: me.x + 40 * s, y: me.y - 60 * s }, p2 = { x: foe.x - 30 * s, y: foe.y - 50 * s }, p1 = { x: (p0.x + p2.x) / 2, y: Math.min(p0.y, p2.y) - CH * 0.62 };
  for (let i = 0; i <= 40; i++) {
    const t = i / 40 * 0.72, x = (1 - t) * (1 - t) * p0.x + 2 * (1 - t) * t * p1.x + t * t * p2.x, y = (1 - t) * (1 - t) * p0.y + 2 * (1 - t) * t * p1.y + t * t * p2.y;
    g.globalAlpha = i / 40 * 0.8; g.fillStyle = '#e9fffa'; g.beginPath(); g.arc(x, y, (2 + i / 40 * 3) * s, 0, 7); g.fill();
    if (i === 40) { g.globalAlpha = 1; const gl = g.createRadialGradient(x, y, 0, x, y, 22 * s); gl.addColorStop(0, '#fff'); gl.addColorStop(0.35, '#bffff0'); gl.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gl; g.beginPath(); g.arc(x, y, 22 * s, 0, 7); g.fill(); }
  }
  g.globalAlpha = 1;
  // a blast beside the rival
  const bx = foe.x + 34 * s, by = foe.y - 6 * s, gr = g.createRadialGradient(bx, by, 0, bx, by, 70 * s);
  gr.addColorStop(0, 'rgba(255,255,255,.95)'); gr.addColorStop(0.4, 'rgba(255,220,140,.7)'); gr.addColorStop(1, 'rgba(255,140,80,0)');
  g.fillStyle = gr; g.beginPath(); g.arc(bx, by, 70 * s, 0, 7); g.fill();
  g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 4 * s; g.beginPath(); g.arc(bx, by, 52 * s, 0, 7); g.stroke();
  for (let i = 0; i < 24; i++) { const a = -Math.PI * (i / 24), r = (50 + (i * 37) % 40) * s; g.fillStyle = i % 3 ? '#b6b0ff' : '#e0f6ff'; g.fillRect(bx + Math.cos(a) * r, by + Math.sin(a) * r * 0.8, 6 * s, 5 * s); }
  const look = ART.skinById('leaf'), fl = ART.FOE_LOOK.gem;
  ART.drawCreature(g, { x: me.x, y: me.y, body: look.body, dark: look.dark, acc: look.acc, face: 'aim', look: { x: 0.7, y: -0.4 }, t: 0.3, angle: 52, scale: 4.2 * s, side: 0 });
  ART.drawCreature(g, { x: foe.x, y: foe.y, body: fl.body, dark: fl.dark, acc: fl.acc, face: 'hit', hitAge: 0.2, look: { x: -0.6, y: 0 }, t: 1.1, angle: 132, scale: 4.2 * s, side: 1 });
  // title
  const size = Math.round(Math.min(CW * 0.12, CH * 0.13));
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  g.font = '900 ' + size + 'px sans-serif';
  const ty = CH > CW ? CH * 0.17 : CH * 0.16;
  g.lineWidth = size * 0.16; g.strokeStyle = '#140c2e'; g.strokeText(title, CW / 2, ty);
  const tg = g.createLinearGradient(0, ty - size / 2, 0, ty + size / 2); tg.addColorStop(0, '#fff6c0'); tg.addColorStop(1, '#ffc44a');
  g.fillStyle = tg; g.fillText(title, CW / 2, ty);
  fs.writeFileSync(path.join(out, name), c.toBuffer('image/png'));
  console.log('wrote dist/covers/' + name);
}
cover('landscape-1920x1080.png', 1920, 1080, 'SPORE SIEGE');
cover('portrait-800x1200.png', 800, 1200, 'SPORE SIEGE');
cover('square-800x800.png', 800, 800, 'SPORE SIEGE');
cover('itch-630x500.png', 630, 500, 'SPORE SIEGE');

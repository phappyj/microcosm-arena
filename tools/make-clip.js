// NODE_PATH=<folder with jsdom and @napi-rs/canvas>/node_modules node tools/make-clip.js <stage> <ko|en> <out.mp4> [seconds] [layout]
// Records a real duel with the game's own code and drawing.
// layout short (default): vertical 1080x1920 for shorts, with title, HP bars and the address.
// layout cg-landscape (1920x1080) or cg-portrait (1080x1620, 2:3): CrazyGames preview videos. Their rules: 15 to 20 s,
// no sound, the static cover as the first frame, no promotional text, no black bars. So these show only the game
// and the HP bars, start on the matching cover from dist/covers, have no sky blimp and last at least 15 s.
// A computer stand-in plays the player side (it aims with the game's own aim search). Needs ffmpeg.
const fs = require('fs'), path = require('path'), os = require('os'), { spawnSync } = require('child_process');
const { JSDOM } = require('jsdom');
const { createCanvas, ImageData, GlobalFonts, loadImage } = require('@napi-rs/canvas');
const root = path.join(__dirname, '..');
const stage = +(process.argv[2] || 5), lang = process.argv[3] || 'en', out = process.argv[4] || 'clip.mp4', SECS = +(process.argv[5] || 20), FPS = 30;
const LAYOUT = process.argv[6] || 'short', CG = LAYOUT !== 'short';
if (['short', 'cg-landscape', 'cg-portrait'].indexOf(LAYOUT) < 0) throw new Error('layout must be short, cg-landscape or cg-portrait');
const MIN_SECS = CG ? 16 : 0, COVER_SECS = CG ? 0.5 : 0;
// Latin and symbols from DejaVu, Korean from WenQuanYi (both free fonts on Linux); phones use their own fonts.
[['/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 'system-ui'], ['/usr/share/fonts/truetype/wqy/wqy-zenhei.ttc', 'sans-serif']].forEach(([f, n]) => { if (fs.existsSync(f)) GlobalFonts.registerFromPath(f, n); });
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8').replace(/<script src="[^"]+"><\/script>/g, '');
const w = new JSDOM(html, { url: 'https://example.org/', runScripts: 'outside-only', pretendToBeVisual: true }).window;
Object.defineProperty(w, 'devicePixelRatio', { value: 2 });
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
w.document.getElementById('cv').width = 1200; w.document.getElementById('cv').height = 1000;
w.scrollTo = () => {}; w.navigator.vibrate = () => true;
let now = 0, rafs = [];
w.requestAnimationFrame = (f) => { rafs.push(f); return rafs.length; };
w.cancelAnimationFrame = () => {};
const timers = [];
w.setTimeout = (f, ms) => { timers.push({ f, at: now + (ms || 0) }); return timers.length; };
w.clearTimeout = () => {};
w.localStorage.setItem('ss_lang', JSON.stringify(lang));
w.localStorage.setItem('ss_prog', JSON.stringify({ coins: 0, stars: {}, skins: ['basic', 'leaf'], skin: 'leaf', shells: ['bounce', 'mega'], daily: null }));
let cfg = fs.readFileSync(path.join(root, 'config.js'), 'utf8').replace(/GA4_ID: '[^']*'/, "GA4_ID: ''").replace(/COUNTER: \{[^}]*\}/, "COUNTER: { URL: '', KEY: '' }");
if (CG) cfg = cfg.replace(/HOUSE_ADS: \[[\s\S]*?\n  \]/, 'HOUSE_ADS: []');
w.eval(cfg);
['artillery.js', 'quests.js', 'art-play.js'].forEach(f => w.eval(fs.readFileSync(path.join(root, f), 'utf8')));
const m = () => w.SS_TEST.match();
w.SS_TEST.startStage(stage);
const tick = () => { now += 1000 / FPS; const fs2 = rafs; rafs = []; fs2.forEach(f => f(now)); for (let j = timers.length - 1; j >= 0; j--) if (timers[j].at <= now) { const t = timers.splice(j, 1)[0]; t.f(); } };
// the stand-in player: waits a moment, swings the barrel to its aim, then fires
const plan = ['split', 'spore', 'mega', 'spore', 'bounce', 'spore'];
let shot = 0, wait = 0, swing = null;
function player() {
  const g = m();
  if (g.phase !== 'aim' || g.turn !== 0) { wait = 0; swing = null; return; }
  if (++wait < FPS * 0.6) return;
  if (!swing) {
    const p = g.aiPlan(0, 9), u = g.units[0];
    let wpn = plan[Math.min(shot, plan.length - 1)];
    if (!(u.ammo[wpn] > 0)) wpn = 'spore';
    u.weapon = wpn;
    swing = { a0: u.angle, p0: u.power, a1: p.angle, p1: p.power, k: 0 };
  }
  swing.k += 1 / (FPS * 0.6);
  const e = Math.min(1, swing.k), s = e * e * (3 - 2 * e);
  g.setAim(swing.a0 + (swing.a1 - swing.a0) * s, swing.p0 + (swing.p1 - swing.p0) * s);
  if (swing.k >= 1.15) { w.document.getElementById('fireBtn').click(); shot++; swing = null; wait = 0; }
}
// one frame. short: title, the game picture, HP bars, the address. cg-*: the game picture and HP bars only.
const VW = LAYOUT === 'cg-landscape' ? 1920 : 1080, VH = LAYOUT === 'cg-landscape' ? 1080 : LAYOUT === 'cg-portrait' ? 1620 : 1920;
const frame = createCanvas(VW, VH), g = frame.getContext('2d');
const T = lang === 'ko' ? { title: '포자 포격전', sub: '바람을 읽고 쏘는 차례 포격 대결', me: '나', cta: '브라우저에서 바로 무료로', url: 'phappyj.github.io/microcosm-arena' }
  : { title: 'SPORE SIEGE', sub: 'Read the wind. Dig the craters.', me: 'You', cta: 'Play free in your browser', url: 'phappyj.github.io/microcosm-arena' };
function hpBars(x0, x1, by, bw, size) {
  const u0 = m().units[0], u1 = m().units[1];
  [[u0, x0, '#62f0d0', T.me], [u1, x1, '#ff8a6b', w.document.getElementById('foeLabel').textContent.replace(/\s\d+$/, '')]].forEach(([u, x, col, name]) => {
    g.fillStyle = '#081a1d'; g.fillRect(x, by, bw, Math.round(size * 0.65)); g.fillStyle = col; g.fillRect(x, by, bw * u.hp / u.maxHp, Math.round(size * 0.65));
    g.strokeStyle = '#1d3a42'; g.lineWidth = 3; g.strokeRect(x, by, bw, Math.round(size * 0.65));
    g.font = '800 ' + size + 'px system-ui,sans-serif'; g.fillStyle = '#eaf6f4'; g.textBaseline = 'middle';
    const left = x === x0; g.textAlign = left ? 'left' : 'right';
    g.fillText(name + '  ' + u.hp, left ? x : x + bw, by - size * 0.8);
  });
}
const px = createCanvas(1, 1), pg = px.getContext('2d');
function avgRow(src, y) {
  // shrink a 3-pixel strip of the game picture in halving steps, then read the one pixel left
  let c = createCanvas(src.width, 3); c.getContext('2d').drawImage(src, 0, y, src.width, 3, 0, 0, src.width, 3);
  while (c.width > 1) { const n = createCanvas(Math.max(1, c.width >> 1), 1); n.getContext('2d').drawImage(c, 0, 0, c.width, c.height, 0, 0, n.width, 1); c = n; }
  pg.clearRect(0, 0, 1, 1); pg.drawImage(c, 0, 0); const d = pg.getImageData(0, 0, 1, 1).data;
  return 'rgb(' + d[0] + ',' + d[1] + ',' + d[2] + ')';
}
function composeCG() {
  const src = w.document.getElementById('cv')._nc;
  const bg = g.createLinearGradient(0, 0, 0, VH); bg.addColorStop(0, '#07131a'); bg.addColorStop(1, '#0d2a30');
  g.fillStyle = bg; g.fillRect(0, 0, VW, VH);
  if (LAYOUT === 'cg-landscape') {
    // the game fills the height; the strips at the sides carry the HP bars
    const gw = Math.round(VH * src.width / src.height), gx = Math.round((VW - gw) / 2);
    // stretch the game's own edge columns out to the sides, so there are no bars
    g.drawImage(src, 0, 0, 2, src.height, 0, 0, gx + 1, VH);
    g.drawImage(src, src.width - 2, 0, 2, src.height, gx + gw - 1, 0, VW - gx - gw + 1, VH);
    g.drawImage(src, gx, 0, gw, VH);
    hpBars(gx + 30, gx + gw - 30 - 380, 70, 380, 34);
  } else {
    // 1080x1620: HP bars on top, the game under them, filling the width
    const gh = Math.round(VW * src.height / src.width), gy = Math.round((VH - gh) / 2) + 60;
    // fill above and below with the game's own sky and ground colours (the average of its top and bottom rows),
    // so there are no bars
    g.fillStyle = avgRow(src, 0); g.fillRect(0, 0, VW, gy + 1);
    g.fillStyle = avgRow(src, src.height - 3); g.fillRect(0, gy + gh - 1, VW, VH - gy - gh + 1);
    g.drawImage(src, 0, gy, VW, gh);
    hpBars(60, VW - 60 - 440, gy - 70, 440, 40);
  }
}
function compose() {
  if (CG) return composeCG();
  const bg = g.createLinearGradient(0, 0, 0, VH); bg.addColorStop(0, '#07131a'); bg.addColorStop(1, '#0d2a30');
  g.fillStyle = bg; g.fillRect(0, 0, VW, VH);
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  g.font = '900 118px system-ui,sans-serif'; g.lineWidth = 18; g.strokeStyle = '#140c2e'; g.strokeText(T.title, VW / 2, 230);
  const tg = g.createLinearGradient(0, 170, 0, 290); tg.addColorStop(0, '#fff6c0'); tg.addColorStop(1, '#ffc44a'); g.fillStyle = tg; g.fillText(T.title, VW / 2, 230);
  g.font = '700 46px system-ui,sans-serif'; g.fillStyle = '#bfe9df'; g.fillText(T.sub, VW / 2, 330);
  // HP bars
  const u0 = m().units[0], u1 = m().units[1], bw = 440, by = 430;
  [[u0, 60, '#62f0d0', T.me], [u1, VW - 60 - bw, '#ff8a6b', w.document.getElementById('foeLabel').textContent.replace(/\s\d+$/, '')]].forEach(([u, x, col, name]) => {
    g.fillStyle = '#081a1d'; g.fillRect(x, by, bw, 26); g.fillStyle = col; g.fillRect(x, by, bw * u.hp / u.maxHp, 26);
    g.strokeStyle = '#1d3a42'; g.lineWidth = 3; g.strokeRect(x, by, bw, 26);
    g.font = '800 40px system-ui,sans-serif'; g.fillStyle = '#eaf6f4'; g.textAlign = x < VW / 2 ? 'left' : 'right';
    g.fillText(name + '  ' + u.hp, x < VW / 2 ? x : x + bw, by - 32);
  });
  g.textAlign = 'center';
  const src = w.document.getElementById('cv')._nc, gh = Math.round(VW * src.height / src.width), gy = 500;
  g.drawImage(src, 0, gy, VW, gh);
  g.font = '800 54px system-ui,sans-serif'; g.fillStyle = '#ffffff'; g.fillText(T.cta, VW / 2, gy + gh + 150);
  g.font = '700 44px system-ui,sans-serif'; g.fillStyle = '#ffd25e'; g.fillText(T.url, VW / 2, gy + gh + 230);
}
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'clip-'));
let n = 0, overAt = -1;
(async function () {
// cg-*: the first half second is the static cover, as CrazyGames asks
if (CG) {
  const cover = await loadImage(path.join(root, 'dist', 'covers', LAYOUT === 'cg-landscape' ? 'landscape-1920x1080.png' : 'portrait-800x1200.png'));
  g.drawImage(cover, 0, 0, VW, VH);
  const still = frame.toBuffer('image/png');
  for (; n < Math.round(FPS * COVER_SECS); n++) fs.writeFileSync(path.join(dir, String(n).padStart(5, '0') + '.png'), still);
}
for (let i = 0; i < FPS * (SECS + 30) && n < FPS * SECS; i++) {
  player(); tick();
  if (m().phase === 'over' && overAt < 0) overAt = n;
  if (overAt >= 0 && n - overAt > FPS * 2.2 && n >= FPS * MIN_SECS) break;      // keep two seconds of the knockout (and reach the minimum length), then stop
  compose();
  fs.writeFileSync(path.join(dir, String(n).padStart(5, '0') + '.png'), frame.toBuffer('image/png')); n++;
}
const r = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', path.join(dir, '%05d.png'), '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '20', '-movflags', '+faststart', out], { stdio: 'inherit' });
fs.copyFileSync(path.join(dir, String(Math.max(0, n - 20)).padStart(5, '0') + '.png'), out.replace(/\.mp4$/, '-last.png'));
fs.copyFileSync(path.join(dir, String(Math.min(n - 1, FPS * 3)).padStart(5, '0') + '.png'), out.replace(/\.mp4$/, '-3s.png'));
console.log(JSON.stringify({ stage, lang, frames: n, seconds: (n / FPS).toFixed(1), over: m().phase === 'over', winner: m().winner, hp: m().units.map(u => u.hp), shots: m().units.map(u => u.shots), ffmpeg: r.status }));
})().catch(e => { console.error(e); process.exit(1); });

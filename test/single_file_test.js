// NODE_PATH=<folder with jsdom>/node_modules node test/single_file_test.js
// Loads dist/crazygames/index.html (scripts inlined) headless with a stand-in CrazyGames SDK.
const fs = require('fs'), path = require('path');
const { JSDOM } = require('jsdom');
const file = path.join(__dirname, '..', 'dist', 'crazygames', 'index.html');
const html = fs.readFileSync(file, 'utf8');
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) process.exitCode = 1; };
ok(!/<script src="(config|artillery|quests|art-play)\.js"/.test(html), 'no local script files left');
ok(html.includes('sdk.crazygames.com/crazygames-sdk-v3.js'), 'CrazyGames SDK link kept');
ok(/GA4_ID: ''/.test(html), 'GA4 off (empty id)');
const scripts = [...html.matchAll(/<script>\n([\s\S]*?)\n<\/script>/g)].map(m => m[1]);
ok(scripts.length >= 4, 'four inlined scripts (' + scripts.length + ')');
const dom = new JSDOM(html.replace(/<script[\s\S]*?<\/script>/g, ''), { url: 'https://example.org/', runScripts: 'outside-only', pretendToBeVisual: true });
const w = dom.window, calls = [];
w.HTMLCanvasElement.prototype.getContext = function () {
  return new Proxy({}, { get: (t, p) => p in t ? t[p] : p === 'createImageData' ? (W, H) => ({ data: new Uint8ClampedArray(W * H * 4) }) : p.startsWith('create') ? () => ({ addColorStop() {} }) : p === 'measureText' ? () => ({ width: 40 }) : () => {}, set: (t, p, v) => (t[p] = v, true) });
};
// the game now starts its first duel at load, so its frame loop runs: stop it once the checks are done
let closed = false;
w.requestAnimationFrame = (f) => closed ? 0 : setTimeout(() => { if (!closed) f(Date.now()); }, 16);
w.CrazyGames = { SDK: { environment: 'crazygames', init: () => { calls.push('init'); return Promise.resolve(); },
  user: { systemInfo: { locale: 'ko-KR', countryCode: 'KR', device: { type: 'mobile' } } },
  game: { gameplayStart: () => calls.push('start'), gameplayStop: () => calls.push('stop'), loadingStart: () => calls.push('loadingStart'), loadingStop: () => calls.push('loadingStop') },
  ad: { requestAd: (t, cb) => { calls.push('ad:' + t); cb && cb.adFinished && cb.adFinished(); } } } };
scripts.forEach(s => w.eval(s));
setTimeout(() => {
  ok(w.MC_CONFIG && w.MC_CONFIG.PLATFORM === 'crazygames', 'platform is crazygames');
  ok(!w.document.querySelector('script[src*=googletagmanager]'), 'GA4 not loaded');
  ok(!(w.MC_CONFIG.HOUSE_ADS || []).length, 'no house ads');
  ok(!!w.SS_TEST, 'game loaded');
  ok(calls.includes('init'), 'SDK init called');
  ok(!w.document.getElementById('play').classList.contains('hide') && w.document.getElementById('home').classList.contains('hide'), 'a new player lands straight in the first duel');
  ok(w.SS_TEST.mode().type === 'stage' && w.SS_TEST.mode().id === 1, 'that duel is stage 1');
  ok(calls.includes('start'), 'gameplay start sent');
  ok(w.document.documentElement.lang === 'ko', 'language follows the SDK locale (ko-KR)');
  closed = true; w.close();
}, 300);

// node tools/build-stores.js
// Writes upload-ready zips for game sites into dist/:
//   dist/spore-siege-itch.zip        itch.io HTML5 upload (index.html at the top of the zip)
//   dist/spore-siege-crazygames.zip  CrazyGames upload: CrazyGames SDK v3 added, our GA4 and our sky blimp ads off
//   dist/crazygames/index.html       the same CrazyGames build as one file (scripts inlined), for portals that take files, not zips
// The source files stay as they are; only the copies in the zips change.
const fs = require('fs'), path = require('path'), os = require('os'), { execFileSync } = require('child_process');
const root = path.join(__dirname, '..'), dist = path.join(root, 'dist');
const FILES = ['index.html', 'config.js', 'artillery.js', 'quests.js', 'art-play.js'];
fs.mkdirSync(dist, { recursive: true });
function build(name, edit) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ss-' + name + '-'));
  FILES.forEach(f => fs.writeFileSync(path.join(dir, f), edit(f, fs.readFileSync(path.join(root, f), 'utf8'))));
  const zip = path.join(dist, 'spore-siege-' + name + '.zip');
  if (fs.existsSync(zip)) fs.unlinkSync(zip);
  execFileSync('zip', ['-q', '-X', '-r', zip].concat(FILES), { cwd: dir });
  console.log('wrote', path.relative(root, zip), fs.statSync(zip).size, 'bytes');
}
function setConfig(src, platform, ga4, keepAds) {
  let out = src.replace(/PLATFORM: '[a-z]+'/, "PLATFORM: '" + platform + "'");
  if (!ga4) out = out.replace(/GA4_ID: '[^']*'/, "GA4_ID: ''");
  if (!keepAds) out = out.replace(/HOUSE_ADS: \[[\s\S]*?\n  \]/, 'HOUSE_ADS: []');
  if (!ga4) out = out.replace(/COUNTER: \{[^}]*\}/, "COUNTER: { URL: '', KEY: '' }");
  if (out === src && platform !== 'web') throw new Error('config.js did not change');
  return out;
}
build('itch', (f, s) => f === 'config.js' ? setConfig(s, 'itch', true, true) : s);
const cgEdit = (f, s) => {
  if (f === 'config.js') return setConfig(s, 'crazygames', false, false);
  if (f === 'index.html') return s.replace('<script src="config.js"></script>', '<script src="https://sdk.crazygames.com/crazygames-sdk-v3.js"></script>\n<script src="config.js"></script>');
  return s;
};
build('crazygames', cgEdit);
// one-file CrazyGames build: the four scripts go inside index.html, the CrazyGames SDK stays a link
(function () {
  let html = cgEdit('index.html', fs.readFileSync(path.join(root, 'index.html'), 'utf8'));
  ['config.js', 'artillery.js', 'quests.js', 'art-play.js'].forEach(f => {
    const code = cgEdit(f, fs.readFileSync(path.join(root, f), 'utf8')).replace(/<\/script/gi, '<\\/script');
    const tag = '<script src="' + f + '"></script>';
    if (html.indexOf(tag) < 0) throw new Error('missing ' + tag);
    html = html.replace(tag, () => '<script>\n' + code + '\n</script>');
  });
  fs.mkdirSync(path.join(dist, 'crazygames'), { recursive: true });
  fs.writeFileSync(path.join(dist, 'crazygames', 'index.html'), html);
  console.log('wrote dist/crazygames/index.html', Buffer.byteLength(html), 'bytes');
})();

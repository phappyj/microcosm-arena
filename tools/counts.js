// node tools/counts.js  — prints today's (Korea time) and total counts from our own counter.
// Reads the Supabase URL and anon key from config.js (or COUNTER_URL / COUNTER_KEY env).
const fs = require('fs'), path = require('path');
const cfg = fs.readFileSync(path.join(__dirname, '..', 'config.js'), 'utf8');
const pick = (k) => ((cfg.match(new RegExp(k + ": '([^']*)'")) || [])[1] || '');
const URL_ = process.env.COUNTER_URL || pick('URL'), KEY = process.env.COUNTER_KEY || pick('KEY');
function summarize(rows, today) {
  const out = [];
  const sum = (f) => rows.filter(f).reduce((a, r) => a + Number(r.n), 0);
  const events = ['play_start', 'stage_clear', 'sky_ad_view', 'sky_ad_click'];
  const sources = ['youtube', 'itch.io', 'direct', 'other'];
  for (const [label, f] of [['Today ' + today, r => r.day === today], ['Total', () => true]]) {
    out.push('## ' + label);
    out.push('| event | all | ' + sources.join(' | ') + ' |');
    out.push('|---|---|' + sources.map(() => '---').join('|') + '|');
    for (const e of events) out.push('| ' + e + ' | ' + sum(r => f(r) && r.event === e) + ' | ' + sources.map(s => sum(r => f(r) && r.event === e && r.source === s)).join(' | ') + ' |');
    const ads = [...new Set(rows.filter(r => r.ad).map(r => r.ad))];
    for (const a of ads) out.push('- ' + a + ': view ' + sum(r => f(r) && r.ad === a && r.event === 'sky_ad_view') + ', click ' + sum(r => f(r) && r.ad === a && r.event === 'sky_ad_click'));
    const st = [...new Set(rows.filter(r => r.event === 'stage_clear' && r.stage).map(r => r.stage))].sort((a, b) => a - b);
    if (st.length) out.push('- stage clears: ' + st.map(s => s + ':' + sum(r => f(r) && r.event === 'stage_clear' && r.stage === s)).join(', '));
    out.push('');
  }
  return out.join('\n');
}
async function main() {
  if (!URL_ || !KEY) { console.log('Counter is off: COUNTER URL/KEY are empty in config.js.'); return; }
  const res = await fetch(URL_.replace(/\/$/, '') + '/rest/v1/rpc/spore_counts', { method: 'POST', headers: { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json' }, body: '{}' });
  if (!res.ok) { console.error('Counter read failed: HTTP ' + res.status + ' ' + (await res.text()).slice(0, 200)); process.exitCode = 1; return; }
  const rows = await res.json();
  const today = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);
  const text = summarize(rows, today);
  console.log(text);
  if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, text + '\n');
}
module.exports = { summarize };
if (require.main === module) main();

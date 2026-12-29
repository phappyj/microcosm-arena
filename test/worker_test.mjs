// node test/worker_test.mjs — runs the Worker with fake Gumroad and Supabase answers.
import w from '../worker/worker.js';
const env = { GUMROAD_PRODUCT_ID: 'PID', ALLOWED_ORIGIN: 'https://phappyj.github.io', SUPABASE_URL: 'https://x.supabase.co', SUPABASE_SERVICE_KEY: 'svc' };
const calls = [];
globalThis.fetch = async (url, opt = {}) => {
  calls.push({ url: String(url), opt });
  if (String(url).includes('gumroad')) {
    const key = new URLSearchParams(opt.body).get('license_key');
    if (key === 'GOOD-KEY-1234') return new Response(JSON.stringify({ success: true, purchase: { refunded: false } }), { status: 200 });
    if (key === 'REFUND-KEY-12') return new Response(JSON.stringify({ success: true, purchase: { refunded: true } }), { status: 200 });
    return new Response(JSON.stringify({ success: false }), { status: 404 });
  }
  if (opt.method === 'GET') return new Response(JSON.stringify([{ colony_name: 'A', species: 'lumi', color: '#7fe3c4', size: 5, body: 5, aggr: 5, wins: 2 }]), { status: 200 });
  return new Response(null, { status: 201 });
};
const req = (path, body, origin = 'https://phappyj.github.io') => new Request('https://w.dev' + path, {
  method: body ? 'POST' : 'GET', headers: { Origin: origin, 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
const check = async (name, r, want) => { const j = await r.json(); console.log((r.status === want ? 'PASS ' : 'FAIL ') + name, r.status, JSON.stringify(j)); };
await check('good key unlocks', await w.fetch(req('/unlock', { license_key: 'GOOD-KEY-1234' }), env), 200);
await check('bad key refused', await w.fetch(req('/unlock', { license_key: 'NOPE-NOPE-1234' }), env), 403);
await check('refunded key refused', await w.fetch(req('/unlock', { license_key: 'REFUND-KEY-12' }), env), 403);
await check('other site refused', await w.fetch(req('/unlock', { license_key: 'GOOD-KEY-1234' }, 'https://evil.example'), env), 403);
const entry = { license_key: 'GOOD-KEY-1234', name: '불개미단', color: '#8fb8ff', species: 'zip', size: 5, body: 5, aggr: 5, wins: 3 };
await check('enter league', await w.fetch(req('/enter', entry), env), 200);
await check('over budget refused', await w.fetch(req('/enter', { ...entry, size: 10, body: 10 }), env), 400);
await check('league list', await w.fetch(req('/league'), env), 200);
const sb = calls.find(c => c.url.includes('on_conflict'));
const stored = JSON.parse(sb.opt.body);
console.log(stored.license_hash.length === 64 && !JSON.stringify(stored).includes('GOOD-KEY') ? 'PASS key not stored, only hash' : 'FAIL key stored');
const g = calls.filter(c => c.url.includes('gumroad')).map(c => new URLSearchParams(c.opt.body).get('increment_uses_count'));
console.log('gumroad increment flags (unlock true, enter false):', g.join(','));

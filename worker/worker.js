/**
 * MICROCOSM 군단 대결 — Cloudflare Worker (free plan)
 *
 * Routes
 *   POST /unlock  { license_key }                         -> { ok }
 *   POST /enter   { license_key, name, color, species, size, body, aggr, wins } -> { ok, week }
 *   GET  /league                                          -> { ok, week, count, entries[] }
 *
 * Settings (Cloudflare dashboard > Worker > Settings > Variables and Secrets)
 *   GUMROAD_PRODUCT_ID    plain text  (Gumroad product edit page > Content > License key block)
 *   ALLOWED_ORIGIN        plain text  (e.g. https://phappyj.github.io ; several allowed, comma separated)
 *   SUPABASE_URL          plain text  (e.g. https://xxxx.supabase.co)
 *   SUPABASE_SERVICE_KEY  SECRET      (Supabase > Project Settings > API > service_role key)
 *
 * Gumroad license check: POST https://api.gumroad.com/v2/licenses/verify
 *   with product_id, license_key, increment_uses_count (Gumroad help article "License keys").
 * The license key itself is never stored. Only a SHA-256 hash is kept, so one pass = one colony per week.
 */

const SPECIES = ['lumi', 'bark', 'zip', 'moss'];
const BUDGET = 15;

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin') || '';
    const allowed = (env.ALLOWED_ORIGIN || '').split(',').map((s) => s.trim()).filter(Boolean);
    const okOrigin = allowed.includes(origin);
    const cors = {
      'Access-Control-Allow-Origin': okOrigin ? origin : (allowed[0] || 'null'),
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Access-Control-Max-Age': '86400',
      Vary: 'Origin',
    };
    const json = (obj, status = 200, extra = {}) =>
      new Response(JSON.stringify(obj), { status, headers: { 'Content-Type': 'application/json', ...cors, ...extra } });

    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });

    const url = new URL(request.url);
    try {
      if (url.pathname === '/league' && request.method === 'GET') return json(await league(env), 200, { 'Cache-Control': 'public, max-age=60' });
      if (request.method !== 'POST') return json({ ok: false, error: 'not_found' }, 404);
      if (!okOrigin) return json({ ok: false, error: 'origin' }, 403);

      const body = await readJson(request);
      if (url.pathname === '/unlock') {
        const lic = await verifyLicense(env, body.license_key, true);
        return json({ ok: lic.ok }, lic.ok ? 200 : 403);
      }
      if (url.pathname === '/enter') {
        const lic = await verifyLicense(env, body.license_key, false);
        if (!lic.ok) return json({ ok: false, error: 'license' }, 403);
        const entry = cleanEntry(body);
        if (!entry) return json({ ok: false, error: 'bad_entry' }, 400);
        const week = isoWeekKST();
        await supabase(env, 'POST', 'microcosm_league?on_conflict=week,license_hash', {
          week, license_hash: await sha256(body.license_key.trim()), ...entry, updated_at: new Date().toISOString(),
        }, { Prefer: 'resolution=merge-duplicates,return=minimal' });
        return json({ ok: true, week });
      }
      return json({ ok: false, error: 'not_found' }, 404);
    } catch (e) {
      return json({ ok: false, error: 'server' }, 500);
    }
  },
};

async function readJson(request) {
  const text = await request.text();
  if (text.length > 2000) throw new Error('too big');
  try { return JSON.parse(text) || {}; } catch { return {}; }
}

async function verifyLicense(env, key, countUse) {
  if (typeof key !== 'string') return { ok: false };
  key = key.trim();
  if (!/^[A-Za-z0-9-]{8,64}$/.test(key)) return { ok: false };
  const form = new URLSearchParams({
    product_id: env.GUMROAD_PRODUCT_ID,
    license_key: key,
    increment_uses_count: countUse ? 'true' : 'false',
  });
  const r = await fetch('https://api.gumroad.com/v2/licenses/verify', { method: 'POST', body: form });
  if (!r.ok) return { ok: false };
  const j = await r.json();
  const p = j.purchase || {};
  const blocked = p.refunded || p.chargebacked || (p.disputed && !p.dispute_won);
  return { ok: j.success === true && !blocked };
}

function cleanEntry(b) {
  const name = String(b.name || '').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, 16);
  const color = String(b.color || '');
  const n = (v) => Math.round(Number(v));
  const size = n(b.size), body = n(b.body), aggr = n(b.aggr);
  const wins = Math.max(0, Math.min(99999, n(b.wins) || 0));
  const inRange = (v) => Number.isInteger(v) && v >= 1 && v <= 10;
  if (!name || !/^#[0-9a-fA-F]{6}$/.test(color) || !SPECIES.includes(b.species)) return null;
  if (!inRange(size) || !inRange(body) || !inRange(aggr) || size + body + aggr > BUDGET) return null;
  return { colony_name: name, color, species: b.species, size, body, aggr, wins };
}

async function league(env) {
  const week = isoWeekKST();
  const rows = await supabase(env, 'GET',
    `microcosm_league?select=colony_name,species,color,size,body,aggr,wins&week=eq.${encodeURIComponent(week)}&hidden=eq.false&order=created_at.asc&limit=200`);
  return { ok: true, week, count: rows.length, entries: rows };
}

async function supabase(env, method, path, body, extraHeaders = {}) {
  const r = await fetch(`${env.SUPABASE_URL.replace(/\/$/, '')}/rest/v1/${path}`, {
    method,
    headers: {
      apikey: env.SUPABASE_SERVICE_KEY,
      Authorization: `Bearer ${env.SUPABASE_SERVICE_KEY}`,
      'Content-Type': 'application/json',
      ...extraHeaders,
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!r.ok) throw new Error('supabase ' + r.status);
  return r.status === 204 || r.status === 201 ? null : r.json();
}

async function sha256(text) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((x) => x.toString(16).padStart(2, '0')).join('');
}

function isoWeekKST() {
  const d = new Date(Date.now() + 9 * 3600e3);
  const day = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - day);
  const y = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const w = Math.ceil(((d - y) / 864e5 + 1) / 7);
  return `${d.getUTCFullYear()}-W${String(w).padStart(2, '0')}`;
}

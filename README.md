# MICROCOSM 군단 대결 (Colony Battle)

A mobile-first browser game for the MICROCOSM channel. Pick a species, set 3 numbers (colony size, body, aggression; total 15 points) and watch a 30-second simulated survival battle on a canvas.

- Free: 3 battles a day (stored in the browser).
- $9 pass (Gumroad license key): unlimited battles, 3 more species, name and color, weekly league entry that becomes a MICROCOSM short.
- Share button makes a link that replays the exact same battle (same seed), free to watch.

All creatures, names and art are original. No server cost: static files on GitHub Pages, a free Cloudflare Worker for license checks, one Supabase table for the league list.

## Files
- `index.html`, `game.js`, `sim.js`, `config.js` — the game (config.js holds the public settings only)
- `worker/worker.js` — Cloudflare Worker: `/unlock`, `/enter`, `/league`
- `supabase/schema.sql` — league table (row level security on, no public access)
- `docs/적용순서.md` — account setup steps, who does what
- `docs/gumroad-상품문구.md` — Gumroad product copy (English + Korean)
- `test/` — balance check, Worker test with fake Gumroad/Supabase, headless page test

## Balance (node test/balance.js 1000, random colonies)
Species win rate 45–56%, main-stat win rate 49–52%, average battle about 23 s.

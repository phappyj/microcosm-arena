# MICROCOSM 진화 런너 (Evolution Runner)

A phone-first browser runner for the MICROCOSM channel, with an evolution twist. Drag left and right through gates: number gates (+10, ×2, −5, ÷2) change the swarm's size, gene gates evolve it.

- **Genes** (up to level 3 each, visible on every cell): fast legs (legs and tail; faster sideways, faster shooting, strikes first in a clash), hard shell (plated ring; fewer losses in clashes and to boss slams), poison (green core; hits poison crowds and bosses, which keep losing health).
- **Rival kinds**, each beaten best by one gene: spike crowds (cost about twice as many cells in a clash → shell), armored crowds (bullets barely hurt → poison), rushers (charge at you and hit hard → legs).
- **Bosses adapt** (stages 3, 6, 10) to the gene you used most last run: acid melts shells, antitoxin stops poison, web stops fast-legs shooting. The home screen tells you what the next boss adapted to, so each run asks for a different build.
- Shooting a + or − gate raises its number. One continue per run, 1–3 stars per clear.
- Free: stages 1–5 (one boss). Full version (one-time Gumroad license key): stages 6–10, hard mode, 3 skins. Price lives on Gumroad; `config.js` `PRICE_LABEL` only controls button text.
- Experiment: 2026-12-29 to 2027-01-05.

All creatures, names and art are original. No server cost: static files on GitHub Pages, a free Cloudflare Worker for license checks.

## Files
- `index.html`, `play.js` (screens, drawing, touch), `runner.js` (rules, stages, bosses), `config.js` (public settings only)
- `worker/worker.js` — Cloudflare Worker: `/unlock` (Gumroad license check). `/enter` and `/league` are used only by the older colony game.
- `colony/` — the earlier colony battle game, kept as it was
- `supabase/schema.sql` — league table for the colony game
- `docs/적용순서.md`, `docs/gumroad-상품문구.md`
- `test/` — `bots.js` (robot players), `runner_balance.js`, `runner_layouts.js` (picks stage layouts), `runner_stars.js` (star cut-offs), `runner_dom_test.js` (headless page test), `runner_frames.js` (draws real frames at 380 px), `worker_test.mjs`, colony tests

## Balance (node test/runner_balance.js)
- Human-like robot (better gate 4 times in 5, dodges most crowds, one continue) clears: stage 1 100%, 2 100%, 3 (boss) 77%, 4 93%, 5 80%, 6 (boss) 70%, 7 83%, 8 63%, 9 60%, 10 (boss) 60%.
- Genes matter: the strong robot without genes loses stages 4, 5, 6, 9 and 10 that it wins with genes.
- Stages last about 11–27 seconds.

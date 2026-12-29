# MICROCOSM 스웜 러너 (Swarm Runner)

A phone-first browser runner for the MICROCOSM channel. Drag left and right to steer a swarm of glowing cells through number gates (+10, ×2, −5, ÷2, weapon +1), shoot rival crowds (shooting a + or − gate raises its number), clash with crowds and beat three original bosses (stages 3, 6, 10). One continue per run, 1–3 stars per clear.

- Free: stages 1–5 (one boss). Full version (one-time Gumroad license key): stages 6–10, hard mode, 3 skins.
- Price lives on Gumroad; `config.js` `PRICE_LABEL` only controls the text on the buttons.
- Experiment: 2026-12-29 to 2027-01-05.

All creatures, names and art are original. No server cost: static files on GitHub Pages, a free Cloudflare Worker for license checks.

## Files
- `index.html`, `play.js` (screens, drawing, touch), `runner.js` (rules, stages, bosses), `config.js` (public settings only)
- `worker/worker.js` — Cloudflare Worker: `/unlock` (Gumroad license check). `/enter` and `/league` are used only by the older colony game.
- `colony/` — the earlier colony battle game, kept as it was
- `supabase/schema.sql` — league table for the colony game
- `docs/적용순서.md`, `docs/gumroad-상품문구.md`
- `test/` — `runner_balance.js` (robot players on every stage), `runner_dom_test.js` (headless page test), `worker_test.mjs`, colony tests

## Balance (node test/runner_balance.js)
A robot that always picks the better gate and dodges what it can clears all 10 stages. A robot that picks the better gate 3 times in 4 and never dodges clears stages 1–5 about 37–97% of the time and 6–10 about 7–50%. Stages last about 11–23 seconds.

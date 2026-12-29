# MICROCOSM 포자 포격전 (Spore Siege)

A turn-based artillery duel for phone browsers. Two living spore cannons take turns firing across a petri dish of agar.

- **Aim:** drag back on the field to set angle and power (fine-tune with the Angle/Power buttons or arrow keys). The first shot of each duel shows the whole arc; after that you read it yourself.
- **Wind** changes every turn and is shown at the top as an arrow and a number. It grows a little as a duel goes on.
- **Ground** is a bitmap of agar: every blast leaves a crater, cannons fall into holes, long falls hurt, and falling off the dish ends the duel.
- **Shells:** spore shell (basic, unlimited), split shot (breaks into three after the top of its arc, 2 per duel), digger (bores through hills, then bursts, 2 per duel).
- **Move** left/right with limited fuel each turn.
- **Rival:** a computer cannon that searches for a good shot, then aims with an error that shrinks each shot it takes and with its level. Win and the next rival is one level higher.
- Feedback: screen shake, flash, flying debris, damage numbers, phone vibration.
- GA4 (`config.js`): `play_start`, `weapon_use`, `match_end`, `level_reached`, `share_click`. No payment.

All creatures, names, art and maps are original; only the genre's rules are shared with other artillery games. No server, no cost: static files on GitHub Pages.

## Files
- `index.html`, `art-play.js` (screens, drawing, touch, rival turns), `artillery.js` (rules: terrain, shells, wind, falling, rival aim), `config.js` (public settings only)
- `colony/` — the earlier colony battle game, kept as it was
- `worker/`, `supabase/` — license check and league table for the colony game (not used by this game)
- `test/art_sim.js` — computer vs computer duels, shells, fuel
- `test/art_dom_test.js` — headless page test (`NODE_PATH=<jsdom>/node_modules`)
- `test/art_frames.js` — draws real frames at 380 px (`NODE_PATH` with jsdom and @napi-rs/canvas)

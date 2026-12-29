# MICROCOSM 포자 포격전 (Spore Siege)

A turn-based artillery game for phone browsers. Living spore cannons with faces take turns firing across agar, crystal caves and an acid marsh.

- **Aim:** drag back on the field to set angle and power (fine-tune with the Angle/Power buttons or arrow keys). The first shot of each duel shows the whole arc; after that you read it yourself.
- **Wind** changes every turn and is shown as an arrow on the field and as text. It grows a little as a duel goes on.
- **Ground** is a bitmap: every blast leaves a crater, cannons fall into holes, long falls hurt.
- **Adventure:** 12 stages in 3 lands. Agar Meadow (soft ground), Crystal Cave (blue crystal never breaks, calm wind), Acid Marsh (gusty wind, acid rises every round and burns whoever stands in it). Each land ends with a boss. Every stage has 3 star goals (win, win in N shots, keep N HP, win without moving, finish with a given shell, land direct hits).
- **Rivals** have personalities: steady, sniper, bomber (split shots), driller (bores through hills), wobbly (shaky aim), mover (walks before it shoots).
- **Shells:** spore (unlimited), split (3 pieces), digger (bores in), bouncer (unlocked by stage 3; bounces twice), mega (unlocked by stage 7; one huge blast).
- **Daily quests:** three a day, the same for everyone on that date. Each gives 20 spores, all three give a 40 bonus.
- **Looks:** spend spores (from stars and quests) on 6 cannon looks. Progress is saved on the phone (localStorage `ss_prog`).
- **Free duel:** the endless ladder; win and the next rival is one level higher.
- Feedback: faces that aim, flinch, cheer and faint; shockwave rings, sparks, smoke, debris, screen shake, slow motion on the knockout, phone vibration.
- GA4 (`config.js`): `play_start`, `weapon_use`, `match_end`, `level_reached`, `share_click`, `stage_start`, `stage_clear`, `quest_complete`, `daily_all_done`, `unlock`, `skin_buy`. No payment.

All creatures, names, art and maps are original; only the genre's rules are shared with other artillery games. No server, no cost: static files on GitHub Pages.

## Files
- `index.html`, `art-play.js` (screens, drawing, touch, rival turns), `artillery.js` (rules: terrain, shells, wind, falling, acid, rival aim), `quests.js` (stages, star goals, daily quests, rewards, looks), `config.js` (public settings only)
- `colony/` — the earlier colony battle game, kept as it was
- `worker/`, `supabase/` — license check and league table for the colony game (not used by this game)
- `test/art_sim.js` — computer vs computer duels, shells, fuel
- `test/quest_sim.js` — plays all 12 stages with a stand-in player, checks stars, quests, unlocks, new shells, crystal and acid
- `test/art_dom_test.js` — headless page test (`NODE_PATH=<jsdom>/node_modules`)
- `test/art_frames.js` — draws real frames at 380 px (`NODE_PATH` with jsdom and @napi-rs/canvas)

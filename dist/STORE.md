# Spore Siege — store upload kit

Build the zips again after any game change: `node tools/build-stores.js` (covers: `node tools/make-covers.js`, needs jsdom and @napi-rs/canvas).

## Files
- `spore-siege-itch.zip` — itch.io HTML5 upload. Our GA4 and the sky blimp (our own sites) stay on.
- `crazygames/index.html` — the same CrazyGames build as one file, for the portal's drag-and-drop upload (no zip).
- `spore-siege-crazygames.zip` — CrazyGames upload. CrazyGames SDK v3 is loaded, our GA4 and the sky blimp are off (CrazyGames does not allow cross-promotion), the share button is hidden, and a midgame ad is asked for between rounds once the game reaches Full Launch.
- `covers/landscape-1920x1080.png`, `covers/portrait-800x1200.png`, `covers/square-800x800.png` — CrazyGames covers (title only, no borders, no logos).
- `covers/itch-630x500.png` — itch.io cover.

## Shorts clips
- `shorts/spore-siege-gameplay-ko.mp4`, `shorts/spore-siege-gameplay-en.mp4` — 1080x1920, 30 fps, about 13 s: a real duel recorded with the game's own code (split shot, direct hit, KO). Made by `tools/make-clip.js <stage> <ko|en> <out.mp4>`.

## itch.io
- Kind of project: HTML. Upload `spore-siege-itch.zip` and tick "This file will be played in the browser".
- Embed options: Mobile friendly on, orientation Portrait, viewport 460 × 1000, Fullscreen button on, Click to launch in fullscreen off.
- Title: Spore Siege
- Short description: Turn-based artillery duels between spore cannons. Read the wind, dig craters, clear 12 stages.
- Genre: Strategy. Tags: artillery, turn-based, physics, casual, mobile, singleplayer
- Pricing: No payments (free). 
- Description:
  Spore Siege is a turn-based artillery game you can play in your phone browser.
  Drag back to aim, read the wind, and lob shells at a rival spore cannon across ground that cracks into craters.
  - 12 adventure stages in 3 lands: Agar Meadow, Crystal Cave (crystal never breaks) and Acid Marsh (acid rises every round)
  - Bosses and rivals with personalities: snipers, bombers, drillers and wanderers
  - Five shells: spore, split shot, digger, bouncer and mega
  - Three star goals per stage, three daily quests, and spores to spend on new looks
  - Korean and English

## CrazyGames (developer.crazygames.com)
- New submissions are paused until 2027-01-10. A draft is saved (Basic Launch).
- Language: the game shows Korean when the player's browser language is Korean and English otherwise. That follows CrazyGames' rule (player's locale, English fallback), so no change is needed.
- Upload type: HTML5. Upload `spore-siege-crazygames.zip`. It starts in Basic Launch: no ads and no revenue share until CrazyGames picks it for Full Launch; the SDK is already in the build for that.
- Title: Spore Siege
- Covers: the three files in `covers/`.
- Description: same as itch.io, without the Korean note if the form asks for English only.
- Controls: Touch or mouse: drag back on the field to aim, tap Fire. Keyboard: arrow keys to aim, Space to fire.
- Orientation: works in portrait and landscape; best in portrait on phones.
- Checks done in the build: relative paths only, 5 files, about 40 KB, no custom fullscreen button, no external links or other ads, English text when the player's language is not Korean.

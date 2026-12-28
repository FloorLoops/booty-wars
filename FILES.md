# What every file is

Made by script. Notes come from the first comment in each file. Paintings are listed as a group.

## Start here, code, sound, notes

### top level

- `CARDS.md` (37 KB)
- `PROJECT_SUMMARY.md` (9 KB): what the project is and what has happened
- `START_HERE_PROMPT.md` (18 KB)

### cutouts_to_redo/

- `gr03.webp` (21 KB)
- `gr17.webp` (25 KB)
- `gr29.webp` (17 KB)
- `ma03.webp` (41 KB)
- `ma13.webp` (52 KB)
- `ma30.webp` (7 KB)
- `pe13.webp` (14 KB)
- `pi12.webp` (5 KB)
- `st03.webp` (0 KB)
- `st14.webp` (43 KB)

### game_in_progress/game/

- `ai.js` (8 KB): Booty Wars: the opponents. Five levels:
- `bodies.js` (119 KB): Booty Wars: every painting as a body, for the simulation in ui/flesh.js. Made by paint/body.py from the paintings themselves.
- `campaign.js` (16 KB): Booty Wars: the campaign. One battle per line. To add a battle, copy a line, change it, done.
- `cards.js` (45 KB): Booty Wars: the 181 cards. One card per line.
- `decks.js` (9 KB): Booty Wars: ready-made decks, opponent deck styles, and the auto-builder.
- `engine.js` (32 KB): Booty Wars: the rules. No drawing and no page code in here, so it also runs in Node for the simulations.
- `films.js` (66 KB): Filmed paintings: written by paint/films_js.py. n frames, a and b say where every spot of the painting is in each one; face is the sheet of her expressions.
- `paintings.js` (71 KB): Booty Wars: what the game knows about each painting (art/<card id>.webp, and a small copy in art/s/).
- `repaint.js` (0 KB): Which cards have been painted again, and how often. Marks made on an older painting are kept as earlier notes.
- `voices.js` (12 KB): What Strixa says: seconds long, when she starts speaking, how open her mouth is 24 times a second (0-9), and the words. Written by paint/voice/lines_js.py
- `zones.js` (66 KB): Booty Wars: what every painting is made of, and exactly where. Traced on the paintings themselves.

### game_in_progress/marks/

- `2026-12-27-0210.jsonl` (13 KB)
- `2026-12-27-0326.jsonl` (10 KB)
- `2026-12-27.jsonl` (12 KB)
- `2026-12-28_latest_from_page.jsonl` (10 KB)

### game_in_progress/paint/

- `RECIPE.txt` (2 KB)
- `RETRACE.txt` (1 KB)
- `again.py` (5 KB): Fourth pass: scenes the filter turned down, reworded, and the baron without his footstool.
- `alts.json` (6 KB)
- `babes.json` (17 KB)
- `babes.py` (18 KB): Second pass on the women: same characters and jokes, new figures. Writes babes.json and updates scenes.json.
- `bodies.json` (120 KB)
- `body.py` (8 KB): Every painting as a body: which part is flesh, plate or cloth, where it hangs from bone, what is open air, and what stands in front.
- `brief.js` (1 KB): node paint/brief.js id id ...  -> name | footer | old brief
- `build_art.py` (1 KB): full-size and small WebP copies of every painting. Strixa's two sides keep their full size, for zooming in.
- `bysig.py` (2 KB): Downloads finished paintings whose links the status answer left out. Rows: generation id | title as in the link | mm:ss | signature
- `cells.json` (11 KB)
- `cheeks.json` (11 KB)
- `cheeks_now.py` (8 KB): Cheek positions for every painting that is new or was repainted, read off the measuring sheets, plus fresh alt text.
- `cheeks_px.py` (5 KB): measured by eye on the grid sheets, in sheet pixels; turned into fractions of the painting here
- `combo_b2.py` (3 KB): second batch: the scene from one painter, the body from the other, joined where they differ.  python3 paint/combo_b2.py ids...
- `combo_new.py` (2 KB)
- `combo_nova.py` (2 KB): shift a's skin to b's, measured in a patch both have
- `combo_sx01.py` (8 KB): GPT's skin is pinker: bring its arms to Seedream's tone, skin only
- `combo_sx01b.py` (5 KB): Strixa's back, joined: GPT's scene, Nano Banana's face and armour (D), a small high-cut piece of liquid gold (from E) over the shimmer tights she wears on the front. -> raw/combo/sx01b.png
- `done.json` (39 KB)
- `done_before.json` (23 KB)
- `faces.py` (3 KB): Her faces: python3 paint/faces.py <id>  -> site/art/f/<id>.webp (the faces, 4 across), <id>m.webp (how much of each is laid over the painting), raw/faces/<id>.json
- `fal_get.py` (1 KB): download finished fal paintings: python3 paint/fal_get.py <wait_for_jobs file> index=name ...
- `film.py` (5 KB): Her idle. A video painter gave us motion; the painting itself gives us every line.
- `film_pack.py` (3 KB): Pack a film for the page: python3 paint/film_pack.py <id> [kilobits a second]
- `film_sx01b.png` (63 KB)
- `films_js.py` (1 KB): raw/film/*.json + raw/faces/*.json -> game/films.js
- `finish.py` (2 KB): raw/combo/<id>.png -> the master, the page's big and small copies, and a whole-picture cell for tracing. Then a ruler sheet: python3 paint/finish.py <ids>
- `fit.py` (8 KB): From the outlines the finder saw to game/zones.js. Run after trace.py: python3 paint/fit.py [ids for a picture...]
- `flesh.json` (70 KB)
- `frame.py` (4 KB): Strixa's own border: the painted frame (raw/strixa/frame1.png) cut up and laid out again, slimmer, for a 5:7 card
- `getall.py` (1 KB): python3 getall.py status.json outdir id=name ...   downloads finished generations by id and prints size and state
- `godvoice.py` (8 KB): Strixa's voice: one lead, two other speakers saying the same words in time with her, an octave below,
- `grab.py` (1 KB): download finished paintings from one status file by a word in the prompt: python3 grab.py status.json outdir name=needle ...
- `grid.py` (2 KB): grid sheets for measuring: grid.py out.jpg cols cellw id...   lines every 10%, labels every 20%
- `hear.py` (1 KB): What a speech recogniser makes of the lines: python3 hear.py file...
- `hunks.py` (27 KB): Third pass: the men, two monsters, two statues, the women the filter blocked, and the 30 new cards. Writes lists and updates scenes.json.
- `jobs.py` (2 KB): Side jobs on fal that are not card paintings (cutouts, depth, sounds, video).
- `join_st16.py` (5 KB): Chalybeth: GPT Image 2.6 from the waist up and all round her, Nano Banana 3 from the belt down. Same frame, colours matched, join sent along the quietest pixels.
- `ledger.json` (138 KB)
- `ledger.py` (3 KB): Keep track of every fal job. add: python3 paint/ledger.py add <submit result file>   got: python3 paint/ledger.py got <wait result file>   left: what is still out
- `look.py` (1 KB): contact sheet: python3 paint/look.py out.jpg height per name name ...   (names in raw/fal or raw/combo)
- `look_masks.py` (1 KB)
- `order.json` (1 KB)
- `paintings.py` (1 KB): alts.json -> site/game/paintings.js, and repaint.json -> site/game/repaint.js. python3 paint/paintings.py [ids newly finished]
- `plumes.py` (5 KB): Strixa's back, feathers laid in by hand: small soft feathers radiate from the belt gem over the cloth, tips outward, each one lit by the cloth it lies on. -> raw/work/F.png
- `pull.py` (3 KB): Reads saved run-status answers, matches each painting to its card by the scene text, downloads new ones.
- `put.sh` (0 KB)
- `reframe.py` (1 KB): The cutter saw some pictures before they were re-framed. Bring its masks to the finished framing, once each. python3 paint/reframe.py
- `reframed.json` (0 KB)
- `refs.py` (0 KB): python3 paint/refs.py name id id ... -> /tmp/up2/name.jpg, a row of old cards to use as reference
- `repaint.json` (0 KB)
- `scenes.json` (75 KB)
- `scenes_before.json` (52 KB)
- `setz.py` (0 KB): Replace or add lines of zones.txt from stdin.
- `sfx.py` (2 KB): raw/jobs/sfx-*-audio.mp3 -> site/sfx/<name>.mp3: silence cut off the front, a clean tail, mono, the right loudness for its job. python3 paint/sfx.py
- `sharpen.py` (1 KB): Redraw a painting at a higher resolution on the processor: tiles through a Real-ESRGAN network, then down to the size wanted.
- `sharpen_all.py` (1 KB): every painting except Strixa's: twice the pixels each way, lossless master in raw/hi, WebP for the game in /tmp/hi/art
- `sharpen_care.py` (3 KB): second pass: where the fast network drifted from the painting (chainmail, wicker, scales, rock) use the careful one, and give every card back its exact colours
- `sheet.py` (1 KB): contact sheets: python3 sheet.py out.jpg cols cellw id id ...
- `splice.py` (4 KB): Join the best parts of several painters' versions of one card.
- `trace.py` (3 KB): Finds the true outline of every cheek and thigh. SAM 2 is given the boxes in zones.txt; what it finds is checked against them.
- `turn.txt` (0 KB)
- `zones.txt` (17 KB)
- `zones_js.py` (2 KB): paint/flesh.json -> site/game/zones.js, the file the game reads

### game_in_progress/paint/voice/

- `fix.py` (4 KB): Second round: four lines said again, a few new ones, and the wordless sounds cut by their real timings. Adds them to the end of raw/voice/lead.wav.
- `pick.py` (2 KB): Pick the takes, cut them into lines, put the dry lines in one file for the other voices to repeat. -> raw/voice/lead.wav, raw/voice/lines.json
- `script.py` (5 KB): Every line Strixa says. (file name, how it is said, the words). Groups are spoken in one breath so the voice stays the same person.
- `seg.py` (1 KB)
- `souls.py` (8 KB): Strixa's voice. One woman in front, close and dry and a little deeper than she was recorded. Behind her the souls inside her repeat the words with her:
- `words.json` (4 KB)
- `words.py` (1 KB): word timings of each performance, saved once

### game_in_progress/site/

- `index.html` (2 KB)
- `review.html` (1 KB)

### game_in_progress/site/art/

- `title.webp` (396 KB)

### game_in_progress/site/art/m/

- 172 files, 2.9 MB: `bu01.webp` to `sx01b.webp`

### game_in_progress/site/fonts/

- `alegreya-sans-latin-400-italic.woff2` (23 KB)
- `alegreya-sans-latin-400-normal.woff2` (23 KB)
- `alegreya-sans-latin-500-normal.woff2` (23 KB)
- `alegreya-sans-latin-700-normal.woff2` (23 KB)
- `alegreya-sans-latin-800-normal.woff2` (23 KB)
- `grenze-gotisch-latin-500-normal.woff2` (16 KB)
- `grenze-gotisch-latin-700-normal.woff2` (16 KB)

### game_in_progress/site/sfx/

- 27 files, 0.5 MB: `chain1.mp3` to `wob2.mp3`

### game_in_progress/site/ui/

- `app.js` (3 KB): Booty Wars: starting up, moving between screens, and the bar at the bottom.
- `battle.js` (38 KB): Booty Wars: the fight on screen. The rules live in game/engine.js; this file shows them and passes taps along.
- `bounce.js` (48 KB): Booty Wars: touch a painting and the body in it answers.
- `card.js` (10 KB): Booty Wars: drawing a card. big() is the whole card, mini() is the small one used in the hand, the collection and lists.
- `flesh.js` (29 KB): Booty Wars: the body under the paint. No drawing in here, so it also runs in Node for the tests.
- `her.js` (6 KB): Booty Wars: Strixa's face and voice on the mark-up page. Nothing here touches her body.
- `icons.js` (9 KB): Booty Wars: every icon, drawn as one-colour shapes on a 24 by 24 square.
- `review.css` (8 KB): The mark-up page. Same velvet, brass and bone as the game; what you draw is one bright line that shows on every painting.
- `review.js` (34 KB): Booty Wars: the mark-up page. One card at a time, Strixa first: tap to see it move, draw on it, drop numbered notes, keep it or change it.
- `save.js` (9 KB): Booty Wars: saving.
- `screens.js` (31 KB): Booty Wars: every screen except the fight itself. Each function returns one element.
- `sound.js` (22 KB): Booty Wars: what you hear. Touches are real recordings (sfx/*.mp3), bent to fit what was touched; the game's own clicks and chimes are made on the spot with Web Audio.
- `strixa.js` (16 KB): Booty Wars: Strixa. The one card that knows you are there.
- `style.css` (49 KB): Booty Wars. Oxblood velvet, brass nails, bone lettering, verdigris for anything you can press.
- `util.js` (5 KB): Booty Wars: small helpers every screen uses.
- `velvet.svg` (1 KB)

### game_in_progress/site/voice/s/

- 97 files, 5.2 MB: `after1.mp3` to `wing2.mp3`

### game_in_progress/test/

- `alive.py` (2 KB): stills of the living painting: python3 test/alive.py out.jpg id t,t,t
- `arena.js` (2 KB): Style against style. usage: node arena.js gamesPerPair level tier seed
- `batch.py` (2 KB): open each card on the mark-up page, slap it, take a picture mid-slap: python3 test/batch.py phone|desk id id ...
- `calib.js` (3 KB): how far, how quick and how long each piece really moves: node test/calib.js [id...]
- `check_cards.js` (2 KB)
- `eternal.js` (1 KB): Strixa in both decks, with the "cannot be defeated" switch on, then off: random play with every check
- `fight_look.py` (2 KB): let a strong player play my side for some rounds, through the engine, to fill the table
- `film.py` (4 KB): stills of a touch: python3 test/film.py out.jpg "id:tap|slap|drag:zone:x,y[>dx,dy]:t,t,t"   x,y in the zone's radii from its middle; dx,dy which way the hand goes. "r" after a time lets go of a drag
- `fit.py` (2 KB): every card at three widths: does the text fit, does the name fit, is anything under 13px?
- `flesh.js` (3 KB): node test/flesh.js [ids]   physics checks without a page
- `flesh.py` (3 KB): stills of a touch: python3 test/flesh.py out.jpg "id:tap:x,y:t,t,t" "id:drag:x,y>dx,dy:t,t,t"   x,y in cheek radii from cheek 0; dx,dy in radii
- `fuzz.js` (4 KB): Random legal play with rule checks after every action. usage: node fuzz.js games seed
- `jig.py` (2 KB): frames of a bounce, close up: python3 test/jig.py out.jpg id:side:times...
- `ladder.js` (1 KB): Each level against the one below, same decks for both. usage: node ladder.js games seed
- `load.js` (1 KB): optional trial patch: {"st01":[da,dh,dc], "type:steel":[...], "all":...}
- `look.py` (2 KB): quick looks: python3 test/look.py <phone|desk> <steps...>   writes shots/<name>.png
- `pen.py` (1 KB): a stylus: draws, and a resting palm beside it leaves nothing behind
- `review.py` (4 KB): the mark-up page, driven by real touches and clicks, with a stand-in for the artifact's database
- `review_flow.py` (5 KB): two fingers
- `ruler.py` (2 KB): clean close-ups with a fine grid, for tracing cheeks and thighs by eye: python3 test/ruler.py -> sheets/r<n>.jpg
- `screens.py` (4 KB): every screen at five sizes: sideways scroll, small text, small touch targets, text cut off, overlapping controls
- `sharp_check.py` (2 KB): every sharpened painting against its original: is it the same picture, are there broken tiles, which corner changed most?
- `smoke.js` (1 KB): one narrated game
- `still.py` (3 KB): Does anything move that should not? python3 test/still.py ids...   Steps a hard slap on every piece by hand and compares each frame with the painting, pixel by pixel.
- `strip.py` (3 KB): slow-motion strip of one touch: python3 test/strip.py out.jpg id kind(slap|tap|pull) piece [dx dy f] ... frames at fixed times, stepped by hand so it is exact
- `text.js` (0 KB)
- `touch.py` (4 KB): does a finger do what it should? tap, double tap, flick, pull, slap tool, a flick that starts outside: python3 test/touch.py phone|desk
- `zones.py` (1 KB): every card's zones drawn on its painting, cropped round the action: a quick look at whether each circle sits on one cheek
- `zones2.py` (2 KB): the zones up close, with a ruler: python3 test/zones2.py [ids...] -> sheets/y<n>.jpg

### notes/

- `bounce_js_handover.md` (4 KB)

### on_the_page/

- `index.html` (1 KB)

### on_the_page/fonts/

- `alegreya-sans-latin-400-italic.woff2` (23 KB)
- `alegreya-sans-latin-400-normal.woff2` (23 KB)
- `alegreya-sans-latin-500-normal.woff2` (23 KB)
- `alegreya-sans-latin-700-normal.woff2` (23 KB)
- `alegreya-sans-latin-800-normal.woff2` (23 KB)
- `grenze-gotisch-latin-500-normal.woff2` (16 KB)
- `grenze-gotisch-latin-700-normal.woff2` (16 KB)

### on_the_page/game/

- `cards.js` (45 KB): Booty Wars: the 181 cards. One card per line.
- `engine.js` (32 KB): Booty Wars: the rules. No drawing and no page code in here, so it also runs in Node for the simulations.
- `paintings.js` (71 KB): Booty Wars: what the game knows about each painting (art/<card id>.webp, and a small copy in art/s/).
- `repaint.js` (0 KB): Which cards have been painted again, and how often. Marks made on an older painting are kept as earlier notes.
- `voices.js` (12 KB): What Strixa says: seconds long, when she starts speaking, how open her mouth is 24 times a second (0-9), and the words. Written by paint/voice/lines_js.py
- `zones.js` (66 KB): Booty Wars: what every painting is made of, and exactly where. Traced on the paintings themselves.

### on_the_page/ui/

- `bounce.js` (57 KB): Booty Wars: touch a painting and what is in it moves.
- `card.js` (10 KB): Booty Wars: drawing a card. big() is the whole card, mini() is the small one used in the hand, the collection and lists.
- `her.js` (6 KB): Booty Wars: Strixa's face and voice on the mark-up page. Nothing here touches her body.
- `icons.js` (9 KB): Booty Wars: every icon, drawn as one-colour shapes on a 24 by 24 square.
- `review.css` (8 KB): The mark-up page. Same velvet, brass and bone as the game; what you draw is one bright line that shows on every painting.
- `review.js` (34 KB): Booty Wars: the mark-up page. One card at a time, Strixa first: tap to see it move, draw on it, drop numbered notes, keep it or change it.
- `sound.js` (14 KB): Booty Wars: every sound is made on the spot with Web Audio. No files.
- `style.css` (49 KB): Booty Wars. Oxblood velvet, brass nails, bone lettering, verdigris for anything you can press.
- `util.js` (5 KB): Booty Wars: small helpers every screen uses.
- `velvet.svg` (1 KB)

### on_the_page/voice/s/

- `guard1.mp3` (82 KB)
- `guard2.mp3` (61 KB)
- `guard3.mp3` (92 KB)
- `hit1.mp3` (86 KB)
- `hit2.mp3` (64 KB)
- `hit3.mp3` (66 KB)
- `play1.mp3` (80 KB)
- `play2.mp3` (106 KB)
- `play3.mp3` (80 KB)

### screenshots/

- `desktop_markup.webp` (178 KB)
- `phone_face_row.webp` (211 KB)
- `phone_markup_and_fight.webp` (104 KB)
- `rarity_symbols.webp` (65 KB)
- `seven_card_names.webp` (130 KB)

### stage5_trial/

- `bench.js` (2 KB)

### stage5_trial/game/

- `ai.js` (8 KB): Booty Wars: the opponents. Five levels:
- `bodies.js` (119 KB): Booty Wars: every painting as a body, for the simulation in ui/flesh.js. Made by paint/body.py from the paintings themselves.
- `campaign.js` (16 KB): Booty Wars: the campaign. One battle per line. To add a battle, copy a line, change it, done.
- `cards.js` (50 KB): Booty Wars: the 181 cards. One card per line.
- `decks.js` (10 KB): Booty Wars: ready-made decks, opponent deck styles, and the auto-builder.
- `engine.js` (36 KB): Booty Wars: the rules. No drawing and no page code in here, so it also runs in Node for the simulations.
- `films.js` (66 KB): Filmed paintings: written by paint/films_js.py. n frames, a and b say where every spot of the painting is in each one; face is the sheet of her expressions.
- `paintings.js` (71 KB): Booty Wars: what the game knows about each painting (art/<card id>.webp, and a small copy in art/s/).
- `repaint.js` (0 KB): Which cards have been painted again, and how often. Marks made on an older painting are kept as earlier notes.
- `voices.js` (12 KB): What Strixa says: seconds long, when she starts speaking, how open her mouth is 24 times a second (0-9), and the words. Written by paint/voice/lines_js.py
- `zones.js` (66 KB): Booty Wars: what every painting is made of, and exactly where. Traced on the paintings themselves.

### stage5_trial/test/

- `fuzz.js` (4 KB): Random legal play with rule checks after every action. usage: node fuzz.js games seed
- `load.js` (1 KB): optional trial patch: {"st01":[da,dh,dc], "type:steel":[...], "all":...}

### symbols/

- `rarity.js` (3 KB): Booty Wars: the nine rarity symbols, 24 by 24, one colour each. The better the card, the better the seat.
- `sheet.html` (16 KB)
- `sheet.sh` (1 KB)

### throne/

- `title_throne.png` (12,403 KB)

## Strixa

### game_in_progress/raw/combo/

- `sx01.webp` (2,763 KB)
- `sx01b-v5-gold.webp` (2,898 KB)
- `sx01b.webp` (2,903 KB)

### game_in_progress/raw/faces/

- `areas.json` (0 KB)
- `boxes.json` (0 KB)
- `sx01.json` (0 KB)
- `sx01b.json` (0 KB)

### game_in_progress/raw/film/

- `sx01.json` (32 KB)
- `sx01b.json` (33 KB)

### game_in_progress/site/art/

- `frame-m2.webp` (181 KB)
- `sx01.webp` (842 KB)
- `sx01b.webp` (836 KB)

### game_in_progress/site/art/f/

- `sx01.webp` (550 KB)
- `sx01b.webp` (572 KB)
- `sx01bm.webp` (3 KB)
- `sx01m.webp` (4 KB)

### game_in_progress/site/art/film/

- `sx01.mp4` (6,348 KB)
- `sx01b.mp4` (6,197 KB)

### game_in_progress/site/art/s/

- `sx01.webp` (68 KB)
- `sx01b.webp` (66 KB)

## The seven and the Rares

### seven_and_rares/rares/

- `bu06.webp` (953 KB)
- `bu29.webp` (1,179 KB)
- `gr06.webp` (1,440 KB)
- `ma06.webp` (708 KB)
- `pe06.webp` (1,191 KB)
- `pe30.webp` (1,433 KB)
- `pi06.webp` (1,002 KB)
- `st06.webp` (1,145 KB)

### seven_and_rares/seven/

- 15 files, 14.1 MB: `gr03-after.webp` to `pi16-before.webp`

## Page paintings, Strixa and Peach

### on_the_page/art/

- 33 files, 19.1 MB: `frame-m.webp` to `sx01b.webp`

### on_the_page/art/f/

- `sx01.webp` (550 KB)
- `sx01m.webp` (4 KB)

### on_the_page/art/s/

- 33 files, 1.3 MB: `frame-m.webp` to `sx01b.webp`

### ready_seven/

- `gr03.webp` (578 KB)
- `gr17.webp` (422 KB)
- `gr29.webp` (467 KB)
- `ma13.webp` (578 KB)
- `ma16.webp` (452 KB)
- `pe16.webp` (578 KB)
- `pi16.webp` (483 KB)

### ready_seven/s/

- `gr03.webp` (31 KB)
- `gr17.webp` (41 KB)
- `gr29.webp` (29 KB)
- `ma13.webp` (29 KB)
- `ma16.webp` (50 KB)
- `pe16.webp` (64 KB)
- `pi16.webp` (50 KB)

## The other five types, on the page

In `on_the_page/art/` (full size) and `on_the_page/art/s/` (small). 60 files each.

- Bubble: `bu01` to `bu30`, 17.5 MB
- Granite: `gr01` to `gr30`, 18.8 MB
- Marble: `ma01` to `ma30`, 14.9 MB
- Pillow: `pi01` to `pi30`, 16.6 MB
- Steel: `st01` to `st30`, 17.3 MB

The 19 new Leather, Scale and Fur cards have no painting yet.

## Asset audit

`ASSET_AUDIT/`: `00_SPEC.md` has the rules and naming, `01` to `10` are the sheets, `contact_sheets/` has the pictures they were read from.

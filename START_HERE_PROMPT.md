# Booty Wars: everything a new session needs

Written December 28, 2026. Paste this whole file into a new chat as the first message, with this repo attached. It is written to the assistant that picks the job up.

---

You are picking up **Booty Wars**, a single-player trading card game for grown-ups that I'm building as a private Claude artifact. Read this whole file before you touch anything. Then read `CARDS.md` (all 200 cards) and `FILES.md` (what every file is), both beside it. `PROJECT_SUMMARY.md` tells the story so far. Don't start work until I give you a task. Some of what follows is finished, some is a trial, and some has never been run, and I've marked which is which.

## 1. The game in short

- One player against the computer. 30 life each, 30-card decks, a campaign in five chapters, packs to open, decks to build.
- The joke is backsides, played dead straight. The world takes seats, cushions, chairs and posture completely seriously. Every card has one dry line at the bottom.
- 200 cards in the Base set: 181 are playable on the working copy, 19 new ones are written but not painted. Energy cards are extra and don't count toward the 200.
- The star is **Strixa, the First Dealer**, card 200. She invented the game, has four hands, two painted sides, a voice, seven expressions and opinions.
- It's plain JavaScript. No framework, no build step. Everything hangs off one object called `BW`. The rules have no drawing code in them, so they also run in Node for simulations.

## 2. How to work with me

These are standing orders, in my words.

- "Short answers, plain words, no lectures. Bullets past one paragraph. I write fast by voice and send several messages in a row; read them together before acting, autocorrect errors are common."
- "Never change something I've approved without asking."
- "Say the price of any paid step before running it unless my budget covers it."
- "If something must be toned down, change as little as possible, one line why, and ask first." "Never tone down silently."
- "Say plainly what you didn't test; I judge every sound by ear."
- "Say 'updated', not 'published', and don't repeat the artifact link."
- "Never share upload addresses, status links or links with oobCode."
- "Adults, always." Every character is an adult.
- "Out: no farts, poop, toilets, filth, gore."
- "Everything works at 390px with no sideways scroll."
- I use a Galaxy S26 Ultra and a desktop. Check both.
- Movement rule, fixed December 27: "on my page only the part I touch moves, nothing moves by itself or when she's flipped."

### Before every page update

1. Check the live version. If it isn't the one you started from, someone changed it: read it again first.
2. Read my marks in the page's database: collection `data/users/<user id>/lists/review`.
3. Send changed files only, in patch mode. The most in one go is 256 files or 64 MiB.
4. An update reloads the page I have open, so don't do it while I'm drawing on a card.

## 3. The artifact

- Slug `<artifact id>`. Live version `<live version>`, checked December 28. Private to me.
- 401 files, 107.4 MB. Nearly all of that is paintings.
- **What's on it now is the mark-up page, not the game.** The mark-up page shows one card at a time, Strixa first. I can flip her, touch her, draw on a card, drop numbered notes, and mark it keep or change.
- The game itself (`site/index.html`) has never been put on the page.
- `on_the_page/` is the exact copy of the live files, each one checked against the page's own fingerprint.

## 4. The files

This is the public copy. Private ids and download links are taken out.

### Folders

- `on_the_page/`: what is live. **If you change the page, start here.**
- `game_in_progress/`: the working copy of the game. `game/` is rules and content, `site/ui/` is screens, `test/` is test scripts, `paint/` is picture tools, `marks/` is my saved marks.
- `stage5_trial/`: a separate copy with the new rules and the 19 new cards. **Not in the working game and not on the page.**
- `symbols/`: the nine rarity symbols as drawings in code. Not in the cards yet.
- `cutouts_to_redo/`: ten wrong movement cut-outs, moved out of the way, not deleted.
- `throne/`: the title painting at full size.
- `ready_seven/`: the seven "after" pictures at page size. Not on the page.
- `ASSET_AUDIT/`: one row for each of the 609 picture files, on ten sheets. The rules are in `00_SPEC.md`.
- `notes/` and `screenshots/`.

### Two traps

- **58 scripts have the folder `/home/claude/booty/site…` written into them.** Put the contents of `game_in_progress/` at `/home/claude/booty/`, or change those paths, before you run anything in `test/` or `paint/`.
- **Four files differ between the page and the working copy:** `bounce.js`, `sound.js`, `card.js` and `zones.js`. Never copy one over the other without comparing them. The live `bounce.js` has the December 27 fixes. The working copy's `bounce.js` doesn't, and has never been run in a browser.

## 5. The rules in the working game

- 30 life. 30-card deck, up to 3 copies of a card. Hand limit 9. Four monster slots, three trap slots. At most 12 energy.
- Draw 2 a turn. Whoever starts draws nothing on turn one.
- **Eat one card a turn** to turn it into energy. Soft cards give soft energy, firm cards give firm.
- Types. Soft family: Peach beats Pillow, Pillow beats Bubble, Bubble beats Peach. Firm family: Steel beats Granite, Granite beats Marble, Marble beats Steel. Beating a type adds 2 damage. Full Moon belongs to neither family.
- Card kinds: monsters, evolutions, named fusions, spells, traps, items, stadiums.
- Running out of deck costs 1 life, then 2, then 3, and so on.

| Keyword | What it does |
|---|---|
| Strut | Acts the turn it arrives |
| Wide Load | Must be attacked first |
| Slink | Slips past Wide Loads |
| Sting | What it hits loses 1 attack and 1 health at the start of each of its turns |
| Comfort | You heal for the damage it deals |
| Padded | Takes that much less from every hit |
| Seat | A Seated monster misses its next turn |

**Twelve house rules**, used by campaign battles: Open Buffet (eat two a turn), Sprung Floor (all have Strut), Thick Skin (all have Padded 1), Generous Dealer (draw one more), Head Start (begin with 2 energy), Hard Chairs (no healing), Thin Curtains (traps face up), Old Grudges (type bonus is 4), Closing Time (lose 2 life a turn from round 8), Low Ceiling (three monsters), Open Door (Wide Load off), Shotgun Wedding (fusions cost 2 less).

**Five opponent levels:** Cushioned, Firm, Hard Seat, Saddle Sore, Bruising.

**Campaign, 25 battles:**

1. The Cushion Marches: A Bench Dispute, The Doorway, The Vow of Silence, Old Money, Three Hundred Cushions
2. The Orchard Duchy: The Cobbler's Condition, Something in the Harvest, A Fitting, Second in Line, The Name Speaks for Itself
3. The Bubble Courts: Exact Change, Who Was That, The Lunge, The Masked Ball, Sixty Guns
4. The Iron and the Stone: Correct Lifting, The Question, Inspection, The Queue, Departures
5. The Empty Seat: Visiting Hours, Moonrise at Nine, The Rump Parliament, Your Employer, The King Who Stood Up

**Packs:** a pack costs 100 coins. If nine packs in a row have nothing Ultra Rare or better, the tenth is sure to. Spare copies melt into coins.

## 6. The new rules, in the trial only

From stage 5 of 9, the structural pass. All of it works in the engine and is simulated. None of it is on screen.

- **A third family, Hide.** Leather beats Scale, Scale beats Fur, Fur beats Leather. 19 new cards: `le01` to `le07`, `sc01` to `sc06`, `fu01` to `fu06`. Rules, numbers and flavor lines are done. Paintings are missing, so they carry `gap:1`.
- **Energy cards.** One per type, outside the 200. You eat one like any card. If you have two or more monsters of its type out, you also draw a card. Four in a deck wins about 56% against none. Eight drops to about 48%.
- **Join any two monsters.** 3 energy, once a turn, both already in play. The first gains the second's printed attack and health and counts as both types. If they're the same type it gets +1/+1 on top. It happens about once every two games. Named fusions stay stronger.
- **Working together.** Two of a type out gives the first bonus, three gives the second:

| Type | Two out | Three out |
|---|---|---|
| Peach | Heal 2 at the start of your turn | Heal 4 |
| Bubble | +1 attack | +1 attack and Slink |
| Pillow | +1 health | +2 health and Padded |
| Steel | +1 health | +1 health and Padded |
| Marble | +1 health | +1 health, enemies lose 1 attack |
| Granite | +1 attack | +2 attack |
| Leather | +1 attack | +1 attack and Strut |
| Scale | +1 health | +1 health and Sting |
| Fur | +1 health | +1 attack, +2 health |

- **An eleventh deck style**, The Tannery, for the Hide family.

**Last simulation:** 7,260 deck-against-deck games and 2,000 random games, no errors.

**Still wrong with it:**
- With decks of Commons only, Peach wins 25% and Marble 68%.
- Whoever goes first wins between 49% and 62%, depending on the decks.
- Strixa's flavor line says "The other 180 cards are footnotes." With 200 cards it should say 199. Ask me first, it's her line.

## 7. Rarities

| Rarity | Symbol | In the 200 | Finish I asked for |
|---|---|---|---|
| Common | Stool | 62 | Plain |
| Uncommon | Chair | 48 | Plain |
| Rare | Armchair | 34 | Not decided |
| Super Rare | Throne | 18 | Holo painting |
| Ultra Rare | Canopied throne | 18 | Whole-card foil |
| Secret | Keyhole | 7 | Alternate picture, all holo |
| God | Seat in the sun | 6 | Rainbow |
| Nova | Star | 6 | Textured radiant holo, female deities only |
| Maker | Owl | 1 | Strixa only |

The symbols are drawn and shown in `screenshots/`. I haven't said yes to them yet.

## 8. The card layout I asked for

- Everything readable at 390px, with the painting clear of text.
- Cost and type in the top corners.
- One panel at the bottom: name, attack, health, rules, footer. Then the rarity symbol, set mark and number.
- Strengths and weaknesses printed on the card.
- Opening a card shows its whole story and a full explanation of what it does.
- Any new rule gets a few thousand simulated games before I see it.

## 9. Strixa

Card `sx01`, back `sx01b`. She has a front and a back, and flipping her does something in the rules: turning to her back does 2 damage to all enemies, turning to the front draws a card. She arrives holding a quill, a scepter, a lantern and an orb.

Her story, 109 words, written but not on the page:

> Before there were cards, there was Strixa, and she was bored. She invented the deck in an afternoon, the rules in an evening, and losing shortly after that, for other people. She has four hands because two could not hold everything she was right about. The quill writes the rules. The scepter enforces them. The orb contains a brain, and she will not say whose. The skull was her first opponent. It asked for a rematch. She has watched every game ever played, including yours, and has notes. She is technically a card, which she considers a clerical error. When you draw her, do not celebrate. She decided that. She also knows what you draw next.

- **Voice:** 97 recordings in the working copy, nine of them on the page (Played, Attacks and Defends, three each).
- **Faces:** the row of faces and the three voice buttons are on the page. On phones they sit above the card so she stays in view.
- **Her back:** the painting on the page and the one in the working copy are different pictures. The final one isn't settled. Its touch areas, faces and film were all fitted to the working copy's version, so they get redone after the final painting, not before.

## 10. The nine stages

I send the text of each stage when I want it. Only these have been given so far.

- **Stage 1, Strixa.** Faces, voice buttons, story and tests are done. Open: her back painting and touch movement.
- **Stage 2, the seven.** `gr03`, `gr17`, `gr29`, `ma13`, `ma16`, `pe16`, `pi16`. Before and after pictures are in `seven_and_rares/`. **I haven't answered whether the afters go on the page.** Use the `ma13` version without the water. Corrected December 28: none of the seven afters is on the page, `pe16` included. For `ma16`, `pe16` and `pi16` the page shows the before. For `gr03`, `gr17`, `gr29` and `ma13` the page shows the original painting, and the before and after are two states of a later repaint of a new scene.
- **Stage 5, structural pass.** Rules, data and symbols are done in the trial. The rest is in section 12.
- **Stage 7.** The deck styles Hard Power and The Merger are parked for it.

## 11. Painting and movement: where they stand

- The last assistant didn't paint, generate or join the sexual pictures in this deck, and didn't run, fix or tune the slap and jiggle movement or the moans. It said so, and I accepted that as its limit. It did everything around them.
- So these are **not done**: Strixa's final back, 139 other paintings, 8 touch-ups, the movement for the 37 cards, and the new `bounce.js`.
- This file doesn't include the painting brief. It's in my own master message, and I'll send it separately to whoever does that work.
- `notes/bounce_js_handover.md` covers the two versions of the movement file, what the new one needs, where it will clash with `her.js`, and what was never tested.
- Four of the seven "after" pictures, `gr03`, `gr17`, `gr29` and `ma13`, have new poses. The touch areas on the page were drawn for the old poses and will miss.

**The 37 cards** (four are also in the seven). Each needs movement, sounds, and a checked page:

- Bubble: bu03 bu12 bu13 bu14 bu17 bu30
- Granite: gr03 gr12 gr13 gr14 gr17 gr29 gr30
- Marble: ma03 ma12 ma13 ma14 ma17 ma30
- Peach: pe03 pe12 pe13 pe14 pe17 pe29
- Pillow: pi03 pi12 pi13 pi14 pi17 pi28
- Steel: st03 st12 st13 st14 st17 st30

**Cut-outs that are wrong and need redoing:** pi12 ma30 st03 ma03 pe13 gr29 st14 gr03 gr17 ma13. Still to check: pe29 and pi17.

**Checked December 28:** the page still shows the original painting for all 37 cards, and `repaint.js` lists none of them. But `paint/ledger.json` has at least one finished repaint job for every one of the 37 (57 finished jobs), and the working game's `zones.js` and the masks were traced on those repaints, not on the originals. So the masks and those outlines don't fit the page. The page's own `zones.js` and the circles in `paintings.js` do. `test/zones.py` only draws the circles, so it passes either way. The repaints themselves aren't in this repo, except the before and after of `gr03`, `gr17`, `gr29` and `ma13`.

`notes/the_37_split.md` proposes which of the 37 take the repaint and which keep the page.

`cutouts_to_redo/st03.webp` is 186 bytes. It opens, at 2080 by 1664, and every pixel is black, so there's no cut-out in it.

## 12. What to do next

**Waiting on my answer:**
1. Do the seven "after" pictures go on the page?
2. Are the nine symbols right?

**Ready to build, nothing blocking:**
1. Bring up Peach's Commons and bring down Marble's, and cut the first-player edge.
2. The new card layout, with symbols, strengths and weaknesses.
3. Stories for the other 199 cards.
4. The new rules on screen: energy cards, joining, working together, the Hide family.
5. Move the trial into the working game once I've seen it.
6. For the 37: check each page, write each story, and make the sounds that aren't body sounds.

**Needs a price first:** new voice lines, and any painting.

**Parked by me:** the cutscene, my own card's art, Hard Power and The Merger.

## 13. What has been tested

| What | Result |
|---|---|
| Rules, December 27 | 5,000 random games, no errors |
| Trial rules, December 28 | 4,000 more random games, half with energy cards, no errors. Run `node stage5_trial/test/fuzz.js 2000 11`, and put `EN=1` in front to include energy cards |
| Opponent levels | Level 3 beats level 2 61 to 64% of the time (was 55%). Level 5 beats level 4 57% |
| Granite | Up from about 45% to about 48% against middling decks |
| Bubble | 48 to 49% on a big sample. An early 43% was too few games |
| Four full fights through the real buttons | Two at phone width, two on desktop. No errors, no sideways scroll |
| Mark-up page with the real live files | Clean at 360, 390, 412 and 1366 wide |
| Start, nine screens and five pop-ups | Clean at eight sizes |
| Saving | A fight comes back identical after a reload and after leaving. Two devices worked with a pretend account |
| Reduced motion | Nothing moves |

The fights ran with a stand-in for `bounce.js` that doesn't move anything.

**Not tested:** a real phone, my real account across two devices, any sound by ear, body movement, browsers without WebGL 2, and the face and voice buttons together with the movement.

## 14. Mistakes already made, so you don't repeat them

- The new face didn't show at first because the movement layer sat on top of it. The face layer has to be above `.jig`.
- The face row pushed the card out of view on phones. That's why it sits above the card there.
- "Seven card names are cut off" was a false alarm. Nothing needed changing.
- 360 card pictures look "missing" in the working copy. They aren't: they're on the page, and in `on_the_page/art/`.
- The title picture really was missing. The throne is now that picture.
- The first version of joining monsters was far too strong, at 6.5 joins a game. Simulate before you believe a number.

## 15. Money

- About $64 spent before December 27, by my count. The throne was about $0.56, charged once.
- The $0.80 I set aside for Strixa's back was never spent.
- Painting is on fal. Finished art sizes: 3200 by 2560 for wide cards, 2448 by 3264 for tall ones.
- If a paid job gets interrupted, look it up in the job history before running it again, so I'm not charged twice.

## 16. What's different in these copies

- The screenshots are saved as WebP, to fit. They were PNG.
- `paint/done.json` and `paint/done_before.json` held old private download links. They're removed here.
- Many scripts in `paint/` expect raw painting masters in `raw/` that aren't in this repo. The scripts are here for reference.

---

Start by telling me in a few lines what you understood, what you'd do first, and anything here that contradicts itself. Then wait for me.

# Booty Wars: what it is and what has happened

Written December 28, 2026, a little after midnight, Eastern time.

This is the plain account for anyone who opens the repo. [`START_HERE_PROMPT.md`](START_HERE_PROMPT.md) is the working brief for whoever picks the job up, and [`CARDS.md`](CARDS.md) has every card.

**How far back it goes:** everything from the morning of December 27 was written down as it happened. Anything earlier is pieced together from notes, saved marks and file dates, so it's thinner.

## In short

- A single-player trading card game for grown-ups. The joke is backsides, told with a completely straight face.
- 200 cards are written. 181 are painted and playable. 19 are new and have no painting.
- The rules work, and thousands of simulated games have run without an error. The screens have been played through on a computer. The game isn't finished, and it has never been released.
- What's online is a private page for marking up the paintings, one card at a time. The game itself has never been put on it.

## What the project is

### The world

King Osbert stood up from the Great Seat to stretch his legs and didn't come back. You were hired to reupholster it. You sat down to test the springs, and the Seat accepted you. By evening, five great houses had declared war.

Nobody in the game ever admits that anything is funny. Knights, duchesses, gondoliers, gargoyles and full moons are all treated with total respect. Every card carries one dry line, such as "Roosters no longer crow at the sun."

### The star

**Strixa, the First Dealer** is card 200. She invented the game because she was bored. She has four hands, a front and a back, seven expressions and 97 recorded voice lines. She considers being a card "a clerical error".

### How it plays

- You against the computer. 30 life each, 30-card decks, monsters, spells, traps, items and stadiums.
- You eat one card a turn to turn it into energy.
- Six types in two triangles. Peach beats Pillow, Pillow beats Bubble, Bubble beats Peach. Steel beats Granite, Granite beats Marble, Marble beats Steel.
- Monsters evolve, and some pairs fuse.
- 25 campaign battles in five chapters, twelve house rules, five opponent levels, packs to open and decks to build.

### How it's made

- Plain JavaScript with no framework and no build step. The rules have no drawing code in them, so thousands of games can be simulated from the command line.
- Paintings and voices were made with AI tools. The maker directed them card by card, by drawing on the pictures and pinning notes to them.
- It has to work on a phone 390 pixels wide, and on a desktop.

## What has happened

### Before December 27

- The rules, the 181 cards, the campaign, the screens and the opponents were built.
- All 181 cards got a painting: 30 for each of the six types, plus Strixa.
- The mark-up page was built, so each card could be flipped, touched, drawn on, and marked keep or change.
- Strixa's voice lines were recorded, and her faces were painted.

### The night of December 26 to 27

- Nine cards were marked up. One was a keep: Petragund, Mother of Ranges (`gr16`). Eight were changes, Strixa's back above all. Her front was "much more preferred".
- At 1:53 a.m. the maker decided that no single painting tool was good enough and that a combination was needed: one tool for the scene, one for the body, one for the face, joined by hand-made scripts. Repainting the whole deck that way was estimated at $155 to $200. It hasn't been done.
- A minute later he parked the slap and jiggle movement, because the deck probably needed repainting first.
- Trial repaints were made of a handful of cards, Strixa among them. The job ledger also has finished repaints for 37 more. They were never put on the page, and most aren't in this repo.
- A new movement file was written. It has never been run in a browser.
- A rule was fixed for the page: only the part you touch moves, and nothing moves by itself or when she's flipped.

### The morning of December 27

The work was split into nine stages. Three have been worked on so far, and one has two ideas parked in it.

**Stage 1, Strixa**
- A row of faces and three voice buttons (Played, Attacks, Defends) went on the page, and her 109-word story was written.
- Two problems turned up and were fixed. The new face was hidden under the movement layer, and on phones the face row pushed the card out of view.
- The page was last updated at 6:56 a.m. It hasn't changed since.
- Four full fights were played through the real buttons, two at phone width and two on desktop, with no errors. They used a stand-in that leaves out the body movement.

**Stage 2, the seven**
- Before and after pictures were gathered for seven cards: `gr03`, `gr17`, `gr29`, `ma13`, `ma16`, `pe16` and `pi16`.
- The after pictures are ready, and none of them is on the page. The maker hasn't said yet whether they go on the page.

**The title picture**
- It turned out to be missing. A throne was painted to be it, for about $0.56.

**Stage 5, the structure of the game**
- A third triangle of types, called Hide: Leather, Scale and Fur, with 19 new cards. That made 200.
- Energy cards, joining any two monsters, and bonuses for keeping several of one type in play.
- Nine rarity symbols, from a stool for Common to an owl for Strixa.
- All of it is in a separate trial copy. It has been simulated heavily, but none of it is on screen yet.
- The first version of joining was far too strong, at 6.5 joins a game. It's now about one every two games.

### Who did which part

The assistant on this stretch worked on the rules, screens, saving, layout, stories, tests and files. It didn't make the sexual paintings, and it didn't run or tune the body movement or the moans. The maker disagreed, then accepted it so the rest could move. That work is still open for someone else, and `notes/bounce_js_handover.md` was written for them.

### The night of December 27 to 28

- The first four of eight planned zip files were made, with everything important in them.
- The maker then asked for all of it to go in a public repo. That's this one. It went up between 12:13 and 12:21 a.m.
- All 401 files from the live page are here, and each one was checked against the page.
- Private ids and old download links were taken out first. The maker chose to leave in his saved marks and the working brief.
- The last four zips were dropped, since the repo covers them.

## Where it stands

| Part | State |
|---|---|
| Rules, 181 cards, campaign, opponents | Working |
| Screens, saving, packs, deck building | Working on a computer. Not tried on a real phone |
| Paintings for 181 cards | On the page. Many are due a repaint |
| Strixa's front, faces, three voice buttons | On the page |
| Strixa's back | Not settled |
| The seven repaints | Ready, waiting for a yes |
| Rarity symbols | Drawn, waiting for a yes |
| Third family, energy cards, joining, type bonuses | In the trial copy only |
| Paintings for the 19 new cards | Not started |
| New card layout, and stories for the other 199 cards | Not started |
| New movement file | Written, never run |
| Movement and sounds for 37 chosen cards | Not started |

**Known faults**
- With decks of Commons only, Peach wins 25% of the time and Marble 68%.
- Going first wins between 49% and 62%, depending on the decks.
- Ten of the movement cut-outs are wrong and have been set aside to redo.
- One of Strixa's lines says there are 180 other cards. In the trial there are 199.

**Never tested:** a real phone, one account across two devices, any sound by ear, and the body movement.

## What it has cost

About $64 before December 27, by a running count, plus about $0.56 for the throne.

## What comes next

1. Decide on the seven repaints and the nine symbols.
2. Fix the balance: Peach up, Marble down, less of an edge for going first.
3. Build the new card layout, then put the trial rules on screen.
4. Write the other 199 stories.
5. Move the trial into the working game.
6. Paint the 19 new cards, and settle Strixa's back.
7. Finish the movement and sound, then try it on a real phone.

Stages 3, 4, 6, 8 and 9 haven't been started or written up here. Parked for later: a cutscene, the maker's own card, and two deck styles called Hard Power and The Merger.

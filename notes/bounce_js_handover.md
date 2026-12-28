# bounce.js: what's untested and what a fixer needs to know

December 27, 2026. A status note only. Nobody has fixed or tuned anything here, and the new file has not been run.

## There are two versions

| | On the page (live) | In the game folder (new) |
|---|---|---|
| Zip folder | `on_the_page/ui/bounce.js` | `game_in_progress/site/ui/bounce.js` |
| Size | 446 lines, 57 KB | 330 lines, 48 KB |
| Physics | Built in | Moved out to `ui/flesh.js` |
| Run in a browser? | Yes, it's what the page uses | Never |
| December 27 fixes | Yes | **No** |

Don't copy the new file over the live one. The December 27 rule is that only the part you touch moves, and nothing moves by itself or when she's flipped. That rule has to be checked again in the new file.

## What the new file needs

- **Loaded before it:** `game/paintings.js`, `game/zones.js`, `game/bodies.js`, `game/films.js`, `game/voices.js`, `ui/util.js`, `ui/sound.js`, `ui/flesh.js`. `ui/strixa.js` comes after it. `site/index.html` already has this order.
- **The mark-up page doesn't have:** `bodies.js`, `films.js`, `flesh.js`, `strixa.js`, the new `sound.js`, the `sfx/` folder, the cut-outs in `art/m/` or `art/film/`. All of them have to go up together.
- **`zones.js` and `card.js` differ too.** The page and the game folder have different versions of both, so compare them before replacing either.
- **Names removed:** the new file no longer has the inner test hooks `piece, ease, rattle, strike, feel, INSIDE, N, EDGE, step`. Older tests that use them will fail.

## Likely collisions

1. **Two things draw her face.** `ui/her.js` (new today, on the page) lays faces over the card. The new `bounce.js` also changes her face when her film is loaded. Keep one.
2. **Two things run Played, Attacks and Defends.** `ui/her.js` does it on the page. `strixa.js` has its own version, `BW.Own.act`. Keep one, or both will talk.
3. **Layers.** The movement layer (`.jig`) has z-index 1. Her face is at 2, because at the default it was hidden underneath. That was today's bug.
4. **Her film may move by itself.** In the new file, `alive()` starts any painting that has a film, as well as those marked live. Strixa has both. Check that against the December 27 rule.

## Still waiting on something else

- **`sx01b`:** the back on the page and the back in the zip are different paintings. The back's touch areas (`PLACES` in `strixa.js`), its faces and its film were all fitted to the back in the zip, which isn't final. Redo them after the final painting, not before.
- **`BW.Own.onsay`, `turned()` and `leave()`** exist in `strixa.js`, but nothing on the page calls them.

## Never tested in the new file

- Loading in a browser at all
- Tap, hold and drag, flick and slap, by touch or mouse
- A real phone, including speed and heat
- Reduced motion (it should light up where touched and not move)
- No WebGL 2
- Several cards on screen at once, and cards leaving the screen mid-movement
- Her two films, and switching between front and back
- Debris, armor and scales
- Every sound by ear
- A full fight. Today's four fights used a stand-in with no movement, so they say nothing about this file

## Checked today, without running it

- The file has no syntax errors.
- All recordings that `bounce.js`, `strixa.js` and `sound.js` ask for by name are in `sfx/`.
- All 97 voice lines have a recording, and all 97 recordings have a line.

## Before running the tests

The test and paint scripts expect `/home/claude/booty/site/`, `/home/claude/booty/test/` and so on. The original zips unpack one folder deeper, to `/home/claude/booty/booty/`. 58 scripts have the shorter path written in, so move the files up a level or change the paths first. The browser tests also expect the game served at `http://127.0.0.1:8123/`, with `game/`, `ui/` and `art/` side by side.

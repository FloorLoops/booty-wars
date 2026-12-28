# Booty Wars

A comic single-player trading card game, played dead straight. The world takes seats, cushions, chairs and posture completely seriously.

> **Adult humor and suggestive cartoon art.** Every character is a fictional adult. There are no real people in it. Not for children, and not safe for work.

## What's here

| Folder | What it is |
|---|---|
| `on_the_page/` | The mark-up page as it is live, with its paintings |
| `game_in_progress/` | The working game: `game/` is rules and content, `site/` is screens, art and sound, `test/` is tests, `paint/` is picture tools |
| `stage5_trial/` | A trial of the next rules: a third family of types, energy cards, joining any two monsters, and 19 new cards |
| `seven_and_rares/`, `ready_seven/` | Repainted cards, before and after |
| `ASSET_AUDIT/` | One row for every picture file: pose, coverage, proportions, colors, line, conflicts |
| `symbols/`, `throne/`, `cutouts_to_redo/`, `screenshots/`, `notes/` | Rarity symbols, title art, cut-outs to fix, screenshots, notes |

- [`PROJECT_SUMMARY.md`](PROJECT_SUMMARY.md): what the project is, what has happened so far, and where it stands
- [`CARDS.md`](CARDS.md): all 200 cards
- [`START_HERE_PROMPT.md`](START_HERE_PROMPT.md): the full state of the project
- [`FILES.md`](FILES.md): what every file is

## Try the rules

It's plain JavaScript with no build step. The rules run in Node:

```
node game_in_progress/test/fuzz.js 200 7
node stage5_trial/test/fuzz.js 200 7
```

## Status

Unfinished. The game runs, and the movement code in `game_in_progress/site/ui/bounce.js` has never been run in a browser. 19 cards have no painting yet.

## Credits

Paintings and voices were made with AI tools. Fonts are Alegreya Sans and Grenze Gotisch, both under the SIL Open Font License 1.1. No license is given for anything else here.

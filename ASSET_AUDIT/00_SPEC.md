# ASSET AUDIT: SPEC

You are transcribing an existing art set into a structured spec. You are not reviewing, critiquing, or summarising. Transcribe.

Input: contact sheets with filenames rendered in-frame, plus full-size originals for key assets. Every filename encodes character, asset type, and index.

## Naming convention

- `[type][number].webp`, two letters and two digits: `pe` Peach, `bu` Bubble, `pi` Pillow, `st` Steel, `ma` Marble, `gr` Granite, `sx` Strixa. Example: `pe01`. The character is the card with that id in `CARDS.md`.
- Suffix after the number: `b` is the back view, `m` is a mask, `bm` is the mask for the back view.
- The folder gives the asset type: `art/` painting, `art/s/` small copy, `art/m/` body mask, `art/f/` face sheet, `cutouts_to_redo/` body mask set aside.
- `-before` and `-after` in `seven_and_rares/seven/` are two states of one repaint.

## Sheets

01 Peach, 02 Bubble, 03 Pillow, 04 Steel, 05 Marble, 06 Granite, 07 Strixa, frames, throne and ui, 08 the seven and the Rares, 09 small copies, 10 masks. The contact sheets are in `contact_sheets/`. In sheets 01 to 06 the numbered lines measure the lead figure: 0 and 10 are the two edges of the hips.

## How the numbers were taken

- `palette_hex` and `line`: measured by script on every file. Line gives the middle width and the widest 5%. Masks have `n/a` for line.
- `thigh:hip`: from the outlines stored in `game/zones.js` where one fits, otherwise read off the grid.
- `waist:hip`, `shoulder:hip` and bust: read off the grid by eye. Treat them as plus or minus 0.05.

## Rules

- One row per file. Every column filled on every row. No blank rows, no grouping, no "and similar".
- Not visible = `n/a`. Never a sentence in a cell.
- Describe geometry, not impression. Measurements and shapes, not mood.
- Describe what is on screen, including what is uncovered. Do not dress anything back up.
- If two files contradict each other, record both and log the conflict in `flags`.
- Work left to right, top to bottom.

Prohibited words: voluptuous, curvy, alluring, sultry, sensual, "feminine figure", "hourglass", "generous", "ample", "shapely", "eye-catching", "striking". Replace each with the actual dimension.

## Columns

`file | character | asset_type | framing | pose | body_read | coverage | garment_state | marks | palette_hex | line | shading | bg | flags`

- asset_type: full_body, turnaround, bust, expression, sprite, scene, prop, ui
- framing: full, 3/4, waist_up, bust, head, detail
- body_read: bust size, waist:hip delta, thigh volume, shoulder width, as proportion ratios, not words
- coverage: which regions are covered and which are bare, by name, top to bottom
- garment_state: worn, removed, partial, displaced, per garment, in order
- marks: tattoos, scars, piercings, tan lines, with location. `none` if none
- palette_hex: 3 dominant hexes, comma separated
- line: weight in px and style. shading: cel, soft, gradient, none. bg: transparent, flat, detailed
- flags: conflicts with prior spec, naming mismatches, cropping errors, duplicates. `-` if clean

## After each table

1. `Rows: N / Files received: N`
2. Files not processed, and why
3. Body regions that appear in the set but have no fixed parameter yet

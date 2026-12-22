# Tina World Systems

# Tina Crown — تاج تینا

**One star, standing alone: a program humans and AIs can both find their way in — and whose speed claims are only what was measured.**

Tina Crown is the solo flagship definition of Tina World Systems. It is not a new
language and it is not a record claim. It is one program built from the two
results Reality already judged on 2026-12-21:

1. **Tina Unified Address v0.6** — the address system, frozen.
2. **Tina Benchmark Fast** — the speed system, measured.

## The crown, piece by piece

| Piece | What it is | Evidence |
|---|---|---|
| Fixed color per part | One part, one color — page, code map, notes, teaching page | Color Code v1.2, tests 105/105 |
| Stable ID | Every part keeps a permanent ID (`elm_stop`, `txt_…`) that survives moves, edits, recoloring | Unified Address v0.6, tests 72/72 |
| Visual GPS | Normalized position + 9-region compass, measured live from the screen | Visual GPS v0.1 |
| Text GPS | Every text piece has an address; ambiguity is declared, never guessed | Text GPS v0.1 |
| AI manifest | Machine-readable map: ID, color, position, relations, screen-check result | Unified Address v0.6 |
| Honest speed | Same program, same tests, measured — slower results reported, not hidden | Benchmark Fast, below |

## What was actually tested

Unified Address v0.6 (commit `cf345adf32dafd166281e95821f20871322f7e88`) was
attacked in four independent review rounds and confirmed in a real browser at
1200px and 390px: 30/30 elements rendered, compass correct, screen check
agreed after moving elements, all 72 tests passed.

- Architecture: **PASS** (DOM sync only, not visual rendering)
- Stable identity: **PASS** (restart protection needs saved state)
- Spatial accuracy: **PASS** (unobstructed elements)
- Text mapping: **PASS** (DOM text only; source provenance UNKNOWN)
- Relationship integrity: **PASS** as honest labeling — meaning is not verified
- Change audit: **8 PASS, 8 FAIL** — code-function tracking, stylesheet/overlay
  changes, coordinated unauthorized edits, change reports, and restore are
  **not** covered, and are documented as such
- Human benefit: **UNKNOWN**
- AI benefit: **UNKNOWN** until the controlled A/B/C test against the
  accessibility tree is run
- Novelty: **UNKNOWN**

## Speed — measured, nothing more

From Tina Benchmark Fast (six fixed tasks, identical output hashes):

- Specialized version: **3.161 ms** — preserved, with its contract deviations
  documented (radix sort, direct transposed output, fixed-schema parsers)
- Fully contract-compliant, boundary- and crash-fixed version: **4.883 ms**
- Reference Rust on the same machine: about **17.2 ms**

**No new record is claimed here.** The gap between 3.161 ms and 4.883 ms is
the measured price of correctness, and it is reported, not hidden. Speed on
other machines, other inputs, or other tasks is UNKNOWN until measured there.

## The law of the crown

> Color is an address. Identity never depends on color or position alone.
> Ambiguity is declared, never guessed. A slower honest number beats a faster
> false one. Reality decides.

## Status

- Unified Address v0.6: **frozen, published, not deployed**
- Next step: A/B/C test — ordinary code vs. code + accessibility tree vs.
  code + Tina manifest, tasks written by a non-builder, winning margin fixed
  before the run, ground truth scored against what a person actually sees
- Tina Crown itself: **definition published; no new program claimed beyond the
  tested pieces above**

---

*تاج تینا: یک ستارهٔ تنها — برنامه‌ای که انسان و هوش مصنوعی هر دو در آن راهشان
را پیدا می‌کنند، و سرعتش فقط همان است که اندازه گرفته شده.*

**Tina World Systems Corporation** — Same Program → Same Features → Same Tests → Honest Numbers. Reality decides.

# The Shared Voice of Human & AI Code

## صدای مشترک کد انسان و هوش مصنوعی

### Tina Unified Address System v0.6

ARCHIVED / NOT DEPLOYED. **Features frozen** after review round 4.
Next step is not more internal tests: `ABC-TEST-PLAN.md` prepares
the A/B/C comparison (A ordinary code, B code + accessibility tree,
C code + Tina manifest) with the same model and non-builder tasks,
including stale, duplicate, lookalike, and covered cases. The test
has not been run. Benefit UNKNOWN until C beats B in controlled
measurement.

Every element and text piece gets a stable identity, a display
color, a **live-measured** position, and a source link. v0.5 only
relabels relationship evidence after review round 4: lexical
mentions are `referenced`, endpoint mappings found in a file/DOM
are `recorded`, and relationship evidence is never `verified`
because semantic kind/truth is not checked. v0.6 fixes the Claude
change-integrity deletion bug (audit 7 PASS / 9 FAIL): an item
deleted from the screen now disagrees after remeasuring, its
relations are invalidated, and no manifest spanning the deletion
reads `current`, and `identify()` on a screen-deleted item returns
`missing`, not `ok`. v0.6 is frozen here. Code changes are out of scope — no link to the
code that runs is stored or claimed (SPEC.md). Screen-check limits
are documented in SPEC.md.

## Run locally
Open `index.html` in any browser (no server, no dependencies).
Click a button or text piece; search by color, role, ID, or word;
try "Move Stop down", "Verify manifest vs screen", and download the
AI manifest (it carries its own screen-check result). Resize the
window — positions remeasure, IDs stay. Note: in a browser, seed
relations are `declared` (no file access to read the mapping);
under Node the system reads `demo-data.js` and labels them
`recorded`. Neither label proves the semantic relation kind.

## Tests
```
node tests/test_regression_final.js    # final identify/audit-label gap, 3/3
node tests/test_regression_deletion.js # Claude deletion bug, 7/7
node tests/test_regression_review4.js  # reviewer round-4 FAILs, 6/6
node tests/test_regression_review3.js  # reviewer round-3 FAILs, 10/10
node tests/test_regression_review2.js  # reviewer round-2 FAILs, 10/10
node tests/test_regression_review.js   # reviewer round-1 FAILs, 11/11
node tests/test_unified.js             # 25/25
```

## Files
- `unified.js` — connector layer (Identity / Visual / Text / Relations)
- `lib/visual-gps.js`, `lib/text-gps.js` — imported, not copied logic
- `demo-data.js` — 10 buttons + 20 text pieces + document content
  (no positions; citations quote exact char ranges)
- `index.html` — working demo, stable IDs rendered into the page
- `manifest.sample.json` — sample from a simulated 1200px measurement
  (includes screenCheck + document hashes)
- `SPEC.md` — architecture, review fixes, screen-check limits,
  PASS/FAIL/UNKNOWN, freeze
- `ABC-TEST-PLAN.md` — prepared, unrun A/B/C protocol vs the
  accessibility tree; benefit UNKNOWN
- `../tina-unified-address-original-v0.1/` — preserved v0.1, unchanged
  (included in the ZIP)

Original Tina Global Code v0.2 package is not included and was not
modified; `txt_`/`elm_` are experimental namespaces in this layer only.
Benefit UNKNOWN until controlled measurement. Reality decides.

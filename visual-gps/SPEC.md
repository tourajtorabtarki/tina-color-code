# Tina Visual GPS v0.1 — Specification & Report

Base commit preserved: `badf4e9fd1c8004c8af745505e118b322e7a5e9a`
Branch note: work prepared in `visual-gps/` folder; parent pushes (branch
creation not available through current push route — limitation recorded).

SCREEN ↔ COLOR ↔ STABLE ID ↔ POSITION ↔ AI MANIFEST

## Coordinate specification
- Each element: normalized `x, y, width, height` in 0..1 relative to its
  parent container, plus `center {x, y}`. Computed from real rendered rects
  (`getBoundingClientRect`) in the demo; from supplied rects in tests.
- Recalculated on layout change (`ResizeObserver` + window resize).

## Compass specification (deterministic)
Nine regions by center point in thirds of the parent:
`cx < 1/3` West column, `cx > 2/3` East column, else Center column;
same for `cy` with North/South. Exactly 1/3 or 2/3 falls in the Center
band. Compass is descriptive, never identity.

## Identity
Stable ID only. Survives color change, movement, resize, add/remove of
other elements. Duplicate ID registration and ID change are rejected.
Color/position are never the sole identifier.

## AI manifest
`manifest()` → JSON: system, version, `layoutRevision` (increments on
every register/update/remove/rect change), elements with id, name, color,
type, parentId, position, compass, and `sourceRef` distinguishing
`verified` (real ref) from `unavailable` (null, never fabricated).
Sample: `manifest.sample.json`. Demo can download the live manifest.

## AI identification
`identify({id|color|name|compass})` → `ok` (one match), `ambiguous`
(multiple, listed — never an arbitrary pick), or `not-found`.

## Reality Tests — results 2026-12-21
| Test | Result |
|---|---|
| 1 Movement (red upper→lower, ID/coords/compass) | PASS |
| 2 Resize desktop→mobile (IDs, recalc, manifest match) | PASS |
| 3 Duplicate colors (independent ID, ambiguous color query) | PASS |
| 4 AI identification (ok/ambiguous/not-found) | PASS |
| 5 Regression: 105 original + 34 demo + 39 new | PASS (178/178) |

Run: `node visual-gps/tests/test_visual_gps.js` (39/39),
`python3 tests/test_color_code.py` (105/105), demo tests 34/34.

## Status
- IMPLEMENTED/TESTED: stable identity, normalized coordinates, compass,
  responsive recalculation, AI manifest, ambiguous identification,
  10-control demo with real actions, move-red and duplicate-color actions.
- PLANNED (out of v0.1 scope): Z-layer/occlusion, spatial relations,
  multi-page tracking, image/chart parts, multi-language mapping.
- UNKNOWN: any speed/accuracy benefit for humans or AI — not measured;
  no speed claim made. Novelty/patentability UNKNOWN.

## Limitations
- Screenshots are layout renders generated from the same coordinate math
  (no browser available in the build environment); the live demo itself
  was not browser-tested here — UNKNOWN until opened on a device.
- Coordinates are parent-relative 2D only; no Z/occlusion in v0.1.
- Source refs in the demo point to its own element definitions; mapping
  to external codebases is not implemented.

Reality decides.

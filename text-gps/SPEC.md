# Tina Text GPS v0.1 — Spec, Inventory, Results

## 1. TinaCode inventory (STOP on dependent part)
Searched workspace (excluding hidden/session dirs) and plans catalog.
**TinaCode originals were NOT recovered** — catalog records: "اصل‌های TinaCode
پیدا نشد (فقط نام در سوابق؛ بازسازی STOP تا رسیدن اصل‌های کوپایلت)"
(`tina-plans-catalog/TINA-PLANS-CATALOG-FA.md`, Master Continuity entry).
No TinaCode spec, code, or TinaCode Reference contract exists in workspace.
**Therefore: stable ID ≠ TinaCode Reference; they were NOT merged.**
Any TinaCode-dependent integration is STOPPED until originals arrive.
This demo is independent and connects only to Color Address / Visual GPS.

## 2. Integration map with Color Address
Color Address: element = color + stable ID. Visual GPS adds position.
Text GPS: text piece = color role + stable ID + position + source.
Same laws: ID independent of color/position; ambiguity declared;
unknown stays UNKNOWN; never color alone (role name + label icon).

## 3. Color law (proposed, not official standard)
🟡 yellow = attention/important ★ · 🔴 red = warning ⚠ ·
🟢 green = verified ✓ · 🔵 blue = reference § · none = normal.
Every piece also carries role text + label; color is never sole carrier.

## 4. Data spec
Piece: `id` (stable, unique), `color`, `role`, `label`, `text`,
`source` {document,page,paragraph} or null→UNKNOWN,
`position` {document,page,paragraph,charRange,display{x,y 0..1},readingOrder},
`relatedElement` (verified mapping or null), `history` (moved/edited).
ID survives move and edit (tested).

## 5. Demo
20 pieces: duplicate colors, important/normal, one moved (txt-007),
one edited (txt-011), sources doc-plan/manual/bank/device/post/home/map/travel,
one unknown source (txt-020). Queries: yellow important → ambiguous
(declared, no arbitrary pick); warning at bottom → txt-019;
source lookup; related element verified vs unavailable.

## 6. A/B/C measurement (machine steps only)
A plain scan / B color scan / C GPS query, pieces inspected:
deadline task 12 / 3 / found-direct; bottom warning 19 / 4 / found-direct;
payment source 5 / 1 / found-direct. (`tests/abc_measure.js`)
**Human time/accuracy: UNKNOWN — not measured. No speed claim.**

## 7. Tests
Text GPS 13/13 PASS · Visual GPS 39/39 PASS · Color Code 105/105 PASS.
No regression.

## 8. Verdict
| Item | Verdict |
|---|---|
| Unique stable IDs, survive move/edit | PASS |
| Positions correct in manifest | PASS |
| Source traceability, UNKNOWN preserved | PASS |
| Duplicate color not mis-selected (ambiguity declared) | PASS |
| Existing tests unbroken | PASS |
| TinaCode integration | STOPPED — spec missing |
| Human/AI speed or accuracy gain | UNKNOWN |
| Novelty / patentability | UNKNOWN |

Commit hash: assigned on publish by parent. Reality decides.

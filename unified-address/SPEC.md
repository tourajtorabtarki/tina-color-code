# The Shared Voice of Human & AI Code

## صدای مشترک کد انسان و هوش مصنوعی

### Tina Unified Address System v0.6 — Specification

Status: **ARCHIVED / NOT DEPLOYED**. **Features frozen** (review
round 4). Benefit: **UNKNOWN** — no controlled human/AI comparison
run. `ABC-TEST-PLAN.md` prepares, but does not run, the A/B/C test:
same model/tasks — (A) ordinary code, (B) code + accessibility tree,
(C) code + Tina manifest. C must beat B, not just A. More internal
tests will not answer that question.

## Review history
- v0.1 FAILED round 1: typed-in positions, compass wrong 26/30,
  "Move Stop" moved 0px, stale verified relations/sources,
  unchecked verification, stale manifests current, ID reuse.
  Preserved unchanged in `tina-unified-address-original-v0.1/`
  (included in the ZIP).
- v0.2 fixed round 1 (0/11 → 11/11), FAILED round 2: page did not
  run as shipped (0/30 rendered); label/color/text drift passed
  "agree"; hidden reported live; `check:()=>true` proofs;
  hand-written verified relations; unvalidated sources; manifest
  hash not covering tombstones/viewport.
- v0.3 fixed round 2 (0/10 → 10/10), FAILED round 3 (real browser:
  loads, 30/30, compass correct, Stop moves): **"verified" did not
  mean true** — authored-mapping citing `no-such-file` accepted;
  "Stopwatch" text verified as warning about Stop; appended text
  still "agree"; manifest "current" while screen check disagreed;
  inline background change unnoticed; transparent/off-screen live;
  made-up document registered then cited.
- v0.4: each round-3 failure became a regression test FIRST
  (`tests/test_regression_review3.js`, **0/10 on v0.3**), then fixed
  (**10/10**). Round-2 tests S6/S9/S10 updated to the stricter
  semantics (declared vs assessed; content documents; deleted but
  still on screen = disagree) — none weakened.
- Review round 4 (real browser): architecture **PASS for DOM sync
  only**, stable identity/spatial/text mapping/regression PASS with
  stated limits; relationship integrity **FAIL** because "verified"
  still overstated semantic truth ("Please stop by the office" as
  warns-about Stop; a `forbids` relation from an endpoint-only
  mapping). Human/AI benefit and novelty UNKNOWN.
- v0.5: relabeling and documentation only, no new features. Round-4
  regression was written first (**0/6 on v0.4**, then **6/6**).
  Relationship evidence is never `verified`: lexical mentions are
  `referenced`, endpoint mappings found in a file/DOM are `recorded`,
  unread/unfound mappings are `declared`, and unassessed relations
  are `unassessed`. Every assessed proof records
  `semanticKindChecked: false`.
- Claude change-integrity audit of v0.5: **7 PASS / 9 FAIL /
  0 UNKNOWN**, including a deletion bug the earlier rounds missed:
  text/button deleted from the screen could still read `agree` and
  the manifest `current` after remeasuring, because
  `verifyAgainstDom()` only reported a missing registered item
  while it still held a stored position and `measureAll()` clears
  that position. That changed the DOM-sync verdict to FAIL.
- v0.6 fixes the deletion bug only (features otherwise frozen).
  Deletion regression was written first
  (`tests/test_regression_deletion.js`, **1/7 on v0.5**, then
  **7/7**): `verifyAgainstDom()` reports **any** registered item
  missing from the page, even after its position has been cleared;
  `measureAll()` invalidates relations touching a missing item
  (they stay invalidated if the element returns, until reassessed);
  a missing item's manifest evidence is `UNKNOWN`, its
  `screenCheck` disagrees, and no manifest spanning the deletion
  reads `current`. Final v0.6 reviewer gap, same freeze:
  `identify()` by ID for a screen-deleted item returns `missing`,
  not `ok` (final regression written first, **0/3**, then **3/3**);
  `CHANGE-INTEGRITY-AUDIT.md` is labeled historical v0.5 — its
  `PARTIAL` grades are excluded by the PASS/FAIL/UNKNOWN rule and
  must not be mixed with Claude's audit. **v0.6 is frozen here**;
  next is the A/B/C test, not another review round.

## What it connects (nothing rebuilt)
- **Tina Global Code v0.2 Candidate** (original untouched): ID
  grammar, non-reuse, resolver honesty. Not included in this package.
- **Tina Color Code**: fixed color + label + stable ID, never color alone.
- **Tina Visual GPS v0.1** — imported (`lib/visual-gps.js`).
- **Tina Text GPS v0.1** — imported (`lib/text-gps.js`): color roles.

## Connector layer (`unified.js`)
1. **Identity** — experimental `txt_`/`elm_` namespaces, only here;
   duplicate/removed IDs rejected; ID cannot change; tombstones
   export/restore across restarts. `register`/`update` whitelist
   caller fields; relations, evidence, position, sourceStatus,
   label/role, revision, history are system-owned.
2. **Visual Address** — stable IDs rendered into the page;
   positions MEASURED live via `getBoundingClientRect`, normalized
   by Visual GPS; Resize/Mutation observers remeasure. Hidden,
   **transparent** (opacity 0 / transparent text), and **fully
   off-screen** elements report `positionSource` accordingly,
   `visible: false`, no position, evidence UNKNOWN — never live.
   Partially off-screen but visible elements stay live-measured.
3. **Screen verification** — `verifyAgainstDom()` compares position
   AND **exact** on-screen text (appended/prepended words disagree)
   AND color (class + `data-tina-color` + **inline
   background/border color**, canonicalized by name/hex/rgb) AND
   visibility state, without updating state. Any registered item
   **missing from the page** disagrees, even after `measureAll()`
   cleared its stored position; measuring also invalidates
   relations touching a missing item. This is **DOM/page-
   structure sync, not proof of what is visually rendered**; see
   "Screen-check limits" below.
4. **Text Address** — documents register ONLY with verifiable
   content: the system hashes it, derives pages (form-feed) and
   paragraphs (blank-line), and rejects caller hash/length/page
   claims that disagree. A citation's char range must lie on the
   cited page/paragraph and **quote the registered text exactly**.
   Same document ID with different content is rejected. Provenance
   remains `declared`/UNKNOWN — content proves the document exists
   here, not where it came from. Unknown source stays UNKNOWN;
   editing text invalidates the old range until re-cited.
5. **Relationship Mapping** — relations start `unassessed`.
   Relationship evidence is **never `verified`**, because these
   checks do not establish semantic truth or the claimed relation
   kind. `assessRelation()` (legacy alias `verifyRelation()`) only
   assigns the narrow label actually checked:
   - `content-reference` → **`referenced`**: an exact-token lexical
     mention of the target name/ID exists. "Please stop by the
     office" references Stop; it does not establish `warns-about`.
   - `authored-mapping` → **`recorded`** only if the system reads
     the cited package-local file itself (Node; path traversal
     outside the package refused) and finds the endpoint mapping
     declared in it (`RELATIONS from->to` line or
     `["from","to",...]` tuple). The relation kind is not checked:
     a file recording `explains` does not establish `forbids`.
     Nonexistent file, absent mapping, or browser (no file access)
     → evidence **`declared`**.
   - `dom-link` → **`recorded`**: the endpoint link is recorded in
     the DOM and read by the system; its kind is not checked.
   Every assessed proof carries `semanticKindChecked: false`.
   Caller `check()` functions and caller-supplied proof content are
   rejected. Editing/deleting an endpoint invalidates referenced,
   recorded, and declared relations.
6. **Manifest** — generated from live state; **runs the screen
   check and carries `screenCheck` (status + mismatches) inside
   itself**, plus document summaries (hash, length, pages;
   provenance UNKNOWN). Content hash covers the whole body. A
   manifest whose screen check disagrees is never `current`
   (`checkManifest` → `disagree`), and pre-drift manifests stop
   being current once the screen drifts. Altered → `tampered`,
   foreign → `foreign`, superseded → `stale`.

## Demo
10 buttons + 20 text pieces (`index.html`), search, real DOM
"Move Stop down", "Verify manifest vs screen", downloadable
manifest with screen check. Seed documents carry real content;
seed relations are `recorded` under Node (file readable) and stay
`declared` in a browser; neither label proves their semantic kind. Browser-equivalent load test simulates
window globals and script order (round-2 S1).

## Tests (2026-12-21, this machine; no headless browser available —
DOM-simulation harness with the same interface bindDom uses live;
reviewer separately confirmed v0.3/v0.4 load/render/compass in a
real browser; v0.6 real-browser run UNKNOWN)
- Final regression: **3/3 PASS** (0/3 against v0.6 as shipped)
- Deletion regression: **7/7 PASS** (1/7 against v0.5)
- Review round-4 regression: **6/6 PASS** (0/6 against v0.4)
- Review round-3 regression: **10/10 PASS** (0/10 against v0.3)
- Review round-2 regression: **10/10 PASS**
- Review round-1 regression: **11/11 PASS**
- Unified: **25/25 PASS**
- Regression: Color Code 105/105, Visual GPS 39/39, Text GPS 13/13
- Measured compass correct 30/30 at simulated 1200px and 390px

## PASS / FAIL / UNKNOWN
- Live measurement, exact-text/inline-color/visibility drift
  detection, transparent/off-screen flagging, honest relationship
  labels (`referenced`/`recorded`/`declared`, never relationship
  `verified`), exact-token references, content-registered documents
  with exact-quote citations, manifest screen check, tombstones,
  imports: **PASS** for the narrow claims stated (DOM simulation;
  v0.6 real-browser/phone **UNKNOWN**)
- Code changes (function change/move/delete/shared): **FAIL**,
  out of scope — see "Code changes are out of scope" above. The
  remaining Claude audit FAILs (stylesheet recolor, unauthorized
  screen+registry change, what-changed report, restore) are
  likewise documented limits, not fixed here.
- Semantic relationship truth/kind: **UNKNOWN / not claimed**.
  `referenced` and `recorded` deliberately do not establish it.
- Human/AI benefit A/B/C vs accessibility tree: **UNKNOWN** —
  the frozen next test; no claim.
- Novelty vs DOM IDs / accessibility tree / Playwright locators /
  source maps: **UNKNOWN**; pieces overlap, combination unproven.
- TinaCode original identity vs Global Code: **UNKNOWN**.
- Document/relation provenance beyond system checks: **UNKNOWN**
  (`declared`), by design.

## Screen-check limits

`verifyAgainstDom()` checks registered DOM elements against the
registry. It is **DOM sync, not visual-render verification**. In
particular, `agree` does **not** rule out:

- a **stylesheet** changing an element's rendered color or adding
  **generated content** such as `::after` text (for example
  "DELETE ALL") that is not in DOM `textContent`;
- a **parent made transparent** or otherwise visually suppressing a
  child whose own DOM/inline state still looks live;
- an **overlay covering** the element, so it is present and measured
  but not actually visible or clickable;
- a second **lookalike** control with the same label/color
  **without a Tina ID**; unregistered lookalikes are outside the
  registry check;
- other rendered differences caused by CSS, fonts, clipping,
  stacking, animation, or browser compositing that are not captured
  by the checked DOM text/color/visibility/position fields.

Source checking has a separate limit: demo documents are built from
the same strings that cite them, so an exact quote proves internal
consistency with registered content, not external origin.
**Source provenance remains UNKNOWN** unless independently established.

## Code changes are out of scope

**Code changes are out of scope.** Tina stores an action
description (such as "stops"), with **no link to the code** that
runs and no file/line code links in the manifest. The Claude
change-integrity audit therefore scored these **FAIL**, and they
remain FAIL — documented, not claimed:

- **Function change** — new click behavior still reads `agree`.
- **Function move** (function moved to another file) — no code
  location is tracked, so the move is invisible.
- **Function delete** (deleted function) — the old action
  description remains and can read `current`.
- **Shared function** — one function shared by several buttons is
  not represented; its dependents are not identified.

Treating that link as real would be new work (a verified
element→code mapping), not a small fix. Until then, no
code-change detection, code tracking, or code-search speedup is
claimed.

## Limits
Experimental namespaces are proposals, not registered; no new
language/compiler/database/cloud/3D; no external service connected;
manifest has no file/line code links yet, so no code-search speedup
is claimed. Authored-mapping recording needs Node file access;
browser relations stay declared. Relationship labels never prove
semantic truth. ARCHIVED / NOT DEPLOYED.

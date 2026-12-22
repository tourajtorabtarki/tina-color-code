"use strict";
/* Regression tests for the independent review FAILs (2026-12-21).
   Each test encodes a failure the reviewer reproduced against v0.1.
   Written FIRST, run against v0.1 (all must fail), then fixed. */
const U = require("../unified.js");
const { seed } = require("../demo-data.js");
let pass = 0, fail = 0; const results = [];
function t(name, fn) { try { fn(); pass++; results.push("PASS  " + name); }
  catch (e) { fail++; results.push("FAIL  " + name + " :: " + e.message); } }
function eq(a, b, m) { if (a !== b) throw new Error((m || "") + " expected " + b + " got " + a); }
function ok(v, m) { if (!v) throw new Error(m || "not ok"); }

/* Minimal fake DOM with the same interface bindDom uses in a browser:
   root.querySelectorAll('[data-tina-id]'), el.dataset.tinaId,
   el.getBoundingClientRect(), root.getBoundingClientRect(). */
function fakeDom(sys, pageW) {
  const els = sys.all().map((e) => ({ dataset: { tinaId: e.id, tinaColor: e.color },
    className: e.type === "text" ? "piece " + e.color : e.color,
    textContent: e.type === "text" ? e.label + " — " + e.text + " " + e.id
                                   : e.label.split(" ")[0] + " " + e.name,
    style: {}, hidden: false, _rect: null,
    getAttribute(k) { return k === "data-tina-color" ? this.dataset.tinaColor : null; },
    getBoundingClientRect() { return this._rect; } }));
  const root = { _els: els, _page: null,
    querySelectorAll(sel) { eq(sel, "[data-tina-id]"); return els.filter(e => e._rect); },
    getBoundingClientRect() { return this._page; } };
  layout(root, pageW);
  return root;
}
/* Deterministic layout: buttons in a wrapping row, texts stacked below.
   Rects depend on page width, like a real browser reflow. */
function layout(root, pageW) {
  const perRow = pageW >= 800 ? 5 : 2, bw = pageW / perRow, bh = 60;
  let y = 80, col = 0;
  root._els.forEach((el, i) => {
    if (i < 10) { el._rect = { x: col * bw, y, width: bw - 8, height: bh };
      if (++col === perRow) { col = 0; y += bh + 8; } }
    else { if (i === 10) y += bh + 40;
      el._rect = { x: 0, y, width: pageW - 16, height: 34 }; y += 40; }
  });
  root._page = { x: 0, y: 0, width: pageW, height: y + 200 };
}

t("R8 unified imports Visual GPS + Text GPS (no own copies)", () => {
  const VG = require("../lib/visual-gps.js"), TG = require("../lib/text-gps.js");
  ok(U.VisualGPS === VG, "VisualGPS not imported");
  ok(U.TextGPS === TG, "TextGPS not imported");
  ok(U.compass === VG.compass && U.normalize === VG.normalize, "own compass/normalize copy");
});

t("R1 seed has NO hardcoded positions (unmeasured until bound)", () => {
  const sys = seed(U.createSystem());
  ok(sys.all().every(e => !e.position), "seed supplied positions");
});

t("R1 measured compass correct 30/30 at 1200px and 390px", () => {
  const sys = seed(U.createSystem());
  for (const w of [1200, 390]) {
    const root = fakeDom(sys, w);
    sys.bindDom(root); sys.measureAll();
    let wrong = 0;
    for (const el of root._els) {
      const r = el._rect, p = root._page;
      const cx = (r.x + r.width / 2) / p.width, cy = (r.y + r.height / 2) / p.height;
      if (sys.get(el.dataset.tinaId).position.compass !== U.compass(cx, cy)) wrong++;
    }
    eq(wrong, 0, "wrong compass at " + w + "px:");
  }
});

t("R2 move actually moves: rect + compass change, ID stable", () => {
  const sys = seed(U.createSystem());
  const root = fakeDom(sys, 1200); sys.bindDom(root); sys.measureAll();
  const before = sys.get("elm_stop").position;
  const el = root._els.find(e => e.dataset.tinaId === "elm_stop");
  el._rect = { x: 0, y: root._page.height - 80, width: 200, height: 60 }; // DOM moved down
  sys.measureAll();
  const after = sys.get("elm_stop").position;
  ok(after.center.y > before.center.y + 0.3, "measured y did not move down");
  ok(after.compass.startsWith("South"), "compass not South: " + after.compass);
  eq(sys.get("elm_stop").id, "elm_stop");
});

t("R9 manifest/screen disagreement is detected (drift fails loudly)", () => {
  const sys = seed(U.createSystem());
  const root = fakeDom(sys, 1200); sys.bindDom(root); sys.measureAll();
  eq(sys.verifyAgainstDom().status, "agree");
  const el = root._els.find(e => e.dataset.tinaId === "elm_play");
  el._rect = { x: 900, y: root._page.height - 90, width: 200, height: 60 }; // silent drift
  const v = sys.verifyAgainstDom();
  eq(v.status, "disagree"); ok(v.mismatches.some(m => m.id === "elm_play"));
  sys.measureAll(); eq(sys.verifyAgainstDom().status, "agree");
});

t("R3 deleting Stop invalidates recorded relation pointing to it", () => {
  const sys = seed(U.createSystem());
  ok(sys.get("txt_019").relations.some(r => r.to === "elm_stop" && r.evidence === "recorded"));
  sys.remove("elm_stop");
  const rel = sys.get("txt_019").relations.find(r => r.to === "elm_stop");
  ok(rel.evidence !== "verified", "relation still recorded after delete");
  eq(rel.evidence, "invalidated");
});

t("R4 text edit invalidates char range, source evidence, relations", () => {
  const sys = seed(U.createSystem());
  sys.update("txt_019", { text: "Warning: completely different text now." });
  const rec = sys.get("txt_019");
  ok(!rec.source || rec.source.charEnd == null || rec.sourceStatus === "stale-after-edit",
     "old char range kept as current");
  eq(sys.sourceOf("txt_019").status, "UNKNOWN");
  ok(rec.relations.every(r => r.evidence !== "verified"), "relation still assessed after edit");
  const m = sys.manifest().elements.find(e => e.stableId === "txt_019");
  eq(m.evidence, "UNKNOWN");
});

t("R5 arbitrary link cannot be marked assessed without proof", () => {
  const sys = seed(U.createSystem());
  const r = sys.relate("txt_001", "elm_home", "made-up", "verified");
  const rel = sys.get("txt_001").relations.find(x => x.to === "elm_home");
  ok(rel.evidence !== "verified", "unchecked assessed link accepted");
  let threw = false;
  try { sys.verifyRelation("txt_001", "elm_home", null); } catch (e) { threw = true; }
  ok(threw || sys.get("txt_001").relations.find(x => x.to === "elm_home").evidence !== "verified",
     "verifyRelation without proof succeeded");
  /* Round 2: arbitrary check() no longer accepted; named,
     endpoint-bound evidence the system checks itself. */
  sys.verifyRelation("txt_001", "elm_home",
    { method: "authored-mapping", ref: "test_regression_review.js RELATIONS txt_001->elm_home" });
  eq(sys.get("txt_001").relations.find(x => x.to === "elm_home").evidence, "recorded");
  sys.update("elm_home", { name: "Renamed" }); // endpoint content change
  ok(sys.get("txt_001").relations.find(x => x.to === "elm_home").evidence !== "verified",
     "recorded evidence survived endpoint rename");
});

t("R6 stale/foreign/tampered manifest never marked current", () => {
  const a = seed(U.createSystem()), b = seed(U.createSystem());
  const ma = a.manifest();
  eq(a.checkManifest(ma).status, "current");
  ok(b.checkManifest(ma).status !== "current", "foreign manifest (same revision) current");
  const tampered = JSON.parse(JSON.stringify(ma));
  tampered.elements[0].color = "red";
  ok(a.checkManifest(tampered).status !== "current", "tampered manifest current");
  const copy = a.get("elm_play"); copy.color = "red"; copy.position = { compass: "South" };
  eq(a.get("elm_play").color, "green", "direct edit mutated registry");
  eq(a.checkManifest(ma).status, "current", "manifest stale after no-op copy edit");
});

t("R7 removed ID cannot be reused after restart (export/restore)", () => {
  const a = seed(U.createSystem()); a.remove("elm_help");
  const state = a.exportState();
  const b = U.createSystem({ restore: state }); seed(b, { skipExisting: true });
  let threw = false;
  try { b.register({ id: "elm_help", type: "element", color: "red", name: "Help2" }); }
  catch (e) { threw = true; }
  ok(threw, "removed ID reused after restart");
});

t("R10 resize reflow: IDs stable, positions remeasured", () => {
  const sys = seed(U.createSystem());
  const root = fakeDom(sys, 1200); sys.bindDom(root); sys.measureAll();
  const ids = sys.all().map(e => e.id).join();
  layout(root, 390); sys.measureAll();
  eq(sys.all().map(e => e.id).join(), ids);
  const el = root._els.find(e => e.dataset.tinaId === "elm_home");
  const cx = (el._rect.x + el._rect.width / 2) / root._page.width;
  const cy = (el._rect.y + el._rect.height / 2) / root._page.height;
  eq(sys.get("elm_home").position.compass, U.compass(cx, cy));
});

console.log(results.join("\n"));
console.log(`\nReview regression: ${pass}/${pass + fail} PASS`);
process.exit(fail ? 1 : 0);

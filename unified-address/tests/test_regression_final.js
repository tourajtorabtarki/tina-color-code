"use strict";
/* Final v0.6 reviewer gap (2026-12-21): identify() by ID for an
   item deleted from the screen returned status "ok" (the record
   said missing-from-dom, but an AI checking only status could miss
   it). It must return "missing". Also CHANGE-INTEGRITY-AUDIT.md is
   a separate historical v0.5 audit using PARTIAL grades, which the
   PASS/FAIL/UNKNOWN rule excludes; it must be labeled historical
   so its result is not mixed with Claude's audit.
   Written FIRST against v0.6 as shipped (must fail), then fixed. */
const fs = require("fs");
const path = require("path");
const U = require("../unified.js");
const { seed } = require("../demo-data.js");
let pass = 0, fail = 0; const results = [];
function t(name, fn) { try { fn(); pass++; results.push("PASS  " + name); }
  catch (e) { fail++; results.push("FAIL  " + name + " :: " + e.message); } }
function eq(a, b, m) { if (a !== b) throw new Error((m || "") + " expected " + b + " got " + a); }
function ok(v, m) { if (!v) throw new Error(m || "not ok"); }

/* Fake DOM like the real render (same harness as deletion tests). */
function fakeDom(sys, pageW) {
  const els = sys.all().map(e => ({
    dataset: { tinaId: e.id, tinaColor: e.color },
    className: e.type === "text" ? "piece " + e.color : e.color,
    textContent: e.type === "text"
      ? e.label + " — " + e.text + " " + e.id
      : e.label.split(" ")[0] + " " + e.name,
    style: {}, hidden: false, _rect: null,
    getAttribute(k) { return k === "data-tina-color" ? this.dataset.tinaColor : null; },
    getBoundingClientRect() { return this._rect; } }));
  const root = { _els: els, _page: null,
    querySelectorAll(sel) { eq(sel, "[data-tina-id]"); return els.filter(e => e._rect); },
    getBoundingClientRect() { return this._page; } };
  const perRow = pageW >= 800 ? 5 : 2, bw = pageW / perRow, bh = 60;
  let y = 80, col = 0;
  els.forEach((el, i) => {
    if (i < 10) { el._rect = { x: col * bw, y, width: bw - 8, height: bh };
      if (++col === perRow) { col = 0; y += bh + 8; } }
    else { if (i === 10) y += bh + 40;
      el._rect = { x: 0, y, width: pageW - 16, height: 34 }; y += 40; }
  });
  root._page = { x: 0, y: 0, width: pageW, height: y + 200 };
  return root;
}
function bound() { const sys = seed(U.createSystem());
  const root = fakeDom(sys, 1200); sys.bindDom(root); sys.measureAll();
  eq(sys.verifyAgainstDom().status, "agree", "baseline must agree:"); return { sys, root }; }
function deleteFromPage(root, id) {
  const i = root._els.findIndex(e => e.dataset.tinaId === id);
  ok(i >= 0, id + " not on page to delete");
  return root._els.splice(i, 1)[0];
}

t("F1 identify deleted button by ID returns missing, not ok", () => {
  const { sys, root } = bound();
  eq(sys.identify({ id: "elm_stop" }).status, "ok", "baseline present:");
  deleteFromPage(root, "elm_stop");
  sys.measureAll();
  const r = sys.identify({ id: "elm_stop" });
  eq(r.status, "missing", "deleted button identify status:");
  eq(r.element.id, "elm_stop");
  eq(r.element.positionSource, "missing-from-dom");
  eq(r.element.visible, false);
});

t("F2 identify deleted text by ID returns missing; return restores ok", () => {
  const { sys, root } = bound();
  const el = deleteFromPage(root, "txt_019");
  sys.measureAll();
  const r = sys.identify({ id: "txt_019" });
  eq(r.status, "missing", "deleted text identify status:");
  eq(r.element.positionSource, "missing-from-dom");
  root._els.push(el);
  sys.measureAll();
  eq(sys.identify({ id: "txt_019" }).status, "ok",
     "returned text still not ok:");
  eq(sys.identify({ id: "elm_nope" }).status, "not-found",
     "unknown ID must stay not-found:");
});

t("F3 CHANGE-INTEGRITY-AUDIT.md labeled historical v0.5, PARTIAL excluded", () => {
  const audit = fs.readFileSync(
    path.join(__dirname, "..", "CHANGE-INTEGRITY-AUDIT.md"), "utf8");
  const head = audit.slice(0, 1200);
  ok(/historical/i.test(head), "audit head not labeled historical");
  ok(/v0\.5/.test(head), "audit head does not name v0.5");
  ok(/PARTIAL/.test(head) && /PASS\s*\/\s*FAIL\s*\/\s*UNKNOWN/.test(head) &&
     /exclud/i.test(head),
     "audit head does not state PARTIAL grades are excluded by PASS/FAIL/UNKNOWN");
  ok(/Claude/i.test(head) && /not/i.test(head),
     "audit head does not distinguish it from Claude's audit");
});

console.log(results.join("\n"));
console.log(`\nFinal regression: ${pass}/${pass + fail} PASS`);
process.exit(fail ? 1 : 0);

"use strict";
/* Regression tests for Claude change-integrity audit (2026-12-21):
   7 PASS / 9 FAIL. Deletion bug: text/button deleted from the screen
   could still read "agree" and manifest "current" after remeasuring,
   because verifyAgainstDom only reported a missing registered item
   while it still held a stored position — and measureAll() clears
   that position. Relations to the vanished item also stayed live.
   Written FIRST against v0.5 (must fail), then fixed.
   Also: code changes (function change/move/delete/shared) are FAIL
   and out of scope — SPEC must say so, with no code-link claim. */
const fs = require("fs");
const path = require("path");
const U = require("../unified.js");
const { seed } = require("../demo-data.js");
let pass = 0, fail = 0; const results = [];
function t(name, fn) { try { fn(); pass++; results.push("PASS  " + name); }
  catch (e) { fail++; results.push("FAIL  " + name + " :: " + e.message); } }
function eq(a, b, m) { if (a !== b) throw new Error((m || "") + " expected " + b + " got " + a); }
function ok(v, m) { if (!v) throw new Error(m || "not ok"); }

/* Fake DOM like the real render (same harness as rounds 2-3).
   Deleting an element removes it from the page entirely, so
   querySelectorAll no longer returns it. */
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
const find = (root, id) => root._els.find(e => e.dataset.tinaId === id);
function deleteFromPage(root, id) {
  const i = root._els.findIndex(e => e.dataset.tinaId === id);
  ok(i >= 0, id + " not on page to delete");
  return root._els.splice(i, 1)[0];
}
const relOf = (sys, from, to) => sys.get(from).relations.find(r => r.to === to);

t("D1 button deleted, remeasured: verify disagrees, manifest not current", () => {
  const { sys, root } = bound();
  const m0 = sys.manifest();
  eq(sys.checkManifest(m0).status, "current", "baseline manifest:");
  deleteFromPage(root, "elm_stop");
  sys.measureAll(); /* clears stored position: the old bug's trigger */
  eq(sys.get("elm_stop").position, null, "deleted button kept position:");
  const v = sys.verifyAgainstDom();
  eq(v.status, "disagree", "deleted button passed agree after remeasure:");
  ok(v.mismatches.some(m => m.id === "elm_stop" && /missing/.test(m.reason)),
     "elm_stop missing not reported: " + JSON.stringify(v.mismatches));
  const m1 = sys.manifest();
  eq(m1.screenCheck.status, "disagree", "manifest carries agree after deletion:");
  ok(sys.checkManifest(m1).status !== "current",
     "post-deletion manifest read current");
  ok(sys.checkManifest(m0).status !== "current",
     "pre-deletion manifest still current after deletion");
  const el = m1.elements.find(e => e.stableId === "elm_stop");
  eq(el.position, null); eq(el.visible, false);
  eq(el.evidence, "UNKNOWN", "deleted button evidence not UNKNOWN:");
});

t("D2 text deleted, remeasured: verify disagrees, manifest not current", () => {
  const { sys, root } = bound();
  const m0 = sys.manifest();
  eq(sys.checkManifest(m0).status, "current", "baseline manifest:");
  deleteFromPage(root, "txt_019");
  sys.measureAll();
  const v = sys.verifyAgainstDom();
  eq(v.status, "disagree", "deleted text passed agree after remeasure:");
  ok(v.mismatches.some(m => m.id === "txt_019" && /missing/.test(m.reason)),
     "txt_019 missing not reported: " + JSON.stringify(v.mismatches));
  const m1 = sys.manifest();
  eq(m1.screenCheck.status, "disagree", "manifest carries agree after text deletion:");
  ok(sys.checkManifest(m1).status !== "current",
     "post-deletion manifest read current");
  ok(sys.checkManifest(m0).status !== "current",
     "pre-deletion manifest still current after text deletion");
  const el = m1.elements.find(e => e.stableId === "txt_019");
  eq(el.position, null); eq(el.visible, false);
  eq(el.evidence, "UNKNOWN", "deleted text evidence not UNKNOWN:");
});

t("D3 relations to/from a screen-deleted item are invalidated", () => {
  const a = bound();
  eq(relOf(a.sys, "txt_019", "elm_stop").evidence, "recorded",
     "seed relation baseline:");
  deleteFromPage(a.root, "elm_stop");
  a.sys.measureAll();
  eq(relOf(a.sys, "txt_019", "elm_stop").evidence, "invalidated",
     "relation to deleted button stayed live:");
  const m = a.sys.manifest();
  const rel = m.elements.find(e => e.stableId === "txt_019")
    .relations.find(r => r.to === "elm_stop");
  eq(rel.evidence, "invalidated", "manifest relation to deleted button live:");
  const b = bound();
  deleteFromPage(b.root, "txt_019");
  b.sys.measureAll();
  eq(relOf(b.sys, "txt_019", "elm_stop").evidence, "invalidated",
     "relation from deleted text stayed live:");
});

t("D4 verify disagrees on deletion even before remeasuring", () => {
  const { sys, root } = bound();
  deleteFromPage(root, "elm_stop");
  const v = sys.verifyAgainstDom();
  eq(v.status, "disagree", "deleted button passed agree before remeasure:");
  ok(v.mismatches.some(m => m.id === "elm_stop"), "elm_stop not flagged");
});

t("D5 registered item never rendered is reported missing", () => {
  const { sys } = bound();
  sys.register({ id: "elm_ghost2", type: "element", color: "blue",
    name: "Ghost", action: "does nothing" });
  sys.measureAll();
  const v = sys.verifyAgainstDom();
  eq(v.status, "disagree", "unrendered registered item passed agree:");
  ok(v.mismatches.some(m => m.id === "elm_ghost2" && /missing/.test(m.reason)),
     "elm_ghost2 missing not reported");
  ok(sys.checkManifest(sys.manifest()).status !== "current",
     "manifest with unrendered item read current");
});

t("D6 element returns: screen agrees again, relations stay invalidated", () => {
  const { sys, root } = bound();
  const el = deleteFromPage(root, "elm_stop");
  sys.measureAll();
  eq(sys.verifyAgainstDom().status, "disagree");
  root._els.push(el); /* same element back on the page */
  sys.measureAll();
  eq(sys.verifyAgainstDom().status, "agree",
     "returned element still disagrees:");
  eq(relOf(sys, "txt_019", "elm_stop").evidence, "invalidated",
     "relation silently revived when element returned:");
  eq(sys.checkManifest(sys.manifest()).status, "current",
     "manifest not current after element returned:");
});

t("D7 SPEC: code changes out of scope, FAIL documented, no code-link claim", () => {
  const spec = fs.readFileSync(path.join(__dirname, "..", "SPEC.md"), "utf8");
  for (const phrase of [
    /code changes? (are )?out of scope/i,
    /function change/i, /function move|moved to another file/i,
    /function delete|function deleted|deleted function/i,
    /shared function/i,
    /no (file\/line )?code link|no link to (the )?code/i])
    ok(phrase.test(spec), "SPEC missing code-scope statement: " + phrase);
  ok(/change-integrity audit/i.test(spec) && /7 PASS/i.test(spec) &&
     /9 FAIL/i.test(spec),
     "SPEC does not record Claude audit verdict 7 PASS / 9 FAIL");
});

console.log(results.join("\n"));
console.log(`\nDeletion regression: ${pass}/${pass + fail} PASS`);
process.exit(fail ? 1 : 0);

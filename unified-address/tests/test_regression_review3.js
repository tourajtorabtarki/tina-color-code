"use strict";
/* Regression tests for independent review round 3 (2026-12-21).
   Reviewer reproduced against v0.3 (real browser): authored-mapping
   citing no-such-file accepted "verified"; "Stopwatch" text verified
   as warning about Stop (substring); appended text still "agree";
   manifest "current" while screen check disagrees; inline background
   color change unnoticed; transparent / off-screen buttons live;
   made-up document registered then cited.
   Written FIRST, run against v0.3 (must fail), then fixed in v0.4. */
const U = require("../unified.js");
const { seed } = require("../demo-data.js");
let pass = 0, fail = 0; const results = [];
function t(name, fn) { try { fn(); pass++; results.push("PASS  " + name); }
  catch (e) { fail++; results.push("FAIL  " + name + " :: " + e.message); } }
function eq(a, b, m) { if (a !== b) throw new Error((m || "") + " expected " + b + " got " + a); }
function ok(v, m) { if (!v) throw new Error(m || "not ok"); }
function throws(fn, m) { let threw = false; try { fn(); } catch (e) { threw = true; }
  ok(threw, m || "expected throw"); }

/* Fake DOM like the real render (same harness as round 2). */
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
const relOf = (sys, from, to) => sys.get(from).relations.find(r => r.to === to);

t("T1 authored-mapping citing nonexistent file is declared, not verified", () => {
  const sys = seed(U.createSystem());
  sys.relate("txt_001", "elm_home", "made-up");
  const r = sys.verifyRelation("txt_001", "elm_home",
    { method: "authored-mapping", ref: "no-such-file RELATIONS txt_001->elm_home" });
  eq(r.evidence, "declared", "nonexistent file verified:");
  eq(relOf(sys, "txt_001", "elm_home").evidence, "declared");
});

t("T2 authored-mapping recorded only when system reads file + finds mapping", () => {
  const sys = seed(U.createSystem());
  /* demo-data.js really contains ["txt_019","elm_stop",...] */
  eq(relOf(sys, "txt_019", "elm_stop").evidence, "recorded",
     "seed relation in readable file not recorded:");
  sys.relate("txt_001", "elm_home", "made-up");
  const r = sys.verifyRelation("txt_001", "elm_home",
    { method: "authored-mapping", ref: "demo-data.js RELATIONS txt_001->elm_home" });
  eq(r.evidence, "declared", "mapping absent from cited file verified:");
});

t("T3 content-reference is exact-token, not substring (Stopwatch != Stop)", () => {
  const sys = seed(U.createSystem());
  sys.register({ id: "txt_watch", type: "text", color: "red",
    text: "Stopwatch results are in." });
  sys.relate("txt_watch", "elm_stop", "warns-about");
  throws(() => sys.verifyRelation("txt_watch", "elm_stop",
    { method: "content-reference", ref: "txt_watch text names elm_stop" }),
    "Stopwatch verified as reference to Stop");
  ok(relOf(sys, "txt_watch", "elm_stop").evidence !== "verified");
  sys.register({ id: "txt_exact", type: "text", color: "red",
    text: "Warning: Stop the machine." });
  sys.relate("txt_exact", "elm_stop", "warns-about");
  sys.verifyRelation("txt_exact", "elm_stop",
    { method: "content-reference", ref: "txt_exact text names elm_stop" });
  eq(relOf(sys, "txt_exact", "elm_stop").evidence, "referenced");
});

t("T4 appended on-screen text disagrees (exact compare)", () => {
  const { sys, root } = bound();
  find(root, "txt_019").textContent += " CANCELLED, ignore the above";
  const v = sys.verifyAgainstDom();
  eq(v.status, "disagree", "appended text passed agree:");
  ok(v.mismatches.some(m => m.id === "txt_019"), "txt_019 not flagged");
});

t("T5 manifest runs screen check; disagree manifest is never current", () => {
  const { sys, root } = bound();
  const m0 = sys.manifest();
  eq(m0.screenCheck && m0.screenCheck.status, "agree", "manifest lacks screen check:");
  eq(sys.checkManifest(m0).status, "current");
  find(root, "elm_stop").textContent = "🛑 Delete everything";
  eq(sys.verifyAgainstDom().status, "disagree");
  const m1 = sys.manifest();
  eq(m1.screenCheck && m1.screenCheck.status, "disagree",
     "manifest does not carry screen disagreement:");
  ok(m1.screenCheck.mismatches.some(x => x.id === "elm_stop"),
     "manifest screen check does not name elm_stop");
  ok(sys.checkManifest(m1).status !== "current",
     "disagreeing manifest read current");
  ok(sys.checkManifest(m0).status !== "current",
     "pre-drift manifest still current after screen drift");
});

t("T6 inline background / border color drift detected", () => {
  const { sys, root } = bound();
  find(root, "elm_stop").style.backgroundColor = "blue"; // red button, inline blue
  let v = sys.verifyAgainstDom();
  eq(v.status, "disagree", "inline background drift passed agree:");
  ok(v.mismatches.some(m => m.id === "elm_stop" && /color/.test(m.reason)));
  const b2 = bound();
  find(b2.root, "txt_019").style.borderLeftColor = "#2196f3"; // red piece, blue edge
  v = b2.sys.verifyAgainstDom();
  eq(v.status, "disagree", "inline border drift passed agree:");
  ok(v.mismatches.some(m => m.id === "txt_019" && /color/.test(m.reason)));
  const b3 = bound();
  find(b3.root, "elm_stop").style.backgroundColor = "rgb(244, 67, 54)"; // its own red
  eq(b3.sys.verifyAgainstDom().status, "agree", "own inline color flagged:");
});

t("T7 transparent element is not live", () => {
  const { sys, root } = bound();
  find(root, "elm_stop").style.opacity = "0";
  eq(sys.verifyAgainstDom().status, "disagree", "transparent drift passed agree:");
  sys.measureAll();
  const rec = sys.get("elm_stop");
  ok(rec.positionSource !== "live-measured", "transparent reported live-measured");
  eq(rec.visible, false, "transparent visible:");
  ok(!rec.position, "transparent kept a live position");
  eq(sys.manifest().elements.find(e => e.stableId === "elm_stop").evidence, "UNKNOWN");
});

t("T8 off-screen element is not live", () => {
  const { sys, root } = bound();
  find(root, "elm_stop")._rect = { x: -9999, y: 80, width: 200, height: 60 };
  eq(sys.verifyAgainstDom().status, "disagree", "off-screen drift passed agree:");
  sys.measureAll();
  const rec = sys.get("elm_stop");
  ok(rec.positionSource !== "live-measured", "off-screen reported live-measured");
  eq(rec.visible, false, "off-screen visible:");
  ok(!rec.position, "off-screen kept a live position");
  ok(sys.identify({ compass: "North-West" }).status !== "ok" ||
     sys.identify({ compass: "North-West" }).element.id !== "elm_stop",
     "off-screen identified by compass");
});

t("T9 made-up document cannot be registered then cited", () => {
  const sys = seed(U.createSystem());
  throws(() => sys.registerDocument("doc-fake", { pages: 3, charLength: 1000 }),
    "document without verifiable content accepted");
  throws(() => sys.registerDocument("doc-fake2", {}),
    "empty document accepted");
  throws(() => sys.register({ id: "txt_fake", type: "text", color: "red",
    text: "Invented quote.",
    source: { doc: "doc-fake", page: 1, paragraph: 1, charStart: 0, charEnd: 15 } }),
    "citation of made-up document accepted");
});

t("T10 document content/hash checked; citation must quote the document", () => {
  const sys = seed(U.createSystem());
  const content = "Alpha paragraph.\n\nBeta quote here.";
  const doc = sys.registerDocument("doc-real", { content });
  ok(doc && doc.contentHash, "registerDocument did not return system hash");
  eq(doc.charLength, content.length);
  throws(() => sys.registerDocument("doc-real", { content: "Different content." }),
    "same document id re-registered with different content");
  throws(() => sys.registerDocument("doc-hash", { content, contentHash: "deadbeef" }),
    "caller hash mismatch accepted");
  sys.register({ id: "txt_quote", type: "text", color: "blue",
    text: "Beta quote here.",
    source: { doc: "doc-real", page: 1, paragraph: 2,
              charStart: content.indexOf("Beta"), charEnd: content.length } });
  eq(sys.sourceOf("txt_quote").status, "ok");
  throws(() => sys.register({ id: "txt_misquote", type: "text", color: "blue",
    text: "Gamma invented.",
    source: { doc: "doc-real", page: 1, paragraph: 2,
              charStart: content.indexOf("Beta"), charEnd: content.length } }),
    "citation whose range does not contain the text accepted");
  const m = sys.manifest();
  const md = (m.documents || []).find(d => d.id === "doc-real");
  ok(md && md.contentHash === doc.contentHash, "manifest lacks document hash");
});

console.log(results.join("\n"));
console.log(`\nReview round-3 regression: ${pass}/${pass + fail} PASS`);
process.exit(fail ? 1 : 0);

"use strict";
/* Regression tests for independent review round 4 (2026-12-21).
   Reviewer: v0.4 mostly PASS in a real browser, but relationship
   integrity FAIL because "verified" overstates what was checked:
   - "Please stop by the office" was verified as warns-about Stop.
   - A forbids relation was verified from a mapping file that only
     lists the two IDs; relation type is never checked.
   Required relabeling only: content references are "referenced";
   authored/DOM mappings are "recorded"; relationship evidence is
   never "verified". Written FIRST against v0.4 (must fail). */
const fs = require("fs");
const path = require("path");
const U = require("../unified.js");
const { seed } = require("../demo-data.js");
let pass = 0, fail = 0; const results = [];
function t(name, fn) { try { fn(); pass++; results.push("PASS  " + name); }
  catch (e) { fail++; results.push("FAIL  " + name + " :: " + e.message); } }
function eq(a, b, m) { if (a !== b) throw new Error((m || "") + " expected " + b + " got " + a); }
function ok(v, m) { if (!v) throw new Error(m || "not ok"); }
const relOf = (sys, from, to) => sys.get(from).relations.find(r => r.to === to);
const assess = (sys, from, to, proof) =>
  (sys.assessRelation || sys.verifyRelation).call(sys, from, to, proof);

t("U1 stop-by-office is referenced, not verified warns-about", () => {
  const sys = seed(U.createSystem());
  sys.register({ id: "txt_office", type: "text", color: "red",
    text: "Please stop by the office." });
  sys.relate("txt_office", "elm_stop", "warns-about");
  const r = assess(sys, "txt_office", "elm_stop",
    { method: "content-reference", ref: "txt_office text names elm_stop" });
  eq(r.evidence, "referenced", "lexical mention overstated:");
  const rel = relOf(sys, "txt_office", "elm_stop");
  eq(rel.evidence, "referenced");
  eq(rel.proof.semanticKindChecked, false,
     "semantic relation kind must be explicitly unchecked:");
  ok(/lexical|mention|reference/i.test(rel.proof.detail),
     "proof detail does not limit claim to a reference");
});

t("U2 forbids mapping with only IDs is recorded; kind unchecked", () => {
  const sys = U.createSystem();
  sys.register({ id: "txt_003", type: "text", color: "red",
    text: "Warning: do not share your password." });
  sys.register({ id: "elm_help", type: "element", color: "purple",
    name: "Help", action: "shows help" });
  sys.relate("txt_003", "elm_help", "forbids");
  /* demo-data.js records txt_003 -> elm_help as "explains", not
     "forbids". The old check found only the endpoint IDs. */
  const r = assess(sys, "txt_003", "elm_help",
    { method: "authored-mapping",
      ref: "demo-data.js RELATIONS txt_003->elm_help" });
  eq(r.evidence, "recorded", "recorded mapping overstated:");
  const rel = relOf(sys, "txt_003", "elm_help");
  eq(rel.evidence, "recorded");
  eq(rel.proof.semanticKindChecked, false,
     "relation kind must be explicitly unchecked:");
  ok(/recorded|mapping/i.test(rel.proof.detail),
     "proof detail does not limit claim to a recorded mapping");
});

t("U3 DOM link is recorded, not verified", () => {
  const sys = seed(U.createSystem());
  const el = { dataset: { tinaId: "txt_001", tinaRelationTo: "elm_home" },
    getAttribute(k) { return k === "data-tina-relation-to" ? "elm_home" : null; },
    getBoundingClientRect() { return { x: 0, y: 0, width: 100, height: 20 }; } };
  const root = { querySelectorAll() { return [el]; },
    getBoundingClientRect() { return { x: 0, y: 0, width: 1200, height: 800 }; } };
  sys.bindDom(root);
  sys.relate("txt_001", "elm_home", "forbids");
  const r = assess(sys, "txt_001", "elm_home",
    { method: "dom-link", ref: "txt_001 data-tina-relation-to elm_home" });
  eq(r.evidence, "recorded", "DOM-recorded link overstated:");
  eq(relOf(sys, "txt_001", "elm_home").proof.semanticKindChecked, false);
});

t("U4 no relationship evidence is verified in records or manifest", () => {
  const sys = seed(U.createSystem());
  sys.register({ id: "txt_office", type: "text", color: "red",
    text: "Please stop by the office." });
  sys.relate("txt_office", "elm_stop", "warns-about");
  assess(sys, "txt_office", "elm_stop",
    { method: "content-reference", ref: "txt_office text names elm_stop" });
  for (const rec of sys.all())
    for (const rel of rec.relations)
      ok(rel.evidence !== "verified",
         rec.id + " -> " + rel.to + " still verified");
  for (const el of sys.manifest().elements)
    for (const rel of el.relations || [])
      ok(rel.evidence !== "verified",
         "manifest relation " + el.stableId + " -> " + rel.to + " verified");
  eq(relOf(sys, "txt_019", "elm_stop").evidence, "recorded",
     "seed authored mapping label:");
});

t("U5 referenced/recorded relations invalidate on endpoint edit/delete", () => {
  const sys = seed(U.createSystem());
  sys.register({ id: "txt_office", type: "text", color: "red",
    text: "Please stop by the office." });
  sys.relate("txt_office", "elm_stop", "warns-about");
  assess(sys, "txt_office", "elm_stop",
    { method: "content-reference", ref: "txt_office text names elm_stop" });
  eq(relOf(sys, "txt_office", "elm_stop").evidence, "referenced");
  sys.update("txt_office", { text: "Please visit the office." });
  eq(relOf(sys, "txt_office", "elm_stop").evidence, "invalidated",
     "referenced relation survived endpoint edit:");
  eq(relOf(sys, "txt_019", "elm_stop").evidence, "recorded");
  sys.remove("elm_stop");
  eq(relOf(sys, "txt_019", "elm_stop").evidence, "invalidated",
     "recorded relation survived endpoint deletion:");
});

t("U6 screen-check limits and A/B/C plan are documented", () => {
  const root = path.join(__dirname, "..");
  const spec = fs.readFileSync(path.join(root, "SPEC.md"), "utf8");
  const planPath = path.join(root, "ABC-TEST-PLAN.md");
  ok(fs.existsSync(planPath), "ABC-TEST-PLAN.md missing");
  const plan = fs.readFileSync(planPath, "utf8");
  for (const phrase of [
    /stylesheet/i, /generated content|::after/i, /parent.*transparent/i,
    /overlay|covered/i, /lookalike/i, /without a Tina ID/i,
    /source provenance.*UNKNOWN/i, /DOM.*not.*visual|not.*visually rendered/i])
    ok(phrase.test(spec), "SPEC missing screen-check limit: " + phrase);
  for (const phrase of [
    /accessibility tree/i, /lookalike/i, /covered/i,
    /non-builder|someone other than the builder/i,
    /correct-element/i, /tool calls/i, /tokens/i,
    /Benefit.*UNKNOWN/i, /must beat B|beat.*accessibility/i])
    ok(phrase.test(plan), "A/B/C plan missing: " + phrase);
});

console.log(results.join("\n"));
console.log(`\nReview round-4 regression: ${pass}/${pass + fail} PASS`);
process.exit(fail ? 1 : 0);

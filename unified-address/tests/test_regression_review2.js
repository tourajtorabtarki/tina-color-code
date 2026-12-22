"use strict";
/* Regression tests for independent review round 2 (2026-12-21).
   Each test encodes a failure the reviewer reproduced against v0.2:
   browser load error (0/30 rendered), label/color/text screen drift
   passing "agree", hidden element reported live, arbitrary proof
   check:()=>true, hand-written verified relations via register/update,
   nonexistent document + backwards char range, manifest hash not
   covering tombstones/viewport.
   Written FIRST, run against v0.2 (must fail), then fixed. */
const fs = require("fs"), path = require("path"), vm = require("vm");
const U = require("../unified.js");
const { seed } = require("../demo-data.js");
let pass = 0, fail = 0; const results = [];
function t(name, fn) { try { fn(); pass++; results.push("PASS  " + name); }
  catch (e) { fail++; results.push("FAIL  " + name + " :: " + e.message); } }
function eq(a, b, m) { if (a !== b) throw new Error((m || "") + " expected " + b + " got " + a); }
function ok(v, m) { if (!v) throw new Error(m || "not ok"); }
function throws(fn, m) { let threw = false; try { fn(); } catch (e) { threw = true; }
  ok(threw, m || "expected throw"); }

const ROOT = path.join(__dirname, "..");

/* ---- Browser-equivalent load: window globals, scripts in index.html
   order, NO module/require, fake document; inline script must render
   10 buttons + 20 text pieces (reviewer saw 0/30). ---- */
t("S1 browser load: scripts in page order render 30/30", () => {
  const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
  const srcs = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map(m => m[1]);
  ok(srcs.length >= 4, "script tags not found");
  const inline = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
  ok(inline.length >= 1, "inline script not found");

  let created = 0;
  function makeEl(tag) {
    const i = created++;
    const el = { tagName: (tag || "div").toUpperCase(), children: [], dataset: {},
      style: {}, className: "", title: "", id: "", hidden: false, value: "",
      _text: "", _html: "",
      _rect: { x: (i % 5) * 240, y: Math.floor(i / 5) * 90, width: 220, height: 70 },
      setAttribute(k, v) { this["attr_" + k] = v; },
      getAttribute(k) { return this["attr_" + k] || null; },
      appendChild(c) { this.children.push(c); return c; },
      getBoundingClientRect() { return this._rect; } };
    Object.defineProperty(el, "textContent", {
      get() { return this._text; }, set(v) { this._text = String(v); } });
    Object.defineProperty(el, "innerHTML", {
      get() { return this._html; },
      set(v) { this._html = String(v);
        if (v === "") { this.children = []; this._text = ""; }
        else this._text = this._html.replace(/<[^>]*>/g, ""); } });
    return el;
  }
  const byId = {};
  ["buttons", "texts", "bottom", "out", "q"].forEach(id => { byId[id] = makeEl("div"); byId[id].id = id; });
  const allCreated = [];
  const document = {
    body: makeEl("body"),
    documentElement: { getBoundingClientRect: () => ({ x: 0, y: 0, width: 1200, height: 1300 }) },
    getElementById: id => byId[id] || allCreated.find(e => e.id === id) || null,
    createElement: tag => { const el = makeEl(tag); allCreated.push(el); return el; },
    querySelectorAll: sel => { eq(sel, "[data-tina-id]");
      return allCreated.filter(e => e.dataset.tinaId); },
  };
  const sandbox = { console, document,
    localStorage: { getItem: () => null, setItem: () => {} },
    addEventListener: () => {} };
  sandbox.window = sandbox; sandbox.globalThis = sandbox;
  vm.createContext(sandbox);
  for (const src of srcs)
    vm.runInContext(fs.readFileSync(path.join(ROOT, src), "utf8"), sandbox, { filename: src });
  ok(sandbox.TinaVisualGPS, "window.TinaVisualGPS missing");
  ok(sandbox.TinaTextGPS, "window.TinaTextGPS missing (lib/text-gps.js window export)");
  ok(sandbox.TinaUnified, "window.TinaUnified missing");
  ok(sandbox.TinaDemoData, "window.TinaDemoData missing");
  for (const code of inline) vm.runInContext(code, sandbox, { filename: "index.html:inline" });
  eq(byId.buttons.children.length, 10, "buttons rendered:");
  eq(byId.texts.children.length, 20, "text pieces rendered:");
  ok(allCreated.filter(e => e.dataset.tinaId).length >= 30, "stable IDs not rendered");
});

/* ---- Richer fake DOM: textContent + className + dataset color,
   like the real render, so drift is observable. ---- */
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

t("S2 label drift on screen detected (Stop -> Delete everything)", () => {
  const { sys, root } = bound();
  find(root, "elm_stop").textContent = "Delete everything";
  const v = sys.verifyAgainstDom();
  eq(v.status, "disagree", "label drift passed agree:");
  ok(v.mismatches.some(m => m.id === "elm_stop"), "elm_stop not flagged");
});

t("S3 color drift on screen detected", () => {
  const { sys, root } = bound();
  const el = find(root, "elm_stop"); el.className = "blue"; el.dataset.tinaColor = "blue";
  const v = sys.verifyAgainstDom();
  eq(v.status, "disagree", "color drift passed agree:");
  ok(v.mismatches.some(m => m.id === "elm_stop"), "elm_stop not flagged");
});

t("S4 text-piece content drift on screen detected", () => {
  const { sys, root } = bound();
  find(root, "txt_019").textContent = "⚠ Warning — Send money now txt_019";
  const v = sys.verifyAgainstDom();
  eq(v.status, "disagree", "text drift passed agree:");
  ok(v.mismatches.some(m => m.id === "txt_019"), "txt_019 not flagged");
});

t("S5 hidden element flagged, never live-measured", () => {
  const { sys, root } = bound();
  const el = find(root, "elm_stop");
  el.hidden = true; el.style.display = "none";
  el._rect = { x: 0, y: 80, width: 0, height: 0 };
  eq(sys.verifyAgainstDom().status, "disagree", "hidden drift passed agree:");
  sys.measureAll();
  const rec = sys.get("elm_stop");
  ok(rec.positionSource !== "live-measured", "hidden reported live-measured");
  eq(rec.positionSource, "hidden");
  ok(!rec.position, "hidden kept a live position");
  const m = sys.manifest().elements.find(e => e.stableId === "elm_stop");
  eq(m.evidence, "UNKNOWN", "hidden evidence:");
  ok(sys.identify({ compass: "North-West" }).status !== "ok" ||
     sys.identify({ compass: "North-West" }).element.id !== "elm_stop",
     "hidden identified by compass");
});

t("S6 arbitrary proof check:()=>true cannot assess a relation", () => {
  const sys = seed(U.createSystem());
  sys.relate("txt_001", "elm_home", "made-up");
  throws(() => sys.verifyRelation("txt_001", "elm_home",
    { method: "authored-mapping", ref: "trust me", check: () => true }),
    "check:()=>true accepted");
  throws(() => sys.verifyRelation("txt_001", "elm_home",
    { method: "authored-mapping", ref: "trust me" }),
    "unnamed/unbound proof ref accepted");
  throws(() => sys.verifyRelation("txt_001", "elm_home",
    { method: "authored-mapping", ref: "demo-data.js RELATIONS txt_001->elm_play" }),
    "proof naming wrong endpoints accepted");
  eq(sys.get("txt_001").relations.find(r => r.to === "elm_home").evidence, "unassessed");
  /* Round 3: that mapping is NOT in demo-data.js, so it is only
     declared; a mapping the system reads in the file is recorded. */
  const r6 = sys.verifyRelation("txt_001", "elm_home",
    { method: "authored-mapping", ref: "demo-data.js RELATIONS txt_001->elm_home" });
  eq(r6.evidence, "declared");
  eq(sys.get("txt_001").relations.find(r => r.to === "elm_home").evidence, "declared");
  eq(sys.get("txt_019").relations.find(r => r.to === "elm_stop").evidence, "recorded",
     "seed mapping readable in demo-data.js not recorded:");
});

t("S7 system-checked proof: content-reference referenced by system, not caller", () => {
  const sys = seed(U.createSystem());
  sys.register({ id: "elm_deadline", type: "element", color: "yellow", name: "Deadline" });
  sys.relate("txt_012", "elm_deadline", "relates"); // text: "Deadline moved to Friday."
  sys.verifyRelation("txt_012", "elm_deadline",
    { method: "content-reference", ref: "txt_012 text names elm_deadline" });
  eq(sys.get("txt_012").relations.find(r => r.to === "elm_deadline").evidence, "referenced");
  sys.relate("txt_002", "elm_deadline", "made-up"); // text does not name Deadline
  throws(() => sys.verifyRelation("txt_002", "elm_deadline",
    { method: "content-reference", ref: "txt_002 text names elm_deadline" }),
    "content-reference accepted without the reference existing");
});

t("S8 register/update reject hand-written relations + measurement fields", () => {
  const sys = seed(U.createSystem());
  throws(() => sys.register({ id: "elm_evil", type: "element", color: "red", name: "Evil",
    relations: [{ to: "elm_ghost", kind: "x", evidence: "verified" }] }),
    "register accepted hand-written verified relation");
  throws(() => sys.register({ id: "elm_evil2", type: "element", color: "red", name: "Evil",
    positionSource: "live-measured" }), "register accepted caller positionSource");
  throws(() => sys.update("elm_play", { relations: [{ to: "elm_ghost", evidence: "verified" }] }),
    "update accepted hand-written verified relation");
  throws(() => sys.update("elm_play", { evidence: "verified" }),
    "update accepted caller evidence field");
  ok(!sys.get("elm_evil") && !sys.get("elm_evil2"), "rejected register still stored");
  eq(sys.get("elm_play").relations.length, 0);
});

t("S9 source validation: nonexistent doc + backwards range rejected", () => {
  const sys = seed(U.createSystem());
  throws(() => sys.register({ id: "txt_bad1", type: "text", color: "red", text: "Boo.",
    source: { doc: "doc-does-not-exist", page: 1, paragraph: 1, charStart: 50, charEnd: 10 } }),
    "nonexistent doc + backwards range accepted");
  throws(() => sys.register({ id: "txt_bad2", type: "text", color: "red", text: "Boo.",
    source: { doc: "doc-plan", page: 1, paragraph: 1, charStart: 50, charEnd: 10 } }),
    "backwards char range accepted");
  throws(() => sys.update("txt_001",
    { source: { doc: "doc-nope", page: 1, paragraph: 1, charStart: 0, charEnd: 5 } }),
    "update accepted nonexistent doc");
  /* Round 3: documents need verifiable content; citation quotes it. */
  sys.registerDocument("doc-new", { content: "Fine.\n\nMore text here." });
  sys.register({ id: "txt_ok1", type: "text", color: "blue", text: "Fine.",
    source: { doc: "doc-new", page: 1, paragraph: 1, charStart: 0, charEnd: 5 } });
  eq(sys.sourceOf("txt_ok1").status, "ok");
  throws(() => sys.register({ id: "txt_bad3", type: "text", color: "red", text: "Boo.",
    source: { doc: "doc-new", page: 99, paragraph: 1, charStart: 0, charEnd: 5 } }),
    "page beyond document accepted");
});

t("S10 manifest hash covers tombstones + viewport", () => {
  const { sys, root } = bound();
  sys.remove("elm_help");
  find(root, "elm_help")._rect = null; // also gone from the screen
  sys.measureAll();
  const m = sys.manifest();
  eq(sys.checkManifest(m).status, "current");
  const t1 = JSON.parse(JSON.stringify(m)); t1.tombstones = [];
  ok(sys.checkManifest(t1).status !== "current", "altered tombstones read current");
  const t2 = JSON.parse(JSON.stringify(m)); t2.viewport = { width: 390, height: 800 };
  ok(sys.checkManifest(t2).status !== "current", "altered viewport read current");
  const t3 = JSON.parse(JSON.stringify(m)); t3.tombstones.push("elm_fake");
  ok(sys.checkManifest(t3).status !== "current", "added tombstone read current");
});

console.log(results.join("\n"));
console.log(`\nReview round-2 regression: ${pass}/${pass + fail} PASS`);
process.exit(fail ? 1 : 0);

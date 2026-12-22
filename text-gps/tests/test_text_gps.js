"use strict";
const assert = require("assert");
const { PIECES, compass, query, sourceOf, relatedElement, move, edit, manifest } =
  require("../text-gps.js");
let n = 0; const ok = (name, fn) => { fn(); n++; console.log("PASS", name); };

ok("20 pieces, unique stable IDs", () => {
  assert.strictEqual(PIECES.length, 20);
  assert.strictEqual(new Set(PIECES.map(p=>p.id)).size, 20);
});
ok("duplicate colors exist, never color alone (role+label)", () => {
  assert.ok(PIECES.filter(p=>p.color==="yellow").length >= 3);
  PIECES.forEach(p => { assert.ok(p.role); assert.ok(p.label); });
});
ok("find yellow important: ambiguous declared, no arbitrary pick", () => {
  const r = query(PIECES, { color:"yellow", role:"attention" });
  assert.strictEqual(r.status, "ambiguous"); assert.ok(r.hits.length >= 3);
});
ok("yellow + text narrows to one", () => {
  const r = query(PIECES, { color:"yellow", textIncludes:"deadline" });
  assert.strictEqual(r.status, "found"); assert.strictEqual(r.hits[0].id, "txt-012");
});
ok("warning at bottom of page", () => {
  const r = query(PIECES, { role:"warning", region:"south" });
  assert.strictEqual(r.status, "found"); assert.strictEqual(r.hits[0].id, "txt-019");
});
ok("source traceable", () => {
  const r = sourceOf(PIECES, "txt-005");
  assert.strictEqual(r.status, "found"); assert.strictEqual(r.source.document, "doc-bank");
});
ok("unknown source stays UNKNOWN, not guessed", () => {
  const r = sourceOf(PIECES, "txt-020");
  assert.strictEqual(r.status, "unknown"); assert.strictEqual(r.source, "UNKNOWN");
});
ok("related element verified vs unavailable", () => {
  assert.strictEqual(relatedElement(PIECES,"txt-001").element, "el-date");
  assert.strictEqual(relatedElement(PIECES,"txt-002").status, "unknown");
});
ok("move keeps ID, updates position/compass", () => {
  const moved = move(PIECES, "txt-001", { display:{x:0.05,y:0.95} });
  const p = moved.find(p=>p.id==="txt-001");
  assert.strictEqual(compass(p.position.display.y), "south");
  assert.strictEqual(p.history.at(-1).event, "moved");
});
ok("edit keeps ID", () => {
  const edited = edit(PIECES, "txt-003", "Warning: never share codes.");
  assert.strictEqual(edited.find(p=>p.id==="txt-003").text, "Warning: never share codes.");
});
ok("position fields complete", () => {
  PIECES.forEach(p => { const q=p.position;
    assert.ok(Array.isArray(q.charRange)); assert.ok(q.readingOrder>=1);
    assert.ok(q.display.x>=0 && q.display.x<=1); });
});
ok("manifest reflects pieces + UNKNOWN source", () => {
  const m = manifest(PIECES, 1);
  assert.strictEqual(m.pieces.length, 20);
  assert.strictEqual(m.pieces.find(p=>p.id==="txt-020").source, "UNKNOWN");
});
ok("not-found declared", () =>
  assert.strictEqual(query(PIECES,{color:"yellow",textIncludes:"zzz"}).status,"not-found"));
console.log(`\n${n}/${n} PASS`);

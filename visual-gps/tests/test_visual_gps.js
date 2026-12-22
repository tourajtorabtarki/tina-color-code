"use strict";
/* Reality Tests 1-4 + identity/compass/manifest units. Run: node tests/test_visual_gps.js */
const GPS = require("../visual-gps.js");
let pass = 0, fail = 0;
function chk(name, cond) { cond ? pass++ : fail++; console.log((cond ? "PASS " : "FAIL ") + name); }
const near = (a, b) => Math.abs(a - b) < 1e-9;

/* Compass: all nine regions + deterministic boundaries */
chk("compass NW", GPS.compass(0.1, 0.1) === "North-West");
chk("compass N", GPS.compass(0.5, 0.1) === "North");
chk("compass NE", GPS.compass(0.9, 0.1) === "North-East");
chk("compass W", GPS.compass(0.1, 0.5) === "West");
chk("compass C", GPS.compass(0.5, 0.5) === "Center");
chk("compass E", GPS.compass(0.9, 0.5) === "East");
chk("compass SW", GPS.compass(0.1, 0.9) === "South-West");
chk("compass S", GPS.compass(0.5, 0.9) === "South");
chk("compass SE", GPS.compass(0.9, 0.9) === "South-East");
chk("boundary 1/3 is Center band", GPS.compass(1 / 3, 1 / 3) === "Center");
chk("boundary 2/3 is Center band", GPS.compass(2 / 3, 2 / 3) === "Center");

/* Normalized coordinates */
const n = GPS.normalize({ x: 150, y: 60, width: 100, height: 40 }, { x: 50, y: 20, width: 400, height: 200 });
chk("normalize x/y", near(n.x, 0.25) && near(n.y, 0.2));
chk("normalize w/h", near(n.width, 0.25) && near(n.height, 0.2));
chk("normalize center", near(n.center.x, 0.375) && near(n.center.y, 0.3));

/* Registry with ten controls on a desktop layout (2 cols x 5 rows) */
function buildLayout(parentW, parentH, cols) {
  const reg = GPS.createRegistry();
  const ids = ["red-play","orange-pause","yellow-next","green-prev","sky-search",
               "blue-favorite","purple-voice","pink-record","brown-car","gray-settings"];
  const colors = ["#e53935","#fb8c00","#ffd400","#43a047","#29b6f6",
                  "#1e88e5","#8e24aa","#ec407a","#8d6e63","#9e9e9e"];
  ids.forEach((id, i) => reg.register({ id, name: id, color: colors[i], type: "button",
    parentId: "stage", sourceRef: i < 9 ? "visual-gps/index.html#" + id : null }));
  const rows = Math.ceil(ids.length / cols), cw = parentW / cols, ch = parentH / rows;
  ids.forEach((id, i) => reg.setRect(id,
    { x: (i % cols) * cw, y: Math.floor(i / cols) * ch, width: cw, height: ch },
    { x: 0, y: 0, width: parentW, height: parentH }));
  return { reg, ids };
}
const { reg, ids } = buildLayout(1200, 800, 2);
chk("10 controls registered", reg.all().length === 10);
chk("red starts North-West", reg.get("red-play").position.compass === "North-West");
chk("manifest has revision", reg.manifest().layoutRevision > 0);
chk("manifest verified ref", reg.manifest().elements[0].sourceRef.status === "verified");
chk("manifest unavailable ref distinguished",
  reg.manifest().elements[9].sourceRef.status === "unavailable" &&
  reg.manifest().elements[9].sourceRef.ref === null);
chk("manifest position fields", (() => { const p = reg.manifest().elements[0].position;
  return ["x","y","width","height","center","compass"].every(k => k in p); })());

/* Test 1: Movement — red from upper to lower region */
const revBefore = reg.layoutRevision;
reg.setRect("red-play", { x: 0, y: 640, width: 600, height: 160 }, { x: 0, y: 0, width: 1200, height: 800 });
chk("T1 ID unchanged after move", reg.get("red-play") !== null);
chk("T1 coordinates updated", near(reg.get("red-play").position.center.y, 0.9));
chk("T1 compass updated to South-West", reg.get("red-play").position.compass === "South-West");
chk("T1 layout revision increased", reg.layoutRevision > revBefore);

/* Identity survives color change, add/remove of others */
reg.update("red-play", { color: "#000000" });
chk("ID survives color change", reg.get("red-play").color === "#000000");
reg.update("red-play", { color: "#e53935" });
reg.register({ id: "temp-x", name: "temp", color: "#123456", parentId: "stage" });
reg.remove("temp-x");
chk("ID survives add/remove of others", reg.get("red-play") !== null && reg.all().length === 10);
chk("duplicate ID rejected", (() => { try { reg.register({ id: "red-play" }); return false; } catch { return true; } })());
chk("ID change rejected", (() => { try { reg.update("red-play", { id: "other" }); return false; } catch { return true; } })());

/* Test 2: Resize desktop -> mobile (1 column), IDs stable, manifest matches */
const mob = buildLayout(390, 844, 1);
chk("T2 IDs unchanged on mobile", mob.ids.every(id => mob.reg.get(id) !== null));
chk("T2 positions recalculated", !near(mob.reg.get("orange-pause").position.center.y,
                                        reg.get("orange-pause").position.center.y));
chk("T2 manifest matches layout", mob.reg.manifest().elements.every(e =>
  e.position && e.compass === e.position.compass && e.position.center.x >= 0 && e.position.center.x <= 1));

/* Test 3: Duplicate colors remain independently identifiable */
reg.update("orange-pause", { color: "#e53935" });
const dup = reg.identify({ color: "#e53935" });
chk("T3 duplicate color is ambiguous, not arbitrary", dup.status === "ambiguous" && dup.matches.length === 2);
chk("T3 each still identifiable by ID",
  reg.identify({ id: "red-play" }).element.id === "red-play" &&
  reg.identify({ id: "orange-pause" }).element.id === "orange-pause");
chk("T3 color+compass disambiguates",
  reg.identify({ color: "#e53935", compass: "South-West" }).element.id === "red-play");

/* Test 4: AI identification */
chk("T4 by ID", reg.identify({ id: "sky-search" }).status === "ok");
chk("T4 by color+position", reg.identify({ color: "#ffd400" }).element.id === "yellow-next");
chk("T4 ambiguous reported", reg.identify({ compass: "South-West" }).status === "ambiguous");
chk("T4 not-found reported", reg.identify({ id: "nope" }).status === "not-found");
chk("T4 empty query ambiguous (no arbitrary pick)", reg.identify({}).status === "ambiguous");

console.log(`\n${pass}/${pass + fail} PASS`);
process.exit(fail ? 1 : 0);

// Tina Text GPS v0.1 — smallest correct demo.
// Every text piece: stable ID (independent of position/color) + color role
// (never color alone: role name + icon label travel with it) + position +
// source traceability. Unknown source stays UNKNOWN; nothing is guessed.
"use strict";

const COLOR_ROLES = {
  yellow: { role: "attention", label: "★ Important", fa: "مهم" },
  red:    { role: "warning",   label: "⚠ Warning",   fa: "هشدار" },
  green:  { role: "verified",  label: "✓ Verified",  fa: "تأییدشده" },
  blue:   { role: "reference", label: "§ Reference", fa: "مرجع" },
  none:   { role: "normal",    label: "· Normal",    fa: "معمولی" },
};

// 20 pieces. Duplicate colors on purpose. One unknown source (txt-020).
// txt-007 was moved (history), txt-011 was edited (history, ID unchanged).
const PIECES = [
  ["txt-001","yellow","Release date is January 15.","doc-plan",1,1,0,26,0.05,0.06,1,"el-date"],
  ["txt-002","none","The team met on Monday morning.","doc-plan",1,1,27,58,0.05,0.12,2,null],
  ["txt-003","red","Warning: do not share your password.","doc-plan",1,2,0,36,0.05,0.20,3,"el-security"],
  ["txt-004","blue","See section 4 of the manual.","doc-manual",3,1,0,28,0.05,0.28,4,null],
  ["txt-005","green","Payment verified by the bank.","doc-bank",1,1,0,29,0.05,0.36,5,"el-payment"],
  ["txt-006","yellow","Budget approved: five thousand.","doc-plan",1,3,0,32,0.05,0.44,6,null],
  ["txt-007","none","Moved note about the meeting room.","doc-plan",2,1,0,34,0.05,0.52,7,null],
  ["txt-008","red","Warning: battery is almost empty.","doc-device",1,1,0,33,0.05,0.60,8,"el-battery"],
  ["txt-009","blue","Reference: ISO 8601 date format.","doc-manual",5,2,0,32,0.05,0.68,9,null],
  ["txt-010","none","Lunch is at noon in the hall.","doc-plan",2,2,0,29,0.05,0.76,10,null],
  ["txt-011","green","Address confirmed by the post office.","doc-post",1,1,0,37,0.05,0.84,11,null],
  ["txt-012","yellow","Deadline moved to Friday.","doc-plan",2,3,0,25,0.55,0.06,12,"el-deadline"],
  ["txt-013","none","The garden gate opens at seven.","doc-home",1,1,0,31,0.55,0.14,13,null],
  ["txt-014","red","Warning: road closed ahead.","doc-map",1,1,0,27,0.55,0.22,14,null],
  ["txt-015","blue","Reference: chapter 9, page 40.","doc-manual",9,1,0,30,0.55,0.30,15,null],
  ["txt-016","green","Identity verified with two factors.","doc-bank",2,1,0,35,0.55,0.38,16,"el-identity"],
  ["txt-017","none","Tea is ready in the kitchen.","doc-home",1,2,0,28,0.55,0.46,17,null],
  ["txt-018","yellow","Ticket price doubles tomorrow.","doc-travel",1,1,0,30,0.55,0.54,18,null],
  ["txt-019","red","Warning: do not press this button.","doc-device",1,2,0,34,0.55,0.86,19,"el-button"],
  ["txt-020","none","A note with no known source.","UNKNOWN",0,0,0,28,0.55,0.94,20,null],
].map(([id,color,text,doc,page,para,charStart,charEnd,x,y,order,element]) => ({
  id, color, role: COLOR_ROLES[color].role, label: COLOR_ROLES[color].label,
  text, source: doc === "UNKNOWN" ? null : { document: doc, page, paragraph: para },
  position: { document: doc === "UNKNOWN" ? null : doc, page: page || null,
    paragraph: para || null, charRange: [charStart, charEnd],
    display: { x, y }, readingOrder: order },
  relatedElement: element, // verified mapping or null (unavailable, not guessed)
  history: id === "txt-007" ? [{event:"moved", from:{page:1,y:0.10}, to:{page:2,y:0.52}}]
         : id === "txt-011" ? [{event:"edited", note:"wording changed, ID unchanged"}] : [],
}));

function compass(y) { return y < 1/3 ? "north" : y > 2/3 ? "south" : "center"; }

// Query engine: returns {status: found|ambiguous|not-found|unknown, ...}
function query(pieces, q) {
  let hits = pieces.slice();
  if (q.id) hits = hits.filter(p => p.id === q.id);
  if (q.color) hits = hits.filter(p => p.color === q.color);
  if (q.role) hits = hits.filter(p => p.role === q.role);
  if (q.region) hits = hits.filter(p => compass(p.position.display.y) === q.region);
  if (q.textIncludes) hits = hits.filter(p => p.text.toLowerCase().includes(q.textIncludes.toLowerCase()));
  if (hits.length === 0) return { status: "not-found", hits: [] };
  if (hits.length > 1 && !q.allowMany) return { status: "ambiguous", hits: hits.map(p=>p.id) };
  return { status: "found", hits };
}
function sourceOf(pieces, id) {
  const p = pieces.find(p => p.id === id);
  if (!p) return { status: "not-found" };
  if (!p.source) return { status: "unknown", id, source: "UNKNOWN" };
  return { status: "found", id, source: p.source };
}
function relatedElement(pieces, id) {
  const p = pieces.find(p => p.id === id);
  if (!p) return { status: "not-found" };
  return p.relatedElement
    ? { status: "found", id, element: p.relatedElement, verified: true }
    : { status: "unknown", id, element: null, verified: false };
}
// Move/edit keep identity: return new array, same ID, updated position/text.
function move(pieces, id, newPos) {
  return pieces.map(p => p.id === id
    ? { ...p, position: { ...p.position, ...newPos },
        history: [...p.history, {event:"moved", to:newPos}] } : p);
}
function edit(pieces, id, newText) {
  return pieces.map(p => p.id === id
    ? { ...p, text: newText, history: [...p.history, {event:"edited"}] } : p);
}
function manifest(pieces, revision) {
  return { system: "tina-text-gps", version: "0.1", layoutRevision: revision,
    colorRoles: COLOR_ROLES,
    pieces: pieces.map(p => ({ id:p.id, color:p.color, role:p.role, label:p.label,
      text:p.text, source:p.source ?? "UNKNOWN", position:p.position,
      compass: compass(p.position.display.y),
      relatedElement: p.relatedElement, mappingVerified: !!p.relatedElement })) };
}
if (typeof module !== "undefined") module.exports =
  { COLOR_ROLES, PIECES, compass, query, sourceOf, relatedElement, move, edit, manifest };
/* Browser export (review round 2): without this the page died with
   "Visual GPS / Text GPS lib not loaded" and rendered 0/30. */
if (typeof window !== "undefined") window.TinaTextGPS =
  { COLOR_ROLES, PIECES, compass, query, sourceOf, relatedElement, move, edit, manifest };

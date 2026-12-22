"use strict";
// A/B/C machine-side comparison only. Human speed NOT measured (UNKNOWN).
// A plain text: linear scan reading every piece until match.
// B color only: scan colored pieces, ambiguous duplicates need extra checks.
// C Text GPS: manifest query by color+role+region/id.
const { PIECES, query, compass } = require("../text-gps.js");
const tasks = [
  { name:"find deadline (yellow)", target:"txt-012",
    c:{color:"yellow",textIncludes:"deadline"} },
  { name:"warning at bottom", target:"txt-019",
    c:{role:"warning",region:"south"} },
  { name:"source of payment text", target:"txt-005", c:{id:"txt-005"} },
];
function scanA(target){ let steps=0; for(const p of PIECES){steps++; if(p.id===target) break;} return steps; }
function scanB(target){ const t=PIECES.find(p=>p.id===target); let steps=0;
  for(const p of PIECES.filter(p=>p.color===t.color)){steps++; if(p.id===target) break;} return steps; }
for (const t of tasks) {
  const r = query(PIECES, t.c);
  console.log(JSON.stringify({ task:t.name, target:t.target,
    A_plain_steps: scanA(t.target), B_color_steps: scanB(t.target),
    C_gps_status: r.status, C_gps_hits: r.hits.map(h=>h.id||h) }));
}
console.log("NOTE: steps = pieces inspected by machine scan. Human time/accuracy UNKNOWN, not measured.");

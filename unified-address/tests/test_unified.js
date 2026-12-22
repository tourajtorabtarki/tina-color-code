"use strict";
const {createSystem,EXPERIMENTAL,REGISTERED_42}=require("../unified.js");
const {seed}=require("../demo-data.js");
let pass=0,fail=0;const results=[];
function t(name,fn){try{fn();pass++;results.push([name,"PASS"]);}catch(e){fail++;results.push([name,"FAIL: "+e.message]);}}
function eq(a,b,m){if(a!==b)throw new Error((m||"")+" expected "+b+" got "+a);}
function ok(v,m){if(!v)throw new Error(m||"not ok");}
const sys=seed(createSystem());
// Identity
t("10 buttons + 20 texts",()=>eq(sys.all().length,30));
t("IDs unique",()=>eq(new Set(sys.all().map(e=>e.id)).size,30));
t("experimental prefixes not in registered 42",()=>{ok(!REGISTERED_42.includes("txt"));ok(!REGISTERED_42.includes("elm"));});
t("identity survives color change",()=>{sys.update("elm_play",{color:"red"});eq(sys.get("elm_play").id,"elm_play");eq(sys.get("elm_play").color,"red");sys.update("elm_play",{color:"green"});});
t("identity survives move (live-measured)",()=>{const s2=seed(createSystem());
  const els=s2.all().map((e,i)=>({dataset:{tinaId:e.id},
    _r:{x:(i%5)*200,y:Math.floor(i/5)*100,width:180,height:80},
    getBoundingClientRect(){return this._r;}}));
  const root={querySelectorAll:()=>els.filter(e=>e._r),
    getBoundingClientRect:()=>({x:0,y:0,width:1000,height:800})};
  s2.bindDom(root);s2.measureAll();
  els.find(e=>e.dataset.tinaId==="elm_stop")._r={x:40,y:600,width:160,height:80};
  s2.measureAll();
  eq(s2.get("elm_stop").id,"elm_stop");eq(s2.get("elm_stop").position.compass,"South-West");
  eq(s2.get("elm_stop").positionSource,"live-measured");});
t("text edit bumps revision, ID + history kept",()=>{const r0=sys.get("txt_011").revision;
  sys.update("txt_011",{text:"Address confirmed again."});eq(sys.get("txt_011").revision,r0+1);
  ok(sys.get("txt_011").history.length>0);});
// Position / compass
t("compass deterministic thirds",()=>{const {compass}=require("../unified.js");
  eq(compass(0.1,0.1),"North-West");eq(compass(0.5,0.5),"Center");eq(compass(0.9,0.9),"South-East");
  eq(compass(1/3,1/3),"Center");});
t("typed-in position rejected",()=>{let threw=false;
  try{sys.register({id:"elm_fake",type:"element",color:"red",position:{x:0,y:0}});}catch(e){threw=true;}ok(threw);});
// Duplicate color / ambiguity
t("duplicate color ambiguous, no arbitrary pick",()=>{const r=sys.identify({color:"yellow",type:"text"});
  eq(r.status,"ambiguous");ok(r.matches.length>=4);});
t("color+compass narrows or declares",()=>{const r=sys.identify({color:"red",type:"text",compass:"South"});
  ok(["ok","ambiguous","not-found"].includes(r.status));});
t("exact ID ok",()=>eq(sys.identify({id:"elm_play"}).status,"ok"));
t("unknown ID not-found, not fabricated",()=>eq(sys.identify({id:"elm_nope"}).status,"not-found"));
// Source / relations
t("unknown source stays UNKNOWN",()=>eq(sys.sourceOf("txt_020").status,"UNKNOWN"));
t("known source traceable",()=>eq(sys.sourceOf("txt_003").source.doc,"doc-plan"));
t("recorded relation present",()=>ok(sys.get("txt_019").relations.some(r=>r.to==="elm_stop")));
t("relation to missing target declared unknown",()=>eq(sys.relate("txt_001","elm_ghost","x").status,"unknown-target"));
// Manifest
t("manifest complete + revision",()=>{const m=sys.manifest();eq(m.elements.length,30);
  ok(m.elements.every(e=>e.stableId&&e.color&&e.label));eq(sys.checkManifest(m).status,"current");});
t("stale manifest detected",()=>{const m=sys.manifest();sys.update("elm_like",{color:"pink"});
  eq(sys.checkManifest(m).status,"stale");});
// Red-team attacks
t("RT duplicate ID rejected",()=>{let threw=false;try{sys.register({id:"elm_play",type:"element",color:"red"});}catch(e){threw=true;}ok(threw);});
t("RT ID change rejected",()=>{let threw=false;try{sys.update("elm_play",{id:"elm_hacked"});}catch(e){threw=true;}ok(threw);});
t("RT invalid namespace rejected",()=>{let threw=false;try{sys.register({id:"hum_evil",type:"element",color:"red"});}catch(e){threw=true;}ok(threw);});
t("RT removed ID never reused",()=>{const s=seed(createSystem());s.remove("elm_help");
  let threw=false;try{s.register({id:"elm_help",type:"element",color:"red"});}catch(e){threw=true;}ok(threw);});
t("RT deleted element not identified",()=>{const s=seed(createSystem());s.remove("elm_help");
  eq(s.identify({id:"elm_help"}).status,"not-found");});
t("RT ambiguous prompt no random pick",()=>{for(let i=0;i<20;i++)eq(sys.identify({color:"green"}).status,"ambiguous");});
t("RT color never alone: label+role present",()=>ok(sys.all().every(e=>e.label&&e.role)));
console.log(results.map(r=>r[1]+"  "+r[0]).join("\n"));
console.log(`\nUnified tests: ${pass}/${pass+fail} PASS`);
process.exit(fail?1:0);

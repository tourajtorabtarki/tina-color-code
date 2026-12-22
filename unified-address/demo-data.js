"use strict";
/* Demo seed: 10 buttons (real actions) + 20 text pieces.
   NO positions here: positions are measured live from the DOM.
   Duplicate colors on purpose. txt_020 source UNKNOWN.
   Documents register with their actual content (the pieces below,
   blank-line separated); citations quote exact char ranges, and the
   system hashes the content. Provenance: declared/UNKNOWN.
   Seed relations cite this file as authored-mapping: "recorded"
   only where the system can read the file and find the endpoint
   mapping (Node); in a browser they stay "declared", honestly.
   Neither label checks the semantic relation kind. */
(function(root){
  const BUTTONS=[
    ["elm_play","green","Play","plays a tone"],["elm_pause","yellow","Pause","pauses"],
    ["elm_stop","red","Stop","stops"],["elm_next","blue","Next","next item"],
    ["elm_prev","blue","Previous","previous item"],["elm_like","pink","Like","marks favourite"],
    ["elm_share","teal","Share","shares"],["elm_save","green","Save","saves"],
    ["elm_help","purple","Help","shows help"],["elm_home","orange","Home","goes home"]];
  const TEXTS=[
    ["txt_001","yellow","Release date is January 15.","doc-plan"],["txt_002","none","The team met on Monday.","doc-plan"],
    ["txt_003","red","Warning: do not share your password.","doc-plan"],["txt_004","blue","See section 4 of the manual.","doc-manual"],
    ["txt_005","green","Payment verified by the bank.","doc-bank"],["txt_006","yellow","Budget approved: five thousand.","doc-plan"],
    ["txt_007","none","Moved note about the meeting room.","doc-plan"],["txt_008","red","Warning: battery is almost empty.","doc-device"],
    ["txt_009","blue","Reference: ISO 8601 date format.","doc-manual"],["txt_010","none","Lunch is at noon.","doc-home"],
    ["txt_011","green","Address confirmed by the post office.","doc-post"],["txt_012","yellow","Deadline moved to Friday.","doc-plan"],
    ["txt_013","none","The garden gate opens at seven.","doc-home"],["txt_014","red","Warning: road closed ahead.","doc-map"],
    ["txt_015","blue","Reference: chapter 9, page 40.","doc-manual"],["txt_016","green","Identity verified with two factors.","doc-bank"],
    ["txt_017","none","Tea is ready in the kitchen.","doc-home"],["txt_018","yellow","Ticket price doubles tomorrow.","doc-travel"],
    ["txt_019","red","Warning: do not press this button.","doc-device"],["txt_020","none","A note with no known source.",null]];
  const RELATIONS=[["txt_003","elm_help","explains"],["txt_019","elm_stop","warns-about"],
    ["txt_005","elm_save","confirms"],["txt_012","elm_next","relates"]];
  const DOCUMENTS=["doc-plan","doc-manual","doc-bank","doc-device",
    "doc-post","doc-home","doc-map","doc-travel"];
  /* Document content built from the pieces that cite it, so every
     citation's char range quotes the document exactly. */
  const DOC_CONTENT={}, DOC_SOURCE={};
  DOCUMENTS.forEach(d=>{DOC_CONTENT[d]="";});
  TEXTS.forEach(([id,color,text,doc],i)=>{
    if(!doc)return;
    const para=DOC_CONTENT[doc]?DOC_CONTENT[doc].split("\n\n").length+1:1;
    const start=DOC_CONTENT[doc]?DOC_CONTENT[doc].length+2:0;
    DOC_CONTENT[doc]+=(DOC_CONTENT[doc]?"\n\n":"")+text;
    DOC_SOURCE[id]={doc,page:1,paragraph:para,charStart:start,
      charEnd:start+text.length,readingOrder:i+1};});
  function seed(sys,opts){
    opts=opts||{};
    const has=id=>!!sys.get(id);
    DOCUMENTS.forEach(d=>sys.registerDocument(d,{content:DOC_CONTENT[d]}));
    BUTTONS.forEach(([id,color,name,action])=>{
      if(opts.skipExisting&&has(id))return;
      try{sys.register({id,type:"element",name,color,action});}catch(e){if(!opts.skipExisting)throw e;}});
    TEXTS.forEach(([id,color,text,doc],i)=>{
      if(opts.skipExisting&&has(id))return;
      try{sys.register({id,type:"text",color,text,
        source:doc?DOC_SOURCE[id]:null});}
      catch(e){if(!opts.skipExisting)throw e;}});
    RELATIONS.forEach(([a,b,k])=>{
      if(!has(a)||!has(b))return;
      if(sys.get(a).relations.some(r=>r.to===b))return;
      sys.relate(a,b,k);
      /* Named evidence only. Recorded iff the system reads this
         file and finds the endpoint tuple; otherwise declared. */
      sys.assessRelation(a,b,{method:"authored-mapping",
        ref:"demo-data.js RELATIONS "+a+"->"+b});});
    return sys;
  }
  const api={BUTTONS,TEXTS,RELATIONS,seed};
  if(typeof module!=="undefined")module.exports=api; root.TinaDemoData=api;
})(typeof window!=="undefined"?window:globalThis);

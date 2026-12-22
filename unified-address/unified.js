"use strict";
/* Tina Unified Address System v0.6 — ARCHIVED / NOT DEPLOYED
   Light connector: Global Code identity grammar + Color Address +
   Visual GPS + Text GPS. Identity != display.
   v0.2-v0.4 fixed review rounds 1-3. v0.5 only relabels
   relationship evidence after round 4; features remain frozen.
   v0.6 fixes the Claude change-integrity deletion bug (audit
   7 PASS / 9 FAIL): a registered item deleted from the screen
   still read "agree"/"current" after remeasuring cleared its
   stored position. Now verifyAgainstDom reports ANY registered
   item missing from the page, measureAll invalidates relations
   touching a missing item, and a missing item's manifest
   evidence is UNKNOWN. Code changes are out of scope (see SPEC):
   no link to the code that runs is stored or claimed.
   Round 3 context:
   reproduced first as tests/test_regression_review3.js (0/10 on v0.3):
   - relationship evidence is never "verified": an exact-token
     content mention is "referenced" (lexical only; "stop by" does
     not establish warns-about), while an authored/DOM mapping the
     system finds is "recorded" (the relation kind/semantics are
     not checked). Authored mappings the system cannot read/find
     remain "declared";
   - on-screen text compared EXACTLY (appended text disagrees);
   - manifest runs the screen check and carries its result; a
     disagreeing manifest is never "current";
   - inline background/border color drift detected;
   - transparent (opacity 0 / transparent text) and fully off-screen
     elements are not live;
   - documents register only with verifiable content (system hash);
     a citation's char range must quote the registered text exactly.
     Document provenance remains declared/UNKNOWN, never invented.
   Positions are MEASURED live from bound DOM elements, never typed in.
   Visual GPS and Text GPS are imported (lib/), not re-implemented.
   Experimental namespaces txt_/elm_ live ONLY in this layer;
   original Tina Global Code v0.2 is unchanged. Benefit: UNKNOWN. */
(function (root) {
  const VisualGPS = (typeof module !== "undefined" && module.exports)
    ? require("./lib/visual-gps.js") : root.TinaVisualGPS;
  const TextGPS = (typeof module !== "undefined" && module.exports)
    ? require("./lib/text-gps.js") : root.TinaTextGPS;
  if (!VisualGPS || !TextGPS) throw new Error("Visual GPS / Text GPS lib not loaded");

  const REGISTERED_42 = ["hum","org","agt","rbt","bld","spc","dev","prd","itm","cmp","pwr","wat","gas","thr","grd","inf","veh","med","rxp","fud","pol","cap","prm","evt","run","rec","clm","evd","ppt","sch","std","reg","auth","loc","grd","sen","act","sys","svc","mat","mdl","skl","tol"];
  const EXPERIMENTAL = { txt: "text piece", elm: "visual element" };
  const ID_RE = /^(txt|elm)_[A-Za-z0-9-]{1,64}$/;
  const COLOR_ROLES = Object.assign({}, TextGPS.COLOR_ROLES, {
    purple:{role:"action",label:"● Action"}, orange:{role:"action",label:"● Action"},
    pink:{role:"action",label:"● Action"}, teal:{role:"action",label:"● Action"},
    brown:{role:"action",label:"● Action"}, gray:{role:"action",label:"● Action"}
  });
  const CONTENT_FIELDS = ["text", "name", "action"];
  /* Caller may supply ONLY these fields. Relations, evidence, position,
     positionSource, sourceStatus, label/role, revision, history are
     system-owned: hand-writing them is rejected, not silently kept. */
  const REGISTER_FIELDS = ["id", "type", "name", "color", "action", "text", "source"];
  const UPDATE_FIELDS = ["name", "color", "action", "text", "source"];
  let instanceCounter = 0;

  function rejectForeignFields(obj, allowed, what) {
    for (const k of Object.keys(obj || {}))
      if (!allowed.includes(k))
        throw new Error(what + " field not caller-suppliable: " + k);
  }
  /* Inline style declarations, from el.style and/or the style=""
     attribute (a reviewer may set either). */
  function inlineStyle(el) {
    const out = {};
    const st = el.style || {};
    for (const k of ["display","visibility","opacity","color","background",
                     "backgroundColor","borderColor","borderLeftColor","borderLeft"])
      if (st[k] !== undefined && st[k] !== "") out[k] = String(st[k]);
    const attr = el.getAttribute && el.getAttribute("style");
    if (attr) for (const decl of String(attr).split(";")) {
      const i = decl.indexOf(":"); if (i < 0) continue;
      const key = decl.slice(0, i).trim().replace(/-([a-z])/g,
        (m, c) => c.toUpperCase());
      if (!(key in out)) out[key] = decl.slice(i + 1).trim();
    }
    return out;
  }
  function computedStyle(el) {
    if (typeof window !== "undefined" && window.getComputedStyle) {
      try { return window.getComputedStyle(el); }
      catch (e) { /* not a real element; fall through */ }
    }
    return null;
  }
  function isTransparentColor(v) {
    if (!v) return false;
    const s = String(v).trim().toLowerCase();
    return s === "transparent" || /^rgba\([^)]*,\s*0(?:\.0+)?\s*\)$/.test(s);
  }
  /* Why an element is not live on screen, or null if it is.
     Hidden, transparent, and fully off-screen are all NOT live:
     no position, no compass, evidence UNKNOWN. */
  function visibilityState(el, rect, parent) {
    const st = inlineStyle(el), cs = computedStyle(el);
    if (el.hidden === true || st.display === "none" ||
        st.visibility === "hidden" || st.visibility === "collapse" ||
        (cs && (cs.display === "none" || cs.visibility === "hidden" ||
                cs.visibility === "collapse")) ||
        (rect && (rect.width === 0 || rect.height === 0)))
      return "hidden";
    const opacity = st.opacity !== undefined ? parseFloat(st.opacity)
      : cs && cs.opacity !== undefined && cs.opacity !== ""
        ? parseFloat(cs.opacity) : null;
    if (opacity === 0 || isTransparentColor(st.color) ||
        (cs && isTransparentColor(cs.color)))
      return "transparent";
    if (rect && parent &&
        (rect.x + rect.width <= parent.x || rect.x >= parent.x + parent.width ||
         rect.y + rect.height <= parent.y || rect.y >= parent.y + parent.height))
      return "off-screen";
    return null;
  }
  function isHidden(el, rect) { return visibilityState(el, rect, null) !== null; }

  /* Canonical color name for an inline color value, so an inline
     background/border change is compared with the address color.
     Demo palette hexes + basic CSS names + rgb() equivalents. */
  const HEX_COLORS = { "4caf50":"green", "008000":"green", "ffeb3b":"yellow",
    "ffff00":"yellow", "f44336":"red", "ff0000":"red", "2196f3":"blue",
    "0000ff":"blue", "f48fb1":"pink", "ffc0cb":"pink", "4db6ac":"teal",
    "008080":"teal", "ba68c8":"purple", "800080":"purple",
    "ffb74d":"orange", "ffa500":"orange", "a52a2a":"brown",
    "808080":"gray", "000000":"black", "ffffff":"white" };
  const NAMED_COLORS = ["green","yellow","red","blue","pink","teal",
    "purple","orange","brown","gray","grey","black","white","none"];
  function canonicalColor(value) {
    if (!value) return null;
    const s = String(value).trim().toLowerCase();
    if (isTransparentColor(s)) return "transparent";
    if (NAMED_COLORS.includes(s)) return s === "grey" ? "gray" : s;
    let m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/.exec(s);
    if (m) { const h = m[1].length === 3
        ? m[1].split("").map(c => c + c).join("") : m[1];
      return HEX_COLORS[h] || ("#" + h); }
    m = /^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/.exec(s);
    if (m) { const h = m.slice(1).map(n =>
        Number(n).toString(16).padStart(2, "0")).join("");
      return HEX_COLORS[h] || ("#" + h); }
    /* Shorthand (background / border-left): first color token wins. */
    for (const tok of s.split(/\s+/)) {
      const c = canonicalColor(tok);
      if (c) return c;
    }
    return null;
  }
  function inlineColors(el) {
    const st = inlineStyle(el), out = [];
    for (const k of ["backgroundColor","background","borderLeftColor",
                     "borderColor","borderLeft"])
      if (st[k]) out.push({ property: k, value: st[k],
                            canonical: canonicalColor(st[k]) });
    return out;
  }
  function escapeRe(s) { return String(s).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }
  /* Exact-token reference: "Stop" the word, not "Stopwatch". */
  function exactReference(hay, needle) {
    if (!needle) return false;
    return new RegExp("(?<![A-Za-z0-9_])" + escapeRe(needle) +
                      "(?![A-Za-z0-9_])", "i").test(hay || "");
  }

  function hashStr(s) { let h = 5381; for (let i = 0; i < s.length; i++)
    h = ((h << 5) + h + s.charCodeAt(i)) >>> 0; return h.toString(16); }
  function contentHash(rec) {
    return hashStr(CONTENT_FIELDS.map(f => rec[f] || "").join("\u0001"));
  }
  function copy(o) { return o == null ? o : JSON.parse(JSON.stringify(o)); }
  function roleOf(color) { return COLOR_ROLES[color] || COLOR_ROLES.none; }

  /* Read a cited mapping file (Node only, package-local only) and
     look for the mapping declared in it: a RELATIONS from->to line
     or a ["from","to",...] tuple. Browser: no file access, false —
     authored mappings stay "declared" there, honestly. */
  function readMappingDeclaration(file, fromId, toId) {
    if (typeof require === "undefined" || typeof __dirname === "undefined")
      return false;
    let fs, path;
    try { fs = require("fs"); path = require("path"); }
    catch (e) { return false; }
    const root = path.resolve(__dirname);
    const candidates = [path.resolve(root, file),
                        path.resolve(root, "tests", file)];
    for (const cand of candidates) {
      if (cand !== root && !cand.startsWith(root + path.sep)) continue;
      let content;
      try { content = fs.readFileSync(cand, "utf8"); }
      catch (e) { continue; }
      const line = new RegExp("RELATIONS\\s+" + escapeRe(fromId) + "->" +
        escapeRe(toId) + "(?![\\w-])");
      const tuple = new RegExp("[\\[\\(]\\s*[\"']" + escapeRe(fromId) +
        "[\"']\\s*,\\s*[\"']" + escapeRe(toId) + "[\"']");
      if (line.test(content) || tuple.test(content)) return true;
    }
    return false;
  }

  function createSystem(opts) {
    opts = opts || {};
    const instanceId = "inst-" + (++instanceCounter) + "-" +
      hashStr(String(Date.now()) + Math.random());
    const items = new Map();
    const tombstones = new Set(opts.restore ? opts.restore.tombstones || [] : []);
    const documents = new Map();
    let revision = 0;
    let domRoot = null;
    let measuredViewport = null;

    /* Documents register ONLY with verifiable content. The system
       hashes the content itself; pages (form-feed separated) and
       paragraphs (blank-line separated) are derived from it, never
       caller-asserted. Provenance stays declared/UNKNOWN: content
       proves the document exists here, not where it came from. */
    function rangesOf(content, sepRe) {
      const ranges = []; let start = 0;
      for (const m of content.matchAll(sepRe)) {
        ranges.push([start, m.index]); start = m.index + m[0].length;
      }
      ranges.push([start, content.length]); return ranges;
    }
    function addDocument(id, meta) {
      if (!id) throw new Error("document id required");
      meta = meta || {};
      if (typeof meta.content !== "string" || meta.content.length === 0)
        throw new Error("document requires verifiable content: " + id);
      const contentHash = hashStr(meta.content);
      if (meta.contentHash !== undefined && meta.contentHash !== contentHash)
        throw new Error("document contentHash mismatch: " + id);
      if (meta.charLength !== undefined &&
          meta.charLength !== meta.content.length)
        throw new Error("document charLength mismatch: " + id);
      const pageRanges = rangesOf(meta.content, /\f/g);
      const paraRanges = rangesOf(meta.content, /\n\s*\n/g);
      if (meta.pages !== undefined && meta.pages !== pageRanges.length)
        throw new Error("document pages mismatch: " + id);
      if (meta.paragraphs !== undefined &&
          meta.paragraphs !== paraRanges.length)
        throw new Error("document paragraphs mismatch: " + id);
      const existing = documents.get(id);
      if (existing) {
        if (existing.contentHash !== contentHash)
          throw new Error("document id already registered with different content: " + id);
        return existing;
      }
      const doc = { id, content: meta.content, contentHash,
        charLength: meta.content.length, pages: pageRanges.length,
        paragraphs: paraRanges.length, pageRanges, paraRanges };
      documents.set(id, doc); return doc;
    }
    for (const [id, meta] of Object.entries(opts.documents || {}))
      addDocument(id, meta);
    function documentSummary(doc) {
      return { id: doc.id, contentHash: doc.contentHash,
        charLength: doc.charLength, pages: doc.pages,
        paragraphs: doc.paragraphs,
        evidence: "content-registered", provenance: "UNKNOWN" };
    }

    function validateSource(source, expectedText) {
      if (source == null) return null;
      if (typeof source !== "object" || !source.doc)
        throw new Error("source requires a document id");
      const meta = documents.get(source.doc);
      if (!meta) throw new Error("source document not registered: " + source.doc);
      const intAtLeast = (v, min, name) => {
        if (!Number.isInteger(v) || v < min)
          throw new Error("source " + name + " invalid: " + v); };
      intAtLeast(source.page, 1, "page");
      if (source.page > meta.pages)
        throw new Error("source page beyond document: " + source.page);
      intAtLeast(source.paragraph, 1, "paragraph");
      if (source.paragraph > meta.paragraphs)
        throw new Error("source paragraph beyond document: " + source.paragraph);
      intAtLeast(source.charStart, 0, "charStart");
      intAtLeast(source.charEnd, 1, "charEnd");
      if (source.charEnd <= source.charStart)
        throw new Error("source char range backwards: " +
          source.charStart + ".." + source.charEnd);
      if (source.charEnd > meta.charLength)
        throw new Error("source char range beyond document: " + source.charEnd);
      const [ps, pe] = meta.pageRanges[source.page - 1];
      if (source.charStart < ps || source.charEnd > pe)
        throw new Error("source char range not on cited page: " + source.page);
      const [qs, qe] = meta.paraRanges[source.paragraph - 1];
      if (source.charStart < qs || source.charEnd > qe)
        throw new Error("source char range not in cited paragraph: " +
          source.paragraph);
      /* The citation must quote the document exactly. */
      if (expectedText != null &&
          meta.content.slice(source.charStart, source.charEnd) !== expectedText)
        throw new Error("source range does not contain the cited text");
      if (source.readingOrder !== undefined)
        intAtLeast(source.readingOrder, 1, "readingOrder");
      const out = copy(source); out.documentHash = meta.contentHash;
      return out;
    }

    function guardNew(id) {
      if (!ID_RE.test(id)) throw new Error("invalid experimental ID: " + id);
      if (items.has(id) || tombstones.has(id))
        throw new Error("ID collision / non-reuse: " + id);
    }
    function invalidateRelationsTouching(id, reason) {
      let n = 0;
      for (const rec of items.values())
        for (const rel of rec.relations)
          if ((rec.id === id || rel.to === id) &&
              (["referenced", "recorded", "declared"].includes(rel.evidence))) {
            rel.evidence = "invalidated"; rel.invalidatedReason = reason; n++;
          }
      return n;
    }
    function snapshot(rec) { return copy(rec); }

    const sys = {
      instanceId,
      get revision() { return revision; },

      registerDocument(id, meta) {
        return documentSummary(addDocument(id, meta));
      },
      register(item) {
        rejectForeignFields(item, REGISTER_FIELDS, "register");
        guardNew(item.id);
        const rec = Object.assign(copy(item), { revision: 1, history: [],
          relations: [], position: null, positionSource: "unmeasured",
          visible: null, source: validateSource(item.source, item.text),
          sourceStatus: item.source ? "declared" : "UNKNOWN" });
        rec.label = roleOf(rec.color).label; rec.role = roleOf(rec.color).role;
        items.set(rec.id, rec); revision++; return snapshot(rec);
      },
      get(id) { const r = items.get(id); return r ? snapshot(r) : null; },
      all() { return [...items.values()].map(snapshot); },

      update(id, patch) {
        const rec = items.get(id); if (!rec) throw new Error("unknown ID: " + id);
        if (patch.id && patch.id !== id) throw new Error("stable ID cannot change");
        rejectForeignFields(patch, UPDATE_FIELDS.concat("id"), "update");
        const clean = copy(patch); delete clean.id;
        if (clean.source !== undefined)
          clean.source = validateSource(clean.source,
            clean.text !== undefined ? clean.text : rec.text);
        const contentChanged = CONTENT_FIELDS.some(
          f => clean[f] !== undefined && clean[f] !== rec[f]);
        rec.history.push({ revision: rec.revision, color: rec.color,
          text: rec.text || null, name: rec.name || null,
          source: copy(rec.source), sourceStatus: rec.sourceStatus });
        Object.assign(rec, clean, { id });
        rec.label = roleOf(rec.color).label; rec.role = roleOf(rec.color).role;
        if (contentChanged) invalidateRelationsTouching(id, "endpoint content edited");
        if (clean.text !== undefined && clean.source === undefined && contentChanged) {
          rec.source = null; rec.sourceStatus = "stale-after-edit";
        } else if (clean.source !== undefined) {
          rec.sourceStatus = clean.source ? "declared" : "UNKNOWN";
        }
        rec.revision++; revision++; return snapshot(rec);
      },

      remove(id) {
        if (!items.has(id)) return false;
        invalidateRelationsTouching(id, "endpoint deleted");
        items.delete(id); tombstones.add(id); revision++; return true;
      },

      relate(fromId, toId, kind) {
        const a = items.get(fromId); if (!a) throw new Error("unknown ID: " + fromId);
        if (!items.has(toId)) return { status: "unknown-target", from: fromId, to: toId };
        a.relations.push({ to: toId, kind, evidence: "unassessed", proof: null });
        revision++; return { status: "ok", evidence: "unassessed" };
      },
      /* Relationship evidence labels state only what was checked.
         They never use "verified", because none of these methods
         establishes that the semantic relation kind is true:
         - authored-mapping: ref "<file> RELATIONS <from>-><to>".
           "recorded" only if the system reads the cited package-local
           file itself (Node) and finds the endpoint mapping in it.
           Otherwise — nonexistent file, mapping absent, or browser
           with no file access — evidence is "declared". A recorded
           mapping does not check the claimed relation kind.
         - content-reference: from's text/name must reference to's
           name or ID as an exact token. Evidence is "referenced":
           a lexical mention only ("Please stop by the office" does
           not establish warns-about Stop).
         - dom-link: bound DOM element for `from` must carry
           data-tina-relation-to="<to>". Evidence is "recorded":
           the link is recorded on screen; its kind is unchecked.
         Arbitrary caller functions and caller-supplied proof content
         are rejected: the caller names evidence, the system checks
         only the narrow claim named above. */
      assessRelation(fromId, toId, proof) {
        const a = items.get(fromId), b = items.get(toId);
        if (!a || !b) throw new Error("unknown ID in relation");
        const rel = a.relations.find(r => r.to === toId);
        if (!rel) throw new Error("no such relation: " + fromId + " -> " + toId);
        if (!proof || !proof.method || !proof.ref)
          throw new Error("relation assessment requires named proof {method, ref}");
        for (const k of Object.keys(proof))
          if (!["method", "ref"].includes(k))
            throw new Error("proof field not caller-suppliable: " + k +
              " (name evidence the system checks)");
        let evidence = null, detail = null;
        if (proof.method === "authored-mapping") {
          const m = /^[\w./-]+\s+RELATIONS\s+(\S+)->(\S+)$/.exec(proof.ref);
          if (!m || m[1] !== fromId || m[2] !== toId)
            throw new Error("authored-mapping ref must name its endpoints: " + proof.ref);
          const file = proof.ref.split(/\s+/)[0];
          const found = readMappingDeclaration(file, fromId, toId);
          evidence = found ? "recorded" : "declared";
          detail = found
            ? "endpoint mapping recorded in cited file and read by system; relation kind not checked"
            : "declared only: cited file unreadable or mapping not found in it";
        } else if (proof.method === "content-reference") {
          const hay = (a.text || "") + " " + (a.name || "");
          if (!exactReference(hay, b.name) && !exactReference(hay, b.id))
            throw new Error("relation proof failed system check: " +
              proof.method + " " + proof.ref);
          evidence = "referenced";
          detail = "exact-token lexical reference read from records by system; semantic relation kind not checked";
        } else if (proof.method === "dom-link") {
          let found = false;
          if (domRoot) for (const el of domRoot.querySelectorAll("[data-tina-id]"))
            if (el.dataset.tinaId === fromId &&
                (el.dataset.tinaRelationTo === toId ||
                 (el.getAttribute && el.getAttribute("data-tina-relation-to") === toId)))
              found = true;
          if (!found)
            throw new Error("relation proof failed system check: " +
              proof.method + " " + proof.ref);
          evidence = "recorded";
          detail = "endpoint link recorded on screen and read by system; relation kind not checked";
        } else throw new Error("unknown proof method: " + proof.method);
        rel.evidence = evidence;
        rel.proof = { method: proof.method, ref: proof.ref, detail,
          semanticKindChecked: false,
          fromHash: contentHash(a), toHash: contentHash(b) };
        delete rel.invalidatedReason;
        revision++; return { status: "ok", evidence };
      },
      /* Legacy API name retained for compatibility. It assesses and
         relabels evidence as referenced/recorded/declared; it does
         not verify that a relationship claim is semantically true. */
      verifyRelation(fromId, toId, proof) {
        return sys.assessRelation(fromId, toId, proof);
      },
      bindDom(rootEl) {
        domRoot = rootEl;
        if (typeof window !== "undefined" && typeof document !== "undefined" &&
            rootEl === document) {
          const remeasure = () => sys.measureAll();
          window.addEventListener("resize", remeasure);
          if (typeof ResizeObserver !== "undefined")
            new ResizeObserver(remeasure).observe(document.body);
          if (typeof MutationObserver !== "undefined")
            new MutationObserver(remeasure).observe(document.body,
              { childList: true, subtree: true, attributes: true,
                characterData: true,
                attributeFilter: ["data-tina-id", "data-tina-color",
                  "style", "class", "hidden"] });
        }
        return sys.measureAll();
      },
      measureAll() {
        if (!domRoot) return { status: "unbound", measured: 0 };
        const parent = (domRoot.getBoundingClientRect ? domRoot : domRoot.documentElement).getBoundingClientRect();
        measuredViewport = { width: parent.width, height: parent.height };
        const seen = new Set(); let changed = false;
        for (const el of domRoot.querySelectorAll("[data-tina-id]")) {
          const id = el.dataset.tinaId, rec = items.get(id);
          if (!rec) continue; seen.add(id);
          const rect = el.getBoundingClientRect();
          const notLive = visibilityState(el, rect, parent);
          if (notLive) {
            if (rec.positionSource !== notLive || rec.position ||
                rec.visible !== false) {
              rec.position = null; rec.positionSource = notLive;
              rec.visible = false; changed = true;
            }
            continue;
          }
          const pos = VisualGPS.normalize(rect, parent);
          if (JSON.stringify(rec.position) !== JSON.stringify(pos) ||
              rec.positionSource !== "live-measured" || rec.visible !== true) {
            rec.position = pos; rec.positionSource = "live-measured";
            rec.visible = true; changed = true;
          }
        }
        for (const rec of items.values())
          if (!seen.has(rec.id)) {
            /* Deleted from the screen (or never rendered): clear the
               address AND invalidate relations touching it. Done on
               every measure, not only the transition, so a relation
               assessed while the item was already missing cannot
               survive into a manifest. If the element returns, the
               relations stay invalidated until reassessed. */
            if (invalidateRelationsTouching(rec.id,
                  "endpoint missing from DOM")) changed = true;
            if (rec.positionSource !== "missing-from-dom" || rec.position ||
                rec.visible !== false) {
              rec.position = null; rec.positionSource = "missing-from-dom";
              rec.visible = false; changed = true;
            }
          }
        if (changed) revision++;
        return { status: "ok", measured: seen.size };
      },
      /* Screen vs registry: position AND exact on-screen text AND
         color (class, data attribute, AND inline background/border)
         AND visibility (hidden / transparent / off-screen). Renamed,
         appended-to, recolored, or vanished elements disagree even
         if their rect never moved. Does not update state. */
      verifyAgainstDom(tolerance) {
        if (!domRoot) return { status: "unbound", mismatches: [] };
        const tol = tolerance == null ? 0.01 : tolerance;
        const parent = (domRoot.getBoundingClientRect ? domRoot : domRoot.documentElement).getBoundingClientRect();
        const knownColors = Object.keys(COLOR_ROLES);
        const mismatches = [], seen = new Set();
        for (const el of domRoot.querySelectorAll("[data-tina-id]")) {
          const id = el.dataset.tinaId, rec = items.get(id);
          if (!rec) { mismatches.push({ id, reason: "in DOM, not in registry" }); continue; }
          seen.add(id);
          const rect = el.getBoundingClientRect();
          const notLive = visibilityState(el, rect, parent);
          const registryNotLive = ["hidden","transparent","off-screen",
            "missing-from-dom"].includes(rec.positionSource)
            ? rec.positionSource : null;
          if (notLive !== registryNotLive)
            mismatches.push({ id, reason: (notLive || "visible") +
              " on screen, " + (registryNotLive || "live") + " in registry" });
          if (!notLive) {
            const pos = VisualGPS.normalize(rect, parent);
            if (!rec.position) mismatches.push({ id, reason: "unmeasured" });
            else if (Math.abs(rec.position.center.x - pos.center.x) > tol ||
                     Math.abs(rec.position.center.y - pos.center.y) > tol ||
                     rec.position.compass !== pos.compass)
              mismatches.push({ id, reason: "position drift",
                stored: rec.position.compass, live: pos.compass });
          }
          /* EXACT text: appended or prepended words disagree. */
          const screenText = (el.textContent || "").replace(/\s+/g, " ").trim();
          const icon = rec.label.split(" ")[0];
          const expectedText = rec.type === "text"
            ? rec.label + " \u2014 " + (rec.text || "") + " " + rec.id
            : icon + " " + (rec.name || "");
          if (screenText !== expectedText)
            mismatches.push({ id, reason: "text drift", screen: screenText,
              registry: expectedText });
          const classColors = String(el.className || "").split(/\s+/)
            .filter(c => knownColors.includes(c));
          const attrColor = el.dataset.tinaColor ||
            (el.getAttribute && el.getAttribute("data-tina-color")) || null;
          const inlineBad = inlineColors(el).filter(c =>
            c.canonical !== rec.color);
          if ((attrColor && attrColor !== rec.color) ||
              (classColors.length && !classColors.includes(rec.color)) ||
              (!classColors.length && rec.color !== "none" && el.className !== undefined) ||
              inlineBad.length)
            mismatches.push({ id, reason: "color drift",
              screen: inlineBad.length
                ? inlineBad.map(c => c.property + ":" + c.value).join(",")
                : attrColor || classColors.join(",") || null,
              registry: rec.color });
        }
        /* ANY registered item absent from the page disagrees —
           even after measureAll() cleared its stored position
           (the v0.5 deletion bug: deleted text/button read
           "agree" and the manifest read "current"). */
        for (const rec of items.values())
          if (!seen.has(rec.id))
            mismatches.push({ id: rec.id, reason: "in registry, missing from DOM" });
        return { status: mismatches.length ? "disagree" : "agree", mismatches };
      },
      identify(query) {
        let m = [...items.values()];
        if (query.id) m = m.filter(e => e.id === query.id);
        if (query.type) m = m.filter(e => e.type === query.type);
        if (query.color) m = m.filter(e => e.color === query.color);
        if (query.role) m = m.filter(e => e.role === query.role);
        if (query.compass) m = m.filter(e => e.position && e.position.compass === query.compass);
        if (query.text) m = m.filter(e =>
          (e.text || e.name || "").toLowerCase().includes(query.text.toLowerCase()));
        /* A registered item deleted from the screen is "missing",
           never "ok" — an AI checking only the status must not be
           told a vanished element was identified. */
        if (m.length === 1 && m[0].positionSource === "missing-from-dom")
          return { status: "missing", element: snapshot(m[0]) };
        if (m.length === 1) return { status: "ok", element: snapshot(m[0]) };
        if (m.length === 0) return { status: "not-found", matches: [] };
        return { status: "ambiguous", matches: m.map(snapshot) };
      },
      sourceOf(id) {
        const rec = items.get(id); if (!rec) return { status: "not-found" };
        return rec.source && rec.sourceStatus === "declared"
          ? { status: "ok", source: copy(rec.source) } : { status: "UNKNOWN" };
      },

      /* Manifest is generated from live state AND runs the screen
         check: the result travels inside the manifest, so an AI
         reading only the manifest sees disagreement instead of a
         confident wrong address. */
      manifest() {
        if (domRoot) sys.measureAll();
        const screenCheck = domRoot ? sys.verifyAgainstDom()
          : { status: "unbound", mismatches: [] };
        const elements = [...items.values()].map(e => ({
          stableId: e.id, type: e.type, name: e.name || null,
          color: e.color, label: e.label, role: e.role,
          position: copy(e.position), positionSource: e.positionSource,
          visible: e.visible,
          text: e.text || null,
          source: e.sourceStatus === "declared" ? copy(e.source) : null,
          sourceStatus: e.sourceStatus,
          relations: copy(e.relations), revision: e.revision,
          evidence: e.positionSource === "missing-from-dom" ? "UNKNOWN"
            : e.type === "text"
            ? (e.sourceStatus === "declared" ? "declared" : "UNKNOWN")
            : (e.positionSource === "live-measured" ? "live-measured" : "UNKNOWN")
        }));
        const body = { system: "Tina Unified Address", version: "0.6",
          status: "ARCHIVED / NOT DEPLOYED", instanceId,
          layoutRevision: revision, viewport: measuredViewport,
          experimentalNamespaces: EXPERIMENTAL, screenCheck,
          documents: [...documents.values()].map(documentSummary),
          tombstones: [...tombstones].sort(), elements };
        /* Hash covers the WHOLE body — instance, revision, viewport,
           screen check, documents, tombstones, elements. */
        body.contentHash = hashStr(JSON.stringify(body));
        return body;
      },
      checkManifest(m) {
        if (!m) return { status: "stale", reason: "no manifest" };
        if (m.instanceId !== instanceId)
          return { status: "foreign", manifestInstance: m.instanceId || null, instanceId };
        const { contentHash, ...rest } = m;
        if (hashStr(JSON.stringify(rest)) !== contentHash)
          return { status: "tampered" };
        /* A manifest whose own screen check disagrees is never
           current, and neither is one from before screen drift:
           regenerating now re-runs the check, so hashes diverge. */
        if (m.screenCheck && m.screenCheck.status === "disagree")
          return { status: "disagree", mismatches: m.screenCheck.mismatches };
        if (m.layoutRevision !== revision)
          return { status: "stale", manifestRevision: m.layoutRevision,
                   currentRevision: revision };
        const live = sys.manifest();
        if (live.screenCheck.status === "disagree")
          return { status: "disagree", mismatches: live.screenCheck.mismatches };
        if (live.contentHash !== m.contentHash)
          return { status: "stale", reason: "live state changed" };
        return { status: "current" };
      },

      exportState() {
        return { version: "0.6", tombstones: [...tombstones],
                 liveIds: [...items.keys()] };
      }
    };
    return sys;
  }

  const api = { createSystem, compass: VisualGPS.compass,
    normalize: VisualGPS.normalize, COLOR_ROLES, EXPERIMENTAL,
    REGISTERED_42, ID_RE, VisualGPS, TextGPS };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.TinaUnified = api;
})(typeof window !== "undefined" ? window : globalThis);

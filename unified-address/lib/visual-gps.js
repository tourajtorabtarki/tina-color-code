"use strict";
/* Tina Visual GPS v0.1 — SCREEN <-> COLOR <-> STABLE ID <-> POSITION <-> AI MANIFEST
   Identity is the stable ID only. Color and position are descriptive
   properties; neither is ever used as the sole identifier. */
(function (root) {
  const COMPASS = [
    ["North-West", "North", "North-East"],
    ["West", "Center", "East"],
    ["South-West", "South", "South-East"],
  ];
  /* Deterministic boundaries: center point in thirds of the parent.
     cx < 1/3 -> West column, cx > 2/3 -> East column, else Center column.
     Same rule for cy with North/South. Exactly 1/3 or 2/3 -> Center band. */
  function compass(cx, cy) {
    const col = cx < 1 / 3 ? 0 : cx > 2 / 3 ? 2 : 1;
    const row = cy < 1 / 3 ? 0 : cy > 2 / 3 ? 2 : 1;
    return COMPASS[row][col];
  }
  /* rect/parent: {x,y,width,height} in any unit (px). Returns normalized
     0..1 coordinates relative to the parent container. */
  function normalize(rect, parent) {
    const x = (rect.x - parent.x) / parent.width;
    const y = (rect.y - parent.y) / parent.height;
    const width = rect.width / parent.width;
    const height = rect.height / parent.height;
    const center = { x: x + width / 2, y: y + height / 2 };
    return { x, y, width, height, center, compass: compass(center.x, center.y) };
  }
  function createRegistry() {
    const elements = new Map(); // stable ID -> element record
    let layoutRevision = 0;
    return {
      get layoutRevision() { return layoutRevision; },
      register(el) {
        if (!el.id) throw new Error("stable ID required");
        if (elements.has(el.id)) throw new Error("duplicate stable ID: " + el.id);
        elements.set(el.id, Object.assign({}, el));
        layoutRevision++;
        return el.id;
      },
      remove(id) { if (elements.delete(id)) layoutRevision++; },
      /* Color/position changes never change identity. */
      update(id, patch) {
        const el = elements.get(id);
        if (!el) throw new Error("unknown ID: " + id);
        if (patch.id && patch.id !== id) throw new Error("stable ID cannot change");
        Object.assign(el, patch, { id });
        layoutRevision++;
        return el;
      },
      setRect(id, rect, parent) {
        const el = elements.get(id);
        if (!el) throw new Error("unknown ID: " + id);
        el.position = normalize(rect, parent);
        layoutRevision++;
        return el.position;
      },
      get(id) { return elements.get(id) || null; },
      all() { return [...elements.values()]; },
      /* AI identification by any combination of id/color/compass/name.
         Returns {status:"ok",element} | {status:"ambiguous",matches}
         | {status:"not-found",matches:[]}. Never picks arbitrarily. */
      identify(query) {
        let matches = this.all();
        if (query.id) matches = matches.filter((e) => e.id === query.id);
        if (query.color) matches = matches.filter((e) => e.color === query.color);
        if (query.name) matches = matches.filter((e) => e.name === query.name);
        if (query.compass) matches = matches.filter((e) => e.position && e.position.compass === query.compass);
        if (matches.length === 1) return { status: "ok", element: matches[0] };
        if (matches.length > 1) return { status: "ambiguous", matches };
        return { status: "not-found", matches: [] };
      },
      manifest() {
        return {
          system: "tina-visual-gps", version: "0.1",
          layoutRevision,
          elements: this.all().map((e) => ({
            id: e.id, name: e.name, color: e.color, type: e.type || "control",
            parentId: e.parentId || null,
            position: e.position || null,
            compass: e.position ? e.position.compass : null,
            sourceRef: e.sourceRef
              ? { status: "verified", ref: e.sourceRef }
              : { status: "unavailable", ref: null },
          })),
        };
      },
    };
  }
  const api = { compass, normalize, createRegistry, COMPASS };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.TinaVisualGPS = api;
})(typeof window !== "undefined" ? window : globalThis);

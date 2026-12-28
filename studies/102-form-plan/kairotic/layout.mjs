// SPDX-License-Identifier: MPL-2.0
// Kairotic · Study 102 · where each part of a form is drawn: a section as wide as it weighs and as tall as it is tense, an
// open order on a ground of its own, a fixed one joined by a line, an arc from each section to the one it is related to.
// Pure: places, no SVG and no colours (the page draws).

export const TOP = 96, HEIGHT = 150, BASE = TOP + HEIGHT;
const GAP = 14, PAD = 24, LEAST = 40, IN = 12;
export const heightOf = (v) => 24 + (HEIGHT - 24) * (v ?? 0.5);

/** → {width, height, base, sections [{id, x, y, w, h}], grounds [{x, w, ids}], holders [{id, x, w, depth}], joins [{x1, x2}], arcs [{of, to, kind, d, x, y}]}.
 *  tall: what a section's height says (:tension). */
export function layout(P, width, tall = "tension") {
  const ids = P.ids, all = [];
  (function go(n, depth) { all.push({ n, depth }); n.kids.forEach((k) => go(k, depth + 1)); })(P.tree, 0);
  const opens = all.filter((x) => x.n.type === "open").length, sum = ids.reduce((a, id) => a + P.length(id), 0);
  const unit = Math.max(0, width - 2 * PAD - GAP * (ids.length - 1) - LEAST * ids.length - 2 * IN * opens) / sum;
  const at = new Map(), grounds = [], holders = [], joins = [];
  let x = PAD;
  /** Places a node; → [its left edge, its right one]. */
  function put(n, depth) {
    if (n.type === "leaf") { const w = LEAST + unit * P.length(n.id), h = heightOf(P.value(n.id, tall).v); at.set(n.id, { id: n.id, x, y: BASE - h, w, h }); x += w + GAP; return [x - GAP - w, x - GAP]; }
    const x0 = x, open = n.type === "open";
    if (open) x += IN;
    const edges = n.kids.map((k) => put(k, depth + 1));
    if (!open) for (let i = 1; i < edges.length; i++) joins.push({ x1: edges[i - 1][1], x2: edges[i][0] });
    if (open) x += IN;
    const x1 = x - GAP;
    if (open) grounds.push({ x: x0, w: x1 - x0, ids: n.kids.map((k) => k.id).filter(Boolean) });
    if (n.id) holders.push({ id: n.id, x: x0, w: x1 - x0 });
    return [x0, x1];
  }
  put(P.tree, 0);
  const box = (id) => at.get(id) || (() => { const h = holders.find((q) => q.id === id); return { x: h.x, w: h.w, y: TOP - 14, h: 0 }; })();
  // the longer an arc, the higher it goes, so that one lies inside another
  const middle = (id) => box(id).x + box(id).w / 2, span = (id) => Math.abs(middle(id) - middle(P.relation(id).of));
  const related = P.sections.filter((id) => P.relation(id)), ranks = [...related].sort((a, b) => span(b) - span(a));
  const arcs = related.map((id) => {
    const r = P.relation(id), a = box(id), b = box(r.of), x1 = middle(id), x2 = middle(r.of), y1 = a.y - 7, y2 = b.y - 7, q = 0.22;
    const up = -30 + (ranks.indexOf(id) * 90) / Math.max(1, ranks.length - 1);
    const along = (p0, p1, p2, p3) => p0 * (1 - q) ** 3 + 3 * p1 * q * (1 - q) ** 2 + 3 * p2 * q * q * (1 - q) + p3 * q ** 3;
    return { of: r.of, to: id, kind: r.kind, d: `M${x1} ${y1}C${x1} ${up} ${x2} ${up} ${x2} ${y2}`, x: along(x1, x1, x2, x2), y: along(y1, up, up, y2), x2, y2 };
  });
  return { width, height: BASE + 84, base: BASE, sections: ids.map((id) => at.get(id)), grounds, holders, joins, arcs };
}

// SPDX-License-Identifier: MPL-2.0
// Kairotic · Study 102 · what a gesture on the drawing writes in the form. Each takes a form made ready (form.mjs) and gives
// the form, as data, with the change written; the one it was given is not touched.
const copy = (x) => JSON.parse(JSON.stringify(x));
const at = (x, path) => path.reduce((y, k) => y[k], x);
const kw = (id) => ":" + id, is = (id) => (x) => x === ":" + id;
const two = (x) => Math.round(x * 100) / 100;
const names = (m) => Object.keys(m).map(kw);
/** The form copied, and its section :id in the copy. */
function open(P, id) { const f = copy(P.form); return [f, id === undefined ? null : at(f, P.pathTo(id))]; }
function tidy(s) { for (const k of ["seeks", "near"]) if (s[k] && !Object.keys(s[k]).length) delete s[k]; if (s.not && !s.not.set.length) delete s.not; }

/** What a section seeks of a kind: a number of one that returns or grows from another is written as a change of what that one
 *  seeks; any other as it is. undefined: not written, so it is worked out again. */
export function seek(P, id, k, v) {
  const [f, s] = open(P, id), r = P.relation(id);
  s.seeks ||= {};
  if (v === undefined) delete s.seeks[k];
  else {
    const src = r && r.kind !== "contrasts" ? P.value(r.of, k).v : undefined;
    if (typeof v === "number" && typeof src === "number") { const d = two(v - src); if (d) s.seeks[k] = [d > 0 ? ":+" : ":-", Math.abs(d)]; else delete s.seeks[k]; }
    else s.seeks[k] = typeof v === "number" ? two(v) : v;
  }
  tidy(s);
  return f;
}
/** Its relation (a kind and a section, or null). Its numbers are worked out again; with no relation they are written as they were. */
export function relate(P, id, kind, of) {
  const [f, s] = open(P, id);
  for (const k of ["returns", "contrasts", "grows-from"]) delete s[k];
  const seeks = s.seeks || {};
  for (const k of P.kinds) {
    const { v } = P.value(id, k), changed = Array.isArray(seeks[k]);
    if (kind) { if (typeof v === "number" || changed) delete seeks[k]; } else if (v !== undefined && P.value(id, k).by !== "inside") seeks[k] = v;
  }
  delete s.seeks;
  const rest = { ...s };
  for (const k of Object.keys(s)) delete s[k];
  Object.assign(s, kind ? { [kind]: kw(of) } : {}, rest, { seeks });
  tidy(s);
  return f;
}
/** Its length: how many times that of the section it is measured by, or a number. */
export function weigh(P, id, k) {
  const [f, s] = open(P, id), { of } = P.lengthOf(id);
  s.length = of ? (k === 1 ? kw(of) : [":*", k, kw(of)]) : k;
  if (!of && k === 1) delete s.length;
  return f;
}
/** One of its rules: :times, :near, :final (undefined: none). */
export function rule(P, id, k, v) { const [f, s] = open(P, id); if (v === undefined) delete s[k]; else s[k] = v; return f; }
/** Whether another cannot come after it, the other way round. */
export function forbid(P, id, other) {
  const [f, s] = open(P, id), had = s.not?.set || [];
  s.not = { set: had.some(is(other)) ? had.filter((x) => !is(other)(x)) : [...had, kw(other)] };
  tidy(s);
  return f;
}
const raw = (f, n) => { const holder = n.box ? at(f, n.box) : null; if (holder && holder.order === undefined) holder.order = { set: names(holder.sections) }; return at(f, n.at); };
const put = (f, path, v) => { if (path.length) at(f, path.slice(0, -1))[path[path.length - 1]] = v; };
/** An order (a node of P.tree) that was fixed, open; one that was open, fixed, as it is written. */
export function turn(P, n) {
  const [f] = open(P), x = raw(f, n);
  put(f, n.at, Array.isArray(x) ? { set: x } : x.set);
  if (!Array.isArray(x)) { if (n.box) delete at(f, n.box).end; for (const k of n.kids) if (k.type === "leaf") delete at(f, P.pathTo(k.id)).final; }
  return f;
}
/** How an open order ends: {repeat 3}, {after 5}, or undefined. */
export function end(P, n, e) {
  const [f] = open(P), x = raw(f, n);
  if (n.box) { const b = at(f, n.box); if (e) b.end = e; else delete b.end; } else if (e) put(f, n.at, { order: x, end: e });
  return f;
}
/** A new section, the last of the form. → [the form, its name] */
export function add(P) {
  const [f] = open(P), id = [..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"].find((c) => !P.sections.includes(c)), x = raw(f, P.tree);
  f.sections[id] = { seeks: { tension: 0.5, density: 0.5 } };
  (Array.isArray(x) ? x : x.set).push(kw(id));
  return [f, id];
}
/** Without a section (one with none inside): those related to it keep what they sought, written. Null if it is the last one. */
export function remove(P, id) {
  if (P.ids.length < 2) return null;
  let f = copy(P.form);
  for (const o of P.sections) if (o !== id) {
    const s = at(f, P.pathTo(o)), r = P.relation(o);
    if (r && r.of === id) { delete s[r.kind]; s.seeks = { ...s.seeks, ...Object.fromEntries(P.kinds.map((k) => [k, P.value(o, k).v]).filter((e) => e[1] !== undefined)) }; }
    if (!s.sections && P.lengthOf(o).of === id) s.length = P.length(o);
    if (s.not) s.not.set = s.not.set.filter((x) => !is(id)(x));
    tidy(s);
  }
  // out of its order, and any order or section left empty with it
  const drop = (x, id) => {
    if (Array.isArray(x)) return x.map((y) => drop(y, id)).filter((y) => y !== null && !(Array.isArray(y) && !y.length));
    if (x && x.set) { const set = drop(x.set, id); return set.length ? { set } : null; }
    if (x && x.order !== undefined) { const order = drop(x.order, id); return order ? { ...x, order } : null; }
    return is(id)(x) ? null : x;
  };
  (function go(h) {
    const out = (k) => { delete h.sections[k]; if (h.order !== undefined) h.order = drop(h.order, k) ?? []; };
    out(id);
    for (const [k, s] of Object.entries(h.sections)) if (s.sections) { go(s); if (!Object.keys(s.sections).length) out(k); }
  })(f);
  return f;
}

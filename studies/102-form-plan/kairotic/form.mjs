// SPDX-License-Identifier: MPL-2.0
// Kairotic · Study 102 · the plan of a form (discussion #284): what a work is made of, with no clock. Which sections it
// has, how they are related, what each one seeks, how much it weighs beside the others, and their order, or that there
// is none. When it happens, with which lines, and what is waited for belong to a realization (realize.mjs).
//
//   {:title "…"
//    :order [:A #{:x :y} :A']          a vector: in this order · a set: in any · one inside the other
//                                      {:order #{…} :end {:after 2}}: the same, with how it ends
//    :end {:repeat 3}                  an open order ends when a section comes a 3rd time, or {:after 5} sections
//    :sections
//    {:A  {:length 2 :seeks {:tension 0.3 :key "dm" :electronics :accompany}}
//     :x  {:contrasts :A}              the opposite of what A seeks, in what is a number
//     :A' {:returns :A                 what A seeks, but for what it says itself
//          :length [:* 0.5 :A]         half of A
//          :seeks {:tension [:- 0.2]}} a change of what A seeks (Study 90's signs)
//     :y  {:grows-from :x :times [0 2] :not #{:A} :near {:tension 0.3} :final true
//          :sections {…} :order …}}}   a section may be made of others
//
//   :times [least most]   how often it may come (an open order: once; with :end: as often as it lets)
//   :not, :near           after it these cannot come; only one whose numbers are this near can (Study 70's rules, `paths`;
//                         there :near compares the rhythm of the notes, and a form has none: here, what they seek)
//   :final                the open order it is in ends with it
//
// A keyword is read as ":name" and a set as {set: […]}, so that an order that is open is not lost in reading.
// Pure data and functions. Counting the ways through a form is a search, so it lives here and not in the page's cljs.
import { tokens } from "../../_shared/live.mjs";
import { resolve, SIGNS } from "../../90-form/kairotic/form.mjs";

// ── reading and writing ──

/** EDN text → JS: keywords ":name", strings, numbers, vectors as arrays, maps as objects (keywords' names as keys),
 *  sets as {set: […]}. */
export function read(text) {
  const ts = tokens(text);
  let i = 0;
  const until = (c) => { const out = []; for (;;) { if (!ts[i]) throw new Error(`a ${c} is missing`); if (ts[i].type === "close") { if (ts[i].text !== c) throw new Error(`${ts[i].text} where ${c} was expected`); i++; return out; } out.push(value()); } };
  function value() {
    const t = ts[i++];
    if (!t) throw new Error("the text ends too soon");
    if (t.type === "string") return t.text.slice(1, -1).replace(/\\(.)/g, "$1");
    if (t.type === "atom") return /^[-+]?\d+(\.\d+)?$/.test(t.text) ? Number(t.text) : t.text === "true" ? true : t.text === "false" ? false : t.text === "nil" ? null : t.text;
    if (t.type === "close") throw new Error(`an unexpected ${t.text}`);
    if (t.text === "[" || t.text === "(") return until(t.text === "[" ? "]" : ")");
    const xs = until("}");
    if (t.text === "#{") return { set: xs };
    if (xs.length % 2) throw new Error("a map has a key with no value");
    const o = {};
    for (let k = 0; k < xs.length; k += 2) o[String(xs[k]).replace(/^:/, "")] = xs[k + 1];
    return o;
  }
  const v = value();
  if (ts[i]) throw new Error(`something is left after the form: ${ts[i].text}`);
  return v;
}

const isSet = (x) => !!x && Array.isArray(x.set);
const isMap = (x) => !!x && typeof x === "object" && !Array.isArray(x) && !isSet(x);
const isKw = (x) => typeof x === "string" && /^:./.test(x);
const bare = (x) => String(x).replace(/^:/, "");
const flat = (v) => (Array.isArray(v) ? `[${v.map(flat).join(" ")}]` : isSet(v) ? `#{${v.set.map(flat).join(" ")}}` : isMap(v) ? `{${Object.entries(v).map(([k, x]) => `:${k} ${flat(x)}`).join(" ")}}`
  : isKw(v) || typeof v !== "string" ? String(v) : JSON.stringify(v));

/** A form as EDN text, a section's keys one under another. */
export function write(form) {
  const lines = (v, at) => {
    const one = flat(v);
    if (!isMap(v) || !Object.keys(v).length || (one.length + at <= 76 && !v.sections && Object.keys(v).length < 3)) return one;
    return "{" + Object.entries(v).map(([k, x]) => (k === "sections" ? `:sections\n${" ".repeat(at + 1)}` + lines(x, at + 1) : `:${k} ` + lines(x, at + k.length + 3))).join("\n" + " ".repeat(at + 1)) + "}";
  };
  return lines(form, 0) + "\n";
}

// ── the form, read into sections and an order ──

export const RELATIONS = ["returns", "contrasts", "grows-from"];
const FORM_KEYS = ["title", "about", "order", "end", "sections"];
const SECTION_KEYS = [...RELATIONS, "title", "length", "seeks", "times", "not", "near", "final", "sections", "order", "end"];
const isChange = (v) => Array.isArray(v) && typeof v[0] === "string" && SIGNS.includes(bare(v[0]));
const change = (v) => [bare(v[0]), ...v.slice(1)];
const r3 = (x) => Math.round(x * 1000) / 1000;
const clamp = (x) => Math.max(0, Math.min(1, r3(x)));

/** Every section of a form, those inside others too: Map id → {id, s (its data), inside (the id of the one that holds it, or null)}. */
function sectionsOf(form) {
  const out = new Map(), twice = [];
  const go = (m, inside) => { for (const [id, s] of Object.entries(m || {})) { if (out.has(id)) twice.push(id); out.set(id, { id, s: s || {}, inside }); if (s && s.sections) go(s.sections, id); } };
  go(form.sections, null);
  return { all: out, twice };
}

/** The order as a tree: {type "leaf" | "seq" | "open", id, kids, end, at (where in the form its vector or set is written), box (the path of
 *  the map that holds it, with its :end, or null)}. A section made of others is the node of its own order. */
function treeOf(form, all, bad) {
  const seen = new Set();
  const pathTo = (id) => { const h = all.get(id).inside; return [...(h ? pathTo(h) : []), "sections", id]; };
  const names = (m) => ({ set: Object.keys(m || {}).map((k) => ":" + k) });
  function node(x, holder, at, box) {
    if (isKw(x)) {
      const id = bare(x), e = all.get(id);
      if (!e || e.inside !== holder) { bad(`:order names :${id}, which is not a section ${holder ? `of :${holder}` : "of the form"}`); return null; }
      if (seen.has(id)) { bad(`:order names :${id} twice: a section that comes again is one that :returns, or has its :times`); return null; }
      seen.add(id);
      return e.s.sections ? { ...held({ order: e.s.order ?? names(e.s.sections), end: e.s.end }, id, [...pathTo(id), "order"], pathTo(id)), id } : { type: "leaf", id, kids: [] };
    }
    if (Array.isArray(x)) return { type: "seq", kids: x.map((k, i) => node(k, holder, [...at, i], null)).filter(Boolean), at, box };
    if (isSet(x)) return { type: "open", kids: x.set.map((k, i) => node(k, holder, [...at, "set", i], null)).filter(Boolean), at, box };
    if (isMap(x) && x.order !== undefined) return held(x, holder, [...at, "order"], at);
    bad(`an order is a vector [ ], a set #{ } or {:order … :end …}, not ${flat(x)}`);
    return null;
  }
  function held(x, holder, at, box) {
    const n = node(x.order, holder, at, box);
    if (n && x.end !== undefined) { if (n.type !== "open") bad(":end is of an open order: a fixed one ends when it is over"); else n.end = x.end; }
    return n;
  }
  const t = held({ order: form.order ?? names(form.sections), end: form.end }, null, ["order"], []) || { type: "seq", kids: [] };
  for (const [id, e] of all) if (!seen.has(id)) bad(`:${id} is in no order${e.inside ? ` of :${e.inside}` : ""}`);
  return t;
}

/** A form made ready: {form, problems [sentences], ids (the sections that sound, in the order they are written), …} and what can be asked of it, below. */
export function make(form) {
  const problems = [], bad = (s) => { if (!problems.includes(s)) problems.push(s); };
  if (!isMap(form) || !isMap(form.sections) || !Object.keys(form.sections).length) return { form, problems: ["a form has :sections, a map of at least one"], ids: [] };
  for (const k of Object.keys(form)) if (!FORM_KEYS.includes(k)) bad(`an unknown key :${k} (${FORM_KEYS.map((x) => ":" + x).join(" ")})`);
  const { all, twice } = sectionsOf(form);
  for (const id of twice) bad(`two sections are called :${id}`);
  const tree = treeOf(form, all, bad);
  const leaves = (n) => (n.type === "leaf" ? [n.id] : n.kids.flatMap(leaves));
  const ids = leaves(tree), parent = new Map();
  (function up(n) { for (const k of n.kids) { parent.set(k, n); up(k); } })(tree);
  const nodeOf = new Map(); (function go(n) { if (n.id) nodeOf.set(n.id, n); n.kids.forEach(go); })(tree);
  const under = new Map(); (function go(n) { under.set(n, leaves(n)); n.kids.forEach(go); })(tree);

  const relation = (id) => { const s = all.get(id).s, r = RELATIONS.find((k) => s[k] !== undefined); return r ? { kind: r, of: bare(s[r]) } : null; };
  const lengthOf = (id) => { const l = all.get(id).s.length; return isKw(l) ? { k: 1, of: bare(l) } : Array.isArray(l) ? { k: l[1], of: bare(l[2]) } : { k: l ?? 1, of: null }; };

  // ── what is wrong with it ──
  const isRef = (x) => isKw(x) && all.has(bare(x));
  for (const [id, { s }] of all) {
    const at = `section :${id}`;
    if (!isMap(s)) { bad(`${at}: a section is a map`); continue; }
    if (/[\s/]/.test(id)) bad(`${at}: a name has no space and no /`);
    for (const k of Object.keys(s)) if (!SECTION_KEYS.includes(k)) bad(`${at}: an unknown key :${k} (${SECTION_KEYS.map((x) => ":" + x).join(" ")})`);
    const rs = RELATIONS.filter((k) => s[k] !== undefined);
    if (rs.length > 1) bad(`${at}: one relation, not ${rs.map((r) => ":" + r).join(" and ")}`);
    for (const r of rs) if (!isRef(s[r])) bad(`${at}: :${r} names a section, not ${flat(s[r])}`);
    const l = s.length;
    if (l !== undefined && !(typeof l === "number" && l > 0) && !isRef(l) && !(Array.isArray(l) && l.length === 3 && l[0] === ":*" && l[1] > 0 && isRef(l[2])))
      bad(`${at}: :length is a number over 0, another section or [:* 2 :other]`);
    if (l !== undefined && s.sections) bad(`${at}: its length is that of its sections`);
    if (s.seeks !== undefined && !isMap(s.seeks)) bad(`${at}: :seeks is a map`);
    else for (const [k, v] of Object.entries(s.seeks || {})) {
      if (typeof v === "number" && !(v >= 0 && v <= 1)) bad(`${at}: :${k} is a number from 0 to 1`);
      if (Array.isArray(v) && !(isChange(v) && (bare(v[0]) === "=" ? v.length === 1 : v.length === 2 && typeof v[1] === "number"))) bad(`${at}: :${k}, a change is [:+ x], [:- x], [:* x] or [:=]`);
      if (isChange(v) && !rs.length) bad(`${at}: :${k} is a change, of a section it is not related to`);
    }
    if (s.times !== undefined && !(Array.isArray(s.times) && s.times.length === 2 && s.times.every((x) => Number.isInteger(x) && x >= 0) && s.times[1] >= Math.max(1, s.times[0]))) bad(`${at}: :times is [least most], whole numbers`);
    if (s.not !== undefined && !(isSet(s.not) && s.not.set.every(isRef))) bad(`${at}: :not is a set of sections`);
    if (s.near !== undefined && !(isMap(s.near) && Object.values(s.near).every((x) => typeof x === "number" && x >= 0))) bad(`${at}: :near is a map, {:tension 0.3}`);
    if (s.sections) for (const k of ["times", "not", "near", "final"]) if (s[k] !== undefined) bad(`${at}: :${k} is for a section with none inside`);
    const p = nodeOf.get(id) && parent.get(nodeOf.get(id));
    if (s.final && !(p && p.type === "open")) bad(`${at}: :final is for a section in an open order`);
  }
  (function ends(n) { if (n.end !== undefined && !(isMap(n.end) && Object.keys(n.end).length === 1 && ["repeat", "after"].includes(Object.keys(n.end)[0]) && Number.isInteger(Object.values(n.end)[0]) && Object.values(n.end)[0] > 0)) bad(":end is {:repeat 3} or {:after 5}"); n.kids.forEach(ends); })(tree);
  if (!problems.length) for (const [what, next] of [["is related to itself", (id) => relation(id)?.of], ["has a length measured by itself", (id) => lengthOf(id).of]])
    for (const id of all.keys()) { const seen = new Set(); let x = id; while (x && !seen.has(x)) { seen.add(x); x = next(x); } if (x === id) bad(`section :${id} ${what}`); }
  const out = { form, problems, ids };
  if (problems.length) return out;

  // ── what each one seeks, and why ──

  /** What a section seeks of a kind: {v (undefined: not decided), by ("written", "change", a relation, "inside" or null), of, why}, and
   *  weak: true where what it is the opposite of is so near the middle that they hardly differ. */
  function value(id, k) {
    const { s, inside } = all.get(id), own = s.seeks?.[k], rel = relation(id);
    if (own !== undefined && !isChange(own)) return { v: own, by: "written", of: null, why: "written here" };
    const src = rel && value(rel.of, k);
    if (own !== undefined) {
      if (typeof src.v !== "number") return { v: undefined, by: null, of: rel.of, why: `a change of what :${rel.of} seeks, which is not decided` };
      const c = change(own), v = clamp(resolve(c, src.v));
      return { v, by: "change", of: rel.of, why: c[0] === "=" ? `as :${rel.of} (${src.v})` : `:${rel.of} (${src.v}) ${{ "+": "+", "-": "−", "*": "×" }[c[0]]} ${c[1]}` };
    }
    if (src && src.v !== undefined) {
      if (rel.kind !== "contrasts") return { v: src.v, by: rel.kind, of: rel.of, why: `${rel.kind === "returns" ? "returns" : "taken"} from :${rel.of}` };
      if (typeof src.v !== "number") return { v: undefined, by: null, of: rel.of, why: `not decided: the contrast with :${rel.of} does not say which` };
      return { v: clamp(1 - src.v), by: "contrasts", of: rel.of, why: `the opposite of :${rel.of} (${src.v})`, ...(Math.abs(1 - 2 * src.v) < 0.2 ? { weak: true } : {}) };
    }
    if (inside) { const o = value(inside, k); if (o.v !== undefined) return { v: o.v, by: "inside", of: inside, why: `what :${inside} seeks, which holds it` }; }
    return { v: undefined, by: null, of: null, why: "not decided" };
  }
  const kinds = [...new Set([...all.values()].flatMap((e) => Object.keys(e.s.seeks || {})))];
  const values = new Map(ids.map((id) => [id, Object.fromEntries(kinds.map((k) => [k, value(id, k)]))]));
  /** What a section seeks, only what is decided: {tension 0.3 key "dm" …}. */
  const seeks = (id) => Object.fromEntries(kinds.map((k) => [k, value(id, k).v]).filter((e) => e[1] !== undefined));
  const length = (id) => { const n = nodeOf.get(id); if (n.type !== "leaf") return r3(under.get(n).reduce((a, x) => a + length(x), 0)); const l = lengthOf(id); return l.of ? l.k * length(l.of) : l.k; };

  // ── what can come next ──
  //
  // A path is the sections that have come, in order: ["a" "c" "a"]. What may follow depends on how often each has come
  // and on the last one, and on nothing else.
  const times = (path) => { const c = Object.create(null); for (const x of path) c[x] = (c[x] || 0) + 1; return c; };
  const bounds = new Map(ids.map((id) => {
    const p = parent.get(nodeOf.get(id)), ends = p && p.type === "open" && p.end, final = p && p.type === "open" && under.get(p).some((x) => all.get(x).s.final);
    return [id, all.get(id).s.times || (ends ? [0, Infinity] : final ? [0, 1] : [1, 1])];
  }));
  const finals = new Map(); (function go(n) { finals.set(n, n.type === "open" ? n.kids.filter((k) => k.type === "leaf" && all.get(k.id).s.final).map((k) => k.id) : []); n.kids.forEach(go); })(tree);
  const begun = (n, c) => under.get(n).some((x) => c[x]);
  function ended(n, c) {
    const l = under.get(n);
    if (finals.get(n).some((x) => c[x])) return true;
    if (!n.end) return false;
    return n.end.repeat ? l.some((x) => (c[x] || 0) >= n.end.repeat) : l.reduce((a, x) => a + (c[x] || 0), 0) >= n.end.after;
  }
  const place = (n, c) => { let i = n.kids.length - 1; while (i > 0 && !begun(n.kids[i], c)) i--; return i; };
  /** May a node be over as things stand? */
  function over(n, c) {
    if (n.type === "leaf") return (c[n.id] || 0) >= bounds.get(n.id)[0];
    if (n.type === "seq") return n.kids.slice(Math.max(0, place(n, c))).every((k) => over(k, c));
    return ended(n, c) || (!n.end && !finals.get(n).length && n.kids.every((k) => over(k, c)));
  }
  /** The sections a node still has room for, before :not and :near. */
  function room(n, c) {
    if (n.type === "leaf") return (c[n.id] || 0) < bounds.get(n.id)[1] ? [n.id] : [];
    if (n.type === "seq") { const out = []; for (let i = Math.max(0, place(n, c)); i < n.kids.length; i++) { out.push(...room(n.kids[i], c)); if (!over(n.kids[i], c)) break; } return out; }
    if (ended(n, c)) return [];
    const half = n.kids.find((k) => k.type !== "leaf" && begun(k, c) && !over(k, c));
    return half ? room(half, c) : n.kids.flatMap((k) => room(k, c));
  }
  /** Why a section cannot follow another, or null. */
  function refusal(last, id) {
    if (last === undefined) return null;
    const s = all.get(last).s;
    if (s.not && s.not.set.some((x) => bare(x) === id)) return { rule: "not", by: last, why: `after :${last}, not :${id}` };
    for (const [k, d] of Object.entries(s.near || {})) {
      const a = value(last, k).v, b = value(id, k).v;
      if (typeof a === "number" && typeof b === "number" && Math.abs(a - b) > d + 1e-9) return { rule: "near", by: last, why: `its ${k} is ${r3(Math.abs(a - b))} from :${last}'s, which lets in up to ${d}` };
    }
    return null;
  }
  const refusals = new Map(ids.map((a) => [a, new Map(ids.map((b) => [b, refusal(a, b)]))]));
  const allowed = (c, last) => room(tree, c).filter((id) => last === undefined || !refusals.get(last).get(id));
  /** What can come after a path: [{id, ok, rule, by, why}], those refused with the rule that refuses them. */
  function choices(path) {
    const last = path[path.length - 1];
    return room(tree, times(path)).map((id) => { const no = last === undefined ? null : refusals.get(last).get(id); return { id, ok: !no, ...(no || {}) }; });
  }
  /** May the form end here? */
  const canEnd = (path) => path.length > 0 && over(tree, times(path));

  // ── how many ways through it there are ──
  const LIMIT = 30000;
  let memo = new Map(), full = false;
  function ways(c, last, some) {
    const key = last + "|" + ids.map((x) => c[x] || 0).join();
    const had = memo.get(key);
    if (had !== undefined) return had;
    if (memo.size >= LIMIT) { full = true; return 0; }
    let n = some && over(tree, c) ? 1 : 0;
    for (const id of allowed(c, last)) { c[id] = (c[id] || 0) + 1; n += ways(c, id, true); c[id]--; }
    memo.set(key, n);
    return n;
  }
  /** How many ways to the end a path leaves, itself among them if it may end there: a number, or null where there are too many places to count. */
  function count(path = []) { if (full) return null; const n = ways(times(path), path[path.length - 1], path.length > 0); return full ? null : n; }
  /** A whole way through the form that goes on from a path, each as likely (where they cannot be counted, one step after another); null if there is none. */
  function draw(r = Math.random, path = []) {
    for (let tries = 0; tries < 200; tries++) {
      const p = [...path];
      for (let k = 0; k < 500; k++) {
        const cs = choices(p).filter((x) => x.ok).map((x) => x.id), end = canEnd(p) ? 1 : 0, ws = count(p) === null ? cs.map(() => 1) : cs.map((id) => count([...p, id]));
        let x = r() * (end + ws.reduce((a, b) => a + b, 0));
        if (end && (x -= 1) < 0) return p;
        const i = ws.findIndex((w) => w > 0 && (x -= w) < 0);
        if (i < 0) { if (end) return p; break; }
        p.push(cs[i]);
      }
      if (count(path) === 0) return null;
    }
    return null;
  }
  const legal = (path) => path.every((id, i) => choices(path.slice(0, i)).some((c) => c.ok && c.id === id));

  Object.assign(out, { tree, kinds, relation, value, values, seeks, length, choices, canEnd, count, draw, legal, lengthOf, inside: (id) => all.get(id).inside, section: (id) => all.get(id).s, pathTo: (id) => { const h = all.get(id).inside; return [...(h ? out.pathTo(h) : []), "sections", id]; }, orderOf: (id) => parent.get(nodeOf.get(id)), sections: [...all.keys()] });
  if (count() === 0) bad("no way through it reaches its end: its rules refuse them all");
  return out;
}

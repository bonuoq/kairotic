// SPDX-License-Identifier: MPL-2.0
// Kairotic · Study 84 · events: the corpus read as the data of the patch, not as its code (discussion #172).
// A gesture is an event of the history, as the app keeps it (app/page/00-work.cljs, event-schema): [:box id text x y],
// [:text id text], [:connect a o b i], [:disconnect a o b i], [:delete id], [:move id x y], [:in id event],
// [:data id d], [:layer id opts], [:annot id mark], [:mark {…}]… Here an event is a JS array with the op's name first:
// ["box", "b1", "osc~ 220", 40, 110]. Whatever wrote it — the patch, the Code tab (chained or not), the REPL, an
// agent, the instrument — the same change is the same event, and its token does not depend on how it was written.
//
// What a code line becomes: the calls that act on the patch's boxes and wires make the events the app makes for them
// (box, text!, connect, disconnect, delete, move, view, resize, layer, mark, encapsulate). The calls that edit a box's data
// (tree!, code, melody, grid-x, axis, stroke, tuning, quantize!, tree-edit!, clear) make an event of that box's data
// — ["data" id …] when they write it whole, ["in" id [head …]] when they send it an edit — named by the call: the app
// makes [:data …] or [:in …] for them, but which, and with what inside, only the app knows; the token keeps the box's
// class and the kind of edit, which is what the model learns.
import { read, isList, isSym, isKw } from "./forms.mjs";

/** What an event changes, as ev-kind says in the app: "layout" (moved, sized, shown elsewhere), "mark" (a keyframe)
 *  or "work". The model learns from the work; layout and marks are not gestures it offers. */
export const KIND = { move: "layout", present: "layout", view: "layout", size: "layout", lens: "layout", shows: "layout", mark: "mark", "merge-from": "mark" };
export const kind = (ev) => KIND[ev[0]] || "work";

export const EMPTY = { boxes: {}, wires: [] };
const cls = (text) => String(text || "").trim().split(/\s+/)[0] || "?";
const args = (text) => String(text || "").trim().split(/\s+/).slice(1).join(" ");

/** Plays events on a patch {boxes: {id: {text, cls, args, x, y}}, wires: [[a o b i] …]} (a copy). */
export function apply(patch, evs) {
  const p = { boxes: { ...patch.boxes }, wires: [...patch.wires] };
  for (const e of evs) {
    const [op, id] = e;
    if (op === "box") p.boxes[id] = { text: e[2], cls: cls(e[2]), args: args(e[2]), x: e[3], y: e[4] };
    else if (op === "text" && p.boxes[id]) p.boxes[id] = { ...p.boxes[id], text: e[2], cls: cls(e[2]), args: args(e[2]) };
    else if (op === "move" && p.boxes[id]) p.boxes[id] = { ...p.boxes[id], x: e[2], y: e[3] };
    else if (op === "connect") { const w = e.slice(1).join(" "); if (!p.wires.some((x) => x.join(" ") === w)) p.wires.push(e.slice(1)); }
    else if (op === "disconnect") { const w = e.slice(1).join(" "); p.wires = p.wires.filter((x) => x.join(" ") !== w); }
    else if (op === "delete") { delete p.boxes[id]; p.wires = p.wires.filter((x) => x[0] !== id && x[2] !== id); }
    else if (op === "encapsulate") {
      // the boxes go into a line of their own, used where they were by one box (#783): here the box "@name", in
      // place of them, with the wires that crossed now at it (its ports are not known here: they are 0)
      const ids = new Set(e[2]), at = "@" + e[1];
      for (const x of ids) delete p.boxes[x];
      p.boxes[at] = { text: "line " + at, cls: "line", args: at, x: 0, y: 0 };
      p.wires = p.wires.filter((w) => !(ids.has(w[0]) && ids.has(w[2])))
        .map((w) => (ids.has(w[0]) ? [at, 0, w[2], w[3]] : ids.has(w[2]) ? [w[0], w[1], at, 0] : w));
    }
    else if (op === "batch") return apply(p, e[1]);
  }
  return p;
}

/** The token of an event on the patch as it was before it: the word the model learns. A box and a wire by the
 *  classes they make or join, a change of a box's text by its class (and the new one, if it changed), an edit of a
 *  box's data by its class and the kind of edit. Ids, places and values are left out: they are where the gesture
 *  lands, not what it is. */
export function token(e, patch) {
  const c = (id) => (patch.boxes[id] || {}).cls || "?";
  const [op, id] = e;
  switch (op) {
    case "box": return "box " + cls(e[2]);
    case "connect": case "disconnect": return `${op} ${c(e[1])} ${e[2]} → ${c(e[3])} ${e[4]}`;
    case "text": { const a = c(id), b = cls(e[2]); return a === b ? "text " + a : `text ${a} → ${b}`; }
    case "delete": return "delete " + c(id);
    case "encapsulate": return "encapsulate";
    case "data": return "data " + c(id);
    case "in": return `in ${c(id)} ${Array.isArray(e[2]) ? e[2][0] : "?"}`;
    case "layer": return "layer";
    case "annot": return "annot " + ((e[2] && e[2].kind) || "?");
    default: return op;
  }
}

const name = (x) => (isKw(x) ? x.kw : isSym(x) ? x.sym : x);
const plain = (x) => (isKw(x) ? x.kw : isSym(x) ? x.sym : x instanceof Map ? Object.fromEntries([...x].map(([k, v]) => [String(k).replace(/^:/, ""), plain(v)]))
  : Array.isArray(x) ? x.map(plain) : isList(x) ? x.list.map(plain) : x && x.set ? x.set.map(plain) : x);

const DATA = new Set(["tree!", "code"]);
const IN = new Set(["melody", "grid-x", "axis", "stroke", "tuning", "quantize!", "clear"]);

/** A code line (one call) → the events it makes on the patch as it is (a box already there, written again, is its
 *  text and place changed, as the Code tab does when it runs code: #407). → [event …]; ["?", head] if unread. */
export function lower(code, patch = EMPTY) {
  const f = read(code);
  if (!isList(f) || !isSym(f.list[0])) return [["?", String(code).slice(0, 20)]];
  const [h, ...a] = f.list, head = h.sym, id = name(a[0]);
  switch (head) {
    case "box": {
      const was = patch.boxes[id];
      if (!was) return [["box", id, a[1], a[2], a[3]]];
      const out = [];
      if (was.text !== a[1]) out.push(["text", id, a[1]]);
      if ((a[2] !== undefined && was.x !== a[2]) || (a[3] !== undefined && was.y !== a[3])) out.push(["move", id, a[2], a[3]]);
      return out;
    }
    case "connect": case "disconnect": return [[head, id, a[1] | 0, name(a[2]), a[3] | 0]];
    case "text!": return [["text", id, a[1]]];
    case "delete": return a.map((x) => ["delete", name(x)]);
    case "encapsulate": return [["encapsulate", a[0], (Array.isArray(a[1]) ? a[1] : []).map(name)]];
    case "move": return [["move", id, a[1], a[2]]];
    case "view": return [["view", id, name(a[1])]];
    case "lens": return [["lens", id, plain(a[1])]];
    case "show-layers": return [["shows", id, a.slice(1).map(name)]];
    case "resize": return [["size", id, a[1], a[2]]];
    case "present-in-place": return a.map((x) => ["present", name(x)]);
    case "layer": return [["layer", id, plain(a[1]) || {}]];
    case "mark": return [["annot", name(a[1]), { layer: id, ...(plain(a[2]) || {}) }]];
    case "snapshot": return [["mark", { kind: "snapshot", label: a[0] }]];
    case "tree-edit!": { const ed = a[1]; return [["in", id, ["edit", Array.isArray(ed) ? name(ed[0]) : "?"]]]; }
    default:
      if (DATA.has(head)) return [["data", id, head]];
      if (IN.has(head)) return [["in", id, [head.replace(/!$/, "")]]];
      return [["?", head]];
  }
}

/** Code lines → their events, the patch growing as they come. → {events, patch} */
export function lowerAll(lines, patch = EMPTY) {
  const events = [];
  for (const l of lines) { const evs = lower(l, patch); events.push(...evs); patch = apply(patch, evs); }
  return { events, patch };
}

/** Events → [{token, event, patch, kind} …], each with the patch as it was before it. A history read from the app
 *  (the :event of each transaction in tx-log, as JSON) goes in here as it is. */
export function tokens(evs, patch = EMPTY) {
  const out = [];
  for (const e of evs) {
    if (e[0] === "batch") { const r = tokens(e[1], patch); out.push(...r.items); patch = r.patch; continue; }
    out.push({ token: token(e, patch), event: e, patch, kind: kind(e) });
    patch = apply(patch, [e]);
  }
  return { items: out, patch };
}

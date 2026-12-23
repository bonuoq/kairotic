// SPDX-License-Identifier: MPL-2.0
// Kairotic · Study 84 · corpus: the first examples of "an intention, then the next gestures" for a model that offers
// futuribles of a patch (discussion: the plan "Claude por relay", the data first). Two sources, both written by hand
// and both already "a step at a time": the tutorials (docs/tutorials → catalog.edn: a step's title and note are its
// intention, its code the gestures) and the help patches of the core classes (core/kairotic/help.cljs: the class and
// its :try or step title the intention, the :example its gestures, each step adding to the one before).
//
// A step:  {v, origin, source, step, intent: {en, es}, before: [code …], code: [code …], events: [event …]}
//   origin   "tutorial" | "help" — where it comes from, so that a source can be weighed or left out later (a
//            history of a person, a mutation, a label written by a model will be others)
//   before   the code up to this step; code the step's own lines; events what they do to the patch, as the history
//            keeps it (events.mjs): the data the model learns from (v2)
// Vocabulary v2 (events.mjs: token): a token is read from the event and the patch before it — "box osc~",
// "connect mtof 0 → osc~ 0", "text gain~", "in canvas axis", "delete osc~" — so the same change gives the same token
// however it was written. Layout (moves, sizes, views) and keyframes are left out of what is predicted.
// Vocabulary v1 (op, token, sequences1, events1 below) read the code lines themselves: only box and connect had a
// token of their own, any other call its name ("text!", "view" …). It is kept to measure the one against the other.
// V is the vocabulary's version: a token's shape changes, V goes up and old corpora are read again.
import { readAll, read, isList, isSym, isKw, key } from "./forms.mjs";
import * as E from "./events.mjs";

export const V = 2;

/** v1 · A gesture's code → an op. */
export function op(code) {
  const f = read(code);
  if (!isList(f) || !isSym(f.list[0])) return { g: "?", code };
  const [h, ...a] = f.list;
  if (h.sym === "box" && isKw(a[0]) && typeof a[1] === "string") {
    const words = a[1].trim().split(/\s+/);
    return { g: "box", id: a[0].kw, cls: words[0], args: words.slice(1).join(" "), x: a[2], y: a[3] };
  }
  if (h.sym === "connect" && isKw(a[0]) && isKw(a[2]))
    return { g: "connect", from: a[0].kw, out: a[1] | 0, to: a[2].kw, in: a[3] | 0 };
  return { g: h.sym };
}

/** Plays ops on a patch {boxes: {id: {cls, args}}, wires: [[from out to in] …]} (a copy). */
export function apply(patch, ops) {
  const p = { boxes: { ...patch.boxes }, wires: [...patch.wires] };
  for (const o of ops) {
    if (o.g === "box") p.boxes[o.id] = { cls: o.cls, args: o.args, x: o.x, y: o.y };
    else if (o.g === "connect") p.wires.push([o.from, o.out, o.to, o.in]);
  }
  return p;
}
export const EMPTY = { boxes: {}, wires: [] };

/** v1 · The token of an op on the patch as it is before it. */
export function token(o, patch) {
  if (o.g === "box") return "box " + o.cls;
  if (o.g === "connect") {
    const c = (id) => (patch.boxes[id] || {}).cls || "?";
    return `connect ${c(o.from)} ${o.out} → ${c(o.to)} ${o.in}`;
  }
  return o.g;
}

/** v1 · A step's ops as tokens, the patch growing as they come. → {tokens, patch} */
export function tokens(ops, patch = EMPTY) {
  const out = [];
  for (const o of ops) { out.push(token(o, patch)); patch = apply(patch, [o]); }
  return { tokens: out, patch };
}

/** The tutorials' steps (catalog.edn, read as plain data: forms.mjs's plain). Each tutorial's steps follow one another. */
export function fromTutorials(catalog) {
  const steps = [];
  for (const t of catalog.tutorials) {
    let before = [], patch = E.EMPTY;
    t.steps.forEach((s, i) => {
      if (!s.code.length) return;
      const low = E.lowerAll(s.code, patch);
      steps.push({ v: V, origin: "tutorial", source: t.id, step: i, intent: { en: s.title.en + " — " + firstSentence(s.note.en), es: s.title.es + " — " + firstSentence(s.note.es) }, before, code: s.code, events: low.events });
      before = before.concat(s.code); patch = low.patch;
    });
  }
  return steps;
}

const firstSentence = (s) => (String(s || "").split(/\n\s*\n/)[0].match(/^.*?[.!?](\s|$)/) || [s || ""])[0].trim();

/** The help patches of help.cljs's `core` map: (def core {"class" {:example (lines …) :try … :steps [{…}]}}). */
export function fromHelp(cljs) {
  const def = readAll(cljs).find((f) => isList(f) && isSym(f.list[0], "def") && isSym(f.list[1], "core"));
  if (!def) throw new Error("help.cljs: no (def core …)");
  const text = (x) => (typeof x === "string" ? x : isList(x) && isSym(x.list[0], "lines") ? x.list.slice(1).join("\n") : "");
  const lines = (x) => text(x).split("\n").map((s) => s.trim()).filter(Boolean);
  const steps = [];
  for (const [cls, h] of def.list[2]) {
    if (!(h instanceof Map)) continue;
    const parts = [];
    if (h.has(":example")) parts.push({ title: cls, try: h.get(":try") || "", code: lines(h.get(":example")) });
    for (const st of h.get(":steps") || [])
      if (st instanceof Map) parts.push({ title: st.get(":title") || cls, try: st.get(":try") || "", code: lines(st.get(":example")) });
    let before = [], patch = E.EMPTY;
    parts.forEach((p, i) => {
      if (!p.code.length) return;
      const intent = `${cls}: ${p.title === cls ? "" : p.title + ". "}${firstSentence(p.try)}`.trim();
      const low = E.lowerAll(p.code, patch);
      steps.push({ v: V, origin: "help", source: cls, step: i, intent: { en: intent, es: intent }, before, code: p.code, events: low.events });
      before = before.concat(p.code); patch = low.patch;
    });
  }
  return steps;
}

/** The sequences the model learns from: one per source (a tutorial, a class's help patch), the tokens of its work
 *  events in order, a step's start marked "·" (a new intention). Layout and keyframes are left out. */
export function sequences(steps) {
  return events(steps).map((q) => ({ key: q.key, origin: q.origin, tokens: q.events.map((e) => e.token) }));
}

/** The same, an event at a time with the patch as it was before it: per source [{token, event, patch} …], a step's
 *  start {token: "·"}. What a held-out source is tested on. */
export function events(steps) {
  const by = new Map();
  for (const s of steps) {
    const k = s.origin + "/" + s.source;
    if (!by.has(k)) by.set(k, { key: k, origin: s.origin, patch: E.EMPTY, events: [] });
    const q = by.get(k);
    q.events.push({ token: "·" });
    const t = E.tokens(s.events, q.patch);
    for (const it of t.items) if (it.kind === "work") q.events.push(it);
    q.patch = t.patch;
  }
  return [...by.values()];
}

/** v1 · The sequences the model learns from: one per source (a tutorial, a class's help patch), its tokens in order, a
 *  step's start marked "·" (a new intention). */
export function sequences1(steps) {
  const by = new Map();
  for (const s of steps) {
    const k = s.origin + "/" + s.source;
    if (!by.has(k)) by.set(k, { key: k, origin: s.origin, patch: EMPTY, tokens: [] });
    const q = by.get(k);
    const t = tokens(s.code.map(op), q.patch);
    q.tokens.push("·", ...t.tokens);
    q.patch = t.patch;
  }
  return [...by.values()];
}

/** v1 · The same, a gesture at a time with the patch as it was before it: per source [{token, op, patch} …], a step's
 *  start {token: "·"}. What a held-out source is tested on. */
export function events1(steps) {
  const by = new Map();
  for (const s of steps) {
    const k = s.origin + "/" + s.source;
    if (!by.has(k)) by.set(k, { key: k, origin: s.origin, patch: EMPTY, events: [] });
    const q = by.get(k);
    q.events.push({ token: "·" });
    for (const o of s.code.map(op)) { q.events.push({ token: token(o, q.patch), op: o, patch: q.patch }); q.patch = apply(q.patch, [o]); }
  }
  return [...by.values()];
}

/** How big the corpus is: steps, gestures (code lines), events (and how many of each kind), by origin; the distinct
 *  tokens of the work. */
export function counts(steps) {
  const seqs = sequences(steps), vocab = new Set(seqs.flatMap((q) => q.tokens));
  const o = {};
  for (const s of steps) { o[s.origin] = o[s.origin] || { sources: new Set(), steps: 0, gestures: 0 }; o[s.origin].sources.add(s.source); o[s.origin].steps++; o[s.origin].gestures += s.code.length; }
  for (const k in o) o[k].sources = o[k].sources.size;
  const kinds = {};
  for (const s of steps) for (const e of s.events) kinds[E.kind(e)] = (kinds[E.kind(e)] || 0) + 1;
  return { steps: steps.length, gestures: steps.reduce((a, s) => a + s.code.length, 0), events: steps.reduce((a, s) => a + s.events.length, 0), kinds, byOrigin: o, vocabulary: vocab.size - 1 };
}

export { key };

// SPDX-License-Identifier: MPL-2.0
// Kairotic · Study 84 · futuribles of a patch: the next gestures it may take, each with how likely the corpus makes
// it. The model is the plainest that learns from few examples and can be read whole: counts of tokens after one and
// two tokens (a trigram with backoff), a table anyone can open. It ranks only what the patch can do now: a box of a
// class the corpus knows, or a wire between two boxes it has, of a kind the corpus has seen. When there are thousands
// of steps, a small transformer can take its place behind the same futuribles().
import { apply, token, EMPTY, op as readOp } from "./corpus.mjs";

const START = "^";
const ctx = (h) => h.join("\u0001");

/** Learns from sequences of tokens ({tokens} each). → the model: counts by context, the vocabulary, and for each
 *  class its commonest arguments. */
export function train(seqs, { order = 3, steps } = {}) {
  const counts = new Map(); // context → Map(token → n)
  const vocab = new Map();
  const bump = (m, k) => m.set(k, (m.get(k) || 0) + 1);
  for (const q of seqs) {
    const t = [...Array(order - 1).fill(START), ...q.tokens];
    for (let i = order - 1; i < t.length; i++) {
      const w = t[i];
      if (w === "·") continue; // a step's start is context, never a prediction
      bump(vocab, w);
      for (let k = 0; k < order; k++) {
        const h = ctx(t.slice(i - k, i));
        if (!counts.has(h)) counts.set(h, new Map());
        bump(counts.get(h), w);
      }
    }
  }
  const args = new Map();
  for (const s of steps || []) for (const o of s.ops) if (o.g === "box") { if (!args.has(o.cls)) args.set(o.cls, new Map()); bump(args.get(o.cls), o.args); }
  const commonArgs = new Map([...args].map(([c, m]) => [c, [...m].sort((a, b) => b[1] - a[1])[0][0]]));
  return { order, counts, vocab, total: [...vocab.values()].reduce((a, b) => a + b, 0), args: commonArgs };
}

/** How likely w is after the history h (stupid backoff: the longest context that has seen w, 0.4 for each step back;
 *  a token never seen at all a small floor). Not normalized: futuribles() normalizes over what the patch can do. */
export function score(M, h, w) {
  const t = [...Array(M.order - 1).fill(START), ...h];
  let f = 1;
  for (let k = M.order - 1; k >= 0; k--) {
    const c = M.counts.get(ctx(t.slice(t.length - k)));
    if (c && c.get(w)) return f * c.get(w) / [...c.values()].reduce((a, b) => a + b, 0);
    f *= 0.4;
  }
  return f * 0.5 / (M.total + M.vocab.size);
}

/** What the patch can do next, as tokens with the gesture that would do it: a box of each class the corpus knows
 *  (its commonest arguments, under the last box), a wire of each kind the corpus has seen between boxes the patch has
 *  and that it does not already have (the newest boxes first). */
export function candidates(M, patch) {
  const out = [];
  const ids = Object.keys(patch.boxes);
  const n = ids.reduce((a, id) => Math.max(a, +(id.match(/\d+$/) || [0])[0]), 0) + 1;
  const last = patch.boxes[ids[ids.length - 1]] || { x: 40, y: -20 };
  const newest = (cls) => ids.filter((id) => patch.boxes[id].cls === cls).reverse();
  const wired = new Set(patch.wires.map((w) => w.join(" ")));
  for (const w of M.vocab.keys()) {
    if (w.startsWith("box ")) {
      const cls = w.slice(4), a = M.args.get(cls) || "";
      out.push({ token: w, code: `(box :b${n} ${JSON.stringify(a ? cls + " " + a : cls)} ${last.x ?? 40} ${(last.y ?? 0) + 60})` });
    } else if (w.startsWith("connect ")) {
      const m = w.match(/^connect (\S+) (\d+) → (\S+) (\d+)$/);
      if (!m) continue;
      let found = null;
      for (const b of newest(m[3])) { for (const a of newest(m[1])) if (a !== b && !wired.has(`${a} ${m[2]} ${b} ${m[4]}`)) { found = [a, b]; break; } if (found) break; }
      if (found) out.push({ token: w, code: `(connect :${found[0]} ${m[2]} :${found[1]} ${m[4]})` });
    }
  }
  return out;
}

/** The futuribles of a patch: its k likeliest next gestures, each {token, code, p} with p over what it can do.
 *  history: the tokens so far (the context); diverse: at most one box of a class and one wire into a box. */
export function futuribles(M, patch, history = [], { k = 5, diverse = true } = {}) {
  const cs = candidates(M, patch).map((c) => ({ ...c, s: score(M, history, c.token) }));
  const z = cs.reduce((a, c) => a + c.s, 0) || 1;
  cs.sort((a, b) => b.s - a.s);
  const out = [], into = new Set();
  for (const c of cs) {
    if (out.length >= k) break;
    const dest = c.code.startsWith("(connect") ? c.code.split(" ")[3] : null;
    if (diverse && dest && into.has(dest)) continue;
    if (dest) into.add(dest);
    out.push({ token: c.token, code: c.code, p: c.s / z });
  }
  return out;
}

/** A patch written as gestures (code lines) → {patch, history}: what futuribles() takes. */
export function fromCode(lines) {
  let patch = EMPTY;
  const history = [];
  for (const l of lines) {
    const o = readOp(l);
    history.push(token(o, patch));
    patch = apply(patch, [o]);
  }
  return { patch, history };
}

/** Leave one source out: for each source, the model learned from all the others ranks the futuribles at each of its
 *  boxes and wires; how often the gesture that came is the first, or among the first five, or can be offered at all
 *  (its token known); and the same for the plainest guess (the commonest tokens, no context). */
export function evaluate(evs, steps) {
  const r = { n: 0, top1: 0, top5: 0, known: 0, base1: 0, base5: 0 };
  for (const held of evs) {
    const rest = evs.filter((q) => q !== held);
    const M = train(rest.map((q) => ({ tokens: q.events.map((e) => e.token) })), { steps: steps.filter((s) => s.origin + "/" + s.source !== held.key) });
    const base = [...M.vocab].sort((a, b) => b[1] - a[1]).map(([w]) => w);
    const h = [];
    for (const e of held.events) {
      if (e.op && (e.op.g === "box" || e.op.g === "connect")) {
        r.n++;
        if (M.vocab.has(e.token)) r.known++;
        const fs = futuribles(M, e.patch, h, { k: 5, diverse: false }).map((f) => f.token);
        if (fs[0] === e.token) r.top1++;
        if (fs.includes(e.token)) r.top5++;
        const can = new Set(candidates(M, e.patch).map((c) => c.token));
        const b = base.filter((w) => can.has(w)).slice(0, 5);
        if (b[0] === e.token) r.base1++;
        if (b.includes(e.token)) r.base5++;
      }
      h.push(e.token);
    }
  }
  return r;
}

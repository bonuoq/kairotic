// SPDX-License-Identifier: MPL-2.0
// Kairotic · Study 84 · futuribles of a patch: the next gestures it may take, each with how likely the corpus makes
// it. The model is the plainest that learns from few examples and can be read whole: counts of tokens after one and
// two tokens (a trigram with backoff), a table anyone can open. It ranks only what the patch can do now: a box of a
// class the corpus knows, or a wire between two boxes it has, of a kind the corpus has seen. When there are thousands
// of steps, a small transformer can take its place behind the same futuribles().
// A futurible is an event of the history (events.mjs), the change the patch would take — its tx-data, which the app's
// `with` can try without making it (#382) — with the code that writes it, to show and to take in this study.
import * as E from "./events.mjs";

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
  for (const s of steps || []) for (const e of s.events) if (e[0] === "box") {
    const [c, ...a] = String(e[2]).trim().split(/\s+/);
    if (!args.has(c)) args.set(c, new Map()); bump(args.get(c), a.join(" "));
  }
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

/** What the patch can do next, as tokens with the event that would do it and the code that writes it: a box of each
 *  class the corpus knows (its commonest arguments, under the last box); a wire of each kind the corpus has seen
 *  between boxes the patch has and that it does not already have, or one it has taken away (the newest boxes first);
 *  a box of a class taken away. And, a rung up the ladder, a kind of change the corpus has seen on a box the patch
 *  has — its text, its data, an edit of it — with no value yet: the family of those changes ({family: true}, no code). */
export function candidates(M, patch) {
  const out = [];
  const ids = Object.keys(patch.boxes);
  const n = ids.reduce((a, id) => Math.max(a, +(id.match(/\d+$/) || [0])[0]), 0) + 1;
  const last = patch.boxes[ids[ids.length - 1]] || { x: 40, y: -20 };
  const newest = (cls) => ids.filter((id) => patch.boxes[id].cls === cls).reverse();
  const wired = new Set(patch.wires.map((w) => w.join(" ")));
  for (const w of M.vocab.keys()) {
    let m;
    if (w.startsWith("box ")) {
      const cls = w.slice(4), a = M.args.get(cls) || "", text = a ? cls + " " + a : cls, x = last.x ?? 40, y = (last.y ?? 0) + 60;
      out.push({ token: w, event: ["box", "b" + n, text, x, y], code: `(box :b${n} ${JSON.stringify(text)} ${x} ${y})` });
    } else if ((m = w.match(/^(connect|disconnect) (\S+) (\d+) → (\S+) (\d+)$/))) {
      const [, op, ca, o, cb, i] = m, want = op === "connect" ? false : true;
      let found = null;
      for (const b of newest(cb)) { for (const a of newest(ca)) if (a !== b && wired.has(`${a} ${o} ${b} ${i}`) === want) { found = [a, b]; break; } if (found) break; }
      if (found) out.push({ token: w, event: [op, found[0], +o, found[1], +i], code: `(${op} :${found[0]} ${o} :${found[1]} ${i})` });
    } else if ((m = w.match(/^delete (\S+)$/))) {
      const id = newest(m[1])[0];
      if (id) out.push({ token: w, event: ["delete", id], code: `(delete :${id})` });
    } else if ((m = w.match(/^(text|data|in) (\S+)( → \S+| \S+)?$/))) {
      const id = newest(m[2])[0];
      if (id) out.push({ token: w, event: [m[1], id], code: null, family: true });
    }
  }
  return out;
}

/** The futuribles of a patch: its k likeliest next gestures, each {token, code, p} with p over what it can do.
 *  history: the tokens so far (the context); diverse: at most one wire into a box. */
export function futuribles(M, patch, history = [], { k = 5, diverse = true } = {}) {
  const cs = candidates(M, patch).map((c) => ({ ...c, s: score(M, history, c.token) }));
  const z = cs.reduce((a, c) => a + c.s, 0) || 1;
  cs.sort((a, b) => b.s - a.s);
  const out = [], into = new Set();
  for (const c of cs) {
    if (out.length >= k) break;
    const dest = c.event[0] === "connect" ? c.event[3] : null;
    if (diverse && dest && into.has(dest)) continue;
    if (dest) into.add(dest);
    out.push({ token: c.token, event: c.event, code: c.code, family: !!c.family, p: c.s / z });
  }
  return out;
}

/** A patch written as gestures (code lines) → {patch, history}: what futuribles() takes. The code is read as the
 *  events it makes, and the history is the tokens of its work. */
export function fromCode(lines) {
  const { items, patch } = E.tokens(E.lowerAll(lines).events);
  return { patch, history: items.filter((it) => it.kind === "work").map((it) => it.token) };
}

/** Leave one source out: for each source, the model learned from all the others ranks the futuribles at each of its
 *  gestures that `target` picks; how often the gesture that came is the first, or among the first five, or can be
 *  offered at all (its token known); and the same for the plainest guess (the commonest tokens, no context).
 *  evs: per source [{token, …}] as corpus.events() (v2) or events1() (v1) give them, each gesture with its patch. */
export function evaluate(evs, steps, target = boxOrWire) {
  const r = { n: 0, top1: 0, top5: 0, known: 0, base1: 0, base5: 0 };
  for (const held of evs) {
    const rest = evs.filter((q) => q !== held);
    const M = train(rest.map((q) => ({ tokens: q.events.map((e) => e.token) })), { steps: steps.filter((s) => s.origin + "/" + s.source !== held.key) });
    const base = [...M.vocab].sort((a, b) => b[1] - a[1]).map(([w]) => w);
    const h = [];
    for (const e of held.events) {
      if (e.patch && target(e)) {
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

/** The gestures v1 could be measured on: a box made, a wire made (v1's op or v2's event). */
export const boxOrWire = (e) => (e.event ? e.event[0] === "box" || e.event[0] === "connect" : e.op && (e.op.g === "box" || e.op.g === "connect"));
/** Every gesture of the work (v2). */
export const anyWork = (e) => !!e.event;

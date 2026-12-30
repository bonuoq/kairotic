// SPDX-License-Identifier: MPL-2.0
// Kairotic · Study 101 · assist: a voice judged while it is being written over a bass, and what may follow it
// (discussions #650, #323).
//
// @kairotic/rules decides everything: its rules, its costs and its exact count (overBass), in a style that is data.
// This module changes none of it, and asks it three things that cac judge does not ask: every place where a voice,
// finished or not, breaks a rule; what notes may come next, each with how many ways to the end it leaves; and whole
// lines to the end, along one criterion. It answers in the form of docs/engines.md (claims, and a trace's entry).
//
// What is written stays, whatever a rule says of it: only what comes after is chosen by the rules, reading what is
// written as it is.
import { load } from "../../_shared/packages.mjs";
const R = await load("rules", "rules.mjs");

/** The rules of a voice over a bass, as the page says them. */
export const RULES = {
  range: "inside its range", scale: "notes of the key", "from-bass": "above the bass, not too far", figures: "what the figures ask",
  "leading-tone-raised": "the leading tone from ② to ①", hold: "how long a note is held", intervals: "the melody's intervals",
  leaps: "leaps made good", "melodic-minor": "melodic minor", ficta: "musica ficta", dissonance: "dissonances prepared and resolved",
  parallels: "parallel 5ths and octaves", edges: "how it starts and ends",
};
/** The criteria that can be dragged: weights of the style (docs/engines.md: they cost, so they push away). `also`: the
 *  weights that move with it. */
export const CRITERIA = [
  { id: "leap-size", label: "leaps cost", max: 5, also: ["contrary-after-leap", "leap-after-leap"] },
  { id: "motion", label: "moving with the bass costs", max: 6, also: [] },
  { id: "suspension-life", label: "suspensions are liked", max: 6, also: ["passing"] },
];
/** A style with a criterion at v: its weight, and those that move with it in the same proportion of what the style gives them. */
export function weigh(style, id, v) {
  const st = asStyle(style), base = R.resolveStyle({ ...st, weights: {} }), D = defaults(base), c = CRITERIA.find((x) => x.id === id);
  const k = D[id] ? v / D[id] : 1, w = { ...(st.weights || {}), [id]: v };
  for (const o of c ? c.also : []) w[o] = +(k * D[o]).toFixed(3);
  return { ...st, weights: w };
}
/** What each criterion weighs in a style. */
export const weightsOf = (style) => { const st = R.resolveStyle(asStyle(style)), D = defaults(st); return Object.fromEntries(CRITERIA.map((c) => [c.id, D[c.id]])); };
const SOFT = Object.fromEntries((await load("rules", "soft.mjs")).SOFT.map((s) => [s.id, s.weight]));
const defaults = (st) => ({ ...SOFT, ...(st.weights || {}) });
const asStyle = (s) => (typeof s === "string" ? { extends: s } : s || { extends: "partimento-1" });

/** A style with a rule switched off (or on again): what [[:rule false]] says in EDN. */
export function without(style, rule) { const st = asStyle(style); return { ...st, rules: [...(st.rules || []).filter((r) => r[0] !== rule), [rule, false]] }; }
export function withRule(style, rule) {
  const st = asStyle(style), rules = (st.rules || []).filter((r) => !(r[0] === rule && r[1] === false)), { rules: _, ...rest } = st;
  return rules.length ? { ...rest, rules } : rest;
}
/** The rules of a style and of the one it extends: [{id, says, on}], in their order. */
export function rulesOf(style) {
  const st = asStyle(style), on = new Set(R.resolveStyle(st).rules.map((r) => r[0]));
  const all = [...R.resolveStyle({ ...st, rules: (st.rules || []).filter((r) => r[1] !== false) }).rules.map((r) => r[0])];
  return all.map((id) => ({ id, says: RULES[id] || id, on: on.has(id) }));
}

const INTERVALS = ["octave", "2nd", "3rd", "4th", "5th", "6th", "7th"];
// the counts do not depend on the weights: kept by what they do depend on, so that a criterion dragged counts nothing again
const counted = new Map();

/**
 * An assistant of a voice over a bass: spec {bass [{midi, name, units}] (as cac takes it), key ("dm", "G", {tonic, mode}…),
 * style (a name, or a style as data)}. Its voice is a list of codes, one a unit; `read` makes them of notes. Throws,
 * saying why, when the bass or the style cannot be read.
 */
export function assist({ bass, key, style }) {
  const st = asStyle(style);
  if (R.partsOf(st) !== 2) throw new Error(`${st.style || JSON.stringify(st.extends)}: a style of ${R.partsOf(st)} parts; this study judges one voice over a bass`);
  const ob = R.fromNotes({ notes: bass, key, style: st, voices: 2 }), P = ob.P, w = P.world, n = P.n;
  const k = JSON.stringify([bass, key, { ...st, weights: undefined }]);
  if (!counted.has(k)) { if (counted.size > 24) counted.delete(counted.keys().next().value); counted.set(k, P); }
  const C = counted.get(k), by = st.style || (Array.isArray(st.extends) ? st.extends[0] : st.extends);
  const count = (U) => (U.length > n ? 0n : C.count(U));

  /** The codes of a voice as far as it goes: notes [{midi, name} a unit, or null] → {codes, gap (the first unit with none),
   *  unread (units whose note the key cannot spell)}. */
  function read(notes) {
    const codes = [], unread = [];
    for (let t = 0; t < n && notes[t]; t++) {
      let c = notes[t].name ? ob.code(cap(notes[t].name)) : null;
      if (c === null) c = ob.code(notes[t].midi, t);
      if (c === null) { unread.push(t); break; }
      codes.push(c);
    }
    return { codes, gap: codes.length, unread };
  }

  /** Every rule the voice breaks, unit by unit, all of them and not only the first; the voice need not be finished. */
  function claims(U) {
    const out = [];
    U.forEach((c, t) => {
      const x = w.at(U.slice(0, t), t, c);
      for (const r of P.rules) {
        const why = r.check(x);
        if (why) out.push({ claim: `assist/${r.id}`, rule: r.id, by, at: [["unit", t]], units: t ? [t - 1, t] : [t], note: P.name(c), refused: true, why });
      }
    });
    return out;
  }

  // what a note does after U, in words: how it moves, what it makes with the bass
  function does(U, c) {
    const t = U.length, v = w.vertical(t, c);
    const iv = v.steps === 0 ? "a unison" : `${/^(8|octave)/.test(INTERVALS[v.cls]) ? "an" : "a"} ${v.tri === "A4" ? "augmented " : v.tri === "d5" ? "diminished " : ""}${INTERVALS[v.cls]}`.replace("a augmented", "an augmented");
    const over = `${iv} over the bass`;
    if (!t) return `starts on ${over}`;
    const d = w.D(c) - w.D(U[t - 1]), b = w.B[t].d - w.B[t - 1].d, k = Math.abs(d);
    if (c === U[t - 1]) return v.q === "dissonant" ? `held: a suspension, ${over}` : `held: ${over}`;
    const how = k === 0 ? "a chromatic step" : `${d > 0 ? "up" : "down"} ${k === 1 ? "a step" : k === 7 ? "an octave" : `a ${INTERVALS[k % 7]}`}`;
    const with_ = !d || !b ? "" : Math.sign(d) !== Math.sign(b) ? ", against the bass" : ", the bass's way";
    return `${how} to ${over}${v.q === "dissonant" && k === 1 ? ", passing" : ""}${with_}`;
  }

  // the notes with a way on, the cheapest first
  const open = (U) => C.fan(U).filter((x) => !x.reason && x.futures > 0n)
    .map((x) => { const parts = P.costParts(U, x.note); return { ...x, parts, cost: Object.values(parts).reduce((a, b) => a + b, 0) }; })
    .sort((a, b) => a.cost - b.cost || a.note - b.note);
  /** U and k units more, the cheapest way on at each: it never enters a dead end, but does not look for the cheapest line. */
  function onward(U, k = n) { const V = [...U]; while (V.length < n && k-- > 0) { const f = open(V)[0]; if (!f) break; V.push(f.note); } return V; }

  /** The k cheapest lines from U to the end, by their whole cost: a beam of `wide` voices, few of each last three notes (as
   *  far as most of the rules look back), so that it does not fill with one line's variants. Never a dead end. */
  function best(U, k = 1, wide = 120) {
    let beam = [{ V: [...U], cost: 0 }];
    for (let t = U.length; t < n; t++) {
      const seen = new Map();
      for (const { V, cost } of beam) for (const x of open(V)) {
        const W = [...V, x.note], tail = W.slice(-3).join(), sum = cost + x.cost, l = seen.get(tail) || [];
        l.push({ V: W, cost: sum }); seen.set(tail, l);
      }
      beam = [...seen.values()].flatMap((l) => l.sort((a, b) => a.cost - b.cost).slice(0, 16)).sort((a, b) => a.cost - b.cost).slice(0, wide);
    }
    return beam.slice(0, k);
  }

  /** What may follow U: a trace's entry. Each alternative with what it does, how many ways to the end it leaves and its
   *  tail (how it would go on); each note refused with its why (those within an octave of the last). */
  function next(U, { want = 4, tail = 3 } = {}) {
    const t = U.length;
    if (t >= n) return null;
    const fan = C.fan(U), good = open(U), near = (c) => !t || Math.abs(w.D(c) - w.D(U[t - 1])) <= 7;
    const alt = (x) => ({ id: x.name, label: x.name, code: x.note, midi: ob.midi(x.note), topos: null, cost: +x.cost.toFixed(2), futures: String(x.futures), why: does(U, x.note),
      claims: Object.entries(x.parts).filter(([, v]) => v).map(([rule, v]) => ({ claim: `assist/${rule}`, rule, by, at: [["unit", t]], ...(v < 0 ? { odds: +Math.exp(-v).toFixed(2) } : { cost: +v.toFixed(2) }), why: rule })),
    });
    return { step: "next", place: { id: String(t), label: `unit ${t + 1}`, unit: t }, chosen: null, by: "engine", why: "the musician chooses", remain: good.length, ways: String(count(U)),
      alternatives: good.map((x, i) => ({ ...alt(x), ...(i < want ? { offered: true, tail: onward([...U, x.note], tail).slice(t + 1) } : {}) })),
      refused: fan.filter((x) => near(x.note) && (x.reason || x.futures === 0n)).map((x) => ({ id: x.name, label: x.name, code: x.note, midi: ob.midi(x.note), topos: null,
        claims: [{ claim: "assist/refused", by, at: [["unit", t]], refused: true, why: x.reason || "no way to the end from it" }] })) };
  }

  /** The other notes that could stand at unit t of a voice, with all that the whole voice would then break. */
  function instead(U, t) {
    return C.codes.filter((c) => c !== U[t] && Math.abs(w.D(c) - w.D(U[t])) <= 5).map((c) => { const V = [...U]; V[t] = c; const cs = claims(V); return { id: P.name(c), code: c, midi: ob.midi(c), breaks: cs.length, claims: cs }; })
      .sort((a, b) => a.breaks - b.breaks || Math.abs(a.midi - ob.midi(U[t])) - Math.abs(b.midi - ob.midi(U[t])));
  }

  return { ob, n, key: P.key, style: P.style, by, read, claims, next, instead, onward, best, does, count: (U = []) => String(count(U)),
           name: (c) => P.name(c), midi: (c) => ob.midi(c), spell: (c) => ob.spell(c), bassOf: (t) => bass[ob.units[t].note] };
}
const cap = (s) => s[0].toUpperCase() + s.slice(1);

/** Whole lines from U to the end along a criterion, from none of it to all of it: for each value the cheapest line that is
 *  not one already offered nor nearly one (`apart` notes at least between any two), so that they are different things to
 *  choose from: [{value, codes, midi, names, leaps, span, cost}]. */
export function lines(spec, U, id, { steps = 6, apart = 2 } = {}) {
  const max = CRITERIA.find((c) => c.id === id).max, out = [];
  for (let i = 0; i < steps; i++) {
    const value = +((max * i) / (steps - 1)).toFixed(2), J = assist({ ...spec, style: weigh(spec.style, id, value) });
    const far = Math.min(apart, J.n - U.length), away = (V) => out.every((o) => V.filter((c, t) => c !== o.codes[t]).length >= far);
    const l = U.length < J.n ? J.best(U, 120).find((x) => away(x.V)) : null;
    if (!l) continue;
    const m = l.V.map(J.midi), from = Math.max(1, U.length);
    out.push({ value, codes: l.V, midi: m, names: l.V.map(J.spell), cost: +l.cost.toFixed(2), leaps: m.filter((x, t) => t >= from && Math.abs(x - m[t - 1]) > 2).length, span: Math.max(...m) - Math.min(...m) });
  }
  return out;
}

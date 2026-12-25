// SPDX-License-Identifier: MPL-2.0
// Kairotic · Study 93 · tetrachord: the ladder, as a system of docs/engines.md (Study 91's contract). Four steps, each
// one a view that can be touched:
//
//   0       :mould     what the two voices do over the four notes (moulds.edn, :skeletons)
//   1–7     :skeleton  the other voice, a note a half bar: suspensions are decided here, prepared and resolved
//   8–13    :rhythm    a cell a half bar
//   14–19   :figures   a figure a half bar, for its cell
//
// A step chooses among everything the rules allow, which is counted, not estimated. Fixing a place redoes the rest of
// its step and what lies below it, never what lies above; what is fixed against a rule stays, with a warning.
// Pure: no page, no sound.
import { readEdn, readText } from "../../75-voice/kairotic/edn.mjs";
import { rng } from "../../80-answer/kairotic/choose.mjs";
import { matching, whyNot } from "../../91-topoi/kairotic/contract.mjs";
import { load as loadPackage } from "../../_shared/packages.mjs";
import * as S from "./skeleton.mjs";
import * as G from "./figures.mjs";
const { SOFT, melodicParts, defaultWeights } = await loadPackage("rules", "soft.mjs");

export const PLACES = { mould: 0, skeleton: 1, rhythm: 1 + S.N, figures: 1 + S.N + (S.N - 1), end: 1 + S.N + 2 * (S.N - 1) };
export const loadMoulds = async () => readEdn(await readText(new URL("../moulds.edn", import.meta.url)));

const WORDS = { ...Object.fromEntries(SOFT.map((s) => [s.id, s.doc])), "inside-the-bar": "The skeleton moves inside a bar, where the figures would.",
                "imperfect-after-discord": "A suspension that goes to a perfect consonance: an imperfect one bears it better (Morley).",
                "minor-third-at-the-end": "It ends on a minor 3rd." };
const { sum } = S, costs = (parts, at, words = WORDS) => Object.entries(parts).filter(([, c]) => Math.abs(c) > 1e-9)
  .map(([rule, cost]) => ({ claim: "tetrachord/costs", rule, by: "engine", at, cost, why: words[rule] || rule }));
const refusal = ({ rule, why }, at) => ({ claim: "tetrachord/refused", rule, by: "engine", at, refused: true, why });
/** The least dear of some, or one drawn (the cheaper the likelier) when there is a seed. */
function choose(xs, cost, r, temp) {
  if (!xs.length) return null;
  if (!r) return xs.reduce((a, b) => (cost(b) < cost(a) - 1e-9 ? b : a));
  const m = Math.min(...xs.map(cost)), ws = xs.map((x) => Math.exp((m - cost(x)) / temp));
  let y = r() * ws.reduce((a, b) => a + b, 0);
  for (let i = 0; i < xs.length; i++) { y -= ws[i]; if (y < 0) return xs[i]; }
  return xs[xs.length - 1];
}
const HOW = (r) => (r ? "drawn, the cheaper the likelier" : "the least cost");
const DEFAULT = { rules: "either", density: 0.6, temp: 0.8 };

/** Every line either set of rules allows for what is given, its facts and the moulds it is an instance of: written once
 *  for each set of moulds and weights, and kept. */
const KEPT = new WeakMap();
function written(M, g, J) {
  const kept = KEPT.get(M.skeletons) || KEPT.set(M.skeletons, new Map()).get(M.skeletons), k = JSON.stringify([g.mode, g.line, g.place, M.style.weights, M.style.ends]);
  if (!kept.has(k)) kept.set(k, S.lines(g, J, { style: M.style }).map((l) => { const facts = S.factsOf(g, l.U); return { ...l, facts, moulds: matching(M.skeletons, facts).map((m) => m.id) }; }));
  return kept.get(k);
}

/**
 * The system for what is given (skeleton.mjs, givenOf: {mode, line, place}): rules, which set writes the skeleton
 * ("counterpoint", "partimento", "either", or "both": the lines that both accept); density, how busy the surface is.
 */
export function tetrachord(M, spec = {}) {
  const { rules, density, temp } = { ...DEFAULT, ...spec }, style = M.style, g = S.givenOf(spec), { K } = g, J = S.judges(g, style);
  const nm = (c) => S.name(K, c), codes = S.candidates(g), codeAt = new Map(codes.map((c) => [nm(c), c]));
  const topoi = [...M.skeletons, ...M.figures], sets = rules === "either" || rules === "both" ? S.RULE_SETS : [rules];
  const all = written(M, g, J).filter((l) => (rules === "both" ? l.sets.length === 2 : sets.some((s) => l.sets.includes(s))));
  const barOf = (t) => `${(t >> 1) + 1}${t % 2 ? "½" : ""}`;

  function run({ off = [], pins = {}, seed = null } = {}) {
    const r = seed === null || seed === undefined ? null : rng(seed), trace = [], pin = (i) => pins[i];
    // a line's mould: the first that serves it and is on ("no mould" serves what no other does)
    const mouldOf = (l) => l.moulds.find((id) => !off.includes(id)) || null;

    // ── 0: the mould ──
    const byMould = new Map(M.skeletons.filter((m) => !off.includes(m.id)).map((m) => [m.id, []]));
    for (const l of all) { const id = mouldOf(l); if (id) byMould.get(id).push(l); }
    const moulds = [...byMould].filter(([, ls]) => ls.length).map(([id, ls]) => ({ id, m: M.skeletons.find((x) => x.id === id), ls, best: ls.reduce((a, b) => (b.cost < a.cost ? b : a)) }));
    const at0 = [["mould", 0]], none = M.skeletons.filter((m) => !off.includes(m.id) && !byMould.get(m.id).length);
    // (in the style's order, the file's; a seed draws, the first ones the likelier)
    const dear = (x) => M.skeletons.indexOf(x.m);
    const asked = pin(0), mine = moulds.find((x) => x.id === asked), mould = mine || (asked ? null : choose(moulds, dear, r, temp * 2));
    const mouldAlts = moulds.map((x) => ({ id: x.id, label: x.id.replace("skeleton/", ""), topos: x.id, cost: dear(x), futures: String(x.ls.length),
      claims: [{ claim: "tetrachord/costs", rule: "style/order", by: "engine", at: at0, cost: dear(x), why: `${x.m.why} ${x.ls.length} lines; the least dear: ${x.best.U.map(nm).join(" ")}` }] }));
    const mouldRefused = none.map((m) => ({ id: m.id, label: m.id.replace("skeleton/", ""), topos: m.id,
      claims: [refusal({ rule: "mould/when", why: whyOfMould(m) }, at0)] }));
    trace.push(entry("mould", { id: "0", label: "the mould" }, mould ? mould.id : asked || null, mouldAlts, mouldRefused, { pinned: asked, r,
      warning: asked && !mine ? `no line here is an instance of ${asked}` : null, why: "no mould and no line: the rules leave nothing" }));

    // ── 1–7: the skeleton ──
    const fixed = {}, unknown = [];
    for (let t = 0; t < S.N; t++) if (pin(1 + t) !== undefined) { const c = codeAt.get(pin(1 + t)); if (c === undefined) unknown.push(t); else fixed[t] = c; }
    const keeps = (l) => Object.entries(fixed).every(([t, c]) => l.U[t] === c), hasPins = Object.keys(fixed).length > 0;
    let pool = (mould ? mould.ls : []).filter(keeps), from = "mould";
    if (!pool.length && hasPins) { pool = all.filter(keeps); from = "rules"; }
    if (!pool.length && hasPins) { pool = S.lines(g, J, { rules, fixed, free: true, style }); from = "free"; }
    const line = choose(pool, (l) => l.cost, r, temp), U = line ? line.U : null;
    // (what a set of rules says against a note: of the sets asked, the first that has something to say)
    const against = (before, t, c) => {
      const whys = sets.map((s) => J[s](before, t, c));
      return rules === "both" ? whys.find(Boolean) || null : whys.every(Boolean) ? whys[0] : null;
    };
    for (let t = 0; t < S.N; t++) {
      const at = [["unit", t]], place = { id: String(1 + t), label: `${barOf(t)} · ${nm(g.units[t])}` }, before = U ? U.slice(0, t) : [], pinned = fixed[t];
      const here = U ? pool.filter((l) => before.every((c, i) => l.U[i] === c)) : [], ways = new Map(), sources = new Map();
      for (const l of here) { const c = l.U[t], had = ways.get(c); if (!had || l.cost < had.cost) ways.set(c, l); sources.set(c, [...(sources.get(c) || []), l]); }
      const alts = [...ways].map(([c, l]) => ({ id: nm(c), label: nm(c), topos: mould && from === "mould" ? mould.id : null, cost: sum(S.costParts(g, before, t, c, style)), futures: String(sources.get(c).length),
        sets: [...new Set(sources.get(c).flatMap((x) => x.sets))], claims: costs(S.costParts(g, before, t, c, style), at) })).sort((a, b) => a.cost - b.cost);
      const refused = [], legal = new Set(U ? all.filter((l) => before.every((x, i) => l.U[i] === x)).map((l) => l.U[t]) : []);
      // (what the mould or the way on refuses, not only the rules: in a pool with a note fixed, what it leaves out)
      for (const c of codes) if (!ways.has(c)) {
        const e = U ? against(before, t, c) : null;
        refused.push({ id: nm(c), label: nm(c), topos: null, claims: [refusal(e || { rule: "skeleton/way-on", why: pinned !== undefined ? "the musician fixed another note here" : legal.has(c) && mould ? `the rules allow it, but it leaves ${mould.id}` : "nothing follows it to the end" }, at)] });
      }
      let warning = null;
      if (pinned !== undefined && U) {
        const e = against(before, t, pinned);
        warning = e ? `${e.rule}: ${e.why}` : from !== "mould" && mould ? `it leaves the mould ${mould.id}` : null;
      } else if (pinned !== undefined) warning = "nothing goes with it";
      if (unknown.includes(t)) warning = `${pin(1 + t)} is not a note of this mode, or is out of range`;
      trace.push(entry("skeleton", place, U ? nm(U[t]) : pinned !== undefined ? nm(pinned) : null, alts, refused, { pinned: pinned !== undefined ? nm(pinned) : undefined, r, warning, why: "nothing goes with what is fixed" }));
    }

    // ── 8–13: the rhythm ──
    const ctx = U ? G.contextOf(g, U) : [], figures = M.figures.filter((f) => !off.includes(f.id));
    const opts = U ? ctx.map((x, t) => G.optionsAt(g, U, t, x, figures, style)) : [];
    const CELL = Object.keys(G.CELLS), nT = S.N - 1, cellPin = Array.from({ length: nT }, (_, t) => pin(PLACES.rhythm + t));
    // (a rhythm is possible if a chain of figures carries it: the figures alive at each half bar, carried on)
    const alive = (os, cell, prev) => { const xs = os.filter((o) => o.cell === cell && !o.refused); return prev === null || prev.some((p) => G.follows(p, cell)) ? xs : []; };
    const rhythms = [];
    if (U) (function go(cells, prev) {
      const t = cells.length;
      if (t === nT) { if (prev.some((p) => G.follows(p, "H"))) rhythms.push({ cells: [...cells], cost: sum(G.rhythmParts(cells, density)) }); return; }
      for (const c of CELL) {
        const forced = cellPin[t] !== undefined;
        if (forced && c !== cellPin[t]) continue;
        // (the figures of t − 1 that can go on into this cell are the only ones that count from here)
        const xs = alive(opts[t], c, prev);
        if (xs.length) go([...cells, c], xs); else if (forced) go([...cells, c], [{ ties: false, last: 4, codes: [] }]);
      }
    })([], null);
    const rhythm = choose(rhythms, (x) => x.cost, r, temp / 2);
    for (let t = 0; t < nT; t++) {
      const at = [["half-bar", t]], place = { id: String(PLACES.rhythm + t), label: `${barOf(t)}` }, here = rhythm ? rhythms.filter((x) => rhythm.cells.slice(0, t).every((c, i) => x.cells[i] === c)) : [];
      const alts = CELL.map((c) => ({ c, xs: here.filter((x) => x.cells[t] === c) })).filter((x) => x.xs.length).map(({ c, xs }) => {
        const best = xs.reduce((a, b) => (b.cost < a.cost ? b : a));
        return { id: c, label: c, topos: null, cost: best.cost, futures: String(xs.length), claims: costs(G.rhythmParts(best.cells, density), at, G.RHYTHM_WORDS) };
      }).sort((a, b) => a.cost - b.cost);
      const refused = rhythm ? CELL.filter((c) => !alts.some((a) => a.id === c)).map((c) => ({ id: c, label: c, topos: null,
        claims: [refusal({ rule: "rhythm/figure", why: cellPin[t] !== undefined ? "the musician fixed another rhythm here" : opts[t].some((o) => o.cell === c && !o.refused) ? "no figure ties it to what is beside it" : "no figure of this rhythm fits here" }, at)] })) : [];
      const p = cellPin[t], bad = p !== undefined && U && !opts[t].some((o) => o.cell === p && !o.refused);
      trace.push(entry("rhythm", place, rhythm ? rhythm.cells[t] : p ?? null, alts, refused, { pinned: p, r, warning: p !== undefined && !rhythm ? "nothing goes with it" : bad ? "rhythm/figure: no figure of this rhythm fits here" : null, why: "there is no skeleton to move, or nothing goes with what is fixed" }));
    }

    // ── 14–19: the figures ──
    // the last ones first: which can still reach the end
    const figPin = Array.from({ length: nT }, (_, t) => pin(PLACES.figures + t)), byT = Array(nT).fill(null).map(() => []);
    const ways = Array(nT).fill(null).map(() => new Map());
    if (rhythm) for (let t = nT - 1; t >= 0; t--) {
      const next = t + 1 < nT ? rhythm.cells[t + 1] : "H", mineHere = figPin[t];
      byT[t] = opts[t].filter((o) => o.cell === rhythm.cells[t]);
      for (const o of byT[t]) {
        const pinnedOne = mineHere === o.id, ok = mineHere !== undefined ? pinnedOne : !o.refused && G.follows(o, next);
        // (a tie only asks something of the next half bar's cell, so the ways on are those of the next half bar, all of them)
        ways[t].set(o.id, ok ? (t + 1 < nT ? [...ways[t + 1].values()].reduce((a, b) => a + b, 0) : 1) : 0);
      }
      // (where nothing fits, the note stays as the skeleton has it, and what follows goes on)
      if (![...ways[t].values()].some((n) => n > 0)) ways[t].set("", t + 1 < nT ? [...ways[t + 1].values()].reduce((a, b) => a + b, 0) : 1);
    }
    const spans = [], struck = [];
    const push = (cs) => { for (const c of cs) if (struck[struck.length - 1] !== S.D(c)) struck.push(S.D(c)); };
    const W = defaultWeights();
    for (let t = 0; t < nT; t++) {
      const at = [["half-bar", t]], place = { id: String(PLACES.figures + t), label: `${barOf(t)}` }, next = rhythm ? (t + 1 < nT ? rhythm.cells[t + 1] : "H") : null, p = figPin[t];
      const partsOf = (o) => {
        const parts = { figure: style["figure-cost"] }, L = [...struck];
        for (const c of o.codes) if (L[L.length - 1] !== S.D(c)) { for (const [k, x] of Object.entries(melodicParts(L, S.D(c), W))) parts[k] = (parts[k] || 0) + 0.3 * x; L.push(S.D(c)); }
        const prev = spans[t - 1], prev2 = spans[t - 2], dir = (sh) => sign(sh[sh.length - 1] - sh[0]);
        if (prev && prev.shape && dir(prev.shape) !== 0 && dir(prev.shape) === dir(o.shape)) parts["goes-on"] = -0.2;
        if (prev2 && prev2.id === o.id) parts["in-sequence"] = -0.4;
        return parts;
      };
      const label = (o) => `${o.id.replace("figure/", "").replace(/\/\w+$/, "")} · ${o.names.join(" ")}`;
      const alts = [], refused = [];
      for (const o of byT[t]) {
        const parts = partsOf(o), one = { id: o.id, label: label(o), topos: o.mould };
        if (ways[t].get(o.id) > 0) alts.push({ ...one, cost: sum(parts), futures: String(ways[t].get(o.id)), claims: costs(parts, at, FIGURE_WORDS), o });
        else refused.push({ ...one, claims: [refusal(o.refused || (p !== undefined ? { rule: "figures/fixed", why: "the musician fixed another figure here" } : { rule: "surface/tie", why: "a note is not tied to a longer one, nor an eighth tied" }), at)] });
      }
      alts.sort((a, b) => a.cost - b.cost);
      const pick = choose(alts, (x) => x.cost, r, temp), o = pick && pick.o;
      const foreign = p !== undefined && !byT[t].some((x) => x.id === p);
      const warning = foreign ? "it does not serve this half bar, or its rhythm" : o && p !== undefined && o.refused ? `${o.refused.rule}: ${o.refused.why}` : o && p !== undefined && !G.follows(o, next) ? "surface/tie: a note is not tied to a longer one, nor an eighth tied" : null;
      trace.push(entry("figures", place, o ? o.id : p ?? null, alts.map(({ o: _, ...x }) => x), refused, { pinned: p, r, warning, why: "no figure fits: the note stays as the skeleton has it" }));
      spans.push(o || null);
      if (U) push(o ? o.codes : [U[t]]);
    }
    trace.voice = U ? surface(U, rhythm, spans) : null;
    trace.skeleton = U ? { U, sets: line.sets, cost: line.cost, facts: S.factsOf(g, U), names: U.map(nm) } : null;
    return trace;
  }
  const sign = Math.sign;
  function whyOfMould(m) {
    // (of the lines there are, the one that comes nearest says why)
    const best = all.slice(0, 400).map((l) => whyNot(m.when, l.facts)).sort((a, b) => a.length - b.length)[0];
    const fixedFacts = whyNot(Object.fromEntries(Object.entries(m.when).filter(([k]) => ["mode", "place", "line"].includes(k))), { mode: g.mode, place: g.place, line: g.degrees });
    return fixedFacts.length ? fixedFacts.join("; ") : best && best.length ? `no line here has it (${Object.entries(m.when).map(([k, v]) => `${k} ${Array.isArray(v) ? v.slice(1).join(" or ") : v}`).join(", ")})` : "another mould, before it, has its lines";
  }
  /** An entry of the trace: what was chosen among what, and a note fixed against a rule kept, with its warning. */
  function entry(step, place, chosen, alternatives, refused, { pinned, r, warning, why }) {
    if (pinned !== undefined && !alternatives.some((a) => a.id === pinned)) {
      const i = refused.findIndex((x) => x.id === pinned), was = i >= 0 ? refused.splice(i, 1)[0] : { id: pinned, label: pinned, topos: null, claims: [] };
      alternatives.push({ ...was, cost: 0, futures: undefined });
    }
    return { step, place, chosen, by: pinned !== undefined ? "musician" : "engine", remain: alternatives.length, ...(warning ? { warning } : {}),
             why: pinned !== undefined ? "fixed by the musician" : chosen === null ? why : HOW(r), alternatives, refused };
  }
  /** The other voice as it sounds, in eighths: [{code, name, midi, on, len, figure}], a note held across half bars one note. */
  function surface(U, rhythm, spans) {
    const out = [], add = (c, on, len, i) => {
      const last = out[out.length - 1];
      if (last && last.code === c && last.on + last.len === on) last.len += len; else out.push({ code: c, name: nm(c), midi: S.midi(K, c), on, len, half: i });
    };
    spans.forEach((o, t) => { let p = 4 * t; if (!o) return add(U[t], p, 4, t); G.CELLS[o.cell].forEach((d, j) => { add(o.codes[j], p, d, t); p += d; }); });
    add(U[S.N - 1], 4 * (S.N - 1), 8, S.N - 1);
    return out;
  }
  const given = g.codes.map((c, i) => ({ code: c, name: nm(c), midi: S.midi(K, c), on: 8 * i, len: 8 }));
  return { id: "tetrachord", title: "Four notes going down", given: `${g.names.join(" ")}, ${g.degrees} in ${K.tonic} ${g.mode}, in the ${g.place === "above" ? "upper" : "lower"} voice`,
           moment: null, pins: true, topoi, run, g, notes: given, lines: all.length, style,
           bySet: Object.fromEntries(["counterpoint", "partimento", "counterpoint+partimento"].map((k) => [k, all.filter((l) => l.sets.join("+") === k).length])) };
}
export const FIGURE_WORDS = { ...WORDS, figure: "a figure, any figure: one cost for all, until the ear says otherwise", "goes-on": "it goes on the way the one before went", "in-sequence": "the figure of two half bars before, again" };
export { S as skeleton, G as diminution };

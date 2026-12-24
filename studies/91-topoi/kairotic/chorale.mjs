// SPDX-License-Identifier: MPL-2.0
// Kairotic · Study 91 · topoi: Study 89's chorale cadences read through the contract (contract.mjs). The engine is
// Study 89's own, compiled, untouched: its candidates, its rules and its order; here its trace is said in the common form.
import * as core from "../../89-elaboration/kairotic/core.mjs";
import * as C from "../../89-elaboration/kairotic/cadences.mjs";
import { tables } from "../../89-elaboration/kairotic/cadence_tables.mjs";

/** The chorales of phrases.json, each {chorale, title, key, phrases}, as Study 89 reads them. */
export function choralesOf(json) {
  const by = new Map();
  for (const p of json.phrases) {
    if (p.satb.length < 3) continue;
    if (!by.has(p.chorale)) by.set(p.chorale, { chorale: p.chorale, title: p.title, key: p.key, phrases: [] });
    by.get(p.chorale).phrases.push({ id: p.id, soprano: p.satb.map((q) => q[0]), strong: p.strong, satb: p.satb });
  }
  return [...by.values()];
}

const label = (c) => `${c.key.name}: ${C.figured_bass(c).join(" ")}`;
const byTables = C.step(tables);

/**
 * Study 89's first step on one chorale, as a system. topoi: the moulds of its cadences; toposFor (candidate) → the id
 * of the one it is an instance of, or null.
 */
export function cadences({ chorale, topoi, toposFor }) {
  const problem = C.problem(chorale.key, chorale.phrases, tables);
  const memo = new Map();
  const topos = (c) => { let t = memo.get(c); if (t === undefined) memo.set(c, t = toposFor(c)); return t; };
  const run = ({ off = [], pins = {}, seed = null } = {}) => {
    // (a topos switched off offers no candidates: the engine is not told, it sees fewer)
    const offered = problem.steps[0].candidates, gone = new Set(off);
    const step = !gone.size ? problem.steps[0] : { ...problem.steps[0], candidates: (ctx, p) => offered(ctx, p).filter((c) => !gone.has(topos(c))) };
    const out = core.solve({ ...problem, steps: [step] }, { weights: {}, off: [], on: [] }, { [step.id]: { pins, r: seed === null ? null : core.rng(seed), temp: 1 } });
    return out.trace.map((e, i) => {
      const at = [["phrase", chorale.phrases[i].id]];
      const claim = (x, does) => ({ claim: does.refused ? "topos/refused" : "topos/costs", rule: x.rule, by: "engine", at, ...does, why: core.why_of(x.why) });
      const one = (j, claims) => ({ id: j.cand.id, label: label(j.cand), topos: topos(j.cand), claims });
      const first = e.chosen === null || e.chosen === undefined ? null : e.alternatives[e.chosen];
      const lost = e["pin-refused"];
      return { ...(lost ? { warning: `${lost.rule || "no rule"}: ${core.why_of(lost.why)}` } : {}), step: step.id, place: { id: String(i), label: `phrase ${i + 1}` }, chosen: first ? first.cand.id : null, by: e.by,
               why: !first ? "nothing is left" : e.by === "musician" ? "fixed by the musician" : seed === null ? "the least cost" : "drawn, the cheaper the likelier", remain: e.remain,
               alternatives: e.alternatives.map((j) => ({ ...one(j, j.costs.map((x) => claim(x, { cost: x.cost }))), cost: j.cost })),
               refused: e.refused.map((j) => one(j, [claim(j.refused, { refused: true })])) };
    });
  };
  return { id: "cadences", title: "Study 89 · a chorale's cadences", given: "the soprano", moment: null, pins: true, topoi, run };
}

/** What Study 89 itself chooses on a chorale, asked directly: the ids, for the tests to compare. */
export function chosenBy89(chorale, seed = null) {
  const out = core.solve(C.problem(chorale.key, chorale.phrases, tables), { weights: {}, off: [], on: [] }, { [byTables.id]: { r: seed === null ? null : core.rng(seed), temp: 1 } });
  return out.chosen[byTables.id].map((c) => (c ? c.id : null));
}

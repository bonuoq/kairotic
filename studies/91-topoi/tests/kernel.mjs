// SPDX-License-Identifier: MPL-2.0
// Study 91 · topoi: the tests of the contract and of the three systems read through it. In the browser
// (tests/kernel.html) and in Node:
//   node -e 'import("./studies/91-topoi/tests/kernel.mjs").then(async m => process.exit(m.report(await m.run())))'
import * as K from "../kairotic/contract.mjs";
import * as A from "../kairotic/answer.mjs";
import * as Q from "../kairotic/schemata.mjs";
import { chosenBy89 } from "../kairotic/chorale.mjs";
import { load, toposFor } from "../kairotic/systems.mjs";
import { duet } from "../../80-answer/kairotic/answer.mjs";
import * as C from "../../89-elaboration/kairotic/cadences.mjs";
import { tables } from "../../89-elaboration/kairotic/cadence_tables.mjs";

const J = (x) => JSON.stringify(x);
const chosen = (trace) => trace.map((e) => e.chosen);
const kept = (ps) => Object.fromEntries(ps.map((p) => [p.id, p.kept]));

export async function run() {
  const results = [], notes = [];
  const is = (what, ok) => results.push([what, !!ok]);
  const S = await load();

  // ── the contract ──
  const good = { id: "a", family: "f", holes: ["x"], when: { n: ["<", 4] }, source: { hand: "here" }, why: "because" };
  is("a topos with its id, family, source and why has no problems", !K.problems([good]).length);
  const said = (t, re) => K.problems([t]).some((p) => re.test(p));
  is("a topos without a why, without a source, or with a test nobody knows, is told so",
     said({ ...good, why: "" }, /no :why/) && said({ ...good, source: {} }, /no :source/) && said({ ...good, when: { n: ["near", 4] } }, /:when/) &&
     K.problems([good, good]).some((p) => /twice/.test(p)));
  is(`why a :when does not hold, in words (${K.whyNot({ n: ["<", 4], m: null }, { n: 9, m: 1 }).join("; ")})`,
     J(K.whyNot({ n: ["<", 4], m: null }, { n: 9, m: 1 })) === J(["n is 9, not under 4", "m is 1, not nothing"]) && !K.whyNot(good.when, { n: 1 }).length);
  const claim = { claim: "c", rule: "r", by: "engine", at: [["t", 0]], why: "w" };
  is("a claim does exactly one thing: refuse, cost or draw", K.claimProblems(claim).length === 1 && !K.claimProblems({ ...claim, cost: 1 }).length &&
     K.claimProblems({ ...claim, cost: 1, odds: 2 }).length === 1);
  const entry = { step: "s", place: { id: "0" }, by: "engine", chosen: "a", remain: 1, alternatives: [{ id: "a", claims: [] }], refused: [{ id: "b", claims: [] }] };
  is("a refusal without its why is a problem of the trace; so is a choice nobody offered",
     K.traceProblems([entry]).some((p) => /b refused, no claim/.test(p)) && K.traceProblems([{ ...entry, chosen: "z" }]).some((p) => /z chosen/.test(p)));

  // ── the live answer (Study 80) ──
  const strategies = S.file.strategies, back = strategies.map((s) => A.strategyOf(A.toposOf(s)));
  const sorted = (o) => (Array.isArray(o) ? o.map(sorted) : o && typeof o === "object" ? Object.fromEntries(Object.keys(o).sort().map((k) => [k, sorted(o[k])])) : o);
  is(`the ${strategies.length} strategies are topoi without problems, and come back as they were`, !K.problems(strategies.map(A.toposOf)).length && J(sorted(back)) === J(sorted(strategies)));
  for (const s of S.STREAMS) {
    const ok = [7, 99].every((seed) => {
      const file = { ...S.file, chooser: { ...S.file.chooser, seed } }, trace = A.answers({ file, listen: S.listen, notes: s.notes }).run();
      const d = duet(s.notes, S.listen, file);
      // (when nothing holds the chooser gives no candidates, and the trace says what it did instead: otherwise)
      return trace.length > 0 && !K.traceProblems(trace).length && J(chosen(trace)) === J(d.map((a) => "answer/" + a.strategy)) &&
        trace.every((e, i) => J(e.alternatives.filter((a) => a.topos).map((a) => a.id)) === J(d[i].candidates.map((x) => "answer/" + x)));
    });
    is(`${s.name}: every answer, and what was possible, as Study 80 has them (two seeds)`, ok);
  }
  {
    const sys = S.stream(0), base = sys.run(), used = base[0].alternatives.find((a) => a.id === base[0].chosen).topos;
    is(`${used} switched off: nowhere used, the others answer`, sys.run({ off: [used] }).every((e) => e.chosen && e.chosen !== used));
    const two = S.STREAMS.map((_, i) => S.stream(i)).flatMap((y) => y.run().map((e, i) => [y, i, e])).find(([, , e]) => e.remain > 1);
    const [y, i, e] = two, other = e.alternatives.find((a) => a.id !== e.chosen).id;
    is(`odds move the choice: ${e.chosen} at 0 leaves ${other} or another`, y.run({ odds: { [e.chosen]: 0 } })[i].chosen !== e.chosen);
    is("its promises: alternatives, whys, seed; nothing can be fixed yet", J(kept(K.promises(sys))) === J({ pin: null, possible: true, why: true, seed: true, ghost: null, redo: null }));
  }

  // ── the partimento (@kairotic/cac's schemata, @kairotic/rules's engine) ──
  is(`the ${Q.topoi.length} schemata are topoi without problems, and come back as they were`, !K.problems(Q.topoi).length &&
     Object.entries(Q.SCHEMATA).every(([id, s]) => J(sorted(Q.schemaOf(Q.toposOf(id, s)))) === J(sorted(s))));
  {
    const off = [];
    for (const id of S.schemata) for (const seed of [null, 7, 99]) {
      const t = Q.partimento({ schema: id }).run({ seed }), w = Q.writtenBy(id, seed), line = J(t.slice(1).map((e) => e.chosen));
      if (K.traceProblems(t).length || t[0].chosen !== "partimento/" + id || line !== J(w.cac) || line !== J(w.rules)) off.push(`${id} ${seed}`);
    }
    is(`each schema: the upper voice partimento.mjs and rules.mjs write, note by note (the cheapest and two seeds)${off.length ? ": not " + off.join(", ") : ""}`, !off.length);
    const y = S.bass(S.schemata.indexOf("thirds")), base = y.run(), thirds = "partimento/thirds", sixths = "partimento/sixths";
    is("two schemata serve the bass of the thirds: with that one off the sixths, with both off the rules alone, no topos",
       J(base[0].alternatives.map((a) => a.id)) === J([thirds, sixths]) && y.run({ off: [thirds] })[0].chosen === sixths &&
       (([a, ...r]) => a.chosen === null && r.every((e) => e.chosen && e.alternatives.every((x) => x.topos === null)))(y.run({ off: [thirds, sixths] })));
    const bad = base[3].refused.find((a) => a.claims[0].rule === "figures"), t = y.run({ pins: { 3: bad.id } });
    is(`a note the figures refuse, fixed: it stays, with the rule (${t[3].warning})`, t[3].chosen === bad.id && t[3].by === "musician" && /^figures: /.test(t[3].warning) && !K.traceProblems(t).length);
    const lone = S.bass(S.schemata.indexOf("7-6")), no = lone.run()[2].refused[0], u = lone.run({ pins: { 2: no.id } });
    is(`fixed where nothing can go with it: it stays, the rest is left empty and says so (${u[2].warning})`, u[2].chosen === no.id && u[4].chosen === null && !!u[4].why && !K.traceProblems(u).length);
    const w = y.run({ pins: { 0: "partimento/7-6" } });
    is(`a schema that is not one of this bass cannot be fixed, and it says so (${w[0].warning})`, w[0].chosen !== "partimento/7-6" && !!w[0].warning);
    is("its promises: all it can be asked are kept", J(kept(K.promises(y))) === J({ pin: true, possible: true, why: true, seed: true, ghost: null, redo: true }));
  }

  // ── the chorale's cadences (Study 89) ──
  is(`the ${S.topoi.length} cadence topoi of Study 89 have no problems`, !K.problems(S.topoi).length);
  const pick = [0, 90, 180, 270].filter((i) => i < S.all.length);
  let n = 0, same = 0;
  for (const i of pick) {
    const c = S.all[i], pr = C.problem(c.key, c.phrases, tables), step = pr.steps[0];
    const trace = S.chorale(i).run(), cands = trace.flatMap((e) => [...e.alternatives, ...e.refused]);
    is(`${c.chorale}, ${c.phrases.length} phrases: the cadences Study 89 chooses, each judgement with its why`, !K.traceProblems(trace).length && J(chosen(trace)) === J(chosenBy89(c)) && cands.length > 0);
    for (const p of step.places(pr)) for (const x of step.candidates({ problem: pr, chosen: {}, row: [] }, p)) { n++; if ((x.formula ?? null) === toposFor(x)) same++; }
  }
  is(`the common reader finds in each cadence the topos Study 89 names (${same} of ${n} candidates)`, n > 0 && same === n);
  {
    const sys = S.trial(0), ps = K.promises(sys);
    notes.push(...ps.map((p) => `cadences · ${p.id}: ${p.kept === null ? "n/a" : p.kept ? "kept" : "not yet"} — ${p.why}`));
    // (pin and redo are Study 89's to keep: this only asks that the table tries them and answers)
    is("its promises: alternatives, whys, seed; fixing a place is tried and answered", ps.filter((p) => ["possible", "why", "seed"].includes(p.id)).every((p) => p.kept) &&
       ps.filter((p) => ["pin", "redo"].includes(p.id)).every((p) => typeof p.kept === "boolean"));
    const e = sys.run()[0], d = K.digest(e, 3);
    is(`an entry digested: ${d.alternatives.length} of ${e.remain} alternatives, ${e.refused.length} refusals in ${d.refused.length} rows, none lost`,
       d.alternatives.some((a) => a.id === e.chosen) && d.refused.reduce((s, r) => s + r.n, 0) === e.refused.length && d.refusedN === e.refused.length);
  }
  return { results, notes };
}

export function report({ results, notes }) {
  const bad = results.filter((r) => !r[1]);
  console.log(results.map(([w, ok]) => (ok ? "  ok   " : "  FAIL ") + w).join("\n") + "\n" + notes.map((s) => "  · " + s).join("\n") + `\n${results.length - bad.length} / ${results.length} passed`);
  return bad.length ? 1 : 0;
}

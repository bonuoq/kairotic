// SPDX-License-Identifier: MPL-2.0
// Study 89 · the engine's tests: the core (rules, judging, drawing, the ladder), the tonal reading and the cadence step,
// on the compiled engine. Run in a page (kernel.html) and in Node: node studies/89-elaboration/tests/kernel.mjs
import * as core from "../kairotic/core.mjs";
import * as T from "../kairotic/tonal.mjs";
import * as C from "../kairotic/cadences.mjs";
import { tables } from "../kairotic/cadence_tables.mjs";

export async function run() {
  const results = [], notes = [];
  const is = (what, ok) => results.push([what, !!ok]);
  const C_MAJOR = T.key_of(0, "major");

  // tonal
  is("tonics as the edition writes them: F# 6, Bb 10, E- 3", T.tonic_pc("F#") === 6 && T.tonic_pc("Bb") === 10 && T.tonic_pc("E-") === 3);
  is("G major's neighbours: G, D, C, E minor, B minor, A minor",
     T.neighbours(T.key_of(7, "major")).map(([, k]) => k.name).join(",") === "G major,D major,C major,E minor,B minor,A minor");
  is("ii with its 7th in C: D F A C", [...T.seventh("major", "ii")].sort((a, b) => a - b).join(",") === "0,2,5,9");
  is("the V keeps no 7th of its own (the cadence asks for it)", [...T.seventh("major", "V")].length === 3);

  // core: rules, judging, switching off, weights
  const hard = { id: "t/no-odd", kind: "hard", doc: "", fn: (ctx, c) => (c.v % 2 ? { why: "odd" } : null) };
  const soft = { id: "t/big", kind: "soft", doc: "", fn: (ctx, c) => ({ cost: c.v, why: "big" }) };
  const step = { id: "t", places: () => [0, 1], candidates: () => [1, 2, 4, 6].map((v) => ({ id: "v" + v, v })), rules: [hard, soft] };
  const a = core.alternatives(step, { weights: {}, off: [] }, {}, 0);
  is("a hard rule refuses with its why; the rest come cheapest first", a.remain === 3 && a.refused[0].refused.why === "odd" &&
     a.alternatives.map((j) => j.cand.v).join(",") === "2,4,6");
  is("a rule switched off says nothing", core.alternatives(step, { weights: {}, off: ["t/no-odd"] }, {}, 0).remain === 4);
  is("a weight multiplies a soft rule's cost", core.judge([soft], { weights: { "t/big": 0.5 }, off: [] }, {}, { v: 4 }).cost === 2);
  const r1 = core.rng(7), r2 = core.rng(7);
  is("the same seed, the same draws", [r1(), r1(), r1()].join() === [r2(), r2(), r2()].join());
  is("without a random source the cheapest is taken", core.draw(a.alternatives, null, 1) === 0);
  const s = core.solve({ given: {}, steps: [step] }, { weights: {}, off: [] }, { t: { pins: { 1: "v6" } } });
  is("a pin is the musician's choice", s.trace[1].by === "musician" && s.chosen.t[1].v === 6 && s.trace[0].by === "engine");
  let threw = false;
  try { core.solve({ given: {}, steps: [step, step] }, { weights: {}, off: [] }, {}); } catch (e) { threw = /earlier step/.test(e.message); }
  is("a step cannot change what an earlier step chose", threw);
  const tab = {};
  core.tally(tab, { table: "x", context: () => ({ row: "r", outcome: "a", k: 2 }) }, {}, {}, 3);
  is("a counted rule tallies by the reading it costs with", tab.x.r.a === 3 && core.cost_of(tab.x.r, "a", 2) < core.cost_of(tab.x.r, "b", 2));

  // the cadence step: the catalogue and the reader
  const cands = C.candidates(C_MAJOR, [64, 62, 60]);
  is("the catalogue offers IV–V–I in C", cands.some((c) => c.id === "C major|authentic|5,7,0|plain"));
  is("no Phrygian cadence in a major key", !cands.some((c) => c.type === "phrygian" && c.key.mode === "major"));
  const sus = [[72, 65, 60, 53], [72, 67, 62, 55], [72, 64, 55, 48]];  // F, G with the tonic held over it, C
  is("a tonic held over the V's bass is read as a 4–3", C.figure_of(sus, C_MAJOR) === "sus43");
  is("the 6/4 on the first of a V of two quarters", C.figure_of([[72, 64, 60, 55], [71, 62, 55, 55], [72, 64, 55, 48]], C_MAJOR) === "sixfour");
  is("matches? reads the notes, the figure with them",
     C.matches_QMARK_(cands.find((c) => c.id === "C major|authentic|5,7,0|sus43"), sus) &&
     !C.matches_QMARK_(cands.find((c) => c.id === "C major|authentic|5,7,0|plain"), sus));
  is("the soprano struck again at the end: the last chord may arrive early", C.repeats([60, 62, 64, 64, 64]) === 2 &&
     C.candidates(C_MAJOR, [60, 62, 64, 64]).some((c) => c.hold === 1));

  // the sevenths (IJzerman): IV7 under the soprano's E over F, unprepared or held; a passing E; a V7 of V free
  const seventh = (sop, id) => {
    const place = { soprano: sop, strong: sop.map((_, i) => i % 2 === 0) };
    const given = { key: C_MAJOR, church: false, phrases: [place, place] };
    const c = C.candidates(C_MAJOR, sop).find((x) => x.id === id);
    return core.judge(C.hard_rules, { weights: {}, off: [] }, { given, place, index: 0, chosen: [] }, c).refused;
  };
  is("an unprepared 7th of IV in the soprano is refused, by its rule", (seventh([62, 64, 62, 60], "C major|authentic|5,7,0|plain") || {}).rule === "cadence/sevenths");
  is("held from the note before, the same 7th is prepared", !seventh([64, 64, 62, 60], "C major|authentic|5,7,0|plain"));
  is("passing down by step, it is a passing note", !seventh([65, 64, 62, 60], "C major|authentic|5,7,0|plain"));
  is("the 7th of a V of V (D F# A C) going to the V needs no preparation", !seventh([64, 60, 59, 60], "C major|authentic|2,7,0|plain"));
  is("… but where no V follows, the same C over D is refused", (seventh([64, 60, 62, 64], "C major|plagal|2,9,0|plain") || {}).rule === "cadence/sevenths");

  // the step on a phrase, with the tables counted from Bach
  const phrases = [{ id: "a", soprano: [67, 65, 64, 62, 60], strong: [true, false, true, false, true] }];
  const out = core.solve(C.problem({ tonic: "C", mode: "major" }, phrases, tables), { weights: {}, off: [] }, {});
  const first = out.trace[0].alternatives[0].cand;
  is("the last phrase of a chorale in C under 2–1 closes in C on its tonic", first.key.name === "C major" && first.abs[2] === 0);
  is("every alternative keeps its reasons", out.trace[0].alternatives.every((j) => j.costs.every((c) => c.rule && c.why)));
  is("the tables hold every counted rule", C.counted_rules.every((r) => tables[r.table]));
  notes.push(`${out.trace[0].remain} cadences left under 5-4-3-2-1 in C; the first: ${first.id}`);
  return { results, notes };
}

if (typeof window === "undefined" && import.meta.url === `file://${process.argv[1]}`) {
  const { results, notes } = await run();
  for (const [w, ok] of results) console.log((ok ? "  ok   " : "  FAIL ") + w);
  for (const n of notes) console.log("  · " + n);
  const bad = results.filter((r) => !r[1]).length;
  console.log(`${results.length - bad} / ${results.length} passed`);
  process.exit(bad ? 1 : 0);
}

// SPDX-License-Identifier: MPL-2.0
// GENERATED from tools/habitual.cljc by Squint 0.16.220 (tools/compile.mjs): do not edit; edit the .cljc and compile again.
import * as squint_core from '../kairotic/squint-core.mjs';
import * as fs from 'node:fs';
import { chorales, heldOut } from './corpus.mjs';
import * as c from '../kairotic/cadences.mjs';
import * as core from '../kairotic/core.mjs';
import * as plan from '../kairotic/plan.mjs';
import { tables } from '../kairotic/cadence_tables.mjs';
var args = squint_core.vec(squint_core.drop(2, process.argv));
var with_plan = args.includes("--plan");
var on = squint_core.filterv((function (_PERCENT_1) {
return !(_PERCENT_1 === "--plan");

}), args);
var catalogue = squint_core.get(JSON.parse(fs.readFileSync((new URL("../data/catalogue.json", import.meta.url)), "utf8")), "entries");
var shape = function (mode, sop, bass, figured) {
return [mode, sop.join(","), bass.join("-"), figured.join(" ")].join("|");

};
var seen = squint_core.frequencies(squint_core.map((function (_PERCENT_1) {
return shape(squint_core.get(_PERCENT_1, "mode"), squint_core.get(_PERCENT_1, "soprano"), squint_core.get(_PERCENT_1, "bass"), squint_core.get(_PERCENT_1, "figured"));

}), squint_core.remove("heldOut", catalogue)));
var phrases = squint_core.vec(squint_core.lazy((function* () {
for (let G__1 of squint_core.iterable(squint_core.filter((function (_PERCENT_1) {
return heldOut(squint_core.get(_PERCENT_1, "chorale"));

}), chorales()))) {
const ch_2 = G__1;
const map___3_5 = core.solve(((squint_core.truth_(with_plan)) ? (plan.problem) : (c.problem))(squint_core.get(ch_2, "key"), squint_core.get(ch_2, "phrases"), tables), ({"weights": ({}), "off": [], "on": on}), ({}));
const map___3_6 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___3_5))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___3_5))) ? (map___3_5) : (squint_core.seq_to_map_for_destructuring(map___3_5)))) : (map___3_5));
const trace_7 = squint_core.get(map___3_6, "trace");
for (let G__8 of squint_core.iterable(squint_core.map_indexed(squint_core.vector, squint_core.filter((function (_PERCENT_1) {
return ("cadences" === squint_core.get(_PERCENT_1, "step"));

}), trace_7)))) {
const vec___9_12 = G__8;
const i_13 = squint_core.nth(vec___9_12, 0, null);
const e_14 = squint_core.nth(vec___9_12, 1, null);
const a_15 = squint_core.get(squint_core.get(e_14, "alternatives"), squint_core.get(e_14, "chosen"));
if (squint_core.truth_(a_15)) {
yield (yield* (function* () {
const cand_16 = squint_core.get(a_15, "cand");
const place_17 = squint_core.nth(squint_core.get(ch_2, "phrases"), i_13);
const s_18 = c.sop(({"given": ({"memo": (new Map())}), "place": place_17}), cand_16);
const b_19 = squint_core.get(e_14, "alternatives").findIndex((function (_PERCENT_1) {
return c.matches_QMARK_(squint_core.get(_PERCENT_1, "cand"), squint_core.get(place_17, "satb"));

}));
return ({"times": squint_core.get(seen, shape(squint_core.get(squint_core.get(cand_16, "key"), "mode"), [squint_core.nth(s_18, 1), squint_core.nth(s_18, 2)], squint_core.get(cand_16, "bass"), c.figured_bass(cand_16)), 0), "rank": (((b_19 >= 0)) ? (b_19) : (null))});

})());}
}
}
return null;

})));
let n118 = squint_core.count(phrases);
let pct119 = (function (_PERCENT_1) {
return ((100 * _PERCENT_1) / n118).toFixed(1);

});
let ranks120 = squint_core.vec(squint_core.sort(squint_core.keep("rank", phrases)));
squint_core.println(`${((squint_core.truth_(with_plan)) ? ("with the plan: ") : (""))??''}${((squint_core.truth_(squint_core.seq(on))) ? (`${on.join(" + ")??''}${" on: "}`) : (""))??''}${n118??''}${" held-out phrases: the engine's cadence habitual (Bach ≥ 2 times there) "}${pct119(squint_core.count(squint_core.filter((function (_PERCENT_1) {
return (squint_core.get(_PERCENT_1, "times") >= 2);

}), phrases)))??''}${" %, never in Bach "}${pct119(squint_core.count(squint_core.filter((function (_PERCENT_1) {
return (0 === squint_core.get(_PERCENT_1, "times"));

}), phrases)))??''}${" %; Bach's own in the top 3 "}${pct119(squint_core.count(squint_core.filter((function (_PERCENT_1) {
return (_PERCENT_1 < 3);

}), ranks120)))??''}${" %, his median rank "}${(squint_core.nth(ranks120, (squint_core.count(ranks120) >> 1)) + 1)}`);

export { args, with_plan, on, catalogue, shape, seen, phrases }

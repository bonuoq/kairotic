// SPDX-License-Identifier: MPL-2.0
// GENERATED from tools/coverage.cljc by Squint 0.16.220 (tools/compile.mjs): do not edit; edit the .cljc and compile again.
import * as squint_core from '../kairotic/squint-core.mjs';
import { chorales, heldOut } from './corpus.mjs';
import * as c from '../kairotic/cadences.mjs';
import * as core from '../kairotic/core.mjs';
import * as t from '../kairotic/tonal.mjs';
var which = (() => {
const or_1_2 = squint_core.nth(process.argv, 2, null);
if (squint_core.truth_(or_1_2)) {
return or_1_2} else {
return "calibration"};

})();
var shown = Number((() => {
const or_1_2 = squint_core.nth(process.argv, 3, null);
if (squint_core.truth_(or_1_2)) {
return or_1_2} else {
return 0};

})());
var chosen = squint_core.filterv((function (_PERCENT_1) {
if ((which === "all")) {
return true} else {
return ((which === "held-out") === heldOut(squint_core.get(_PERCENT_1, "chorale")))};

}), chorales());
var style = ({"weights": ({}), "off": []});
var ends = function (xs, v) {
return squint_core.mapv((function (_PERCENT_1) {
return squint_core.nth(_PERCENT_1, v);

}), xs).join(" ");

};
var phrase_said = function (problem, home, p, i) {
const mine_1 = squint_core.filterv((function (_PERCENT_1) {
return c.matches_QMARK_(_PERCENT_1, squint_core.get(p, "satb"));

}), c.candidates(home, squint_core.get(p, "soprano")));
const ctx_2 = ({"given": squint_core.get(problem, "given"), "place": p, "index": i, "chosen": []});
const judged_3 = squint_core.mapv((function (_PERCENT_1) {
return core.judge(c.all_hard_rules, style, ctx_2, _PERCENT_1);

}), mine_1);
if (squint_core.truth_(squint_core.some((function (_PERCENT_1) {
return squint_core.not(squint_core.get(_PERCENT_1, "refused"));

}), judged_3))) {
return ({})} else {
const end_4 = squint_core.take_last(3, squint_core.get(p, "satb"));
const lk_5 = t.read_key(squint_core.last(squint_core.get(p, "keys")));
return ({"why": ((squint_core.truth_(squint_core.seq(mine_1))) ? (`${"refused by "}${squint_core.vec(squint_core.distinct(squint_core.map((function (_PERCENT_1) {
return squint_core.get(squint_core.get(_PERCENT_1, "refused"), "rule");

}), judged_3))).join(" / ")??''}`) : ("no formula sounds it")), "shape": ((squint_core.empty_QMARK_(mine_1)) ? (`${squint_core.get(lk_5, "mode")??''}${"|"}${squint_core.mapv((function (_PERCENT_1) {
return t.deg(lk_5, squint_core.nth(_PERCENT_1, 3));

}), end_4).join(",")??''}`) : (null)), "example": `${squint_core.get(p, "id")??''}${" ("}${squint_core.last(squint_core.get(p, "keys"))??''}${"): bass "}${ends(end_4, 3)??''}${", soprano "}${ends(end_4, 0)??''}`});
};

};
var said = squint_core.vec(squint_core.lazy((function* () {
for (let G__1 of squint_core.iterable(chosen)) {
const ch_2 = G__1;
const problem_3 = c.problem(squint_core.get(ch_2, "key"), squint_core.get(ch_2, "phrases"), ({}));
const home_4 = t.read_key(squint_core.get(ch_2, "key"));
for (let G__5 of squint_core.iterable(squint_core.map_indexed(squint_core.vector, squint_core.get(ch_2, "phrases")))) {
const vec___6_9 = G__5;
const i_10 = squint_core.nth(vec___6_9, 0, null);
const p_11 = squint_core.nth(vec___6_9, 1, null);
yield phrase_said(problem_3, home_4, p_11, i_10);
}
}
return null;

})));
var commonest = function (xs) {
return squint_core.sort_by((function (_PERCENT_1) {
return (-(squint_core.second(_PERCENT_1)));

}), squint_core.frequencies(xs));

};
var pct = function (v, n) {
return ((100 * v) / n).toFixed(1);

};
let n115 = squint_core.count(said);
let covered116 = squint_core.count(squint_core.remove("why", said));
squint_core.println(`${which??''}${": "}${squint_core.count(chosen)??''}${" chorales, "}${n115??''}${" phrases; Bach's cadence said by the catalogue in "}${covered116??''}${" ("}${pct(covered116, n115)??''}${"%)"}`);
for (let G__1 of squint_core.iterable(commonest(squint_core.keep("why", said)))) {
const vec___2_5 = G__1;
const k_6 = squint_core.nth(vec___2_5, 0, null);
const v_7 = squint_core.nth(vec___2_5, 1, null);
squint_core.println(`${"  "}${v_7??''}${" ("}${pct(v_7, n115)??''}${"%) "}${k_6??''}`);
for (let G__8 of squint_core.iterable(squint_core.take(shown, squint_core.keep((function (_PERCENT_1) {
if (squint_core._EQ_(k_6, squint_core.get(_PERCENT_1, "why"))) {
return squint_core.get(_PERCENT_1, "example");
};

}), said)))) {
const e_9 = G__8;
squint_core.println(`${"      "}${e_9??''}`)
}
};
const shapes_10 = commonest(squint_core.keep("shape", said));
if (squint_core.truth_(squint_core.seq(shapes_10))) {
squint_core.println(`${"  the bass of those no formula sounds, over the key the corpus reads (kern.mjs), most common first:\n    "}${squint_core.mapv((function (p__117) {
const vec___11_14 = p__117;
const s_15 = squint_core.nth(vec___11_14, 0, null);
const v_16 = squint_core.nth(vec___11_14, 1, null);
return `${s_15??''}${" "}${v_16??''}`;

}), squint_core.take(15, shapes_10)).join("; ")??''}`)};

export { phrase_said, which, shown, style, chosen, commonest, pct, ends, said }

// SPDX-License-Identifier: MPL-2.0
// GENERATED from tools/measure.cljc by Squint 0.16.220 (tools/compile.mjs): do not edit; edit the .cljc and compile again.
import * as squint_core from '../kairotic/squint-core.mjs';
import { chorales, heldOut } from './corpus.mjs';
import * as c from '../kairotic/cadences.mjs';
import * as core from '../kairotic/core.mjs';
import * as t from '../kairotic/tonal.mjs';
import { tables } from '../kairotic/cadence_tables.mjs';
var which = (() => {
const or_1_2 = squint_core.nth(process.argv, 2, null);
if (squint_core.truth_(or_1_2)) {
return or_1_2} else {
return "held-out"};

})();
var chosen = squint_core.filterv((function (_PERCENT_1) {
return ((which === "held-out") === heldOut(squint_core.get(_PERCENT_1, "chorale")));

}), chorales());
var n1 = function (x) {
if (squint_core.truth_(x)) {
return 1} else {
return 0};

};
var unprepared_QMARK_ = function (s, at, b) {
if (squint_core.contains_QMARK_((new Set ([1, 2, 10, 11])), squint_core.mod((squint_core.nth(s, at) - b), 12))) {
return !(((at > 0)) && ((squint_core.nth(s, (at - 1)) === squint_core.nth(s, at))))} else {
return false};

};
var phrase_measure = function (e, p) {
const sat_1 = squint_core.get(p, "satb");
const alts_2 = squint_core.get(e, "alternatives");
const mine_QMARK__3 = (function (_PERCENT_1) {
return c.matches_QMARK_(squint_core.get(_PERCENT_1, "cand"), sat_1);

});
const hits_4 = squint_core.vec(squint_core.keep_indexed((function (k, a) {
if (squint_core.truth_(mine_QMARK__3(a))) {
return k;
};

}), alts_2));
const c0_5 = squint_core.get(squint_core.first(alts_2), "cand");
const end_6 = squint_core.get(t.read_key(squint_core.last(squint_core.get(p, "keys"))), "name");
const ats_7 = ((squint_core.truth_(c0_5)) ? (squint_core.mapv((function (_PERCENT_1) {
return ((squint_core.count(squint_core.get(p, "soprano")) - 3 - (() => {
const or_8_9 = squint_core.get(c0_5, "hold");
if (squint_core.truth_(or_8_9)) {
return or_8_9} else {
return 0};

})()) + _PERCENT_1);

}), [0, 1])) : (null));
const kh_10 = alts_2.findIndex((function (_PERCENT_1) {
if (squint_core._EQ_(end_6, squint_core.get(squint_core.get(squint_core.get(_PERCENT_1, "cand"), "key"), "name"))) {
return mine_QMARK__3(_PERCENT_1)} else {
return false};

}));
const ch0_11 = alts_2.findIndex((function (_PERCENT_1) {
return c.matches_QMARK_(squint_core.assoc(squint_core.get(_PERCENT_1, "cand"), "ante", ({"chord": null})), sat_1);

}));
const h_12 = squint_core.first(hits_4);
return ({"coarse1": n1((ch0_11 === 0)), "bach7": ((squint_core.truth_(c0_5)) ? (squint_core.count(squint_core.filter((function (_PERCENT_1) {
return unprepared_QMARK_(squint_core.get(p, "soprano"), _PERCENT_1, squint_core.nth(squint_core.nth(sat_1, _PERCENT_1), 3));

}), ats_7))) : (0)), "key": n1(((squint_core.truth_(c0_5)) ? (squint_core._EQ_(squint_core.get(squint_core.get(c0_5, "key"), "name"), end_6)) : (c0_5))), "n": 1, "rank": ((!(h_12 == null)) ? ((h_12 + 1)) : (0)), "keyed1": n1((kh_10 === 0)), "top3": n1(((!(h_12 == null)) && ((h_12 < 3)))), "keyed3": n1((((kh_10 >= 0)) && ((kh_10 < 3)))), "coarse3": n1((((ch0_11 >= 0)) && ((ch0_11 < 3)))), "uniform": ((!(h_12 == null)) ? ((squint_core.count(hits_4) / squint_core.get(e, "remain"))) : (0)), "close1": n1(((squint_core.truth_(c0_5)) ? (squint_core.some((function (_PERCENT_1) {
const and_13_14 = mine_QMARK__3(_PERCENT_1);
if (squint_core.truth_(and_13_14)) {
if ((squint_core.nth(squint_core.get(squint_core.get(_PERCENT_1, "cand"), "abs"), 1) === squint_core.nth(squint_core.get(c0_5, "abs"), 1))) {
return (squint_core.nth(squint_core.get(squint_core.get(_PERCENT_1, "cand"), "abs"), 2) === squint_core.nth(squint_core.get(c0_5, "abs"), 2))} else {
return false}} else {
return and_13_14};

}), alts_2)) : (c0_5))), "said": n1(!(h_12 == null)), "sevenths": ((squint_core.truth_(c0_5)) ? (squint_core.count(squint_core.filter((function (_PERCENT_1) {
return unprepared_QMARK_(squint_core.get(p, "soprano"), squint_core.nth(ats_7, _PERCENT_1), squint_core.nth(squint_core.get(c0_5, "abs"), _PERCENT_1));

}), [0, 1]))) : (0)), "remain": squint_core.get(e, "remain"), "top1": n1(((!(h_12 == null)) && ((h_12 === 0))))});

};
var measure = function (style) {
const rows_1 = squint_core.vec(squint_core.lazy((function* () {
for (let G__2 of squint_core.iterable(chosen)) {
const ch_3 = G__2;
const map___4_6 = core.solve(c.problem(squint_core.get(ch_3, "key"), squint_core.get(ch_3, "phrases"), tables), style, ({}));
const map___4_7 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___4_6))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___4_6))) ? (map___4_6) : (squint_core.seq_to_map_for_destructuring(map___4_6)))) : (map___4_6));
const trace_8 = squint_core.get(map___4_7, "trace");
for (let G__9 of squint_core.iterable(squint_core.map_indexed(squint_core.vector, trace_8))) {
const vec___10_13 = G__9;
const i_14 = squint_core.nth(vec___10_13, 0, null);
const e_15 = squint_core.nth(vec___10_13, 1, null);
yield phrase_measure(e_15, squint_core.nth(squint_core.get(ch_3, "phrases"), i_14));
}
}
return null;

})));
const sum_16 = squint_core.into(({}), squint_core.map((function (k) {
return [k, squint_core.apply(squint_core._PLUS_, squint_core.map(k, rows_1))];

}), ["n", "said", "top1", "top3", "remain", "uniform", "rank", "close1", "key", "sevenths", "keyed1", "keyed3", "bach7", "coarse1", "coarse3"]));
return squint_core.assoc(sum_16, "remain", (squint_core.get(sum_16, "remain") / squint_core.get(sum_16, "n")), "rank", (squint_core.get(sum_16, "rank") / squint_core.get(sum_16, "said")));

};
var pct = function (a, b) {
return `${((100 * a) / b).toFixed(1)??''}${"%"}`;

};
let map___1128 = measure(({"weights": ({}), "off": []}));
let map___1129 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___1128))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___1128))) ? (map___1128) : (squint_core.seq_to_map_for_destructuring(map___1128)))) : (map___1128));
let n130 = squint_core.get(map___1129, "n");
let said131 = squint_core.get(map___1129, "said");
let top1132 = squint_core.get(map___1129, "top1");
let top3133 = squint_core.get(map___1129, "top3");
let remain134 = squint_core.get(map___1129, "remain");
let rank135 = squint_core.get(map___1129, "rank");
let close1136 = squint_core.get(map___1129, "close1");
let key137 = squint_core.get(map___1129, "key");
let sevenths138 = squint_core.get(map___1129, "sevenths");
let bach7139 = squint_core.get(map___1129, "bach7");
let coarse1140 = squint_core.get(map___1129, "coarse1");
let coarse3141 = squint_core.get(map___1129, "coarse3");
let keyed1142 = squint_core.get(map___1129, "keyed1");
let keyed3143 = squint_core.get(map___1129, "keyed3");
let uniform144 = squint_core.get(map___1129, "uniform");
squint_core.println(`${which??''}${": "}${squint_core.count(chosen)??''}${" chorales, "}${n130??''}${" phrases, one run each (the cheapest; no draws)"}`);
squint_core.println(`${"  Bach's cadence among those left: "}${said131??''}${" ("}${pct(said131, n130)??''}${"); "}${remain134.toFixed(0)??''}${" candidates left a phrase on average"}`);
squint_core.println(`${"  first: "}${top1132??''}${" ("}${pct(top1132, n130)??''}${"); among the first three: "}${top3133??''}${" ("}${pct(top3133, n130)??''}${"); his mean rank "}${rank135.toFixed(1)??''}`);
squint_core.println(`${"  the first candidate's close alone (its last two bass notes, whatever the approach and the figure) his: "}${close1136??''}${" ("}${pct(close1136, n130)??''}${")"}`);
squint_core.println(`${"  the first candidate's key the corpus's: "}${key137??''}${" ("}${pct(key137, n130)??''}${"); an unprepared 7th or 9th between the soprano and its bass: "}${sevenths138??''}${" (Bach's own bass, on the same quarters: "}${bach7139??''}${")"}`);
squint_core.println(`${"  whatever the chord before the cadence's two: first "}${coarse1140??''}${" ("}${pct(coarse1140, n130)??''}${"), among the first three "}${coarse3141??''}${" ("}${pct(coarse3141, n130)??''}${")"}`);
squint_core.println(`${"  his notes in the corpus's key: first "}${keyed1142??''}${" ("}${pct(keyed1142, n130)??''}${"), among the first three "}${keyed3143??''}${" ("}${pct(keyed3143, n130)??''}${")"}`);
squint_core.println(`${"  uniform among those left, first: "}${uniform144.toFixed(1)??''}${" expected ("}${pct(uniform144, n130)??''}${")"}`);
if (squint_core.truth_(process.argv.includes("--rules"))) {
squint_core.println("  each counted rule off in turn (first / first three):");
for (let G__1 of squint_core.iterable(squint_core.conj(squint_core.mapv("id", c.counted_rules), "cadence/soprano-antepenult"))) {
let r145 = G__1;
const m_2 = measure(({"weights": ({}), "off": [r145]}));
squint_core.println(`${"    "}${r145.padEnd(28)??''}${" "}${pct(squint_core.get(m_2, "top1"), squint_core.get(m_2, "n"))??''}${" / "}${pct(squint_core.get(m_2, "top3"), squint_core.get(m_2, "n"))??''}`)
}};

export { which, chosen, n1, unprepared_QMARK_, phrase_measure, measure, pct }

// SPDX-License-Identifier: MPL-2.0
// GENERATED from tools/count.cljc by Squint 0.16.220 (tools/compile.mjs): do not edit; edit the .cljc and compile again.
import * as squint_core from '../kairotic/squint-core.mjs';
import * as fs from 'node:fs';
import { chorales, heldOut } from './corpus.mjs';
import * as c from '../kairotic/cadences.mjs';
import * as core from '../kairotic/core.mjs';
import * as t from '../kairotic/tonal.mjs';
import * as plan from '../kairotic/plan.mjs';
var catalogue = (() => {
const m_1 = (new Map());
for (let G__2 of squint_core.iterable(squint_core.get(JSON.parse(fs.readFileSync((new URL("../data/catalogue.json", import.meta.url)), "utf8")), "entries"))) {
const e_3 = G__2;
m_1.set(squint_core.get(e_3, "id"), e_3)
};
return m_1;

})();
var readings = /* @__PURE__ */ (() => {
let f108_1 = null;
const impl111_2 = (function (ch) {
return readings(ch, ({"weights": ({}), "off": []}));

});
const impl112_3 = (function (ch, style) {
const problem_4 = c.problem(squint_core.get(ch, "key"), squint_core.get(ch, "phrases"), ({}));
const home_5 = t.read_key(squint_core.get(ch, "key"));
return squint_core.vec(squint_core.map_indexed((function (i, p) {
const ctx_6 = ({"given": squint_core.get(problem_4, "given"), "place": p, "index": i, "chosen": []});
const all_7 = squint_core.filterv((function (_PERCENT_1) {
const and_8_9 = c.matches_QMARK_(_PERCENT_1, squint_core.get(p, "satb"));
if (squint_core.truth_(and_8_9)) {
return squint_core.not(squint_core.get(core.judge(c.all_hard_rules, style, ctx_6, _PERCENT_1), "refused"))} else {
return and_8_9};

}), c.candidates(home_5, squint_core.get(p, "soprano")));
const e_10 = catalogue.get(squint_core.get(p, "id"));
const in_key_11 = (function (_PERCENT_1) {
return squint_core._EQ_(squint_core.get(squint_core.get(_PERCENT_1, "key"), "name"), squint_core.get(e_10, "key"));

});
const near_12 = (function (_PERCENT_1) {
const and_13_14 = in_key_11(_PERCENT_1);
if (squint_core.truth_(and_13_14)) {
if (squint_core._EQ_(squint_core.get(_PERCENT_1, "bass").join(), squint_core.get(e_10, "bass").join())) {
return squint_core._EQ_(squint_core.get(_PERCENT_1, "figure"), squint_core.get(e_10, "figure"))} else {
return false}} else {
return and_13_14};

});
const one_15 = ((squint_core.truth_(e_10)) ? (squint_core.filterv((function (_PERCENT_1) {
const and_16_17 = near_12(_PERCENT_1);
if (squint_core.truth_(and_16_17)) {
return squint_core._EQ_(c.figured_bass(_PERCENT_1).join(), squint_core.get(e_10, "figured").join())} else {
return and_16_17};

}), all_7)) : (null));
const nears_18 = ((squint_core.truth_(e_10)) ? (squint_core.filterv(near_12, all_7)) : (null));
const keyed_19 = ((squint_core.truth_(e_10)) ? (squint_core.filterv(in_key_11, all_7)) : (null));
const end_20 = squint_core.get(t.read_key(squint_core.last(squint_core.get(p, "keys"))), "name");
const his_21 = squint_core.filterv((function (_PERCENT_1) {
return squint_core._EQ_(squint_core.get(squint_core.get(_PERCENT_1, "key"), "name"), end_20);

}), all_7);
if (squint_core.truth_(squint_core.seq(one_15))) {
return [squint_core.first(one_15)]} else {
if (squint_core.truth_(squint_core.seq(nears_18))) {
return nears_18} else {
if (squint_core.truth_(squint_core.seq(keyed_19))) {
return keyed_19} else {
if (squint_core.truth_(((squint_core.truth_(e_10)) ? (squint_core.get(e_10, "key")) : (e_10)))) {
return []} else {
if (squint_core.truth_(squint_core.seq(his_21))) {
return his_21} else {
return all_7}}}}};

}), squint_core.get(ch, "phrases")));

});
f108_1 = (function (...args109) {
const self113_22 = this;
const G__114_23 = args109.length;
switch (G__114_23) {case 1:
return impl111_2.call(self113_22, args109[0]);

break;
case 2:
return impl112_3.call(self113_22, args109[0], args109[1]);

break;
default:
throw (new Error(`${"Invalid arity: "}${args109.length??''}`))};

});
return f108_1;

})();
var bump_BANG_ = function (o, k) {
return (o[k] = ((() => {
const or_1_2 = o[k];
if (squint_core.truth_(or_1_2)) {
return or_1_2} else {
return 0};

})() + 1));

};
var row_BANG_ = function (o, k) {
const or_1_2 = o[k];
if (squint_core.truth_(or_1_2)) {
return or_1_2} else {
const r_3 = squint_core.js_obj();
(o[k] = r_3);
return r_3;
};

};
var r3 = function (x) {
return (Math.round((x * 1000)) / 1000);

};
var edn = function (o, ind) {
return `${"{"}${Object.keys(o).sort().map((function (k, j) {
const q_1 = JSON.stringify(k);
const v_2 = o[k];
return `${(((j > 0)) ? (`${"\n"}${ind??''}`) : (""))??''}${q_1??''}${" "}${((("object" === (typeof v_2))) ? (edn(v_2, `${ind??''}${" ".repeat((squint_core.count(q_1) + 2))??''}`)) : (r3(v_2)))??''}`;

})).join("")??''}${"}"}`;

};
var count_tables = function () {
const tables_1 = squint_core.js_obj();
const cal_2 = squint_core.filterv((function (_PERCENT_1) {
return squint_core.not(heldOut(squint_core.get(_PERCENT_1, "chorale")));

}), chorales());
const n_3 = squint_core.atom(({"phrases": 0, "read": 0, "single": 0}));
for (let G__4 of squint_core.iterable(cal_2)) {
const ch_5 = G__4;
const problem_6 = c.problem(squint_core.get(ch_5, "key"), squint_core.get(ch_5, "phrases"), ({}));
const rs_7 = readings(ch_5);
for (let G__8 of squint_core.iterable(squint_core.map_indexed(squint_core.vector, squint_core.get(ch_5, "phrases")))) {
const vec___9_12 = G__8;
const i_13 = squint_core.nth(vec___9_12, 0, null);
const p_14 = squint_core.nth(vec___9_12, 1, null);
squint_core.swap_BANG_(n_3, squint_core.update, "phrases", squint_core.inc);
const mine_15 = squint_core.nth(rs_7, i_13);
if (squint_core.truth_(squint_core.seq(mine_15))) {
squint_core.swap_BANG_(n_3, squint_core.update, "read", squint_core.inc);
if ((1 === squint_core.count(mine_15))) {
squint_core.swap_BANG_(n_3, squint_core.update, "single", squint_core.inc)};
const prevs_16 = ((squint_core.truth_((((i_13 > 0)) && (squint_core.seq(squint_core.nth(rs_7, (i_13 - 1))))))) ? (squint_core.nth(rs_7, (i_13 - 1))) : ([null]));
for (let G__17 of squint_core.iterable(mine_15)) {
const cand_18 = G__17;
for (let G__19 of squint_core.iterable(prevs_16)) {
const prev_20 = G__19;
const ctx_21 = ({"given": squint_core.get(problem_6, "given"), "place": p_14, "index": i_13, "chosen": ((squint_core.truth_(prev_20)) ? ([prev_20]) : ([]))});
for (let G__22 of squint_core.iterable(c.counted_rules)) {
const r_23 = G__22;
if (!squint_core.false_QMARK_(squint_core.get(r_23, "tally"))) {
core.tally(tables_1, r_23, ctx_21, cand_18, (1 / (squint_core.count(mine_15) * squint_core.count(prevs_16))))}
}
}
}}
}
};
const kp_24 = squint_core.first(squint_core.filter((function (_PERCENT_1) {
return ("cadence/key-by-position" === squint_core.get(_PERCENT_1, "id"));

}), c.counted_rules));
(tables_1[squint_core.get(kp_24, "table")] = squint_core.js_obj());
for (let G__25 of squint_core.iterable(cal_2)) {
const ch_26 = G__25;
const problem_27 = c.problem(squint_core.get(ch_26, "key"), squint_core.get(ch_26, "phrases"), ({}));
for (let G__28 of squint_core.iterable(squint_core.map_indexed(squint_core.vector, squint_core.get(ch_26, "phrases")))) {
const vec___29_32 = G__28;
const i_33 = squint_core.nth(vec___29_32, 0, null);
const p_34 = squint_core.nth(vec___29_32, 1, null);
const e_35 = catalogue.get(squint_core.get(p_34, "id"));
const k_36 = ((squint_core.truth_(((squint_core.truth_(e_35)) ? (squint_core.get(e_35, "key")) : (e_35)))) ? (t.read_key(`${squint_core.get(e_35, "key").replace(/m$/, "")??''}${" "}${squint_core.get(e_35, "mode")??''}`)) : (t.read_key(squint_core.last(squint_core.get(p_34, "keys")))));
core.tally(tables_1, kp_24, ({"given": squint_core.get(problem_27, "given"), "place": p_34, "index": i_33, "chosen": []}), ({"key": k_36, "relation": t.relation(squint_core.get(squint_core.get(problem_27, "given"), "key"), k_36)}), 1)
}
};
const rp_37 = row_BANG_(tables_1, "repeat-in-chorale");
const by_38 = (new Map());
for (let G__39 of squint_core.iterable(catalogue.values())) {
const e_40 = G__39;
if (squint_core.truth_(((squint_core.not(heldOut(squint_core.get(e_40, "chorale")))) && (squint_core.get(e_40, "figured"))))) {
if (squint_core.truth_(by_38.has(squint_core.get(e_40, "chorale")))) {
} else {
by_38.set(squint_core.get(e_40, "chorale"), [])};
by_38.get(squint_core.get(e_40, "chorale")).push(e_40)}
};
for (let G__41 of squint_core.iterable(by_38.values())) {
const es_42 = G__41;
for (let G__43 of squint_core.iterable(squint_core.map_indexed(squint_core.vector, es_42))) {
const vec___44_47 = G__43;
const j_48 = squint_core.nth(vec___44_47, 0, null);
const e_49 = squint_core.nth(vec___44_47, 1, null);
const prev_50 = squint_core.filterv((function (_PERCENT_1) {
if (squint_core._EQ_(squint_core.get(_PERCENT_1, "key"), squint_core.get(e_49, "key"))) {
if (squint_core._EQ_(squint_core.get(_PERCENT_1, "soprano").join(), squint_core.get(e_49, "soprano").join())) {
return (squint_core.get(_PERCENT_1, "hold") === squint_core.get(e_49, "hold"))} else {
return false}} else {
return false};

}), squint_core.take(j_48, es_42));
if (squint_core.truth_(squint_core.seq(prev_50))) {
bump_BANG_(row_BANG_(rp_37, squint_core.get(e_49, "mode")), ((squint_core.truth_(squint_core.some((function (_PERCENT_1) {
if (squint_core._EQ_(squint_core.get(_PERCENT_1, "bass").join(), squint_core.get(e_49, "bass").join())) {
return squint_core._EQ_(squint_core.get(_PERCENT_1, "figured").join(), squint_core.get(e_49, "figured").join())} else {
return false};

}), prev_50))) ? ("same") : ("other")))}
}
};
const pk_51 = row_BANG_(tables_1, "plan-key-by-place");
const pc_52 = row_BANG_(tables_1, "plan-class-by-place");
for (let G__53 of squint_core.iterable(cal_2)) {
const ch_54 = G__53;
const home_55 = t.read_key(squint_core.get(ch_54, "key"));
const n_56 = squint_core.count(squint_core.get(ch_54, "phrases"));
for (let G__57 of squint_core.iterable(squint_core.map_indexed(squint_core.vector, squint_core.get(ch_54, "phrases")))) {
const vec___58_61 = G__57;
const i_62 = squint_core.nth(vec___58_61, 0, null);
const p_63 = squint_core.nth(vec___58_61, 1, null);
const e_64 = catalogue.get(squint_core.get(p_63, "id"));
if (squint_core.truth_(((squint_core.truth_(e_64)) ? (squint_core.get(e_64, "key")) : (e_64)))) {
const row_65 = `${squint_core.get(home_55, "mode")??''}${"|"}${plan.place_of(i_62, n_56)??''}`;
const k_66 = t.read_key(`${squint_core.get(e_64, "key").replace(/m$/, "")??''}${" "}${squint_core.get(e_64, "mode")??''}`);
bump_BANG_(row_BANG_(pk_51, row_65), (() => {
const or_67_68 = t.relation(home_55, k_66);
if (squint_core.truth_(or_67_68)) {
return or_67_68} else {
return "far"};

})());
if (squint_core.truth_(squint_core.get(e_64, "formula"))) {
bump_BANG_(row_BANG_(pc_52, row_65), plan.class_of(squint_core.get(e_64, "formula")))}}
}
};
return squint_core.assoc(squint_core.deref(n_3), "tables", tables_1, "chorales", squint_core.count(cal_2));

};
if ((import.meta.url === `${"file://"}${squint_core.nth(process.argv, 1)??''}`)) {
let map___1115 = count_tables();
let map___1116 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___1115))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___1115))) ? (map___1115) : (squint_core.seq_to_map_for_destructuring(map___1115)))) : (map___1115));
let tables117 = squint_core.get(map___1116, "tables");
let phrases118 = squint_core.get(map___1116, "phrases");
let read119 = squint_core.get(map___1116, "read");
let single120 = squint_core.get(map___1116, "single");
let chorales121 = squint_core.get(map___1116, "chorales");
fs.writeFileSync((new URL("../engine/cadence_tables.cljc", import.meta.url)), `${";; SPDX-License-Identifier: MPL-2.0\n;; Kairotic · Study 89 · the cadence step's tables, counted by tools/count.mjs (do not edit by hand): from "}${read119??''}${" of the\n;; "}${phrases118??''}${" phrases of the "}${chorales121??''}${" chorales of Bach's whose number is not a multiple of 5 (the corpus of\n;; studies/_shared/chorales, after Craig Sapp's edition, CC BY-NC-SA 4.0; these counts are MPL-2.0, see THIRD_PARTY.md).\n;; {table {row {outcome weight}}}: each phrase weighs 1, shared among the readings that fit his notes.\n\n(ns cadence_tables)\n\n(def tables\n  "}${edn(tables117, "   ")??''}${")\n"}`);
squint_core.println(`${single120??''}${" read as the catalogue reads them; "}${read119??''}${" of "}${phrases118??''}${" calibration phrases read; "}${squint_core.count(Object.keys(tables117))??''}${" tables, "}${squint_core.apply(squint_core._PLUS_, squint_core.map((function (_PERCENT_1) {
return squint_core.count(Object.keys(_PERCENT_1));

}), Object.values(tables117)))??''}${" rows"}`)};

export { catalogue, readings, bump_BANG_, row_BANG_, r3, edn, count_tables }

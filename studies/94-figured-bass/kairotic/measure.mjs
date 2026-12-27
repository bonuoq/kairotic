// SPDX-License-Identifier: MPL-2.0
// GENERATED from engine/measure.cljc by Squint 0.16.220 (tools/compile.mjs): do not edit; edit the .cljc and compile again.
import * as squint_core from './squint-core.mjs';
import { readEdn, readText } from '../../75-voice/kairotic/edn.mjs';
import * as ch from './challenge.mjs';
var loadMelodies = async function () {
return readEdn((await readText((new URL("../melodies.edn", import.meta.url)))));

};
var mean = function (xs) {
if (squint_core.truth_(squint_core.seq(xs))) {
return (squint_core.reduce(squint_core._PLUS_, 0, xs) / squint_core.count(xs))} else {
return 0};

};
var written = function (melodies, opts) {
const out_1 = [];
for (let G__2 of squint_core.iterable(melodies)) {
const m_3 = G__2;
for (let G__4 of squint_core.iterable(squint_core.map_indexed(squint_core.vector, squint_core.get(m_3, "phrases")))) {
const vec___5_8 = G__4;
const i_9 = squint_core.nth(vec___5_8, 0, null);
const p_10 = squint_core.nth(vec___5_8, 1, null);
const k_11 = (() => {
const or_12_13 = squint_core.get(p_10, "key");
if (squint_core.truth_(or_12_13)) {
return or_12_13} else {
return squint_core.get(m_3, "key")};

})();
const w_14 = ch.write(p_10, k_11, opts);
const row_15 = ({"melody": squint_core.get(m_3, "id"), "phrase": i_9, "key": k_11, "soprano": squint_core.get(p_10, "soprano"), "strong": squint_core.get(p_10, "strong"), "by": w_14});
out_1.push(row_15);
const temp__23171__auto___16 = squint_core.get(opts, "each");
if (squint_core.truth_(temp__23171__auto___16)) {
const f_17 = temp__23171__auto___16;
f_17(row_15)}
}
};
return squint_core.vec(out_1);

};
var summary = function (rows) {
const ids_1 = squint_core.mapv("id", ch.ENGINES);
const of_2 = (function (id) {
return squint_core.keep((function (_PERCENT_1) {
return squint_core.get(squint_core.get(_PERCENT_1, "by"), id);

}), rows);

});
const firsts_3 = (function (id) {
return squint_core.keep((function (_PERCENT_1) {
return squint_core.first(squint_core.get(_PERCENT_1, "lines"));

}), of_2(id));

});
return ({"engines": squint_core.into(({}), squint_core.lazy((function* () {
for (let G__4 of squint_core.iterable(ids_1)) {
const id_5 = G__4;
yield (yield* (function* () {
const es_6 = of_2(id_5);
const fs_7 = firsts_3(id_5);
const mv_8 = squint_core.map("moves", fs_7);
return [id_5, ({"any-fits": squint_core.count(squint_core.filter((function (e) {
return squint_core.some((function (_PERCENT_1) {
return squint_core.get(squint_core.get(_PERCENT_1, "fit"), "fits");

}), squint_core.get(e, "lines"));

}), es_6)), "ends-root": squint_core.count(squint_core.filter((function (_PERCENT_1) {
return (squint_core.get(_PERCENT_1, "ends") === "root");

}), fs_7)), "steps": mean(squint_core.map("steps", mv_8)), "lines": mean(squint_core.map((function (_PERCENT_1) {
return squint_core.count(squint_core.get(_PERCENT_1, "lines"));

}), es_6)), "held": mean(squint_core.map("held", mv_8)), "phrases": squint_core.count(es_6), "first-fits": squint_core.count(squint_core.filter((function (_PERCENT_1) {
return squint_core.get(squint_core.get(_PERCENT_1, "fit"), "fits");

}), fs_7)), "answered": squint_core.count(squint_core.filter((function (_PERCENT_1) {
return squint_core.seq(squint_core.get(_PERCENT_1, "lines"));

}), es_6)), "leaps": mean(squint_core.map("leaps", mv_8)), "ms": mean(squint_core.map("ms", es_6)), "range": mean(squint_core.map("range", mv_8))})];

})());
}
return null;

}))), "apart": squint_core.into(({}), squint_core.lazy((function* () {
for (let G__9 of squint_core.iterable(ids_1)) {
const a_10 = G__9;
for (let G__11 of squint_core.iterable(ids_1)) {
const b_12 = G__11;
if ((ids_1.indexOf(a_10) < ids_1.indexOf(b_12))) {
const ds_13 = squint_core.keep((function (r) {
const x_14 = squint_core.first(squint_core.get(squint_core.get(squint_core.get(r, "by"), a_10), "lines"));
const y_15 = squint_core.first(squint_core.get(squint_core.get(squint_core.get(r, "by"), b_12), "lines"));
if (squint_core.truth_(((squint_core.truth_(x_14)) ? (y_15) : (x_14)))) {
return ch.apart(x_14, y_15);
};

}), rows);
if (squint_core.truth_(squint_core.seq(ds_13))) {
yield [`${a_10??''}${"|"}${b_12??''}`, mean(ds_13)];}}
}
}
return null;

})))});

};
var toEdn = function (x) {
if ((x == null)) {
return "nil"} else {
if (((typeof x) === "bigint")) {
return `${x??''}`} else {
if (((((typeof x) === "number")) || (((typeof x) === "boolean")))) {
return `${x??''}`} else {
if (squint_core.string_QMARK_(x)) {
return JSON.stringify(x)} else {
if (squint_core.truth_(Array.isArray(x))) {
return `${"["}${squint_core.mapv(toEdn, x).join(" ")??''}${"]"}`} else {
if (squint_core.fn_QMARK_(x)) {
return "nil"} else {
return `${"{"}${squint_core.mapv((function (p__24) {
const vec___1_4 = p__24;
const k_5 = squint_core.nth(vec___1_4, 0, null);
const v_6 = squint_core.nth(vec___1_4, 1, null);
return `${":"}${k_5??''}${" "}${toEdn(v_6)??''}`;

}), Object.entries(x)).join(" ")??''}${"}"}`}}}}}};

};

export { loadMelodies, written, summary, toEdn }

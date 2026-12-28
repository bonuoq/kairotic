// SPDX-License-Identifier: MPL-2.0
// GENERATED from engine/key.cljc by Squint 0.16.220 (tools/compile.mjs): do not edit; edit the .cljc and compile again.
import * as squint_core from './squint-core.mjs';
import { readEdn, readText } from '../../75-voice/kairotic/edn.mjs';
import * as w from '../../95-modulation/kairotic/ways.mjs';
var counts = readEdn((await readText((new URL("../keys.edn", import.meta.url)))));
var HALF = 0.5;
var FEW = 0.3;
var degree_words = ({"major": ["its tonic", "a raised tonic", "its 2nd", "a lowered 3rd", "its 3rd", "its 4th", "a raised 4th", "its 5th", "a lowered 6th", "its 6th", "a lowered 7th", "its 7th"], "minor": ["its tonic", "a lowered 2nd", "its 2nd", "its 3rd", "a raised 3rd", "its 4th", "a raised 4th", "its 5th", "its 6th", "its raised 6th", "its 7th", "its raised 7th"]});
var scales = ({"major": [0, 2, 4, 5, 7, 9, 11], "minor": [0, 2, 3, 5, 7, 8, 9, 10, 11]});
var letters = ["F", "C", "G", "D", "A", "E", "B"];
var signature = function (tonic, mode) {
if ((mode === "minor")) {
return (tonic - 3)} else {
return tonic};

};
var spelled = function (pc, mode, near) {
const f0_1 = squint_core.mod((7 * pc), 12);
return squint_core.reduce((function (a, b) {
if ((Math.abs((signature(b, mode) - near)) < Math.abs((signature(a, mode) - near)))) {
return b} else {
return a};

}), [f0_1, (f0_1 - 12)]);

};
var name_of = function (tonic, mode) {
const x_1 = (tonic + 1);
const n_2 = squint_core.nth(letters, squint_core.mod(x_1, 7));
const k_3 = Math.floor((x_1 / 7));
const s_4 = (((k_3 < 0)) ? ("b") : ("#")).repeat(Math.abs(k_3));
if ((mode === "minor")) {
return `${n_2.toLowerCase()??''}${s_4??''}m`} else {
return `${n_2??''}${s_4??''}`};

};
var readings = function (phrases, what, near) {
const T_1 = squint_core.get(counts, what);
const notes_2 = squint_core.vec(squint_core.mapcat((function (ns) {
return ns;

}), phrases));
const end_3 = squint_core.get(notes_2.at(-1), "midi");
const all_4 = (squint_core.get(squint_core.get(T_1, "major"), "n") + squint_core.get(squint_core.get(T_1, "minor"), "n"));
const near_5 = ((squint_core.truth_(near)) ? ((() => {
const k_6 = w.read_name(near);
return signature(squint_core.get(k_6, "tonic"), squint_core.get(k_6, "mode"));

})()) : (0));
const logs_7 = squint_core.vec(squint_core.mapcat((function (mode) {
const t_8 = squint_core.get(T_1, mode);
const long$_9 = squint_core.reduce(squint_core._PLUS_, 0, Object.values(squint_core.get(t_8, "degrees")));
const in$_10 = (function (m, k, n) {
return Math.log(((FEW + (() => {
const or_11_12 = squint_core.get(m, `${k??''}`);
if (squint_core.truth_(or_11_12)) {
return or_11_12} else {
return 0};

})()) / (n + (12 * FEW))));

});
return squint_core.mapv((function (pc) {
const deg_13 = (function (m) {
return squint_core.mod((m - pc), 12);

});
const last_14 = deg_13(end_3);
const tonic_15 = spelled(pc, mode, near_5);
return ({"name": name_of(tonic_15, mode), "tonic": tonic_15, "mode": mode, "last": last_14, "ended": (() => {
const or_16_17 = squint_core.get(squint_core.get(t_8, "last"), `${last_14??''}`);
if (squint_core.truth_(or_16_17)) {
return or_16_17} else {
return 0};

})(), "of": squint_core.get(t_8, "n"), "outside": squint_core.vec(squint_core.distinct(squint_core.map("midi", squint_core.filterv((function (n) {
return squint_core.not(squint_core.get(scales, mode).includes(deg_13(squint_core.get(n, "midi"))));

}), notes_2)))), "log": (Math.log((squint_core.get(t_8, "n") / all_4)) + in$_10(squint_core.get(t_8, "last"), last_14, squint_core.get(t_8, "n")) + (HALF * squint_core.reduce((function (a, n) {
return (a + (squint_core.get(n, "quarters") * in$_10(squint_core.get(t_8, "degrees"), deg_13(squint_core.get(n, "midi")), long$_9)));

}), 0, notes_2)))});

}), squint_core.range(12));

}), ["major", "minor"]));
const top_18 = squint_core.reduce(squint_core.max, squint_core.map("log", logs_7));
const sum_19 = squint_core.reduce(squint_core._PLUS_, 0, squint_core.map((function (x) {
return Math.exp((squint_core.get(x, "log") - top_18));

}), logs_7));
return squint_core.vec(squint_core.sort_by((function (x) {
return (-(squint_core.get(x, "share")));

}), squint_core.mapv((function (x) {
return squint_core.dissoc(squint_core.assoc(x, "share", (Math.exp((squint_core.get(x, "log") - top_18)) / sum_19)), "log");

}), logs_7)));

};
var OFFERED = 4;
var offered = function (ks, given) {
return squint_core.filterv(squint_core.identity, squint_core.vec(squint_core.map_indexed((function (i, k) {
if ((((i < OFFERED)) || ((squint_core.get(k, "name") === given)))) {
return k;
};

}), ks)));

};
var of_chorale = function (m) {
return readings(squint_core.mapv((function (ph) {
const or_1_2 = squint_core.get(ph, "sung");
if (squint_core.truth_(or_1_2)) {
return or_1_2} else {
return squint_core.get(ph, "notes")};

}), squint_core.get(m, "phrases")), "chorale", squint_core.get(m, "home"));

};
var of_phrase = function (ph) {
return readings([(() => {
const or_1_2 = squint_core.get(ph, "sung");
if (squint_core.truth_(or_1_2)) {
return or_1_2} else {
return squint_core.get(ph, "notes")};

})()], "phrase", squint_core.get(ph, "key"));

};

export { readings, offered, OFFERED, counts, FEW, degree_words, of_phrase, of_chorale, HALF }

// SPDX-License-Identifier: MPL-2.0
// GENERATED from engine/pulse.cljc by Squint 0.16.220 (tools/compile.mjs): do not edit; edit the .cljc and compile again.
import * as squint_core from './squint-core.mjs';
var BEAT = 2;
var usual = ({"3": ({"varied": ({"x-x": 0.34, "xxx": 0.36, "-xx": 0.18, "xx-": 0.12}), "airy": ({"x-x": 0.6, "xxx": 0.15, "-xx": 0.15, "xx-": 0.1}), "running": ({"xxx": 1})}), "6": ({"varied": ({"x-x-x-": 0.24, "x--x--": 0.12, "x-xxxx": 0.12, "x-x-xx": 0.14, "x--xx-": 0.1, "xxxxxx": 0.16, "-xxxxx": 0.12}), "airy": ({"x--x--": 0.35, "x-x-x-": 0.35, "x--xx-": 0.3}), "running": ({"xxxxxx": 1})})});
var four = ["xxxx", "x-x-", "x-xx", "xxx-", "x--x", "-xxx"];
var forms = ({"3": ({"suspension": ({"-x-": 0.5, "--x": 0.2, "-xx": 0.3}), "seventh": ({"---": 0.12, "-x-": 0.24, "--x": 0.2, "-xx": 0.44})}), "6": ({"suspension": ({"---x--": 0.46, "--x-x-": 0.24, "---xxx": 0.3}), "seventh": ({"------": 0.12, "---x--": 0.3, "--x-x-": 0.24, "---xxx": 0.34})})});
var snap = function (x) {
return (Math.round((12 * x)) / 12);

};
var ends = function (n) {
return snap((squint_core.get(n, "at") + squint_core.get(n, "len")));

};
var per = function (r) {
const or_1_2 = squint_core.get(r, "per");
if (squint_core.truth_(or_1_2)) {
return or_1_2} else {
return 4};

};
var unit = function (r) {
return (BEAT / per(r));

};
var part = function (r, from, i) {
return snap((from + ((BEAT * i) / per(r))));

};
var lens = function (pattern) {
return squint_core.reduce((function (out, c) {
if ((((c === "x")) || ((squint_core.count(out) === 0)))) {
return squint_core.conj(out, 1)} else {
return squint_core.conj(out.slice(0, -1), (out.at(-1) + 1))};

}), [], pattern.split(""));

};
var late_QMARK_ = function (pattern) {
return pattern.startsWith("-");

};
var ids = function (r) {
const own_1 = (() => {
const or_2_3 = squint_core.get(r, "patterns");
if (squint_core.truth_(or_2_3)) {
return or_2_3} else {
return []};

})();
const n_4 = per(r);
return squint_core.vec((new Set((((n_4 === 4)) ? (four) : (Object.keys(squint_core.get(squint_core.get(usual, n_4), "varied")))).concat(own_1))));

};
var onto = function (r, n, own) {
const bend_1 = (function (t) {
const b_2 = (BEAT * Math.floor((t / BEAT)));
if (((t - b_2) === 1)) {
return snap((b_2 + (4 / 3)))} else {
return t};

});
return squint_core.assoc(r, "per", n, "patterns", Object.keys(((squint_core.truth_(own)) ? (own) : (({})))), "lines", (((n === 3)) ? (squint_core.mapv((function (line) {
return squint_core.mapv((function (x) {
const a_3 = bend_1(squint_core.get(x, "at"));
return squint_core.assoc(x, "at", a_3, "len", snap((bend_1(ends(x)) - a_3)));

}), line);

}), squint_core.get(r, "lines"))) : (squint_core.get(r, "lines"))));

};
var read_patterns = function (text, n) {
const out_1 = ({});
const wrong_2 = [];
for (let G__3 of squint_core.iterable(squint_core.filterv((function (s) {
return !(s === "");

}), squint_core.mapv((function (s) {
return s.trim();

}), text.split((new RegExp("[,;\\n]"))))))) {
const piece_4 = G__3;
const vec___5_8 = piece_4.split((new RegExp("\\s+")));
const p_9 = squint_core.nth(vec___5_8, 0, null);
const w_10 = squint_core.nth(vec___5_8, 1, null);
const more_11 = squint_core.nth(vec___5_8, 2, null);
const weight_12 = (((w_10 == null)) ? (1) : (Number(w_10.replace("%", ""))));
const bad_13 = (function (why) {
return wrong_2.push(({"text": piece_4, "why": why}));

});
if (squint_core.truth_(((squint_core.truth_(more_11)) ? (more_11) : (squint_core.not((new RegExp("^[x-]+$")).test(p_9)))))) {
bad_13("write x where a note begins and - where it goes on, then its weight")} else {
if (!(squint_core.count(p_9) === n)) {
bad_13(`${"it has "}${squint_core.count(p_9)??''}${" parts, and the beat "}${n??''}`)} else {
if (squint_core.not(p_9.includes("x"))) {
bad_13("no note begins")} else {
if ((squint_core.count(lens(p_9)) < 2)) {
bad_13("one note alone does not move")} else {
if (squint_core.not((() => {
const and_14_15 = Number.isFinite(weight_12);
if (squint_core.truth_(and_14_15)) {
return (weight_12 >= 0)} else {
return and_14_15};

})())) {
bad_13("its weight is a number")} else {
if ((weight_12 > 0)) {
(out_1[p_9] = ((() => {
const or_16_17 = out_1[p_9];
if (squint_core.truth_(or_16_17)) {
return or_16_17} else {
return 0};

})() + weight_12))} else {
}}}}}}
};
return ({"patterns": out_1, "wrong": wrong_2});

};
var written = function (patterns) {
return squint_core.mapv((function (p__33) {
const vec___1_4 = p__33;
const p_5 = squint_core.nth(vec___1_4, 0, null);
const w_6 = squint_core.nth(vec___1_4, 1, null);
return `${p_5??''}${" "}${Math.round((100 * w_6))??''}`;

}), squint_core.sort_by((function (p__34) {
const vec___7_10 = p__34;
const p_11 = squint_core.nth(vec___7_10, 0, null);
const w_12 = squint_core.nth(vec___7_10, 1, null);
return (-(w_12));

}), Object.entries(patterns))).join(", ");

};
var shared = function (ps) {
const full_QMARK__1 = (function (a, b) {
return squint_core.every_QMARK_((function (i) {
if ((a.charAt(i) === "x")) {
return true} else {
return (b.charAt(i) === "x")};

}), squint_core.range(squint_core.count(a)));

});
return squint_core.vec(squint_core.mapcat((function (i) {
return squint_core.keep((function (j) {
const a_2 = squint_core.nth(ps, i);
const b_3 = squint_core.nth(ps, j);
if (squint_core.truth_((() => {
const and_4_5 = full_QMARK__1(a_2, b_3);
if (squint_core.truth_(and_4_5)) {
if (squint_core.not(full_QMARK__1(a_2, a_2))) {
if (squint_core.not(full_QMARK__1(b_3, b_3))) {
return squint_core.not((() => {
const and_6_7 = late_QMARK_(a_2);
if (squint_core.truth_(and_6_7)) {
return late_QMARK_(b_3)} else {
return and_6_7};

})())} else {
return false}} else {
return false}} else {
return and_4_5};

})())) {
return [a_2, b_3];
};

}), squint_core.range((i + 1), squint_core.count(ps)));

}), squint_core.range(squint_core.count(ps))));

};

export { snap, part, lens, shared, forms, onto, ids, late_QMARK_, unit, BEAT, usual, per, ends, four, written, read_patterns }

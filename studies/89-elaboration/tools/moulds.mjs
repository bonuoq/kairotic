// SPDX-License-Identifier: MPL-2.0
// GENERATED from tools/moulds.cljc by Squint 0.16.220 (tools/compile.mjs): do not edit; edit the .cljc and compile again.
import * as squint_core from '../kairotic/squint-core.mjs';
import { chorales, heldOut } from './corpus.mjs';
import * as md from '../kairotic/moulds.mjs';
var letter_pc = ({"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11});
var pc = function (x) {
return squint_core.mod(squint_core.mod(x, 12), 12);

};
var tonic = function (k) {
const vec___1_4 = /^([A-G])([#b]?)/.exec(k);
const __5 = squint_core.nth(vec___1_4, 0, null);
const l_6 = squint_core.nth(vec___1_4, 1, null);
const alter_7 = squint_core.nth(vec___1_4, 2, null);
return pc((squint_core.get(letter_pc, l_6) + (() => {
const G__151_8 = alter_7;
switch (G__151_8) {case "#":
return 1;

break;
case "b":
return -1;

break;
default:
return 0};

})()));

};
var kind_intervals = ({"7": [0, 4, 7, 10], "m7": [0, 3, 7, 10], "maj7": [0, 4, 7, 11], "ø7": [0, 3, 6, 10]});
var spells_QMARK_ = function (sq, r, kind) {
const want_1 = squint_core.mapv((function (_PERCENT_1) {
return pc((r + _PERCENT_1));

}), squint_core.get(kind_intervals, kind));
const ps_2 = squint_core.set(squint_core.map(pc, sq));
if (squint_core.every_QMARK_((function (_PERCENT_1) {
return squint_core.some((function (w) {
return (w === _PERCENT_1);

}), want_1);

}), ps_2)) {
return squint_core.every_QMARK_((function (_PERCENT_1) {
return squint_core.contains_QMARK_(ps_2, squint_core.nth(want_1, _PERCENT_1));

}), [0, 1, 3])} else {
return false};

};
var found = function (satb, keys, t) {
const k_1 = squint_core.nth(keys, t);
const tp_2 = tonic(k_1);
const mode_3 = ((squint_core.truth_(k_1.includes("minor"))) ? ("minor") : ("major"));
const sq_4 = squint_core.nth(satb, t);
return squint_core.first(squint_core.lazy((function* () {
for (let G__5 of squint_core.iterable(md.moulds)) {
const m_6 = G__5;
const r_7 = pc((tp_2 + squint_core.get(m_6, "root")));
const kind_8 = squint_core.first(squint_core.filter((function (_PERCENT_1) {
return spells_QMARK_(sq_4, r_7, _PERCENT_1);

}), squint_core.get(squint_core.get(m_6, "kinds"), mode_3)));
if (squint_core.truth_(kind_8)) {
const ivs_9 = squint_core.mapv((function (_PERCENT_1) {
return pc((r_7 + _PERCENT_1));

}), squint_core.get(kind_intervals, kind_8));
const sev_10 = squint_core.nth(ivs_9, 3);
if ((pc(squint_core.nth(sq_4, 3)) === squint_core.nth(ivs_9, squint_core.get(m_6, "bass")))) {
const v_11 = squint_core.first(squint_core.filter((function (v) {
const x_12 = squint_core.nth(sq_4, v);
if ((pc(x_12) === sev_10)) {
if ((squint_core.nth(squint_core.nth(satb, (t - 1)), v) === x_12)) {
return ((1 <= (x_12 - squint_core.nth(squint_core.nth(satb, (t + 1)), v))) && ((x_12 - squint_core.nth(squint_core.nth(satb, (t + 1)), v)) <= 2))} else {
return false}} else {
return false};

}), [0, 1, 2, 3]));
if (!(v_11 == null)) {
yield [squint_core.get(m_6, "id"), v_11];}}}
}
return null;

})));

};
var phrases = squint_core.vec(squint_core.mapcat("phrases", squint_core.remove((function (_PERCENT_1) {
return heldOut(squint_core.get(_PERCENT_1, "chorale"));

}), chorales())));
var tally = squint_core.reduce((function (acc, p) {
const n_1 = squint_core.count(squint_core.get(p, "satb"));
return squint_core.reduce((function (acc, t) {
const temp__23135__auto___2 = found(squint_core.get(p, "satb"), squint_core.get(p, "keys"), t);
if (squint_core.truth_(temp__23135__auto___2)) {
const vec___3_6 = temp__23135__auto___2;
const id_7 = squint_core.nth(vec___3_6, 0, null);
const v_8 = squint_core.nth(vec___3_6, 1, null);
return squint_core.update_in(squint_core.update_in(squint_core.update_in(squint_core.update_in(acc, [id_7, "n"], squint_core.fnil(squint_core.inc, 0)), [id_7, "cadence"], squint_core.fnil(squint_core._PLUS_, 0), (((t >= (n_1 - 3))) ? (1) : (0))), [id_7, "strong"], squint_core.fnil(squint_core._PLUS_, 0), ((squint_core.truth_(squint_core.nth(squint_core.get(p, "strong"), t, false))) ? (1) : (0))), [id_7, "voices", squint_core.nth(["S", "A", "T", "B"], v_8)], squint_core.fnil(squint_core.inc, 0));
} else {
return acc};

}), acc, squint_core.range(1, (n_1 - 1)));

}), ({}), phrases);
squint_core.println(`${squint_core.count(phrases)??''}${" calibration phrases"}`);
for (let G__1 of squint_core.iterable(md.moulds)) {
let m152 = G__1;
const x_2 = squint_core.get(tally, squint_core.get(m152, "id"));
const n_3 = (() => {
const or_4_5 = squint_core.get(x_2, "n");
if (squint_core.truth_(or_4_5)) {
return or_4_5} else {
return 0};

})();
const share_6 = (function (k) {
return ((() => {
const or_7_8 = squint_core.get(x_2, k);
if (squint_core.truth_(or_7_8)) {
return or_7_8} else {
return 0};

})() / squint_core.max(n_3, 1)).toFixed(2);

});
squint_core.println(`${squint_core.get(m152, "id").padEnd(7)??''}${" "}${n_3??''}${"  cadence "}${share_6("cadence")??''}${"  strong "}${share_6("strong")??''}${"  "}${JSON.stringify(squint_core.clj__GT_js(squint_core.get(x_2, "voices")))??''}${((!squint_core._EQ_(n_3, squint_core.get(m152, "bach"))) ? (`${"  (moulds.cljc says "}${squint_core.get(m152, "bach")??''}${")"}`) : (null))??''}`)
};

export { letter_pc, pc, tonic, kind_intervals, spells_QMARK_, found, phrases, tally }

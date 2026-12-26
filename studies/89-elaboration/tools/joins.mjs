// SPDX-License-Identifier: MPL-2.0
// GENERATED from tools/joins.cljc by Squint 0.16.220 (tools/compile.mjs): do not edit; edit the .cljc and compile again.
import * as squint_core from '../kairotic/squint-core.mjs';
import * as fs from 'node:fs';
import * as b from '../kairotic/bass.mjs';
var phrases = JSON.parse(fs.readFileSync((new URL("../../_shared/chorales/phrases.json", import.meta.url)), "utf8")).phrases;
var pc = function (m) {
return squint_core.mod(m, 12);

};
var by_chorale = squint_core.reduce((function (m, p) {
return squint_core.update(m, squint_core.get(p, "chorale"), squint_core.fnil(squint_core.conj, []), p);

}), ({}), phrases);
var finals = squint_core.keep((function (p) {
const q_1 = squint_core.last(squint_core.get(p, "satb"));
if (squint_core.truth_(squint_core.some(squint_core.nil_QMARK_, q_1))) {
return null} else {
const temp__23171__auto___2 = b.chord_of_pcs(squint_core.mapv(pc, q_1));
if (squint_core.truth_(temp__23171__auto___2)) {
const c_3 = temp__23171__auto___2;
return !squint_core._EQ_(pc(squint_core.nth(q_1, 3)), squint_core.get(c_3, "root"));
};
};

}), phrases);
var pairs = squint_core.lazy((function* () {
for (let G__1 of squint_core.iterable(by_chorale)) {
const vec___2_5 = G__1;
const c_6 = squint_core.nth(vec___2_5, 0, null);
const ps_7 = squint_core.nth(vec___2_5, 1, null);
if (!(0 === squint_core.mod(Number(c_6), 5))) {
for (let G__8 of squint_core.iterable(squint_core.range((squint_core.count(ps_7) - 1)))) {
const i_9 = G__8;
const a_10 = squint_core.nth(squint_core.last(squint_core.get(squint_core.nth(ps_7, i_9), "satb")), 3);
if (!(a_10 == null)) {
for (let G__11 of squint_core.iterable(squint_core.range(1, squint_core.count(ps_7)))) {
const k_12 = G__11;
const x_13 = squint_core.nth(squint_core.first(squint_core.get(squint_core.nth(ps_7, k_12), "satb")), 3);
if (((!(x_13 == null)) && (!squint_core._EQ_(k_12, i_9)))) {
yield [(k_12 === (i_9 + 1)), b.join_class(a_10, x_13)];}
}}
}}
}
return null;

}));
var adj = squint_core.frequencies(squint_core.keep((function (p__123) {
const vec___1_4 = p__123;
const j_5 = squint_core.nth(vec___1_4, 0, null);
const x_6 = squint_core.nth(vec___1_4, 1, null);
if (squint_core.truth_(j_5)) {
return x_6;
};

}), pairs));
var ind = squint_core.frequencies(squint_core.keep((function (p__124) {
const vec___1_4 = p__124;
const j_5 = squint_core.nth(vec___1_4, 0, null);
const x_6 = squint_core.nth(vec___1_4, 1, null);
if (squint_core.truth_(j_5)) {
return null} else {
return x_6;
};

}), pairs));
var na = squint_core.apply(squint_core._PLUS_, squint_core.vals(adj));
var ni = squint_core.apply(squint_core._PLUS_, squint_core.vals(ind));
var pmi = squint_core.into(({}), squint_core.map((function (k) {
return [k, Math.log(((squint_core.get(adj, k) / na) / (squint_core.get(ind, k) / ni)))];

}), squint_core.keys(adj)));
var top = squint_core.apply(squint_core.max, squint_core.vals(pmi));
var f1 = function (x) {
return x.toFixed(1);

};
squint_core.println(`${na??''}${" joins (calibration); kind: joins % / chance % → cost"}`);
for (let G__1 of squint_core.iterable(squint_core.sort_by((function (_PERCENT_1) {
return (-(squint_core.get(pmi, _PERCENT_1)));

}), squint_core.keys(adj)))) {
let k125 = G__1;
squint_core.println(`${"  "}${k125.padEnd(14)??''}${" "}${f1(((100 * squint_core.get(adj, k125)) / na)).padStart(5)??''}${" / "}${f1(((100 * squint_core.get(ind, k125)) / ni)).padStart(5)??''}${" → "}${(top - squint_core.get(pmi, k125)).toFixed(2)??''}`)
};
let fin126 = squint_core.count(finals);
let inv127 = squint_core.count(squint_core.filter(squint_core.true_QMARK_, finals));
squint_core.println(`${"final chords read: "}${fin126??''}${", inverted "}${inv127??''}${" ("}${f1(((100 * inv127) / fin126))??''}${" %)"}`);

export { top, phrases, by_chorale, ind, adj, ni, f1, finals, pairs, pmi, na, pc }

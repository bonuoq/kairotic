// SPDX-License-Identifier: MPL-2.0
// GENERATED from tools/measure.cljc by Squint 0.16.220 (tools/compile.mjs): do not edit; edit the .cljc and compile again.
import * as squint_core from '../kairotic/squint-core.mjs';
import * as fs from 'node:fs';
import { loadExamples } from '../../95-modulation/kairotic/load.mjs';
import * as w from '../../95-modulation/kairotic/ways.mjs';
import * as m from '../kairotic/melody.mjs';
import * as u from '../kairotic/under.mjs';
var H = w.habits((await loadExamples()), null);
var corpus = squint_core.get(JSON.parse(fs.readFileSync((new URL("../../_shared/chorales/phrases.json", import.meta.url)), "utf8")), "phrases");
var phrases = squint_core.filterv((function (p) {
const and_1_2 = squint_core.get(p, "entry");
if (squint_core.truth_(and_1_2)) {
return !(squint_core.get(p, "from") === squint_core.get(p, "to"))} else {
return and_1_2};

}), squint_core.mapv(m.phrase, corpus));
var median = function (xs) {
return squint_core.nth(xs.slice().sort((function (a, b) {
return (a - b);

})), Math.floor((squint_core.count(xs) / 2)));

};
var pct = function (x) {
return `${(100 * x).toFixed(0)??''}${" %"}`;

};
squint_core.println(squint_core.count(phrases), "phrases of", squint_core.count(corpus), "that start in one key and close in another");
for (let G__1 of squint_core.iterable([["Reger, a chord a quarter at most", false, "quarter", 1], ["with the enharmonies", true, "quarter", 1], ["with the enharmonies, two rereadings", true, "quarter", 2], ["with the enharmonies, on strong quarters only", true, "strong", 1]])) {
let vec___215 = G__1;
let label16 = squint_core.nth(vec___215, 0, null);
let enharmonic17 = squint_core.nth(vec___215, 1, null);
let rhythm18 = squint_core.nth(vec___215, 2, null);
let turns19 = squint_core.nth(vec___215, 3, null);
const rows_5 = squint_core.vec(squint_core.keep((function (p) {
const ss_6 = u.slots(squint_core.get(p, "notes"));
const T_7 = squint_core.count(ss_6);
const near_8 = (function (t) {
if ((t === squint_core.get(p, "entry"))) {
return true} else {
return (t === (squint_core.get(p, "entry") - 1))};

});
const sound_9 = (function (k) {
const r_10 = w.read_name(k);
return `${squint_core.get(r_10, "mode")??''}${squint_core.mod((7 * (24 + squint_core.get(r_10, "tonic"))), 12)??''}`;

});
const to_11 = u.destinations(squint_core.get(p, "from"), squint_core.get(ss_6.at(-1), "midi")).find((function (k) {
return (sound_9(k) === sound_9(squint_core.get(p, "to")));

}));
if (squint_core.truth_(to_11)) {
const W_12 = u.world(H, ({"slots": ss_6, "marks": u.marks(ss_6, rhythm18, []), "from": squint_core.get(p, "from"), "to": to_11, "turns": turns19, "enharmonic": enharmonic17}));
const ds_13 = u.doors(W_12);
const at_14 = (new Set(squint_core.mapv("slot", ds_13)));
const could_15 = (T_7 - 1);
if (squint_core.truth_(((true) ? (true) : ((squint_core.get(W_12, "count") > 0))))) {
return ({"count": squint_core.get(W_12, "count"), "doors": squint_core.count(ds_13), "places": at_14.size, "hit": squint_core.some(near_8, squint_core.vec(at_14)), "chance": (squint_core.count(squint_core.filterv((function (t) {
const or_16_17 = at_14.has(t);
if (squint_core.truth_(or_16_17)) {
return or_16_17} else {
return at_14.has((t - 1))};

}), squint_core.range(1, T_7))) / could_15), "first": ((squint_core.truth_(squint_core.seq(ds_13))) ? (near_8(squint_core.get(squint_core.first(squint_core.sort_by("cost", ds_13)), "slot"))) : (null)), "first-chance": ((((T_7 > 2)) ? (2) : (1)) / could_15)});
};
};

}), phrases));
const some_way_18 = squint_core.filterv((function (_PERCENT_1) {
return (squint_core.get(_PERCENT_1, "count") > 0);

}), rows_5);
const mean_19 = (function (f) {
return (squint_core.reduce(squint_core._PLUS_, 0, squint_core.map(f, some_way_18)) / squint_core.count(some_way_18));

});
squint_core.println(`${"\n"}${label16??''}${": "}${squint_core.count(rows_5)??''}${" whose last note is of the last key's tonic chord; a way under "}${squint_core.count(some_way_18)??''}${" ("}${pct((squint_core.count(some_way_18) / squint_core.count(rows_5)))??''}${")"}`);
squint_core.println(`${"  ways, median "}${median(squint_core.mapv("count", some_way_18))??''}${"; doors, median "}${median(squint_core.mapv("doors", some_way_18))??''}${" at "}${median(squint_core.mapv("places", some_way_18))??''}${" places"}`);
squint_core.println(`${"  a door where Bach has his: "}${pct(mean_19((function (_PERCENT_1) {
if (squint_core.truth_(squint_core.get(_PERCENT_1, "hit"))) {
return 1} else {
return 0};

})))??''}${"; at a place drawn at random: "}${pct(mean_19("chance"))??''}`);
squint_core.println(`${"  the likeliest door is there: "}${pct(mean_19((function (_PERCENT_1) {
if (squint_core.truth_(squint_core.get(_PERCENT_1, "first"))) {
return 1} else {
return 0};

})))??''}${"; drawn at random: about "}${pct(mean_19("first-chance"))??''}`)
};

export { H, corpus, phrases }

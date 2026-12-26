// SPDX-License-Identifier: MPL-2.0
// GENERATED from tools/measure.cljc by Squint 0.16.220 (tools/compile.mjs): do not edit; edit the .cljc and compile again.
import * as squint_core from '../kairotic/squint-core.mjs';
import { loadExamples } from '../kairotic/load.mjs';
import * as w from '../kairotic/ways.mjs';
var examples = (await loadExamples());
var median = function (xs) {
const s_1 = xs.slice().sort((function (a, b) {
return (a - b);

}));
return squint_core.nth(s_1, Math.floor((squint_core.count(s_1) / 2)));

};
var rank = function (W, places) {
const s_1 = w.sounding(places);
const i_2 = w.best(W, 100, null).findIndex((function (x) {
return (w.sounding(squint_core.get(x, "places")) === s_1);

}));
if ((i_2 >= 0)) {
return (i_2 + 1);
};

};
let rows19 = squint_core.vec(squint_core.lazy((function* () {
for (let G__1 of squint_core.iterable(examples)) {
const e_2 = G__1;
yield (yield* (function* () {
const own_3 = squint_core.first(squint_core.filter((function (_PERCENT_1) {
return (squint_core.get(_PERCENT_1, "id") === squint_core.get(e_2, "id"));

}), w.own_ways(examples, squint_core.get(e_2, "from"), squint_core.get(e_2, "to"))));
const q_4 = ({"from": squint_core.get(e_2, "from"), "to": squint_core.get(e_2, "to"), "chords": 9, "again": 5});
const H_5 = w.habits(examples, w.number_of(e_2));
const W_6 = w.world(H_5, q_4);
const there_7 = w.heard_QMARK_(H_5, squint_core.get(own_3, "places"));
const shorter_8 = squint_core.get(w.world(H_5, ({...q_4,["chords"]:(squint_core.count(squint_core.get(own_3, "places")) - 1)})), "count");
const no_longer_9 = squint_core.get(w.world(H_5, ({...q_4,["chords"]:squint_core.count(squint_core.get(own_3, "places"))})), "count");
return ({"id": squint_core.get(e_2, "id"), "there": there_7, "rank": rank(W_6, squint_core.get(own_3, "places")), "all": squint_core.get(W_6, "count"), "shorter": shorter_8, "same": (no_longer_9 - shorter_8)});

})());
}
return null;

})));
let known20 = squint_core.filterv("rank", rows19);
let up_to21 = (function (n) {
return squint_core.count(squint_core.filterv((function (_PERCENT_1) {
return (squint_core.get(_PERCENT_1, "rank") <= n);

}), known20));

});
squint_core.println(squint_core.count(rows19), "modulations, each number left out in turn");
squint_core.println("his way, read as he reads it, uses only what his other numbers do:", squint_core.count(squint_core.filterv("there", rows19)));
squint_core.println("his chords in the order of his habits: first", up_to21(1), "· in the first 3", up_to21(3), "· 8", up_to21(8), "· 20", up_to21(20), "· 100", squint_core.count(known20), "· median place", median(squint_core.mapv("rank", known20)));
squint_core.println("in the order of length: readings shorter than his, median", median(squint_core.mapv("shorter", rows19)), "· as long, median", median(squint_core.mapv("same", rows19)));
squint_core.println("ways in all, up to 9 chords and 5 read again: median", median(squint_core.mapv("all", rows19)));
if (squint_core.truth_(process.argv.includes("--rows"))) {
for (let G__10 of squint_core.iterable(rows19)) {
const r_11 = G__10;
squint_core.println(JSON.stringify(r_11))
}};

export { examples, rank }

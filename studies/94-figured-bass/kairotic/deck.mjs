// SPDX-License-Identifier: MPL-2.0
// GENERATED from engine/deck.cljc by Squint 0.16.220 (tools/compile.mjs): do not edit; edit the .cljc and compile again.
import * as squint_core from './squint-core.mjs';
import { readEdn, readText } from '../../75-voice/kairotic/edn.mjs';
var loadDecks = async function () {
return readEdn((await readText((new URL("../deck.edn", import.meta.url)))));

};
var rng = function (seed) {
const a_1 = squint_core.atom((seed | 0));
return function () {
squint_core.swap_BANG_(a_1, (function (_PERCENT_1) {
return ((_PERCENT_1 + 1831565813) | 0);

}));
const t_2 = Math.imul((squint_core.deref(a_1) ^ (squint_core.deref(a_1) >>> 15)), (1 | squint_core.deref(a_1)));
const t_3 = (t_2 ^ (t_2 + Math.imul((t_2 ^ (t_2 >>> 7)), (61 | t_2))));
return (((t_3 ^ (t_3 >>> 14)) >>> 0) / 4294967296);

};

};
var shuffled = function (r, xs) {
return squint_core.reduce((function (v, i) {
const j_1 = Math.floor((r() * (i + 1)));
const a_2 = squint_core.nth(v, i);
const b_3 = squint_core.nth(v, j_1);
return squint_core.assoc(v, i, b_3, j_1, a_2);

}), squint_core.vec(xs), squint_core.range((squint_core.count(xs) - 1), 0, -1));

};
var williams = [[0, 1, 3, 2], [1, 2, 0, 3], [2, 3, 1, 0], [3, 0, 2, 1]];
var trials = function (deck, engine_ids) {
const r_1 = rng(squint_core.get(deck, "seed"));
const ids_2 = shuffled(r_1, engine_ids);
const n_3 = squint_core.count(squint_core.get(deck, "trials"));
const rows_4 = squint_core.vec(squint_core.take(n_3, squint_core.reduce((function (acc, _) {
const c_5 = shuffled(r_1, squint_core.range(4));
const c_6 = ((squint_core._EQ_(squint_core.first(c_5), squint_core.peek(acc))) ? (squint_core.vec(squint_core.concat(squint_core.rest(c_5), [squint_core.first(c_5)]))) : (c_5));
return squint_core.into(acc, c_6);

}), [], squint_core.range(Math.ceil((n_3 / 4))))));
return squint_core.vec(squint_core.map_indexed((function (i, p__12) {
const vec___7_10 = p__12;
const m_11 = squint_core.nth(vec___7_10, 0, null);
const p_12 = squint_core.nth(vec___7_10, 1, null);
const o_13 = squint_core.mapv((function (_PERCENT_1) {
return squint_core.nth(ids_2, _PERCENT_1);

}), squint_core.nth(williams, squint_core.nth(rows_4, i)));
return ({"n": i, "melody": m_11, "phrase": p_12, "order": ((("reversed" === squint_core.get(deck, "letters"))) ? (squint_core.vec(squint_core.reverse(o_13))) : (o_13))});

}), squint_core.get(deck, "trials")));

};
var letters = function (t, has_QMARK_) {
return squint_core.vec(squint_core.keep_indexed((function (i, id) {
if (squint_core.truth_(has_QMARK_(id))) {
return ({"letter": squint_core.nth("ABCD", i), "engine": id});
};

}), squint_core.get(t, "order")));

};
var done_QMARK_ = function (ts, answers) {
return squint_core.every_QMARK_((function (t) {
return !(squint_core.get(answers, `${squint_core.get(t, "n")??''}`) == null);

}), ts);

};
var tally = function (ts, answers, engine_ids) {
if (squint_core.truth_(done_QMARK_(ts, answers))) {
return squint_core.into(({}), squint_core.lazy((function* () {
for (let G__1 of squint_core.iterable(engine_ids)) {
const id_2 = G__1;
yield [id_2, squint_core.vec(squint_core.keep((function (t) {
if (squint_core._EQ_(id_2, squint_core.get(squint_core.get(answers, `${squint_core.get(t, "n")??''}`), "engine"))) {
return (squint_core.get(t, "n") + 1);
};

}), ts))];
}
return null;

})));
};

};

export { loadDecks, trials, letters, done_QMARK_, tally }

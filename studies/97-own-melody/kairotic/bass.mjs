// SPDX-License-Identifier: MPL-2.0
// GENERATED from engine/bass.cljc by Squint 0.16.220 (tools/compile.mjs): do not edit; edit the .cljc and compile again.
import * as squint_core from './squint-core.mjs';
import { readEdn, readText } from '../../75-voice/kairotic/edn.mjs';
import * as h from './harmony.mjs';
var counts = readEdn((await readText((new URL("../bass.edn", import.meta.url)))));
var styles = ["preludes", "chorales"];
var role = function (id) {
return squint_core.nth(h.own(id).split("/"), 0);

};
var motions = ["same", "up-step", "up-step", "up-3rd", "up-3rd", "4th-5th", "tritone", "4th-5th", "down-3rd", "down-3rd", "down-step", "down-step"];
var by_step_QMARK_ = function (d) {
return squint_core.contains_QMARK_((new Set ([0, 1, 2, 10, 11])), d);

};
var smooth = function (ns, k, others) {
const ns_1 = ((squint_core.truth_(ns)) ? (ns) : ([0, 0, 0, 0]));
const all_2 = (k + squint_core.reduce(squint_core._PLUS_, 0, ns_1));
return squint_core.mapv((function (n, o) {
return ((n + (k * o)) / all_2);

}), ns_1, others);

};
var shares = function (style, mode, id, last_QMARK_) {
const r_1 = role(id);
const seven_2 = (r_1 === "V7");
const any_3 = ((seven_2) ? ([0.25, 0.25, 0.25, 0.25]) : ([0.34, 0.33, 0.33, 0]));
const of_4 = (function (st) {
if (squint_core.truth_(last_QMARK_)) {
return squint_core.get(squint_core.get(squint_core.get(counts, st), "last"), r_1)} else {
return squint_core.get(squint_core.get(squint_core.get(squint_core.get(counts, st), "notes"), mode), r_1)};

});
const chorales_5 = smooth(of_4("chorales"), 1, any_3);
if ((style === "chorales")) {
return chorales_5} else {
return smooth(of_4(style), 5, chorales_5)};

};
var pull = function (style, seven, note, d) {
const vec___1_4 = (() => {
const or_5_6 = squint_core.get(squint_core.get(squint_core.get(squint_core.get(counts, style), "moves"), `${((squint_core.truth_(seven)) ? ("7th-chord ") : ("triad "))??''}${note??''}`), squint_core.nth(motions, d));
if (squint_core.truth_(or_5_6)) {
return or_5_6} else {
return [0, 0]};

})();
const n_7 = squint_core.nth(vec___1_4, 0, null);
const by_8 = squint_core.nth(vec___1_4, 1, null);
return ((n_7 + 5) / (by_8 + 5));

};
var refusal = function (a, i, b, j, c, e) {
const u_1 = squint_core.nth(squint_core.get(a, "pcs"), i);
const v_2 = squint_core.nth(squint_core.get(b, "pcs"), j);
const d_3 = squint_core.mod((v_2 - u_1), 12);
const seven_4 = (squint_core.count(squint_core.get(a, "pcs")) === 4);
if (squint_core.truth_(((seven_4) ? ((((i === 3)) && (!squint_core.contains_QMARK_((new Set ([10, 11])), d_3)))) : (seven_4)))) {
return "bass/seventh"} else {
if (squint_core.truth_(((seven_4) ? ((((i === 1)) && (((!squint_core.contains_QMARK_((new Set ([1, 8])), d_3)) && (squint_core.not((((squint_core.count(squint_core.get(b, "pcs")) === 4)) && ((((squint_core.mod((squint_core.nth(squint_core.get(b, "pcs"), 0) - squint_core.nth(squint_core.get(a, "pcs"), 0)), 12) === 5)) ? ((d_3 === 11)) : (squint_core.contains_QMARK_((new Set ([2, 10])), d_3))))))))))) : (seven_4)))) {
return "bass/leading-tone"} else {
if (((((((!seven_4) && ((i === 2)))) || ((((j === 2)) && ((squint_core.count(squint_core.get(b, "pcs")) === 3)))))) && (squint_core.not(by_step_QMARK_(d_3))))) {
return "bass/six-four"} else {
if (squint_core.truth_(((!(d_3 === 0)) && (((!(c === e)) && ((() => {
const x_5 = squint_core.mod((c - u_1), 12);
if ((x_5 === squint_core.mod((e - v_2), 12))) {
if ((x_5 === 0)) {
return true} else {
return (x_5 === 7)}} else {
return false};

})())))))) {
return "bass/perfect"} else {
return null}}}};

};
var rule_words = ({"bass/seventh": "the 7th in the bass falls a step", "bass/leading-tone": "the leading tone in the bass rises, or falls to the 5th of its tonic or to the 7th of the next chord", "bass/six-four": "a 6/4 is come to and left by step", "bass/perfect": "two 5ths or octaves in a row with the cantus", "bass/doubled": "the bass of a 7th chord doubles the cantus, and not at the root", "bass/close": "the last chord has its root"});
var figured = function (name, note) {
const vec___1_4 = name.split("/");
const d_5 = squint_core.nth(vec___1_4, 0, null);
const of_6 = squint_core.nth(vec___1_4, 1, null);
const seven_7 = d_5.endsWith("7");
return `${((squint_core.truth_(seven_7)) ? (d_5.slice(0, -1)) : (d_5))??''}${squint_core.nth(((squint_core.truth_(seven_7)) ? (["⁷", "⁶₅", "⁴₃", "⁴₂"]) : (["", "⁶", "⁶₄"])), note)??''}${((squint_core.truth_(of_6)) ? (`${"/"}${of_6??''}`) : (""))??''}`;

};
var world = function (xs, pcs, mode, style, fixed, sung) {
const n_1 = squint_core.count(xs);
const make_2 = (function () {
return squint_core.mapv((function (x) {
return squint_core.mapv((function (_) {
return [0, 0];

}), squint_core.get(x, "pcs"));

}), xs);

});
const B_3 = make_2();
const F_4 = make_2();
const doubled_5 = (function (k, i) {
if ((i > 0)) {
if ((squint_core.count(squint_core.get(squint_core.nth(xs, k), "pcs")) === 4)) {
return pcs.slice(squint_core.get(squint_core.nth(xs, k), "at"), (((k < (n_1 - 1))) ? (squint_core.get(squint_core.nth(xs, (k + 1)), "at")) : (squint_core.count(pcs)))).includes(squint_core.nth(squint_core.get(squint_core.nth(xs, k), "pcs"), i))} else {
return false}} else {
return false};

});
const close_QMARK__6 = (function (k) {
if ((k === (n_1 - 1))) {
return true} else {
return Boolean(squint_core.get(squint_core.nth(xs, k), "close"))};

});
const may_7 = (function (k, i) {
if (squint_core.not(doubled_5(k, i))) {
if ((((fixed[k] == null)) || ((fixed[k] === i)))) {
if (((squint_core.not(close_QMARK__6(k))) || ((i === 0)))) {
return !(((k === 0)) && ((((i === 2)) && ((squint_core.count(squint_core.get(squint_core.nth(xs, 0), "pcs")) === 3)))))} else {
return false}} else {
return false}} else {
return false};

});
const w_8 = squint_core.mapv((function (x, k) {
const s_9 = shares(style, (() => {
const or_10_11 = squint_core.get(x, "mode");
if (squint_core.truth_(or_10_11)) {
return or_10_11} else {
return mode};

})(), squint_core.get(x, "id"), (((k < (n_1 - 1))) && (close_QMARK__6((k + 1)))));
return squint_core.mapv((function (i) {
if (squint_core.truth_(may_7(k, i))) {
return squint_core.nth(s_9, i)} else {
return 0};

}), squint_core.range(squint_core.count(squint_core.get(x, "pcs"))));

}), xs, squint_core.range(n_1));
const go_12 = squint_core.vec(squint_core.lazy((function* () {
for (let G__13 of squint_core.iterable(squint_core.range((n_1 - 1)))) {
const k_14 = G__13;
yield (yield* (function* () {
const a_15 = squint_core.nth(xs, k_14);
const b_16 = squint_core.nth(xs, (k_14 + 1));
const c_17 = squint_core.nth(pcs, (squint_core.get(b_16, "at") - 1));
const e_18 = squint_core.nth(pcs, squint_core.get(b_16, "at"));
return squint_core.mapv((function (i) {
return squint_core.mapv((function (j) {
if (squint_core.truth_((((squint_core.nth(squint_core.nth(w_8, k_14), i) === 0)) || ((((squint_core.nth(squint_core.nth(w_8, (k_14 + 1)), j) === 0)) || ((() => {
const or_19_20 = refusal(a_15, i, b_16, j, c_17, e_18);
if (squint_core.truth_(or_19_20)) {
return or_19_20} else {
if (squint_core.truth_(sung)) {
return squint_core.not(sung(k_14, i, j))} else {
return sung}};

})())))))) {
return 0} else {
return pull(style, (squint_core.count(squint_core.get(a_15, "pcs")) === 4), i, squint_core.mod((squint_core.nth(squint_core.get(b_16, "pcs"), j) - squint_core.nth(squint_core.get(a_15, "pcs"), i)), 12))};

}), squint_core.range(squint_core.count(squint_core.get(b_16, "pcs"))));

}), squint_core.range(squint_core.count(squint_core.get(a_15, "pcs"))));

})());
}
return null;

})));
for (let G__21 of squint_core.iterable(squint_core.range(squint_core.count(squint_core.nth(w_8, (n_1 - 1)))))) {
const i_22 = G__21;
if ((squint_core.nth(squint_core.nth(w_8, (n_1 - 1)), i_22) > 0)) {
(squint_core.nth(B_3, (n_1 - 1))[i_22] = [1, 1])}
};
for (let G__23 of squint_core.iterable(squint_core.range((n_1 - 2), -1, -1))) {
const k_24 = G__23;
for (let G__25 of squint_core.iterable(squint_core.range(squint_core.count(squint_core.nth(w_8, k_24))))) {
const i_26 = G__25;
if ((squint_core.nth(squint_core.nth(w_8, k_24), i_26) > 0)) {
(squint_core.nth(B_3, k_24)[i_26] = squint_core.reduce((function (p__1, j) {
const vec___27_30 = p__1;
const c_31 = squint_core.nth(vec___27_30, 0, null);
const m_32 = squint_core.nth(vec___27_30, 1, null);
const g_36 = squint_core.nth(squint_core.nth(squint_core.nth(go_12, k_24), i_26), j);
const vec___33_37 = squint_core.nth(squint_core.nth(B_3, (k_24 + 1)), j);
const c2_38 = squint_core.nth(vec___33_37, 0, null);
const m2_39 = squint_core.nth(vec___33_37, 1, null);
if ((g_36 > 0)) {
return [(c_31 + c2_38), (m_32 + (g_36 * squint_core.nth(squint_core.nth(w_8, (k_24 + 1)), j) * m2_39))]} else {
return [c_31, m_32]};

}), [0, 0], squint_core.range(squint_core.count(squint_core.nth(w_8, (k_24 + 1))))))}
}
};
for (let G__40 of squint_core.iterable(squint_core.range(squint_core.count(squint_core.nth(w_8, 0))))) {
const i_41 = G__40;
if ((squint_core.nth(squint_core.nth(w_8, 0), i_41) > 0)) {
(squint_core.nth(F_4, 0)[i_41] = [1, squint_core.nth(squint_core.nth(w_8, 0), i_41)])}
};
for (let G__42 of squint_core.iterable(squint_core.range(1, n_1))) {
const k_43 = G__42;
for (let G__44 of squint_core.iterable(squint_core.range(squint_core.count(squint_core.nth(w_8, k_43))))) {
const j_45 = G__44;
if ((squint_core.nth(squint_core.nth(w_8, k_43), j_45) > 0)) {
(squint_core.nth(F_4, k_43)[j_45] = squint_core.reduce((function (p__2, i) {
const vec___46_49 = p__2;
const c_50 = squint_core.nth(vec___46_49, 0, null);
const m_51 = squint_core.nth(vec___46_49, 1, null);
const g_55 = squint_core.nth(squint_core.nth(squint_core.nth(go_12, (k_43 - 1)), i), j_45);
const vec___52_56 = squint_core.nth(squint_core.nth(F_4, (k_43 - 1)), i);
const c2_57 = squint_core.nth(vec___52_56, 0, null);
const m2_58 = squint_core.nth(vec___52_56, 1, null);
if ((g_55 > 0)) {
return [(c_50 + c2_57), (m_51 + (g_55 * squint_core.nth(squint_core.nth(w_8, k_43), j_45) * m2_58))]} else {
return [c_50, m_51]};

}), [0, 0], squint_core.range(squint_core.count(squint_core.nth(w_8, (k_43 - 1))))))}
}
};
const sum_59 = (function (t) {
return squint_core.reduce(squint_core._PLUS_, 0, squint_core.map_indexed((function (i, b) {
return (squint_core.nth(b, t) * (((t === 0)) ? ((((squint_core.nth(squint_core.nth(w_8, 0), i) > 0)) ? (1) : (0))) : (squint_core.nth(squint_core.nth(w_8, 0), i))));

}), squint_core.nth(B_3, 0)));

});
const all_60 = sum_59(1);
return ({"count": sum_59(0), "xs": xs, "w": w_8, "go": go_12, "B": B_3, "through": squint_core.mapv((function (k) {
return squint_core.vec(squint_core.sort_by((function (a) {
return (-(squint_core.get(a, "mass")));

}), squint_core.keep((function (i) {
const vec___61_67 = squint_core.nth(squint_core.nth(F_4, k), i);
const c_68 = squint_core.nth(vec___61_67, 0, null);
const m_69 = squint_core.nth(vec___61_67, 1, null);
const vec___64_70 = squint_core.nth(squint_core.nth(B_3, k), i);
const c2_71 = squint_core.nth(vec___64_70, 0, null);
const m2_72 = squint_core.nth(vec___64_70, 1, null);
if (((c_68 * c2_71) > 0)) {
return ({"note": i, "count": (c_68 * c2_71), "mass": ((m_69 * m2_72) / all_60)});
};

}), squint_core.range(squint_core.count(squint_core.nth(w_8, k))))));

}), squint_core.range(n_1))});

};
var draw = function (W, rnd) {
if ((squint_core.get(W, "count") > 0)) {
const map___1_3 = W;
const map___1_4 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___1_3))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___1_3))) ? (map___1_3) : (squint_core.seq_to_map_for_destructuring(map___1_3)))) : (map___1_3));
const w_5 = squint_core.get(map___1_4, "w");
const go_6 = squint_core.get(map___1_4, "go");
const B_7 = squint_core.get(map___1_4, "B");
const xs_8 = squint_core.get(map___1_4, "xs");
const pick_9 = (function (ms) {
const r_10 = (rnd() * squint_core.reduce(squint_core._PLUS_, 0, ms));
let i_11 = 0;
let s_12 = 0;
while(true){
const s_13 = (s_12 + squint_core.nth(ms, i_11));
if ((((r_10 < s_13)) || ((i_11 === ms.findLastIndex((function (m) {
return (m > 0);

})))))) {
return i_11} else {
let G__14 = (i_11 + 1);
let G__15 = s_13;
i_11 = G__14;
s_12 = G__15;
continue;
};
;break;
}
;

});
let k_16 = 1;
let out_17 = [pick_9(squint_core.mapv((function (x, b) {
return (x * squint_core.nth(b, 1));

}), squint_core.nth(w_5, 0), squint_core.nth(B_7, 0)))];
while(true){
if ((k_16 === squint_core.count(xs_8))) {
return out_17} else {
const g_18 = squint_core.nth(squint_core.nth(go_6, (k_16 - 1)), squint_core.nth(out_17, (k_16 - 1)));
let G__19 = (k_16 + 1);
let G__20 = squint_core.conj(out_17, pick_9(squint_core.mapv((function (x, y, b) {
return (x * y * squint_core.nth(b, 1));

}), g_18, squint_core.nth(w_5, k_16), squint_core.nth(B_7, k_16))));
k_16 = G__19;
out_17 = G__20;
continue;
};
;break;
}
;
};

};

export { role, shares, refusal, figured, counts, styles, rule_words, pull, draw, motions, world }

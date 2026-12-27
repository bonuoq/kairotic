// SPDX-License-Identifier: MPL-2.0
// GENERATED from engine/harmony.cljc by Squint 0.16.220 (tools/compile.mjs): do not edit; edit the .cljc and compile again.
import * as squint_core from './squint-core.mjs';
import { readEdn, readText } from '../../75-voice/kairotic/edn.mjs';
import * as w from '../../95-modulation/kairotic/ways.mjs';
import * as s from '../../95-modulation/kairotic/sound.mjs';
import * as t from '../../89-elaboration/kairotic/tonal.mjs';
var steps = readEdn((await readText((new URL("../steps.edn", import.meta.url)))));
var degrees = ({"major": ({"ii": [2, "minor"], "iii": [4, "minor"], "IV": [-1, "major"], "V": [1, "major"], "vi": [3, "minor"]}), "minor": ({"iv": [-1, "minor"], "III": [-3, "major"], "V": [1, "major"], "VI": [-4, "major"], "VII": [-2, "major"]})});
var letter = function (f) {
return squint_core.mod((4 * f), 7);

};
var accidental = function (f) {
return Math.floor(((f + 1) / 7));

};
var chords = function (key) {
const mode_1 = squint_core.get(key, "mode");
const T_2 = squint_core.get(steps, mode_1);
const names_3 = (new Set(Object.keys(squint_core.get(T_2, "steps"))));
for (let G__4 of squint_core.iterable(Object.values(squint_core.get(T_2, "steps")))) {
const m_5 = G__4;
for (let G__6 of squint_core.iterable(Object.keys(m_5))) {
const k_7 = G__6;
names_3.add(k_7)
}
};
return squint_core.mapv((function (id) {
const vec___8_11 = id.split("/");
const d_12 = squint_core.nth(vec___8_11, 0, null);
const of_13 = squint_core.nth(vec___8_11, 1, null);
const place_14 = ((squint_core.truth_(of_13)) ? ((() => {
const vec___15_18 = squint_core.get(squint_core.get(degrees, mode_1), of_13);
const f_19 = squint_core.nth(vec___15_18, 0, null);
const m_20 = squint_core.nth(vec___15_18, 1, null);
return [squint_core.get(t.key_of((squint_core.get(key, "tonic") + f_19), m_20), "name"), d_12];

})()) : ((((((mode_1 === "minor")) && ((id === "I")))) ? ([squint_core.get(t.key_of(squint_core.get(key, "tonic"), "major"), "name"), "I"]) : ([squint_core.get(key, "name"), d_12]))));
const tones_21 = s.tones(w.chord_of(w.read_name(squint_core.nth(place_14, 0)), squint_core.nth(place_14, 1)));
return ({"id": id, "place": place_14, "target": ((squint_core.truth_(of_13)) ? (of_13) : (null)), "tones": tones_21, "pcs": squint_core.mapv(t.fifths_pc, tones_21), "letters": squint_core.into(({}), squint_core.map((function (f) {
return [letter(f), f];

}), tones_21))});

}), squint_core.vec(names_3));

};
var closes = function (key, cs, pc, pc_before) {
const T_1 = squint_core.get(steps, squint_core.get(key, "mode"));
const by_2 = squint_core.into(({}), squint_core.map((function (c) {
return [squint_core.get(c, "id"), c];

}), cs));
const all_3 = squint_core.filterv((function (p__3) {
const vec___4_7 = p__3;
const k_8 = squint_core.nth(vec___4_7, 0, null);
const n_9 = squint_core.nth(vec___4_7, 1, null);
const vec___10_13 = k_8.split(" ");
const a_14 = squint_core.nth(vec___10_13, 0, null);
const b_15 = squint_core.nth(vec___10_13, 1, null);
const c_16 = squint_core.get(by_2, b_15);
const and_17_18 = squint_core.get(by_2, a_14);
if (squint_core.truth_(and_17_18)) {
if (squint_core.truth_(c_16)) {
if ((squint_core.count(squint_core.get(c_16, "tones")) === 3)) {
if ((n_9 >= 3)) {
const and_19_20 = squint_core.get(c_16, "pcs").includes(pc);
if (squint_core.truth_(and_19_20)) {
return squint_core.get(squint_core.get(by_2, a_14), "pcs").includes(pc_before)} else {
return and_19_20};
} else {
return false}} else {
return false}} else {
return c_16}} else {
return and_17_18};

}), Object.entries(squint_core.get(T_1, "closes")));
const sum_21 = squint_core.reduce(squint_core._PLUS_, 0, squint_core.map((function (e) {
return squint_core.nth(e, 1);

}), all_3));
return squint_core.vec(squint_core.sort_by((function (x) {
return (-(squint_core.get(x, "n")));

}), squint_core.mapv((function (p__4) {
const vec___22_25 = p__4;
const k_26 = squint_core.nth(vec___22_25, 0, null);
const n_27 = squint_core.nth(vec___22_25, 1, null);
const vec___28_31 = k_26.split(" ");
const a_32 = squint_core.nth(vec___28_31, 0, null);
const b_33 = squint_core.nth(vec___28_31, 1, null);
return ({"id": k_26, "before": a_32, "last": b_33, "n": n_27, "share": (n_27 / sum_21)});

}), all_3)));

};
var both = function (a, b) {
if ((a == null)) {
return b} else {
if ((b == null)) {
return a} else {
return ({"ok": squint_core.mapv((function (x, y) {
return squint_core.mapv((function (p, q) {
if (squint_core.truth_(p)) {
return q} else {
return p};

}), x, y);

}), squint_core.get(a, "ok"), squint_core.get(b, "ok")), "needs": squint_core.mapv((function (x, y) {
return squint_core.mapv((function (p, q) {
return squint_core.max(p, q);

}), x, y);

}), squint_core.get(a, "needs"), squint_core.get(b, "needs"))})}};

};
var follows_QMARK_ = function (a, b) {
if ((squint_core.count(squint_core.get(a, "tones")) < 4)) {
return true} else {
const vec___1_4 = squint_core.get(a, "pcs");
const __5 = squint_core.nth(vec___1_4, 0, null);
const third_6 = squint_core.nth(vec___1_4, 1, null);
const __7 = squint_core.nth(vec___1_4, 2, null);
const seventh_8 = squint_core.nth(vec___1_4, 3, null);
const has_9 = (function (pc) {
return squint_core.get(b, "pcs").includes(squint_core.mod(pc, 12));

});
const and_12_13 = (() => {
const or_10_11 = has_9((seventh_8 + 11));
if (squint_core.truth_(or_10_11)) {
return or_10_11} else {
return has_9((seventh_8 + 10))};

})();
if (squint_core.truth_(and_12_13)) {
const or_14_15 = has_9((third_6 + 1));
if (squint_core.truth_(or_14_15)) {
return or_14_15} else {
return has_9((third_6 + 8))};
} else {
return and_12_13};
};

};
var asked = function (q) {
const map___1_3 = q;
const map___1_4 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___1_3))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___1_3))) ? (map___1_3) : (squint_core.seq_to_map_for_destructuring(map___1_3)))) : (map___1_3));
const cs_5 = squint_core.get(map___1_4, "chords");
const key_6 = squint_core.get(map___1_4, "key");
const pcs_7 = squint_core.get(map___1_4, "pcs");
const last_len_8 = squint_core.get(map___1_4, "last");
const close_9 = squint_core.get(map___1_4, "close");
const wish_10 = squint_core.get(map___1_4, "wish");
const rhythm_11 = squint_core.get(map___1_4, "rhythm");
const pins_12 = (() => {
const or_13_14 = squint_core.get(q, "pins");
if (squint_core.truth_(or_13_14)) {
return or_13_14} else {
return ({})};

})();
const T_15 = squint_core.count(pcs_7);
const C_16 = squint_core.count(cs_5);
const S_17 = squint_core.get(steps, squint_core.get(key_6, "mode"));
const end_18 = (T_15 - last_len_8);
const at_19 = (function (id) {
return cs_5.findIndex((function (c) {
return (squint_core.get(c, "id") === id);

}));

});
const final$_20 = at_19(squint_core.get(close_9, "last"));
const before_21 = at_19(squint_core.get(close_9, "before"));
const out_22 = squint_core.mapv((function (c) {
const m_23 = squint_core.filterv((function (p__5) {
const vec___24_27 = p__5;
const id_28 = squint_core.nth(vec___24_27, 0, null);
const __29 = squint_core.nth(vec___24_27, 1, null);
return follows_QMARK_(c, squint_core.nth(cs_5, at_19(id_28)));

}), Object.entries((() => {
const or_30_31 = squint_core.get(squint_core.get(S_17, "steps"), squint_core.get(c, "id"));
if (squint_core.truth_(or_30_31)) {
return or_30_31} else {
return ({})};

})()));
const all_32 = squint_core.reduce(squint_core._PLUS_, 0, squint_core.map((function (e) {
return squint_core.nth(e, 1);

}), m_23));
return squint_core.mapv((function (p__6) {
const vec___33_36 = p__6;
const id_37 = squint_core.nth(vec___33_36, 0, null);
const n_38 = squint_core.nth(vec___33_36, 1, null);
return [at_19(id_37), (n_38 / all_32)];

}), m_23);

}), cs_5);
const fits_39 = squint_core.mapv((function (x) {
return squint_core.mapv((function (c) {
return Boolean((() => {
const and_40_41 = squint_core.get(squint_core.nth(cs_5, c), "pcs").includes(squint_core.nth(pcs_7, x));
if (squint_core.truth_(and_40_41)) {
const and_42_43 = (((wish_10 == null)) || (squint_core.nth(squint_core.nth(squint_core.get(wish_10, "ok"), x), c)));
if (squint_core.truth_(and_42_43)) {
if ((((pins_12[x] == null)) || ((pins_12[x] === squint_core.get(squint_core.nth(cs_5, c), "id"))))) {
if ((((x < end_18)) || ((c === final$_20)))) {
if (!(x === (end_18 - 1))) {
return true} else {
return (c === before_21)}} else {
return false}} else {
return false}} else {
return and_42_43};
} else {
return and_40_41};

})());

}), squint_core.range(C_16));

}), squint_core.range(T_15));
const prepared_44 = (function (x, from, c) {
const l_45 = ((squint_core.truth_(wish_10)) ? (squint_core.nth(squint_core.nth(squint_core.get(wish_10, "needs"), x), c)) : (-1));
if ((l_45 < 0)) {
return true} else {
return !(squint_core.get(squint_core.nth(cs_5, from), "letters")[l_45] == null)};

});
const may_46 = (function (x) {
if ((rhythm_11 == null)) {
return true} else {
const or_47_48 = squint_core.nth(rhythm_11, x);
if (squint_core.truth_(or_47_48)) {
return or_47_48} else {
return (x === end_18)};
};

});
const starts_49 = squint_core.get(S_17, "starts");
const all_starts_50 = squint_core.reduce(squint_core._PLUS_, 0, Object.values(starts_49));
return ({"T": T_15, "C": C_16, "out": out_22, "fits": fits_39, "prepared": prepared_44, "may": may_46, "first": squint_core.mapv((function (c) {
return ((() => {
const or_51_52 = squint_core.get(starts_49, squint_core.get(c, "id"));
if (squint_core.truth_(or_51_52)) {
return or_51_52} else {
return 0};

})() / all_starts_50);

}), cs_5)});

};
var stand = function (q, brief) {
const map___1_3 = asked(q);
const map___1_4 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___1_3))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___1_3))) ? (map___1_3) : (squint_core.seq_to_map_for_destructuring(map___1_3)))) : (map___1_3));
const T_5 = squint_core.get(map___1_4, "T");
const C_6 = squint_core.get(map___1_4, "C");
const out_7 = squint_core.get(map___1_4, "out");
const fits_8 = squint_core.get(map___1_4, "fits");
const prepared_9 = squint_core.get(map___1_4, "prepared");
const may_10 = squint_core.get(map___1_4, "may");
const first_11 = squint_core.get(map___1_4, "first");
const make_12 = (function () {
return squint_core.mapv((function (_) {
return (new Array(C_6));

}), squint_core.range(T_5));

});
const B_13 = make_12();
const F_14 = make_12();
for (let G__15 of squint_core.iterable(squint_core.range(C_6))) {
const c_16 = G__15;
if (squint_core.truth_(squint_core.nth(squint_core.nth(fits_8, (T_5 - 1)), c_16))) {
(squint_core.nth(B_13, (T_5 - 1))[c_16] = [1, 1])}
};
let x_17 = (T_5 - 2);
while(true){
if ((x_17 >= 0)) {
for (let G__18 of squint_core.iterable(squint_core.range(C_6))) {
const c_19 = G__18;
if (squint_core.truth_(squint_core.nth(squint_core.nth(fits_8, x_17), c_19))) {
const r_20 = [0, 0];
const nxt_21 = squint_core.nth(B_13, (x_17 + 1));
const held_22 = nxt_21[c_19];
if (squint_core.truth_(((squint_core.truth_(held_22)) ? (prepared_9((x_17 + 1), c_19, c_19)) : (held_22)))) {
(r_20[0] = squint_core.nth(held_22, 0));
(r_20[1] = squint_core.nth(held_22, 1))};
if (squint_core.truth_(may_10((x_17 + 1)))) {
for (let G__23 of squint_core.iterable(squint_core.nth(out_7, c_19))) {
const vec___24_27 = G__23;
const j_28 = squint_core.nth(vec___24_27, 0, null);
const p_29 = squint_core.nth(vec___24_27, 1, null);
const g_30 = nxt_21[j_28];
if (squint_core.truth_(((squint_core.truth_(g_30)) ? (prepared_9((x_17 + 1), c_19, j_28)) : (g_30)))) {
(r_20[0] = (squint_core.nth(r_20, 0) + squint_core.nth(g_30, 0)));
(r_20[1] = (squint_core.nth(r_20, 1) + (p_29 * squint_core.nth(g_30, 1))))}
}};
if ((squint_core.nth(r_20, 0) > 0)) {
(squint_core.nth(B_13, x_17)[c_19] = r_20)}}
};
let G__31 = (x_17 - 1);
x_17 = G__31;
continue;
};break;
}
;
const firsts_32 = squint_core.filterv((function (c) {
const and_33_34 = squint_core.nth(B_13, 0)[c];
if (squint_core.truth_(and_33_34)) {
return (squint_core.nth(first_11, c) > 0)} else {
return and_33_34};

}), squint_core.range(C_6));
const n_35 = squint_core.reduce(squint_core._PLUS_, 0, squint_core.map((function (c) {
return squint_core.nth(squint_core.nth(B_13, 0)[c], 0);

}), firsts_32));
if (squint_core.truth_(brief)) {
return ({"count": n_35})} else {
const mass_36 = squint_core.reduce(squint_core._PLUS_, 0, squint_core.map((function (c) {
return (squint_core.nth(first_11, c) * squint_core.nth(squint_core.nth(B_13, 0)[c], 1));

}), firsts_32));
for (let G__37 of squint_core.iterable(firsts_32)) {
const c_38 = G__37;
(squint_core.nth(F_14, 0)[c_38] = [1, squint_core.nth(first_11, c_38)])
};
for (let G__39 of squint_core.iterable(squint_core.range(1, T_5))) {
const x_40 = G__39;
for (let G__41 of squint_core.iterable(squint_core.range(C_6))) {
const c_42 = G__41;
const g_43 = squint_core.nth(F_14, (x_40 - 1))[c_42];
if (squint_core.truth_(g_43)) {
const to_44 = (function (j, p) {
if (squint_core.truth_((() => {
const and_45_46 = squint_core.nth(B_13, x_40)[j];
if (squint_core.truth_(and_45_46)) {
return prepared_9(x_40, c_42, j)} else {
return and_45_46};

})())) {
const r_47 = (() => {
const or_48_49 = squint_core.nth(F_14, x_40)[j];
if (squint_core.truth_(or_48_49)) {
return or_48_49} else {
return [0, 0]};

})();
return (squint_core.nth(F_14, x_40)[j] = [(squint_core.nth(r_47, 0) + squint_core.nth(g_43, 0)), (squint_core.nth(r_47, 1) + (p * squint_core.nth(g_43, 1)))]);
};

});
to_44(c_42, 1);
if (squint_core.truth_(may_10(x_40))) {
for (let G__50 of squint_core.iterable(squint_core.nth(out_7, c_42))) {
const vec___51_54 = G__50;
const j_55 = squint_core.nth(vec___51_54, 0, null);
const p_56 = squint_core.nth(vec___51_54, 1, null);
to_44(j_55, p_56)
}}}
}
};
return ({"count": n_35, "mass": mass_36, "through": squint_core.mapv((function (x) {
return squint_core.vec(squint_core.sort_by((function (a) {
return (-(squint_core.get(a, "mass")));

}), squint_core.keep((function (c) {
const f_57 = squint_core.nth(F_14, x)[c];
const b_58 = squint_core.nth(B_13, x)[c];
if (squint_core.truth_(((squint_core.truth_(f_57)) ? (b_58) : (f_57)))) {
return ({"id": squint_core.get(squint_core.nth(squint_core.get(q, "chords"), c), "id"), "count": (squint_core.nth(f_57, 0) * squint_core.nth(b_58, 0)), "mass": ((squint_core.nth(f_57, 1) * squint_core.nth(b_58, 1)) / mass_36)});
};

}), squint_core.range(C_6))));

}), squint_core.range(T_5))});
};

};
var world = function (q) {
const map___1_3 = asked(q);
const map___1_4 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___1_3))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___1_3))) ? (map___1_3) : (squint_core.seq_to_map_for_destructuring(map___1_3)))) : (map___1_3));
const T_5 = squint_core.get(map___1_4, "T");
const C_6 = squint_core.get(map___1_4, "C");
const out_7 = squint_core.get(map___1_4, "out");
const fits_8 = squint_core.get(map___1_4, "fits");
const prepared_9 = squint_core.get(map___1_4, "prepared");
const may_10 = squint_core.get(map___1_4, "may");
const first_share_11 = squint_core.get(map___1_4, "first");
const G_12 = squint_core.mapv((function (_) {
return squint_core.mapv((function (_) {
return (new Array(C_6));

}), squint_core.range(T_5));

}), squint_core.range(T_5));
let x_13 = (T_5 - 1);
while(true){
if ((x_13 >= 0)) {
for (let G__14 of squint_core.iterable(squint_core.range(0, (T_5 - x_13)))) {
const k_15 = G__14;
for (let G__16 of squint_core.iterable(squint_core.range(C_6))) {
const c_17 = G__16;
if (squint_core.truth_(squint_core.nth(squint_core.nth(fits_8, x_13), c_17))) {
if ((x_13 === (T_5 - 1))) {
(squint_core.nth(squint_core.nth(G_12, x_13), 0)[c_17] = [1, 1, 1])} else {
const r_18 = [0, 0, 0];
const nxt_19 = squint_core.nth(G_12, (x_13 + 1));
const held_20 = squint_core.nth(nxt_19, k_15)[c_17];
if (squint_core.truth_(((squint_core.truth_(held_20)) ? (prepared_9((x_13 + 1), c_17, c_17)) : (held_20)))) {
(r_18[0] = squint_core.nth(held_20, 0));
(r_18[1] = squint_core.nth(held_20, 1));
(r_18[2] = squint_core.nth(held_20, 2))};
if (squint_core.truth_((((k_15 > 0)) && (may_10((x_13 + 1)))))) {
for (let G__21 of squint_core.iterable(squint_core.nth(out_7, c_17))) {
const vec___22_25 = G__21;
const j_26 = squint_core.nth(vec___22_25, 0, null);
const p_27 = squint_core.nth(vec___22_25, 1, null);
const g_28 = squint_core.nth(nxt_19, (k_15 - 1))[j_26];
if (squint_core.truth_(((squint_core.truth_(g_28)) ? (prepared_9((x_13 + 1), c_17, j_26)) : (g_28)))) {
(r_18[0] = (squint_core.nth(r_18, 0) + squint_core.nth(g_28, 0)));
(r_18[1] = (squint_core.nth(r_18, 1) + (p_27 * squint_core.nth(g_28, 1))));
(r_18[2] = Math.max(squint_core.nth(r_18, 2), (p_27 * squint_core.nth(g_28, 2))))}
}};
if ((squint_core.nth(r_18, 0) > 0)) {
(squint_core.nth(squint_core.nth(G_12, x_13), k_15)[c_17] = r_18)}}}
}
};
let G__29 = (x_13 - 1);
x_13 = G__29;
continue;
};break;
}
;
const numbers_30 = squint_core.filterv((function (x) {
return (squint_core.get(x, "count") > 0);

}), squint_core.mapv((function (k) {
return ({"number": (k + 1), "count": squint_core.reduce(squint_core._PLUS_, 0, squint_core.map((function (c) {
const g_31 = squint_core.nth(squint_core.nth(G_12, 0), k)[c];
if (squint_core.truth_(((squint_core.truth_(g_31)) ? ((squint_core.nth(first_share_11, c) > 0)) : (g_31)))) {
return squint_core.nth(g_31, 0)} else {
return 0};

}), squint_core.range(C_6)))});

}), squint_core.range(T_5)));
return ({"q": q, "numbers": numbers_30, "T": T_5, "C": C_6, "total": squint_core.reduce(squint_core._PLUS_, 0, squint_core.map("count", numbers_30)), "G": G_12, "out": out_7, "may": may_10, "prepared": prepared_9, "first": first_share_11});

};
var random = function (seed) {
const a_1 = squint_core.volatile_BANG_((seed | 0));
return function () {
squint_core.vreset_BANG_(a_1, (function (x) {
return ((x + 1831565813) | 0);

})(squint_core.deref(a_1)));
const v_2 = squint_core.deref(a_1);
const t_3 = Math.imul((v_2 ^ (v_2 >>> 15)), (1 | v_2));
const t_4 = ((t_3 + Math.imul((t_3 ^ (t_3 >>> 7)), (61 | t_3))) ^ t_3);
return (((t_4 ^ (t_4 >>> 14)) >>> 0) / 4294967296);

};

};
var way = function (W, number, likeliest, rnd) {
const map___1_3 = W;
const map___1_4 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___1_3))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___1_3))) ? (map___1_3) : (squint_core.seq_to_map_for_destructuring(map___1_3)))) : (map___1_3));
const T_5 = squint_core.get(map___1_4, "T");
const C_6 = squint_core.get(map___1_4, "C");
const out_7 = squint_core.get(map___1_4, "out");
const prepared_8 = squint_core.get(map___1_4, "prepared");
const may_9 = squint_core.get(map___1_4, "may");
const G_10 = squint_core.get(map___1_4, "G");
const share_11 = ((squint_core.truth_(likeliest)) ? (2) : (1));
const pick_12 = (function (opts) {
const all_13 = squint_core.reduce(squint_core._PLUS_, 0, squint_core.map((function (o) {
return squint_core.nth(o, 2);

}), opts));
if ((all_13 === 0)) {
return null} else {
if (squint_core.truth_(likeliest)) {
return squint_core.reduce((function (a, b) {
if ((squint_core.nth(b, 2) > squint_core.nth(a, 2))) {
return b} else {
return a};

}), opts)} else {
const r_14 = (all_13 * rnd());
let i_15 = 0;
let s_16 = 0;
while(true){
const s2_17 = (s_16 + squint_core.nth(squint_core.nth(opts, i_15), 2));
if ((((r_14 < s2_17)) || ((i_15 === (squint_core.count(opts) - 1))))) {
return squint_core.nth(opts, i_15)} else {
let G__18 = (i_15 + 1);
let G__19 = s2_17;
i_15 = G__18;
s_16 = G__19;
continue;
};
;break;
}
;
}};

});
const k0_20 = (number - 1);
const first_pick_21 = (((k0_20 < T_5)) ? (pick_12(squint_core.vec(squint_core.keep((function (c) {
const g_22 = squint_core.nth(squint_core.nth(G_10, 0), k0_20)[c];
if (squint_core.truth_(((squint_core.truth_(g_22)) ? ((squint_core.nth(squint_core.get(W, "first"), c) > 0)) : (g_22)))) {
return [c, k0_20, (squint_core.nth(squint_core.get(W, "first"), c) * squint_core.nth(g_22, share_11))];
};

}), squint_core.range(C_6))))) : (null));
if (squint_core.truth_(first_pick_21)) {
let x_23 = 1;
let c_24 = squint_core.nth(first_pick_21, 0);
let k_25 = k0_20;
let cs_26 = [squint_core.nth(first_pick_21, 0)];
while(true){
if ((x_23 === T_5)) {
return squint_core.mapv((function (i) {
return squint_core.get(squint_core.nth(squint_core.get(squint_core.get(W, "q"), "chords"), i), "id");

}), cs_26)} else {
const nxt_27 = squint_core.nth(G_10, x_23);
const held_28 = squint_core.nth(nxt_27, k_25)[c_24];
const opts_29 = squint_core.vec(squint_core.concat(((squint_core.truth_(((squint_core.truth_(k_25)) ? ((((k_25 > 0)) && (may_9(x_23)))) : (k_25)))) ? (squint_core.keep((function (p__7) {
const vec___30_33 = p__7;
const j_34 = squint_core.nth(vec___30_33, 0, null);
const p_35 = squint_core.nth(vec___30_33, 1, null);
const g_36 = squint_core.nth(nxt_27, (k_25 - 1))[j_34];
if (squint_core.truth_(((squint_core.truth_(g_36)) ? (prepared_8(x_23, c_24, j_34)) : (g_36)))) {
return [j_34, (k_25 - 1), (p_35 * squint_core.nth(g_36, share_11))];
};

}), squint_core.nth(out_7, c_24))) : ([])), ((squint_core.truth_(((squint_core.truth_(held_28)) ? (prepared_8(x_23, c_24, c_24)) : (held_28)))) ? ([[c_24, k_25, squint_core.nth(held_28, share_11)]]) : ([]))));
const o_37 = pick_12(opts_29);
let G__38 = (x_23 + 1);
let G__39 = squint_core.nth(o_37, 0);
let G__40 = squint_core.nth(o_37, 1);
let G__41 = squint_core.conj(cs_26, squint_core.nth(o_37, 0));
x_23 = G__38;
c_24 = G__39;
k_25 = G__40;
cs_26 = G__41;
continue;
};
;break;
}
;
};

};
var label = function (id) {
return id.replace("-dorian", "").replace("vii", "vii°");

};
var spans = function (key, cs, ids) {
const by_1 = squint_core.into(({}), squint_core.map((function (c) {
return [squint_core.get(c, "id"), c];

}), cs));
const out_2 = [];
for (let G__3 of squint_core.iterable(squint_core.map_indexed(squint_core.vector, ids))) {
const vec___4_7 = G__3;
const x_8 = squint_core.nth(vec___4_7, 0, null);
const id_9 = squint_core.nth(vec___4_7, 1, null);
const had_10 = out_2.at(-1);
const c_11 = squint_core.get(by_1, id_9);
if (squint_core.truth_(((squint_core.truth_(had_10)) ? ((squint_core.get(had_10, "id") === id_9)) : (had_10)))) {
(had_10["len"] = (squint_core.get(had_10, "len") + 2))} else {
const d_12 = ((squint_core.truth_(had_10)) ? (squint_core.get(by_1, squint_core.get(had_10, "id"))) : (null));
const root_13 = squint_core.nth(squint_core.get(c_11, "tones"), 0);
const led_14 = ((squint_core.truth_(((squint_core.truth_(d_12)) ? (((!(squint_core.get(d_12, "target") == null)) && ((squint_core.get(c_11, "target") == null)))) : (d_12)))) ? ((() => {
const k_15 = w.read_name(squint_core.nth(squint_core.get(d_12, "place"), 0));
const tonic_16 = (((squint_core.get(k_15, "mode") === "minor")) ? ("i") : ("I"));
const at_17 = w.chord_of(k_15, tonic_16);
if ((((squint_core.get(k_15, "tonic") === root_13)) && ((at_17 === w.chord_of(w.read_name(squint_core.nth(squint_core.get(c_11, "place"), 0)), squint_core.nth(squint_core.get(c_11, "place"), 1)))))) {
return [squint_core.get(k_15, "name"), tonic_16];
};

})()) : (null));
out_2.push(({"slot": (2 * x_8), "len": 2, "id": id_9, "label": label(id_9), "place": ((squint_core.truth_(led_14)) ? (({"in": led_14, "as": squint_core.get(c_11, "place")})) : (({"in": squint_core.get(c_11, "place")}))), "door": false, "broken": null}))}
};
return out_2;

};
var going_back = function (ids) {
const xs_1 = squint_core.filterv(squint_core.some_QMARK_, squint_core.map_indexed((function (i, x) {
if ((((i > 0)) && ((x === squint_core.nth(ids, (i - 1)))))) {
return null} else {
return x};

}), ids));
return ({"back": squint_core.count(squint_core.filterv((function (i) {
return (squint_core.nth(xs_1, i) === squint_core.nth(xs_1, (i - 2)));

}), squint_core.range(2, squint_core.count(xs_1)))), "of": squint_core.max(0, (squint_core.count(xs_1) - 2))});

};

export { random, steps, label, spans, going_back, both, chords, follows_QMARK_, way, stand, accidental, letter, world, closes }

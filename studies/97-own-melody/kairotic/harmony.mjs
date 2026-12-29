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
var chord_of_id = function (key, id) {
const mode_4 = squint_core.get(key, "mode");
const vec___1_5 = id.split("/");
const d_6 = squint_core.nth(vec___1_5, 0, null);
const of_7 = squint_core.nth(vec___1_5, 1, null);
const place_8 = ((squint_core.truth_(of_7)) ? ((() => {
const vec___9_12 = squint_core.get(squint_core.get(degrees, mode_4), of_7);
const f_13 = squint_core.nth(vec___9_12, 0, null);
const m_14 = squint_core.nth(vec___9_12, 1, null);
return [squint_core.get(t.key_of((squint_core.get(key, "tonic") + f_13), m_14), "name"), d_6];

})()) : ((((((mode_4 === "minor")) && ((id === "I")))) ? ([squint_core.get(t.key_of(squint_core.get(key, "tonic"), "major"), "name"), "I"]) : ([squint_core.get(key, "name"), d_6]))));
const tones_15 = s.tones(w.chord_of(w.read_name(squint_core.nth(place_8, 0)), squint_core.nth(place_8, 1)));
return ({"id": id, "place": place_8, "target": ((squint_core.truth_(of_7)) ? (of_7) : (null)), "tones": tones_15, "pcs": squint_core.mapv(t.fifths_pc, tones_15), "letters": squint_core.into(({}), squint_core.map((function (f) {
return [letter(f), f];

}), tones_15))});

};
var chords = function (key) {
const T_1 = squint_core.get(steps, squint_core.get(key, "mode"));
const names_2 = (new Set(Object.keys(squint_core.get(T_1, "steps"))));
for (let G__3 of squint_core.iterable(Object.values(squint_core.get(T_1, "steps")))) {
const m_4 = G__3;
for (let G__5 of squint_core.iterable(Object.keys(m_4))) {
const k_6 = G__5;
names_2.add(k_6)
}
};
return squint_core.mapv((function (id) {
return chord_of_id(key, id);

}), squint_core.vec(names_2));

};
var own = function (id) {
return id.split(".").at(-1);

};
var chords_in = function (key) {
const cs_1 = chords(key);
const cs_2 = (((((squint_core.get(key, "mode") === "minor")) && (squint_core.not(squint_core.some((function (c) {
return (squint_core.get(c, "id") === "I");

}), cs_1))))) ? (squint_core.conj(cs_1, chord_of_id(key, "I"))) : (cs_1));
return squint_core.mapv((function (c) {
return squint_core.assoc(c, "id", `${squint_core.get(key, "name")??''}${"."}${squint_core.get(c, "id")??''}`, "own", squint_core.get(c, "id"), "of", squint_core.get(key, "name"), "mode", squint_core.get(key, "mode"));

}), cs_2);

};
var key_named = function (home, far, mode) {
return w.read_name(squint_core.get(t.key_of((squint_core.get(home, "tonic") + far), mode), "name"));

};
var door = function (cs, c, to) {
const same_1 = squint_core.filterv((function (d) {
if ((squint_core.get(d, "of") === squint_core.get(to, "name"))) {
if (!(squint_core.get(c, "of") === squint_core.get(d, "of"))) {
if ((squint_core.count(squint_core.get(d, "tones")) === squint_core.count(squint_core.get(c, "tones")))) {
if (squint_core.every_QMARK_((function (f) {
return squint_core.get(d, "tones").includes(f);

}), squint_core.get(c, "tones"))) {
return (squint_core.nth(squint_core.get(d, "tones"), 0) === squint_core.nth(squint_core.get(c, "tones"), 0))} else {
return false}} else {
return false}} else {
return false}} else {
return false};

}), cs);
const had_2 = (function (d) {
return squint_core.reduce(squint_core._PLUS_, 0, Object.values((() => {
const or_3_4 = squint_core.get(squint_core.get(squint_core.get(steps, squint_core.get(d, "mode")), "steps"), squint_core.get(d, "own"));
if (squint_core.truth_(or_3_4)) {
return or_3_4} else {
return ({})};

})()));

});
if (squint_core.truth_(squint_core.seq(same_1))) {
return squint_core.reduce((function (a, b) {
if ((had_2(b) > had_2(a))) {
return b} else {
return a};

}), same_1);
};

};
var TURN = 1;
var closes = function (key, cs, pc, pc_before) {
const T_1 = squint_core.get(steps, squint_core.get(key, "mode"));
const by_2 = squint_core.into(({}), squint_core.map((function (c) {
return [squint_core.get(c, "id"), c];

}), cs));
const all_3 = squint_core.filterv((function (p__16) {
const vec___4_7 = p__16;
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

}), squint_core.mapv((function (p__17) {
const vec___22_25 = p__17;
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

}), squint_core.get(a, "ok"), squint_core.get(b, "ok")), "begins": squint_core.mapv((function (x, y) {
return squint_core.mapv((function (p, q) {
if (squint_core.truth_(p)) {
return q} else {
return p};

}), x, y);

}), squint_core.get(a, "begins"), squint_core.get(b, "begins")), "needs": squint_core.mapv((function (x, y) {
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
var LEANS = ({"both": 7, "first": 1, "second": 0.03});
var lean = function (chord, notes) {
const has_1 = (function (pc) {
return squint_core.get(chord, "pcs").includes(pc);

});
if (squint_core.every_QMARK_(has_1, notes)) {
return "both"} else {
if (squint_core.truth_(has_1(squint_core.nth(notes, 0)))) {
return "first"} else {
if (squint_core.truth_(has_1(notes.at(-1)))) {
return "second"} else {
return null}}};

};
var preparing = function (cs, wish) {
return function (x, from, c) {
if ((wish == null)) {
return true} else {
if ((from === c)) {
return squint_core.get(wish, "ok")[x][c]} else {
const and_1_2 = squint_core.get(wish, "begins")[x][c];
if (squint_core.truth_(and_1_2)) {
const l_3 = squint_core.get(wish, "needs")[x][c];
if ((l_3 < 0)) {
return true} else {
return !(squint_core.get(squint_core.nth(cs, from), "letters")[l_3] == null)};
} else {
return and_1_2};
}};

};

};
var rhythm_of = function (rhythm, end) {
return function (x) {
if ((x === end)) {
return 1} else {
if ((rhythm == null)) {
return 1} else {
return squint_core.nth(rhythm, x)}};

};

};
var asked = function (q) {
const map___1_3 = q;
const map___1_4 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___1_3))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___1_3))) ? (map___1_3) : (squint_core.seq_to_map_for_destructuring(map___1_3)))) : (map___1_3));
const pcs_5 = squint_core.get(map___1_4, "pcs");
const key_6 = squint_core.get(map___1_4, "key");
const cs_7 = squint_core.get(map___1_4, "chords");
const last_len_8 = squint_core.get(map___1_4, "last");
const wish_9 = squint_core.get(map___1_4, "wish");
const close_10 = squint_core.get(map___1_4, "close");
const settled_11 = squint_core.get(map___1_4, "settled");
const from_12 = squint_core.get(map___1_4, "from");
const rhythm_13 = squint_core.get(map___1_4, "rhythm");
const pins_14 = (() => {
const or_15_16 = squint_core.get(q, "pins");
if (squint_core.truth_(or_15_16)) {
return or_15_16} else {
return ({})};

})();
const inside_17 = (() => {
const or_18_19 = squint_core.get(q, "inside");
if (squint_core.truth_(or_18_19)) {
return or_18_19} else {
return []};

})();
const leans_20 = (() => {
const or_21_22 = squint_core.get(q, "leans");
if (squint_core.truth_(or_21_22)) {
return or_21_22} else {
return ({})};

})();
const T_23 = squint_core.count(pcs_5);
const C_24 = squint_core.count(cs_7);
const end_25 = (T_23 - last_len_8);
const at_26 = (function (id) {
return cs_7.findIndex((function (c) {
return (squint_core.get(c, "id") === id);

}));

});
const final$_27 = at_26(squint_core.get(close_10, "last"));
const before_28 = at_26(squint_core.get(close_10, "before"));
const within_29 = (function (c) {
const name_30 = (function (id) {
if (squint_core.truth_(squint_core.get(c, "own"))) {
return `${squint_core.get(c, "of")??''}${"."}${id??''}`} else {
return id};

});
const m_31 = squint_core.filterv((function (p__18) {
const vec___32_35 = p__18;
const id_36 = squint_core.nth(vec___32_35, 0, null);
const __37 = squint_core.nth(vec___32_35, 1, null);
return follows_QMARK_(c, squint_core.nth(cs_7, at_26(name_30(id_36))));

}), Object.entries((() => {
const or_42_43 = squint_core.get(squint_core.get(squint_core.get(steps, (() => {
const or_38_39 = squint_core.get(c, "mode");
if (squint_core.truth_(or_38_39)) {
return or_38_39} else {
return squint_core.get(key_6, "mode")};

})()), "steps"), (() => {
const or_40_41 = squint_core.get(c, "own");
if (squint_core.truth_(or_40_41)) {
return or_40_41} else {
return squint_core.get(c, "id")};

})());
if (squint_core.truth_(or_42_43)) {
return or_42_43} else {
return ({})};

})()));
const all_44 = squint_core.reduce(squint_core._PLUS_, 0, squint_core.map((function (e) {
return squint_core.nth(e, 1);

}), m_31));
return squint_core.mapv((function (p__19) {
const vec___45_48 = p__19;
const id_49 = squint_core.nth(vec___45_48, 0, null);
const n_50 = squint_core.nth(vec___45_48, 1, null);
return [at_26(name_30(id_49)), (n_50 / all_44)];

}), m_31);

});
const old_QMARK__51 = (function (c) {
if (!(from_12 == null)) {
return (squint_core.get(c, "of") === squint_core.get(from_12, "name"))} else {
return false};

});
const out_52 = squint_core.mapv((function (c) {
const d_53 = ((squint_core.truth_(old_QMARK__51(c))) ? (door(cs_7, c, key_6)) : (null));
if (squint_core.truth_(d_53)) {
return squint_core.vec(squint_core.concat(within_29(c), within_29(d_53)))} else {
return within_29(c)};

}), cs_7);
const wished_54 = (function (x, c) {
if ((wish_9 == null)) {
return true} else {
const or_55_56 = squint_core.nth(squint_core.nth(squint_core.get(wish_9, "ok"), x), c);
if (squint_core.truth_(or_55_56)) {
return or_55_56} else {
return squint_core.nth(squint_core.nth(squint_core.get(wish_9, "begins"), x), c)};
};

});
const out_57 = ((squint_core.truth_((((before_28 < 0)) || (((squint_core.not(settled_11)) || (squint_core.some((function (e) {
return (squint_core.nth(e, 0) === final$_27);

}), squint_core.nth(out_52, before_28)))))))) ? (out_52) : (squint_core.assoc(out_52, before_28, squint_core.conj(squint_core.nth(out_52, before_28), [final$_27, 1]))));
const fits_58 = squint_core.mapv((function (x) {
return squint_core.mapv((function (c) {
return Boolean((() => {
const and_62_63 = (() => {
const temp__23135__auto___59 = squint_core.nth(inside_17, x, null);
if (squint_core.truth_(temp__23135__auto___59)) {
const notes_60 = temp__23135__auto___59;
const l_61 = lean(squint_core.nth(cs_7, c), notes_60);
if (squint_core.truth_(l_61)) {
if ((leans_20[x] == null)) {
return true} else {
return (leans_20[x] === l_61)}} else {
return l_61};
} else {
return squint_core.get(squint_core.nth(cs_7, c), "pcs").includes(squint_core.nth(pcs_5, x))};

})();
if (squint_core.truth_(and_62_63)) {
const and_64_65 = wished_54(x, c);
if (squint_core.truth_(and_64_65)) {
if ((((pins_14[x] == null)) || ((pins_14[x] === squint_core.get(squint_core.nth(cs_7, c), "id"))))) {
if ((((x < end_25)) || ((c === final$_27)))) {
if (!(x === (end_25 - 1))) {
return true} else {
return (c === before_28)}} else {
return false}} else {
return false}} else {
return and_64_65};
} else {
return and_62_63};

})());

}), squint_core.range(C_24));

}), squint_core.range(T_23));
const prepared_66 = preparing(cs_7, wish_9);
const may_67 = rhythm_of(rhythm_13, end_25);
const begins_68 = (function (c) {
const starts_69 = squint_core.get(squint_core.get(steps, (() => {
const or_70_71 = squint_core.get(c, "mode");
if (squint_core.truth_(or_70_71)) {
return or_70_71} else {
return squint_core.get(key_6, "mode")};

})()), "starts");
return (((squint_core.truth_(old_QMARK__51(c))) ? (TURN) : (1)) * ((() => {
const or_74_75 = squint_core.get(starts_69, (() => {
const or_72_73 = squint_core.get(c, "own");
if (squint_core.truth_(or_72_73)) {
return or_72_73} else {
return squint_core.get(c, "id")};

})());
if (squint_core.truth_(or_74_75)) {
return or_74_75} else {
return 0};

})() / squint_core.reduce(squint_core._PLUS_, 0, Object.values(starts_69))));

});
return ({"T": T_23, "C": C_24, "weighs": squint_core.mapv((function (x) {
const temp__23135__auto___76 = squint_core.nth(inside_17, x, null);
if (squint_core.truth_(temp__23135__auto___76)) {
const notes_77 = temp__23135__auto___76;
return squint_core.mapv((function (c) {
const or_80_81 = squint_core.get(LEANS, (() => {
const or_78_79 = lean(c, notes_77);
if (squint_core.truth_(or_78_79)) {
return or_78_79} else {
return "none"};

})());
if (squint_core.truth_(or_80_81)) {
return or_80_81} else {
return 0};

}), cs_7);
} else {
return null};

}), squint_core.range(T_23)), "fits": fits_58, "out": out_57, "may": may_67, "prepared": prepared_66, "chords": cs_7, "first": squint_core.mapv((function (c, i) {
if (squint_core.truth_(((squint_core.truth_(wish_9)) ? (squint_core.not(squint_core.nth(squint_core.nth(squint_core.get(wish_9, "begins"), 0), i))) : (wish_9)))) {
return 0} else {
return begins_68(c)};

}), cs_7, squint_core.range(C_24)), "end": end_25, "shares": squint_core.mapv(begins_68, cs_7)});

};
var asked_again = function (A, q) {
const map___1_5 = q;
const map___1_6 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___1_5))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___1_5))) ? (map___1_5) : (squint_core.seq_to_map_for_destructuring(map___1_5)))) : (map___1_5));
const wish_7 = squint_core.get(map___1_6, "wish");
const rhythm_8 = squint_core.get(map___1_6, "rhythm");
const map___3_9 = A;
const map___3_10 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___3_9))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___3_9))) ? (map___3_9) : (squint_core.seq_to_map_for_destructuring(map___3_9)))) : (map___3_9));
const chords_11 = squint_core.get(map___3_10, "chords");
const end_12 = squint_core.get(map___3_10, "end");
const shares_13 = squint_core.get(map___3_10, "shares");
const fits_14 = squint_core.get(map___3_10, "fits");
return squint_core.assoc(A, "prepared", preparing(chords_11, wish_7), "may", rhythm_of(rhythm_8, end_12), "fits", (function (x, c) {
const and_15_16 = fits_14[x][c];
if (squint_core.truth_(and_15_16)) {
if ((wish_7 == null)) {
return true} else {
const or_17_18 = squint_core.get(wish_7, "ok")[x][c];
if (squint_core.truth_(or_17_18)) {
return or_17_18} else {
return squint_core.get(wish_7, "begins")[x][c]};
}} else {
return and_15_16};

}), "first", squint_core.mapv((function (p, i) {
if (squint_core.truth_(((squint_core.truth_(wish_7)) ? (squint_core.not(squint_core.nth(squint_core.nth(squint_core.get(wish_7, "begins"), 0), i))) : (wish_7)))) {
return 0} else {
return p};

}), shares_13, squint_core.range(squint_core.count(shares_13))));

};
var counts_back = function (p__20, fit_QMARK_, x, nxt) {
const map___1_3 = p__20;
const map___1_4 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___1_3))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___1_3))) ? (map___1_3) : (squint_core.seq_to_map_for_destructuring(map___1_3)))) : (map___1_3));
const C_5 = squint_core.get(map___1_4, "C");
const out_6 = squint_core.get(map___1_4, "out");
const prepared_7 = squint_core.get(map___1_4, "prepared");
const may_8 = squint_core.get(map___1_4, "may");
const row_9 = (new Array(C_5));
const change_10 = (may_8((x + 1)) > 0);
for (let G__11 of squint_core.iterable(squint_core.range(C_5))) {
const c_12 = G__11;
if (squint_core.truth_(fit_QMARK_(x, c_12))) {
const n_13 = squint_core.volatile_BANG_((() => {
const or_18_19 = (() => {
const and_14_15 = nxt[c_12];
if (squint_core.truth_(and_14_15)) {
const and_16_17 = prepared_7((x + 1), c_12, c_12);
if (squint_core.truth_(and_16_17)) {
return nxt[c_12]} else {
return and_16_17};
} else {
return and_14_15};

})();
if (squint_core.truth_(or_18_19)) {
return or_18_19} else {
return 0};

})());
if (change_10) {
for (let G__20 of squint_core.iterable(out_6[c_12])) {
const e_21 = G__20;
const j_22 = e_21[0];
const g_23 = nxt[j_22];
if (squint_core.truth_(((squint_core.truth_(g_23)) ? (prepared_7((x + 1), c_12, j_22)) : (g_23)))) {
squint_core.vreset_BANG_(n_13, (squint_core.deref(n_13) + g_23))}
}};
if ((squint_core.deref(n_13) > 0)) {
(row_9[c_12] = squint_core.deref(n_13))}}
};
return row_9;

};
var counted = function (q) {
const map___1_3 = asked(q);
const map___1_4 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___1_3))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___1_3))) ? (map___1_3) : (squint_core.seq_to_map_for_destructuring(map___1_3)))) : (map___1_3));
const A_5 = map___1_4;
const T_6 = squint_core.get(map___1_4, "T");
const C_7 = squint_core.get(map___1_4, "C");
const out_8 = squint_core.get(map___1_4, "out");
const prepared_9 = squint_core.get(map___1_4, "prepared");
const may_10 = squint_core.get(map___1_4, "may");
const first_11 = squint_core.get(map___1_4, "first");
const fits_12 = squint_core.get(map___1_4, "fits");
const fit_QMARK__13 = (function (x, c) {
return fits_12[x][c];

});
const B_14 = (new Array(T_6));
const F_15 = (new Array(T_6));
(B_14[(T_6 - 1)] = squint_core.mapv((function (ok) {
if (squint_core.truth_(ok)) {
return 1} else {
return null};

}), squint_core.nth(fits_12, (T_6 - 1))));
let x_16 = (T_6 - 2);
while(true){
if ((x_16 >= 0)) {
(B_14[x_16] = counts_back(A_5, fit_QMARK__13, x_16, B_14[(x_16 + 1)]));
let G__17 = (x_16 - 1);
x_16 = G__17;
continue;
};break;
}
;
(F_15[0] = squint_core.mapv((function (c) {
if (squint_core.truth_((() => {
const and_18_19 = fit_QMARK__13(0, c);
if (squint_core.truth_(and_18_19)) {
return (squint_core.nth(first_11, c) > 0)} else {
return and_18_19};

})())) {
return 1} else {
return null};

}), squint_core.range(C_7)));
for (let G__20 of squint_core.iterable(squint_core.range(1, T_6))) {
const x_21 = G__20;
const row_22 = (new Array(C_7));
const was_23 = F_15[(x_21 - 1)];
const change_24 = (may_10(x_21) > 0);
const to_25 = (function (c, j, g) {
if (squint_core.truth_((() => {
const and_26_27 = fit_QMARK__13(x_21, j);
if (squint_core.truth_(and_26_27)) {
return prepared_9(x_21, c, j)} else {
return and_26_27};

})())) {
return (row_22[j] = ((() => {
const or_28_29 = row_22[j];
if (squint_core.truth_(or_28_29)) {
return or_28_29} else {
return 0};

})() + g));
};

});
for (let G__30 of squint_core.iterable(squint_core.range(C_7))) {
const c_31 = G__30;
const g_32 = was_23[c_31];
if (squint_core.truth_(g_32)) {
to_25(c_31, c_31, g_32);
if (change_24) {
for (let G__33 of squint_core.iterable(out_8[c_31])) {
const e_34 = G__33;
to_25(c_31, e_34[0], g_32)
}}}
};
(F_15[x_21] = row_22)
};
return ({"A": A_5, "B": B_14, "F": F_15});

};
var tried = function (K, q, a, b) {
const map___1_5 = K;
const map___1_6 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___1_5))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___1_5))) ? (map___1_5) : (squint_core.seq_to_map_for_destructuring(map___1_5)))) : (map___1_5));
const A_7 = squint_core.get(map___1_6, "A");
const B_8 = squint_core.get(map___1_6, "B");
const F_9 = squint_core.get(map___1_6, "F");
const map___3_10 = A_7;
const map___3_11 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___3_10))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___3_10))) ? (map___3_10) : (squint_core.seq_to_map_for_destructuring(map___3_10)))) : (map___3_10));
const T_12 = squint_core.get(map___3_11, "T");
const C_13 = squint_core.get(map___3_11, "C");
const A2_14 = asked_again(A_7, q);
const fits_15 = squint_core.get(A2_14, "fits");
const fit_QMARK__16 = (function (x, c) {
return fits_15(x, c);

});
const start_17 = (() => {
let x_18 = (b - 1);
let row_19 = (((b === T_12)) ? (null) : (B_8[b]));
while(true){
if ((row_19 == null)) {
let G__20 = (T_12 - 2);
let G__21 = squint_core.mapv((function (c) {
if (squint_core.truth_(fit_QMARK__16((T_12 - 1), c))) {
return 1} else {
return null};

}), squint_core.range(C_13));
x_18 = G__20;
row_19 = G__21;
continue;
} else {
if ((x_18 < a)) {
return row_19} else {
let G__22 = (x_18 - 1);
let G__23 = counts_back(A2_14, fit_QMARK__16, x_18, row_19);
x_18 = G__22;
row_19 = G__23;
continue;
}};
;break;
}

})();
if ((a === 0)) {
return squint_core.reduce(squint_core._PLUS_, 0, squint_core.map((function (c) {
if ((squint_core.nth(squint_core.get(A2_14, "first"), c) > 0)) {
const or_24_25 = start_17[c];
if (squint_core.truth_(or_24_25)) {
return or_24_25} else {
return 0};
} else {
return 0};

}), squint_core.range(C_13)))} else {
const into_it_26 = counts_back(A2_14, (function (_, c) {
return !(F_9[(a - 1)][c] == null);

}), (a - 1), start_17);
return squint_core.reduce(squint_core._PLUS_, 0, squint_core.map((function (c) {
return ((() => {
const or_27_28 = F_9[(a - 1)][c];
if (squint_core.truth_(or_27_28)) {
return or_27_28} else {
return 0};

})() * (() => {
const or_29_30 = into_it_26[c];
if (squint_core.truth_(or_29_30)) {
return or_29_30} else {
return 0};

})());

}), squint_core.range(C_13)));
};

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
const weighs_12 = squint_core.get(map___1_4, "weighs");
const weigh_13 = (function (x, c) {
const w_14 = squint_core.nth(weighs_12, x);
if (squint_core.truth_(w_14)) {
return squint_core.nth(w_14, c)} else {
return 1};

});
const make_15 = (function () {
return squint_core.mapv((function (_) {
return (new Array(C_6));

}), squint_core.range(T_5));

});
const B_16 = make_15();
const F_17 = make_15();
for (let G__18 of squint_core.iterable(squint_core.range(C_6))) {
const c_19 = G__18;
if (squint_core.truth_(squint_core.nth(squint_core.nth(fits_8, (T_5 - 1)), c_19))) {
(squint_core.nth(B_16, (T_5 - 1))[c_19] = [1, weigh_13((T_5 - 1), c_19)])}
};
let x_20 = (T_5 - 2);
while(true){
if ((x_20 >= 0)) {
for (let G__21 of squint_core.iterable(squint_core.range(C_6))) {
const c_22 = G__21;
if (squint_core.truth_(squint_core.nth(squint_core.nth(fits_8, x_20), c_22))) {
const r_23 = [0, 0];
const nxt_24 = squint_core.nth(B_16, (x_20 + 1));
const held_25 = nxt_24[c_22];
if (squint_core.truth_(((squint_core.truth_(held_25)) ? (prepared_9((x_20 + 1), c_22, c_22)) : (held_25)))) {
(r_23[0] = squint_core.nth(held_25, 0));
(r_23[1] = squint_core.nth(held_25, 1))};
if ((may_10((x_20 + 1)) > 0)) {
for (let G__26 of squint_core.iterable(squint_core.nth(out_7, c_22))) {
const vec___27_30 = G__26;
const j_31 = squint_core.nth(vec___27_30, 0, null);
const p0_32 = squint_core.nth(vec___27_30, 1, null);
const g_33 = nxt_24[j_31];
const p_34 = (p0_32 * may_10((x_20 + 1)));
if (squint_core.truth_(((squint_core.truth_(g_33)) ? (prepared_9((x_20 + 1), c_22, j_31)) : (g_33)))) {
(r_23[0] = (squint_core.nth(r_23, 0) + squint_core.nth(g_33, 0)));
(r_23[1] = (squint_core.nth(r_23, 1) + (p_34 * squint_core.nth(g_33, 1))))}
}};
if ((squint_core.nth(r_23, 0) > 0)) {
(squint_core.nth(B_16, x_20)[c_22] = [squint_core.nth(r_23, 0), (weigh_13(x_20, c_22) * squint_core.nth(r_23, 1))])}}
};
let G__35 = (x_20 - 1);
x_20 = G__35;
continue;
};break;
}
;
const firsts_36 = squint_core.filterv((function (c) {
const and_37_38 = squint_core.nth(B_16, 0)[c];
if (squint_core.truth_(and_37_38)) {
return (squint_core.nth(first_11, c) > 0)} else {
return and_37_38};

}), squint_core.range(C_6));
const n_39 = squint_core.reduce(squint_core._PLUS_, 0, squint_core.map((function (c) {
return squint_core.nth(squint_core.nth(B_16, 0)[c], 0);

}), firsts_36));
if (squint_core.truth_(brief)) {
return ({"count": n_39})} else {
const mass_40 = squint_core.reduce(squint_core._PLUS_, 0, squint_core.map((function (c) {
return (squint_core.nth(first_11, c) * squint_core.nth(squint_core.nth(B_16, 0)[c], 1));

}), firsts_36));
for (let G__41 of squint_core.iterable(firsts_36)) {
const c_42 = G__41;
(squint_core.nth(F_17, 0)[c_42] = [1, squint_core.nth(first_11, c_42)])
};
for (let G__43 of squint_core.iterable(squint_core.range(1, T_5))) {
const x_44 = G__43;
for (let G__45 of squint_core.iterable(squint_core.range(C_6))) {
const c_46 = G__45;
const g_47 = squint_core.nth(F_17, (x_44 - 1))[c_46];
if (squint_core.truth_(g_47)) {
const g_48 = [squint_core.nth(g_47, 0), (weigh_13((x_44 - 1), c_46) * squint_core.nth(g_47, 1))];
const to_49 = (function (j, p) {
if (squint_core.truth_((() => {
const and_50_51 = squint_core.nth(B_16, x_44)[j];
if (squint_core.truth_(and_50_51)) {
return prepared_9(x_44, c_46, j)} else {
return and_50_51};

})())) {
const r_52 = (() => {
const or_53_54 = squint_core.nth(F_17, x_44)[j];
if (squint_core.truth_(or_53_54)) {
return or_53_54} else {
return [0, 0]};

})();
return (squint_core.nth(F_17, x_44)[j] = [(squint_core.nth(r_52, 0) + squint_core.nth(g_48, 0)), (squint_core.nth(r_52, 1) + (p * squint_core.nth(g_48, 1)))]);
};

});
to_49(c_46, 1);
if ((may_10(x_44) > 0)) {
for (let G__55 of squint_core.iterable(squint_core.nth(out_7, c_46))) {
const vec___56_59 = G__55;
const j_60 = squint_core.nth(vec___56_59, 0, null);
const p_61 = squint_core.nth(vec___56_59, 1, null);
to_49(j_60, (p_61 * may_10(x_44)))
}}}
}
};
return ({"count": n_39, "mass": mass_40, "through": squint_core.mapv((function (x) {
return squint_core.vec(squint_core.sort_by((function (a) {
return (-(squint_core.get(a, "mass")));

}), squint_core.keep((function (c) {
const f_62 = squint_core.nth(F_17, x)[c];
const b_63 = squint_core.nth(B_16, x)[c];
if (squint_core.truth_(((squint_core.truth_(f_62)) ? (b_63) : (f_62)))) {
return ({"id": squint_core.get(squint_core.nth(squint_core.get(q, "chords"), c), "id"), "count": (squint_core.nth(f_62, 0) * squint_core.nth(b_63, 0)), "mass": ((squint_core.nth(f_62, 1) * squint_core.nth(b_63, 1)) / mass_40)});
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
const weighs_11 = squint_core.get(map___1_4, "weighs");
const first_share_12 = squint_core.get(map___1_4, "first");
const weigh_13 = (function (x, c) {
const w_14 = squint_core.nth(weighs_11, x);
if (squint_core.truth_(w_14)) {
return squint_core.nth(w_14, c)} else {
return 1};

});
const G_15 = squint_core.mapv((function (_) {
return squint_core.mapv((function (_) {
return (new Array(C_6));

}), squint_core.range(T_5));

}), squint_core.range(T_5));
let x_16 = (T_5 - 1);
while(true){
if ((x_16 >= 0)) {
for (let G__17 of squint_core.iterable(squint_core.range(0, (T_5 - x_16)))) {
const k_18 = G__17;
for (let G__19 of squint_core.iterable(squint_core.range(C_6))) {
const c_20 = G__19;
if (squint_core.truth_(squint_core.nth(squint_core.nth(fits_8, x_16), c_20))) {
if ((x_16 === (T_5 - 1))) {
(squint_core.nth(squint_core.nth(G_15, x_16), 0)[c_20] = [1, weigh_13(x_16, c_20), weigh_13(x_16, c_20)])} else {
const r_21 = [0, 0, 0];
const nxt_22 = squint_core.nth(G_15, (x_16 + 1));
const held_23 = squint_core.nth(nxt_22, k_18)[c_20];
if (squint_core.truth_(((squint_core.truth_(held_23)) ? (prepared_9((x_16 + 1), c_20, c_20)) : (held_23)))) {
(r_21[0] = squint_core.nth(held_23, 0));
(r_21[1] = squint_core.nth(held_23, 1));
(r_21[2] = squint_core.nth(held_23, 2))};
if ((((k_18 > 0)) && ((may_10((x_16 + 1)) > 0)))) {
for (let G__24 of squint_core.iterable(squint_core.nth(out_7, c_20))) {
const vec___25_28 = G__24;
const j_29 = squint_core.nth(vec___25_28, 0, null);
const p0_30 = squint_core.nth(vec___25_28, 1, null);
const g_31 = squint_core.nth(nxt_22, (k_18 - 1))[j_29];
const p_32 = (p0_30 * may_10((x_16 + 1)));
if (squint_core.truth_(((squint_core.truth_(g_31)) ? (prepared_9((x_16 + 1), c_20, j_29)) : (g_31)))) {
(r_21[0] = (squint_core.nth(r_21, 0) + squint_core.nth(g_31, 0)));
(r_21[1] = (squint_core.nth(r_21, 1) + (p_32 * squint_core.nth(g_31, 1))));
(r_21[2] = Math.max(squint_core.nth(r_21, 2), (p_32 * squint_core.nth(g_31, 2))))}
}};
if ((squint_core.nth(r_21, 0) > 0)) {
(squint_core.nth(squint_core.nth(G_15, x_16), k_18)[c_20] = [squint_core.nth(r_21, 0), (weigh_13(x_16, c_20) * squint_core.nth(r_21, 1)), (weigh_13(x_16, c_20) * squint_core.nth(r_21, 2))])}}}
}
};
let G__33 = (x_16 - 1);
x_16 = G__33;
continue;
};break;
}
;
const numbers_34 = squint_core.filterv((function (x) {
return (squint_core.get(x, "count") > 0);

}), squint_core.mapv((function (k) {
return ({"number": (k + 1), "count": squint_core.reduce(squint_core._PLUS_, 0, squint_core.map((function (c) {
const g_35 = squint_core.nth(squint_core.nth(G_15, 0), k)[c];
if (squint_core.truth_(((squint_core.truth_(g_35)) ? ((squint_core.nth(first_share_12, c) > 0)) : (g_35)))) {
return squint_core.nth(g_35, 0)} else {
return 0};

}), squint_core.range(C_6)))});

}), squint_core.range(T_5)));
return ({"q": q, "numbers": numbers_34, "T": T_5, "C": C_6, "total": squint_core.reduce(squint_core._PLUS_, 0, squint_core.map("count", numbers_34)), "G": G_15, "out": out_7, "may": may_10, "prepared": prepared_9, "first": first_share_12});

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
const opts_29 = squint_core.vec(squint_core.concat(((squint_core.truth_(((squint_core.truth_(k_25)) ? ((((k_25 > 0)) && ((may_9(x_23) > 0)))) : (k_25)))) ? (squint_core.keep((function (p__21) {
const vec___30_33 = p__21;
const j_34 = squint_core.nth(vec___30_33, 0, null);
const p_35 = squint_core.nth(vec___30_33, 1, null);
const g_36 = squint_core.nth(nxt_27, (k_25 - 1))[j_34];
if (squint_core.truth_(((squint_core.truth_(g_36)) ? (prepared_8(x_23, c_24, j_34)) : (g_36)))) {
return [j_34, (k_25 - 1), (p_35 * may_9(x_23) * squint_core.nth(g_36, share_11))];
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
return own(id).replace("-dorian", "").replace("vii", "vii°");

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
(had_10["len"] = (squint_core.get(had_10, "len") + 1))} else {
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
out_2.push(({"slot": x_8, "len": 1, "id": id_9, "label": label(id_9), "place": ((squint_core.truth_(led_14)) ? (({"in": led_14, "as": squint_core.get(c_11, "place")})) : (({"in": squint_core.get(c_11, "place")}))), "door": false, "broken": null}))}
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

export { random, chords_in, steps, LEANS, key_named, TURN, label, spans, going_back, lean, door, both, counted, own, tried, chords, follows_QMARK_, way, stand, accidental, letter, world, closes }

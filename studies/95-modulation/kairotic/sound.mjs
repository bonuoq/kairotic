// SPDX-License-Identifier: MPL-2.0
// GENERATED from engine/sound.cljc by Squint 0.16.220 (tools/compile.mjs): do not edit; edit the .cljc and compile again.
import * as squint_core from './squint-core.mjs';
import * as t from '../../89-elaboration/kairotic/tonal.mjs';
import * as w from './ways.mjs';
var tones = function (c) {
const vec___1_4 = w.chord_parts(c);
const f_5 = squint_core.nth(vec___1_4, 0, null);
const q_6 = squint_core.nth(vec___1_4, 1, null);
return squint_core.mapv((function (_PERCENT_1) {
return (f_5 + _PERCENT_1);

}), ({"M": [0, 4, 1], "m": [0, -3, 1], "d": [0, -3, -6], "s": [0, 4, 1, -2], "g": [0, 4, 1, 10], "o": [0, -3, -6, -9], "+": [0, 4, 8]})[q_6]);

};
var to_six_four = (new Set (["Ger", "Ger-passing", "VI+", "vii7/V"]));
var enharmonic_QMARK_ = function (p) {
const and_1_2 = squint_core.get(p, "as");
if (squint_core.truth_(and_1_2)) {
return w.chromatic_QMARK_(w.node_of(squint_core.get(p, "in")))} else {
return and_1_2};

};
var written_again = function (f, ts) {
return squint_core.first(squint_core.filterv((function (_PERCENT_1) {
return (t.fifths_pc(_PERCENT_1) === t.fifths_pc(f));

}), ts));

};
var resolves = function (k, d) {
const o_1 = squint_core.get(k, "tonic");
const G__1_2 = d;
switch (G__1_2) {case "V7":
return [[(o_1 - 1), [-1, -2]], [(o_1 + 5), [1, -4]]];

break;
case "vii7":
return [[(o_1 - 4), [-1]], [(o_1 + 5), [1, 0]]];

break;
case "Ger":
return [[(o_1 + 6), [1]], [(o_1 - 4), [-1]]];

break;
case "Ger-passing":
return [[(o_1 + 6), [1]], [(o_1 - 4), [-1]]];

break;
case "vii7/V":
return [[(o_1 + 6), [1, 0]]];

break;
case "VI+":
return [[(o_1 - 4), [-1]]];

break;
};

};
var last_reading = function (p) {
const or_1_2 = squint_core.get(p, "as");
if (squint_core.truth_(or_1_2)) {
return or_1_2} else {
return squint_core.get(p, "in")};

};
var state = function (p__2) {
const vec___1_4 = p__2;
const k_5 = squint_core.nth(vec___1_4, 0, null);
const d_6 = squint_core.nth(vec___1_4, 1, null);
return `${squint_core.get(w.read_name(k_5), "mode")??''}${" "}${d_6??''}`;

};
var bass_habits = function (examples) {
const out_1 = ({"figures": ({}), "compound": ({}), "simple": ({})});
const add_2 = (function (m, k, n) {
return (m[k] = (n + (() => {
const or_3_4 = m[k];
if (squint_core.truth_(or_3_4)) {
return or_3_4} else {
return 0};

})()));

});
for (let G__5 of squint_core.iterable(examples)) {
const e_6 = G__5;
const n_7 = (((w.number_of(e_6) === squint_core.get(e_6, "id"))) ? (1) : (0.5));
const cs_8 = squint_core.get(e_6, "chords");
const before_9 = (() => {
let i_10 = (squint_core.count(cs_8) - 1);
while(true){
if ((i_10 < 0)) {
return null} else {
if (squint_core.contains_QMARK_((new Set (["V", "vii"])), squint_core.nth(last_reading(squint_core.nth(cs_8, i_10)), 1))) {
let j_11 = i_10;
while(true){
if ((j_11 < 0)) {
return null} else {
if (squint_core.contains_QMARK_((new Set (["V", "vii"])), squint_core.nth(last_reading(squint_core.nth(cs_8, j_11)), 1))) {
let G__12 = (j_11 - 1);
j_11 = G__12;
continue;
} else {
return squint_core.nth(last_reading(squint_core.nth(cs_8, j_11)), 1)}};
;break;
}
} else {
let G__13 = (i_10 - 1);
i_10 = G__13;
continue;
}};
;break;
}

})();
if (squint_core.truth_(before_9)) {
add_2((((squint_core.get(squint_core.get(e_6, "cadence"), "form") === "compound")) ? (out_1["compound"]) : (out_1["simple"])), before_9, n_7)};
for (let G__14 of squint_core.iterable(squint_core.range(1, squint_core.count(cs_8)))) {
const i_15 = G__14;
const c_16 = squint_core.nth(cs_8, i_15);
const f_17 = squint_core.get(c_16, "figure");
const s_18 = state(last_reading(c_16));
const nxt_19 = ((((i_15 + 1) < squint_core.count(cs_8))) ? (squint_core.nth(cs_8, (i_15 + 1))) : (null));
const chord_20 = (function (c) {
return w.chord_of(w.read_name(squint_core.nth(squint_core.get(c, "in"), 0)), squint_core.nth(squint_core.get(c, "in"), 1));

});
const again_QMARK__21 = ((squint_core.truth_(nxt_19)) ? ((chord_20(nxt_19) === chord_20(c_16))) : (nxt_19));
if (squint_core.truth_(((squint_core.truth_(again_QMARK__21)) ? (again_QMARK__21) : ((((f_17 === "6/4")) || ((f_17 === "4/3"))))))) {
} else {
if (squint_core.truth_(out_1["figures"][s_18])) {
} else {
(out_1["figures"][s_18] = ({"root": 0, "six": 0}))};
add_2(out_1["figures"][s_18], ((squint_core.contains_QMARK_((new Set (["6", "6/5"])), f_17)) ? ("six") : ("root")), n_7)}
}
};
return out_1;

};
var bass_trace = function (BH, places, pins) {
const pins_1 = ((squint_core.truth_(pins)) ? (pins) : (({})));
const n_2 = squint_core.count(places);
const entry_3 = (function (id, label, opts, chosen, by, why) {
return ({"step": "bass", "place": ({"id": id, "label": label}), "chosen": chosen, "by": by, "why": why, "remain": squint_core.count(opts), "refused": [], "alternatives": squint_core.mapv((function (p__3) {
const vec___4_7 = p__3;
const o_8 = squint_core.nth(vec___4_7, 0, null);
const words_9 = squint_core.nth(vec___4_7, 1, null);
const k_10 = squint_core.nth(vec___4_7, 2, null);
const all_11 = squint_core.nth(vec___4_7, 3, null);
return ({"id": o_8, "label": words_9, "topos": null, "claims": [({"claim": "modulation/bass", "rule": "habit/figure", "by": "engine", "at": [["chord", id]], "odds": k_10, "why": `${words_9??''}${": "}${k_10??''}${" of "}${all_11??''}${" times in Reger"}`})]});

}), opts)});

});
const chords_12 = squint_core.mapv((function (i) {
const p_13 = squint_core.nth(places, i);
const id_14 = `${(i + 1)}`;
const h_15 = (() => {
const or_16_17 = squint_core.get(squint_core.get(BH, "figures"), state(last_reading(p_13)));
if (squint_core.truth_(or_16_17)) {
return or_16_17} else {
return ({"root": 0, "six": 0})};

})();
const all_18 = (squint_core.get(h_15, "root") + squint_core.get(h_15, "six"));
const end_QMARK__19 = (((i === 0)) || ((i === (n_2 - 1))));
const drawn_20 = enharmonic_QMARK_(p_13);
const opts_21 = ((squint_core.truth_(drawn_20)) ? ([["any", "the voices choose", 1, 1]]) : (((end_QMARK__19) ? ([["root", "root position", 1, 1]]) : ([["root", "root position", squint_core.get(h_15, "root"), all_18], ["six", "6th chord", squint_core.get(h_15, "six"), all_18]]))));
const pin_22 = pins_1[id_14];
const habit_23 = ((((!end_QMARK__19) && ((squint_core.get(h_15, "six") > squint_core.get(h_15, "root"))))) ? ("six") : ("root"));
const chosen_24 = ((squint_core.truth_(drawn_20)) ? ("any") : (((squint_core.truth_(((squint_core.truth_(pin_22)) ? (!end_QMARK__19) : (pin_22)))) ? (pin_22) : (habit_23))));
return entry_3(id_14, `${"bass of chord "}${id_14}`, opts_21, chosen_24, ((squint_core.truth_(((squint_core.truth_(pin_22)) ? (((!end_QMARK__19) && (squint_core.not(drawn_20)))) : (pin_22)))) ? ("musician") : ("engine")), ((squint_core.truth_(drawn_20)) ? ("a chord written twice: its bass is what the new reading asks, or what moves least") : (((end_QMARK__19) ? ("a way starts and ends on its tonic in root position") : (`${(((chosen_24 === "six")) ? ("6th chord") : ("root position"))??''}${": "}${squint_core.get(h_15, chosen_24)??''}${" of "}${all_18}${" times in Reger"}`)))));

}), squint_core.range(n_2));
const before_25 = (((n_2 > 2)) ? (squint_core.nth(last_reading(squint_core.nth(places, (n_2 - 3))), 1)) : (null));
const dom_26 = (((n_2 > 1)) ? (squint_core.nth(last_reading(squint_core.nth(places, (n_2 - 2))), 1)) : (null));
const c_27 = (() => {
const or_28_29 = squint_core.get(squint_core.get(BH, "compound"), before_25);
if (squint_core.truth_(or_28_29)) {
return or_28_29} else {
return 0};

})();
const s_30 = (() => {
const or_31_32 = squint_core.get(squint_core.get(BH, "simple"), before_25);
if (squint_core.truth_(or_31_32)) {
return or_31_32} else {
return 0};

})();
const pin_33 = pins_1["cadence"];
const chosen_34 = ((squint_core.truth_(pin_33)) ? (pin_33) : ((((c_27 > s_30)) ? ("compound") : ("simple"))));
if ((((dom_26 === "V")) && (squint_core.contains_QMARK_(to_six_four, before_25)))) {
return squint_core.conj(chords_12, entry_3("cadence", "the cadence", [["compound", "with the 6/4", 1, 1]], "compound", "engine", `${"with the 6/4: "}${w.degree_word("", before_25)??''}${" goes to it (IJzerman, chapter 9)"}`))} else {
if ((dom_26 === "V")) {
return squint_core.conj(chords_12, entry_3("cadence", "the cadence", [["compound", "with the 6/4", c_27, (c_27 + s_30)], ["simple", "without the 6/4", s_30, (c_27 + s_30)]], chosen_34, ((squint_core.truth_(pin_33)) ? ("musician") : ("engine")), `${(((chosen_34 === "compound")) ? ("with the 6/4: ") : ("without the 6/4: "))??''}${(((chosen_34 === "compound")) ? (c_27) : (s_30))??''}${" of "}${(c_27 + s_30)}${" times in Reger after "}${((squint_core.truth_(before_25)) ? (before_25) : ("nothing"))??''}`))} else {
return chords_12}};

};
var sonorities = function (places, entries, six_fours) {
const n_1 = squint_core.count(places);
const at_2 = squint_core.into(({}), squint_core.map((function (e) {
return [squint_core.get(squint_core.get(e, "place"), "id"), squint_core.get(e, "chosen")];

}), entries));
const out_3 = [];
for (let G__4 of squint_core.iterable(squint_core.range(n_1))) {
const i_5 = G__4;
const p_12 = squint_core.nth(places, i_5);
const vec___6_13 = last_reading(p_12);
const k_14 = squint_core.nth(vec___6_13, 0, null);
const d_15 = squint_core.nth(vec___6_13, 1, null);
const ch_16 = w.chord_of(w.read_name(k_14), d_15);
const ts_17 = tones(ch_16);
const key_18 = w.read_name(k_14);
const nxt_19 = ((((i_5 + 1) < n_1)) ? (squint_core.nth(places, (i_5 + 1))) : (null));
const leads_QMARK__20 = ((squint_core.truth_(nxt_19)) ? (((squint_core.contains_QMARK_((new Set (["V", "vii", "V7", "vii7"])), d_15)) && (((squint_core.contains_QMARK_((new Set (["I", "i"])), squint_core.nth(squint_core.get(nxt_19, "in"), 1))) && ((squint_core.nth(squint_core.get(nxt_19, "in"), 0) === k_14)))))) : (nxt_19));
const six_21 = (squint_core.get(at_2, `${(i_5 + 1)}`) === "six");
const vec___9_22 = squint_core.get(p_12, "in");
const k_in_23 = squint_core.nth(vec___9_22, 0, null);
const d_in_24 = squint_core.nth(vec___9_22, 1, null);
const before_25 = (((i_5 > 0)) ? (squint_core.nth(last_reading(squint_core.nth(places, (i_5 - 1))), 1)) : (null));
const turn_26 = enharmonic_QMARK_(p_12);
const here_27 = tones(w.chord_of(w.read_name(k_in_23), d_in_24));
const basses_28 = ((squint_core.truth_(turn_26)) ? (((squint_core.contains_QMARK_((new Set (["Ger", "V7"])), d_15)) ? ([squint_core.nth(ts_17, 0)]) : ((((d_15 === "VI+")) ? ([(squint_core.get(key_18, "tonic") - 4)]) : ((((d_15 === "vii7/V")) ? ((((squint_core.nth(squint_core.get(nxt_19, "in"), 1) === "Ger-passing")) ? ([(squint_core.get(key_18, "tonic") + 3)]) : ([(squint_core.get(key_18, "tonic") + 6), (squint_core.get(key_18, "tonic") + 3)]))) : (ts_17))))))) : ((((before_25 === "vii7")) ? ((((i_5 === (n_1 - 1))) ? ([squint_core.nth(ts_17, 0)]) : ([squint_core.nth(ts_17, 0), squint_core.nth(ts_17, 1)]))) : (null))));
const compound_29 = ((squint_core.truth_(six_fours)) ? (squint_core.contains_QMARK_(six_fours, i_5)) : ((((d_in_24 === "V")) && (((squint_core.contains_QMARK_(to_six_four, before_25)) || ((((i_5 === (n_1 - 2))) && ((squint_core.get(at_2, "cadence") === "compound")))))))));
if (squint_core.truth_(compound_29)) {
const q_30 = w.read_name(k_in_23);
const ts2_31 = tones(w.chord_of(q_30, (((squint_core.get(q_30, "mode") === "major")) ? ("I") : ("i"))));
out_3.push(({"chord-number": i_5, "tones": ts2_31, "basses": [squint_core.nth(ts2_31, 2)], "six-four": true, "lead": null}))};
out_3.push((() => {
const G__4_32 = ({"chord-number": i_5, "tones": ((squint_core.truth_(turn_26)) ? (here_27) : (ts_17)), "basses": ((squint_core.truth_(compound_29)) ? ([squint_core.nth(ts_17, 0)]) : (((squint_core.truth_(basses_28)) ? (basses_28) : (((six_21) ? ([squint_core.nth(ts_17, 1)]) : ([squint_core.nth(ts_17, 0)])))))), "six-four": false, "lead": ((squint_core.truth_(leads_QMARK__20)) ? ((squint_core.get(key_18, "tonic") + 5)) : (null)), "resolves": resolves(key_18, d_15)});
if (squint_core.truth_(turn_26)) {
return ({...G__4_32,["again"]:ts_17})} else {
return G__4_32};

})())
};
return out_3;

};
var ranges = [[60, 79], [55, 74], [48, 67], [40, 60]];
var pitches = function (f, p__5) {
const vec___1_4 = p__5;
const lo_5 = squint_core.nth(vec___1_4, 0, null);
const hi_6 = squint_core.nth(vec___1_4, 1, null);
return squint_core.filterv((function (_PERCENT_1) {
return (squint_core.mod(_PERCENT_1, 12) === t.fifths_pc(f));

}), squint_core.range(lo_5, (hi_6 + 1)));

};
var voicings = function (s) {
const ts_4 = squint_core.get(s, "tones");
const again_5 = squint_core.get(s, "again");
const note_6 = (function (f, r) {
const g_7 = ((squint_core.truth_(again_5)) ? (written_again(f, again_5)) : (null));
return squint_core.mapv((function (m) {
if (squint_core.truth_(again_5)) {
return [m, f, g_7]} else {
return [m, f]};

}), pitches(f, r));

});
const any_8 = (function (r) {
return squint_core.vec(squint_core.mapcat((function (f) {
return note_6(f, r);

}), ts_4));

});
const vec___1_9 = ranges;
const S_10 = squint_core.nth(vec___1_9, 0, null);
const A_11 = squint_core.nth(vec___1_9, 1, null);
const T_12 = squint_core.nth(vec___1_9, 2, null);
const B_13 = squint_core.nth(vec___1_9, 3, null);
const sops_14 = ((!(squint_core.get(s, "soprano") == null)) ? (squint_core.vec(squint_core.mapcat((function (f) {
return note_6(f, [squint_core.get(s, "soprano"), squint_core.get(s, "soprano")]);

}), ts_4))) : (any_8(S_10)));
const alts_15 = any_8(A_11);
const tens_16 = any_8(T_12);
const out_17 = [];
for (let G__18 of squint_core.iterable(squint_core.vec(squint_core.mapcat((function (f) {
return note_6(((squint_core.truth_(again_5)) ? (written_again(f, ts_4)) : (f)), B_13);

}), squint_core.get(s, "basses"))))) {
const b_19 = G__18;
for (let G__20 of squint_core.iterable(tens_16)) {
const tn_21 = G__20;
if ((squint_core.nth(tn_21, 0) >= squint_core.nth(b_19, 0))) {
for (let G__22 of squint_core.iterable(alts_15)) {
const a_23 = G__22;
if ((((squint_core.nth(a_23, 0) >= squint_core.nth(tn_21, 0))) && (((squint_core.nth(a_23, 0) - squint_core.nth(tn_21, 0)) <= 12)))) {
for (let G__24 of squint_core.iterable(sops_14)) {
const so_25 = G__24;
if ((((squint_core.nth(so_25, 0) >= squint_core.nth(a_23, 0))) && (((squint_core.nth(so_25, 0) - squint_core.nth(a_23, 0)) <= 12)))) {
const fs_26 = [squint_core.nth(so_25, 1), squint_core.nth(a_23, 1), squint_core.nth(tn_21, 1), squint_core.nth(b_19, 1)];
const n_27 = (function (f) {
return squint_core.count(squint_core.filterv((function (_PERCENT_1) {
return (_PERCENT_1 === f);

}), fs_26));

});
if (squint_core.truth_(((squint_core.every_QMARK_((function (f) {
if ((n_27(f) > 0)) {
return true} else {
return (f === squint_core.get(s, "spare"))};

}), ts_4)) && ((() => {
const and_28_29 = ((squint_core.truth_(again_5)) ? (again_5) : ((((squint_core.get(s, "lead") == null)) || ((n_27(squint_core.get(s, "lead")) === 1)))));
if (squint_core.truth_(and_28_29)) {
if (squint_core.not(squint_core.get(s, "six-four"))) {
return true} else {
return (n_27(squint_core.nth(squint_core.get(s, "basses"), 0)) === 2)}} else {
return and_28_29};

})())))) {
out_17.push([so_25, a_23, tn_21, b_19])}}
}}
}}
}
};
return out_17;

};
var semis = function (a, b) {
return Math.abs((b[0] - a[0]));

};
var leaves = function (a) {
if (!(a[2] == null)) {
return a[2]} else {
return a[1]};

};
var awkward_QMARK_ = function (a, b) {
const far_1 = Math.abs((b[1] - leaves(a)));
const d_2 = semis(a, b);
if ((far_1 >= 6)) {
if ((d_2 > 1)) {
return !(((far_1 === 10)) && ((d_2 === 2)))} else {
return false}} else {
return false};

};
var move_cost = function (x, y, lead, resolves, given) {
let i_1 = 0;
let c_2 = 0;
while(true){
if ((i_1 === 4)) {
return c_2} else {
const a_3 = x[i_1];
const b_4 = y[i_1];
const d_5 = semis(a_3, b_4);
const free_6 = ((squint_core.truth_(given)) ? ((i_1 === 0)) : (given));
const bad_7 = ((((squint_core.not(free_6)) && ((d_5 > (((i_1 === 3)) ? (12) : (9)))))) || ((((((i_1 === 0)) && (((!(lead == null)) && ((((leaves(a_3) === lead)) && (!((b_4[0] - a_3[0]) === 1)))))))) || ((() => {
const or_8_9 = ((squint_core.truth_(resolves)) ? (((squint_core.not(free_6)) && (squint_core.some((function (r) {
if ((squint_core.nth(r, 0) === leaves(a_3))) {
return squint_core.not(squint_core.nth(r, 1).includes((b_4[0] - a_3[0])))} else {
return false};

}), resolves)))) : (resolves));
if (squint_core.truth_(or_8_9)) {
return or_8_9} else {
let j_10 = (i_1 + 1);
while(true){
if ((j_10 === 4)) {
return false} else {
const p_11 = x[j_10];
const q_12 = y[j_10];
const u_13 = squint_core.mod((a_3[0] - p_11[0]), 12);
const v_14 = squint_core.mod((b_4[0] - q_12[0]), 12);
if ((((u_13 === v_14)) && ((((((u_13 === 0)) || ((u_13 === 7)))) && (((!(a_3[0] === b_4[0])) && (!(p_11[0] === q_12[0])))))))) {
return true} else {
let G__15 = (j_10 + 1);
j_10 = G__15;
continue;
};
};
;break;
}
};

})()))));
if (squint_core.truth_(bad_7)) {
return Infinity} else {
const crossed_16 = (() => {
let j_17 = 0;
let n_18 = 0;
while(true){
if ((j_17 === 4)) {
return n_18} else {
let G__19 = (j_17 + 1);
let G__20 = ((((!(j_17 === i_1)) && ((((Math.abs((y[j_17][1] - leaves(a_3))) === 7)) && (!(Math.abs((b_4[1] - leaves(a_3))) === 7)))))) ? ((n_18 + 1)) : (n_18));
j_17 = G__19;
n_18 = G__20;
continue;
};
;break;
}

})();
let G__21 = (i_1 + 1);
let G__22 = (c_2 + d_5 + ((squint_core.truth_(((squint_core.not(free_6)) && (awkward_QMARK_(a_3, b_4))))) ? (10000) : (0)) + (100 * crossed_16));
i_1 = G__21;
c_2 = G__22;
continue;
};
};
;break;
}
;

};
var voices = function (sons, top) {
const layers_1 = squint_core.vec(squint_core.map_indexed((function (i, s) {
const vs_2 = voicings(s);
if ((((i === 0)) && (!(top == null)))) {
return squint_core.filterv((function (_PERCENT_1) {
return (squint_core.nth(squint_core.nth(_PERCENT_1, 0), 1) === squint_core.nth(squint_core.get(s, "tones"), top));

}), vs_2)} else {
return vs_2};

}), sons));
const middle_3 = [69, 64, 57, 48];
const start_4 = squint_core.mapv((function (v) {
return squint_core.reduce(squint_core._PLUS_, 0, squint_core.map_indexed((function (i, m) {
return (0.5 * Math.abs((squint_core.nth(squint_core.nth(v, i), 0) - m)));

}), middle_3));

}), squint_core.nth(layers_1, 0));
let k_5 = 1;
let costs_6 = start_4;
let backs_7 = [];
while(true){
if ((k_5 < squint_core.count(layers_1))) {
const xs_8 = squint_core.nth(layers_1, (k_5 - 1));
const ys_9 = squint_core.nth(layers_1, k_5);
const lead_10 = squint_core.get(squint_core.nth(sons, (k_5 - 1)), "lead");
const must_11 = squint_core.get(squint_core.nth(sons, (k_5 - 1)), "resolves");
const back_12 = [];
const now_13 = [];
for (let G__14 of squint_core.iterable(ys_9)) {
const y_15 = G__14;
let i_16 = 0;
let best_17 = Infinity;
let from_18 = -1;
while(true){
if ((i_16 < squint_core.count(xs_8))) {
const c0_19 = costs_6[i_16];
if ((c0_19 < best_17)) {
const c_20 = (c0_19 + move_cost(xs_8[i_16], y_15, lead_10, must_11));
if ((c_20 < best_17)) {
let G__21 = (i_16 + 1);
let G__22 = c_20;
let G__23 = i_16;
i_16 = G__21;
best_17 = G__22;
from_18 = G__23;
continue;
} else {
let G__24 = (i_16 + 1);
let G__25 = best_17;
let G__26 = from_18;
i_16 = G__24;
best_17 = G__25;
from_18 = G__26;
continue;
}} else {
let G__27 = (i_16 + 1);
let G__28 = best_17;
let G__29 = from_18;
i_16 = G__27;
best_17 = G__28;
from_18 = G__29;
continue;
}} else {
now_13.push(best_17);
back_12.push(from_18)};break;
}

};
let G__30 = (k_5 + 1);
let G__31 = now_13;
let G__32 = squint_core.conj(backs_7, back_12);
k_5 = G__30;
costs_6 = G__31;
backs_7 = G__32;
continue;
} else {
const m_33 = squint_core.reduce(squint_core.min, Infinity, costs_6);
if ((m_33 < Infinity)) {
let k_34 = (squint_core.count(layers_1) - 1);
let i_35 = costs_6.indexOf(m_33);
let out_36 = [];
while(true){
out_36.unshift(squint_core.nth(squint_core.nth(layers_1, k_34), i_35));
if ((k_34 === 0)) {
return out_36} else {
let G__37 = (k_34 - 1);
let G__38 = squint_core.nth(squint_core.nth(backs_7, (k_34 - 1)), i_35);
let G__39 = out_36;
k_34 = G__37;
i_35 = G__38;
out_36 = G__39;
continue;
};
;break;
}
;
};
};
;break;
}
;

};
var written = function (p__6) {
const vec___1_4 = p__6;
const m_5 = squint_core.nth(vec___1_4, 0, null);
const f_6 = squint_core.nth(vec___1_4, 1, null);
const n_7 = t.fifths_name(f_6);
const sharps_8 = squint_core.count(n_7.slice(1).split("#"));
const flats_9 = squint_core.count(n_7.slice(1).split("b"));
const alter_10 = (sharps_8 - flats_9);
return ({"pname": n_7.slice(0, 1), "oct": (Math.floor(((m_5 - alter_10) / 12)) - 1), "accid": ({"-2": "ff", "-1": "f", "0": "n", "1": "s", "2": "x"})[`${alter_10}`]});

};
var mei = function (vs) {
const n_1 = squint_core.count(vs);
const per_2 = 4;
const out_3 = [];
const bars_4 = Math.ceil((n_1 / per_2));
for (let G__5 of squint_core.iterable(squint_core.range(bars_4))) {
const b_6 = G__5;
const beats_7 = squint_core.range((b_6 * per_2), Math.min(n_1, ((b_6 + 1) * per_2)));
const said_8 = (new Map());
const twice_QMARK__9 = (function (i) {
return !(squint_core.nth(squint_core.nth(squint_core.nth(vs, i), 0), 2, null) == null);

});
const named_10 = (function (i, v, b) {
const x_11 = squint_core.nth(squint_core.nth(vs, i), v);
return written((((b === "b")) ? ([squint_core.nth(x_11, 0), squint_core.nth(x_11, 2)]) : (x_11)));

});
const parts_12 = (function (i) {
if (squint_core.truth_(twice_QMARK__9(i))) {
return ["", "b"]} else {
return [""]};

});
const shown_13 = squint_core.into(({}), squint_core.mapcat((function (i) {
return squint_core.vec(squint_core.lazy((function* () {
for (let G__14 of squint_core.iterable(parts_12(i))) {
const b_15 = G__14;
for (let G__16 of squint_core.iterable([0, 1, 2, 3])) {
const v_17 = G__16;
yield (yield* (function* () {
const x_18 = named_10(i, v_17, b_15);
const k_19 = `${(((v_17 < 2)) ? (1) : (2))??''}${squint_core.get(x_18, "pname")??''}${squint_core.get(x_18, "oct")??''}`;
const now_20 = (yield* (function* () {
const or_21_22 = said_8.get(k_19);
if (squint_core.truth_(or_21_22)) {
return or_21_22} else {
return "n"};

})());
const show_QMARK__23 = !(now_20 === squint_core.get(x_18, "accid"));
said_8.set(k_19, squint_core.get(x_18, "accid"));
return [`${i??''}-${v_17??''}${b_15??''}`, squint_core.assoc(x_18, "show", show_QMARK__23)];

})());
}
}
return null;

})));

}), beats_7));
const layer_24 = (function (v) {
return `${"<layer n='"}${(((((v === 0)) || ((v === 2)))) ? (1) : (2))??''}${"'>"}${squint_core.vec(squint_core.lazy((function* () {
for (let G__25 of squint_core.iterable(beats_7)) {
const i_26 = G__25;
for (let G__27 of squint_core.iterable(parts_12(i_26))) {
const b_28 = G__27;
yield (yield* (function* () {
const x_29 = squint_core.get(shown_13, `${i_26??''}-${v??''}${b_28??''}`);
return `${"<note xml:id='n"}${i_26??''}-${v??''}${b_28??''}${"' dur='"}${((squint_core.truth_(twice_QMARK__9(i_26))) ? (4) : ((((i_26 === (n_1 - 1))) ? (1) : (2))))??''}${"'"}${((squint_core.truth_((yield* (function* () {
const and_30_31 = twice_QMARK__9(i_26);
if (squint_core.truth_(and_30_31)) {
return (squint_core.nth(squint_core.nth(squint_core.nth(vs, i_26), v), 1) === squint_core.nth(squint_core.nth(squint_core.nth(vs, i_26), v), 2))} else {
return and_30_31};

})()))) ? ((((b_28 === "")) ? (" tie='i'") : (" tie='t'"))) : (""))??''}${" pname='"}${squint_core.get(x_29, "pname")??''}${"' oct='"}${squint_core.get(x_29, "oct")??''}${"' stem.dir='"}${(((((v === 0)) || ((v === 2)))) ? ("up") : ("down"))??''}${"'"}${((squint_core.truth_(squint_core.get(x_29, "show"))) ? (`${" accid='"}${squint_core.get(x_29, "accid")??''}${"'"}`) : ((((squint_core.get(x_29, "accid") === "n")) ? ("") : (`${" accid.ges='"}${squint_core.get(x_29, "accid")??''}${"'"}`))))??''}${"/>"}`;

})());
}
}
return null;

}))).join("")??''}${"</layer>"}`;

});
out_3.push(`${"<measure n='"}${(b_6 + 1)}${"'"}${(((b_6 === (bars_4 - 1))) ? (" right='end'") : (" right='invis'"))??''}${"><staff n='1'>"}${layer_24(0)??''}${layer_24(1)??''}${"</staff><staff n='2'>"}${layer_24(2)??''}${layer_24(3)??''}${"</staff></measure>"}`)
};
return `${"<?xml version='1.0' encoding='UTF-8'?><mei xmlns='http://www.music-encoding.org/ns/mei' meiversion='5.0'><meiHead><fileDesc><titleStmt><title/></titleStmt><pubStmt/></fileDesc></meiHead><music><body><mdiv><score><scoreDef><staffGrp symbol='brace' bar.thru='true'><staffDef n='1' lines='5' clef.shape='G' clef.line='2'/><staffDef n='2' lines='5' clef.shape='F' clef.line='4'/></staffGrp></scoreDef><section>"}${out_3.join("")??''}${"</section></score></mdiv></body></music></mei>"}`;

};

export { voicings, voices, tones, move_cost, mei, bass_trace, ranges, written, bass_habits, sonorities }

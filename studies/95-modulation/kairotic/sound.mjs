// SPDX-License-Identifier: MPL-2.0
// GENERATED from engine/sound.cljc by Squint 0.16.220 (tools/compile.mjs): do not edit; edit the .cljc and compile again.
import * as squint_core from './squint-core.mjs';
import * as t from '../../89-elaboration/kairotic/tonal.mjs';
import * as w from './ways.mjs';
var tones = function (c) {
const vec___1_4 = w.chord_parts(c);
const f_5 = squint_core.nth(vec___1_4, 0, null);
const q_6 = squint_core.nth(vec___1_4, 1, null);
return [f_5, (f_5 + (((q_6 === "M")) ? (4) : (-3))), (f_5 + (((q_6 === "d")) ? (-6) : (1)))];

};
var last_reading = function (p) {
const or_1_2 = squint_core.get(p, "as");
if (squint_core.truth_(or_1_2)) {
return or_1_2} else {
return squint_core.get(p, "in")};

};
var state = function (p__1) {
const vec___1_4 = p__1;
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
return ({"step": "bass", "place": ({"id": id, "label": label}), "chosen": chosen, "by": by, "why": why, "remain": squint_core.count(opts), "refused": [], "alternatives": squint_core.mapv((function (p__2) {
const vec___4_7 = p__2;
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
const opts_20 = ((end_QMARK__19) ? ([["root", "root position", 1, 1]]) : ([["root", "root position", squint_core.get(h_15, "root"), all_18], ["six", "6th chord", squint_core.get(h_15, "six"), all_18]]));
const pin_21 = pins_1[id_14];
const habit_22 = ((((!end_QMARK__19) && ((squint_core.get(h_15, "six") > squint_core.get(h_15, "root"))))) ? ("six") : ("root"));
const chosen_23 = ((squint_core.truth_(((squint_core.truth_(pin_21)) ? (!end_QMARK__19) : (pin_21)))) ? (pin_21) : (habit_22));
return entry_3(id_14, `${"bass of chord "}${id_14}`, opts_20, chosen_23, ((squint_core.truth_(((squint_core.truth_(pin_21)) ? (!end_QMARK__19) : (pin_21)))) ? ("musician") : ("engine")), ((end_QMARK__19) ? ("a way starts and ends on its tonic in root position") : (`${(((chosen_23 === "six")) ? ("6th chord") : ("root position"))??''}${": "}${squint_core.get(h_15, chosen_23)??''}${" of "}${all_18}${" times in Reger"}`)));

}), squint_core.range(n_2));
const before_24 = (((n_2 > 2)) ? (squint_core.nth(last_reading(squint_core.nth(places, (n_2 - 3))), 1)) : (null));
const dom_25 = (((n_2 > 1)) ? (squint_core.nth(last_reading(squint_core.nth(places, (n_2 - 2))), 1)) : (null));
const c_26 = (() => {
const or_27_28 = squint_core.get(squint_core.get(BH, "compound"), before_24);
if (squint_core.truth_(or_27_28)) {
return or_27_28} else {
return 0};

})();
const s_29 = (() => {
const or_30_31 = squint_core.get(squint_core.get(BH, "simple"), before_24);
if (squint_core.truth_(or_30_31)) {
return or_30_31} else {
return 0};

})();
const pin_32 = pins_1["cadence"];
const chosen_33 = ((squint_core.truth_(pin_32)) ? (pin_32) : ((((c_26 > s_29)) ? ("compound") : ("simple"))));
if ((dom_25 === "V")) {
return squint_core.conj(chords_12, entry_3("cadence", "the cadence", [["compound", "with the 6/4", c_26, (c_26 + s_29)], ["simple", "without the 6/4", s_29, (c_26 + s_29)]], chosen_33, ((squint_core.truth_(pin_32)) ? ("musician") : ("engine")), `${(((chosen_33 === "compound")) ? ("with the 6/4: ") : ("without the 6/4: "))??''}${(((chosen_33 === "compound")) ? (c_26) : (s_29))??''}${" of "}${(c_26 + s_29)}${" times in Reger after "}${((squint_core.truth_(before_24)) ? (before_24) : ("nothing"))??''}`))} else {
return chords_12};

};
var sonorities = function (places, entries) {
const n_1 = squint_core.count(places);
const at_2 = squint_core.into(({}), squint_core.map((function (e) {
return [squint_core.get(squint_core.get(e, "place"), "id"), squint_core.get(e, "chosen")];

}), entries));
const out_3 = [];
for (let G__4 of squint_core.iterable(squint_core.range(n_1))) {
const i_5 = G__4;
const p_9 = squint_core.nth(places, i_5);
const vec___6_10 = last_reading(p_9);
const k_11 = squint_core.nth(vec___6_10, 0, null);
const d_12 = squint_core.nth(vec___6_10, 1, null);
const ch_13 = w.chord_of(w.read_name(k_11), d_12);
const ts_14 = tones(ch_13);
const key_15 = w.read_name(k_11);
const nxt_16 = ((((i_5 + 1) < n_1)) ? (squint_core.nth(places, (i_5 + 1))) : (null));
const leads_QMARK__17 = ((squint_core.truth_(nxt_16)) ? (((squint_core.contains_QMARK_((new Set (["V", "vii"])), d_12)) && (((squint_core.contains_QMARK_((new Set (["I", "i"])), squint_core.nth(squint_core.get(nxt_16, "in"), 1))) && ((squint_core.nth(squint_core.get(nxt_16, "in"), 0) === k_11)))))) : (nxt_16));
const six_18 = (squint_core.get(at_2, `${(i_5 + 1)}`) === "six");
if ((((i_5 === (n_1 - 2))) && ((squint_core.get(at_2, "cadence") === "compound")))) {
const ts2_19 = tones(squint_core.get(squint_core.nth(w.nodes, w.node_of(squint_core.get(squint_core.nth(places, (n_1 - 1)), "in"))), "chord"));
out_3.push(({"chord-number": i_5, "tones": ts2_19, "bass": squint_core.nth(ts2_19, 2), "six-four": true, "lead": null}))};
out_3.push(({"chord-number": i_5, "tones": ts_14, "bass": ((squint_core.truth_(((six_18) ? (!(((i_5 === (n_1 - 2))) && ((squint_core.get(at_2, "cadence") === "compound")))) : (six_18)))) ? (squint_core.nth(ts_14, 1)) : (squint_core.nth(ts_14, 0))), "six-four": false, "lead": ((squint_core.truth_(leads_QMARK__17)) ? ((squint_core.get(key_15, "tonic") + 5)) : (null))}))
};
return out_3;

};
var ranges = [[60, 79], [55, 74], [48, 67], [40, 60]];
var pitches = function (f, p__3) {
const vec___1_4 = p__3;
const lo_5 = squint_core.nth(vec___1_4, 0, null);
const hi_6 = squint_core.nth(vec___1_4, 1, null);
return squint_core.filterv((function (_PERCENT_1) {
return (squint_core.mod(_PERCENT_1, 12) === t.fifths_pc(f));

}), squint_core.range(lo_5, (hi_6 + 1)));

};
var voicings = function (s) {
const ts_4 = squint_core.get(s, "tones");
const note_5 = (function (f, r) {
return squint_core.mapv((function (m) {
return [m, f];

}), pitches(f, r));

});
const any_6 = (function (r) {
return squint_core.vec(squint_core.mapcat((function (f) {
return note_5(f, r);

}), ts_4));

});
const vec___1_7 = ranges;
const S_8 = squint_core.nth(vec___1_7, 0, null);
const A_9 = squint_core.nth(vec___1_7, 1, null);
const T_10 = squint_core.nth(vec___1_7, 2, null);
const B_11 = squint_core.nth(vec___1_7, 3, null);
const sops_12 = any_6(S_8);
const alts_13 = any_6(A_9);
const tens_14 = any_6(T_10);
const out_15 = [];
for (let G__16 of squint_core.iterable(note_5(squint_core.get(s, "bass"), B_11))) {
const b_17 = G__16;
for (let G__18 of squint_core.iterable(tens_14)) {
const tn_19 = G__18;
if ((squint_core.nth(tn_19, 0) >= squint_core.nth(b_17, 0))) {
for (let G__20 of squint_core.iterable(alts_13)) {
const a_21 = G__20;
if ((((squint_core.nth(a_21, 0) >= squint_core.nth(tn_19, 0))) && (((squint_core.nth(a_21, 0) - squint_core.nth(tn_19, 0)) <= 12)))) {
for (let G__22 of squint_core.iterable(sops_12)) {
const so_23 = G__22;
if ((((squint_core.nth(so_23, 0) >= squint_core.nth(a_21, 0))) && (((squint_core.nth(so_23, 0) - squint_core.nth(a_21, 0)) <= 12)))) {
const fs_24 = [squint_core.nth(so_23, 1), squint_core.nth(a_21, 1), squint_core.nth(tn_19, 1), squint_core.nth(b_17, 1)];
const n_25 = (function (f) {
return squint_core.count(squint_core.filterv((function (_PERCENT_1) {
return (_PERCENT_1 === f);

}), fs_24));

});
if (((squint_core.every_QMARK_((function (_PERCENT_1) {
return (n_25(_PERCENT_1) > 0);

}), ts_4)) && ((((((squint_core.get(s, "lead") == null)) || ((n_25(squint_core.get(s, "lead")) === 1)))) && (((squint_core.not(squint_core.get(s, "six-four"))) || ((n_25(squint_core.get(s, "bass")) === 2)))))))) {
out_15.push([so_23, a_21, tn_19, b_17])}}
}}
}}
}
};
return out_15;

};
var semis = function (a, b) {
return Math.abs((b[0] - a[0]));

};
var awkward_QMARK_ = function (a, b) {
const far_1 = Math.abs((b[1] - a[1]));
const d_2 = semis(a, b);
if ((far_1 >= 6)) {
if ((d_2 > 1)) {
return !(((far_1 === 10)) && ((d_2 === 2)))} else {
return false}} else {
return false};

};
var move_cost = function (x, y, lead) {
let i_1 = 0;
let c_2 = 0;
while(true){
if ((i_1 === 4)) {
return c_2} else {
const a_3 = x[i_1];
const b_4 = y[i_1];
const d_5 = semis(a_3, b_4);
const bad_6 = (((d_5 > (((i_1 === 3)) ? (12) : (9)))) || ((((((i_1 === 0)) && (((!(lead == null)) && ((((a_3[1] === lead)) && (!((b_4[0] - a_3[0]) === 1)))))))) || ((() => {
let j_7 = (i_1 + 1);
while(true){
if ((j_7 === 4)) {
return false} else {
const p_8 = x[j_7];
const q_9 = y[j_7];
const u_10 = squint_core.mod((a_3[0] - p_8[0]), 12);
const v_11 = squint_core.mod((b_4[0] - q_9[0]), 12);
if ((((u_10 === v_11)) && ((((((u_10 === 0)) || ((u_10 === 7)))) && (((!(a_3[0] === b_4[0])) && (!(p_8[0] === q_9[0])))))))) {
return true} else {
let G__12 = (j_7 + 1);
j_7 = G__12;
continue;
};
};
;break;
}

})()))));
if (squint_core.truth_(bad_6)) {
return Infinity} else {
const crossed_13 = (() => {
let j_14 = 0;
let n_15 = 0;
while(true){
if ((j_14 === 4)) {
return n_15} else {
let G__16 = (j_14 + 1);
let G__17 = ((((!(j_14 === i_1)) && ((((Math.abs((y[j_14][1] - a_3[1])) === 7)) && (!(Math.abs((b_4[1] - a_3[1])) === 7)))))) ? ((n_15 + 1)) : (n_15));
j_14 = G__16;
n_15 = G__17;
continue;
};
;break;
}

})();
let G__18 = (i_1 + 1);
let G__19 = (c_2 + d_5 + ((squint_core.truth_(awkward_QMARK_(a_3, b_4))) ? (10000) : (0)) + (100 * crossed_13));
i_1 = G__18;
c_2 = G__19;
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
const back_11 = [];
const now_12 = [];
for (let G__13 of squint_core.iterable(ys_9)) {
const y_14 = G__13;
let i_15 = 0;
let best_16 = Infinity;
let from_17 = -1;
while(true){
if ((i_15 < squint_core.count(xs_8))) {
const c0_18 = costs_6[i_15];
if ((c0_18 < best_16)) {
const c_19 = (c0_18 + move_cost(xs_8[i_15], y_14, lead_10));
if ((c_19 < best_16)) {
let G__20 = (i_15 + 1);
let G__21 = c_19;
let G__22 = i_15;
i_15 = G__20;
best_16 = G__21;
from_17 = G__22;
continue;
} else {
let G__23 = (i_15 + 1);
let G__24 = best_16;
let G__25 = from_17;
i_15 = G__23;
best_16 = G__24;
from_17 = G__25;
continue;
}} else {
let G__26 = (i_15 + 1);
let G__27 = best_16;
let G__28 = from_17;
i_15 = G__26;
best_16 = G__27;
from_17 = G__28;
continue;
}} else {
now_12.push(best_16);
back_11.push(from_17)};break;
}

};
let G__29 = (k_5 + 1);
let G__30 = now_12;
let G__31 = squint_core.conj(backs_7, back_11);
k_5 = G__29;
costs_6 = G__30;
backs_7 = G__31;
continue;
} else {
const m_32 = squint_core.reduce(squint_core.min, Infinity, costs_6);
if ((m_32 < Infinity)) {
let k_33 = (squint_core.count(layers_1) - 1);
let i_34 = costs_6.indexOf(m_32);
let out_35 = [];
while(true){
out_35.unshift(squint_core.nth(squint_core.nth(layers_1, k_33), i_34));
if ((k_33 === 0)) {
return out_35} else {
let G__36 = (k_33 - 1);
let G__37 = squint_core.nth(squint_core.nth(backs_7, (k_33 - 1)), i_34);
let G__38 = out_35;
k_33 = G__36;
i_34 = G__37;
out_35 = G__38;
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
var written = function (p__4) {
const vec___1_4 = p__4;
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
const shown_9 = squint_core.into(({}), squint_core.mapcat((function (i) {
return squint_core.vec(squint_core.lazy((function* () {
for (let G__10 of squint_core.iterable([0, 1, 2, 3])) {
const v_11 = G__10;
yield (yield* (function* () {
const x_12 = written(squint_core.nth(squint_core.nth(vs, i), v_11));
const k_13 = `${(((v_11 < 2)) ? (1) : (2))??''}${squint_core.get(x_12, "pname")??''}${squint_core.get(x_12, "oct")??''}`;
const now_14 = (yield* (function* () {
const or_15_16 = said_8.get(k_13);
if (squint_core.truth_(or_15_16)) {
return or_15_16} else {
return "n"};

})());
const show_QMARK__17 = !(now_14 === squint_core.get(x_12, "accid"));
said_8.set(k_13, squint_core.get(x_12, "accid"));
return [`${i??''}-${v_11??''}`, squint_core.assoc(x_12, "show", show_QMARK__17)];

})());
}
return null;

})));

}), beats_7));
const layer_18 = (function (v) {
return `${"<layer n='"}${(((((v === 0)) || ((v === 2)))) ? (1) : (2))??''}${"'>"}${squint_core.vec(squint_core.lazy((function* () {
for (let G__19 of squint_core.iterable(beats_7)) {
const i_20 = G__19;
yield (yield* (function* () {
const x_21 = squint_core.get(shown_9, `${i_20??''}-${v??''}`);
return `${"<note xml:id='n"}${i_20??''}-${v??''}${"' dur='"}${(((i_20 === (n_1 - 1))) ? (1) : (2))??''}${"' pname='"}${squint_core.get(x_21, "pname")??''}${"' oct='"}${squint_core.get(x_21, "oct")??''}${"' stem.dir='"}${(((((v === 0)) || ((v === 2)))) ? ("up") : ("down"))??''}${"'"}${((squint_core.truth_(squint_core.get(x_21, "show"))) ? (`${" accid='"}${squint_core.get(x_21, "accid")??''}${"'"}`) : ((((squint_core.get(x_21, "accid") === "n")) ? ("") : (`${" accid.ges='"}${squint_core.get(x_21, "accid")??''}${"'"}`))))??''}${"/>"}`;

})());
}
return null;

}))).join("")??''}${"</layer>"}`;

});
out_3.push(`${"<measure n='"}${(b_6 + 1)}${"'"}${(((b_6 === (bars_4 - 1))) ? (" right='end'") : (" right='invis'"))??''}${"><staff n='1'>"}${layer_18(0)??''}${layer_18(1)??''}${"</staff><staff n='2'>"}${layer_18(2)??''}${layer_18(3)??''}${"</staff></measure>"}`)
};
return `${"<?xml version='1.0' encoding='UTF-8'?><mei xmlns='http://www.music-encoding.org/ns/mei' meiversion='5.0'><meiHead><fileDesc><titleStmt><title/></titleStmt><pubStmt/></fileDesc></meiHead><music><body><mdiv><score><scoreDef><staffGrp symbol='brace' bar.thru='true'><staffDef n='1' lines='5' clef.shape='G' clef.line='2'/><staffDef n='2' lines='5' clef.shape='F' clef.line='4'/></staffGrp></scoreDef><section>"}${out_3.join("")??''}${"</section></score></mdiv></body></music></mei>"}`;

};

export { voicings, voices, tones, move_cost, mei, bass_trace, ranges, written, bass_habits, sonorities }

// SPDX-License-Identifier: MPL-2.0
// GENERATED from engine/ways.cljc by Squint 0.16.220 (tools/compile.mjs): do not edit; edit the .cljc and compile again.
import * as squint_core from './squint-core.mjs';
import * as t from '../../89-elaboration/kairotic/tonal.mjs';
var readings = ({"major": ({"IV": [-1, "M"], "VII": [-2, "M"], "I": [0, "M"], "v": [1, "m"], "vii": [5, "d", true], "ii": [2, "m"], "iii": [4, "m"], "iv": [-1, "m"], "V/V": [2, "M"], "V": [1, "M", true], "N": [-5, "M"], "vi": [3, "m"]}), "minor": ({"IV": [-1, "M"], "VII": [-2, "M"], "v": [1, "m"], "vii": [5, "d", true], "ii": [2, "d"], "ii-dorian": [2, "m"], "iv": [-1, "m"], "V/V": [2, "M"], "V": [1, "M", true], "VI": [-4, "M"], "III": [-3, "M"], "N": [-5, "M"], "i": [0, "m"]})});
var degree_words = ({"IV": "the subdominant", "VII": "the VII", "I": "the tonic", "v": "the minor dominant", "vii": "the diminished vii", "ii": "the ii", "ii-dorian": "the minor ii (Dorian sixth)", "iii": "the iii", "iv": "the minor subdominant", "V/V": "the dominant of the dominant", "V": "the dominant", "VI": "the VI", "III": "the III", "N": "the Neapolitan", "i": "the tonic", "vi": "the vi"});
var degree_word = function (mode, d) {
if ((((mode === "minor")) && ((d === "IV")))) {
return "the major IV (Dorian sixth)"} else {
if ((((mode === "minor")) && ((d === "iv")))) {
return "the subdominant"} else {
return squint_core.get(degree_words, d)}};

};
var read_name = function (s) {
const minor_1 = s.endsWith("m");
const n_2 = ((squint_core.truth_(minor_1)) ? (s.slice(0, -1)) : (s));
return t.key_of(t.spelled_fifths(n_2), ((squint_core.truth_(minor_1)) ? ("minor") : ("major")));

};
var chord_of = function (k, d) {
const r_1 = squint_core.get(squint_core.get(readings, squint_core.get(k, "mode")), d);
if (squint_core.truth_(r_1)) {
return `${(squint_core.get(k, "tonic") + squint_core.nth(r_1, 0))}${squint_core.nth(r_1, 1)??''}`;
};

};
var chord_parts = function (c) {
return [parseInt(c, 10), c.slice(-1)];

};
var chord_name = function (c) {
const vec___1_4 = chord_parts(c);
const f_5 = squint_core.nth(vec___1_4, 0, null);
const q_6 = squint_core.nth(vec___1_4, 1, null);
const n_7 = t.fifths_name(f_5);
const G__5_8 = q_6;
switch (G__5_8) {case "M":
return `${n_7.slice(0, 1).toUpperCase()??''}${n_7.slice(1)??''}`;

break;
case "m":
return n_7;

break;
default:
return `${n_7??''}${"°"}`};

};
var key_words = function (k) {
const q_1 = read_name(k);
const n_2 = t.fifths_name(squint_core.get(q_1, "tonic"));
return `${n_2.slice(0, 1).toUpperCase()??''}${n_2.slice(1)??''}${" "}${squint_core.get(q_1, "mode")??''}`;

};
var chord_words = function (c) {
const vec___1_4 = chord_parts(c);
const f_5 = squint_core.nth(vec___1_4, 0, null);
const q_6 = squint_core.nth(vec___1_4, 1, null);
const n_7 = t.fifths_name(f_5);
return `${n_7.slice(0, 1).toUpperCase()??''}${n_7.slice(1)??''}${" "}${(() => {
const G__6_8 = q_6;
switch (G__6_8) {case "M":
return "major";

break;
case "m":
return "minor";

break;
default:
return "diminished"};

})()??''}`;

};
var keys_range = [-15, 19];
var nodes = (() => {
const vec___1_4 = keys_range;
const lo_5 = squint_core.nth(vec___1_4, 0, null);
const hi_6 = squint_core.nth(vec___1_4, 1, null);
return squint_core.vec(squint_core.lazy((function* () {
for (let G__7 of squint_core.iterable(squint_core.range(lo_5, (hi_6 + 1)))) {
const f_8 = G__7;
for (let G__9 of squint_core.iterable(["major", "minor"])) {
const mode_10 = G__9;
for (let G__11 of squint_core.iterable(Object.keys(squint_core.get(readings, mode_10)))) {
const d_12 = G__11;
yield (yield* (function* () {
const k_13 = t.key_of(f_8, mode_10);
return ({"key": squint_core.get(k_13, "name"), "mode": mode_10, "degree": d_12, "chord": chord_of(k_13, d_12), "dominant": Boolean(squint_core.nth(squint_core.get(squint_core.get(readings, mode_10), d_12), 2, false)), "tonic": (((d_12 === "I")) || ((d_12 === "i")))});

})());
}
}
}
return null;

})));

})();
var index = (() => {
const m_1 = (new Map());
nodes.forEach((function (x, i) {
return m_1.set(`${squint_core.get(x, "key")??''}${" "}${squint_core.get(x, "degree")??''}`, i);

}));
return m_1;

})();
var in_key = (() => {
const m_1 = (new Map());
nodes.forEach((function (x, i) {
if (squint_core.truth_(m_1.has(squint_core.get(x, "key")))) {
} else {
m_1.set(squint_core.get(x, "key"), [])};
return m_1.get(squint_core.get(x, "key")).push(i);

}));
return m_1;

})();
var on_chord = (() => {
const m_1 = (new Map());
nodes.forEach((function (x, i) {
if (squint_core.truth_(m_1.has(squint_core.get(x, "chord")))) {
} else {
m_1.set(squint_core.get(x, "chord"), [])};
return m_1.get(squint_core.get(x, "chord")).push(i);

}));
return m_1;

})();
var node_of = function (p__7) {
const vec___1_4 = p__7;
const k_5 = squint_core.nth(vec___1_4, 0, null);
const d_6 = squint_core.nth(vec___1_4, 1, null);
return index.get(`${k_5??''}${" "}${d_6??''}`);

};
var tonic_of = (() => {
const m_1 = (new Map());
nodes.forEach((function (x, i) {
if (squint_core.truth_(squint_core.get(x, "tonic"))) {
return m_1.set(squint_core.get(x, "key"), i);
};

}));
return function (k) {
return m_1.get(k);

};

})();
var place_id = function (p__8) {
const map___1_3 = p__8;
const map___1_4 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___1_3))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___1_3))) ? (map___1_3) : (squint_core.seq_to_map_for_destructuring(map___1_3)))) : (map___1_3));
const in$_5 = squint_core.get(map___1_4, "in");
const as_6 = squint_core.get(map___1_4, "as");
return `${squint_core.nth(in$_5, 0)??''}${" "}${squint_core.nth(in$_5, 1)??''}${((squint_core.truth_(as_6)) ? (`${" = "}${squint_core.nth(as_6, 0)??''}${" "}${squint_core.nth(as_6, 1)??''}`) : (""))??''}`;

};
var read_id = function (s) {
const vec___1_4 = squint_core.mapv((function (_PERCENT_1) {
return _PERCENT_1.split(" ");

}), s.split(" = "));
const a_5 = squint_core.nth(vec___1_4, 0, null);
const b_6 = squint_core.nth(vec___1_4, 1, null);
if (squint_core.truth_(b_6)) {
return ({"in": a_5, "as": b_6})} else {
return ({"in": a_5})};

};
var number_of = function (e) {
return squint_core.get(e, "id").replace((new RegExp("[ab]$")), "");

};
var events = function (e) {
const out_1 = [];
const name_2 = (function (p__9) {
const vec___3_6 = p__9;
const k_7 = squint_core.nth(vec___3_6, 0, null);
const d_8 = squint_core.nth(vec___3_6, 1, null);
return `${squint_core.get(read_name(k_7), "mode")??''}${" "}${d_8??''}`;

});
let i_9 = 0;
let prev_10 = null;
let state_11 = null;
let again_12 = false;
while(true){
if ((i_9 < squint_core.count(squint_core.get(e, "chords")))) {
const c_13 = squint_core.nth(squint_core.get(e, "chords"), i_9);
const ch_14 = chord_of(read_name(squint_core.nth(squint_core.get(c_13, "in"), 0)), squint_core.nth(squint_core.get(c_13, "in"), 1));
const new_QMARK__15 = !(ch_14 === prev_10);
const here_16 = name_2(squint_core.get(c_13, "in"));
const arrived_17 = (((prev_10 == null)) ? (`${"start "}${squint_core.get(read_name(squint_core.get(e, "from")), "mode")??''}`) : (here_16));
const state_18 = ((new_QMARK__15) ? (arrived_17) : (state_11));
if (squint_core.truth_(((new_QMARK__15) ? (!(prev_10 == null)) : (new_QMARK__15)))) {
out_1.push([squint_core.nth(out_1.at(-1), 3), "step", squint_core.nth(squint_core.get(c_13, "in"), 1), here_16])};
if ((prev_10 == null)) {
out_1.push([null, "start", null, arrived_17])};
if (squint_core.truth_(squint_core.get(c_13, "as"))) {
out_1.push([state_18, "again", name_2(squint_core.get(c_13, "as")), name_2(squint_core.get(c_13, "as"))]);
let G__19 = (i_9 + 1);
let G__20 = ch_14;
let G__21 = name_2(squint_core.get(c_13, "as"));
let G__22 = true;
i_9 = G__19;
prev_10 = G__20;
state_11 = G__21;
again_12 = G__22;
continue;
} else {
let G__23 = (i_9 + 1);
let G__24 = ch_14;
let G__25 = state_18;
let G__26 = ((new_QMARK__15) ? (false) : (again_12));
i_9 = G__23;
prev_10 = G__24;
state_11 = G__25;
again_12 = G__26;
continue;
};
} else {
out_1.push([state_11, "stop", null, null]);
return out_1;
};
;break;
}
;

};
var habits = function (examples, skip) {
const H_1 = ({"reached": ({}), "again": ({}), "step": ({}), "left": ({}), "stop": ({}), "numbers": ({})});
const add_2 = (function (m, k, w) {
return (m[k] = (w + (() => {
const or_3_4 = m[k];
if (squint_core.truth_(or_3_4)) {
return or_3_4} else {
return 0};

})()));

});
const sub_5 = (function (m, k) {
if (squint_core.truth_(m[k])) {
} else {
(m[k] = ({}))};
return m[k];

});
for (let G__6 of squint_core.iterable(examples)) {
const e_7 = G__6;
if (!(number_of(e_7) === skip)) {
const no_8 = number_of(e_7);
const w_9 = (((no_8 === squint_core.get(e_7, "id"))) ? (1) : (0.5));
const es_10 = events(e_7);
const note_11 = (function (k) {
const xs_12 = (() => {
const or_13_14 = H_1["numbers"][k];
if (squint_core.truth_(or_13_14)) {
return or_13_14} else {
return []};

})();
if (squint_core.truth_(xs_12.includes(no_8))) {
} else {
xs_12.push(no_8)};
return (H_1["numbers"][k] = xs_12);

});
let i_15 = 0;
let fresh_16 = true;
while(true){
if ((i_15 < squint_core.count(es_10))) {
const vec___17_20 = squint_core.nth(es_10, i_15);
const s_21 = squint_core.nth(vec___17_20, 0, null);
const kind_22 = squint_core.nth(vec___17_20, 1, null);
const what_23 = squint_core.nth(vec___17_20, 2, null);
const after_24 = squint_core.nth(vec___17_20, 3, null);
const G__10_25 = kind_22;
switch (G__10_25) {case "start":
add_2(H_1["reached"], after_24, w_9);
let G__27 = (i_15 + 1);
let G__28 = true;
i_15 = G__27;
fresh_16 = G__28;
continue;

break;
case "again":
add_2(sub_5(H_1["again"], s_21), what_23, w_9);
note_11(`${s_21??''}${" = "}${what_23??''}`);
let G__29 = (i_15 + 1);
let G__30 = false;
i_15 = G__29;
fresh_16 = G__30;
continue;

break;
case "step":
add_2(sub_5(H_1["step"], s_21), what_23, w_9);
note_11(`${s_21??''}${" > "}${what_23??''}`);
if (fresh_16) {
add_2(H_1["left"], s_21, w_9)};
add_2(H_1["reached"], after_24, w_9);
let G__31 = (i_15 + 1);
let G__32 = true;
i_15 = G__31;
fresh_16 = G__32;
continue;

break;
default:
add_2(H_1["stop"], s_21, w_9);
}};break;
}
}
};
return H_1;

};
var total = function (m) {
return squint_core.reduce(squint_core._PLUS_, 0, Object.values(((squint_core.truth_(m)) ? (m) : (({})))));

};
var bits = function (p) {
return (-(Math.log2(p)));

};
var make_costs = function (H, beyond) {
const memo_1 = (new Map());
const kept_2 = (function (k, f) {
if (squint_core.truth_(memo_1.has(k))) {
} else {
memo_1.set(k, f())};
return memo_1.get(k);

});
const share_3 = (function (n, all, options) {
if (squint_core.truth_(Boolean(n))) {
return bits(((squint_core.truth_(beyond)) ? ((n / (all + 1))) : ((n / all))))} else {
if (squint_core.truth_(beyond)) {
return bits((1 / (all + 1) / options))} else {
return null}};

});
return ({"unheard": (function (state) {
return bits((1 / ((() => {
const or_4_5 = squint_core.get(H, "reached")[state];
if (squint_core.truth_(or_4_5)) {
return or_4_5} else {
return 0};

})() + 1) / 40));

}), "again": (function (state, what) {
return kept_2(`${state??''}${" = "}${what??''}`, (function () {
return share_3(squint_core.get(squint_core.get(squint_core.get(H, "again"), state), what), (() => {
const or_6_7 = squint_core.get(H, "reached")[state];
if (squint_core.truth_(or_6_7)) {
return or_6_7} else {
return 0};

})(), 40);

}));

}), "step": (function (state, what, fresh) {
return kept_2(`${state??''}${" > "}${what??''}${fresh??''}`, (function () {
const m_8 = squint_core.get(squint_core.get(H, "step"), state);
const c_9 = share_3(squint_core.get(m_8, what), total(m_8), 12);
const at_10 = squint_core.get(H, "reached")[state];
const goes_11 = squint_core.get(H, "left")[state];
if ((c_9 == null)) {
return null} else {
if (squint_core.not(fresh)) {
return c_9} else {
if (squint_core.truth_(Boolean(goes_11))) {
return (c_9 + bits((goes_11 / at_10)))} else {
if (squint_core.truth_(beyond)) {
return (c_9 + bits((1 / (((squint_core.truth_(at_10)) ? (at_10) : (0)) + 1))))} else {
return null}}}};

}));

}), "stop": (function (state) {
const n_12 = squint_core.get(H, "stop")[state];
if (squint_core.truth_(Boolean(n_12))) {
return bits((n_12 / squint_core.get(H, "reached")[state]))} else {
return 0};

})});

};
var mould_id = function (state, what) {
return `${state.replace(" ", "-")??''}${"="}${what.replace(" ", "-")??''}`;

};
var moulds = function (H) {
const rows_1 = squint_core.vec(squint_core.mapcat((function (p__11) {
const vec___2_5 = p__11;
const s_6 = squint_core.nth(vec___2_5, 0, null);
const m_7 = squint_core.nth(vec___2_5, 1, null);
return squint_core.map((function (p__12) {
const vec___8_11 = p__12;
const what_12 = squint_core.nth(vec___8_11, 0, null);
const n_13 = squint_core.nth(vec___8_11, 1, null);
return [s_6, what_12, n_13];

}), Object.entries(m_7));

}), Object.entries(squint_core.get(H, "again"))));
const said_14 = (function (s) {
const vec___15_18 = s.split(" ");
const m_19 = squint_core.nth(vec___15_18, 0, null);
const d_20 = squint_core.nth(vec___15_18, 1, null);
if ((m_19 === "start")) {
return `${"the first tonic ("}${d_20??''}${")"}`} else {
return `${degree_word(m_19, d_20)??''}${" in "}${m_19??''}`};

});
return squint_core.vec(squint_core.sort_by((function (_PERCENT_1) {
return (-(squint_core.get(_PERCENT_1, "n")));

}), squint_core.mapv((function (p__13) {
const vec___21_24 = p__13;
const s_25 = squint_core.nth(vec___21_24, 0, null);
const what_26 = squint_core.nth(vec___21_24, 1, null);
const n_27 = squint_core.nth(vec___21_24, 2, null);
const nos_28 = squint_core.get(H, "numbers")[`${s_25??''}${" = "}${what_26??''}`];
return ({"family": "pivot", "why": `${said_14(s_25)??''}${" read again as "}${said_14(what_26)??''}`, "numbers": nos_28, "n": n_27, "state": s_25, "source": ({"book": "Max Reger, Supplement to the Theory of Modulation (1904)", "ref": `${"nos. "}${nos_28.join(", ")??''}`}), "holes": ["key", "new-key"], "id": mould_id(s_25, what_26), "what": what_26});

}), rows_1)));

};
var state_of = function (i, first_QMARK_) {
const x_1 = squint_core.nth(nodes, i);
if (squint_core.truth_(first_QMARK_)) {
return `${"start "}${squint_core.get(x_1, "mode")??''}`} else {
return `${squint_core.get(x_1, "mode")??''}${" "}${squint_core.get(x_1, "degree")??''}`};

};
var world = function (H, p__14) {
const map___1_3 = p__14;
const map___1_4 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___1_3))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___1_3))) ? (map___1_3) : (squint_core.seq_to_map_for_destructuring(map___1_3)))) : (map___1_3));
const from_5 = squint_core.get(map___1_4, "from");
const to_6 = squint_core.get(map___1_4, "to");
const chords_7 = squint_core.get(map___1_4, "chords");
const again_8 = squint_core.get(map___1_4, "again");
const off_9 = squint_core.get(map___1_4, "off");
const pins_10 = squint_core.get(map___1_4, "pins");
const beyond_11 = squint_core.get(map___1_4, "beyond");
const M_12 = ((squint_core.truth_(chords_7)) ? (chords_7) : (9));
const R_13 = ((squint_core.truth_(again_8)) ? (again_8) : (5));
const w_14 = (R_13 + 1);
const N_15 = squint_core.count(nodes);
const off_16 = squint_core.set(((squint_core.truth_(off_9)) ? (off_9) : ([])));
const pins_17 = ((squint_core.truth_(pins_10)) ? (pins_10) : (({})));
const C_18 = make_costs(H, beyond_11);
const goal_19 = tonic_of(to_6);
const first_node_20 = tonic_of(from_5);
const pin_at_21 = (function (d) {
const p_22 = pins_17[(d - 1)];
if (squint_core.truth_(p_22)) {
const x_23 = read_id(p_22);
return [node_of(squint_core.get(x_23, "in")), ((squint_core.truth_(squint_core.get(x_23, "as"))) ? (node_of(squint_core.get(x_23, "as"))) : (-1))];
};

});
const pin_24 = squint_core.vec(squint_core.map((function (d) {
if ((d === 0)) {
return null} else {
return pin_at_21(d)};

}), squint_core.range((M_12 + 2))));
const steps_memo_25 = (new Map());
const agains_memo_26 = (new Map());
const steps_27 = (function (i, d, fresh) {
const first_QMARK__28 = (((d === 1)) && (fresh));
const k_29 = `${i??''}${((squint_core.truth_(first_QMARK__28)) ? ("s") : (""))??''}${((squint_core.truth_(fresh)) ? ("f") : (""))??''}`;
if (squint_core.truth_(steps_memo_25.has(k_29))) {
} else {
const s_30 = state_of(i, first_QMARK__28);
const x_31 = squint_core.nth(nodes, i);
steps_memo_25.set(k_29, squint_core.vec(squint_core.lazy((function* () {
for (let G__32 of squint_core.iterable(in_key.get(squint_core.get(x_31, "key")))) {
const j_33 = G__32;
if (!(squint_core.get(squint_core.nth(nodes, j_33), "chord") === squint_core.get(x_31, "chord"))) {
yield (yield* (function* () {
const c_34 = squint_core.get(C_18, "step")(s_30, squint_core.get(squint_core.nth(nodes, j_33), "degree"), fresh);
if ((c_34 == null)) {
return [j_33, squint_core.get(C_18, "unheard")(s_30), "habit/step"]} else {
return [j_33, c_34, null]};

})());}
}
return null;

}))))};
return steps_memo_25.get(k_29);

});
const agains_35 = (function (i, d) {
const first_QMARK__36 = (d === 1);
const k_37 = `${i??''}${((first_QMARK__36) ? ("s") : (""))??''}`;
if (squint_core.truth_(agains_memo_26.has(k_37))) {
} else {
const s_38 = state_of(i, first_QMARK__36);
const x_39 = squint_core.nth(nodes, i);
agains_memo_26.set(k_37, squint_core.vec(squint_core.lazy((function* () {
for (let G__40 of squint_core.iterable(on_chord.get(squint_core.get(x_39, "chord")))) {
const j_41 = G__40;
if (!(squint_core.get(squint_core.nth(nodes, j_41), "key") === squint_core.get(x_39, "key"))) {
yield (yield* (function* () {
const what_42 = state_of(j_41, false);
const c_43 = squint_core.get(C_18, "again")(s_38, what_42);
if (squint_core.truth_(off_16.has(mould_id(s_38, what_42)))) {
return [j_41, ((squint_core.truth_(c_43)) ? (c_43) : (squint_core.get(C_18, "unheard")(s_38))), "mould/off"]} else {
if ((c_43 == null)) {
return [j_41, squint_core.get(C_18, "unheard")(s_38), "habit/again"]} else {
return [j_41, c_43, null]}};

})());}
}
return null;

}))))};
return agains_memo_26.get(k_37);

});
const kept_of_44 = (function (memo, f) {
return function (i, d, fresh) {
const es_45 = f(i, d, fresh);
if (squint_core.truth_(memo.has(es_45))) {
} else {
memo.set(es_45, es_45.filter((function (e) {
return (e[2] == null);

})))};
return memo.get(es_45);

};

});
const steps_kept_46 = kept_of_44((new Map()), steps_27);
const agains_kept_47 = kept_of_44((new Map()), agains_35);
const reach_QMARK__48 = (function (d, j, broken) {
const p_49 = squint_core.nth(pin_24, d);
if (squint_core.truth_(p_49)) {
return (squint_core.nth(p_49, 0) === j)} else {
return (broken == null)};

});
const read_QMARK__50 = (function (d, j, broken) {
const p_51 = squint_core.nth(pin_24, d);
if (squint_core.truth_(p_51)) {
return (squint_core.nth(p_51, 1) === j)} else {
return (broken == null)};

});
const stop_cost_52 = (function (i) {
return squint_core.get(C_18, "stop")(state_of(i, false));

});
const size_53 = ((M_12 + 2) * w_14 * N_15);
const blank_54 = (function (v) {
return (new Float64Array(size_53)).fill(v);

});
const nF_55 = blank_54(0);
const nA_56 = blank_54(0);
const cF_57 = blank_54(Infinity);
const cA_58 = blank_54(Infinity);
const at_59 = (function (d, r, i) {
return ((((d * w_14) + r) * N_15) + i);

});
const last_pin_60 = squint_core.reduce(squint_core.max, 0, squint_core.map((function (k) {
return (Number(k) + 1);

}), Object.keys(pins_17)));
let d_61 = M_12;
while(true){
if ((d_61 >= 1)) {
let r_62 = R_13;
while(true){
if ((r_62 >= 0)) {
const go_63 = (function (i, fresh) {
let k_64 = 0;
let n_65 = 0;
let c_66 = Infinity;
let es_67 = (((d_61 === M_12)) ? ([]) : (((squint_core.truth_(squint_core.nth(pin_24, (d_61 + 1)))) ? (steps_27(i, d_61, fresh)) : (steps_kept_46(i, d_61, fresh)))));
while(true){
if ((k_64 < squint_core.count(es_67))) {
const e_68 = es_67[k_64];
const j_69 = e_68[0];
const cost_70 = e_68[1];
if (squint_core.truth_((((d_61 < M_12)) && (reach_QMARK__48((d_61 + 1), j_69, e_68[2]))))) {
const q_71 = at_59((d_61 + 1), r_62, j_69);
const stop_QMARK__72 = (((j_69 === goal_19)) && ((() => {
const and_73_74 = squint_core.get(squint_core.nth(nodes, i), "dominant");
if (squint_core.truth_(and_73_74)) {
if (((d_61 + 1) >= last_pin_60)) {
return read_QMARK__50((d_61 + 1), -1, null)} else {
return false}} else {
return and_73_74};

})()));
let G__75 = (k_64 + 1);
let G__76 = (n_65 + nF_55[q_71] + ((squint_core.truth_(stop_QMARK__72)) ? (1) : (0)));
let G__77 = Math.min(c_66, (cost_70 + cF_57[q_71]), ((squint_core.truth_(stop_QMARK__72)) ? ((cost_70 + stop_cost_52(j_69))) : (Infinity)));
let G__78 = es_67;
k_64 = G__75;
n_65 = G__76;
c_66 = G__77;
es_67 = G__78;
continue;
} else {
let G__79 = (k_64 + 1);
let G__80 = n_65;
let G__81 = c_66;
let G__82 = es_67;
k_64 = G__79;
n_65 = G__80;
c_66 = G__81;
es_67 = G__82;
continue;
};
} else {
return [n_65, c_66]};
;break;
}
;

});
let i_83 = 0;
while(true){
if ((i_83 < N_15)) {
const vec___84_87 = go_63(i_83, false);
const n_88 = squint_core.nth(vec___84_87, 0, null);
const c_89 = squint_core.nth(vec___84_87, 1, null);
(nA_56[at_59(d_61, r_62, i_83)] = n_88);
(cA_58[at_59(d_61, r_62, i_83)] = c_89);
let G__90 = (i_83 + 1);
i_83 = G__90;
continue;
};break;
}
;
let i_91 = 0;
while(true){
if ((i_91 < N_15)) {
const vec___92_95 = ((squint_core.truth_(read_QMARK__50(d_61, -1, null))) ? (go_63(i_91, true)) : ([0, Infinity]));
const n0_96 = squint_core.nth(vec___92_95, 0, null);
const c0_97 = squint_core.nth(vec___92_95, 1, null);
const es_98 = (((r_62 < R_13)) ? (((squint_core.truth_(squint_core.nth(pin_24, d_61))) ? (agains_35(i_91, d_61)) : (agains_kept_47(i_91, d_61)))) : ([]));
let k_99 = 0;
let n_100 = n0_96;
let c_101 = c0_97;
while(true){
if ((k_99 < squint_core.count(es_98))) {
const e_102 = es_98[k_99];
const j_103 = e_102[0];
if (squint_core.truth_(read_QMARK__50(d_61, j_103, e_102[2]))) {
const q_104 = ((((d_61 * w_14) + r_62 + 1) * N_15) + j_103);
let G__105 = (k_99 + 1);
let G__106 = (n_100 + nA_56[q_104]);
let G__107 = Math.min(c_101, (e_102[1] + cA_58[q_104]));
k_99 = G__105;
n_100 = G__106;
c_101 = G__107;
continue;
} else {
let G__108 = (k_99 + 1);
let G__109 = n_100;
let G__110 = c_101;
k_99 = G__108;
n_100 = G__109;
c_101 = G__110;
continue;
}} else {
(nF_55[at_59(d_61, r_62, i_91)] = n_100);
(cF_57[at_59(d_61, r_62, i_91)] = c_101)};break;
}
;
let G__111 = (i_91 + 1);
i_91 = G__111;
continue;
};break;
}
;
let G__112 = (r_62 - 1);
r_62 = G__112;
continue;
};break;
}
;
let G__113 = (d_61 - 1);
d_61 = G__113;
continue;
};break;
}
;
return ({"M": M_12, "ways-on": (function (d, r, i) {
return nA_56[at_59(d, r, i)];

}), "ways-in": (function (d, r, i) {
return nF_55[at_59(d, r, i)];

}), "R": R_13, "read?": read_QMARK__50, "steps": steps_27, "goal": goal_19, "reach?": reach_QMARK__48, "stop-cost": stop_cost_52, "last-pin": last_pin_60, "agains": agains_35, "cost-on": (function (d, r, i) {
return cA_58[at_59(d, r, i)];

}), "at": at_59, "count": ((squint_core.truth_(reach_QMARK__48(1, first_node_20, null))) ? (nF_55[at_59(1, 0, first_node_20)]) : (0)), "first": first_node_20, "cost-in": (function (d, r, i) {
return cF_57[at_59(d, r, i)];

})});

};
var push_BANG_ = function (h, x) {
h.push(x);
let i_1 = (squint_core.count(h) - 1);
while(true){
if ((i_1 > 0)) {
const p_2 = Math.floor(((i_1 - 1) / 2));
if ((h[i_1][0] < h[p_2][0])) {
const a_3 = h[i_1];
(h[i_1] = h[p_2]);
(h[p_2] = a_3);
let G__4 = p_2;
i_1 = G__4;
continue;
};
};
;break;
}
;

};
var pop_BANG_ = function (h) {
const top_1 = h[0];
const end_2 = h.pop();
if ((squint_core.count(h) > 0)) {
(h[0] = end_2);
let i_3 = 0;
while(true){
const l_4 = ((2 * i_3) + 1);
const r_5 = (l_4 + 1);
const n_6 = squint_core.count(h);
const m_7 = (((((l_4 < n_6)) && ((h[l_4][0] < h[i_3][0])))) ? (l_4) : (i_3));
const m_8 = (((((r_5 < n_6)) && ((h[r_5][0] < h[m_7][0])))) ? (r_5) : (m_7));
if ((m_8 === i_3)) {
} else {
const a_9 = h[i_3];
(h[i_3] = h[m_8]);
(h[m_8] = a_9);
let G__10 = m_8;
i_3 = G__10;
continue;
};break;
}
};
return top_1;

};
var options = function (W, d, r, i, fresh, all) {
const out_1 = [];
const d2_2 = (d + 1);
const ref_3 = (function (j) {
const x_4 = squint_core.nth(nodes, j);
return [squint_core.get(x_4, "key"), squint_core.get(x_4, "degree")];

});
if ((d < squint_core.get(W, "M"))) {
for (let G__5 of squint_core.iterable(squint_core.get(W, "steps")(i, d, fresh))) {
const vec___6_9 = G__5;
const j_10 = squint_core.nth(vec___6_9, 0, null);
const cost_11 = squint_core.nth(vec___6_9, 1, null);
const broken_12 = squint_core.nth(vec___6_9, 2, null);
if (squint_core.truth_(((squint_core.truth_(all)) ? (all) : (squint_core.get(W, "reach?")(d2_2, j_10, broken_12))))) {
if (squint_core.truth_((() => {
const and_13_14 = ((squint_core.truth_(all)) ? (all) : (squint_core.get(W, "read?")(d2_2, -1, null)));
if (squint_core.truth_(and_13_14)) {
if ((j_10 === squint_core.get(W, "goal"))) {
const and_15_16 = squint_core.get(squint_core.nth(nodes, i), "dominant");
if (squint_core.truth_(and_15_16)) {
return (d2_2 >= squint_core.get(W, "last-pin"))} else {
return and_15_16};
} else {
return false}} else {
return and_13_14};

})())) {
out_1.push(({"r": r, "place": ({"in": ref_3(j_10)}), "broken": broken_12, "node": j_10, "futures": 1, "as-node": null, "cost": (cost_11 + squint_core.get(W, "stop-cost")(j_10)), "end": true, "rest": 0}))};
if (squint_core.truth_(((squint_core.truth_(all)) ? (all) : (squint_core.get(W, "read?")(d2_2, -1, null))))) {
const vec___17_20 = (() => {
let es_21 = squint_core.get(W, "steps")(j_10, d2_2, true);
let k_22 = 0;
let n_23 = 0;
let c_24 = Infinity;
while(true){
if ((((k_22 < squint_core.count(es_21))) && ((d2_2 < squint_core.get(W, "M"))))) {
const vec___25_28 = squint_core.nth(es_21, k_22);
const q_29 = squint_core.nth(vec___25_28, 0, null);
const cq_30 = squint_core.nth(vec___25_28, 1, null);
const bq_31 = squint_core.nth(vec___25_28, 2, null);
if (squint_core.truth_(squint_core.get(W, "reach?")((d2_2 + 1), q_29, bq_31))) {
const stop_QMARK__32 = (((q_29 === squint_core.get(W, "goal"))) && ((() => {
const and_33_34 = squint_core.get(squint_core.nth(nodes, j_10), "dominant");
if (squint_core.truth_(and_33_34)) {
if (((d2_2 + 1) >= squint_core.get(W, "last-pin"))) {
return squint_core.get(W, "read?")((d2_2 + 1), -1, null)} else {
return false}} else {
return and_33_34};

})()));
let G__35 = es_21;
let G__36 = (k_22 + 1);
let G__37 = (n_23 + squint_core.get(W, "ways-in")((d2_2 + 1), r, q_29) + ((squint_core.truth_(stop_QMARK__32)) ? (1) : (0)));
let G__38 = Math.min(c_24, (cq_30 + squint_core.get(W, "cost-in")((d2_2 + 1), r, q_29)), ((squint_core.truth_(stop_QMARK__32)) ? ((cq_30 + squint_core.get(W, "stop-cost")(q_29))) : (Infinity)));
es_21 = G__35;
k_22 = G__36;
n_23 = G__37;
c_24 = G__38;
continue;
} else {
let G__39 = es_21;
let G__40 = (k_22 + 1);
let G__41 = n_23;
let G__42 = c_24;
es_21 = G__39;
k_22 = G__40;
n_23 = G__41;
c_24 = G__42;
continue;
};
} else {
return [n_23, c_24]};
;break;
}

})();
const n_43 = squint_core.nth(vec___17_20, 0, null);
const c_44 = squint_core.nth(vec___17_20, 1, null);
out_1.push(({"place": ({"in": ref_3(j_10)}), "node": j_10, "as-node": null, "cost": cost_11, "rest": c_44, "futures": n_43, "r": r, "broken": broken_12}))};
if ((r < squint_core.get(W, "R"))) {
for (let G__45 of squint_core.iterable(squint_core.get(W, "agains")(j_10, d2_2))) {
const vec___46_49 = G__45;
const q_50 = squint_core.nth(vec___46_49, 0, null);
const cq_51 = squint_core.nth(vec___46_49, 1, null);
const bq_52 = squint_core.nth(vec___46_49, 2, null);
if (squint_core.truth_(((squint_core.truth_(all)) ? (all) : (squint_core.get(W, "read?")(d2_2, q_50, bq_52))))) {
out_1.push(({"place": ({"in": ref_3(j_10), "as": ref_3(q_50)}), "node": j_10, "as-node": q_50, "cost": (cost_11 + cq_51), "rest": squint_core.get(W, "cost-on")(d2_2, (r + 1), q_50), "futures": squint_core.get(W, "ways-on")(d2_2, (r + 1), q_50), "r": (r + 1), "broken": ((squint_core.truth_(broken_12)) ? (broken_12) : (bq_52))}))}
}}}
}};
return out_1;

};
var first_options = function (W, all) {
const i_1 = squint_core.get(W, "first");
const x_2 = squint_core.nth(nodes, i_1);
const ref_3 = (function (j) {
const x_4 = squint_core.nth(nodes, j);
return [squint_core.get(x_4, "key"), squint_core.get(x_4, "degree")];

});
const out_5 = [];
if (squint_core.truth_(((squint_core.truth_(all)) ? (all) : (squint_core.get(W, "reach?")(1, i_1, null))))) {
if (squint_core.truth_(((squint_core.truth_(all)) ? (all) : (squint_core.get(W, "read?")(1, -1, null))))) {
const on_6 = options(W, 1, 0, i_1, true, false);
out_5.push(({"place": ({"in": ref_3(i_1)}), "node": i_1, "as-node": null, "cost": 0, "rest": squint_core.reduce((function (acc, o) {
return Math.min(acc, (squint_core.get(o, "cost") + squint_core.get(o, "rest")));

}), Infinity, on_6), "futures": squint_core.reduce((function (acc, o) {
return (acc + squint_core.get(o, "futures"));

}), 0, on_6), "r": 0, "broken": null}))};
for (let G__7 of squint_core.iterable(squint_core.get(W, "agains")(i_1, 1))) {
const vec___8_11 = G__7;
const q_12 = squint_core.nth(vec___8_11, 0, null);
const cq_13 = squint_core.nth(vec___8_11, 1, null);
const bq_14 = squint_core.nth(vec___8_11, 2, null);
if (squint_core.truth_(((squint_core.truth_(all)) ? (all) : (squint_core.get(W, "read?")(1, q_12, bq_14))))) {
out_5.push(({"place": ({"in": ref_3(i_1), "as": ref_3(q_12)}), "node": i_1, "as-node": q_12, "cost": cq_13, "rest": squint_core.get(W, "cost-on")(1, 1, q_12), "futures": squint_core.get(W, "ways-on")(1, 1, q_12), "r": 1, "broken": bq_14}))}
}};
return out_5;

};
var sounding = function (places) {
return squint_core.mapv((function (p) {
return squint_core.get(squint_core.nth(nodes, node_of(squint_core.get(p, "in"))), "chord");

}), places).join(" ");

};
var best = function (W, how_many, enough_QMARK_) {
const h_1 = [];
const seen_2 = (new Map());
const out_3 = [];
const put_4 = (function (g, d, path, o) {
if ((squint_core.get(o, "futures") > 0)) {
return push_BANG_(h_1, [(g + squint_core.get(o, "cost") + squint_core.get(o, "rest")), (g + squint_core.get(o, "cost")), d, o, path]);
};

});
for (let G__5 of squint_core.iterable(first_options(W, false))) {
const o_6 = G__5;
put_4(0, 1, null, o_6)
};
let n_7 = 0;
let pops_8 = 0;
while(true){
if ((((squint_core.count(h_1) > 0)) && ((((pops_8 < 60000)) && ((squint_core.count(out_3) < how_many)))))) {
const vec___9_12 = pop_BANG_(h_1);
const __13 = squint_core.nth(vec___9_12, 0, null);
const g_14 = squint_core.nth(vec___9_12, 1, null);
const d_15 = squint_core.nth(vec___9_12, 2, null);
const o_16 = squint_core.nth(vec___9_12, 3, null);
const path_17 = squint_core.nth(vec___9_12, 4, null);
const path2_18 = ({"o": o_16, "up": path_17});
if (squint_core.truth_(squint_core.get(o_16, "end"))) {
const places_19 = (() => {
let p_20 = path2_18;
let acc_21 = [];
while(true){
if (squint_core.truth_(p_20)) {
let G__22 = p_20["up"];
let G__23 = (() => {
acc_21.unshift(squint_core.get(p_20["o"], "place"));
return acc_21
})();
p_20 = G__22;
acc_21 = G__23;
continue;
} else {
return acc_21};
;break;
}

})();
const s_24 = sounding(places_19);
const had_25 = seen_2.get(s_24);
const way_26 = ({"places": places_19, "cost": g_14, "readings": 1});
if (squint_core.truth_(had_25)) {
(had_25["readings"] = (squint_core.get(had_25, "readings") + 1))} else {
seen_2.set(s_24, way_26);
out_3.push(way_26)};
if (squint_core.truth_(((squint_core.truth_(enough_QMARK_)) ? (enough_QMARK_(way_26, (n_7 + 1))) : (enough_QMARK_)))) {
} else {
let G__27 = (n_7 + 1);
let G__28 = (pops_8 + 1);
n_7 = G__27;
pops_8 = G__28;
continue;
}} else {
for (let G__29 of squint_core.iterable(options(W, d_15, squint_core.get(o_16, "r"), (((squint_core.get(o_16, "as-node") == null)) ? (squint_core.get(o_16, "node")) : (squint_core.get(o_16, "as-node"))), (squint_core.get(o_16, "as-node") == null), false))) {
const o2_30 = G__29;
put_4(g_14, (d_15 + 1), path2_18, o2_30)
};
let G__31 = n_7;
let G__32 = (pops_8 + 1);
n_7 = G__31;
pops_8 = G__32;
continue;
}};break;
}
;
return out_3;

};
var said_in = function (H, s) {
const nos_1 = squint_core.get(squint_core.get(H, "numbers"), s);
if (squint_core.truth_(nos_1)) {
return `${"Reger, no"}${(((squint_core.count(nos_1) > 1)) ? ("s") : (""))??''}${". "}${nos_1.slice(0, 6).join(", ")??''}${(((squint_core.count(nos_1) > 6)) ? (`${" and "}${(squint_core.count(nos_1) - 6)}${" more"}`) : (""))??''}`} else {
return null};

};
var state_words = function (s) {
const vec___1_4 = s.split(" ");
const m_5 = squint_core.nth(vec___1_4, 0, null);
const d_6 = squint_core.nth(vec___1_4, 1, null);
if ((m_5 === "start")) {
return "the first tonic"} else {
return degree_word(m_5, d_6)};

};
var whys = function (H, state, o) {
const x_1 = squint_core.nth(nodes, squint_core.get(o, "node"));
const what_2 = squint_core.get(x_1, "degree");
const here_3 = `${squint_core.get(x_1, "mode")??''}${" "}${what_2??''}`;
const s1_4 = ((squint_core.truth_(state)) ? (`${state??''}${" > "}${what_2??''}`) : (null));
const q_5 = (((squint_core.get(o, "as-node") == null)) ? (null) : (squint_core.nth(nodes, squint_core.get(o, "as-node"))));
const s2_6 = ((squint_core.truth_(q_5)) ? (`${((squint_core.truth_(state)) ? (here_3) : (`${"start "}${squint_core.get(x_1, "mode")??''}`))??''}${" = "}${squint_core.get(q_5, "mode")??''}${" "}${squint_core.get(q_5, "degree")??''}`) : (null));
const cap_7 = (function (s) {
return `${s.slice(0, 1).toUpperCase()??''}${s.slice(1)??''}`;

});
return squint_core.filterv(squint_core.some_QMARK_, [((squint_core.truth_(s1_4)) ? (`${cap_7(degree_word(squint_core.get(x_1, "mode"), what_2))??''}${" of "}${key_words(squint_core.get(x_1, "key"))??''}${" after "}${state_words(state)??''}${": "}${(() => {
const or_8_9 = said_in(H, s1_4);
if (squint_core.truth_(or_8_9)) {
return or_8_9} else {
return "Reger never does it"};

})()??''}`) : (null)), ((squint_core.truth_(s2_6)) ? (`${chord_words(squint_core.get(x_1, "chord"))??''}${" is "}${degree_word(squint_core.get(x_1, "mode"), what_2)??''}${" of "}${key_words(squint_core.get(x_1, "key"))??''}${" and "}${degree_word(squint_core.get(q_5, "mode"), squint_core.get(q_5, "degree"))??''}${" of "}${key_words(squint_core.get(q_5, "key"))??''}${": "}${(() => {
const or_10_11 = said_in(H, s2_6);
if (squint_core.truth_(or_10_11)) {
return or_10_11} else {
return "Reger never reads it so"};

})()??''}`) : (null))]);

};
var trace = function (H, W, places, pins) {
const out_1 = [];
const pins_2 = ((squint_core.truth_(pins)) ? (pins) : (({})));
const entry_3 = (function (d, opts, chosen, state) {
const pinned_4 = pins_2[(d - 1)];
const here_5 = ({"step": "way", "place": ({"id": `${d??''}`, "label": `${"chord "}${d??''}`})});
const claim_6 = (function (o, refused) {
const base_7 = ({"claim": "modulation/habit", "rule": (() => {
const or_8_9 = squint_core.get(o, "broken");
if (squint_core.truth_(or_8_9)) {
return or_8_9} else {
return "habit/share"};

})(), "by": "engine", "at": [["chord", d]], "why": (((squint_core.get(o, "broken") === "mould/off")) ? (`${"switched off: "}${whys(H, state, o).join("; ")??''}`) : (whys(H, state, o).join("; ")))});
const base_10 = (((base_7["why"] === "")) ? (({...base_7,["why"]:"The way starts on its tonic"})) : (base_7));
if (squint_core.truth_(refused)) {
return squint_core.assoc(base_10, "refused", true)} else {
return squint_core.assoc(base_10, "cost", squint_core.get(o, "cost"))};

});
const show_11 = (function (o, refused) {
const x_12 = squint_core.nth(nodes, squint_core.get(o, "node"));
const q_13 = (((squint_core.get(o, "as-node") == null)) ? (null) : (squint_core.nth(nodes, squint_core.get(o, "as-node"))));
return ({"id": place_id(squint_core.get(o, "place")), "label": `${chord_name(squint_core.get(x_12, "chord"))??''}${" · "}${place_id(squint_core.get(o, "place"))??''}`, "topos": ((squint_core.truth_(q_13)) ? (mould_id(((squint_core.truth_(state)) ? (`${squint_core.get(x_12, "mode")??''}${" "}${squint_core.get(x_12, "degree")??''}`) : (`${"start "}${squint_core.get(x_12, "mode")??''}`)), `${squint_core.get(q_13, "mode")??''}${" "}${squint_core.get(q_13, "degree")??''}`)) : (null)), "chord": squint_core.get(x_12, "chord"), "place": squint_core.get(o, "place"), "end": Boolean(squint_core.get(o, "end")), "futures": squint_core.get(o, "futures"), "claims": [claim_6(o, refused)]});

});
const same_QMARK__14 = (function (o) {
return (place_id(squint_core.get(o, "place")) === chosen);

});
const merged_15 = (() => {
const m_16 = (new Map());
for (let G__17 of squint_core.iterable(opts)) {
const o_18 = G__17;
const k_19 = place_id(squint_core.get(o_18, "place"));
const had_20 = m_16.get(k_19);
m_16.set(k_19, ((squint_core.truth_(had_20)) ? (squint_core.assoc((((squint_core.get(o_18, "rest") < squint_core.get(had_20, "rest"))) ? (o_18) : (had_20)), "futures", (squint_core.get(o_18, "futures") + squint_core.get(had_20, "futures")), "end", (() => {
const or_21_22 = squint_core.get(o_18, "end");
if (squint_core.truth_(or_21_22)) {
return or_21_22} else {
return squint_core.get(had_20, "end")};

})())) : (o_18)))
};
return Array.from(m_16.values());

})();
const fits_23 = squint_core.filterv((function (_PERCENT_1) {
const or_24_25 = same_QMARK__14(_PERCENT_1);
if (squint_core.truth_(or_24_25)) {
return or_24_25} else {
if ((squint_core.get(_PERCENT_1, "broken") == null)) {
return (squint_core.get(_PERCENT_1, "futures") > 0)} else {
return false}};

}), merged_15).sort((function (a, b) {
return ((squint_core.get(a, "cost") + squint_core.get(a, "rest")) - (squint_core.get(b, "cost") + squint_core.get(b, "rest")));

}));
const fits_26 = squint_core.vec(squint_core.sort_by((function (_PERCENT_1) {
if (((squint_core.get(_PERCENT_1, "cost") + squint_core.get(_PERCENT_1, "rest")) < Infinity)) {
return (squint_core.get(_PERCENT_1, "cost") + squint_core.get(_PERCENT_1, "rest"))} else {
return 1000000000};

}), fits_23));
const mine_27 = squint_core.first(squint_core.filter(same_QMARK__14, merged_15));
const warning_28 = ((squint_core.truth_(((squint_core.truth_(mine_27)) ? (squint_core.get(mine_27, "broken")) : (mine_27)))) ? (squint_core.get(claim_6(mine_27, true), "why")) : (((squint_core.truth_(((squint_core.truth_(pinned_4)) ? ((mine_27 == null)) : (pinned_4)))) ? ("it cannot follow the chord before") : (null))));
const alternatives_29 = squint_core.mapv((function (_PERCENT_1) {
return show_11(_PERCENT_1, false);

}), fits_26);
const alternatives_30 = ((squint_core.truth_(((squint_core.truth_(chosen)) ? ((mine_27 == null)) : (chosen)))) ? (squint_core.conj(alternatives_29, ({"id": chosen, "label": chosen, "topos": null, "place": read_id(chosen), "futures": 0, "claims": [({"claim": "modulation/fixed", "rule": "habit/step", "by": "musician", "at": [["chord", d]], "cost": 0, "why": "fixed by hand"})]}))) : (alternatives_29));
const G__15_31 = ({...here_5,["chosen"]:((squint_core.truth_(chosen)) ? (chosen) : (null)),["by"]:((squint_core.truth_(pinned_4)) ? ("musician") : ("engine")),["why"]:((squint_core.truth_(mine_27)) ? ((() => {
const or_32_33 = whys(H, state, mine_27);
if (squint_core.truth_(or_32_33)) {
return or_32_33} else {
return []};

})().join("; ")) : ("")),["remain"]:squint_core.count(alternatives_30),["alternatives"]:alternatives_30,["refused"]:squint_core.mapv((function (_PERCENT_1) {
return show_11(_PERCENT_1, true);

}), squint_core.filterv((function (_PERCENT_1) {
if (!(squint_core.get(_PERCENT_1, "broken") == null)) {
if (squint_core.not(same_QMARK__14(_PERCENT_1))) {
return (squint_core.get(_PERCENT_1, "futures") > 0)} else {
return false}} else {
return false};

}), merged_15))});
if (squint_core.truth_(warning_28)) {
return ({...G__15_31,["warning"]:warning_28})} else {
return G__15_31};

});
if (squint_core.truth_(squint_core.seq(places))) {
let d_34 = 1;
let r_35 = 0;
let i_36 = null;
let fresh_37 = true;
let state_38 = null;
while(true){
if ((d_34 <= squint_core.count(places))) {
const p_39 = squint_core.nth(places, (d_34 - 1));
const opts_40 = (((d_34 === 1)) ? (first_options(W, true)) : (options(W, (d_34 - 1), r_35, i_36, fresh_37, true)));
out_1.push(entry_3(d_34, opts_40, place_id(p_39), state_38));
const j_41 = node_of(squint_core.get(p_39, "in"));
const q_42 = ((squint_core.truth_(squint_core.get(p_39, "as"))) ? (node_of(squint_core.get(p_39, "as"))) : (null));
let G__43 = (d_34 + 1);
let G__44 = ((squint_core.truth_(q_42)) ? ((r_35 + 1)) : (r_35));
let G__45 = ((squint_core.truth_(q_42)) ? (q_42) : (j_41));
let G__46 = squint_core.not(q_42);
let G__47 = ((squint_core.truth_(q_42)) ? (state_of(q_42, false)) : (state_of(j_41, (d_34 === 1))));
d_34 = G__43;
r_35 = G__44;
i_36 = G__45;
fresh_37 = G__46;
state_38 = G__47;
continue;
};break;
}
} else {
const last_d_48 = squint_core.reduce(squint_core.max, 1, squint_core.map((function (_PERCENT_1) {
return (Number(_PERCENT_1) + 1);

}), Object.keys(pins_2)));
for (let G__49 of squint_core.iterable(squint_core.range(1, (last_d_48 + 1)))) {
const d_50 = G__49;
const pinned_51 = pins_2[(d_50 - 1)];
out_1.push((() => {
const G__16_52 = ({"step": "way", "place": ({"id": `${d_50??''}`, "label": `${"chord "}${d_50??''}`}), "chosen": ((squint_core.truth_(pinned_51)) ? (pinned_51) : (null)), "by": ((squint_core.truth_(pinned_51)) ? ("musician") : ("engine")), "why": "", "remain": ((squint_core.truth_(pinned_51)) ? (1) : (0)), "refused": [], "alternatives": ((squint_core.truth_(pinned_51)) ? ([({"id": pinned_51, "label": pinned_51, "topos": null, "place": read_id(pinned_51), "futures": 0, "claims": [({"claim": "modulation/fixed", "rule": "habit/step", "by": "musician", "at": [["chord", d_50]], "cost": 0, "why": "fixed by hand"})]})]) : ([]))});
if (squint_core.truth_(pinned_51)) {
return ({...G__16_52,["warning"]:`${"no way passes through everything fixed within "}${squint_core.get(W, "M")??''}${" chords and "}${squint_core.get(W, "R")??''}${" read again"}`})} else {
return G__16_52};

})())
}};
return out_1;

};
var heard_QMARK_ = function (H, places) {
const C_1 = make_costs(H, false);
let d_2 = 0;
let state_3 = null;
let fresh_4 = true;
while(true){
if ((d_2 >= squint_core.count(places))) {
return true} else {
const p_5 = squint_core.nth(places, d_2);
const j_6 = node_of(squint_core.get(p_5, "in"));
const q_7 = ((squint_core.truth_(squint_core.get(p_5, "as"))) ? (node_of(squint_core.get(p_5, "as"))) : (null));
const here_8 = state_of(j_6, (d_2 === 0));
if (squint_core.truth_((() => {
const or_9_10 = ((squint_core.truth_(state_3)) ? ((squint_core.get(C_1, "step")(state_3, squint_core.get(squint_core.nth(nodes, j_6), "degree"), fresh_4) == null)) : (state_3));
if (squint_core.truth_(or_9_10)) {
return or_9_10} else {
if (squint_core.truth_(q_7)) {
return (squint_core.get(C_1, "again")(here_8, state_of(q_7, false)) == null)} else {
return q_7}};

})())) {
return false} else {
let G__11 = (d_2 + 1);
let G__12 = ((squint_core.truth_(q_7)) ? (state_of(q_7, false)) : (here_8));
let G__13 = squint_core.not(q_7);
d_2 = G__11;
state_3 = G__12;
fresh_4 = G__13;
continue;
};
};
;break;
}
;

};
var system = function (examples, from, to, opts) {
const H_1 = habits(examples, null);
return ({"id": "modulation", "title": `${from??''}${" to "}${to??''}`, "given": ({"from": from, "to": to}), "moment": null, "pins": true, "topoi": moulds(H_1), "run": (function (o) {
const W_2 = world(H_1, squint_core.merge(({"from": from, "to": to}), ((squint_core.truth_(opts)) ? (opts) : (({}))), ({"off": squint_core.get(o, "off"), "pins": squint_core.get(o, "pins")})));
const b_3 = best(W_2, 1, null);
return trace(H_1, W_2, ((squint_core.truth_(squint_core.seq(b_3))) ? (squint_core.get(squint_core.first(b_3), "places")) : ([])), squint_core.get(o, "pins"));

})});

};
var own_ways = function (examples, from, to) {
const a_4 = read_name(from);
const b_5 = read_name(to);
const vec___1_6 = keys_range;
const lo_7 = squint_core.nth(vec___1_6, 0, null);
const hi_8 = squint_core.nth(vec___1_6, 1, null);
return squint_core.vec(squint_core.keep((function (e) {
const x_9 = read_name(squint_core.get(e, "from"));
const y_10 = read_name(squint_core.get(e, "to"));
const by_11 = (squint_core.get(a_4, "tonic") - squint_core.get(x_9, "tonic"));
if ((((squint_core.get(a_4, "mode") === squint_core.get(x_9, "mode"))) && ((((squint_core.get(b_5, "mode") === squint_core.get(y_10, "mode"))) && (((squint_core.get(b_5, "tonic") - squint_core.get(a_4, "tonic")) === (squint_core.get(y_10, "tonic") - squint_core.get(x_9, "tonic")))))))) {
const mv_12 = (function (p__17) {
const vec___13_16 = p__17;
const k_17 = squint_core.nth(vec___13_16, 0, null);
const d_18 = squint_core.nth(vec___13_16, 1, null);
const q_19 = read_name(k_17);
const f_20 = (squint_core.get(q_19, "tonic") + by_11);
if ((((f_20 >= lo_7)) && ((f_20 <= hi_8)))) {
return [squint_core.get(t.key_of(f_20, squint_core.get(q_19, "mode")), "name"), d_18];
};

});
const places_21 = squint_core.reduce((function (acc, c) {
const p_22 = (() => {
const G__18_23 = ({"in": mv_12(squint_core.get(c, "in"))});
if (squint_core.truth_(squint_core.get(c, "as"))) {
return ({...G__18_23,["as"]:mv_12(squint_core.get(c, "as"))})} else {
return G__18_23};

})();
const q_24 = acc.at(-1);
if (squint_core.truth_(((squint_core.truth_(q_24)) ? ((() => {
const and_25_26 = squint_core.get(p_22, "in");
if (squint_core.truth_(and_25_26)) {
const and_27_28 = squint_core.get(q_24, "in");
if (squint_core.truth_(and_27_28)) {
return (squint_core.get(squint_core.nth(nodes, node_of((() => {
const or_29_30 = squint_core.get(q_24, "as");
if (squint_core.truth_(or_29_30)) {
return or_29_30} else {
return squint_core.get(q_24, "in")};

})())), "chord") === squint_core.get(squint_core.nth(nodes, node_of(squint_core.get(p_22, "in"))), "chord"))} else {
return and_27_28};
} else {
return and_25_26};

})()) : (q_24)))) {
if (squint_core.truth_(squint_core.get(p_22, "as"))) {
(q_24["as"] = squint_core.get(p_22, "as"))};
return acc;
} else {
acc.push(p_22);
return acc;
};

}), [], squint_core.get(e, "chords"));
if (squint_core.every_QMARK_((function (p) {
const and_31_32 = squint_core.get(p, "in");
if (squint_core.truth_(and_31_32)) {
if (!squint_core.contains_QMARK_(p, "as")) {
return true} else {
return squint_core.get(p, "as")}} else {
return and_31_32};

}), places_21)) {
return ({"id": squint_core.get(e, "id"), "page": squint_core.get(e, "page"), "moved": by_11, "places": places_21, "note": squint_core.get(e, "note"), "example": e});
};
};

}), examples));

};

export { moulds, number_of, key_words, first_options, readings, trace, tonic_of, sounding, node_of, whys, chord_parts, chord_words, place_id, read_name, heard_QMARK_, mould_id, read_id, degree_words, keys_range, chord_name, events, nodes, degree_word, chord_of, habits, system, best, options, own_ways, make_costs, world }

// SPDX-License-Identifier: MPL-2.0
// GENERATED from engine/ways.cljc by Squint 0.16.220 (tools/compile.mjs): do not edit; edit the .cljc and compile again.
import * as squint_core from './squint-core.mjs';
import * as t from '../../89-elaboration/kairotic/tonal.mjs';
var readings = ({"major": ({"IV": [-1, "M"], "VII": [-2, "M"], "I": [0, "M"], "v": [1, "m"], "vii": [5, "d", true], "ii": [2, "m"], "iii": [4, "m"], "iv": [-1, "m"], "V/V": [2, "M"], "V": [1, "M", true], "N": [-5, "M"], "vi": [3, "m"]}), "minor": ({"IV": [-1, "M"], "VII": [-2, "M"], "v": [1, "m"], "vii": [5, "d", true], "ii": [2, "d"], "ii-dorian": [2, "m"], "iv": [-1, "m"], "V/V": [2, "M"], "V": [1, "M", true], "VI": [-4, "M"], "III": [-3, "M"], "N": [-5, "M"], "i": [0, "m"]})});
var chromatic = ({"major": ({"V7": [1, "s", true, "V", ["I"]], "vii7": [5, "o", true, "V", ["I", "V"]], "Ger": [-4, "g", false, "N", ["V"]], "vii7/V": [6, "o", false, null, ["V", "Ger-passing"]], "Ger-passing": [-4, "g", false, null, ["V"]], "I+": [0, "+", false, "tonic", []], "VI+": [-4, "+", false, null, ["V"]]}), "minor": ({"V7": [1, "s", true, "V", ["i"]], "vii7": [5, "o", true, "V", ["i", "V"]], "Ger": [-4, "g", false, "N", ["V"]], "vii7/V": [6, "o", false, null, ["V", "Ger-passing"]], "Ger-passing": [-4, "g", false, null, ["V"]], "III+": [-3, "+", false, "tonic", []]})});
var row = function (mode, d) {
const or_1_2 = squint_core.get(squint_core.get(readings, mode), d);
if (squint_core.truth_(or_1_2)) {
return or_1_2} else {
return squint_core.get(squint_core.get(chromatic, mode), d)};

};
var enharmonies = [["seventh-to-sixth", "V7", "Ger", "the 7th sounds as an augmented 6th, which opens to the octave: a semitone lower", "9.1"], ["sixth-to-seventh", "Ger", "V7", "the augmented 6th sounds as a 7th, which falls: a semitone higher", "9.2"], ["diminished", "vii7", "vii7", "the diminished 7th divides the octave in four, and each of its tones can be a leading tone", "9.3"], ["diminished", "vii7", "vii7/V", "the diminished 7th sounds as the one on the raised 4th, which goes to the 6/4", "9.3"], ["augmented", "III+", "VI+", "the augmented triad divides the octave in three: its bass is a flat 6th, and falls to the dominant", "9.4"], ["augmented", "I+", "VI+", "the augmented triad divides the octave in three: its bass is a flat 6th, and falls to the dominant", "9.4"]];
var degree_words = ({"IV": "the subdominant", "VII": "the VII", "I": "the tonic", "v": "the minor dominant", "vii": "the diminished vii", "ii": "the ii", "ii-dorian": "the minor ii (Dorian sixth)", "iii": "the iii", "III+": "the augmented III", "iv": "the minor subdominant", "vii7": "the diminished 7th", "Ger": "the augmented 6th", "V/V": "the dominant of the dominant", "Ger-passing": "the augmented 6th", "VI+": "the augmented triad on the flat 6th", "I+": "the tonic with its 5th raised", "V": "the dominant", "VI": "the VI", "vii7/V": "the diminished 7th on the raised 4th", "III": "the III", "V7": "the dominant 7th", "N": "the Neapolitan", "i": "the tonic", "vi": "the vi"});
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
const r_1 = row(squint_core.get(k, "mode"), d);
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
const G__7_8 = q_6;
switch (G__7_8) {case "M":
return `${n_7.slice(0, 1).toUpperCase()??''}${n_7.slice(1)??''}`;

break;
case "m":
return n_7;

break;
case "d":
return `${n_7??''}${"°"}`;

break;
default:
return `${n_7.slice(0, 1).toUpperCase()??''}${n_7.slice(1)??''}${({"s": "7", "g": "+6", "o": "°7", "+": "+"})[q_6]??''}`};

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
return `${n_7.slice(0, 1).toUpperCase()??''}${n_7.slice(1)??''}${" "}${({"M": "major", "m": "minor", "d": "diminished", "s": "with its 7th", "g": "with its augmented 6th", "o": "with its diminished 7th", "+": "augmented"})[q_6]??''}`;

};
var keys_range = [-15, 19];
var nodes_of = function (table) {
const vec___1_4 = keys_range;
const lo_5 = squint_core.nth(vec___1_4, 0, null);
const hi_6 = squint_core.nth(vec___1_4, 1, null);
return squint_core.lazy((function* () {
for (let G__7 of squint_core.iterable(squint_core.range(lo_5, (hi_6 + 1)))) {
const f_8 = G__7;
for (let G__9 of squint_core.iterable(["major", "minor"])) {
const mode_10 = G__9;
for (let G__11 of squint_core.iterable(Object.keys(squint_core.get(table, mode_10)))) {
const d_12 = G__11;
yield (yield* (function* () {
const k_13 = t.key_of(f_8, mode_10);
return ({"key": squint_core.get(k_13, "name"), "mode": mode_10, "degree": d_12, "chord": chord_of(k_13, d_12), "tonic-at": f_8, "dominant": Boolean(squint_core.nth(row(mode_10, d_12), 2, false)), "tonic": (((d_12 === "I")) || ((d_12 === "i")))});

})());
}
}
}
return null;

}));

};
var plain = squint_core.vec(nodes_of(readings));
var nodes = squint_core.vec(squint_core.concat(plain, nodes_of(chromatic)));
var plain_count = squint_core.count(plain);
var chromatic_QMARK_ = function (i) {
return (i >= plain_count);

};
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
plain.forEach((function (x, i) {
if (squint_core.truth_(m_1.has(squint_core.get(x, "chord")))) {
} else {
m_1.set(squint_core.get(x, "chord"), [])};
return m_1.get(squint_core.get(x, "chord")).push(i);

}));
return m_1;

})();
var node_of = function (p__8) {
const vec___1_4 = p__8;
const k_5 = squint_core.nth(vec___1_4, 0, null);
const d_6 = squint_core.nth(vec___1_4, 1, null);
return index.get(`${k_5??''}${" "}${d_6??''}`);

};
var pc = function (f) {
return squint_core.mod((7 * squint_core.mod(f, 12)), 12);

};
var pcs = function (c) {
const vec___1_4 = chord_parts(c);
const f_5 = squint_core.nth(vec___1_4, 0, null);
const q_6 = squint_core.nth(vec___1_4, 1, null);
const G__9_7 = q_6;
switch (G__9_7) {case "o":
return `o${squint_core.mod(pc(f_5), 3)??''}`;

break;
case "+":
return `${"+"}${squint_core.mod(pc(f_5), 4)??''}`;

break;
default:
return `s${pc(f_5)??''}`};

};
var on_sound = (() => {
const m_1 = (new Map());
nodes.forEach((function (x, i) {
if (squint_core.truth_(chromatic_QMARK_(i))) {
const k_2 = `${squint_core.get(x, "degree")??''}${" "}${pcs(squint_core.get(x, "chord"))??''}`;
if (squint_core.truth_(m_1.has(k_2))) {
} else {
m_1.set(k_2, [])};
return m_1.get(k_2).push(i);
};

}));
return m_1;

})();
var nearer_QMARK_ = function (f, g, to) {
const a_1 = Math.abs((f - to));
const b_2 = Math.abs((g - to));
if ((a_1 < b_2)) {
return true} else {
if ((a_1 === b_2)) {
return (Math.abs(f) < Math.abs(g))} else {
return false}};

};
var respelled = function (i, to) {
const x_1 = squint_core.nth(nodes, i);
const out_2 = (new Map());
for (let G__3 of squint_core.iterable(enharmonies)) {
const vec___4_7 = G__3;
const __8 = squint_core.nth(vec___4_7, 0, null);
const a_9 = squint_core.nth(vec___4_7, 1, null);
const b_10 = squint_core.nth(vec___4_7, 2, null);
if ((a_9 === squint_core.get(x_1, "degree"))) {
for (let G__11 of squint_core.iterable((() => {
const or_12_13 = on_sound.get(`${b_10??''}${" "}${pcs(squint_core.get(x_1, "chord"))??''}`);
if (squint_core.truth_(or_12_13)) {
return or_12_13} else {
return []};

})())) {
const j_14 = G__11;
const y_15 = squint_core.nth(nodes, j_14);
const k_16 = `${b_10??''}${" "}${squint_core.get(y_15, "mode")??''}${" "}${pc(squint_core.get(y_15, "tonic-at"))??''}`;
const had_17 = out_2.get(k_16);
if ((((pc(squint_core.get(x_1, "tonic-at")) === pc(squint_core.get(y_15, "tonic-at")))) || ((((a_9 === "vii7")) && ((pc(squint_core.nth(chord_parts(squint_core.get(x_1, "chord")), 0)) === pc(squint_core.nth(chord_parts(squint_core.get(y_15, "chord")), 0)))))))) {
} else {
if (squint_core.truth_((((had_17 == null)) || (nearer_QMARK_(squint_core.get(y_15, "tonic-at"), squint_core.get(squint_core.nth(nodes, had_17), "tonic-at"), to))))) {
out_2.set(k_16, j_14)}}
}}
};
return Array.from(out_2.values());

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
var place_id = function (p__10) {
const map___1_3 = p__10;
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
const name_2 = (function (p__11) {
const vec___3_6 = p__11;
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
const G__12_25 = kind_22;
switch (G__12_25) {case "start":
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
const rows_1 = squint_core.vec(squint_core.mapcat((function (p__13) {
const vec___2_5 = p__13;
const s_6 = squint_core.nth(vec___2_5, 0, null);
const m_7 = squint_core.nth(vec___2_5, 1, null);
return squint_core.map((function (p__14) {
const vec___8_11 = p__14;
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

}), squint_core.mapv((function (p__15) {
const vec___21_24 = p__15;
const s_25 = squint_core.nth(vec___21_24, 0, null);
const what_26 = squint_core.nth(vec___21_24, 1, null);
const n_27 = squint_core.nth(vec___21_24, 2, null);
const nos_28 = squint_core.get(H, "numbers")[`${s_25??''}${" = "}${what_26??''}`];
return ({"family": "pivot", "why": `${said_14(s_25)??''}${" read again as "}${said_14(what_26)??''}`, "numbers": nos_28, "n": n_27, "state": s_25, "source": ({"book": "Max Reger, Supplement to the Theory of Modulation (1904)", "ref": `${"nos. "}${nos_28.join(", ")??''}`}), "holes": ["key", "new-key"], "id": mould_id(s_25, what_26), "what": what_26});

}), rows_1)));

};
var enharmonic_moulds = function (examples) {
return squint_core.vec(squint_core.lazy((function* () {
for (let G__1 of squint_core.iterable(enharmonies)) {
const vec___2_5 = G__1;
const family_6 = squint_core.nth(vec___2_5, 0, null);
const a_7 = squint_core.nth(vec___2_5, 1, null);
const b_8 = squint_core.nth(vec___2_5, 2, null);
const why_9 = squint_core.nth(vec___2_5, 3, null);
const section_10 = squint_core.nth(vec___2_5, 4, null);
for (let G__11 of squint_core.iterable(["major", "minor"])) {
const m1_12 = G__11;
for (let G__13 of squint_core.iterable(["major", "minor"])) {
const m2_14 = G__13;
if (squint_core.truth_((yield* (function* () {
const and_15_16 = row(m1_12, a_7);
if (squint_core.truth_(and_15_16)) {
return row(m2_14, b_8)} else {
return and_15_16};

})()))) {
yield (yield* (function* () {
const s_17 = `${m1_12??''}${" "}${a_7??''}`;
const what_18 = `${m2_14??''}${" "}${b_8??''}`;
const nos_19 = squint_core.vec(squint_core.distinct(squint_core.keep((function (e) {
if (squint_core.truth_(squint_core.some((function (c) {
const and_20_21 = squint_core.get(c, "as");
if (squint_core.truth_(and_20_21)) {
if ((squint_core.nth(squint_core.get(c, "in"), 1) === a_7)) {
if ((squint_core.nth(squint_core.get(c, "as"), 1) === b_8)) {
if ((squint_core.get(read_name(squint_core.nth(squint_core.get(c, "in"), 0)), "mode") === m1_12)) {
return (squint_core.get(read_name(squint_core.nth(squint_core.get(c, "as"), 0)), "mode") === m2_14)} else {
return false}} else {
return false}} else {
return false}} else {
return and_20_21};

}), squint_core.get(e, "chords")))) {
return squint_core.get(e, "id");
};

}), examples)));
return ({"family": family_6, "why": `${degree_word(m1_12, a_7)??''}${" in "}${m1_12??''}${" read again as "}${degree_word(m2_14, b_8)??''}${" in "}${m2_14??''}${": "}${why_9??''}`, "numbers": nos_19, "n": squint_core.count(nos_19), "state": s_17, "source": ({"book": "Job IJzerman, Harmony, Counterpoint, Partimento, chapter 9", "ref": `${"section "}${section_10??''}${((squint_core.truth_(squint_core.seq(nos_19))) ? (`${", ex. "}${nos_19.join(", ")??''}`) : (""))??''}`}), "holes": ["key", "new-key"], "id": mould_id(s_17, what_18), "what": what_18});

})());}
}
}
}
return null;

})));

};
var state_of = function (i, first_QMARK_) {
const x_1 = squint_core.nth(nodes, i);
if (squint_core.truth_(first_QMARK_)) {
return `${"start "}${squint_core.get(x_1, "mode")??''}`} else {
return `${squint_core.get(x_1, "mode")??''}${" "}${squint_core.get(x_1, "degree")??''}`};

};
var edges = function (H, p__16) {
const map___1_3 = p__16;
const map___1_4 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___1_3))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___1_3))) ? (map___1_3) : (squint_core.seq_to_map_for_destructuring(map___1_3)))) : (map___1_3));
const off_5 = squint_core.get(map___1_4, "off");
const beyond_6 = squint_core.get(map___1_4, "beyond");
const enharmonic_7 = squint_core.get(map___1_4, "enharmonic");
const goal_at_8 = squint_core.get(map___1_4, "goal-at");
const N_9 = ((squint_core.truth_(enharmonic_7)) ? (squint_core.count(nodes)) : (plain_count));
const off_10 = squint_core.set(((squint_core.truth_(off_5)) ? (off_5) : ([])));
const C_11 = make_costs(H, beyond_6);
const must_QMARK__12 = (function (i) {
const and_13_14 = chromatic_QMARK_(i);
if (squint_core.truth_(and_13_14)) {
return !(squint_core.get(squint_core.nth(nodes, i), "degree") === "Ger-passing")} else {
return and_13_14};

});
const coloured_15 = (function (s, x, y, fresh) {
const vec___16_19 = (() => {
const or_20_21 = squint_core.get(squint_core.get(chromatic, squint_core.get(x, "mode")), squint_core.get(x, "degree"));
if (squint_core.truth_(or_20_21)) {
return or_20_21} else {
return []};

})();
const __22 = squint_core.nth(vec___16_19, 0, null);
const __23 = squint_core.nth(vec___16_19, 1, null);
const __24 = squint_core.nth(vec___16_19, 2, null);
const like_25 = squint_core.nth(vec___16_19, 3, null);
const after_26 = squint_core.nth(vec___16_19, 4, null);
const into_27 = squint_core.nth((() => {
const or_28_29 = squint_core.get(squint_core.get(chromatic, squint_core.get(y, "mode")), squint_core.get(y, "degree"));
if (squint_core.truth_(or_28_29)) {
return or_28_29} else {
return []};

})(), 3, null);
if (squint_core.truth_(after_26)) {
if (squint_core.truth_(after_26.includes(squint_core.get(y, "degree")))) {
return bits((1 / squint_core.count(after_26)));
}} else {
if ((into_27 === "tonic")) {
if (squint_core.truth_(squint_core.get(x, "tonic"))) {
return squint_core.get(C_11, "step")(s, "V", fresh);
}} else {
if (squint_core.truth_(into_27)) {
return squint_core.get(C_11, "step")(s, into_27, fresh)} else {
return null}}};

});
const steps_memo_30 = (new Map());
const agains_memo_31 = (new Map());
const steps_32 = (function (i, first_QMARK_, fresh) {
const k_33 = `${i??''}${((squint_core.truth_(first_QMARK_)) ? ("s") : (""))??''}${((squint_core.truth_(fresh)) ? ("f") : (""))??''}`;
if (squint_core.truth_(steps_memo_30.has(k_33))) {
} else {
const s_34 = state_of(i, first_QMARK_);
const x_35 = squint_core.nth(nodes, i);
steps_memo_30.set(k_33, squint_core.filterv(squint_core.some_QMARK_, squint_core.lazy((function* () {
for (let G__36 of squint_core.iterable(in_key.get(squint_core.get(x_35, "key")))) {
const j_37 = G__36;
if ((((j_37 < N_9)) && (!(squint_core.get(squint_core.nth(nodes, j_37), "chord") === squint_core.get(x_35, "chord"))))) {
yield ((squint_core.truth_((yield* (function* () {
const or_38_39 = chromatic_QMARK_(i);
if (squint_core.truth_(or_38_39)) {
return or_38_39} else {
return chromatic_QMARK_(j_37)};

})()))) ? ((yield* (function* () {
const c_40 = coloured_15(s_34, x_35, squint_core.nth(nodes, j_37), fresh);
if ((c_40 == null)) {
return null} else {
return [j_37, c_40, null];
};

})())) : ((yield* (function* () {
const c_41 = squint_core.get(C_11, "step")(s_34, squint_core.get(squint_core.nth(nodes, j_37), "degree"), fresh);
if ((c_41 == null)) {
return [j_37, squint_core.get(C_11, "unheard")(s_34), "habit/step"]} else {
return [j_37, c_41, null]};

})())));}
}
return null;

}))))};
return steps_memo_30.get(k_33);

});
const agains_42 = (function (i, first_QMARK_) {
const k_43 = `${i??''}${((squint_core.truth_(first_QMARK_)) ? ("s") : (""))??''}`;
if (squint_core.truth_(agains_memo_31.has(k_43))) {
} else {
const s_44 = state_of(i, first_QMARK_);
const x_45 = squint_core.nth(nodes, i);
agains_memo_31.set(k_43, ((squint_core.truth_(chromatic_QMARK_(i))) ? ((() => {
const js_46 = respelled(i, goal_at_8);
const c_47 = bits((1 / Math.max(1, squint_core.count(js_46))));
return squint_core.mapv((function (j) {
return [j, c_47, ((squint_core.truth_(off_10.has(mould_id(s_44, state_of(j, false))))) ? ("mould/off") : (null))];

}), js_46);

})()) : (squint_core.vec(squint_core.lazy((function* () {
for (let G__48 of squint_core.iterable(on_chord.get(squint_core.get(x_45, "chord")))) {
const j_49 = G__48;
if (!(squint_core.get(squint_core.nth(nodes, j_49), "key") === squint_core.get(x_45, "key"))) {
yield (yield* (function* () {
const what_50 = state_of(j_49, false);
const c_51 = squint_core.get(C_11, "again")(s_44, what_50);
if (squint_core.truth_(off_10.has(mould_id(s_44, what_50)))) {
return [j_49, ((squint_core.truth_(c_51)) ? (c_51) : (squint_core.get(C_11, "unheard")(s_44))), "mould/off"]} else {
if ((c_51 == null)) {
return [j_49, squint_core.get(C_11, "unheard")(s_44), "habit/again"]} else {
return [j_49, c_51, null]}};

})());}
}
return null;

}))))))};
return agains_memo_31.get(k_43);

});
return ({"steps": steps_32, "agains": agains_42, "must?": must_QMARK__12, "stop-cost": (function (i) {
return squint_core.get(C_11, "stop")(state_of(i, false));

})});

};
var world = function (H, p__17) {
const map___1_3 = p__17;
const map___1_4 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___1_3))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___1_3))) ? (map___1_3) : (squint_core.seq_to_map_for_destructuring(map___1_3)))) : (map___1_3));
const from_5 = squint_core.get(map___1_4, "from");
const to_6 = squint_core.get(map___1_4, "to");
const chords_7 = squint_core.get(map___1_4, "chords");
const again_8 = squint_core.get(map___1_4, "again");
const off_9 = squint_core.get(map___1_4, "off");
const pins_10 = squint_core.get(map___1_4, "pins");
const beyond_11 = squint_core.get(map___1_4, "beyond");
const enharmonic_12 = squint_core.get(map___1_4, "enharmonic");
const M_13 = ((squint_core.truth_(chords_7)) ? (chords_7) : (9));
const R_14 = ((squint_core.truth_(again_8)) ? (again_8) : (5));
const w1_15 = (R_14 + 1);
const w_16 = ((squint_core.truth_(enharmonic_12)) ? ((2 * w1_15)) : (w1_15));
const N_17 = ((squint_core.truth_(enharmonic_12)) ? (squint_core.count(nodes)) : (plain_count));
const pins_18 = ((squint_core.truth_(pins_10)) ? (pins_10) : (({})));
const goal_19 = tonic_of(to_6);
const first_node_20 = tonic_of(from_5);
const E_21 = edges(H, ({"off": off_9, "beyond": beyond_11, "enharmonic": enharmonic_12, "goal-at": squint_core.get(squint_core.nth(nodes, goal_19), "tonic-at")}));
const must_QMARK__22 = squint_core.get(E_21, "must?");
const steps_23 = (function (i, d, fresh) {
return squint_core.get(E_21, "steps")(i, (((d === 1)) && (fresh)), fresh);

});
const agains_24 = (function (i, d) {
return squint_core.get(E_21, "agains")(i, (d === 1));

});
const done_QMARK__25 = (function (r) {
if (squint_core.not(enharmonic_12)) {
return true} else {
return (r >= w1_15)};

});
const left_QMARK__26 = (function (r) {
return (squint_core.mod(r, w1_15) < R_14);

});
const spent_27 = (function (r, i) {
if (squint_core.truth_((() => {
const and_28_29 = chromatic_QMARK_(i);
if (squint_core.truth_(and_28_29)) {
return (r < w1_15)} else {
return and_28_29};

})())) {
return (r + 1 + w1_15)} else {
return (r + 1)};

});
const pin_at_30 = (function (d) {
const p_31 = pins_18[(d - 1)];
if (squint_core.truth_(p_31)) {
const x_32 = read_id(p_31);
return [node_of(squint_core.get(x_32, "in")), ((squint_core.truth_(squint_core.get(x_32, "as"))) ? (node_of(squint_core.get(x_32, "as"))) : (-1))];
};

});
const pin_33 = squint_core.vec(squint_core.map((function (d) {
if ((d === 0)) {
return null} else {
return pin_at_30(d)};

}), squint_core.range((M_13 + 2))));
const kept_of_34 = (function (memo, f) {
return function (i, d, fresh) {
const es_35 = f(i, d, fresh);
if (squint_core.truth_(memo.has(es_35))) {
} else {
memo.set(es_35, es_35.filter((function (e) {
return (e[2] == null);

})))};
return memo.get(es_35);

};

});
const steps_kept_36 = kept_of_34((new Map()), steps_23);
const agains_kept_37 = kept_of_34((new Map()), agains_24);
const reach_QMARK__38 = (function (d, j, broken) {
const p_39 = squint_core.nth(pin_33, d);
if (squint_core.truth_(p_39)) {
return (squint_core.nth(p_39, 0) === j)} else {
return (broken == null)};

});
const read_QMARK__40 = (function (d, j, broken) {
const p_41 = squint_core.nth(pin_33, d);
if (squint_core.truth_(p_41)) {
return (squint_core.nth(p_41, 1) === j)} else {
return (broken == null)};

});
const stop_cost_42 = squint_core.get(E_21, "stop-cost");
const size_43 = ((M_13 + 2) * w_16 * N_17);
const blank_44 = (function (v) {
return (new Float64Array(size_43)).fill(v);

});
const nF_45 = blank_44(0);
const nA_46 = blank_44(0);
const cF_47 = blank_44(Infinity);
const cA_48 = blank_44(Infinity);
const at_49 = (function (d, r, i) {
return ((((d * w_16) + r) * N_17) + i);

});
const last_pin_50 = squint_core.reduce(squint_core.max, 0, squint_core.map((function (k) {
return (Number(k) + 1);

}), Object.keys(pins_18)));
let d_51 = M_13;
while(true){
if ((d_51 >= 1)) {
let r_52 = (w_16 - 1);
while(true){
if ((r_52 >= 0)) {
const go_53 = (function (i, fresh) {
let k_54 = 0;
let n_55 = 0;
let c_56 = Infinity;
let es_57 = (((d_51 === M_13)) ? ([]) : (((squint_core.truth_(squint_core.nth(pin_33, (d_51 + 1)))) ? (steps_23(i, d_51, fresh)) : (steps_kept_36(i, d_51, fresh)))));
while(true){
if ((k_54 < squint_core.count(es_57))) {
const e_58 = es_57[k_54];
const j_59 = e_58[0];
const cost_60 = e_58[1];
if (squint_core.truth_((((d_51 < M_13)) && (reach_QMARK__38((d_51 + 1), j_59, e_58[2]))))) {
const q_61 = at_49((d_51 + 1), r_52, j_59);
const stop_QMARK__62 = (((j_59 === goal_19)) && ((() => {
const and_63_64 = squint_core.get(squint_core.nth(nodes, i), "dominant");
if (squint_core.truth_(and_63_64)) {
if (((d_51 + 1) >= last_pin_50)) {
const and_65_66 = done_QMARK__25(r_52);
if (squint_core.truth_(and_65_66)) {
return read_QMARK__40((d_51 + 1), -1, null)} else {
return and_65_66};
} else {
return false}} else {
return and_63_64};

})()));
let G__67 = (k_54 + 1);
let G__68 = (n_55 + nF_45[q_61] + ((squint_core.truth_(stop_QMARK__62)) ? (1) : (0)));
let G__69 = Math.min(c_56, (cost_60 + cF_47[q_61]), ((squint_core.truth_(stop_QMARK__62)) ? ((cost_60 + stop_cost_42(j_59))) : (Infinity)));
let G__70 = es_57;
k_54 = G__67;
n_55 = G__68;
c_56 = G__69;
es_57 = G__70;
continue;
} else {
let G__71 = (k_54 + 1);
let G__72 = n_55;
let G__73 = c_56;
let G__74 = es_57;
k_54 = G__71;
n_55 = G__72;
c_56 = G__73;
es_57 = G__74;
continue;
};
} else {
return [n_55, c_56]};
;break;
}
;

});
let i_75 = 0;
while(true){
if ((i_75 < N_17)) {
const vec___76_79 = go_53(i_75, false);
const n_80 = squint_core.nth(vec___76_79, 0, null);
const c_81 = squint_core.nth(vec___76_79, 1, null);
(nA_46[at_49(d_51, r_52, i_75)] = n_80);
(cA_48[at_49(d_51, r_52, i_75)] = c_81);
let G__82 = (i_75 + 1);
i_75 = G__82;
continue;
};break;
}
;
let i_83 = 0;
while(true){
if ((i_83 < N_17)) {
const vec___84_87 = ((squint_core.truth_(((squint_core.not(must_QMARK__22(i_83))) && (read_QMARK__40(d_51, -1, null))))) ? (go_53(i_83, true)) : ([0, Infinity]));
const n0_88 = squint_core.nth(vec___84_87, 0, null);
const c0_89 = squint_core.nth(vec___84_87, 1, null);
const es_90 = ((squint_core.truth_(left_QMARK__26(r_52))) ? (((squint_core.truth_(squint_core.nth(pin_33, d_51))) ? (agains_24(i_83, d_51)) : (agains_kept_37(i_83, d_51)))) : ([]));
let k_91 = 0;
let n_92 = n0_88;
let c_93 = c0_89;
while(true){
if ((k_91 < squint_core.count(es_90))) {
const e_94 = es_90[k_91];
const j_95 = e_94[0];
if (squint_core.truth_(read_QMARK__40(d_51, j_95, e_94[2]))) {
const q_96 = at_49(d_51, spent_27(r_52, i_83), j_95);
let G__97 = (k_91 + 1);
let G__98 = (n_92 + nA_46[q_96]);
let G__99 = Math.min(c_93, (e_94[1] + cA_48[q_96]));
k_91 = G__97;
n_92 = G__98;
c_93 = G__99;
continue;
} else {
let G__100 = (k_91 + 1);
let G__101 = n_92;
let G__102 = c_93;
k_91 = G__100;
n_92 = G__101;
c_93 = G__102;
continue;
}} else {
(nF_45[at_49(d_51, r_52, i_83)] = n_92);
(cF_47[at_49(d_51, r_52, i_83)] = c_93)};break;
}
;
let G__103 = (i_83 + 1);
i_83 = G__103;
continue;
};break;
}
;
let G__104 = (r_52 - 1);
r_52 = G__104;
continue;
};break;
}
;
let G__105 = (d_51 - 1);
d_51 = G__105;
continue;
};break;
}
;
return ({"M": M_13, "ways-on": (function (d, r, i) {
return nA_46[at_49(d, r, i)];

}), "ways-in": (function (d, r, i) {
return nF_45[at_49(d, r, i)];

}), "spent": spent_27, "R": R_14, "read?": read_QMARK__40, "done?": done_QMARK__25, "steps": steps_23, "goal": goal_19, "reach?": reach_QMARK__38, "stop-cost": stop_cost_42, "left?": left_QMARK__26, "last-pin": last_pin_50, "agains": agains_24, "cost-on": (function (d, r, i) {
return cA_48[at_49(d, r, i)];

}), "at": at_49, "count": ((squint_core.truth_(reach_QMARK__38(1, first_node_20, null))) ? (nF_45[at_49(1, 0, first_node_20)]) : (0)), "enharmonic": Boolean(enharmonic_12), "first": first_node_20, "must?": must_QMARK__22, "cost-in": (function (d, r, i) {
return cF_47[at_49(d, r, i)];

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
if ((d2_2 >= squint_core.get(W, "last-pin"))) {
return squint_core.get(W, "done?")(r)} else {
return false}} else {
return and_15_16};
} else {
return false}} else {
return and_13_14};

})())) {
out_1.push(({"r": r, "place": ({"in": ref_3(j_10)}), "broken": broken_12, "node": j_10, "futures": 1, "as-node": null, "cost": (cost_11 + squint_core.get(W, "stop-cost")(j_10)), "end": true, "rest": 0}))};
if (squint_core.truth_(((squint_core.not(squint_core.get(W, "must?")(j_10))) && (((squint_core.truth_(all)) ? (all) : (squint_core.get(W, "read?")(d2_2, -1, null))))))) {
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
const and_35_36 = squint_core.get(W, "done?")(r);
if (squint_core.truth_(and_35_36)) {
return squint_core.get(W, "read?")((d2_2 + 1), -1, null)} else {
return and_35_36};
} else {
return false}} else {
return and_33_34};

})()));
let G__37 = es_21;
let G__38 = (k_22 + 1);
let G__39 = (n_23 + squint_core.get(W, "ways-in")((d2_2 + 1), r, q_29) + ((squint_core.truth_(stop_QMARK__32)) ? (1) : (0)));
let G__40 = Math.min(c_24, (cq_30 + squint_core.get(W, "cost-in")((d2_2 + 1), r, q_29)), ((squint_core.truth_(stop_QMARK__32)) ? ((cq_30 + squint_core.get(W, "stop-cost")(q_29))) : (Infinity)));
es_21 = G__37;
k_22 = G__38;
n_23 = G__39;
c_24 = G__40;
continue;
} else {
let G__41 = es_21;
let G__42 = (k_22 + 1);
let G__43 = n_23;
let G__44 = c_24;
es_21 = G__41;
k_22 = G__42;
n_23 = G__43;
c_24 = G__44;
continue;
};
} else {
return [n_23, c_24]};
;break;
}

})();
const n_45 = squint_core.nth(vec___17_20, 0, null);
const c_46 = squint_core.nth(vec___17_20, 1, null);
out_1.push(({"place": ({"in": ref_3(j_10)}), "node": j_10, "as-node": null, "cost": cost_11, "rest": c_46, "futures": n_45, "r": r, "broken": broken_12}))};
if (squint_core.truth_(squint_core.get(W, "left?")(r))) {
for (let G__47 of squint_core.iterable(squint_core.get(W, "agains")(j_10, d2_2))) {
const vec___48_51 = G__47;
const q_52 = squint_core.nth(vec___48_51, 0, null);
const cq_53 = squint_core.nth(vec___48_51, 1, null);
const bq_54 = squint_core.nth(vec___48_51, 2, null);
if (squint_core.truth_(((squint_core.truth_(all)) ? (all) : (squint_core.get(W, "read?")(d2_2, q_52, bq_54))))) {
out_1.push(({"place": ({"in": ref_3(j_10), "as": ref_3(q_52)}), "node": j_10, "as-node": q_52, "cost": (cost_11 + cq_53), "rest": squint_core.get(W, "cost-on")(d2_2, squint_core.get(W, "spent")(r, j_10), q_52), "futures": squint_core.get(W, "ways-on")(d2_2, squint_core.get(W, "spent")(r, j_10), q_52), "r": squint_core.get(W, "spent")(r, j_10), "broken": ((squint_core.truth_(broken_12)) ? (broken_12) : (bq_54))}))}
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
var coloured_why = function (H, state, x) {
const vec___1_4 = state.split(" ");
const m_5 = squint_core.nth(vec___1_4, 0, null);
const d_6 = squint_core.nth(vec___1_4, 1, null);
const into_7 = squint_core.nth((() => {
const or_8_9 = squint_core.get(squint_core.get(chromatic, squint_core.get(x, "mode")), squint_core.get(x, "degree"));
if (squint_core.truth_(or_8_9)) {
return or_8_9} else {
return []};

})(), 3, null);
if (squint_core.truth_(squint_core.get(squint_core.get(chromatic, m_5), d_6))) {
return "how it resolves in IJzerman, chapter 9"} else {
if ((into_7 === "tonic")) {
return "the tonic's neighbour, in the place of a dominant (IJzerman, ex. 9.30)"} else {
if (squint_core.truth_(into_7)) {
return `${"in the place of "}${degree_word(squint_core.get(x, "mode"), into_7)??''}${(() => {
const t_10 = said_in(H, `${state??''}${" > "}${into_7??''}`);
if (squint_core.truth_(t_10)) {
return `${" ("}${t_10??''}${")"}`} else {
return ""};

})()??''}`} else {
return null}}};

};
var enharmony_why = function (x, y) {
const vec___1_4 = (() => {
const or_12_13 = squint_core.first(squint_core.filter((function (p__18) {
const vec___5_8 = p__18;
const __9 = squint_core.nth(vec___5_8, 0, null);
const a_10 = squint_core.nth(vec___5_8, 1, null);
const b_11 = squint_core.nth(vec___5_8, 2, null);
if ((a_10 === squint_core.get(x, "degree"))) {
return (b_11 === squint_core.get(y, "degree"))} else {
return false};

}), enharmonies));
if (squint_core.truth_(or_12_13)) {
return or_12_13} else {
return []};

})();
const __14 = squint_core.nth(vec___1_4, 0, null);
const __15 = squint_core.nth(vec___1_4, 1, null);
const __16 = squint_core.nth(vec___1_4, 2, null);
const why_17 = squint_core.nth(vec___1_4, 3, null);
const section_18 = squint_core.nth(vec___1_4, 4, null);
if (squint_core.truth_(why_17)) {
return `${why_17??''}${" (IJzerman, section "}${section_18??''}${"). Written again: "}${chord_words(squint_core.get(y, "chord"))??''}`;
};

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
const or_8_9 = coloured_why(H, state, x_1);
if (squint_core.truth_(or_8_9)) {
return or_8_9} else {
const or_10_11 = said_in(H, s1_4);
if (squint_core.truth_(or_10_11)) {
return or_10_11} else {
return "Reger never does it"};
};

})()??''}`) : (null)), ((squint_core.truth_(s2_6)) ? (`${chord_words(squint_core.get(x_1, "chord"))??''}${" is "}${degree_word(squint_core.get(x_1, "mode"), what_2)??''}${" of "}${key_words(squint_core.get(x_1, "key"))??''}${" and "}${degree_word(squint_core.get(q_5, "mode"), squint_core.get(q_5, "degree"))??''}${" of "}${key_words(squint_core.get(q_5, "key"))??''}${": "}${(() => {
const or_12_13 = enharmony_why(x_1, q_5);
if (squint_core.truth_(or_12_13)) {
return or_12_13} else {
const or_14_15 = said_in(H, s2_6);
if (squint_core.truth_(or_14_15)) {
return or_14_15} else {
return "Reger never reads it so"};
};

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
const G__19_31 = ({...here_5,["chosen"]:((squint_core.truth_(chosen)) ? (chosen) : (null)),["by"]:((squint_core.truth_(pinned_4)) ? ("musician") : ("engine")),["why"]:((squint_core.truth_(mine_27)) ? ((() => {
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
return ({...G__19_31,["warning"]:warning_28})} else {
return G__19_31};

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
let G__44 = ((squint_core.truth_(q_42)) ? (squint_core.get(W, "spent")(r_35, j_41)) : (r_35));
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
const G__20_52 = ({"step": "way", "place": ({"id": `${d_50??''}`, "label": `${"chord "}${d_50??''}`}), "chosen": ((squint_core.truth_(pinned_51)) ? (pinned_51) : (null)), "by": ((squint_core.truth_(pinned_51)) ? ("musician") : ("engine")), "why": "", "remain": ((squint_core.truth_(pinned_51)) ? (1) : (0)), "refused": [], "alternatives": ((squint_core.truth_(pinned_51)) ? ([({"id": pinned_51, "label": pinned_51, "topos": null, "place": read_id(pinned_51), "futures": 0, "claims": [({"claim": "modulation/fixed", "rule": "habit/step", "by": "musician", "at": [["chord", d_50]], "cost": 0, "why": "fixed by hand"})]})]) : ([]))});
if (squint_core.truth_(pinned_51)) {
return ({...G__20_52,["warning"]:`${"no way passes through everything fixed within "}${squint_core.get(W, "M")??''}${" chords and "}${squint_core.get(W, "R")??''}${" read again"}`})} else {
return G__20_52};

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
return ({"id": "modulation", "title": `${from??''}${" to "}${to??''}`, "given": ({"from": from, "to": to}), "moment": null, "pins": true, "topoi": ((squint_core.truth_(squint_core.get(opts, "enharmonic"))) ? (squint_core.vec(squint_core.concat(moulds(H_1), enharmonic_moulds([])))) : (moulds(H_1))), "run": (function (o) {
const W_2 = world(H_1, squint_core.merge(({"from": from, "to": to}), ((squint_core.truth_(opts)) ? (opts) : (({}))), ({"off": squint_core.get(o, "off"), "pins": squint_core.get(o, "pins")})));
const b_3 = best(W_2, 1, null);
return trace(H_1, W_2, ((squint_core.truth_(squint_core.seq(b_3))) ? (squint_core.get(squint_core.first(b_3), "places")) : ([])), squint_core.get(o, "pins"));

})});

};
var own_ways = function (examples, from, to) {
const a_4 = read_name(from);
const b_5 = read_name(to);
const far_6 = (function (p, q, loose) {
const d_7 = (squint_core.get(q, "tonic") - squint_core.get(p, "tonic"));
if (squint_core.truth_(loose)) {
return squint_core.mod(d_7, 12)} else {
return d_7};

});
const vec___1_8 = keys_range;
const lo_9 = squint_core.nth(vec___1_8, 0, null);
const hi_10 = squint_core.nth(vec___1_8, 1, null);
return squint_core.vec(squint_core.keep((function (e) {
const x_11 = read_name(squint_core.get(e, "from"));
const y_12 = read_name(squint_core.get(e, "to"));
const by_13 = (squint_core.get(a_4, "tonic") - squint_core.get(x_11, "tonic"));
if ((((squint_core.get(a_4, "mode") === squint_core.get(x_11, "mode"))) && ((((squint_core.get(b_5, "mode") === squint_core.get(y_12, "mode"))) && ((far_6(a_4, b_5, squint_core.get(e, "enharmonic")) === far_6(x_11, y_12, squint_core.get(e, "enharmonic")))))))) {
const mv_14 = (function (p__21) {
const vec___15_18 = p__21;
const k_19 = squint_core.nth(vec___15_18, 0, null);
const d_20 = squint_core.nth(vec___15_18, 1, null);
const q_21 = read_name(k_19);
const f0_22 = (squint_core.get(q_21, "tonic") + by_13);
const f_23 = ((squint_core.truth_((() => {
const and_24_25 = squint_core.get(e, "enharmonic");
if (squint_core.truth_(and_24_25)) {
return !(k_19 === squint_core.get(e, "from"))} else {
return and_24_25};

})())) ? ((squint_core.get(b_5, "tonic") + (squint_core.get(q_21, "tonic") - squint_core.get(y_12, "tonic")))) : (f0_22));
if ((((f_23 >= lo_9)) && ((f_23 <= hi_10)))) {
return [squint_core.get(t.key_of(f_23, squint_core.get(q_21, "mode")), "name"), d_20];
};

});
const places_26 = squint_core.reduce((function (acc, c) {
const p_27 = (() => {
const G__22_28 = ({"in": mv_14(squint_core.get(c, "in"))});
if (squint_core.truth_(squint_core.get(c, "as"))) {
return ({...G__22_28,["as"]:mv_14(squint_core.get(c, "as"))})} else {
return G__22_28};

})();
const q_29 = acc.at(-1);
if (squint_core.truth_(((squint_core.truth_(q_29)) ? ((() => {
const and_30_31 = squint_core.get(p_27, "in");
if (squint_core.truth_(and_30_31)) {
const and_32_33 = squint_core.get(q_29, "in");
if (squint_core.truth_(and_32_33)) {
return (squint_core.get(squint_core.nth(nodes, node_of((() => {
const or_34_35 = squint_core.get(q_29, "as");
if (squint_core.truth_(or_34_35)) {
return or_34_35} else {
return squint_core.get(q_29, "in")};

})())), "chord") === squint_core.get(squint_core.nth(nodes, node_of(squint_core.get(p_27, "in"))), "chord"))} else {
return and_32_33};
} else {
return and_30_31};

})()) : (q_29)))) {
if (squint_core.truth_(squint_core.get(p_27, "as"))) {
(q_29["as"] = squint_core.get(p_27, "as"))};
return acc;
} else {
acc.push(p_27);
return acc;
};

}), [], squint_core.get(e, "chords"));
if (squint_core.every_QMARK_((function (p) {
const and_36_37 = squint_core.get(p, "in");
if (squint_core.truth_(and_36_37)) {
if (!squint_core.contains_QMARK_(p, "as")) {
return true} else {
return squint_core.get(p, "as")}} else {
return and_36_37};

}), places_26)) {
return ({"id": squint_core.get(e, "id"), "page": squint_core.get(e, "page"), "moved": by_13, "places": places_26, "note": squint_core.get(e, "note"), "example": e});
};
};

}), examples));

};

export { state_of, moulds, number_of, key_words, first_options, readings, trace, tonic_of, sounding, node_of, whys, chord_parts, chord_words, place_id, read_name, chromatic, heard_QMARK_, enharmonies, mould_id, enharmonic_moulds, read_id, degree_words, keys_range, chord_name, events, nodes, edges, degree_word, chord_of, habits, system, best, options, own_ways, chromatic_QMARK_, make_costs, world, respelled }

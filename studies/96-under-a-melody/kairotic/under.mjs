// SPDX-License-Identifier: MPL-2.0
// GENERATED from engine/under.cljc by Squint 0.16.220 (tools/compile.mjs): do not edit; edit the .cljc and compile again.
import * as squint_core from './squint-core.mjs';
import * as w from '../../95-modulation/kairotic/ways.mjs';
import * as s from '../../95-modulation/kairotic/sound.mjs';
import * as t from '../../89-elaboration/kairotic/tonal.mjs';
var slots = function (notes) {
return squint_core.vec(squint_core.mapcat((function (p__7) {
const vec___1_4 = p__7;
const n_5 = squint_core.nth(vec___1_4, 0, null);
const x_6 = squint_core.nth(vec___1_4, 1, null);
return squint_core.mapv((function (k) {
return ({"midi": squint_core.get(x_6, "midi"), "note": n_5, "first": (k === 0), "strong": Boolean(squint_core.nth(squint_core.get(x_6, "strong"), k, false)), "weak": (((squint_core.get(x_6, "quarters") === 1)) && (squint_core.not(squint_core.nth(squint_core.get(x_6, "strong"), 0))))});

}), squint_core.range(squint_core.get(x_6, "quarters")));

}), squint_core.map_indexed(squint_core.vector, notes)));

};
var marks = function (ss, rhythm, toggled) {
const last_note_1 = squint_core.get(ss.at(-1), "note");
return squint_core.vec(squint_core.map_indexed((function (i, x) {
const m_2 = (() => {
const or_5_6 = (() => {
const and_3_4 = squint_core.get(x, "first");
if (squint_core.truth_(and_3_4)) {
return (squint_core.get(x, "note") === last_note_1)} else {
return and_3_4};

})();
if (squint_core.truth_(or_5_6)) {
return or_5_6} else {
const G__8_7 = rhythm;
switch (G__8_7) {case "note":
return squint_core.get(x, "first");

break;
case "strong":
return squint_core.get(x, "strong");

break;
default:
return true};
};

})();
if (squint_core.truth_((((i > 0)) && (((squint_core.truth_(toggled)) ? (toggled) : ([])).includes(i))))) {
return squint_core.not(m_2)} else {
return m_2};

}), ss));

};
var pcs_of = squint_core.mapv((function (x) {
return squint_core.mapv(t.fifths_pc, s.tones(squint_core.get(x, "chord")));

}), w.nodes);
var in_chord_QMARK_ = function (i, midi) {
return pcs_of[i].includes(squint_core.mod(midi, 12));

};
var tonic_chord = squint_core.mapv((function (x) {
return w.tonic_of(squint_core.get(x, "key"));

}), w.nodes);
var step_QMARK_ = function (a, b) {
const d_1 = Math.abs((a - b));
if ((d_1 > 0)) {
return (d_1 < 3)} else {
return false};

};
var passing = function (ss) {
return squint_core.mapv((function (x) {
const a_1 = ss.findLast((function (y) {
return (squint_core.get(y, "note") === (squint_core.get(x, "note") - 1));

}));
const b_2 = ss.find((function (y) {
return (squint_core.get(y, "note") === (squint_core.get(x, "note") + 1));

}));
return Boolean(((squint_core.truth_(a_1)) ? (((squint_core.truth_(b_2)) ? ((() => {
const and_3_4 = squint_core.get(x, "weak");
if (squint_core.truth_(and_3_4)) {
const and_5_6 = step_QMARK_(squint_core.get(a_1, "midi"), squint_core.get(x, "midi"));
if (squint_core.truth_(and_5_6)) {
return step_QMARK_(squint_core.get(x, "midi"), squint_core.get(b_2, "midi"))} else {
return and_5_6};
} else {
return and_3_4};

})()) : (b_2))) : (a_1)));

}), ss);

};
var signature = function (k, tonic) {
if ((squint_core.get(k, "mode") === "minor")) {
return (tonic - 3)} else {
return tonic};

};
var destinations = function (from, midi) {
const k_1 = w.read_name(from);
const best_2 = ({});
for (let G__3 of squint_core.iterable(w.nodes)) {
const x_4 = G__3;
if (squint_core.truth_((() => {
const and_5_6 = squint_core.get(x_4, "tonic");
if (squint_core.truth_(and_5_6)) {
if (!(squint_core.get(x_4, "key") === from)) {
return in_chord_QMARK_(w.tonic_of(squint_core.get(x_4, "key")), midi)} else {
return false}} else {
return and_5_6};

})())) {
const id_7 = `${squint_core.get(x_4, "mode")??''}${t.fifths_pc(squint_core.get(x_4, "tonic-at"))??''}`;
const had_8 = best_2[id_7];
const far_9 = (function (y) {
return ((100 * Math.abs((squint_core.get(y, "tonic-at") - squint_core.get(k_1, "tonic")))) + Math.abs(squint_core.get(y, "tonic-at")));

});
if ((((had_8 == null)) || ((far_9(x_4) < far_9(had_8))))) {
(best_2[id_7] = x_4)}}
};
return squint_core.mapv("key", squint_core.sort_by((function (x) {
return (Math.abs((signature(x, squint_core.get(x, "tonic-at")) - signature(k_1, squint_core.get(k_1, "tonic")))) + (((squint_core.get(x, "mode") === squint_core.get(k_1, "mode"))) ? (0) : (0.5)));

}), squint_core.filterv((function (x) {
return !(((squint_core.get(x, "mode") === squint_core.get(k_1, "mode"))) && ((t.fifths_pc(squint_core.get(x, "tonic-at")) === t.fifths_pc(squint_core.get(k_1, "tonic")))));

}), Object.values(best_2))));

};
var six = " 6/4";
var reading_text = function (i) {
const x_1 = w.nodes[i];
return `${squint_core.get(x_1, "key")??''}${" "}${squint_core.get(x_1, "degree")??''}`;

};
var id_place = function (id) {
const f_1 = id.endsWith(six);
const p_2 = w.read_id(((squint_core.truth_(f_1)) ? (id.slice(0, (-(squint_core.count(six))))) : (id)));
if (squint_core.truth_(f_1)) {
return squint_core.assoc(p_2, "six-four", true)} else {
return p_2};

};
var place_id = function (p) {
return `${w.place_id(p)??''}${((squint_core.truth_(squint_core.get(p, "six-four"))) ? (six) : (""))??''}`;

};
var solve = function (H, q, loose) {
const map___1_3 = q;
const map___1_4 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___1_3))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___1_3))) ? (map___1_3) : (squint_core.seq_to_map_for_destructuring(map___1_3)))) : (map___1_3));
const slots_5 = squint_core.get(map___1_4, "slots");
const marks_6 = squint_core.get(map___1_4, "marks");
const from_7 = squint_core.get(map___1_4, "from");
const to_8 = squint_core.get(map___1_4, "to");
const turns_9 = squint_core.get(map___1_4, "turns");
const enharmonic_10 = squint_core.get(map___1_4, "enharmonic");
const off_11 = squint_core.get(map___1_4, "off");
const pins_12 = squint_core.get(map___1_4, "pins");
const door_13 = squint_core.get(map___1_4, "door");
const number_14 = squint_core.get(map___1_4, "number");
const by_number_15 = squint_core.get(map___1_4, "by-number");
const T_16 = squint_core.count(slots_5);
const R_17 = ((squint_core.truth_(turns_9)) ? (turns_9) : (1));
const pins_18 = ((squint_core.truth_(pins_12)) ? (pins_12) : (({})));
const goal_19 = w.tonic_of(to_8);
const goal_key_20 = to_8;
const E_21 = w.edges(H, ({"off": off_11, "enharmonic": enharmonic_10, "goal-at": squint_core.get(w.nodes[goal_19], "tonic-at")}));
const must_QMARK__22 = squint_core.get(E_21, "must?");
const pass_23 = passing(slots_5);
const counting_24 = ((squint_core.truth_(by_number_15)) ? (by_number_15) : (!(number_14 == null)));
const moves_memo_25 = (new Map());
const moves_26 = (function (i, f) {
const k_27 = ((i * 3) + f);
if (squint_core.truth_(moves_memo_25.has(k_27))) {
} else {
const out_28 = [];
for (let G__29 of squint_core.iterable(squint_core.get(E_21, "steps")(i, (f === 2), (f > 0)))) {
const vec___30_33 = G__29;
const j_34 = squint_core.nth(vec___30_33, 0, null);
const c_35 = squint_core.nth(vec___30_33, 1, null);
const b_36 = squint_core.nth(vec___30_33, 2, null);
if (squint_core.truth_(must_QMARK__22(j_34))) {
} else {
out_28.push([j_34, -1, c_35, b_36, reading_text(j_34)])};
for (let G__37 of squint_core.iterable(squint_core.get(E_21, "agains")(j_34, false))) {
const vec___38_41 = G__37;
const q2_42 = squint_core.nth(vec___38_41, 0, null);
const c2_43 = squint_core.nth(vec___38_41, 1, null);
const b2_44 = squint_core.nth(vec___38_41, 2, null);
out_28.push([j_34, q2_42, (c_35 + c2_43), ((squint_core.truth_(b_36)) ? (b_36) : (b2_44)), `${reading_text(j_34)??''}${" = "}${reading_text(q2_42)??''}`])
}
};
moves_memo_25.set(k_27, ({"all": out_28, "kept": out_28.filter((function (m) {
return (m[3] == null);

}))}))};
return moves_memo_25.get(k_27);

});
const key_of_45 = (function (i, f, r, home, arr, sf, n) {
return (i + (4096 * (f + (3 * (r + (8 * (home + (2 * (arr + (2 * (sf + (2 * n))))))))))));

});
const layers_46 = squint_core.mapv((function (_) {
return ({"states": (new Map()), "edges": []});

}), slots_5);
const into_BANG__47 = (function (t, from, i, f, r, home, arr, sf, n, cost, id, broken, door_QMARK_) {
const st_48 = squint_core.get(squint_core.nth(layers_46, t), "states");
const k_49 = key_of_45(i, f, r, home, arr, sf, n);
if (squint_core.truth_(st_48.has(k_49))) {
} else {
st_48.set(k_49, ({"r": r, "home": home, "sf": sf, "bc": Infinity, "arr": arr, "n": n, "up": null, "c": Infinity, "count": 0, "b": 0, "f": f, "i": i}))};
const x_50 = st_48.get(k_49);
const g_51 = ((squint_core.truth_(from)) ? ((squint_core.get(from, "c") + cost)) : (cost));
(x_50["count"] = (squint_core.get(x_50, "count") + ((squint_core.truth_(from)) ? (squint_core.get(from, "count")) : (1))));
if ((g_51 < squint_core.get(x_50, "c"))) {
(x_50["c"] = g_51);
(x_50["up"] = ({"from": from, "id": id, "broken": broken, "door": door_QMARK_}))};
return squint_core.get(squint_core.nth(layers_46, t), "edges").push(({"from": from, "to": x_50, "cost": cost, "id": id, "broken": broken, "door": door_QMARK_}));

});
const hair_52 = (function (t, arr) {
const x_53 = squint_core.nth(slots_5, t);
return ((((arr === 1)) ? (0.00001) : (0.000001)) * (((squint_core.truth_(squint_core.get(x_53, "strong"))) ? (0) : (1)) + ((squint_core.truth_(squint_core.get(x_53, "first"))) ? (0) : (0.4))));

});
const more_54 = (function (n) {
if (squint_core.truth_(counting_24)) {
return (n + 1)} else {
return 0};

});
const start_55 = w.tonic_of(from_7);
const begin_56 = (function (t, from_state, m, r, n) {
const vec___57_60 = m;
const j_61 = squint_core.nth(vec___57_60, 0, null);
const q2_62 = squint_core.nth(vec___57_60, 1, null);
const cost_63 = squint_core.nth(vec___57_60, 2, null);
const broken_64 = squint_core.nth(vec___57_60, 3, null);
const id0_65 = squint_core.nth(vec___57_60, 4, null);
const x_66 = squint_core.nth(slots_5, t);
const pin_67 = pins_18[t];
const fits_68 = in_chord_QMARK_(j_61, squint_core.get(x_66, "midi"));
const prev_69 = ((squint_core.truth_(from_state)) ? (squint_core.get(from_state, "i")) : (null));
const free_70 = loose.includes(t);
const put_71 = (function (i, f, r2, home, arr, sf, id, extra, door_QMARK_) {
if ((((pin_67 == null)) || ((pin_67 === id)))) {
const bad_72 = ((squint_core.truth_(broken_64)) ? (broken_64) : (((squint_core.truth_(extra)) ? (null) : ("note/foreign"))));
if (squint_core.truth_((((bad_72 == null)) || (free_70)))) {
return into_BANG__47(t, from_state, i, f, r2, home, arr, sf, n, (cost_63 + hair_52(t, arr) + ((squint_core.truth_(extra)) ? (0) : (6))), id, bad_72, door_QMARK_);
};
};

});
const home_73 = ((squint_core.truth_(from_state)) ? (squint_core.get(from_state, "home")) : (0));
if (squint_core.truth_(((squint_core.truth_(fits_68)) ? (fits_68) : (free_70)))) {
if ((q2_62 < 0)) {
put_71(j_61, 1, r, home_73, ((squint_core.truth_((((j_61 === goal_19)) && ((((home_73 === 1)) && (((!(prev_69 == null)) && (squint_core.get(w.nodes[prev_69], "dominant"))))))))) ? (1) : (0)), 0, id0_65, fits_68, false)} else {
if ((((home_73 === 0)) && ((r < R_17)))) {
const k_74 = squint_core.get(w.nodes[q2_62], "key");
if ((((k_74 === goal_key_20)) && ((((door_13 == null)) || ((door_13 === t)))))) {
put_71(q2_62, 0, (r + 1), 1, 0, 0, id0_65, fits_68, true)};
if (((((r + 1) < R_17)) && ((((door_13 == null)) || ((t < door_13)))))) {
put_71(q2_62, 0, (r + 1), 0, 0, 0, id0_65, fits_68, false)}}}};
if (squint_core.truth_((((q2_62 < 0)) && ((((squint_core.get(w.nodes[j_61], "degree") === "V")) && ((() => {
const and_75_76 = squint_core.get(x_66, "strong");
if (squint_core.truth_(and_75_76)) {
if (((t + 1) < (T_16 - 1))) {
return in_chord_QMARK_(tonic_chord[j_61], squint_core.get(x_66, "midi"))} else {
return false}} else {
return and_75_76};

})())))))) {
const id_77 = `${id0_65??''}${six??''}`;
if (squint_core.truth_((((((pin_67 == null)) || ((pin_67 === id_77)))) && ((((broken_64 == null)) || (free_70)))))) {
return into_BANG__47(t, from_state, j_61, 1, r, home_73, 0, 1, n, (cost_63 + hair_52(t, 0) + -5e-7), id_77, broken_64, false);
};
};

});
const f0_78 = in_chord_QMARK_(start_55, squint_core.get(squint_core.nth(slots_5, 0), "midi"));
const pin_79 = pins_18[0];
const own_80 = [[start_55, -1, 0, null, reading_text(start_55)]];
const again_81 = squint_core.mapv((function (p__9) {
const vec___82_85 = p__9;
const q2_86 = squint_core.nth(vec___82_85, 0, null);
const c_87 = squint_core.nth(vec___82_85, 1, null);
const b_88 = squint_core.nth(vec___82_85, 2, null);
return [start_55, q2_86, c_87, b_88, `${reading_text(start_55)??''}${" = "}${reading_text(q2_86)??''}`];

}), squint_core.get(E_21, "agains")(start_55, true));
if (squint_core.truth_(f0_78)) {
if ((((pin_79 == null)) || ((pin_79 === reading_text(start_55))))) {
into_BANG__47(0, null, start_55, 2, 0, 0, 0, 0, more_54(0), 0, reading_text(start_55), null, false)};
for (let G__89 of squint_core.iterable(again_81)) {
const m_90 = G__89;
if (squint_core.truth_((((m_90[3] == null)) || (loose.includes(0))))) {
begin_56(0, null, m_90, 0, more_54(0))}
}} else {
for (let G__91 of squint_core.iterable(((squint_core.truth_(loose.includes(0))) ? (squint_core.get(moves_26(start_55, 2), "all")) : (squint_core.get(moves_26(start_55, 2), "kept"))))) {
const m_92 = G__91;
begin_56(0, null, m_92, 0, more_54(0))
}};
let i_93 = 1;
while(true){
if ((i_93 < T_16)) {
const x_94 = squint_core.nth(slots_5, i_93);
const pin_95 = pins_18[i_93];
squint_core.get(squint_core.nth(layers_46, (i_93 - 1)), "states").forEach((function (v) {
if ((((((pin_95 == null)) || ((pin_95 === "=")))) && ((((door_13 == null)) || (!(door_13 === i_93)))))) {
const ok_96 = (((squint_core.get(v, "sf") === 1)) ? (in_chord_QMARK_(squint_core.get(v, "i"), squint_core.get(x_94, "midi"))) : ((() => {
const or_97_98 = in_chord_QMARK_(squint_core.get(v, "i"), squint_core.get(x_94, "midi"));
if (squint_core.truth_(or_97_98)) {
return or_97_98} else {
return squint_core.nth(pass_23, i_93)};

})()));
if (squint_core.truth_(ok_96)) {
into_BANG__47(i_93, v, squint_core.get(v, "i"), squint_core.get(v, "f"), squint_core.get(v, "r"), squint_core.get(v, "home"), squint_core.get(v, "arr"), 0, squint_core.get(v, "n"), 0, "=", null, false)}};
if (squint_core.truth_((((squint_core.get(v, "sf") === 0)) && ((() => {
const and_99_100 = ((squint_core.truth_(pin_95)) ? (!(pin_95 === "=")) : (squint_core.nth(marks_6, i_93)));
if (squint_core.truth_(and_99_100)) {
if ((number_14 == null)) {
return true} else {
return (squint_core.get(v, "n") < number_14)}} else {
return and_99_100};

})())))) {
const ms_101 = moves_26(squint_core.get(v, "i"), squint_core.get(v, "f"));
for (let G__102 of squint_core.iterable(((squint_core.truth_(loose.includes(i_93))) ? (squint_core.get(ms_101, "all")) : (squint_core.get(ms_101, "kept"))))) {
const m_103 = G__102;
begin_56(i_93, v, m_103, squint_core.get(v, "r"), more_54(squint_core.get(v, "n")))
}
return null;
};

}));
let G__104 = (i_93 + 1);
i_93 = G__104;
continue;
};break;
}
;
squint_core.get(layers_46.at(-1), "states").forEach((function (v) {
if ((((squint_core.get(v, "home") === 1)) && ((((squint_core.get(v, "arr") === 1)) && ((((number_14 == null)) || ((squint_core.get(v, "n") === number_14)))))))) {
(v["b"] = 1);
return (v["bc"] = 0);
};

}));
let i_105 = (T_16 - 1);
let n_106 = 0;
let c_107 = Infinity;
while(true){
if ((i_105 < 0)) {
return ({"count": n_106, "cost": c_107, "layers": layers_46, "q": q})} else {
const r_108 = squint_core.reduce((function (acc, e) {
const b_109 = squint_core.get(squint_core.get(e, "to"), "b");
if ((b_109 > 0)) {
if (squint_core.truth_(squint_core.get(e, "from"))) {
(squint_core.get(e, "from")["b"] = (squint_core.get(squint_core.get(e, "from"), "b") + b_109));
(squint_core.get(e, "from")["bc"] = Math.min(squint_core.get(squint_core.get(e, "from"), "bc"), (squint_core.get(e, "cost") + squint_core.get(squint_core.get(e, "to"), "bc"))))} else {
(acc[0] = (acc[0] + b_109));
(acc[1] = Math.min(acc[1], (squint_core.get(e, "cost") + squint_core.get(squint_core.get(e, "to"), "bc"))))}};
return acc;

}), [0, Infinity], squint_core.get(squint_core.nth(layers_46, i_105), "edges"));
let G__110 = (i_105 - 1);
let G__111 = r_108[0];
let G__112 = r_108[1];
i_105 = G__110;
n_106 = G__111;
c_107 = G__112;
continue;
};
;break;
}
;

};
var world = function (H, q) {
const strict_1 = solve(H, q, []);
const pins_2 = squint_core.mapv(Number, Object.keys((() => {
const or_3_4 = squint_core.get(q, "pins");
if (squint_core.truth_(or_3_4)) {
return or_3_4} else {
return ({})};

})()));
const door_5 = squint_core.get(q, "door");
const tries_6 = (((squint_core.get(strict_1, "count") === 0)) ? (squint_core.vec(squint_core.concat(squint_core.map((function (p) {
return [p];

}), squint_core.filterv((function (_PERCENT_1) {
return !(_PERCENT_1 === door_5);

}), pins_2)), ((squint_core.truth_(pins_2.includes(door_5))) ? ([[door_5]]) : ([])), (((squint_core.count(pins_2) > 1)) ? ([pins_2]) : ([]))))) : (null));
let i_7 = 0;
while(true){
if (squint_core.truth_(((squint_core.truth_(tries_6)) ? ((i_7 < squint_core.count(tries_6))) : (tries_6)))) {
const W_8 = solve(H, q, squint_core.nth(tries_6, i_7));
if ((squint_core.get(W_8, "count") > 0)) {
return W_8} else {
let G__9 = (i_7 + 1);
i_7 = G__9;
continue;
};
} else {
return strict_1};
;break;
}
;

};
var through = function (e) {
return (((squint_core.truth_(squint_core.get(e, "from"))) ? (squint_core.get(squint_core.get(e, "from"), "count")) : (1)) * squint_core.get(squint_core.get(e, "to"), "b"));

};
var whole_cost = function (e) {
return (((squint_core.truth_(squint_core.get(e, "from"))) ? (squint_core.get(squint_core.get(e, "from"), "c")) : (0)) + squint_core.get(e, "cost") + squint_core.get(squint_core.get(e, "to"), "bc"));

};
var doors = function (W) {
return squint_core.vec(squint_core.mapcat((function (p__10) {
const vec___1_4 = p__10;
const i_5 = squint_core.nth(vec___1_4, 0, null);
const l_6 = squint_core.nth(vec___1_4, 1, null);
const m_7 = (new Map());
for (let G__8 of squint_core.iterable(squint_core.get(l_6, "edges"))) {
const e_9 = G__8;
if (squint_core.truth_((() => {
const and_10_11 = squint_core.get(e_9, "door");
if (squint_core.truth_(and_10_11)) {
return (squint_core.get(squint_core.get(e_9, "to"), "b") > 0)} else {
return and_10_11};

})())) {
const had_12 = m_7.get(squint_core.get(e_9, "id"));
const n_13 = through(e_9);
const c_14 = whole_cost(e_9);
m_7.set(squint_core.get(e_9, "id"), ((squint_core.truth_(had_12)) ? (squint_core.assoc(had_12, "count", (squint_core.get(had_12, "count") + n_13), "cost", Math.min(c_14, squint_core.get(had_12, "cost")))) : (({"slot": i_5, "id": squint_core.get(e_9, "id"), "count": n_13, "cost": c_14}))))}
};
return squint_core.sort_by("cost", Array.from(m_7.values()));

}), squint_core.map_indexed(squint_core.vector, squint_core.get(W, "layers"))));

};
var way_of = function (v, T) {
const chords_1 = [];
let v_2 = v;
let i_3 = (T - 1);
let len_4 = 1;
while(true){
const map___5_7 = squint_core.get(v_2, "up");
const map___5_8 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___5_7))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___5_7))) ? (map___5_7) : (squint_core.seq_to_map_for_destructuring(map___5_7)))) : (map___5_7));
const from_9 = squint_core.get(map___5_8, "from");
const id_10 = squint_core.get(map___5_8, "id");
const broken_11 = squint_core.get(map___5_8, "broken");
const door_12 = squint_core.get(map___5_8, "door");
if ((id_10 === "=")) {
let G__13 = from_9;
let G__14 = (i_3 - 1);
let G__15 = (len_4 + 1);
v_2 = G__13;
i_3 = G__14;
len_4 = G__15;
continue;
} else {
chords_1.unshift(({"slot": i_3, "len": len_4, "id": id_10, "place": id_place(id_10), "door": Boolean(door_12), "broken": ((squint_core.truth_(broken_11)) ? (broken_11) : (null))}));
if (squint_core.truth_(from_9)) {
let G__16 = from_9;
let G__17 = (i_3 - 1);
let G__18 = 1;
v_2 = G__16;
i_3 = G__17;
len_4 = G__18;
continue;
}};break;
}
;
return chords_1;

};
var best = function (W) {
const T_1 = squint_core.count(squint_core.get(squint_core.get(W, "q"), "slots"));
const by_2 = ({});
squint_core.get(squint_core.get(W, "layers").at(-1), "states").forEach((function (v) {
if ((squint_core.get(v, "b") > 0)) {
const had_3 = by_2[squint_core.get(v, "n")];
return (by_2[squint_core.get(v, "n")] = ({"n": (squint_core.get(v, "count") + ((squint_core.truth_(had_3)) ? (squint_core.get(had_3, "n")) : (0))), "v": ((squint_core.truth_(((squint_core.truth_(had_3)) ? ((squint_core.get(squint_core.get(had_3, "v"), "c") <= squint_core.get(v, "c"))) : (had_3)))) ? (squint_core.get(had_3, "v")) : (v))}));
};

}));
return squint_core.mapv((function (p__11) {
const vec___4_7 = p__11;
const n_8 = squint_core.nth(vec___4_7, 0, null);
const x_9 = squint_core.nth(vec___4_7, 1, null);
return ({"number": Number(n_8), "cost": squint_core.get(squint_core.get(x_9, "v"), "c"), "count": squint_core.get(x_9, "n"), "chords": way_of(squint_core.get(x_9, "v"), T_1)});

}), Object.entries(by_2));

};
var usual_number = function (bests, ss) {
const n_1 = squint_core.count(squint_core.filterv("strong", ss));
return squint_core.get(squint_core.reduce((function (a, b) {
if ((((a == null)) || ((Math.abs((squint_core.get(b, "number") - n_1)) < Math.abs((squint_core.get(a, "number") - n_1)))))) {
return b} else {
return a};

}), null, bests), "number");

};
var before_state = function (chords, i) {
const c_1 = chords.findLast((function (c) {
return (squint_core.get(c, "slot") < i);

}));
if (squint_core.truth_(c_1)) {
const p_2 = squint_core.get(c_1, "place");
const first_QMARK__3 = (((squint_core.get(c_1, "slot") === 0)) && ((() => {
const and_4_5 = squint_core.get(w.nodes[w.node_of(squint_core.get(p_2, "in"))], "tonic");
if (squint_core.truth_(and_4_5)) {
return (squint_core.get(p_2, "as") == null)} else {
return and_4_5};

})()));
return w.state_of(w.node_of((() => {
const or_6_7 = squint_core.get(p_2, "as");
if (squint_core.truth_(or_6_7)) {
return or_6_7} else {
return squint_core.get(p_2, "in")};

})()), first_QMARK__3);
};

};
var why = function (H, chords, i, id, broken) {
if ((id === "=")) {
return "the chord goes on"} else {
const p_1 = id_place(id);
const o_2 = ({"node": w.node_of(squint_core.get(p_1, "in")), "as-node": ((squint_core.truth_(squint_core.get(p_1, "as"))) ? (w.node_of(squint_core.get(p_1, "as"))) : (null))});
const said_3 = w.whys(H, before_state(chords, i), o_2).join("; ");
const said_4 = (((said_3 === "")) ? ("the way starts on its tonic") : (said_3));
return `${(() => {
const G__12_5 = broken;
switch (G__12_5) {case "note/foreign":
return "the melody's note is not one of its own: ";

break;
case "mould/off":
return "switched off: ";

break;
default:
return ""};

})()??''}${said_4??''}${((squint_core.truth_(squint_core.get(p_1, "six-four"))) ? ("; its 6/4 first, for the note of the tonic") : (""))??''}`;
};

};
var alternatives = function (W) {
return squint_core.mapv((function (l) {
const m_1 = (new Map());
for (let G__2 of squint_core.iterable(squint_core.get(l, "edges"))) {
const e_3 = G__2;
if ((squint_core.get(squint_core.get(e_3, "to"), "b") > 0)) {
const had_4 = m_1.get(squint_core.get(e_3, "id"));
const n_5 = through(e_3);
const c_6 = whole_cost(e_3);
m_1.set(squint_core.get(e_3, "id"), ((squint_core.truth_(had_4)) ? (squint_core.assoc(had_4, "count", (squint_core.get(had_4, "count") + n_5), "cost", Math.min(c_6, squint_core.get(had_4, "cost")), "door", (() => {
const or_7_8 = squint_core.get(had_4, "door");
if (squint_core.truth_(or_7_8)) {
return or_7_8} else {
return squint_core.get(e_3, "door")};

})())) : (({"id": squint_core.get(e_3, "id"), "count": n_5, "cost": c_6, "broken": (() => {
const or_9_10 = squint_core.get(e_3, "broken");
if (squint_core.truth_(or_9_10)) {
return or_9_10} else {
return null};

})(), "door": Boolean(squint_core.get(e_3, "door"))}))))}
};
return squint_core.vec(squint_core.sort_by("cost", Array.from(m_1.values())));

}), squint_core.get(W, "layers"));

};
var refused = function (H, q, chords, i, offered) {
const c_1 = chords.findLast((function (c) {
return (squint_core.get(c, "slot") < i);

}));
const k_2 = ((squint_core.truth_(c_1)) ? (squint_core.nth((() => {
const or_3_4 = squint_core.get(squint_core.get(c_1, "place"), "as");
if (squint_core.truth_(or_3_4)) {
return or_3_4} else {
return squint_core.get(squint_core.get(c_1, "place"), "in")};

})(), 0)) : (squint_core.get(q, "from")));
const mode_5 = squint_core.get(w.read_name(k_2), "mode");
const had_6 = squint_core.set(squint_core.map("id", offered));
const pins_7 = (() => {
const or_8_9 = squint_core.get(q, "pins");
if (squint_core.truth_(or_8_9)) {
return or_8_9} else {
return ({})};

})();
return squint_core.vec(squint_core.keep((function (d) {
const id_10 = `${k_2??''}${" "}${d??''}`;
if (squint_core.contains_QMARK_(had_6, id_10)) {
return null} else {
const W_11 = world(H, squint_core.assoc(q, "pins", squint_core.assoc(pins_7, i, id_10)));
if ((squint_core.get(W_11, "count") > 0)) {
const e_12 = squint_core.some((function (e) {
if (squint_core.truth_((((squint_core.get(e, "id") === id_10)) && ((((squint_core.get(squint_core.get(e, "to"), "b") > 0)) && (squint_core.get(e, "broken"))))))) {
return e;
};

}), squint_core.get(squint_core.nth(squint_core.get(W_11, "layers"), i), "edges"));
if (squint_core.truth_(e_12)) {
return ({"id": id_10, "count": squint_core.get(W_11, "count"), "cost": squint_core.get(W_11, "cost"), "broken": squint_core.get(e_12, "broken"), "door": false});
};
};
};

}), Object.keys(squint_core.get(w.readings, mode_5))));

};
var trace = function (H, W, chords, refused_at) {
const q_1 = squint_core.get(W, "q");
const alts_2 = alternatives(W);
const pins_3 = (() => {
const or_4_5 = squint_core.get(q_1, "pins");
if (squint_core.truth_(or_4_5)) {
return or_4_5} else {
return ({})};

})();
const claim_6 = (function (i, a, no) {
const base_7 = ({"claim": "modulation/under", "rule": (() => {
const or_8_9 = squint_core.get(a, "broken");
if (squint_core.truth_(or_8_9)) {
return or_8_9} else {
if ((squint_core.get(a, "id") === "=")) {
return "slot/held"} else {
return "habit/share"}};

})(), "by": "engine", "at": [["slot", i]], "why": why(H, chords, i, squint_core.get(a, "id"), squint_core.get(a, "broken"))});
if (squint_core.truth_(no)) {
return ({...base_7,["refused"]:true})} else {
return ({...base_7,["cost"]:Math.max(0, squint_core.get(a, "cost"))})};

});
const show_10 = (function (i, a, no) {
const p_11 = (((squint_core.get(a, "id") === "=")) ? (null) : (id_place(squint_core.get(a, "id"))));
return ({"id": squint_core.get(a, "id"), "label": ((squint_core.truth_(p_11)) ? (`${w.chord_name(squint_core.get(w.nodes[w.node_of(squint_core.get(p_11, "in"))], "chord"))??''}${" · "}${squint_core.get(a, "id")??''}`) : ("held")), "place": p_11, "door": squint_core.get(a, "door"), "futures": squint_core.get(a, "count"), "topos": ((squint_core.truth_(squint_core.get(p_11, "as"))) ? (w.mould_id(w.state_of(w.node_of(squint_core.get(p_11, "in")), false), w.state_of(w.node_of(squint_core.get(p_11, "as")), false))) : (null)), "claims": [claim_6(i, a, no)]});

});
return squint_core.vec(squint_core.map_indexed((function (i, as) {
const c_12 = chords.find((function (c) {
return (squint_core.get(c, "slot") === i);

}));
const id_13 = ((squint_core.truth_(c_12)) ? (squint_core.get(c_12, "id")) : (((squint_core.truth_(squint_core.seq(chords))) ? ("=") : ((() => {
const or_14_15 = pins_3[i];
if (squint_core.truth_(or_14_15)) {
return or_14_15} else {
return null};

})()))));
const mine_16 = as.find((function (a) {
return (squint_core.get(a, "id") === id_13);

}));
const as_17 = ((squint_core.truth_(((squint_core.truth_(mine_16)) ? (mine_16) : ((id_13 == null))))) ? (as) : ([({"id": id_13, "count": 0, "cost": 0, "broken": null, "door": false})]));
const no_18 = ((squint_core.truth_((((refused_at === "all")) || (((squint_core.truth_(refused_at)) ? (refused_at.includes(i)) : (refused_at)))))) ? (((squint_core.truth_(squint_core.seq(chords))) ? (refused(H, q_1, chords, i, as_17)) : ([]))) : ([]));
const G__13_19 = ({"step": "way", "place": ({"id": `${i??''}`, "label": `${"slot "}${(i + 1)}`}), "chosen": id_13, "by": ((squint_core.truth_(pins_3[i])) ? ("musician") : ("engine")), "why": ((squint_core.truth_(id_13)) ? (why(H, chords, i, id_13, ((squint_core.truth_(mine_16)) ? (squint_core.get(mine_16, "broken")) : (null)))) : ("")), "remain": squint_core.count(as_17), "alternatives": squint_core.mapv((function (_PERCENT_1) {
return show_10(i, _PERCENT_1, false);

}), as_17), "refused": squint_core.mapv((function (_PERCENT_1) {
return show_10(i, _PERCENT_1, true);

}), no_18)});
const G__13_20 = ((squint_core.truth_(((squint_core.truth_(c_12)) ? (squint_core.get(c_12, "broken")) : (c_12)))) ? (({...G__13_19,["warning"]:why(H, chords, i, id_13, squint_core.get(c_12, "broken"))})) : (G__13_19));
if (squint_core.truth_(((squint_core.empty_QMARK_(chords)) && (id_13)))) {
return squint_core.assoc(G__13_20, "warning", "no way passes through everything that is fixed")} else {
return G__13_20};

}), alts_2));

};
var system = function (examples, q) {
const H_1 = w.habits(examples, null);
const topoi_2 = squint_core.vec(squint_core.concat(w.moulds(H_1), ((squint_core.truth_(squint_core.get(q, "enharmonic"))) ? (w.enharmonic_moulds([])) : ([]))));
return ({"id": "under-a-melody", "title": `${squint_core.get(q, "from")??''}${" to "}${squint_core.get(q, "to")??''}`, "given": ({"from": squint_core.get(q, "from"), "to": squint_core.get(q, "to"), "melody": squint_core.mapv("midi", squint_core.get(q, "slots"))}), "moment": null, "pins": true, "topoi": topoi_2, "run": (function (o) {
const q_3 = squint_core.merge(q, ({"off": squint_core.get(o, "off"), "pins": squint_core.get(o, "pins")}));
const all_4 = best(world(H_1, squint_core.assoc(q_3, "by-number", true)));
const n_5 = usual_number(all_4, squint_core.get(q_3, "slots"));
const W_6 = world(H_1, squint_core.assoc(q_3, "number", n_5));
const way_7 = all_4.find((function (b) {
return (squint_core.get(b, "number") === n_5);

}));
return trace(H_1, W_6, ((squint_core.truth_(way_7)) ? (squint_core.get(way_7, "chords")) : ([])), "all");

})});

};

export { slots, alternatives, trace, why, marks, place_id, id_place, destinations, doors, usual_number, system, refused, passing, best, world }

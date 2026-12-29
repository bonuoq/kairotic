// SPDX-License-Identifier: MPL-2.0
// GENERATED from engine/line.cljc by Squint 0.16.220 (tools/compile.mjs): do not edit; edit the .cljc and compile again.
import * as squint_core from './squint-core.mjs';
import * as h from './harmony.mjs';
import * as t from '../../89-elaboration/kairotic/tonal.mjs';
var BEAT = 2;
var HALF = 4;
var WHOLE = 8;
var naturals = [0, 2, 4, 5, 7, 9, 11];
var midi_of = function (step, f) {
return (squint_core.nth(naturals, squint_core.mod(step, 7)) + (12 * (Math.floor((step / 7)) + 1)) + h.accidental(f));

};
var step_of = function (midi, f) {
const n_1 = (midi - h.accidental(f));
return (h.letter(f) + (7 * (Math.floor((n_1 / 12)) - 1)));

};
var named = function (midi, key) {
const c_1 = (squint_core.get(key, "tonic") + (((squint_core.get(key, "mode") === "minor")) ? (0.4) : (2)));
const pc_2 = squint_core.mod(midi, 12);
return squint_core.first(squint_core.sort_by((function (f) {
return Math.abs((f - c_1));

}), squint_core.filterv((function (f) {
return (t.fifths_pc(f) === pc_2);

}), squint_core.range((squint_core.get(key, "tonic") - 9), (squint_core.get(key, "tonic") + 12)))));

};
var scale = function (key, l) {
const lo_1 = (squint_core.get(key, "tonic") - (((squint_core.get(key, "mode") === "minor")) ? (4) : (1)));
return squint_core.some((function (f) {
if ((h.letter(f) === l)) {
return f;
};

}), squint_core.range(lo_1, (lo_1 + 7)));

};
var melody = function (notes, key) {
return squint_core.mapv((function (n) {
const f_1 = named(squint_core.get(n, "midi"), key);
return ({"midi": squint_core.get(n, "midi"), "fifths": f_1, "step": step_of(squint_core.get(n, "midi"), f_1), "units": squint_core.get(n, "quarters")});

}), notes);

};
var cantus_at = function (cantus, at) {
let i_1 = 0;
let q_2 = 0;
while(true){
const q2_3 = (q_2 + (WHOLE * squint_core.get(squint_core.nth(cantus, i_1), "units")));
if ((((at < q2_3)) || ((i_1 === (squint_core.count(cantus) - 1))))) {
return i_1} else {
let G__4 = (i_1 + 1);
let G__5 = q2_3;
i_1 = G__4;
q_2 = G__5;
continue;
};
;break;
}
;

};
var eighths = function (cantus) {
return (WHOLE * squint_core.reduce(squint_core._PLUS_, 0, squint_core.map("units", cantus)));

};
var id_of = function (st) {
return `x${squint_core.get(st, "rate")??''}${((squint_core.truth_(squint_core.get(st, "turned"))) ? (" upside-down") : (""))??''}${((squint_core.truth_(squint_core.get(st, "above"))) ? (" above") : (" below"))??''}${" +"}${squint_core.get(st, "from")??''}${" @"}${squint_core.get(st, "at")??''}${" "}${squint_core.get(st, "source-id")??''}`;

};
var sounds = function (st, source, cantus, key) {
const unit_1 = (WHOLE / squint_core.get(st, "rate"));
const d0_2 = squint_core.get(squint_core.nth(source, 0), "step");
const at_3 = squint_core.volatile_BANG_(squint_core.get(st, "at"));
const raw_4 = squint_core.mapv((function (n) {
const a_5 = squint_core.deref(at_3);
const len_6 = (unit_1 * squint_core.get(n, "units"));
squint_core.vreset_BANG_(at_3, (a_5 + len_6));
return ({"at": a_5, "len": len_6, "step": (squint_core.get(st, "from") + ((squint_core.truth_(squint_core.get(st, "turned"))) ? (((2 * d0_2) - squint_core.get(n, "step"))) : (squint_core.get(n, "step"))))});

}), source);
const end_7 = squint_core.deref(at_3);
const gaps_8 = squint_core.vec(squint_core.mapcat((function (x) {
return squint_core.mapv((function (i) {
return (squint_core.get(x, "step") - squint_core.get(squint_core.nth(cantus, i), "step"));

}), squint_core.range(cantus_at(cantus, squint_core.get(x, "at")), (cantus_at(cantus, ((squint_core.get(x, "at") + squint_core.get(x, "len")) - 1)) + 1)));

}), raw_4));
const shift_9 = ((squint_core.truth_(squint_core.get(st, "above"))) ? ((7 * Math.ceil(((-(squint_core.reduce(squint_core.min, Infinity, gaps_8))) / 7)))) : ((-((7 * Math.ceil((squint_core.reduce(squint_core.max, (-(Infinity)), gaps_8) / 7)))))));
const out_10 = squint_core.mapv((function (x) {
return squint_core.assoc(x, "step", (squint_core.get(x, "step") + shift_9));

}), raw_4);
const sound_11 = (function (x) {
return midi_of(squint_core.get(x, "step"), scale(key, squint_core.mod(squint_core.get(x, "step"), 7)));

});
const ps_12 = squint_core.mapv(sound_11, out_10);
return ({"notes": out_10, "end": end_7, "room": (((squint_core.reduce(squint_core.min, Infinity, ps_12) >= 55)) && ((squint_core.reduce(squint_core.max, 0, ps_12) <= 84)))});

};
var same_perfect_QMARK_ = function (a1, c1, a2, c2) {
const k_1 = squint_core.mod((a1 - c1), 7);
const k2_2 = squint_core.mod((a2 - c2), 7);
const up_3 = (a2 >= c2);
const perfect_4 = ((up_3) ? ([0, 4]) : ([0, 3]));
if ((k_1 === k2_2)) {
const and_5_6 = perfect_4.includes(k_1);
if (squint_core.truth_(and_5_6)) {
if (!(a1 === a2)) {
return !(c1 === c2)} else {
return false}} else {
return and_5_6};
} else {
return false};

};
var refusal = function (p__17, cantus, key) {
const map___1_3 = p__17;
const map___1_4 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___1_3))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___1_3))) ? (map___1_3) : (squint_core.seq_to_map_for_destructuring(map___1_3)))) : (map___1_3));
const notes_5 = squint_core.get(map___1_4, "notes");
const room_6 = squint_core.get(map___1_4, "room");
const n_7 = squint_core.count(notes_5);
const sound_8 = (function (i) {
const s_9 = squint_core.get(squint_core.nth(notes_5, i), "step");
return midi_of(s_9, scale(key, squint_core.mod(s_9, 7)));

});
if (squint_core.not(room_6)) {
return "line/room"} else {
if (squint_core.truth_(squint_core.some((function (i) {
const d_10 = Math.abs((squint_core.get(squint_core.nth(notes_5, i), "step") - squint_core.get(squint_core.nth(notes_5, (i - 1)), "step")));
const s_11 = Math.abs((sound_8(i) - sound_8((i - 1))));
if ((d_10 === 6)) {
return true} else {
if ((d_10 > 7)) {
return true} else {
if ((d_10 > 1)) {
return (s_11 === 6)} else {
return false}}};

}), squint_core.range(1, n_7)))) {
return "line/leap"} else {
if (squint_core.truth_((() => {
const at_12 = (function (e) {
return notes_5.findLast((function (x) {
return (squint_core.get(x, "at") <= e);

}));

});
const from_13 = squint_core.get(squint_core.nth(notes_5, 0), "at");
const end_14 = (() => {
const x_15 = notes_5.at(-1);
return (squint_core.get(x_15, "at") + squint_core.get(x_15, "len"));

})();
const c_16 = (function (e) {
return squint_core.get(squint_core.nth(cantus, cantus_at(cantus, e)), "step");

});
return squint_core.some((function (e) {
const or_17_18 = (((e > from_13)) && (same_perfect_QMARK_(squint_core.get(at_12((e - 0.25)), "step"), c_16((e - 1)), squint_core.get(at_12(e), "step"), c_16(e))));
if (squint_core.truth_(or_17_18)) {
return or_17_18} else {
if (((e - WHOLE) >= from_13)) {
return same_perfect_QMARK_(squint_core.get(at_12((e - WHOLE)), "step"), c_16((e - WHOLE)), squint_core.get(at_12(e), "step"), c_16(e))} else {
return false}};

}), squint_core.filterv((function (e) {
if ((e >= from_13)) {
return (e < end_14)} else {
return false};

}), squint_core.range(0, eighths(cantus), WHOLE)));

})())) {
return "line/perfect"} else {
return null}}};

};
var next_to_QMARK_ = function (a, b) {
return (Math.abs((a - b)) === 1);

};
var wish = function (notes, chords, T, open) {
const table_1 = (function (v) {
return squint_core.mapv((function (_) {
return squint_core.mapv((function (_) {
return v;

}), chords);

}), squint_core.range(T));

});
const ok_2 = table_1(true);
const begins_3 = table_1(true);
const needs_4 = table_1(-1);
const n_5 = squint_core.count(notes);
const end_6 = (() => {
const x_7 = notes.at(-1);
return (squint_core.get(x_7, "at") + squint_core.get(x_7, "len"));

})();
const step_8 = (function (i) {
return squint_core.get(squint_core.nth(notes, i), "step");

});
const at_9 = (function (i) {
return squint_core.get(squint_core.nth(notes, i), "at");

});
const turn_10 = (function (i) {
let j_11 = (i + 1);
while(true){
if ((j_11 >= n_5)) {
return null} else {
if ((step_8(j_11) === step_8(i))) {
let G__12 = (j_11 + 1);
j_11 = G__12;
continue;
} else {
return j_11}};
;break;
}
;

});
for (let G__13 of squint_core.iterable(squint_core.range((T / 2)))) {
const half_14 = G__13;
const from_15 = (HALF * half_14);
const half_end_16 = (from_15 + HALF);
const windows_17 = ((squint_core.truth_(squint_core.nth(open, half_14))) ? ([[from_15, (from_15 + BEAT), false], [(from_15 + BEAT), half_end_16, true]]) : ([[from_15, half_end_16, false]]));
for (let G__18 of squint_core.iterable(windows_17)) {
const vec___19_22 = G__18;
const lo_23 = squint_core.nth(vec___19_22, 0, null);
const hi_24 = squint_core.nth(vec___19_22, 1, null);
const second_QMARK__25 = squint_core.nth(vec___19_22, 2, null);
const x_26 = (lo_23 / BEAT);
const here_27 = squint_core.filterv((function (i) {
if ((at_9(i) < hi_24)) {
return ((at_9(i) + squint_core.get(squint_core.nth(notes, i), "len")) > lo_23)} else {
return false};

}), squint_core.range(n_5));
if (squint_core.truth_(squint_core.seq(here_27))) {
for (let G__28 of squint_core.iterable(squint_core.map_indexed(squint_core.vector, chords))) {
const vec___29_32 = G__28;
const c_33 = squint_core.nth(vec___29_32, 0, null);
const chord_34 = squint_core.nth(vec___29_32, 1, null);
const has_35 = (function (i) {
return !(squint_core.get(chord_34, "letters")[squint_core.mod(step_8(i), 7)] == null);

});
const seventh_36 = (((squint_core.count(squint_core.get(chord_34, "tones")) === 4)) ? (h.letter(squint_core.nth(squint_core.get(chord_34, "tones"), 3))) : (null));
const seventh_QMARK__37 = (function (i) {
return (squint_core.mod(step_8(i), 7) === seventh_36);

});
const need_38 = squint_core.volatile_BANG_(-1);
const falls_39 = (function (i) {
const other_40 = turn_10(i);
if (squint_core.not(seventh_QMARK__37(i))) {
return true} else {
if ((other_40 == null)) {
return true} else {
if (((step_8(other_40) - step_8(i)) === -1)) {
return true} else {
if ((at_9(other_40) < hi_24)) {
return has_35(other_40)} else {
return false}}}};

});
const passes_41 = (function (i) {
if ((i > 0)) {
if (((i + 1) < n_5)) {
const and_42_43 = next_to_QMARK_(step_8((i - 1)), step_8(i));
if (squint_core.truth_(and_42_43)) {
const and_44_45 = next_to_QMARK_(step_8((i + 1)), step_8(i));
if (squint_core.truth_(and_44_45)) {
const and_46_47 = has_35((i - 1));
if (squint_core.truth_(and_46_47)) {
if ((at_9((i + 1)) >= hi_24)) {
return true} else {
return has_35((i + 1))}} else {
return and_46_47};
} else {
return and_44_45};
} else {
return and_42_43};
} else {
return false}} else {
return false};

});
const judge_48 = (function (begin) {
return squint_core.every_QMARK_((function (i) {
if (squint_core.truth_(has_35(i))) {
return falls_39(i)} else {
if (((squint_core.not(begin)) && ((at_9(i) < lo_23)))) {
return true} else {
if (squint_core.truth_(((squint_core.truth_(begin)) ? ((at_9(i) <= lo_23)) : (begin)))) {
const nxt_49 = (i + 1);
const said_50 = (((at_9(i) < lo_23)) || ((((i > 0)) && ((step_8((i - 1)) === step_8(i))))));
if (squint_core.truth_(((said_50) ? ((((nxt_49 < n_5)) && ((((at_9(nxt_49) < half_end_16)) && (((((step_8(nxt_49) - step_8(i)) === -1)) && (has_35(nxt_49)))))))) : (said_50)))) {
squint_core.vreset_BANG_(need_38, squint_core.mod(step_8(i), 7));
return true;
} else {
return false};
} else {
if ((i > 0)) {
if (((squint_core.not(begin)) || ((at_9((i - 1)) >= lo_23)))) {
return passes_41(i)} else {
return false}} else {
return false}}}};

}), here_27);

});
const starts_51 = judge_48(true);
const asks_52 = squint_core.deref(need_38);
(squint_core.nth(begins_3, x_26)[c_33] = starts_51);
(squint_core.nth(needs_4, x_26)[c_33] = asks_52);
(squint_core.nth(ok_2, x_26)[c_33] = ((squint_core.truth_(second_QMARK__25)) ? (judge_48(false)) : (((squint_core.truth_(starts_51)) ? ((asks_52 < 0)) : (starts_51)))));
if ((hi_24 === (lo_23 + HALF))) {
(squint_core.nth(begins_3, (x_26 + 1))[c_33] = starts_51);
(squint_core.nth(ok_2, (x_26 + 1))[c_33] = starts_51)}
}}
}
};
return ({"ok": ok_2, "begins": begins_3, "needs": needs_4});

};
var sung = function (notes, ids, chords, key) {
const by_1 = squint_core.into(({}), squint_core.map((function (c) {
return [squint_core.get(c, "id"), c];

}), chords));
const chord_2 = (function (x) {
return squint_core.get(by_1, squint_core.nth(ids, Math.floor((squint_core.get(x, "at") / BEAT))));

});
const own_3 = squint_core.mapv((function (x) {
const f_4 = squint_core.get(chord_2(x), "letters")[squint_core.mod(squint_core.get(x, "step"), 7)];
if (!(f_4 == null)) {
return f_4} else {
return null};

}), notes);
return squint_core.vec(squint_core.map_indexed((function (i, x) {
const f0_5 = squint_core.nth(own_3, i);
const f1_6 = scale(key, squint_core.mod(squint_core.get(x, "step"), 7));
const at_7 = (function (f) {
return midi_of(squint_core.get(x, "step"), f);

});
const near_8 = (function (f) {
return squint_core.reduce(squint_core._PLUS_, 0, squint_core.map((function (j) {
const g_9 = squint_core.nth(own_3, j, null);
if (squint_core.truth_((((j >= 0)) && (((!(g_9 == null)) && (next_to_QMARK_(squint_core.get(squint_core.nth(notes, j), "step"), squint_core.get(x, "step")))))))) {
const d_10 = Math.abs((midi_of(squint_core.get(squint_core.nth(notes, j), "step"), g_9) - at_7(f)));
if ((((d_10 === 1)) || ((d_10 === 2)))) {
return 0} else {
return 1};
} else {
return 0};

}), [(i - 1), (i + 1)]));

});
const f_11 = ((!(f0_5 == null)) ? (f0_5) : (squint_core.first(squint_core.sort_by(near_8, [f1_6, (f1_6 + 7), (f1_6 - 7)]))));
return ({"at": squint_core.get(x, "at"), "len": squint_core.get(x, "len"), "step": squint_core.get(x, "step"), "midi": at_7(f_11), "fifths": f_11, "own": !(f0_5 == null)});

}), notes));

};

export { eighths, wish, id_of, sounds, refusal, melody, scale, sung, midi_of, WHOLE, cantus_at, named, BEAT, step_of, HALF }

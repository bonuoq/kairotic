// SPDX-License-Identifier: MPL-2.0
// GENERATED from engine/line.cljc by Squint 0.16.220 (tools/compile.mjs): do not edit; edit the .cljc and compile again.
import * as squint_core from './squint-core.mjs';
import * as h from './harmony.mjs';
import * as t from '../../89-elaboration/kairotic/tonal.mjs';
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
var refusal = function (p__6, cantus, key) {
const map___1_3 = p__6;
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
const or_17_18 = (((e > from_13)) && (same_perfect_QMARK_(squint_core.get(at_12((e - 1)), "step"), c_16((e - 1)), squint_core.get(at_12(e), "step"), c_16(e))));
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
var wish = function (notes, chords, T) {
const ok_1 = squint_core.mapv((function (_) {
return squint_core.mapv((function (_) {
return true;

}), chords);

}), squint_core.range(T));
const needs_2 = squint_core.mapv((function (_) {
return squint_core.mapv((function (_) {
return -1;

}), chords);

}), squint_core.range(T));
const n_3 = squint_core.count(notes);
const end_4 = (() => {
const x_5 = notes.at(-1);
return (squint_core.get(x_5, "at") + squint_core.get(x_5, "len"));

})();
const step_6 = (function (i) {
return squint_core.get(squint_core.nth(notes, i), "step");

});
const turn_7 = (function (i) {
let j_8 = (i + 1);
while(true){
if ((j_8 >= n_3)) {
return null} else {
if ((step_6(j_8) === step_6(i))) {
let G__9 = (j_8 + 1);
j_8 = G__9;
continue;
} else {
return j_8}};
;break;
}
;

});
for (let G__10 of squint_core.iterable(squint_core.range(T))) {
const x_11 = G__10;
const lo_12 = (HALF * x_11);
const hi_13 = (lo_12 + HALF);
const here_14 = squint_core.filterv((function (i) {
const a_15 = squint_core.nth(notes, i);
if ((squint_core.get(a_15, "at") < hi_13)) {
return ((squint_core.get(a_15, "at") + squint_core.get(a_15, "len")) > lo_12)} else {
return false};

}), squint_core.range(n_3));
if (squint_core.truth_(squint_core.seq(here_14))) {
for (let G__16 of squint_core.iterable(squint_core.map_indexed(squint_core.vector, chords))) {
const vec___17_20 = G__16;
const c_21 = squint_core.nth(vec___17_20, 0, null);
const chord_22 = squint_core.nth(vec___17_20, 1, null);
const has_23 = (function (i) {
return !(squint_core.get(chord_22, "letters")[squint_core.mod(step_6(i), 7)] == null);

});
const seventh_24 = (((squint_core.count(squint_core.get(chord_22, "tones")) === 4)) ? (h.letter(squint_core.nth(squint_core.get(chord_22, "tones"), 3))) : (null));
const need_25 = squint_core.volatile_BANG_(-1);
const good_26 = squint_core.every_QMARK_((function (i) {
const strong_27 = (squint_core.get(squint_core.nth(notes, i), "at") <= lo_12);
const before_28 = (((i > 0)) && ((squint_core.get(squint_core.nth(notes, (i - 1)), "at") >= lo_12)));
const nxt_29 = ((((i + 1) < n_3)) ? ((i + 1)) : (null));
const other_30 = turn_7(i);
if (squint_core.truth_(has_23(i))) {
if (!(squint_core.mod(step_6(i), 7) === seventh_24)) {
return true} else {
if ((other_30 == null)) {
return true} else {
if (((step_6(other_30) - step_6(i)) === -1)) {
return true} else {
if ((squint_core.get(squint_core.nth(notes, other_30), "at") < hi_13)) {
return has_23(other_30)} else {
return false}}}}} else {
if (strong_27) {
const held_31 = (squint_core.get(squint_core.nth(notes, i), "at") < lo_12);
const again_32 = (((i > 0)) && ((step_6((i - 1)) === step_6(i))));
if (squint_core.truth_((() => {
const and_33_34 = ((held_31) ? (held_31) : (again_32));
if (squint_core.truth_(and_33_34)) {
if (squint_core.truth_(nxt_29)) {
if ((squint_core.get(squint_core.nth(notes, nxt_29), "at") < hi_13)) {
if (((step_6(nxt_29) - step_6(i)) === -1)) {
return has_23(nxt_29)} else {
return false}} else {
return false}} else {
return nxt_29}} else {
return and_33_34};

})())) {
squint_core.vreset_BANG_(need_25, squint_core.mod(step_6(i), 7));
return true;
} else {
return false};
} else {
if (before_28) {
if (squint_core.truth_(nxt_29)) {
const and_35_36 = next_to_QMARK_(step_6((i - 1)), step_6(i));
if (squint_core.truth_(and_35_36)) {
const and_37_38 = next_to_QMARK_(step_6(nxt_29), step_6(i));
if (squint_core.truth_(and_37_38)) {
const and_39_40 = has_23((i - 1));
if (squint_core.truth_(and_39_40)) {
if ((squint_core.get(squint_core.nth(notes, nxt_29), "at") >= hi_13)) {
return true} else {
return has_23(nxt_29)}} else {
return and_39_40};
} else {
return and_37_38};
} else {
return and_35_36};
} else {
return nxt_29}} else {
return before_28}}};

}), here_14);
if (good_26) {
} else {
(squint_core.nth(ok_1, x_11)[c_21] = false)};
(squint_core.nth(needs_2, x_11)[c_21] = squint_core.deref(need_25))
}}
};
return ({"ok": ok_1, "needs": needs_2});

};
var sung = function (notes, ids, chords, key) {
const by_1 = squint_core.into(({}), squint_core.map((function (c) {
return [squint_core.get(c, "id"), c];

}), chords));
const chord_2 = (function (x) {
return squint_core.get(by_1, squint_core.nth(ids, Math.floor((squint_core.get(x, "at") / HALF))));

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

export { eighths, wish, id_of, sounds, refusal, melody, scale, sung, midi_of, WHOLE, cantus_at, named, step_of, HALF }

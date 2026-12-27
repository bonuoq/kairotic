// SPDX-License-Identifier: MPL-2.0
// GENERATED from engine/motive.cljc by Squint 0.16.220 (tools/compile.mjs): do not edit; edit the .cljc and compile again.
import * as squint_core from './squint-core.mjs';
import * as h from './harmony.mjs';
import * as l from './line.mjs';
var SIXTEENTH = 0.5;
var PER_BEAT = 4;
var shares = ({"same": 0.51, "turned": 0.13, "near": 0.08, "exact": 0.57});
var goes_on = 0.75;
var in_voice = [0, 0.31, 0.46, 0.23];
var kind_words = ({"same": "the motive's shape", "turned": "the motive upside down", "near": "the motive with one move turned", "none": "nothing moves here"});
var room = [[0, 127], [53, 77], [46, 69], [36, 62]];
var voice_words = ["", "alto", "tenor", "bass"];
var sign = function (x) {
if ((x > 0)) {
return 1} else {
if ((x < 0)) {
return -1} else {
return 0}};

};
var motive = function (P) {
const ns_1 = squint_core.get(P, "cantus");
const n_2 = squint_core.count(ns_1);
let i_3 = 0;
while(true){
if ((i_3 < (n_2 - 1))) {
const m_4 = (() => {
let j_5 = i_3;
let left_6 = PER_BEAT;
let lens_7 = [];
let moves_8 = [];
while(true){
if ((left_6 === 0)) {
return ({"lens": lens_7, "moves": moves_8, "from": i_3})} else {
if (((j_5 + 1) >= n_2)) {
return null} else {
const u_9 = squint_core.min(left_6, squint_core.get(squint_core.nth(ns_1, j_5), "units"));
let G__10 = (j_5 + 1);
let G__11 = (left_6 - u_9);
let G__12 = squint_core.conj(lens_7, u_9);
let G__13 = squint_core.conj(moves_8, (squint_core.get(squint_core.nth(ns_1, (j_5 + 1)), "step") - squint_core.get(squint_core.nth(ns_1, j_5), "step")));
j_5 = G__10;
left_6 = G__11;
lens_7 = G__12;
moves_8 = G__13;
continue;
}};
;break;
}

})();
if (squint_core.truth_(((squint_core.truth_(m_4)) ? ((squint_core.count(squint_core.filterv((function (d) {
return !(d === 0);

}), squint_core.get(m_4, "moves"))) >= 2)) : (m_4)))) {
return squint_core.assoc(m_4, "shape", squint_core.mapv(sign, squint_core.get(m_4, "moves")))} else {
let G__14 = (i_3 + 1);
i_3 = G__14;
continue;
};
};
;break;
}
;

};
var kind_of = function (M, moves) {
const off_1 = (function (k) {
return squint_core.count(squint_core.filterv((function (i) {
return !(sign(squint_core.nth(moves, i)) === (k * squint_core.nth(squint_core.get(M, "shape"), i)));

}), squint_core.range(squint_core.count(moves))));

});
const a_2 = off_1(1);
const b_3 = off_1(-1);
if ((a_2 === 0)) {
return "same"} else {
if ((b_3 === 0)) {
return "turned"} else {
if ((((a_2 === 1)) || ((b_3 === 1)))) {
return "near"} else {
return null}}};

};
var note_at = function (line, at) {
return squint_core.some((function (n) {
if ((((squint_core.get(n, "at") <= at)) && (((squint_core.get(n, "at") + squint_core.get(n, "len")) > at)))) {
return n;
};

}), line);

};
var pc_perfect = function (a, b) {
const d_1 = squint_core.mod((a - b), 12);
if ((((d_1 === 0)) || ((d_1 === 7)))) {
return d_1} else {
return -1};

};
var consonant_QMARK_ = function (a, b) {
return [0, 3, 4, 5, 7, 8, 9].includes(squint_core.mod((a - b), 12));

};
var figures_of = function (P, r, M, v, q) {
const map___1_3 = r;
const map___1_4 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___1_3))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___1_3))) ? (map___1_3) : (squint_core.seq_to_map_for_destructuring(map___1_3)))) : (map___1_3));
const ids_5 = squint_core.get(map___1_4, "ids");
const lines_6 = squint_core.get(map___1_4, "lines");
const line_7 = squint_core.nth(lines_6, v);
const from_8 = (l.BEAT * q);
const to_9 = (from_8 + l.BEAT);
const x_10 = note_at(line_7, from_8);
const y_11 = note_at(line_7, to_9);
const by_12 = squint_core.into(({}), squint_core.map((function (c) {
return [squint_core.get(c, "id"), c];

}), squint_core.get(P, "chords")));
const chord_13 = squint_core.get(by_12, squint_core.nth(ids_5, q));
if (squint_core.truth_((((x_10 == null)) || ((((y_11 == null)) || ((((squint_core.get(x_10, "midi") == null)) || ((((squint_core.get(y_11, "midi") == null)) || ((() => {
const or_14_15 = squint_core.get(x_10, "kind");
if (squint_core.truth_(or_14_15)) {
return or_14_15} else {
if (((squint_core.get(x_10, "at") + squint_core.get(x_10, "len")) < to_9)) {
return true} else {
return (squint_core.get(chord_13, "letters")[h.letter(squint_core.get(x_10, "fifths"))] == null)}};

})())))))))))) {
return []} else {
const k_16 = squint_core.count(squint_core.get(M, "lens"));
const starts_17 = squint_core.reduce((function (a, n) {
return squint_core.conj(a, (a.at(-1) + (SIXTEENTH * n)));

}), [from_8], squint_core.get(M, "lens"));
const s0_18 = l.step_of(squint_core.get(x_10, "midi"), squint_core.get(x_10, "fifths"));
const s_end_19 = l.step_of(squint_core.get(y_11, "midi"), squint_core.get(y_11, "fifths"));
const others_20 = squint_core.filterv((function (w) {
return !(w === v);

}), squint_core.range(squint_core.count(lines_6)));
const sounding_21 = (function (w, at) {
return note_at(squint_core.nth(lines_6, w), at);

});
const has_22 = (function (s) {
return !(squint_core.get(chord_13, "letters")[squint_core.mod(s, 7)] == null);

});
const out_23 = [];
const judge_24 = (function (steps) {
const ns_25 = l.sung(squint_core.vec(squint_core.map_indexed((function (i, s) {
return ({"at": squint_core.nth(starts_17, i), "len": (SIXTEENTH * squint_core.nth(squint_core.get(M, "lens"), i)), "step": s});

}), steps)), ids_5, squint_core.get(P, "chords"), squint_core.get(P, "key"));
const all_26 = squint_core.conj(ns_25, ({"at": to_9, "midi": squint_core.get(y_11, "midi"), "fifths": squint_core.get(y_11, "fifths"), "step": s_end_19}));
if (squint_core.every_QMARK_((function (i) {
const a_27 = squint_core.nth(all_26, (i - 1));
const b_28 = squint_core.nth(all_26, i);
const semis_29 = Math.abs((squint_core.get(b_28, "midi") - squint_core.get(a_27, "midi")));
const d_30 = Math.abs((squint_core.get(b_28, "step") - squint_core.get(a_27, "step")));
const inner_31 = (i < k_16);
if (((!inner_31) || ((((squint_core.get(b_28, "midi") >= squint_core.nth(squint_core.nth(room, v), 0))) && ((squint_core.get(b_28, "midi") <= squint_core.nth(squint_core.nth(room, v), 1))))))) {
const and_34_35 = (() => {
const G__10_32 = d_30;
switch (G__10_32) {case 0:
return (semis_29 === 0);

break;
case 1:
if ((semis_29 === 1)) {
return true} else {
return (semis_29 === 2)};

break;
default:
return !(((semis_29 === 6)) || ((((semis_29 === 10)) || ((((semis_29 === 11)) || ((semis_29 > 12)))))))};

})();
if (squint_core.truth_(and_34_35)) {
return squint_core.every_QMARK_((function (w) {
const o_36 = sounding_21(w, squint_core.get(b_28, "at"));
const before_37 = sounding_21(w, (squint_core.get(b_28, "at") - 0.25));
if ((o_36 == null)) {
return true} else {
if ((squint_core.get(o_36, "midi") == null)) {
return true} else {
const and_38_39 = ((!inner_31) || ((((w === 4)) || ((((w < v)) ? ((squint_core.get(b_28, "midi") < squint_core.get(o_36, "midi"))) : ((squint_core.get(b_28, "midi") > squint_core.get(o_36, "midi"))))))));
if (squint_core.truth_(and_38_39)) {
const and_42_43 = ((!inner_31) || (((squint_core.not(squint_core.get(o_36, "kind"))) || (((!(squint_core.get(o_36, "at") === squint_core.get(b_28, "at"))) || ((() => {
const or_40_41 = has_22(l.step_of(squint_core.get(o_36, "midi"), squint_core.get(o_36, "fifths")));
if (squint_core.truth_(or_40_41)) {
return or_40_41} else {
return consonant_QMARK_(squint_core.get(b_28, "midi"), squint_core.get(o_36, "midi"))};

})()))))));
if (squint_core.truth_(and_42_43)) {
if ((before_37 == null)) {
return true} else {
if ((squint_core.get(before_37, "midi") == null)) {
return true} else {
if ((squint_core.get(before_37, "midi") === squint_core.get(o_36, "midi"))) {
return true} else {
if ((squint_core.get(a_27, "midi") === squint_core.get(b_28, "midi"))) {
return true} else {
const p_44 = pc_perfect(squint_core.get(a_27, "midi"), squint_core.get(before_37, "midi"));
if ((p_44 === -1)) {
return true} else {
return !(p_44 === pc_perfect(squint_core.get(b_28, "midi"), squint_core.get(o_36, "midi")))};
}}}}} else {
return and_42_43};
} else {
return and_38_39};
}};

}), others_20)} else {
return and_34_35};
} else {
return false};

}), squint_core.range(1, (k_16 + 1)))) {
return ns_25;
};

});
const go_45 = (function (steps, moves, off_same, off_turned) {
const i_46 = squint_core.count(moves);
const here_47 = steps.at(-1);
if ((i_46 === (k_16 - 1))) {
const moves_48 = squint_core.conj(moves, (s_end_19 - here_47));
const kind_49 = kind_of(M, moves_48);
const last_in_50 = has_22(here_47);
if (squint_core.truth_(((squint_core.truth_(kind_49)) ? (((squint_core.truth_(last_in_50)) ? (last_in_50) : ((Math.abs((s_end_19 - here_47)) === 1)))) : (kind_49)))) {
const temp__23171__auto___51 = judge_24(steps);
if (squint_core.truth_(temp__23171__auto___51)) {
const ns_52 = temp__23171__auto___51;
return out_23.push(({"id": `${v??''}${":"}${moves_48.join(" ")??''}`, "voice": v, "beat": q, "kind": kind_49, "moves": moves_48, "notes": ns_52}));
};
};
} else {
for (let G__53 of squint_core.iterable(squint_core.range(-5, 6))) {
const d_54 = G__53;
const sg_55 = sign(d_54);
const a_56 = (off_same + (((sg_55 === squint_core.nth(squint_core.get(M, "shape"), i_46))) ? (0) : (1)));
const b_57 = (off_turned + (((sg_55 === (-(squint_core.nth(squint_core.get(M, "shape"), i_46))))) ? (0) : (1)));
const s_58 = (here_47 + d_54);
const step_QMARK__59 = (Math.abs(d_54) === 1);
if (squint_core.truth_((((squint_core.min(a_56, b_57) <= 1)) && ((() => {
const and_62_63 = (() => {
const or_60_61 = has_22(here_47);
if (squint_core.truth_(or_60_61)) {
return or_60_61} else {
return step_QMARK__59};

})();
if (squint_core.truth_(and_62_63)) {
const or_64_65 = has_22(s_58);
if (squint_core.truth_(or_64_65)) {
return or_64_65} else {
if (step_QMARK__59) {
return has_22(here_47)} else {
return step_QMARK__59}};
} else {
return and_62_63};

})())))) {
go_45(squint_core.conj(steps, s_58), squint_core.conj(moves, d_54), a_56, b_57)}
}
return null};

});
go_45([s0_18], [], 0, 0);
return out_23;
};

};
var weighed = function (M, figs) {
const far_1 = (function (f) {
const k_2 = (((squint_core.get(f, "kind") === "turned")) ? (-1) : (1));
return squint_core.reduce(squint_core._PLUS_, 0, squint_core.map_indexed((function (i, d) {
return Math.abs((d - (k_2 * squint_core.nth(squint_core.get(M, "moves"), i))));

}), squint_core.get(f, "moves")));

});
const like_3 = (function (f) {
return Math.pow(2, (-((far_1(f) + (2 * squint_core.reduce(squint_core._PLUS_, 0, squint_core.map((function (d) {
return squint_core.max(0, (Math.abs(d) - 1));

}), squint_core.get(f, "moves"))))))));

});
const out_4 = [];
for (let G__5 of squint_core.iterable(["same", "turned", "near"])) {
const kind_6 = G__5;
const fs_7 = squint_core.filterv((function (f) {
return (squint_core.get(f, "kind") === kind_6);

}), figs);
const exact_8 = (((kind_6 === "same")) ? (squint_core.some((function (f) {
if ((far_1(f) === 0)) {
return f;
};

}), fs_7)) : (null));
const rest_of_9 = squint_core.filterv((function (f) {
return !(f === exact_8);

}), fs_7);
const all_10 = squint_core.reduce(squint_core._PLUS_, 0, squint_core.map((function (f) {
return like_3(f);

}), rest_of_9));
const part_11 = ((squint_core.truth_(exact_8)) ? (((squint_core.truth_(squint_core.seq(rest_of_9))) ? ((1 - squint_core.get(shares, "exact"))) : (0))) : (1));
if (squint_core.truth_(exact_8)) {
out_4.push(squint_core.assoc(exact_8, "exact", true, "weight", (squint_core.get(shares, kind_6) * (1 - part_11))))};
for (let G__12 of squint_core.iterable(rest_of_9)) {
const f_13 = G__12;
out_4.push(squint_core.assoc(f_13, "exact", false, "weight", (squint_core.get(shares, kind_6) * part_11 * (like_3(f_13) / all_10))))
}
};
return out_4;

};
var world = function (P, r, pins) {
const M_1 = motive(P);
const pins_2 = ((squint_core.truth_(pins)) ? (pins) : (({})));
const end_3 = (squint_core.get(P, "T") - squint_core.get(P, "last"));
const ran_4 = squint_core.filterv((function (n) {
const and_5_6 = squint_core.get(n, "kind");
if (squint_core.truth_(and_5_6)) {
return (squint_core.get(n, "len") <= SIXTEENTH)} else {
return and_5_6};

}), squint_core.vec(squint_core.mapcat(squint_core.identity, squint_core.get(r, "lines"))));
const none_7 = (function (q, w) {
return ({"id": "none", "voice": 0, "beat": q, "kind": "none", "moves": [], "notes": [], "weight": w});

});
const beats_8 = squint_core.mapv((function (q) {
const runs_9 = squint_core.some((function (n) {
return (Math.floor((squint_core.get(n, "at") / l.BEAT)) === q);

}), ran_4);
const figs_10 = ((squint_core.truth_((((M_1 == null)) || ((((squint_core.get(squint_core.get(r, "setting"), "voices") == null)) || ((((q >= end_3)) || (runs_9)))))))) ? ([]) : (squint_core.vec(squint_core.mapcat((function (v) {
return squint_core.mapv((function (f) {
return squint_core.assoc(f, "weight", (squint_core.nth(in_voice, v) * squint_core.get(f, "weight")));

}), weighed(M_1, figures_of(P, r, M_1, v, q)));

}), [1, 2, 3]))));
const all_11 = squint_core.conj(figs_10, none_7(q, ((squint_core.truth_(squint_core.seq(figs_10))) ? (0.0001) : (1))));
const fixed_12 = squint_core.filterv((function (f) {
return (squint_core.get(f, "id") === pins_2[q]);

}), all_11);
if (squint_core.truth_(squint_core.seq(fixed_12))) {
return squint_core.mapv((function (f) {
return squint_core.assoc(f, "weight", 1);

}), fixed_12)} else {
return all_11};

}), squint_core.range(squint_core.get(P, "T")));
const turn_13 = (function (u, v) {
if ((((u === 0)) || ((v === 0)))) {
return 1} else {
if ((u === v)) {
return goes_on} else {
return ((1 - goes_on) / 2)}};

});
const by_voice_14 = squint_core.mapv((function (fs) {
return squint_core.mapv((function (v) {
return squint_core.reduce(squint_core._PLUS_, 0, squint_core.map("weight", squint_core.filterv((function (f) {
return (squint_core.get(f, "voice") === v);

}), fs)));

}), squint_core.range(4));

}), beats_8);
const n_15 = squint_core.count(beats_8);
const scaled_16 = (function (xs) {
const s_17 = squint_core.reduce(squint_core._PLUS_, 0, xs);
return squint_core.mapv((function (x) {
return (x / s_17);

}), xs);

});
const after_18 = (() => {
let q_19 = (n_15 - 1);
let acc_20 = [[1, 1, 1, 1]];
while(true){
if ((q_19 === 0)) {
return acc_20} else {
let G__21 = (q_19 - 1);
let G__22 = squint_core.into([scaled_16(squint_core.mapv((function (u) {
return squint_core.reduce(squint_core._PLUS_, 0, squint_core.map((function (v) {
return (turn_13(u, v) * squint_core.nth(squint_core.nth(by_voice_14, q_19), v) * squint_core.nth(squint_core.nth(acc_20, 0), v));

}), squint_core.range(4)));

}), squint_core.range(4)))], acc_20);
q_19 = G__21;
acc_20 = G__22;
continue;
};
;break;
}

})();
const before_23 = (() => {
let q_24 = 1;
let acc_25 = [[1, 1, 1, 1]];
while(true){
if ((q_24 === n_15)) {
return acc_25} else {
let G__26 = (q_24 + 1);
let G__27 = squint_core.conj(acc_25, scaled_16(squint_core.mapv((function (v) {
return squint_core.reduce(squint_core._PLUS_, 0, squint_core.map((function (u) {
return (turn_13(u, v) * squint_core.nth(squint_core.nth(by_voice_14, (q_24 - 1)), u) * squint_core.nth(squint_core.nth(acc_25, (q_24 - 1)), u));

}), squint_core.range(4)));

}), squint_core.range(4))));
q_24 = G__26;
acc_25 = G__27;
continue;
};
;break;
}

})();
return ({"motive": M_1, "beats": beats_8, "after": after_18, "turn": turn_13, "count": squint_core.reduce((function (a, fs) {
return (a * squint_core.max(1, squint_core.count(squint_core.filterv((function (f) {
return !(squint_core.get(f, "id") === "none");

}), fs))));

}), 1, beats_8), "through": squint_core.mapv((function (q) {
const ms_28 = squint_core.mapv((function (f) {
return (squint_core.get(f, "weight") * squint_core.nth(squint_core.nth(before_23, q), squint_core.get(f, "voice")) * squint_core.nth(squint_core.nth(after_18, q), squint_core.get(f, "voice")));

}), squint_core.nth(beats_8, q));
const all_29 = squint_core.reduce(squint_core._PLUS_, 0, ms_28);
return squint_core.vec(squint_core.sort_by((function (f) {
return (-(squint_core.get(f, "mass")));

}), squint_core.map((function (f, m) {
return squint_core.assoc(f, "mass", (m / all_29));

}), squint_core.nth(beats_8, q), ms_28)));

}), squint_core.range(n_15))});

};
var draw = function (W, rnd) {
const map___1_3 = W;
const map___1_4 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___1_3))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___1_3))) ? (map___1_3) : (squint_core.seq_to_map_for_destructuring(map___1_3)))) : (map___1_3));
const beats_5 = squint_core.get(map___1_4, "beats");
const after_6 = squint_core.get(map___1_4, "after");
const turn_7 = squint_core.get(map___1_4, "turn");
let q_8 = 0;
let u_9 = 0;
let out_10 = [];
while(true){
if ((q_8 === squint_core.count(beats_5))) {
return out_10} else {
const fs_11 = squint_core.nth(beats_5, q_8);
const ws_12 = squint_core.mapv((function (f) {
return (squint_core.get(f, "weight") * turn_7(u_9, squint_core.get(f, "voice")) * squint_core.nth(squint_core.nth(after_6, q_8), squint_core.get(f, "voice")));

}), fs_11);
const x_13 = (rnd() * squint_core.reduce(squint_core._PLUS_, 0, ws_12));
const f_14 = squint_core.nth(fs_11, (() => {
let i_15 = 0;
let s_16 = 0;
while(true){
const s_17 = (s_16 + squint_core.nth(ws_12, i_15));
if ((((x_13 < s_17)) || ((i_15 === (squint_core.count(ws_12) - 1))))) {
return i_15} else {
let G__18 = (i_15 + 1);
let G__19 = s_17;
i_15 = G__18;
s_16 = G__19;
continue;
};
;break;
}

})());
let G__20 = (q_8 + 1);
let G__21 = squint_core.get(f_14, "voice");
let G__22 = squint_core.conj(out_10, f_14);
q_8 = G__20;
u_9 = G__21;
out_10 = G__22;
continue;
};
;break;
}
;

};
var filled = function (r, filling) {
return squint_core.assoc(r, "filling", filling, "lines", squint_core.vec(squint_core.map_indexed((function (v, line) {
return squint_core.reduce((function (acc, f) {
if ((((squint_core.get(f, "id") === "none")) || (!(squint_core.get(f, "voice") === v)))) {
return acc} else {
const from_1 = (l.BEAT * squint_core.get(f, "beat"));
const to_2 = (from_1 + l.BEAT);
return squint_core.vec(squint_core.mapcat((function (n) {
const a_3 = squint_core.get(n, "at");
const b_4 = (a_3 + squint_core.get(n, "len"));
if ((((b_4 <= from_1)) || ((a_3 > from_1)))) {
return [n]} else {
return squint_core.vec(squint_core.concat((((a_3 < from_1)) ? ([squint_core.assoc(n, "len", (from_1 - a_3))]) : ([])), squint_core.mapv((function (x) {
return squint_core.assoc(n, "at", squint_core.get(x, "at"), "len", squint_core.get(x, "len"), "midi", squint_core.get(x, "midi"), "fifths", squint_core.get(x, "fifths"), "tie", false, "kind", `${"motive beat-"}${squint_core.get(f, "beat")??''}`);

}), squint_core.get(f, "notes")), (((b_4 > to_2)) ? ([squint_core.assoc(n, "at", to_2, "len", (b_4 - to_2), "tie", false)]) : ([]))))};

}), acc));
};

}), line, filling);

}), squint_core.get(r, "lines"))));

};

export { shares, kind_words, kind_of, filled, goes_on, voice_words, draw, SIXTEENTH, in_voice, PER_BEAT, motive, note_at, world }

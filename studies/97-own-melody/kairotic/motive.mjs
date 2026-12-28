// SPDX-License-Identifier: MPL-2.0
// GENERATED from engine/motive.cljc by Squint 0.16.220 (tools/compile.mjs): do not edit; edit the .cljc and compile again.
import * as squint_core from './squint-core.mjs';
import * as h from './harmony.mjs';
import * as l from './line.mjs';
var SIXTEENTH = 0.5;
var PER_BEAT = 4;
var shares = ({"same": 0.51, "turned": 0.13, "near": 0.03, "exact": 0.57});
var rhythms = ({"xxxx": [1, 1, 1, 1], "x-x-": [2, 2], "x-xx": [2, 1, 1], "xxx-": [1, 1, 2], "x--x": [3, 1]});
var manners = ({"varied": ({"rhythms": ({"xxxx": 0.4, "x-x-": 0.38, "x-xx": 0.11, "xxx-": 0.07, "x--x": 0.04}), "still": 0.02, "keeps": 0.2, "says": "varied, as in Bach's Orgelbüchlein"}), "airy": ({"rhythms": ({"xxxx": 0.15, "x-x-": 0.4, "x-xx": 0.2, "xxx-": 0.15, "x--x": 0.1}), "still": 0.3, "keeps": 0.2, "says": "airy, with beats of rest"}), "running": ({"rhythms": ({"xxxx": 1}), "still": 0, "keeps": 1, "says": "all in sixteenths"})});
var goes_on = 0.75;
var both_go_on = 0.6;
var in_voice = [0, 0.31, 0.46, 0.23];
var kind_words = ({"same": "in the shape of", "turned": "upside down,", "near": "with one move turned,", "none": "nothing moves here"});
var room = [[0, 127], [53, 77], [46, 69], [36, 62]];
var voice_words = ["", "alto", "tenor", "bass"];
var sign = function (x) {
if ((x > 0)) {
return 1} else {
if ((x < 0)) {
return -1} else {
return 0}};

};
var cell = function (ns, i) {
const m_1 = (() => {
let j_2 = i;
let left_3 = PER_BEAT;
let lens_4 = [];
let moves_5 = [];
while(true){
if ((left_3 === 0)) {
return ({"lens": lens_4, "moves": moves_5, "from": i})} else {
if (((j_2 + 1) >= squint_core.count(ns))) {
return null} else {
const u_6 = squint_core.min(left_3, squint_core.get(squint_core.nth(ns, j_2), "units"));
let G__7 = (j_2 + 1);
let G__8 = (left_3 - u_6);
let G__9 = squint_core.conj(lens_4, u_6);
let G__10 = squint_core.conj(moves_5, (squint_core.get(squint_core.nth(ns, (j_2 + 1)), "step") - squint_core.get(squint_core.nth(ns, j_2), "step")));
j_2 = G__7;
left_3 = G__8;
lens_4 = G__9;
moves_5 = G__10;
continue;
}};
;break;
}

})();
if (squint_core.truth_(((squint_core.truth_(m_1)) ? ((squint_core.count(squint_core.filterv((function (d) {
return !(d === 0);

}), squint_core.get(m_1, "moves"))) >= 2)) : (m_1)))) {
return squint_core.assoc(m_1, "shape", squint_core.mapv(sign, squint_core.get(m_1, "moves")));
};

};
var motives = function (P) {
return squint_core.reduce((function (ms, i) {
const m_1 = cell(squint_core.get(P, "cantus"), i);
if (squint_core.truth_(((squint_core.truth_(m_1)) ? (squint_core.not(squint_core.some((function (x) {
return (squint_core.get(x, "shape").join(" ") === squint_core.get(m_1, "shape").join(" "));

}), ms))) : (m_1)))) {
return squint_core.conj(ms, m_1)} else {
return ms};

}), [], squint_core.range(squint_core.count(squint_core.get(P, "cantus"))));

};
var motive = function (P) {
return squint_core.nth(motives(P), 0, null);

};
var off = function (M, moves, k) {
const shape_1 = squint_core.get(M, "shape");
const n_2 = Math.min(squint_core.count(moves), squint_core.count(shape_1));
let i_3 = 0;
let a_4 = 0;
while(true){
if ((i_3 === n_2)) {
return a_4} else {
let G__5 = (i_3 + 1);
let G__6 = (((sign(moves[i_3]) === (k * shape_1[i_3]))) ? (a_4) : ((a_4 + 1)));
i_3 = G__5;
a_4 = G__6;
continue;
};
;break;
}
;

};
var kind_of = function (M, moves) {
const a_1 = off(M, moves, 1);
const b_2 = off(M, moves, -1);
if ((a_1 === 0)) {
return "same"} else {
if ((b_2 === 0)) {
return "turned"} else {
if ((((squint_core.count(moves) >= 4)) && ((((a_1 === 1)) || ((b_2 === 1)))))) {
return "near"} else {
return null}}};

};
var far = function (M, moves, kind) {
const k_1 = (((kind === "turned")) ? (-1) : (1));
return squint_core.reduce(squint_core._PLUS_, 0, squint_core.map_indexed((function (i, d) {
return Math.abs((d - (k_1 * (() => {
const or_2_3 = squint_core.nth(squint_core.get(M, "moves"), i, null);
if (squint_core.truth_(or_2_3)) {
return or_2_3} else {
return 0};

})())));

}), moves));

};
var of_which = function (Ms, moves) {
return squint_core.reduce((function (best, p__10) {
const vec___1_4 = p__10;
const i_5 = squint_core.nth(vec___1_4, 0, null);
const M_6 = squint_core.nth(vec___1_4, 1, null);
const kind_7 = kind_of(M_6, moves);
const x_8 = ((squint_core.truth_(kind_7)) ? (({"motive": i_5, "kind": kind_7, "far": far(M_6, moves, kind_7)})) : (null));
const rank_9 = (function (y) {
return ((100 * ["same", "turned", "near"].indexOf(squint_core.get(y, "kind"))) + squint_core.get(y, "far"));

});
if (squint_core.truth_(((squint_core.truth_(x_8)) ? ((((best == null)) || ((rank_9(x_8) < rank_9(best))))) : (x_8)))) {
return x_8} else {
return best};

}), null, squint_core.map_indexed(squint_core.vector, Ms));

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
var sounds_of = function (ns, has, to) {
const out_1 = ({"midi": [], "struck": [], "chord": []});
for (let G__2 of squint_core.iterable(ns)) {
const n_3 = G__2;
for (let G__4 of squint_core.iterable(squint_core.range((squint_core.get(n_3, "len") / SIXTEENTH)))) {
const j_5 = G__4;
out_1["midi"].push(squint_core.get(n_3, "midi"));
out_1["struck"].push((j_5 === 0));
out_1["chord"].push(has(squint_core.get(n_3, "step")))
}
};
out_1["midi"].push(to);
out_1["struck"].push(true);
out_1["chord"].push(true);
return out_1;

};
var figures_of = function (P, r, Ms, rhythm, v, q) {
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
const lens_16 = squint_core.get(rhythms, rhythm);
const k_17 = squint_core.count(lens_16);
const starts_18 = squint_core.reduce((function (a, n) {
return squint_core.conj(a, (a.at(-1) + (SIXTEENTH * n)));

}), [from_8], lens_16);
const spare_19 = (((k_17 >= 4)) ? (1) : (0));
const s0_20 = l.step_of(squint_core.get(x_10, "midi"), squint_core.get(x_10, "fifths"));
const s_end_21 = l.step_of(squint_core.get(y_11, "midi"), squint_core.get(y_11, "fifths"));
const others_22 = squint_core.filterv((function (w) {
return !(w === v);

}), squint_core.range(squint_core.count(lines_6)));
const sounding_23 = (function (w, at) {
return note_at(squint_core.nth(lines_6, w), at);

});
const has_24 = (function (s) {
return !(squint_core.get(chord_13, "letters")[squint_core.mod(s, 7)] == null);

});
const out_25 = [];
const judge_26 = (function (steps, hits) {
const ns_27 = l.sung(squint_core.vec(squint_core.map_indexed((function (i, s) {
return ({"at": squint_core.nth(starts_18, i), "len": (SIXTEENTH * squint_core.nth(lens_16, i)), "step": s});

}), steps)), ids_5, squint_core.get(P, "chords"), squint_core.get(P, "key"));
const all_28 = squint_core.conj(ns_27, ({"at": to_9, "midi": squint_core.get(y_11, "midi"), "fifths": squint_core.get(y_11, "fifths"), "step": s_end_21}));
if (squint_core.every_QMARK_((function (i) {
const a_29 = squint_core.nth(all_28, (i - 1));
const b_30 = squint_core.nth(all_28, i);
const semis_31 = Math.abs((squint_core.get(b_30, "midi") - squint_core.get(a_29, "midi")));
const d_32 = Math.abs((squint_core.get(b_30, "step") - squint_core.get(a_29, "step")));
const inner_33 = (i < k_17);
if (((!inner_33) || ((((squint_core.get(b_30, "midi") >= squint_core.nth(squint_core.nth(room, v), 0))) && ((squint_core.get(b_30, "midi") <= squint_core.nth(squint_core.nth(room, v), 1))))))) {
const and_36_37 = (() => {
const G__11_34 = d_32;
switch (G__11_34) {case 0:
return (semis_31 === 0);

break;
case 1:
if ((semis_31 === 1)) {
return true} else {
return (semis_31 === 2)};

break;
default:
return !(((semis_31 === 6)) || ((((semis_31 === 10)) || ((((semis_31 === 11)) || ((semis_31 > 12)))))))};

})();
if (squint_core.truth_(and_36_37)) {
if (squint_core.every_QMARK_((function (at) {
const o_38 = note_at(squint_core.nth(lines_6, 4, []), at);
if ((o_38 == null)) {
return true} else {
if ((squint_core.get(o_38, "midi") == null)) {
return true} else {
if (!inner_33) {
return true} else {
const or_39_40 = has_24(squint_core.get(b_30, "step"));
if (squint_core.truth_(or_39_40)) {
return or_39_40} else {
if (!(squint_core.get(o_38, "at") === at)) {
return true} else {
return consonant_QMARK_(squint_core.get(b_30, "midi"), squint_core.get(o_38, "midi"))}};
}}};

}), ((inner_33) ? (squint_core.mapv((function (j) {
return (squint_core.get(b_30, "at") + (SIXTEENTH * j));

}), squint_core.range(1, squint_core.nth(lens_16, i)))) : ([])))) {
return squint_core.every_QMARK_((function (w) {
const o_41 = sounding_23(w, squint_core.get(b_30, "at"));
const before_42 = sounding_23(w, (squint_core.get(b_30, "at") - 0.25));
if ((o_41 == null)) {
return true} else {
if ((squint_core.get(o_41, "midi") == null)) {
return true} else {
const or_50_51 = (() => {
const and_43_44 = ((!inner_33) || ((((w === 4)) || ((((w < v)) ? ((squint_core.get(b_30, "midi") < squint_core.get(o_41, "midi"))) : ((squint_core.get(b_30, "midi") > squint_core.get(o_41, "midi"))))))));
if (squint_core.truth_(and_43_44)) {
const and_47_48 = ((!inner_33) || (((squint_core.not(squint_core.get(o_41, "kind"))) || (((!(squint_core.get(o_41, "at") === squint_core.get(b_30, "at"))) || ((() => {
const or_45_46 = has_24(l.step_of(squint_core.get(o_41, "midi"), squint_core.get(o_41, "fifths")));
if (squint_core.truth_(or_45_46)) {
return or_45_46} else {
return consonant_QMARK_(squint_core.get(b_30, "midi"), squint_core.get(o_41, "midi"))};

})()))))));
if (squint_core.truth_(and_47_48)) {
if ((before_42 == null)) {
return true} else {
if ((squint_core.get(before_42, "midi") == null)) {
return true} else {
if ((squint_core.get(before_42, "midi") === squint_core.get(o_41, "midi"))) {
return true} else {
if ((squint_core.get(a_29, "midi") === squint_core.get(b_30, "midi"))) {
return true} else {
const p_49 = pc_perfect(squint_core.get(a_29, "midi"), squint_core.get(before_42, "midi"));
if ((p_49 === -1)) {
return true} else {
return !(p_49 === pc_perfect(squint_core.get(b_30, "midi"), squint_core.get(o_41, "midi")))};
}}}}} else {
return and_47_48};
} else {
return and_43_44};

})();
if (squint_core.truth_(or_50_51)) {
return or_50_51} else {
if ((((w > 0)) && ((w < 4)))) {
if (squint_core.truth_(hits.includes(w))) {
} else {
hits.push(w)};
return true;
}};
}};

}), others_22)} else {
return false}} else {
return and_36_37};
} else {
return false};

}), squint_core.range(1, (k_17 + 1)))) {
return ns_27;
};

});
const go_52 = (function (steps, moves) {
const here_53 = steps.at(-1);
if ((squint_core.count(moves) === (k_17 - 1))) {
const moves_54 = squint_core.conj(moves, (s_end_21 - here_53));
const of_55 = of_which(Ms, moves_54);
if (squint_core.truth_(((squint_core.truth_(of_55)) ? ((() => {
const and_56_57 = squint_core.some((function (d) {
return !(d === 0);

}), moves_54);
if (squint_core.truth_(and_56_57)) {
const or_58_59 = has_24(here_53);
if (squint_core.truth_(or_58_59)) {
return or_58_59} else {
return (Math.abs((s_end_21 - here_53)) === 1)};
} else {
return and_56_57};

})()) : (of_55)))) {
const hits_60 = [];
const temp__23171__auto___61 = judge_26(steps, hits_60);
if (squint_core.truth_(temp__23171__auto___61)) {
const ns_62 = temp__23171__auto___61;
return out_25.push(({"beat": q, "moves": moves_54, "voice": v, "hits": hits_60, "motive": squint_core.get(of_55, "motive"), "id": `${v??''}${":"}${rhythm??''}${":"}${moves_54.join(" ")??''}`, "kind": squint_core.get(of_55, "kind"), "notes": ns_62, "rhythm": rhythm, "sounds": sounds_of(ns_62, has_24, squint_core.get(y_11, "midi")), "far": squint_core.get(of_55, "far")}));
};
};
} else {
for (let G__63 of squint_core.iterable(squint_core.range(-5, 6))) {
const d_64 = G__63;
const s_65 = (here_53 + d_64);
const step_QMARK__66 = (Math.abs(d_64) === 1);
const to_67 = squint_core.conj(moves, d_64);
if (squint_core.truth_((() => {
const and_70_71 = (() => {
const or_68_69 = has_24(here_53);
if (squint_core.truth_(or_68_69)) {
return or_68_69} else {
return step_QMARK__66};

})();
if (squint_core.truth_(and_70_71)) {
const and_74_75 = (() => {
const or_72_73 = has_24(s_65);
if (squint_core.truth_(or_72_73)) {
return or_72_73} else {
if (step_QMARK__66) {
return has_24(here_53)} else {
return step_QMARK__66}};

})();
if (squint_core.truth_(and_74_75)) {
return squint_core.some((function (M) {
if ((off(M, to_67, 1) <= spare_19)) {
return true} else {
return (off(M, to_67, -1) <= spare_19)};

}), Ms)} else {
return and_74_75};
} else {
return and_70_71};

})())) {
go_52(squint_core.conj(steps, s_65), to_67)}
}
return null};

});
go_52([s0_20], []);
return out_25;
};

};
var weighed = function (Ms, figs) {
const like_1 = (function (f) {
return Math.pow(2, (-((squint_core.get(f, "far") + (2 * squint_core.reduce(squint_core._PLUS_, 0, squint_core.map((function (d) {
return squint_core.max(0, (Math.abs(d) - 1));

}), squint_core.get(f, "moves"))))))));

});
const out_2 = [];
for (let G__3 of squint_core.iterable(squint_core.range(squint_core.count(Ms)))) {
const m_4 = G__3;
for (let G__5 of squint_core.iterable(["same", "turned", "near"])) {
const kind_6 = G__5;
const fs_7 = squint_core.filterv((function (f) {
if ((squint_core.get(f, "motive") === m_4)) {
return (squint_core.get(f, "kind") === kind_6)} else {
return false};

}), figs);
const exact_8 = (((kind_6 === "same")) ? (squint_core.some((function (f) {
if ((squint_core.get(f, "far") === 0)) {
return f;
};

}), fs_7)) : (null));
const rest_of_9 = squint_core.filterv((function (f) {
return !(f === exact_8);

}), fs_7);
const all_10 = squint_core.reduce(squint_core._PLUS_, 0, squint_core.map((function (f) {
return like_1(f);

}), rest_of_9));
const part_11 = ((squint_core.truth_(exact_8)) ? (((squint_core.truth_(squint_core.seq(rest_of_9))) ? ((1 - squint_core.get(shares, "exact"))) : (0))) : (1));
if (squint_core.truth_(exact_8)) {
out_2.push(squint_core.assoc(exact_8, "exact", true, "weight", (squint_core.get(shares, kind_6) * (1 - part_11))))};
for (let G__12 of squint_core.iterable(rest_of_9)) {
const f_13 = G__12;
out_2.push(squint_core.assoc(f_13, "exact", false, "weight", (squint_core.get(shares, kind_6) * part_11 * (like_1(f_13) / all_10))))
}
}
};
const sum_14 = squint_core.reduce(squint_core._PLUS_, 0, squint_core.map("weight", out_2));
return squint_core.mapv((function (f) {
return squint_core.assoc(f, "weight", (squint_core.get(f, "weight") / sum_14));

}), out_2);

};
var together_QMARK_ = function (f, g) {
const vec___1_4 = (((squint_core.get(f, "voice") < squint_core.get(g, "voice"))) ? ([f, g]) : ([g, f]));
const hi_5 = squint_core.nth(vec___1_4, 0, null);
const lo_6 = squint_core.nth(vec___1_4, 1, null);
const a_7 = squint_core.get(hi_5, "sounds");
const b_8 = squint_core.get(lo_6, "sounds");
const x_9 = squint_core.get(a_7, "midi");
const y_10 = squint_core.get(b_8, "midi");
const sa_11 = squint_core.get(a_7, "struck");
const sb_12 = squint_core.get(b_8, "struck");
const ca_13 = squint_core.get(a_7, "chord");
const cb_14 = squint_core.get(b_8, "chord");
let i_15 = 1;
while(true){
if ((i_15 > PER_BEAT)) {
return true} else {
const p_16 = x_9[i_15];
const q_17 = y_10[i_15];
const sp_18 = sa_11[i_15];
const sq_19 = sb_12[i_15];
const d_20 = squint_core.mod((p_16 - q_17), 12);
const p0_21 = x_9[(i_15 - 1)];
const q0_22 = y_10[(i_15 - 1)];
if ((((i_15 < PER_BEAT)) && ((p_16 <= q_17)))) {
return false} else {
if (squint_core.truth_((((i_15 < PER_BEAT)) && ((() => {
const and_27_28 = (() => {
const or_23_24 = ((squint_core.truth_(sp_18)) ? (squint_core.not(cb_14[i_15])) : (sp_18));
if (squint_core.truth_(or_23_24)) {
return or_23_24} else {
const or_25_26 = ((squint_core.truth_(sq_19)) ? (squint_core.not(ca_13[i_15])) : (sq_19));
if (squint_core.truth_(or_25_26)) {
return or_25_26} else {
if (squint_core.truth_(sp_18)) {
if (squint_core.truth_(sq_19)) {
if (squint_core.not(ca_13[i_15])) {
return true} else {
return squint_core.not(cb_14[i_15])}} else {
return sq_19}} else {
return sp_18}};
};

})();
if (squint_core.truth_(and_27_28)) {
return squint_core.not(consonant_QMARK_(p_16, q_17))} else {
return and_27_28};

})())))) {
return false} else {
if (squint_core.truth_(((squint_core.truth_(sp_18)) ? (((squint_core.truth_(sq_19)) ? (((!(p_16 === p0_21)) && (((!(q_17 === q0_22)) && ((((((d_20 === 0)) || ((((d_20 === 5)) || ((d_20 === 7)))))) && ((d_20 === squint_core.mod((p0_21 - q0_22), 12))))))))) : (sq_19))) : (sp_18)))) {
return false} else {
let G__29 = (i_15 + 1);
i_15 = G__29;
continue;
}}};
};
;break;
}
;

};
var may_with_QMARK_ = function (f, w) {
return squint_core.every_QMARK_((function (h) {
return (h === w);

}), squint_core.get(f, "hits"));

};
var pair_QMARK_ = function (f, g) {
if (!(squint_core.get(f, "voice") === squint_core.get(g, "voice"))) {
const and_1_2 = may_with_QMARK_(f, squint_core.get(g, "voice"));
if (squint_core.truth_(and_1_2)) {
const and_3_4 = may_with_QMARK_(g, squint_core.get(f, "voice"));
if (squint_core.truth_(and_3_4)) {
return together_QMARK_(f, g)} else {
return and_3_4};
} else {
return and_1_2};
} else {
return false};

};
var shape_id = function (f) {
return `${squint_core.get(f, "rhythm")??''}${" "}${squint_core.mapv(sign, squint_core.get(f, "moves")).join(" ")??''}`;

};
var stock = function (P, r) {
const Ms_1 = motives(P);
const end_2 = (squint_core.get(P, "T") - squint_core.get(P, "last"));
const ran_3 = squint_core.filterv((function (n) {
const and_4_5 = squint_core.get(n, "kind");
if (squint_core.truth_(and_4_5)) {
return (squint_core.get(n, "len") <= SIXTEENTH)} else {
return and_4_5};

}), squint_core.vec(squint_core.mapcat(squint_core.identity, squint_core.get(r, "lines"))));
return squint_core.mapv((function (q) {
if (squint_core.truth_(((squint_core.empty_QMARK_(Ms_1)) || (((squint_core.not(squint_core.get(squint_core.get(r, "setting"), "voices"))) || ((((q >= end_2)) || (squint_core.some((function (n) {
return (Math.floor((squint_core.get(n, "at") / l.BEAT)) === q);

}), ran_3))))))))) {
return []} else {
return squint_core.vec(squint_core.mapcat((function (v) {
return squint_core.mapcat((function (rh) {
return figures_of(P, r, Ms_1, rh, v, q);

}), Object.keys(rhythms));

}), [1, 2, 3]))};

}), squint_core.range(squint_core.get(P, "T")));

};
var fit = function (Ms, used, figs) {
const mine_1 = squint_core.mapv((function (i) {
return squint_core.nth(Ms, i);

}), used);
if ((squint_core.count(used) === squint_core.count(Ms))) {
return figs} else {
return squint_core.vec(squint_core.keep((function (f) {
const temp__23171__auto___2 = of_which(mine_1, squint_core.get(f, "moves"));
if (squint_core.truth_(temp__23171__auto___2)) {
const of_3 = temp__23171__auto___2;
return squint_core.assoc(f, "motive", squint_core.nth(used, squint_core.get(of_3, "motive")), "kind", squint_core.get(of_3, "kind"), "far", squint_core.get(of_3, "far"));
};

}), figs))};

};
var answered = ({"beats": 0.85, "same": 0.2, "full": 0.8});
var rhythm_with = function (a, b) {
const full_QMARK__1 = squint_core.every_QMARK_((function (i) {
if ((a.charAt(i) === "x")) {
return true} else {
return (b.charAt(i) === "x")};

}), squint_core.range(PER_BEAT));
return ((((a === b)) ? (squint_core.get(answered, "same")) : ((1 - squint_core.get(answered, "same")))) * ((full_QMARK__1) ? (squint_core.get(answered, "full")) : ((1 - squint_core.get(answered, "full")))));

};
var counters = function (P, S, how) {
const Ms_1 = motives(P);
const used_2 = (() => {
const or_3_4 = squint_core.get(how, "motives");
if (squint_core.truth_(or_3_4)) {
return or_3_4} else {
return squint_core.vec(squint_core.range(squint_core.count(Ms_1)))};

})();
const manner_5 = squint_core.get(manners, (() => {
const or_6_7 = squint_core.get(how, "manner");
if (squint_core.truth_(or_6_7)) {
return or_6_7} else {
return "varied"};

})());
const found_8 = ({});
const beats_9 = squint_core.filterv((function (fs) {
return squint_core.seq(fs);

}), S);
for (let G__10 of squint_core.iterable(squint_core.map_indexed(squint_core.vector, Ms_1))) {
const vec___11_14 = G__10;
const m_15 = squint_core.nth(vec___11_14, 0, null);
const M_16 = squint_core.nth(vec___11_14, 1, null);
for (let G__17 of squint_core.iterable(Object.keys(rhythms))) {
const rh_18 = G__17;
for (let G__19 of squint_core.iterable([1, -1])) {
const k_20 = G__19;
const shape_21 = squint_core.mapv((function (s) {
if ((s === 0)) {
return 0} else {
return (k_20 * s)};

}), squint_core.vec(squint_core.take(squint_core.count(squint_core.get(rhythms, rh_18)), squint_core.get(M_16, "shape"))));
const id_22 = `${rh_18??''}${" "}${shape_21.join(" ")??''}`;
if (squint_core.truth_((() => {
const and_23_24 = squint_core.some((function (s) {
return !(s === 0);

}), shape_21);
if (squint_core.truth_(and_23_24)) {
return (found_8[id_22] == null)} else {
return and_23_24};

})())) {
(found_8[id_22] = ({"id": id_22, "rhythm": rh_18, "shape": shape_21, "motive": m_15, "turned": (k_20 === -1), "under": 0, "over": 0, "of": squint_core.count(beats_9)}))}
}
}
};
for (let G__25 of squint_core.iterable(beats_9)) {
const fs_26 = G__25;
const by_27 = ({});
const mine_28 = squint_core.filterv((function (f) {
return squint_core.get(squint_core.get(manner_5, "rhythms"), squint_core.get(f, "rhythm"));

}), fit(Ms_1, used_2, fs_26));
for (let G__29 of squint_core.iterable(fs_26)) {
const g_30 = G__29;
const id_31 = shape_id(g_30);
if (squint_core.truth_(found_8[id_31])) {
(() => {
const or_32_33 = by_27[id_31];
if (squint_core.truth_(or_32_33)) {
return or_32_33} else {
return (by_27[id_31] = [])};

})().push(g_30)}
};
for (let G__34 of squint_core.iterable(Object.entries(by_27))) {
const vec___35_38 = G__34;
const id_39 = squint_core.nth(vec___35_38, 0, null);
const gs_40 = squint_core.nth(vec___35_38, 1, null);
const c_41 = found_8[id_39];
const goes_42 = (function (under) {
return squint_core.some((function (g) {
return squint_core.some((function (f) {
if ((under === (squint_core.get(f, "voice") < squint_core.get(g, "voice")))) {
return pair_QMARK_(f, g)} else {
return false};

}), mine_28);

}), gs_40);

});
if (squint_core.truth_(goes_42(true))) {
(c_41["under"] = (squint_core.get(c_41, "under") + 1))};
if (squint_core.truth_(goes_42(false))) {
(c_41["over"] = (squint_core.get(c_41, "over") + 1))}
}
};
const worth_43 = (function (c) {
return (squint_core.min(squint_core.get(c, "under"), squint_core.get(c, "over")) * Math.sqrt(squint_core.get(squint_core.get(squint_core.get(manners, "varied"), "rhythms"), squint_core.get(c, "rhythm"))));

});
return squint_core.vec(squint_core.sort_by((function (c) {
return (-(worth_43(c)));

}), squint_core.filterv((function (c) {
return ((squint_core.get(c, "under") + squint_core.get(c, "over")) > 0);

}), Object.values(found_8))));

};
var world = function (P, r, pins, how) {
const Ms_1 = motives(P);
const pins_2 = ((squint_core.truth_(pins)) ? (pins) : (({})));
const used_3 = (() => {
const or_4_5 = squint_core.get(how, "motives");
if (squint_core.truth_(or_4_5)) {
return or_4_5} else {
return squint_core.vec(squint_core.range(squint_core.count(Ms_1)))};

})();
const manner_6 = squint_core.get(manners, (() => {
const or_7_8 = squint_core.get(how, "manner");
if (squint_core.truth_(or_7_8)) {
return or_7_8} else {
return "varied"};

})());
const names_9 = Object.keys(rhythms);
const counter_10 = squint_core.get(how, "counter");
const side_11 = squint_core.get(how, "side");
const S_12 = (() => {
const or_13_14 = squint_core.get(how, "stock");
if (squint_core.truth_(or_13_14)) {
return or_13_14} else {
return stock(P, r)};

})();
const n_r_15 = squint_core.count(names_9);
const none_16 = (function (q, w) {
return ({"id": "none", "voice": 0, "beat": q, "kind": "none", "moves": [], "notes": [], "weight": w, "state": 0});

});
const state_17 = (function (v, rh, w) {
return (1 + w + (4 * (names_9.indexOf(rh) + (n_r_15 * (v - 1)))));

});
const joined_18 = (function (f, g, weight) {
return squint_core.assoc(f, "id", `${squint_core.get(f, "id")??''}${"+"}${squint_core.get(g, "id")??''}`, "with", g, "weight", weight, "state", state_17(squint_core.get(f, "voice"), squint_core.get(f, "rhythm"), squint_core.get(g, "voice")));

});
const shared_19 = (function (figs) {
const mine_20 = squint_core.mapv((function (i) {
return squint_core.nth(Ms_1, i);

}), used_3);
return squint_core.vec(squint_core.mapcat((function (v) {
return squint_core.mapcat((function (rh) {
const fs_21 = squint_core.filterv((function (f) {
if ((squint_core.get(f, "voice") === v)) {
return (squint_core.get(f, "rhythm") === rh)} else {
return false};

}), figs);
if (squint_core.empty_QMARK_(fs_21)) {
return []} else {
return squint_core.mapv((function (f) {
return squint_core.assoc(f, "motive", squint_core.nth(used_3, squint_core.get(f, "motive")), "state", state_17(v, rh, 0), "weight", (squint_core.nth(in_voice, v) * squint_core.get(squint_core.get(manner_6, "rhythms"), rh) * squint_core.get(f, "weight")));

}), weighed(mine_20, squint_core.mapv((function (f) {
return squint_core.assoc(f, "motive", used_3.indexOf(squint_core.get(f, "motive")));

}), fs_21)))};

}), squint_core.filterv((function (x) {
return squint_core.get(squint_core.get(manner_6, "rhythms"), x);

}), names_9));

}), [1, 2, 3]));

});
const pairs_of_22 = (function (figs, gs) {
const quiet_23 = (function (g) {
return Math.pow(2, (-(squint_core.reduce(squint_core._PLUS_, 0, squint_core.map((function (d) {
return squint_core.max(0, (Math.abs(d) - 1));

}), squint_core.get(g, "moves"))))));

});
const sums_24 = [0, 0, 0, 0];
const out_25 = [];
for (let G__26 of squint_core.iterable(gs)) {
const g_27 = G__26;
(sums_24[squint_core.get(g_27, "voice")] = (squint_core.nth(sums_24, squint_core.get(g_27, "voice")) + quiet_23(g_27)))
};
for (let G__28 of squint_core.iterable(shared_19(figs))) {
const f_29 = G__28;
for (let G__30 of squint_core.iterable(gs)) {
const g_31 = G__30;
if (squint_core.truth_((((((side_11 == null)) || (((side_11 === "under") === (squint_core.get(f_29, "voice") < squint_core.get(g_31, "voice")))))) && (pair_QMARK_(f_29, g_31))))) {
const x_32 = squint_core.get(squint_core.get(f_29, "sounds"), "midi");
const y_33 = squint_core.get(squint_core.get(g_31, "sounds"), "midi");
const sweet_34 = squint_core.count(squint_core.filterv((function (i) {
return [3, 4, 8, 9].includes(squint_core.mod(Math.abs((x_32[i] - y_33[i])), 12));

}), squint_core.range(PER_BEAT)));
out_25.push(joined_18(f_29, g_31, (squint_core.get(f_29, "weight") * rhythm_with(squint_core.get(f_29, "rhythm"), squint_core.get(g_31, "rhythm")) * squint_core.nth(in_voice, squint_core.get(g_31, "voice")) * (quiet_23(g_31) / squint_core.nth(sums_24, squint_core.get(g_31, "voice"))) * (sweet_34 + 1))))}
}
};
return out_25;

});
const total_35 = (function (xs) {
return squint_core.reduce((function (a, x) {
return (a + squint_core.get(x, "weight"));

}), 0, xs);

});
const scaled_to_36 = (function (xs, t) {
const s_37 = total_35(xs);
return squint_core.mapv((function (x) {
return squint_core.assoc(x, "weight", ((t * squint_core.get(x, "weight")) / s_37));

}), xs);

});
const pinned_38 = (function (q, pin) {
if ((pin === "none")) {
return none_16(q, 1)} else {
const vec___39_42 = pin.split("+");
const a_43 = squint_core.nth(vec___39_42, 0, null);
const b_44 = squint_core.nth(vec___39_42, 1, null);
const get_it_45 = (function (id) {
return squint_core.some((function (f) {
if ((squint_core.get(f, "id") === id)) {
return f;
};

}), squint_core.nth(S_12, q));

});
const f_46 = get_it_45(a_43);
const g_47 = ((squint_core.truth_(b_44)) ? (get_it_45(b_44)) : (null));
if (squint_core.truth_(((squint_core.truth_(f_46)) ? (((squint_core.truth_(g_47)) ? (pair_QMARK_(f_46, g_47)) : (g_47))) : (f_46)))) {
return joined_18(f_46, g_47, 1)} else {
if (squint_core.truth_(((squint_core.truth_(f_46)) ? (((squint_core.not(b_44)) && (squint_core.empty_QMARK_(squint_core.get(f_46, "hits"))))) : (f_46)))) {
return squint_core.assoc(f_46, "weight", 1, "state", state_17(squint_core.get(f_46, "voice"), squint_core.get(f_46, "rhythm"), 0))} else {
return null}};
};

});
const beats_48 = squint_core.mapv((function (q) {
const pin_49 = pins_2[q];
const fixed_50 = ((squint_core.truth_(pin_49)) ? (pinned_38(q, pin_49)) : (null));
if (squint_core.truth_(fixed_50)) {
return [fixed_50]} else {
const all_51 = squint_core.nth(S_12, q);
const figs_52 = ((squint_core.truth_(squint_core.seq(used_3))) ? (fit(Ms_1, used_3, all_51)) : ([]));
const one_53 = shared_19(squint_core.filterv((function (f) {
return squint_core.empty_QMARK_(squint_core.get(f, "hits"));

}), figs_52));
const two_54 = ((squint_core.truth_(counter_10)) ? (pairs_of_22(figs_52, squint_core.filterv((function (g) {
return (shape_id(g) === counter_10);

}), all_51))) : ([]));
const figs_55 = ((squint_core.empty_QMARK_(two_54)) ? (((squint_core.truth_(squint_core.seq(one_53))) ? (scaled_to_36(one_53, 1)) : ([]))) : (((squint_core.empty_QMARK_(one_53)) ? (scaled_to_36(two_54, 1)) : (scaled_to_36(two_54, squint_core.get(answered, "beats")).concat(scaled_to_36(one_53, (1 - squint_core.get(answered, "beats"))))))));
const s_56 = squint_core.get(manner_6, "still");
return figs_55.concat([none_16(q, ((squint_core.truth_(squint_core.seq(figs_55))) ? (squint_core.max(0.0001, (s_56 / (1 - s_56)))) : (1)))]);
};

}), squint_core.range(squint_core.get(P, "T")));
const N_57 = ((12 * n_r_15) + 1);
const keeps_58 = squint_core.get(manner_6, "keeps");
const again_59 = (function (much, a, b, share) {
return ((1 - much) + (((a === b)) ? ((much / share(b))) : (0)));

});
const parts_60 = (function (u) {
const a_61 = (u - 1);
return [(Math.floor((a_61 / (4 * n_r_15))) + 1), squint_core.mod(Math.floor((a_61 / 4)), n_r_15), squint_core.mod(a_61, 4)];

});
const turns_62 = squint_core.mapv((function (x) {
return squint_core.mapv((function (y) {
if ((((x === 0)) || ((y === 0)))) {
return 1} else {
const vec___63_69 = parts_60(x);
const v_70 = squint_core.nth(vec___63_69, 0, null);
const rh_71 = squint_core.nth(vec___63_69, 1, null);
const w_72 = squint_core.nth(vec___63_69, 2, null);
const vec___66_73 = parts_60(y);
const v2_74 = squint_core.nth(vec___66_73, 0, null);
const rh2_75 = squint_core.nth(vec___66_73, 1, null);
const w2_76 = squint_core.nth(vec___66_73, 2, null);
return (again_59((((((w_72 > 0)) && ((w2_76 > 0)))) ? (both_go_on) : (goes_on)), v_70, v2_74, (function (v) {
return squint_core.nth(in_voice, v);

})) * again_59(keeps_58, rh_71, rh2_75, (function (i) {
const or_77_78 = squint_core.get(squint_core.get(manner_6, "rhythms"), squint_core.nth(names_9, i));
if (squint_core.truth_(or_77_78)) {
return or_77_78} else {
return 1};

})) * (((((w_72 === 0)) || ((w2_76 === 0)))) ? (1) : ((((v_70 === v2_74)) ? ((((w_72 === w2_76)) ? (1.7) : (0.3))) : ((((v2_74 === w_72)) ? ((((w2_76 === v_70)) ? (3) : (0.3))) : (0.5)))))));
};

}), squint_core.range(N_57));

}), squint_core.range(N_57));
const turn_79 = (function (u, v) {
return turns_62[u][v];

});
const by_state_80 = squint_core.mapv((function (fs) {
return squint_core.reduce((function (a, f) {
(a[squint_core.get(f, "state")] = (a[squint_core.get(f, "state")] + squint_core.get(f, "weight")));
return a;

}), squint_core.vec(squint_core.map((function (_) {
return 0;

}), squint_core.range(N_57))), fs);

}), beats_48);
const live_81 = squint_core.mapv((function (a) {
return squint_core.filterv((function (i) {
return (a[i] > 0);

}), squint_core.range(N_57));

}), by_state_80);
const n_82 = squint_core.count(beats_48);
const scaled_83 = (function (xs) {
const s_84 = squint_core.reduce(squint_core._PLUS_, 0, xs);
return squint_core.mapv((function (x) {
return (x / s_84);

}), xs);

});
const ones_85 = squint_core.mapv((function (_) {
return 1;

}), squint_core.range(N_57));
const after_86 = (() => {
let q_87 = (n_82 - 1);
let acc_88 = [ones_85];
while(true){
if ((q_87 === 0)) {
return acc_88} else {
let G__89 = (q_87 - 1);
let G__90 = squint_core.into([scaled_83(squint_core.mapv((function (u) {
return squint_core.reduce((function (a, v) {
return (a + (turn_79(u, v) * squint_core.nth(by_state_80, q_87)[v] * squint_core.nth(acc_88, 0)[v]));

}), 0, squint_core.nth(live_81, q_87));

}), squint_core.range(N_57)))], acc_88);
q_87 = G__89;
acc_88 = G__90;
continue;
};
;break;
}

})();
const before_91 = (() => {
let q_92 = 1;
let acc_93 = [ones_85];
while(true){
if ((q_92 === n_82)) {
return acc_93} else {
let G__94 = (q_92 + 1);
let G__95 = squint_core.conj(acc_93, scaled_83(squint_core.mapv((function (v) {
return squint_core.reduce((function (a, u) {
return (a + (turn_79(u, v) * squint_core.nth(by_state_80, (q_92 - 1))[u] * squint_core.nth(acc_93, (q_92 - 1))[u]));

}), 0, squint_core.nth(live_81, (q_92 - 1)));

}), squint_core.range(N_57))));
q_92 = G__94;
acc_93 = G__95;
continue;
};
;break;
}

})();
return ({"motives": Ms_1, "used": used_3, "beats": beats_48, "after": after_86, "turn": turn_79, "count": squint_core.reduce((function (a, fs) {
return (a * squint_core.max(1, (squint_core.count(fs) - (((squint_core.get(manner_6, "still") > 0)) ? (0) : (1)))));

}), 1, beats_48), "through": squint_core.mapv((function (q) {
const ms_96 = squint_core.mapv((function (f) {
return (squint_core.get(f, "weight") * squint_core.nth(before_91, q)[squint_core.get(f, "state")] * squint_core.nth(after_86, q)[squint_core.get(f, "state")]);

}), squint_core.nth(beats_48, q));
const all_97 = squint_core.reduce(squint_core._PLUS_, 0, ms_96);
return squint_core.vec(squint_core.sort_by((function (f) {
return (-(squint_core.get(f, "mass")));

}), squint_core.map((function (f, m) {
return squint_core.assoc(f, "mass", (m / all_97));

}), squint_core.nth(beats_48, q), ms_96)));

}), squint_core.range(n_82))});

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
return (squint_core.get(f, "weight") * turn_7(u_9, squint_core.get(f, "state")) * squint_core.nth(squint_core.nth(after_6, q_8), squint_core.get(f, "state")));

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
let G__21 = squint_core.get(f_14, "state");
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
return squint_core.reduce((function (acc, p__12) {
const vec___1_4 = p__12;
const f_5 = squint_core.nth(vec___1_4, 0, null);
const part_6 = squint_core.nth(vec___1_4, 1, null);
if ((((squint_core.get(f_5, "id") === "none")) || (!(squint_core.get(f_5, "voice") === v)))) {
return acc} else {
const from_7 = (l.BEAT * squint_core.get(f_5, "beat"));
const to_8 = (from_7 + l.BEAT);
return squint_core.vec(squint_core.mapcat((function (n) {
const a_9 = squint_core.get(n, "at");
const b_10 = (a_9 + squint_core.get(n, "len"));
if ((((b_10 <= from_7)) || ((a_9 > from_7)))) {
return [((squint_core.truth_((((a_9 === to_8)) && (squint_core.get(n, "tie"))))) ? (squint_core.assoc(n, "tie", false)) : (n))]} else {
return squint_core.vec(squint_core.concat((((a_9 < from_7)) ? ([squint_core.assoc(n, "len", (from_7 - a_9))]) : ([])), squint_core.map_indexed((function (i, x) {
return squint_core.assoc(n, "at", squint_core.get(x, "at"), "len", squint_core.get(x, "len"), "midi", squint_core.get(x, "midi"), "fifths", squint_core.get(x, "fifths"), "tie", (((i === 0)) && ((((a_9 < from_7)) && ((((squint_core.get(x, "midi") === squint_core.get(n, "midi"))) && ((squint_core.get(x, "fifths") === squint_core.get(n, "fifths")))))))), "kind", `${part_6??''}${" beat-"}${squint_core.get(f_5, "beat")??''}`);

}), squint_core.get(f_5, "notes")), (((b_10 > to_8)) ? ([squint_core.assoc(n, "at", to_8, "len", (b_10 - to_8), "tie", false)]) : ([]))))};

}), acc));
};

}), line, squint_core.vec(squint_core.mapcat((function (f) {
if (squint_core.truth_(squint_core.get(f, "with"))) {
return [[f, "motive"], [squint_core.get(f, "with"), "motive counter"]]} else {
return [[f, "motive"]]};

}), filling)));

}), squint_core.get(r, "lines"))));

};

export { shares, stock, kind_words, manners, both_go_on, counters, kind_of, filled, goes_on, rhythms, voice_words, draw, SIXTEENTH, answered, in_voice, motives, PER_BEAT, motive, note_at, world }

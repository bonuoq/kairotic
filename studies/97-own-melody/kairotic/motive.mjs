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
var kind_words = ({"same": "in the shape of", "turned": "upside down,", "near": "with one move turned,", "free": "a free link", "none": "nothing moves here"});
var room = [[0, 127], [53, 77], [46, 69], [36, 62]];
var voice_words = ["", "alto", "tenor", "bass"];
var sign = function (x) {
if ((x > 0)) {
return 1} else {
if ((x < 0)) {
return -1} else {
return 0}};

};
var fused = function (ns) {
return squint_core.reduce((function (out, n) {
if (squint_core.truth_((() => {
const and_1_2 = squint_core.seq(out);
if (squint_core.truth_(and_1_2)) {
return (squint_core.get(out.at(-1), "step") === squint_core.get(n, "step"))} else {
return and_1_2};

})())) {
return out} else {
return squint_core.conj(out, n)};

}), [], ns);

};
var motives = function (P) {
const ns_1 = fused(squint_core.get(P, "cantus"));
const n_2 = squint_core.count(ns_1);
const long$_3 = Math.min(PER_BEAT, (n_2 - 1));
if ((long$_3 < 2)) {
return []} else {
return squint_core.reduce((function (ms, i) {
const notes_4 = squint_core.vec(ns_1.slice(i, (i + long$_3 + 1)));
const moves_5 = squint_core.mapv((function (j) {
return (squint_core.get(squint_core.nth(notes_4, (j + 1)), "step") - squint_core.get(squint_core.nth(notes_4, j), "step"));

}), squint_core.range(long$_3));
const shape_6 = squint_core.mapv(sign, moves_5);
if (squint_core.truth_(squint_core.some((function (x) {
return (squint_core.get(x, "shape").join(" ") === shape_6.join(" "));

}), ms))) {
return ms} else {
return squint_core.conj(ms, ({"moves": moves_5, "shape": shape_6, "from": i, "notes": notes_4}))};

}), [], squint_core.range((n_2 - long$_3)))};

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
const of_55 = ((squint_core.truth_(Ms)) ? (of_which(Ms, moves_54)) : (({"motive": -1, "kind": "free", "far": 0})));
if (squint_core.truth_(((squint_core.truth_(of_55)) ? ((() => {
const and_56_57 = ((squint_core.truth_(Ms)) ? (Ms) : ([1, 2].includes(Math.abs((s_end_21 - here_53)))));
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
return out_25.push(({"beat": q, "moves": moves_54, "voice": v, "hits": hits_60, "motive": squint_core.get(of_55, "motive"), "id": `${((squint_core.truth_(Ms)) ? ("") : ("~"))??''}${v??''}${":"}${rhythm??''}${":"}${moves_54.join(" ")??''}`, "kind": squint_core.get(of_55, "kind"), "notes": ns_62, "rhythm": rhythm, "sounds": sounds_of(ns_62, has_24, squint_core.get(y_11, "midi")), "far": squint_core.get(of_55, "far")}));
};
};
} else {
for (let G__63 of squint_core.iterable(((squint_core.truth_(Ms)) ? ([-5, -4, -3, -2, -1, 1, 2, 3, 4, 5]) : ([-2, -1, 1, 2])))) {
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
if ((Ms == null)) {
return true} else {
return squint_core.some((function (M) {
if ((off(M, to_67, 1) <= spare_19)) {
return true} else {
return (off(M, to_67, -1) <= spare_19)};

}), Ms)}} else {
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
var linking = ["x-xx", "xxx-", "x--x"];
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
return squint_core.vec(squint_core.mapcat((function (rh) {
return figures_of(P, r, Ms_1, rh, v, q);

}), Object.keys(rhythms))).concat(squint_core.vec(squint_core.mapcat((function (rh) {
return figures_of(P, r, null, rh, v, q);

}), linking)));

}), [1, 2, 3]))};

}), squint_core.range(squint_core.get(P, "T")));

};
var fit = function (Ms, used, all) {
const figs_1 = squint_core.filterv((function (f) {
return !(squint_core.get(f, "kind") === "free");

}), all);
const mine_2 = squint_core.mapv((function (i) {
return squint_core.nth(Ms, i);

}), used);
if ((squint_core.count(used) === squint_core.count(Ms))) {
return figs_1} else {
return squint_core.vec(squint_core.keep((function (f) {
const temp__23171__auto___3 = of_which(mine_2, squint_core.get(f, "moves"));
if (squint_core.truth_(temp__23171__auto___3)) {
const of_4 = temp__23171__auto___3;
return squint_core.assoc(f, "motive", squint_core.nth(used, squint_core.get(of_4, "motive")), "kind", squint_core.get(of_4, "kind"), "far", squint_core.get(of_4, "far"));
};

}), figs_1))};

};
var answered = ({"beats": 0.85, "same": 0.2, "full": 0.8, "rhythms": ({"xxxx": 0.29, "x-x-": 0.44, "x-xx": 0.11, "xxx-": 0.08, "x--x": 0.08})});
var links = 0.44;
var again_the_same = 0.1;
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
if (squint_core.truth_((() => {
const and_32_33 = found_8[id_31];
if (squint_core.truth_(and_32_33)) {
return !(squint_core.get(g_30, "kind") === "free")} else {
return and_32_33};

})())) {
(() => {
const or_34_35 = by_27[id_31];
if (squint_core.truth_(or_34_35)) {
return or_34_35} else {
return (by_27[id_31] = [])};

})().push(g_30)}
};
for (let G__36 of squint_core.iterable(Object.entries(by_27))) {
const vec___37_40 = G__36;
const id_41 = squint_core.nth(vec___37_40, 0, null);
const gs_42 = squint_core.nth(vec___37_40, 1, null);
const c_43 = found_8[id_41];
const goes_44 = (function (under) {
return squint_core.some((function (g) {
return squint_core.some((function (f) {
if ((under === (squint_core.get(f, "voice") < squint_core.get(g, "voice")))) {
return pair_QMARK_(f, g)} else {
return false};

}), mine_28);

}), gs_42);

});
if (squint_core.truth_(goes_44(true))) {
(c_43["under"] = (squint_core.get(c_43, "under") + 1))};
if (squint_core.truth_(goes_44(false))) {
(c_43["over"] = (squint_core.get(c_43, "over") + 1))}
}
};
const worth_45 = (function (c) {
return (squint_core.min(squint_core.get(c, "under"), squint_core.get(c, "over")) * Math.sqrt(squint_core.get(squint_core.get(answered, "rhythms"), squint_core.get(c, "rhythm"))));

});
return squint_core.vec(squint_core.sort_by((function (c) {
return (-(worth_45(c)));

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
const linked_12 = (() => {
const or_13_14 = squint_core.get(how, "links");
if (squint_core.truth_(or_13_14)) {
return or_13_14} else {
if ((squint_core.get(how, "links") === 0)) {
return 0} else {
return links}};

})();
const S_15 = (() => {
const or_16_17 = squint_core.get(how, "stock");
if (squint_core.truth_(or_16_17)) {
return or_16_17} else {
return stock(P, r)};

})();
const none_18 = (function (q, w) {
return ({"id": "none", "voice": 0, "beat": q, "kind": "none", "moves": [], "notes": [], "weight": w, "told": ({"voice": 0, "says": ""})});

});
const told_19 = (function (f, g) {
const free_20 = (squint_core.get(f, "kind") === "free");
return ({"voice": squint_core.get(f, "voice"), "rhythm": squint_core.get(f, "rhythm"), "with": ((squint_core.truth_(g)) ? (squint_core.get(g, "voice")) : (0)), "free": free_20, "says": `${squint_core.get(f, "voice")??''}${" "}${shape_id(f)??''}${((squint_core.truth_(g)) ? (`${" + "}${squint_core.get(g, "voice")??''}${" "}${shape_id(g)??''}`) : (""))??''}`});

});
const joined_21 = (function (f, g, weight) {
return squint_core.assoc(f, "id", `${squint_core.get(f, "id")??''}${"+"}${squint_core.get(g, "id")??''}`, "with", g, "weight", weight, "told", told_19(f, g));

});
const shared_22 = (function (figs) {
const mine_23 = squint_core.mapv((function (i) {
return squint_core.nth(Ms_1, i);

}), used_3);
return squint_core.vec(squint_core.mapcat((function (v) {
return squint_core.mapcat((function (rh) {
const fs_24 = squint_core.filterv((function (f) {
if ((squint_core.get(f, "voice") === v)) {
return (squint_core.get(f, "rhythm") === rh)} else {
return false};

}), figs);
if (squint_core.empty_QMARK_(fs_24)) {
return []} else {
return squint_core.mapv((function (f) {
return squint_core.assoc(f, "motive", squint_core.nth(used_3, squint_core.get(f, "motive")), "told", told_19(f, null), "weight", (squint_core.nth(in_voice, v) * squint_core.get(squint_core.get(manner_6, "rhythms"), rh) * squint_core.get(f, "weight")));

}), weighed(mine_23, squint_core.mapv((function (f) {
return squint_core.assoc(f, "motive", used_3.indexOf(squint_core.get(f, "motive")));

}), fs_24)))};

}), squint_core.filterv((function (x) {
return squint_core.get(squint_core.get(manner_6, "rhythms"), x);

}), names_9));

}), [1, 2, 3]));

});
const pairs_of_25 = (function (figs, gs) {
const quiet_26 = (function (g) {
return Math.pow(2, (-(squint_core.reduce(squint_core._PLUS_, 0, squint_core.map((function (d) {
return squint_core.max(0, (Math.abs(d) - 1));

}), squint_core.get(g, "moves"))))));

});
const sums_27 = [0, 0, 0, 0];
const out_28 = [];
for (let G__29 of squint_core.iterable(gs)) {
const g_30 = G__29;
(sums_27[squint_core.get(g_30, "voice")] = (squint_core.nth(sums_27, squint_core.get(g_30, "voice")) + quiet_26(g_30)))
};
for (let G__31 of squint_core.iterable(shared_22(figs))) {
const f_32 = G__31;
for (let G__33 of squint_core.iterable(gs)) {
const g_34 = G__33;
if (squint_core.truth_((((((side_11 == null)) || (((side_11 === "under") === (squint_core.get(f_32, "voice") < squint_core.get(g_34, "voice")))))) && (pair_QMARK_(f_32, g_34))))) {
const x_35 = squint_core.get(squint_core.get(f_32, "sounds"), "midi");
const y_36 = squint_core.get(squint_core.get(g_34, "sounds"), "midi");
const sweet_37 = squint_core.count(squint_core.filterv((function (i) {
return [3, 4, 8, 9].includes(squint_core.mod(Math.abs((x_35[i] - y_36[i])), 12));

}), squint_core.range(PER_BEAT)));
out_28.push(joined_21(f_32, g_34, (squint_core.get(f_32, "weight") * rhythm_with(squint_core.get(f_32, "rhythm"), squint_core.get(g_34, "rhythm")) * squint_core.nth(in_voice, squint_core.get(g_34, "voice")) * (quiet_26(g_34) / squint_core.nth(sums_27, squint_core.get(g_34, "voice"))) * (sweet_37 + 1))))}
}
};
return out_28;

});
const links_of_38 = (function (all) {
const free_39 = squint_core.filterv((function (f) {
return (squint_core.get(f, "kind") === "free");

}), all);
const quiet_40 = (function (g) {
return Math.pow(2, (-(squint_core.reduce(squint_core._PLUS_, 0, squint_core.map((function (d) {
return (Math.abs(d) - 1);

}), squint_core.get(g, "moves"))))));

});
const out_41 = [];
for (let G__42 of squint_core.iterable(free_39)) {
const f_43 = G__42;
for (let G__44 of squint_core.iterable(free_39)) {
const g_45 = G__44;
if (squint_core.truth_((((squint_core.get(f_43, "voice") < squint_core.get(g_45, "voice"))) && (((squint_core.every_QMARK_((function (i) {
const or_46_47 = squint_core.get(squint_core.get(f_43, "sounds"), "struck")[i];
if (squint_core.truth_(or_46_47)) {
return or_46_47} else {
return squint_core.get(squint_core.get(g_45, "sounds"), "struck")[i]};

}), squint_core.range(PER_BEAT))) && (pair_QMARK_(f_43, g_45))))))) {
const x_48 = squint_core.get(squint_core.get(f_43, "sounds"), "midi");
const y_49 = squint_core.get(squint_core.get(g_45, "sounds"), "midi");
const sweet_50 = squint_core.count(squint_core.filterv((function (i) {
return [3, 4, 8, 9].includes(squint_core.mod((x_48[i] - y_49[i]), 12));

}), squint_core.range(PER_BEAT)));
out_41.push(joined_21(f_43, g_45, (squint_core.nth(in_voice, squint_core.get(f_43, "voice")) * squint_core.nth(in_voice, squint_core.get(g_45, "voice")) * quiet_40(f_43) * quiet_40(g_45) * (sweet_50 + 1))))}
}
};
return out_41;

});
const total_51 = (function (xs) {
return squint_core.reduce((function (a, x) {
return (a + squint_core.get(x, "weight"));

}), 0, xs);

});
const scaled_to_52 = (function (xs, t) {
const s_53 = total_51(xs);
return squint_core.mapv((function (x) {
return squint_core.assoc(x, "weight", ((t * squint_core.get(x, "weight")) / s_53));

}), xs);

});
const pinned_54 = (function (q, pin) {
if ((pin === "none")) {
return none_18(q, 1)} else {
const vec___55_58 = pin.split("+");
const a_59 = squint_core.nth(vec___55_58, 0, null);
const b_60 = squint_core.nth(vec___55_58, 1, null);
const get_it_61 = (function (id) {
return squint_core.some((function (f) {
if ((squint_core.get(f, "id") === id)) {
return f;
};

}), squint_core.nth(S_15, q));

});
const f_62 = get_it_61(a_59);
const g_63 = ((squint_core.truth_(b_60)) ? (get_it_61(b_60)) : (null));
if (squint_core.truth_(((squint_core.truth_(f_62)) ? (((squint_core.truth_(g_63)) ? (pair_QMARK_(f_62, g_63)) : (g_63))) : (f_62)))) {
return joined_21(f_62, g_63, 1)} else {
if (squint_core.truth_(((squint_core.truth_(f_62)) ? (((squint_core.not(b_60)) && (squint_core.empty_QMARK_(squint_core.get(f_62, "hits"))))) : (f_62)))) {
return squint_core.assoc(f_62, "weight", 1, "told", told_19(f_62, null))} else {
return null}};
};

});
const beats_64 = squint_core.mapv((function (q) {
const pin_65 = pins_2[q];
const fixed_66 = ((squint_core.truth_(pin_65)) ? (pinned_54(q, pin_65)) : (null));
if (squint_core.truth_(fixed_66)) {
return [fixed_66]} else {
const all_67 = squint_core.nth(S_15, q);
const figs_68 = ((squint_core.truth_(squint_core.seq(used_3))) ? (fit(Ms_1, used_3, all_67)) : ([]));
const one_69 = shared_22(squint_core.filterv((function (f) {
return squint_core.empty_QMARK_(squint_core.get(f, "hits"));

}), figs_68));
const of_motives_70 = ((squint_core.truth_(counter_10)) ? (pairs_of_25(figs_68, squint_core.filterv((function (g) {
if ((shape_id(g) === counter_10)) {
return !(squint_core.get(g, "kind") === "free")} else {
return false};

}), all_67))) : ([]));
const free_71 = ((squint_core.truth_(((squint_core.truth_(counter_10)) ? ((linked_12 > 0)) : (counter_10)))) ? (links_of_38(all_67)) : ([]));
const two_72 = ((squint_core.empty_QMARK_(free_71)) ? (of_motives_70) : (((squint_core.empty_QMARK_(of_motives_70)) ? (free_71) : (scaled_to_52(of_motives_70, (1 - linked_12)).concat(scaled_to_52(free_71, linked_12))))));
const figs_73 = ((squint_core.empty_QMARK_(two_72)) ? (((squint_core.truth_(squint_core.seq(one_69))) ? (scaled_to_52(one_69, 1)) : ([]))) : (((squint_core.empty_QMARK_(one_69)) ? (scaled_to_52(two_72, 1)) : (scaled_to_52(two_72, squint_core.get(answered, "beats")).concat(scaled_to_52(one_69, (1 - squint_core.get(answered, "beats"))))))));
const s_74 = squint_core.get(manner_6, "still");
return figs_73.concat([none_18(q, ((squint_core.truth_(squint_core.seq(figs_73))) ? (squint_core.max(0.0001, (s_74 / (1 - s_74)))) : (1)))]);
};

}), squint_core.range(squint_core.get(P, "T")));
const keeps_75 = squint_core.get(manner_6, "keeps");
const again_76 = (function (much, a, b, share) {
return ((1 - much) + (((a === b)) ? ((much / share(b))) : (0)));

});
const turn_77 = (function (x, y) {
if ((((squint_core.get(x, "voice") === 0)) || ((squint_core.get(y, "voice") === 0)))) {
return 1} else {
return ((((squint_core.get(x, "says") === squint_core.get(y, "says"))) ? (again_the_same) : (1)) * ((squint_core.truth_((() => {
const or_78_79 = squint_core.get(x, "free");
if (squint_core.truth_(or_78_79)) {
return or_78_79} else {
return squint_core.get(y, "free")};

})())) ? (0.6) : ((() => {
const v_80 = squint_core.get(x, "voice");
const w_81 = squint_core.get(x, "with");
const v2_82 = squint_core.get(y, "voice");
const w2_83 = squint_core.get(y, "with");
return (again_76((((((w_81 > 0)) && ((w2_83 > 0)))) ? (both_go_on) : (goes_on)), v_80, v2_82, (function (v) {
return squint_core.nth(in_voice, v);

})) * again_76(keeps_75, squint_core.get(x, "rhythm"), squint_core.get(y, "rhythm"), (function (rh) {
const or_84_85 = squint_core.get(squint_core.get(manner_6, "rhythms"), rh);
if (squint_core.truth_(or_84_85)) {
return or_84_85} else {
return 1};

})) * (((((w_81 === 0)) || ((w2_83 === 0)))) ? (1) : ((((v_80 === v2_82)) ? ((((w_81 === w2_83)) ? (1.7) : (0.3))) : ((((v2_82 === w_81)) ? ((((w2_83 === v_80)) ? (3) : (0.3))) : (0.5)))))));

})())))};

});
const groups_86 = squint_core.mapv((function (fs) {
const by_87 = (new Map());
for (let G__88 of squint_core.iterable(fs)) {
const f_89 = G__88;
const k_90 = squint_core.get(squint_core.get(f_89, "told"), "says");
const g_91 = by_87.get(k_90);
if (squint_core.truth_(g_91)) {
(g_91["weight"] = (squint_core.get(g_91, "weight") + squint_core.get(f_89, "weight")));
squint_core.get(g_91, "figures").push(f_89)} else {
by_87.set(k_90, ({"told": squint_core.get(f_89, "told"), "weight": squint_core.get(f_89, "weight"), "figures": [f_89]}))}
};
return squint_core.vec(by_87.values());

}), beats_64);
const n_92 = squint_core.count(beats_64);
const scaled_93 = (function (xs) {
const s_94 = squint_core.reduce(squint_core._PLUS_, 0, xs);
return squint_core.mapv((function (x) {
return (x / s_94);

}), xs);

});
const ones_95 = (function (gs) {
return squint_core.mapv((function (_) {
return 1;

}), gs);

});
const facing_96 = squint_core.mapv((function (q) {
return squint_core.mapv((function (a) {
return squint_core.mapv((function (b) {
return turn_77(squint_core.get(a, "told"), squint_core.get(b, "told"));

}), squint_core.nth(groups_86, (q + 1)));

}), squint_core.nth(groups_86, q));

}), squint_core.range((n_92 - 1)));
const sum_over_97 = (function (k, f) {
let i_98 = 0;
let s_99 = 0;
while(true){
if ((i_98 === k)) {
return s_99} else {
let G__100 = (i_98 + 1);
let G__101 = (s_99 + f(i_98));
i_98 = G__100;
s_99 = G__101;
continue;
};
;break;
}
;

});
const after_102 = (() => {
let q_103 = (n_92 - 2);
let acc_104 = [ones_95(squint_core.nth(groups_86, (n_92 - 1)))];
while(true){
if ((q_103 < 0)) {
return acc_104} else {
const next_105 = squint_core.nth(groups_86, (q_103 + 1));
const then_106 = squint_core.nth(acc_104, 0);
const k_107 = squint_core.count(next_105);
let G__108 = (q_103 - 1);
let G__109 = squint_core.into([scaled_93(squint_core.mapv((function (row) {
return sum_over_97(k_107, (function (i) {
return (row[i] * squint_core.get(next_105[i], "weight") * then_106[i]);

}));

}), squint_core.nth(facing_96, q_103)))], acc_104);
q_103 = G__108;
acc_104 = G__109;
continue;
};
;break;
}

})();
const before_110 = (() => {
let q_111 = 1;
let acc_112 = [ones_95(squint_core.nth(groups_86, 0))];
while(true){
if ((q_111 === n_92)) {
return acc_112} else {
const past_113 = squint_core.nth(groups_86, (q_111 - 1));
const then_114 = squint_core.nth(acc_112, (q_111 - 1));
const rows_115 = squint_core.nth(facing_96, (q_111 - 1));
const k_116 = squint_core.count(past_113);
let G__117 = (q_111 + 1);
let G__118 = squint_core.conj(acc_112, scaled_93(squint_core.mapv((function (j) {
return sum_over_97(k_116, (function (i) {
return (rows_115[i][j] * squint_core.get(past_113[i], "weight") * then_114[i]);

}));

}), squint_core.range(squint_core.count(squint_core.nth(groups_86, q_111))))));
q_111 = G__117;
acc_112 = G__118;
continue;
};
;break;
}

})();
return ({"motives": Ms_1, "used": used_3, "beats": beats_64, "groups": groups_86, "facing": facing_96, "after": after_102, "count": squint_core.reduce((function (a, fs) {
return (a * squint_core.max(1, (squint_core.count(fs) - (((squint_core.get(manner_6, "still") > 0)) ? (0) : (1)))));

}), 1, beats_64), "through": squint_core.mapv((function (q) {
const xs_119 = squint_core.vec(squint_core.mapcat((function (g, a, b) {
return squint_core.mapv((function (f) {
return squint_core.assoc(f, "mass", (squint_core.get(f, "weight") * a * b));

}), squint_core.get(g, "figures"));

}), squint_core.nth(groups_86, q), squint_core.nth(before_110, q), squint_core.nth(after_102, q)));
const all_120 = squint_core.reduce((function (a, x) {
return (a + squint_core.get(x, "mass"));

}), 0, xs_119);
return squint_core.vec(squint_core.sort_by((function (f) {
return (-(squint_core.get(f, "mass")));

}), squint_core.mapv((function (x) {
return squint_core.assoc(x, "mass", (squint_core.get(x, "mass") / all_120));

}), xs_119)));

}), squint_core.range(n_92))});

};
var draw = function (W, rnd) {
const map___1_3 = W;
const map___1_4 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___1_3))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___1_3))) ? (map___1_3) : (squint_core.seq_to_map_for_destructuring(map___1_3)))) : (map___1_3));
const groups_5 = squint_core.get(map___1_4, "groups");
const after_6 = squint_core.get(map___1_4, "after");
const facing_7 = squint_core.get(map___1_4, "facing");
const pick_8 = (function (xs, weights) {
const x_9 = (rnd() * squint_core.reduce(squint_core._PLUS_, 0, weights));
let i_10 = 0;
let s_11 = 0;
while(true){
const s_12 = (s_11 + squint_core.nth(weights, i_10));
if ((((x_9 < s_12)) || ((i_10 === (squint_core.count(xs) - 1))))) {
return i_10} else {
let G__13 = (i_10 + 1);
let G__14 = s_12;
i_10 = G__13;
s_11 = G__14;
continue;
};
;break;
}
;

});
let q_15 = 0;
let was_16 = null;
let out_17 = [];
while(true){
if ((q_15 === squint_core.count(groups_5))) {
return out_17} else {
const gs_18 = squint_core.nth(groups_5, q_15);
const i_19 = pick_8(gs_18, squint_core.vec(squint_core.map_indexed((function (i, g) {
return (squint_core.get(g, "weight") * (((was_16 == null)) ? (1) : (squint_core.nth(facing_7, (q_15 - 1))[was_16][i])) * squint_core.nth(squint_core.nth(after_6, q_15), i));

}), gs_18)));
const fs_20 = squint_core.get(squint_core.nth(gs_18, i_19), "figures");
let G__21 = (q_15 + 1);
let G__22 = i_19;
let G__23 = squint_core.conj(out_17, squint_core.nth(fs_20, pick_8(fs_20, squint_core.mapv((function (f) {
return squint_core.get(f, "weight");

}), fs_20))));
q_15 = G__21;
was_16 = G__22;
out_17 = G__23;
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

export { shares, stock, kind_words, manners, both_go_on, counters, kind_of, filled, goes_on, again_the_same, links, rhythms, voice_words, draw, linking, SIXTEENTH, answered, in_voice, motives, PER_BEAT, motive, note_at, world }

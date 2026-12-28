// SPDX-License-Identifier: MPL-2.0
// GENERATED from engine/motive.cljc by Squint 0.16.220 (tools/compile.mjs): do not edit; edit the .cljc and compile again.
import * as squint_core from './squint-core.mjs';
import * as h from './harmony.mjs';
import * as l from './line.mjs';
var SIXTEENTH = 0.5;
var PER_BEAT = 4;
var shares = ({"same": 0.51, "turned": 0.13, "near": 0.03, "exact": 0.57});
var rhythms = ({"xxxx": [1, 1, 1, 1], "x-x-": [2, 2], "x-xx": [2, 1, 1], "xxx-": [1, 1, 2], "x--x": [3, 1], "-xxx": [1, 1, 1, 1]});
var LATE = "-xxx";
var late_again = 0.02;
var manners = ({"varied": ({"rhythms": ({"xxxx": 0.28, "-xxx": 0.12, "x-x-": 0.38, "x-xx": 0.14, "xxx-": 0.04, "x--x": 0.04}), "still": 0.02, "keeps": 0.2, "says": "varied, as in Bach's Orgelbüchlein"}), "airy": ({"rhythms": ({"xxxx": 0.1, "-xxx": 0.05, "x-x-": 0.4, "x-xx": 0.24, "xxx-": 0.1, "x--x": 0.11}), "still": 0.3, "keeps": 0.2, "says": "airy, with beats of rest"}), "running": ({"rhythms": ({"xxxx": 1}), "still": 0, "keeps": 1, "says": "all in sixteenths"})});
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
var moves_of = function (cantus) {
const ns_1 = fused(cantus);
const n_2 = squint_core.count(ns_1);
const long$_3 = Math.min(PER_BEAT, (n_2 - 1));
if ((long$_3 < 2)) {
return []} else {
return squint_core.mapv((function (i) {
const notes_4 = squint_core.vec(ns_1.slice(i, (i + long$_3 + 1)));
const moves_5 = squint_core.mapv((function (j) {
return (squint_core.get(squint_core.nth(notes_4, (j + 1)), "step") - squint_core.get(squint_core.nth(notes_4, j), "step"));

}), squint_core.range(long$_3));
return ({"moves": moves_5, "shape": squint_core.mapv(sign, moves_5), "from": i, "notes": notes_4});

}), squint_core.range((n_2 - long$_3)))};

};
var motives = function (P) {
const or_1_2 = squint_core.get(P, "motives");
if (squint_core.truth_(or_1_2)) {
return or_1_2} else {
return squint_core.reduce((function (ms, m) {
if (squint_core.truth_(squint_core.some((function (x) {
return (squint_core.get(x, "shape").join(" ") === squint_core.get(m, "shape").join(" "));

}), ms))) {
return ms} else {
return squint_core.conj(ms, m)};

}), [], moves_of(squint_core.get(P, "cantus")))};

};
var motive = function (P) {
return squint_core.nth(motives(P), 0, null);

};
var off = function (M, moves, k, late) {
const shape_1 = squint_core.get(M, "shape");
const n_2 = Math.min(squint_core.count(moves), squint_core.count(shape_1));
let i_3 = ((squint_core.truth_(late)) ? (1) : (0));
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
var kind_of = function (M, moves, late) {
const a_1 = off(M, moves, 1, late);
const b_2 = off(M, moves, -1, late);
if ((a_1 === 0)) {
return "same"} else {
if ((b_2 === 0)) {
return "turned"} else {
if (((squint_core.not(late)) && ((((squint_core.count(moves) >= 4)) && ((((a_1 === 1)) || ((b_2 === 1)))))))) {
return "near"} else {
return null}}};

};
var far = function (M, moves, kind, late) {
const k_1 = (((kind === "turned")) ? (-1) : (1));
return squint_core.reduce(squint_core._PLUS_, 0, squint_core.map_indexed((function (i, d) {
if (squint_core.truth_(((squint_core.truth_(late)) ? ((i === 0)) : (late)))) {
return 0} else {
return Math.abs((d - (k_1 * (() => {
const or_2_3 = squint_core.nth(squint_core.get(M, "moves"), i, null);
if (squint_core.truth_(or_2_3)) {
return or_2_3} else {
return 0};

})())))};

}), moves));

};
var of_which = function (Ms, moves, late) {
return squint_core.reduce((function (best, p__13) {
const vec___1_4 = p__13;
const i_5 = squint_core.nth(vec___1_4, 0, null);
const M_6 = squint_core.nth(vec___1_4, 1, null);
const kind_7 = kind_of(M_6, moves, late);
const x_8 = ((squint_core.truth_(kind_7)) ? (({"motive": i_5, "kind": kind_7, "far": far(M_6, moves, kind_7, late)})) : (null));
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
if (squint_core.truth_((() => {
const or_14_15 = (((rhythm === LATE)) && ((((v === 3)) && (((squint_core.truth_(x_10)) ? ((squint_core.get(x_10, "at") === from_8)) : (x_10))))));
if (squint_core.truth_(or_14_15)) {
return or_14_15} else {
if ((x_10 == null)) {
return true} else {
if ((y_11 == null)) {
return true} else {
if ((squint_core.get(x_10, "midi") == null)) {
return true} else {
if ((squint_core.get(y_11, "midi") == null)) {
return true} else {
const or_16_17 = squint_core.get(x_10, "kind");
if (squint_core.truth_(or_16_17)) {
return or_16_17} else {
if (((squint_core.get(x_10, "at") + squint_core.get(x_10, "len")) < to_9)) {
return true} else {
return (squint_core.get(chord_13, "letters")[h.letter(squint_core.get(x_10, "fifths"))] == null)}};
}}}}};

})())) {
return []} else {
const lens_18 = squint_core.get(rhythms, rhythm);
const k_19 = squint_core.count(lens_18);
const starts_20 = squint_core.reduce((function (a, n) {
return squint_core.conj(a, (a.at(-1) + (SIXTEENTH * n)));

}), [from_8], lens_18);
const late_21 = (rhythm === LATE);
const spare_22 = (((((k_19 >= 4)) && (!late_21))) ? (1) : (0));
const s0_23 = l.step_of(squint_core.get(x_10, "midi"), squint_core.get(x_10, "fifths"));
const s_end_24 = l.step_of(squint_core.get(y_11, "midi"), squint_core.get(y_11, "fifths"));
const others_25 = squint_core.filterv((function (w) {
return !(w === v);

}), squint_core.range(squint_core.count(lines_6)));
const key_26 = ((squint_core.truth_(squint_core.get(P, "keys"))) ? (squint_core.nth(squint_core.get(P, "keys"), q)) : (squint_core.get(P, "key")));
const sounding_27 = (function (w, at) {
return note_at(squint_core.nth(lines_6, w), at);

});
const has_28 = (function (s) {
return !(squint_core.get(chord_13, "letters")[squint_core.mod(s, 7)] == null);

});
const out_29 = [];
const judge_30 = (function (steps, hits) {
const ns_31 = l.sung(squint_core.vec(squint_core.map_indexed((function (i, s) {
return ({"at": squint_core.nth(starts_20, i), "len": (SIXTEENTH * squint_core.nth(lens_18, i)), "step": s});

}), steps)), ids_5, squint_core.get(P, "chords"), key_26);
const all_32 = squint_core.conj(ns_31, ({"at": to_9, "midi": squint_core.get(y_11, "midi"), "fifths": squint_core.get(y_11, "fifths"), "step": s_end_24}));
if (squint_core.every_QMARK_((function (i) {
const a_33 = squint_core.nth(all_32, (i - 1));
const b_34 = squint_core.nth(all_32, i);
const semis_35 = Math.abs((squint_core.get(b_34, "midi") - squint_core.get(a_33, "midi")));
const d_36 = Math.abs((squint_core.get(b_34, "step") - squint_core.get(a_33, "step")));
const inner_37 = (i < k_19);
if (((!inner_37) || ((((squint_core.get(b_34, "midi") >= squint_core.nth(squint_core.nth(room, v), 0))) && ((squint_core.get(b_34, "midi") <= squint_core.nth(squint_core.nth(room, v), 1))))))) {
const and_40_41 = (() => {
const G__14_38 = d_36;
switch (G__14_38) {case 0:
return (semis_35 === 0);

break;
case 1:
if ((semis_35 === 1)) {
return true} else {
return (semis_35 === 2)};

break;
default:
return !(((semis_35 === 6)) || ((((semis_35 === 10)) || ((((semis_35 === 11)) || ((semis_35 > 12)))))))};

})();
if (squint_core.truth_(and_40_41)) {
if (squint_core.every_QMARK_((function (at) {
const o_42 = note_at(squint_core.nth(lines_6, 4, []), at);
const c_43 = note_at(squint_core.nth(lines_6, 0), at);
const and_46_47 = (((o_42 == null)) || ((((squint_core.get(o_42, "midi") == null)) || (((!inner_37) || ((() => {
const or_44_45 = has_28(squint_core.get(b_34, "step"));
if (squint_core.truth_(or_44_45)) {
return or_44_45} else {
if (!(squint_core.get(o_42, "at") === at)) {
return true} else {
return consonant_QMARK_(squint_core.get(b_34, "midi"), squint_core.get(o_42, "midi"))}};

})()))))));
if (squint_core.truth_(and_46_47)) {
if (!inner_37) {
return true} else {
if (squint_core.not(squint_core.get(c_43, "kind"))) {
return true} else {
if ((squint_core.get(c_43, "midi") > squint_core.get(b_34, "midi"))) {
const or_48_49 = has_28(squint_core.get(b_34, "step"));
if (squint_core.truth_(or_48_49)) {
return or_48_49} else {
if (!(squint_core.get(c_43, "at") === at)) {
return true} else {
return consonant_QMARK_(squint_core.get(b_34, "midi"), squint_core.get(c_43, "midi"))}};
} else {
return false}}}} else {
return and_46_47};

}), ((inner_37) ? (squint_core.mapv((function (j) {
return (squint_core.get(b_34, "at") + (SIXTEENTH * j));

}), squint_core.range(1, squint_core.nth(lens_18, i)))) : ([])))) {
return squint_core.every_QMARK_((function (w) {
const o_50 = sounding_27(w, squint_core.get(b_34, "at"));
const before_51 = sounding_27(w, (squint_core.get(b_34, "at") - 0.25));
if ((o_50 == null)) {
return true} else {
if ((squint_core.get(o_50, "midi") == null)) {
return true} else {
const or_59_60 = (() => {
const and_52_53 = ((!inner_37) || ((((w === 4)) || ((((w < v)) ? ((squint_core.get(b_34, "midi") < squint_core.get(o_50, "midi"))) : ((squint_core.get(b_34, "midi") > squint_core.get(o_50, "midi"))))))));
if (squint_core.truth_(and_52_53)) {
const and_56_57 = ((!inner_37) || (((squint_core.not(squint_core.get(o_50, "kind"))) || (((!(squint_core.get(o_50, "at") === squint_core.get(b_34, "at"))) || ((() => {
const or_54_55 = has_28(l.step_of(squint_core.get(o_50, "midi"), squint_core.get(o_50, "fifths")));
if (squint_core.truth_(or_54_55)) {
return or_54_55} else {
return consonant_QMARK_(squint_core.get(b_34, "midi"), squint_core.get(o_50, "midi"))};

})()))))));
if (squint_core.truth_(and_56_57)) {
if ((before_51 == null)) {
return true} else {
if ((squint_core.get(before_51, "midi") == null)) {
return true} else {
if ((squint_core.get(before_51, "midi") === squint_core.get(o_50, "midi"))) {
return true} else {
if ((squint_core.get(a_33, "midi") === squint_core.get(b_34, "midi"))) {
return true} else {
const p_58 = pc_perfect(squint_core.get(a_33, "midi"), squint_core.get(before_51, "midi"));
if ((p_58 === -1)) {
return true} else {
return !(p_58 === pc_perfect(squint_core.get(b_34, "midi"), squint_core.get(o_50, "midi")))};
}}}}} else {
return and_56_57};
} else {
return and_52_53};

})();
if (squint_core.truth_(or_59_60)) {
return or_59_60} else {
if ((((w > 0)) && ((w < 4)))) {
if (squint_core.truth_(hits.includes(w))) {
} else {
hits.push(w)};
return true;
}};
}};

}), others_25)} else {
return false}} else {
return and_40_41};
} else {
return false};

}), squint_core.range(1, (k_19 + 1)))) {
return ns_31;
};

});
const go_61 = (function (steps, moves) {
const here_62 = steps.at(-1);
if ((squint_core.count(moves) === (k_19 - 1))) {
const moves_63 = squint_core.conj(moves, (s_end_24 - here_62));
const of_64 = ((squint_core.truth_(Ms)) ? (of_which(Ms, moves_63, late_21)) : (({"motive": -1, "kind": "free", "far": 0})));
if (squint_core.truth_(((squint_core.truth_(of_64)) ? ((() => {
const and_65_66 = ((squint_core.truth_(Ms)) ? (Ms) : ([1, 2].includes(Math.abs((s_end_24 - here_62)))));
if (squint_core.truth_(and_65_66)) {
const or_67_68 = has_28(here_62);
if (squint_core.truth_(or_67_68)) {
return or_67_68} else {
return (Math.abs((s_end_24 - here_62)) === 1)};
} else {
return and_65_66};

})()) : (of_64)))) {
const hits_69 = [];
const temp__23171__auto___70 = judge_30(steps, hits_69);
if (squint_core.truth_(temp__23171__auto___70)) {
const ns_71 = temp__23171__auto___70;
return out_29.push(({"beat": q, "late": late_21, "moves": moves_63, "voice": v, "hits": hits_69, "motive": squint_core.get(of_64, "motive"), "id": `${((squint_core.truth_(Ms)) ? ("") : ("~"))??''}${v??''}${":"}${rhythm??''}${":"}${moves_63.join(" ")??''}`, "kind": squint_core.get(of_64, "kind"), "notes": ns_71, "rhythm": rhythm, "sounds": (() => {
const heard_72 = sounds_of(ns_71, has_28, squint_core.get(y_11, "midi"));
if (late_21) {
(squint_core.get(heard_72, "struck")[0] = false)};
return heard_72;

})(), "far": squint_core.get(of_64, "far")}));
};
};
} else {
for (let G__73 of squint_core.iterable(((squint_core.truth_(Ms)) ? ([-5, -4, -3, -2, -1, 1, 2, 3, 4, 5]) : ([-2, -1, 1, 2])))) {
const d_74 = G__73;
const s_75 = (here_62 + d_74);
const step_QMARK__76 = (Math.abs(d_74) === 1);
const to_77 = squint_core.conj(moves, d_74);
if (squint_core.truth_((() => {
const and_80_81 = (() => {
const or_78_79 = has_28(here_62);
if (squint_core.truth_(or_78_79)) {
return or_78_79} else {
return step_QMARK__76};

})();
if (squint_core.truth_(and_80_81)) {
const and_86_87 = (() => {
const or_82_83 = has_28(s_75);
if (squint_core.truth_(or_82_83)) {
return or_82_83} else {
if (step_QMARK__76) {
const and_84_85 = has_28(here_62);
if (squint_core.truth_(and_84_85)) {
return squint_core.not(((late_21) ? ((squint_core.count(moves) === 0)) : (late_21)))} else {
return and_84_85};
} else {
return step_QMARK__76}};

})();
if (squint_core.truth_(and_86_87)) {
if ((Ms == null)) {
return true} else {
return squint_core.some((function (M) {
if ((off(M, to_77, 1, late_21) <= spare_22)) {
return true} else {
return (off(M, to_77, -1, late_21) <= spare_22)};

}), Ms)}} else {
return and_86_87};
} else {
return and_80_81};

})())) {
go_61(squint_core.conj(steps, s_75), to_77)}
}
return null};

});
go_61([s0_23], []);
return out_29;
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
var linking = ({"-xxx x-x-": 0.73, "-xxx x-xx": 0.12, "-xxx x--x": 0.06, "x-xx xxx-": 0.07, "x--x xxx-": 0.02});
var linkers = ["-xxx", "x-x-", "x-xx", "xxx-", "x--x"];
var rhythms_for = function (Ms) {
return squint_core.filterv((function (rh) {
if (!(rh === LATE)) {
return true} else {
return squint_core.every_QMARK_((function (M) {
return (squint_core.count(squint_core.get(M, "shape")) === PER_BEAT);

}), Ms)};

}), Object.keys(rhythms));

};
var linked_as = function (f, g) {
return [squint_core.get(f, "rhythm"), squint_core.get(g, "rhythm")].sort().join(" ");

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
return `${squint_core.get(f, "rhythm")??''}${" "}${squint_core.mapv(sign, ((squint_core.truth_(squint_core.get(f, "late"))) ? (squint_core.get(f, "moves").slice(1)) : (squint_core.get(f, "moves")))).join(" ")??''}`;

};
var stock = function (P, r, from, to) {
const Ms_1 = motives(P);
const end_2 = (squint_core.get(P, "T") - squint_core.get(P, "last"));
const ran_3 = squint_core.filterv((function (n) {
const and_4_5 = squint_core.get(n, "kind");
if (squint_core.truth_(and_4_5)) {
const and_6_7 = squint_core.get(n, "kind").startsWith("line");
if (squint_core.truth_(and_6_7)) {
return (squint_core.get(n, "len") <= SIXTEENTH)} else {
return and_6_7};
} else {
return and_4_5};

}), squint_core.vec(squint_core.mapcat(squint_core.identity, squint_core.get(r, "lines"))));
return squint_core.mapv((function (q) {
if (squint_core.truth_(((squint_core.empty_QMARK_(Ms_1)) || (((((!(from == null)) && ((((q < from)) || ((q >= to)))))) || (((squint_core.not(squint_core.get(squint_core.get(r, "setting"), "voices"))) || ((((q >= end_2)) || (squint_core.some((function (n) {
return (Math.floor((squint_core.get(n, "at") / l.BEAT)) === q);

}), ran_3))))))))))) {
return []} else {
return squint_core.vec(squint_core.mapcat((function (v) {
return squint_core.vec(squint_core.mapcat((function (rh) {
return figures_of(P, r, Ms_1, rh, v, q);

}), rhythms_for(Ms_1))).concat(squint_core.vec(squint_core.mapcat((function (rh) {
return figures_of(P, r, null, rh, v, q);

}), linkers)));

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
const temp__23171__auto___3 = of_which(mine_2, squint_core.get(f, "moves"), squint_core.get(f, "late"));
if (squint_core.truth_(temp__23171__auto___3)) {
const of_4 = temp__23171__auto___3;
return squint_core.assoc(f, "motive", squint_core.nth(used, squint_core.get(of_4, "motive")), "kind", squint_core.get(of_4, "kind"), "far", squint_core.get(of_4, "far"));
};

}), figs_1))};

};
var answered = ({"beats": 0.85, "same": 0.2, "full": 0.8, "rhythms": ({"xxxx": 0.19, "-xxx": 0.1, "x-x-": 0.44, "x-xx": 0.12, "xxx-": 0.07, "x--x": 0.08})});
var links = 0.34;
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
for (let G__17 of squint_core.iterable(rhythms_for(Ms_1))) {
const rh_18 = G__17;
for (let G__19 of squint_core.iterable([1, -1])) {
const k_20 = G__19;
const shape_21 = squint_core.mapv((function (s) {
if ((s === 0)) {
return 0} else {
return (k_20 * s)};

}), (((rh_18 === LATE)) ? (squint_core.get(M_16, "shape").slice(1)) : (squint_core.vec(squint_core.take(squint_core.count(squint_core.get(rhythms, rh_18)), squint_core.get(M_16, "shape"))))));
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
if (squint_core.not((() => {
const and_45_46 = squint_core.get(f, "late");
if (squint_core.truth_(and_45_46)) {
return squint_core.get(g, "late")} else {
return and_45_46};

})())) {
return pair_QMARK_(f, g)} else {
return false}} else {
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
const worth_47 = (function (c) {
return (squint_core.min(squint_core.get(c, "under"), squint_core.get(c, "over")) * Math.sqrt(squint_core.get(squint_core.get(answered, "rhythms"), squint_core.get(c, "rhythm"))));

});
return squint_core.vec(squint_core.sort_by((function (c) {
return (-(worth_47(c)));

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
const names_9 = rhythms_for(Ms_1);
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
return ({"voice": squint_core.get(f, "voice"), "rhythm": squint_core.get(f, "rhythm"), "with": ((squint_core.truth_(g)) ? (squint_core.get(g, "voice")) : (0)), "late": ((squint_core.truth_(squint_core.get(f, "late"))) ? (squint_core.get(f, "voice")) : (((squint_core.truth_(((squint_core.truth_(g)) ? (squint_core.get(g, "late")) : (g)))) ? (squint_core.get(g, "voice")) : (0)))), "free": free_20, "says": `${squint_core.get(f, "voice")??''}${" "}${shape_id(f)??''}${((squint_core.truth_(g)) ? (`${" + "}${squint_core.get(g, "voice")??''}${" "}${shape_id(g)??''}`) : (""))??''}`});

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
if (squint_core.truth_((((((side_11 == null)) || (((side_11 === "under") === (squint_core.get(f_32, "voice") < squint_core.get(g_34, "voice")))))) && (((squint_core.not((() => {
const and_35_36 = squint_core.get(f_32, "late");
if (squint_core.truth_(and_35_36)) {
return squint_core.get(g_34, "late")} else {
return and_35_36};

})())) && (pair_QMARK_(f_32, g_34))))))) {
const x_37 = squint_core.get(squint_core.get(f_32, "sounds"), "midi");
const y_38 = squint_core.get(squint_core.get(g_34, "sounds"), "midi");
const sweet_39 = squint_core.count(squint_core.filterv((function (i) {
return [3, 4, 8, 9].includes(squint_core.mod(Math.abs((x_37[i] - y_38[i])), 12));

}), squint_core.range(PER_BEAT)));
out_28.push(joined_21(f_32, g_34, (squint_core.get(f_32, "weight") * rhythm_with(squint_core.get(f_32, "rhythm"), squint_core.get(g_34, "rhythm")) * squint_core.nth(in_voice, squint_core.get(g_34, "voice")) * (quiet_26(g_34) / squint_core.nth(sums_27, squint_core.get(g_34, "voice"))) * (sweet_39 + 1))))}
}
};
return out_28;

});
const links_of_40 = (function (all) {
const free_41 = squint_core.filterv((function (f) {
return (squint_core.get(f, "kind") === "free");

}), all);
const quiet_42 = (function (g) {
return Math.pow(2, (-(squint_core.reduce(squint_core._PLUS_, 0, squint_core.map((function (d) {
return (Math.abs(d) - 1);

}), squint_core.get(g, "moves"))))));

});
const out_43 = [];
const sums_44 = ({});
for (let G__45 of squint_core.iterable(free_41)) {
const f_46 = G__45;
for (let G__47 of squint_core.iterable(free_41)) {
const g_48 = G__47;
if (squint_core.truth_((((squint_core.get(f_46, "voice") < squint_core.get(g_48, "voice"))) && ((() => {
const and_49_50 = squint_core.get(linking, linked_as(f_46, g_48));
if (squint_core.truth_(and_49_50)) {
if (squint_core.every_QMARK_((function (i) {
const or_51_52 = squint_core.get(squint_core.get(f_46, "sounds"), "struck")[i];
if (squint_core.truth_(or_51_52)) {
return or_51_52} else {
return squint_core.get(squint_core.get(g_48, "sounds"), "struck")[i]};

}), squint_core.range(PER_BEAT))) {
return pair_QMARK_(f_46, g_48)} else {
return false}} else {
return and_49_50};

})())))) {
const x_53 = squint_core.get(squint_core.get(f_46, "sounds"), "midi");
const y_54 = squint_core.get(squint_core.get(g_48, "sounds"), "midi");
const sweet_55 = squint_core.count(squint_core.filterv((function (i) {
return [3, 4, 8, 9].includes(squint_core.mod((x_53[i] - y_54[i]), 12));

}), squint_core.range(PER_BEAT)));
out_43.push(joined_21(f_46, g_48, (squint_core.nth(in_voice, squint_core.get(f_46, "voice")) * squint_core.nth(in_voice, squint_core.get(g_48, "voice")) * quiet_42(f_46) * quiet_42(g_48) * (sweet_55 + 1))))}
}
};
for (let G__56 of squint_core.iterable(out_43)) {
const x_57 = G__56;
const k_58 = linked_as(x_57, squint_core.get(x_57, "with"));
(sums_44[k_58] = ((() => {
const or_59_60 = sums_44[k_58];
if (squint_core.truth_(or_59_60)) {
return or_59_60} else {
return 0};

})() + squint_core.get(x_57, "weight")))
};
return squint_core.mapv((function (x) {
const k_61 = linked_as(x, squint_core.get(x, "with"));
return squint_core.assoc(x, "weight", ((squint_core.get(linking, k_61) * squint_core.get(x, "weight")) / sums_44[k_61]));

}), out_43);

});
const total_62 = (function (xs) {
return squint_core.reduce((function (a, x) {
return (a + squint_core.get(x, "weight"));

}), 0, xs);

});
const scaled_to_63 = (function (xs, t) {
const s_64 = total_62(xs);
return squint_core.mapv((function (x) {
return squint_core.assoc(x, "weight", ((t * squint_core.get(x, "weight")) / s_64));

}), xs);

});
const pinned_65 = (function (q, pin) {
if ((pin === "none")) {
return none_18(q, 1)} else {
const vec___66_69 = pin.split("+");
const a_70 = squint_core.nth(vec___66_69, 0, null);
const b_71 = squint_core.nth(vec___66_69, 1, null);
const get_it_72 = (function (id) {
return squint_core.some((function (f) {
if ((squint_core.get(f, "id") === id)) {
return f;
};

}), squint_core.nth(S_15, q));

});
const f_73 = get_it_72(a_70);
const g_74 = ((squint_core.truth_(b_71)) ? (get_it_72(b_71)) : (null));
if (squint_core.truth_(((squint_core.truth_(f_73)) ? (((squint_core.truth_(g_74)) ? (pair_QMARK_(f_73, g_74)) : (g_74))) : (f_73)))) {
return joined_21(f_73, g_74, 1)} else {
if (squint_core.truth_(((squint_core.truth_(f_73)) ? (((squint_core.not(b_71)) && (squint_core.empty_QMARK_(squint_core.get(f_73, "hits"))))) : (f_73)))) {
return squint_core.assoc(f_73, "weight", 1, "told", told_19(f_73, null))} else {
return null}};
};

});
const beats_75 = squint_core.mapv((function (q) {
const pin_76 = pins_2[q];
const fixed_77 = ((squint_core.truth_(pin_76)) ? (pinned_65(q, pin_76)) : (null));
if (squint_core.truth_(fixed_77)) {
return [fixed_77]} else {
const all_78 = squint_core.nth(S_15, q);
const figs_79 = ((squint_core.truth_(squint_core.seq(used_3))) ? (fit(Ms_1, used_3, all_78)) : ([]));
const one_80 = shared_22(squint_core.filterv((function (f) {
if (squint_core.empty_QMARK_(squint_core.get(f, "hits"))) {
return squint_core.not(squint_core.get(f, "late"))} else {
return false};

}), figs_79));
const of_motives_81 = ((squint_core.truth_(counter_10)) ? (pairs_of_25(figs_79, squint_core.filterv((function (g) {
if ((shape_id(g) === counter_10)) {
return !(squint_core.get(g, "kind") === "free")} else {
return false};

}), all_78))) : ([]));
const free_82 = ((squint_core.truth_(((squint_core.truth_(counter_10)) ? ((linked_12 > 0)) : (counter_10)))) ? (links_of_40(all_78)) : ([]));
const two_83 = ((squint_core.empty_QMARK_(free_82)) ? (of_motives_81) : (((squint_core.empty_QMARK_(of_motives_81)) ? (free_82) : (scaled_to_63(of_motives_81, (1 - linked_12)).concat(scaled_to_63(free_82, linked_12))))));
const figs_84 = ((squint_core.empty_QMARK_(two_83)) ? (((squint_core.truth_(squint_core.seq(one_80))) ? (scaled_to_63(one_80, 1)) : ([]))) : (((squint_core.empty_QMARK_(one_80)) ? (scaled_to_63(two_83, 1)) : (scaled_to_63(two_83, squint_core.get(answered, "beats")).concat(scaled_to_63(one_80, (1 - squint_core.get(answered, "beats"))))))));
const s_85 = squint_core.get(manner_6, "still");
return figs_84.concat([none_18(q, ((squint_core.truth_(squint_core.seq(figs_84))) ? (squint_core.max(0.0001, (s_85 / (1 - s_85)))) : (1)))]);
};

}), squint_core.range(squint_core.get(P, "T")));
const keeps_86 = squint_core.get(manner_6, "keeps");
const again_87 = (function (much, a, b, share) {
return ((1 - much) + (((a === b)) ? ((much / share(b))) : (0)));

});
const turn_88 = (function (x, y) {
if ((((squint_core.get(x, "voice") === 0)) || ((squint_core.get(y, "voice") === 0)))) {
return 1} else {
return ((((squint_core.get(x, "says") === squint_core.get(y, "says"))) ? (again_the_same) : (1)) * (((((squint_core.get(x, "late") > 0)) && ((squint_core.get(x, "late") === squint_core.get(y, "late"))))) ? (late_again) : (1)) * ((squint_core.truth_((() => {
const or_89_90 = squint_core.get(x, "free");
if (squint_core.truth_(or_89_90)) {
return or_89_90} else {
return squint_core.get(y, "free")};

})())) ? (0.6) : ((() => {
const v_91 = squint_core.get(x, "voice");
const w_92 = squint_core.get(x, "with");
const v2_93 = squint_core.get(y, "voice");
const w2_94 = squint_core.get(y, "with");
return (again_87((((((w_92 > 0)) && ((w2_94 > 0)))) ? (both_go_on) : (goes_on)), v_91, v2_93, (function (v) {
return squint_core.nth(in_voice, v);

})) * again_87(keeps_86, squint_core.get(x, "rhythm"), squint_core.get(y, "rhythm"), (function (rh) {
const or_95_96 = squint_core.get(squint_core.get(manner_6, "rhythms"), rh);
if (squint_core.truth_(or_95_96)) {
return or_95_96} else {
return 1};

})) * (((((w_92 === 0)) || ((w2_94 === 0)))) ? (1) : ((((v_91 === v2_93)) ? ((((w_92 === w2_94)) ? (1.7) : (0.3))) : ((((v2_93 === w_92)) ? ((((w2_94 === v_91)) ? (3) : (0.3))) : (0.5)))))));

})())))};

});
const groups_97 = squint_core.mapv((function (fs) {
const by_98 = (new Map());
for (let G__99 of squint_core.iterable(fs)) {
const f_100 = G__99;
const k_101 = squint_core.get(squint_core.get(f_100, "told"), "says");
const g_102 = by_98.get(k_101);
if (squint_core.truth_(g_102)) {
(g_102["weight"] = (squint_core.get(g_102, "weight") + squint_core.get(f_100, "weight")));
squint_core.get(g_102, "figures").push(f_100)} else {
by_98.set(k_101, ({"told": squint_core.get(f_100, "told"), "weight": squint_core.get(f_100, "weight"), "figures": [f_100]}))}
};
return squint_core.vec(by_98.values());

}), beats_75);
const n_103 = squint_core.count(beats_75);
const scaled_104 = (function (xs) {
const s_105 = squint_core.reduce(squint_core._PLUS_, 0, xs);
return squint_core.mapv((function (x) {
return (x / s_105);

}), xs);

});
const ones_106 = (function (gs) {
return squint_core.mapv((function (_) {
return 1;

}), gs);

});
const facing_107 = squint_core.mapv((function (q) {
return squint_core.mapv((function (a) {
return squint_core.mapv((function (b) {
return turn_88(squint_core.get(a, "told"), squint_core.get(b, "told"));

}), squint_core.nth(groups_97, (q + 1)));

}), squint_core.nth(groups_97, q));

}), squint_core.range((n_103 - 1)));
const sum_over_108 = (function (k, f) {
let i_109 = 0;
let s_110 = 0;
while(true){
if ((i_109 === k)) {
return s_110} else {
let G__111 = (i_109 + 1);
let G__112 = (s_110 + f(i_109));
i_109 = G__111;
s_110 = G__112;
continue;
};
;break;
}
;

});
const after_113 = (() => {
let q_114 = (n_103 - 2);
let acc_115 = [ones_106(squint_core.nth(groups_97, (n_103 - 1)))];
while(true){
if ((q_114 < 0)) {
return acc_115} else {
const next_116 = squint_core.nth(groups_97, (q_114 + 1));
const then_117 = squint_core.nth(acc_115, 0);
const k_118 = squint_core.count(next_116);
let G__119 = (q_114 - 1);
let G__120 = squint_core.into([scaled_104(squint_core.mapv((function (row) {
return sum_over_108(k_118, (function (i) {
return (row[i] * squint_core.get(next_116[i], "weight") * then_117[i]);

}));

}), squint_core.nth(facing_107, q_114)))], acc_115);
q_114 = G__119;
acc_115 = G__120;
continue;
};
;break;
}

})();
const before_121 = (() => {
let q_122 = 1;
let acc_123 = [ones_106(squint_core.nth(groups_97, 0))];
while(true){
if ((q_122 === n_103)) {
return acc_123} else {
const past_124 = squint_core.nth(groups_97, (q_122 - 1));
const then_125 = squint_core.nth(acc_123, (q_122 - 1));
const rows_126 = squint_core.nth(facing_107, (q_122 - 1));
const k_127 = squint_core.count(past_124);
let G__128 = (q_122 + 1);
let G__129 = squint_core.conj(acc_123, scaled_104(squint_core.mapv((function (j) {
return sum_over_108(k_127, (function (i) {
return (rows_126[i][j] * squint_core.get(past_124[i], "weight") * then_125[i]);

}));

}), squint_core.range(squint_core.count(squint_core.nth(groups_97, q_122))))));
q_122 = G__128;
acc_123 = G__129;
continue;
};
;break;
}

})();
return ({"motives": Ms_1, "used": used_3, "beats": beats_75, "groups": groups_97, "facing": facing_107, "after": after_113, "count": squint_core.reduce((function (a, fs) {
return (a * squint_core.max(1, (squint_core.count(fs) - (((squint_core.get(manner_6, "still") > 0)) ? (0) : (1)))));

}), 1, beats_75), "through": squint_core.mapv((function (q) {
const xs_130 = squint_core.vec(squint_core.mapcat((function (g, a, b) {
return squint_core.mapv((function (f) {
return squint_core.assoc(f, "mass", (squint_core.get(f, "weight") * a * b));

}), squint_core.get(g, "figures"));

}), squint_core.nth(groups_97, q), squint_core.nth(before_121, q), squint_core.nth(after_113, q)));
const all_131 = squint_core.reduce((function (a, x) {
return (a + squint_core.get(x, "mass"));

}), 0, xs_130);
return squint_core.vec(squint_core.sort_by((function (f) {
return (-(squint_core.get(f, "mass")));

}), squint_core.mapv((function (x) {
return squint_core.assoc(x, "mass", (squint_core.get(x, "mass") / all_131));

}), xs_130)));

}), squint_core.range(n_103))});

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
return squint_core.reduce((function (acc, p__15) {
const vec___1_4 = p__15;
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
return squint_core.assoc(n, "at", squint_core.get(x, "at"), "len", squint_core.get(x, "len"), "midi", ((squint_core.truth_((() => {
const and_11_12 = squint_core.get(f_5, "late");
if (squint_core.truth_(and_11_12)) {
if ((i === 0)) {
return (a_9 === from_7)} else {
return false}} else {
return and_11_12};

})())) ? (null) : (squint_core.get(x, "midi"))), "fifths", squint_core.get(x, "fifths"), "tie", (((i === 0)) && ((((a_9 < from_7)) && ((((squint_core.get(x, "midi") === squint_core.get(n, "midi"))) && ((squint_core.get(x, "fifths") === squint_core.get(n, "fifths")))))))), "kind", `${part_6??''}${" beat-"}${squint_core.get(f_5, "beat")??''}`);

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

export { shares, stock, kind_words, manners, LATE, both_go_on, counters, kind_of, filled, goes_on, again_the_same, links, late_again, rhythms, voice_words, draw, linking, SIXTEENTH, answered, moves_of, in_voice, motives, PER_BEAT, motive, note_at, world }

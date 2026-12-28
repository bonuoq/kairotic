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
var manners = ({"varied": ({"rhythms": ({"xxxx": 0.28, "-xxx": 0.12, "x-x-": 0.38, "x-xx": 0.14, "xxx-": 0.04, "x--x": 0.04}), "still": 0.02, "keeps": 0.2, "ends": ({"empty": 0.12, "stuck": 0.05}), "says": "varied, as in Bach's Orgelbüchlein"}), "airy": ({"rhythms": ({"xxxx": 0.1, "-xxx": 0.05, "x-x-": 0.4, "x-xx": 0.24, "xxx-": 0.1, "x--x": 0.11}), "still": 0.3, "keeps": 0.2, "ends": ({"empty": 1, "stuck": 0.05}), "says": "airy, with beats of rest"}), "running": ({"rhythms": ({"xxxx": 1}), "still": 0, "keeps": 1, "says": "all in sixteenths"})});
var together = function (r, q, f) {
const struck_1 = (function (g, i) {
if (squint_core.truth_(g)) {
const and_2_3 = squint_core.get(g, "sounds");
if (squint_core.truth_(and_2_3)) {
return squint_core.get(squint_core.get(g, "sounds"), "struck")[i]} else {
return and_2_3};
} else {
return g};

});
const moving_4 = ((squint_core.truth_(squint_core.get(f, "with"))) ? ([squint_core.get(f, "voice"), squint_core.get(squint_core.get(f, "with"), "voice")]) : ([squint_core.get(f, "voice")]));
const others_5 = (function (i) {
return squint_core.some((function (p__13) {
const vec___6_9 = p__13;
const v_10 = squint_core.nth(vec___6_9, 0, null);
const line_11 = squint_core.nth(vec___6_9, 1, null);
if (squint_core.not(moving_4.includes(v_10))) {
return squint_core.some((function (n) {
if (!(squint_core.get(n, "midi") == null)) {
if (squint_core.not(squint_core.get(n, "tie"))) {
return (squint_core.get(n, "at") === ((l.BEAT * q) + (i * SIXTEENTH)))} else {
return false}} else {
return false};

}), line_11)} else {
return false};

}), squint_core.map_indexed(squint_core.vector, squint_core.get(r, "lines")));

});
return squint_core.mapv((function (i) {
if (squint_core.truth_((() => {
const or_12_13 = struck_1(f, i);
if (squint_core.truth_(or_12_13)) {
return or_12_13} else {
const or_14_15 = struck_1(squint_core.get(f, "with"), i);
if (squint_core.truth_(or_14_15)) {
return or_14_15} else {
return others_5(i)};
};

})())) {
return "x"} else {
return "-"};

}), squint_core.range(PER_BEAT)).join("");

};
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
return squint_core.reduce((function (best, p__14) {
const vec___1_4 = p__14;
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
const or_20_21 = (() => {
const and_18_19 = squint_core.get(y_11, "kind");
if (squint_core.truth_(and_18_19)) {
return squint_core.get(y_11, "tie")} else {
return and_18_19};

})();
if (squint_core.truth_(or_20_21)) {
return or_20_21} else {
if (((squint_core.get(x_10, "at") + squint_core.get(x_10, "len")) < to_9)) {
return true} else {
return (squint_core.get(chord_13, "letters")[h.letter(squint_core.get(x_10, "fifths"))] == null)}};
};
}}}}};

})())) {
return []} else {
const lens_22 = squint_core.get(rhythms, rhythm);
const k_23 = squint_core.count(lens_22);
const starts_24 = squint_core.reduce((function (a, n) {
return squint_core.conj(a, (a.at(-1) + (SIXTEENTH * n)));

}), [from_8], lens_22);
const late_25 = (rhythm === LATE);
const spare_26 = (((((k_23 >= 4)) && (!late_25))) ? (1) : (0));
const s0_27 = l.step_of(squint_core.get(x_10, "midi"), squint_core.get(x_10, "fifths"));
const s_end_28 = l.step_of(squint_core.get(y_11, "midi"), squint_core.get(y_11, "fifths"));
const others_29 = squint_core.filterv((function (w) {
return !(w === v);

}), squint_core.range(squint_core.count(lines_6)));
const key_30 = ((squint_core.truth_(squint_core.get(P, "keys"))) ? (squint_core.nth(squint_core.get(P, "keys"), q)) : (squint_core.get(P, "key")));
const sounding_31 = (function (w, at) {
return note_at(squint_core.nth(lines_6, w), at);

});
const has_32 = (function (s) {
return !(squint_core.get(chord_13, "letters")[squint_core.mod(s, 7)] == null);

});
const out_33 = [];
const judge_34 = (function (steps, hits) {
const ns_35 = l.sung(squint_core.vec(squint_core.map_indexed((function (i, s) {
return ({"at": squint_core.nth(starts_24, i), "len": (SIXTEENTH * squint_core.nth(lens_22, i)), "step": s});

}), steps)), ids_5, squint_core.get(P, "chords"), key_30);
const all_36 = squint_core.conj(ns_35, ({"at": to_9, "midi": squint_core.get(y_11, "midi"), "fifths": squint_core.get(y_11, "fifths"), "step": s_end_28}));
if (squint_core.every_QMARK_((function (i) {
const a_37 = squint_core.nth(all_36, (i - 1));
const b_38 = squint_core.nth(all_36, i);
const semis_39 = Math.abs((squint_core.get(b_38, "midi") - squint_core.get(a_37, "midi")));
const d_40 = Math.abs((squint_core.get(b_38, "step") - squint_core.get(a_37, "step")));
const inner_41 = (i < k_23);
if (((!inner_41) || ((((squint_core.get(b_38, "midi") >= squint_core.nth(squint_core.nth(room, v), 0))) && ((squint_core.get(b_38, "midi") <= squint_core.nth(squint_core.nth(room, v), 1))))))) {
const and_44_45 = (() => {
const G__15_42 = d_40;
switch (G__15_42) {case 0:
return (semis_39 === 0);

break;
case 1:
if ((semis_39 === 1)) {
return true} else {
return (semis_39 === 2)};

break;
default:
return !(((semis_39 === 6)) || ((((semis_39 === 10)) || ((((semis_39 === 11)) || ((semis_39 > 12)))))))};

})();
if (squint_core.truth_(and_44_45)) {
if (squint_core.every_QMARK_((function (at) {
const o_46 = note_at(squint_core.nth(lines_6, 4, []), at);
const c_47 = note_at(squint_core.nth(lines_6, 0), at);
const and_50_51 = (((o_46 == null)) || ((((squint_core.get(o_46, "midi") == null)) || (((!inner_41) || ((() => {
const or_48_49 = has_32(squint_core.get(b_38, "step"));
if (squint_core.truth_(or_48_49)) {
return or_48_49} else {
if (!(squint_core.get(o_46, "at") === at)) {
return true} else {
return consonant_QMARK_(squint_core.get(b_38, "midi"), squint_core.get(o_46, "midi"))}};

})()))))));
if (squint_core.truth_(and_50_51)) {
if (!inner_41) {
return true} else {
if (squint_core.not(squint_core.get(c_47, "kind"))) {
return true} else {
if ((squint_core.get(c_47, "midi") > squint_core.get(b_38, "midi"))) {
const or_52_53 = has_32(squint_core.get(b_38, "step"));
if (squint_core.truth_(or_52_53)) {
return or_52_53} else {
if (!(squint_core.get(c_47, "at") === at)) {
return true} else {
return consonant_QMARK_(squint_core.get(b_38, "midi"), squint_core.get(c_47, "midi"))}};
} else {
return false}}}} else {
return and_50_51};

}), ((inner_41) ? (squint_core.mapv((function (j) {
return (squint_core.get(b_38, "at") + (SIXTEENTH * j));

}), squint_core.range(1, squint_core.nth(lens_22, i)))) : ([])))) {
return squint_core.every_QMARK_((function (w) {
const o_54 = sounding_31(w, squint_core.get(b_38, "at"));
const before_55 = sounding_31(w, (squint_core.get(b_38, "at") - 0.25));
if ((o_54 == null)) {
return true} else {
if ((squint_core.get(o_54, "midi") == null)) {
return true} else {
const or_69_70 = (() => {
const and_56_57 = ((!inner_41) || ((((w === 4)) || ((((w < v)) ? ((squint_core.get(b_38, "midi") < squint_core.get(o_54, "midi"))) : ((squint_core.get(b_38, "midi") > squint_core.get(o_54, "midi"))))))));
if (squint_core.truth_(and_56_57)) {
const and_60_61 = ((!inner_41) || (((squint_core.not(squint_core.get(o_54, "kind"))) || (((!(squint_core.get(o_54, "at") === squint_core.get(b_38, "at"))) || ((() => {
const or_58_59 = has_32(l.step_of(squint_core.get(o_54, "midi"), squint_core.get(o_54, "fifths")));
if (squint_core.truth_(or_58_59)) {
return or_58_59} else {
return consonant_QMARK_(squint_core.get(b_38, "midi"), squint_core.get(o_54, "midi"))};

})()))))));
if (squint_core.truth_(and_60_61)) {
const and_66_67 = ((!inner_41) || (((squint_core.not(squint_core.get(o_54, "kind"))) || ((() => {
const or_62_63 = has_32(squint_core.get(b_38, "step"));
if (squint_core.truth_(or_62_63)) {
return or_62_63} else {
const or_64_65 = has_32(l.step_of(squint_core.get(o_54, "midi"), squint_core.get(o_54, "fifths")));
if (squint_core.truth_(or_64_65)) {
return or_64_65} else {
return consonant_QMARK_(squint_core.get(b_38, "midi"), squint_core.get(o_54, "midi"))};
};

})()))));
if (squint_core.truth_(and_66_67)) {
if ((before_55 == null)) {
return true} else {
if ((squint_core.get(before_55, "midi") == null)) {
return true} else {
if ((squint_core.get(before_55, "midi") === squint_core.get(o_54, "midi"))) {
return true} else {
if ((squint_core.get(a_37, "midi") === squint_core.get(b_38, "midi"))) {
return true} else {
const p_68 = pc_perfect(squint_core.get(a_37, "midi"), squint_core.get(before_55, "midi"));
if ((p_68 === -1)) {
return true} else {
return !(p_68 === pc_perfect(squint_core.get(b_38, "midi"), squint_core.get(o_54, "midi")))};
}}}}} else {
return and_66_67};
} else {
return and_60_61};
} else {
return and_56_57};

})();
if (squint_core.truth_(or_69_70)) {
return or_69_70} else {
if ((((w > 0)) && ((w < 4)))) {
if (squint_core.truth_(hits.includes(w))) {
} else {
hits.push(w)};
return true;
}};
}};

}), others_29)} else {
return false}} else {
return and_44_45};
} else {
return false};

}), squint_core.range(1, (k_23 + 1)))) {
return ns_35;
};

});
const go_71 = (function (steps, moves) {
const here_72 = steps.at(-1);
if ((squint_core.count(moves) === (k_23 - 1))) {
const moves_73 = squint_core.conj(moves, (s_end_28 - here_72));
const of_74 = ((squint_core.truth_(Ms)) ? (of_which(Ms, moves_73, late_25)) : (({"motive": -1, "kind": "free", "far": 0})));
if (squint_core.truth_(((squint_core.truth_(of_74)) ? ((() => {
const and_75_76 = ((squint_core.truth_(Ms)) ? (Ms) : ([1, 2].includes(Math.abs((s_end_28 - here_72)))));
if (squint_core.truth_(and_75_76)) {
const or_77_78 = has_32(here_72);
if (squint_core.truth_(or_77_78)) {
return or_77_78} else {
return (Math.abs((s_end_28 - here_72)) === 1)};
} else {
return and_75_76};

})()) : (of_74)))) {
const hits_79 = [];
const temp__23171__auto___80 = judge_34(steps, hits_79);
if (squint_core.truth_(temp__23171__auto___80)) {
const ns_81 = temp__23171__auto___80;
return out_33.push(({"beat": q, "late": late_25, "moves": moves_73, "voice": v, "hits": hits_79, "motive": squint_core.get(of_74, "motive"), "id": `${((squint_core.truth_(Ms)) ? ("") : ("~"))??''}${v??''}${":"}${rhythm??''}${":"}${moves_73.join(" ")??''}`, "kind": squint_core.get(of_74, "kind"), "notes": ns_81, "rhythm": rhythm, "sounds": (() => {
const heard_82 = sounds_of(ns_81, has_32, squint_core.get(y_11, "midi"));
if (late_25) {
(squint_core.get(heard_82, "struck")[0] = false)};
return heard_82;

})(), "far": squint_core.get(of_74, "far")}));
};
};
} else {
for (let G__83 of squint_core.iterable(((squint_core.truth_(Ms)) ? ([-5, -4, -3, -2, -1, 1, 2, 3, 4, 5]) : ([-2, -1, 1, 2])))) {
const d_84 = G__83;
const s_85 = (here_72 + d_84);
const step_QMARK__86 = (Math.abs(d_84) === 1);
const to_87 = squint_core.conj(moves, d_84);
if (squint_core.truth_((() => {
const and_90_91 = (() => {
const or_88_89 = has_32(here_72);
if (squint_core.truth_(or_88_89)) {
return or_88_89} else {
return step_QMARK__86};

})();
if (squint_core.truth_(and_90_91)) {
const and_96_97 = (() => {
const or_92_93 = has_32(s_85);
if (squint_core.truth_(or_92_93)) {
return or_92_93} else {
if (step_QMARK__86) {
const and_94_95 = has_32(here_72);
if (squint_core.truth_(and_94_95)) {
return squint_core.not(((late_25) ? ((squint_core.count(moves) === 0)) : (late_25)))} else {
return and_94_95};
} else {
return step_QMARK__86}};

})();
if (squint_core.truth_(and_96_97)) {
if ((Ms == null)) {
return true} else {
return squint_core.some((function (M) {
if ((off(M, to_87, 1, late_25) <= spare_26)) {
return true} else {
return (off(M, to_87, -1, late_25) <= spare_26)};

}), Ms)}} else {
return and_96_97};
} else {
return and_90_91};

})())) {
go_71(squint_core.conj(steps, s_85), to_87)}
}
return null};

});
go_71([s0_27], []);
return out_33;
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
var LEAP = 3;
var landing = ({"inner": [1, 0.2, 0.2], "bass": [1, 0.7, 1.6]});
var leaping = ({"inner": ({"line": 1, "back": 1.3, "same": 0.4, "loose": 0.3}), "bass": ({"line": 1, "back": 0.8, "same": 0.08, "loose": 0.3})});
var EASE = 0.5;
var leaps = function (r, f) {
const line_1 = squint_core.nth(squint_core.get(r, "lines"), squint_core.get(f, "voice"));
const from_2 = (l.BEAT * squint_core.get(f, "beat"));
const to_3 = (from_2 + l.BEAT);
const step_4 = (function (n) {
return l.step_of(squint_core.get(n, "midi"), squint_core.get(n, "fifths"));

});
const heard_5 = (function (lo, hi) {
return squint_core.filterv((function (n) {
if (!(squint_core.get(n, "midi") == null)) {
if ((squint_core.get(n, "at") < hi)) {
return ((squint_core.get(n, "at") + squint_core.get(n, "len")) > lo)} else {
return false}} else {
return false};

}), line_1);

});
const past_6 = squint_core.filterv((function (n) {
return (squint_core.get(n, "at") < from_2);

}), heard_5((from_2 - (2 * l.BEAT)), from_2));
const next_7 = heard_5(to_3, (to_3 + (2 * l.BEAT)));
const ns_8 = squint_core.vec(squint_core.concat(past_6, squint_core.get(f, "notes"), next_7));
const n0_9 = squint_core.count(past_6);
const out_10 = [];
for (let G__11 of squint_core.iterable(squint_core.range(squint_core.count(squint_core.get(f, "moves"))))) {
const k_12 = G__11;
const i_13 = (n0_9 + k_12 + 1);
const d_14 = squint_core.nth(squint_core.get(f, "moves"), k_12);
if ((((Math.abs(d_14) >= LEAP)) && (((!(Math.abs(d_14) === 7)) && ((((i_13 < squint_core.count(ns_8))) && ((((k_12 < (squint_core.count(squint_core.get(f, "moves")) - 1))) || ((squint_core.get(squint_core.nth(ns_8, i_13), "at") <= to_3)))))))))) {
const x_15 = step_4(squint_core.nth(ns_8, (i_13 - 1)));
const y_16 = step_4(squint_core.nth(ns_8, i_13));
const mid_17 = ((x_15 + y_16) / 2);
const there_18 = (function (n) {
if ((d_14 > 0)) {
return (step_4(n) > mid_17)} else {
return (step_4(n) < mid_17)};

});
const had_19 = (() => {
let j_20 = (i_13 - 2);
while(true){
if ((j_20 < 0)) {
return null} else {
if (squint_core.truth_(there_18(squint_core.nth(ns_8, j_20)))) {
return squint_core.nth(ns_8, j_20)} else {
let G__21 = (j_20 - 1);
j_20 = G__21;
continue;
}};
;break;
}

})();
const then_22 = (() => {
let j_23 = (i_13 + 1);
while(true){
if ((j_23 >= squint_core.count(ns_8))) {
return null} else {
if (squint_core.not(there_18(squint_core.nth(ns_8, j_23)))) {
return squint_core.nth(ns_8, j_23)} else {
let G__24 = (j_23 + 1);
j_23 = G__24;
continue;
}};
;break;
}

})();
const after_25 = squint_core.nth(ns_8, (i_13 + 1), null);
const near_26 = (function (n, s) {
if (squint_core.truth_(n)) {
return (Math.abs((step_4(n) - s)) === 1)} else {
return n};

});
const how_27 = ((squint_core.truth_(near_26(had_19, y_16))) ? ("line") : (((squint_core.truth_(near_26(then_22, x_15))) ? ("line") : (((squint_core.truth_((() => {
const and_28_29 = near_26(after_25, y_16);
if (squint_core.truth_(and_28_29)) {
return (sign((step_4(after_25) - y_16)) === (-(sign(d_14))))} else {
return and_28_29};

})())) ? ("back") : (((squint_core.truth_(((squint_core.truth_(had_19)) ? ((step_4(had_19) === y_16)) : (had_19)))) ? ("same") : ("loose"))))))));
out_10.push(({"at": k_12, "how": how_27, "with": ((squint_core.truth_(near_26(had_19, y_16))) ? (had_19) : (((squint_core.truth_(near_26(then_22, x_15))) ? (then_22) : ((((how_27 === "back")) ? (after_25) : ((((how_27 === "same")) ? (had_19) : (null))))))))}))}
};
return out_10;

};
var placed = function (r) {
return squint_core.assoc(r, "lines", squint_core.vec(squint_core.map_indexed((function (v, line) {
return squint_core.mapv((function (n) {
return squint_core.assoc(n, "kind", `${((squint_core.truth_(squint_core.get(n, "kind"))) ? (`${squint_core.get(n, "kind")??''}${" "}`) : (""))??''}at-${v??''}-${(2 * squint_core.get(n, "at"))}`);

}), line);

}), squint_core.get(r, "lines"))));

};
var led = function (r, f) {
const part_1 = (((squint_core.get(f, "voice") === 3)) ? ("bass") : ("inner"));
const ls_2 = leaps(r, f);
const end_3 = Math.abs(squint_core.get(f, "moves").at(-1));
return squint_core.assoc(f, "leaps", ls_2, "led", squint_core.reduce((function (a, x) {
return (a * squint_core.get(squint_core.get(leaping, part_1), squint_core.get(x, "how")));

}), squint_core.nth(squint_core.get(landing, part_1), (((end_3 <= 1)) ? (0) : ((((end_3 === 2)) ? (1) : (2))))), ls_2));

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
return squint_core.mapv((function (f) {
return led(r, f);

}), squint_core.mapcat((function (v) {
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
const led_18 = (function (f) {
if ((squint_core.get(how, "lines") === false)) {
return 1} else {
return squint_core.get(f, "led")};

});
const none_19 = (function (q, w) {
return ({"id": "none", "voice": 0, "beat": q, "kind": "none", "moves": [], "notes": [], "weight": w, "told": ({"voice": 0, "says": ""})});

});
const told_20 = (function (f, g) {
const free_21 = (squint_core.get(f, "kind") === "free");
return ({"voice": squint_core.get(f, "voice"), "rhythm": squint_core.get(f, "rhythm"), "with": ((squint_core.truth_(g)) ? (squint_core.get(g, "voice")) : (0)), "late": ((squint_core.truth_(squint_core.get(f, "late"))) ? (squint_core.get(f, "voice")) : (((squint_core.truth_(((squint_core.truth_(g)) ? (squint_core.get(g, "late")) : (g)))) ? (squint_core.get(g, "voice")) : (0)))), "free": free_21, "says": `${squint_core.get(f, "voice")??''}${" "}${shape_id(f)??''}${((squint_core.truth_(g)) ? (`${" + "}${squint_core.get(g, "voice")??''}${" "}${shape_id(g)??''}`) : (""))??''}`});

});
const joined_22 = (function (f, g, weight) {
return squint_core.assoc(f, "id", `${squint_core.get(f, "id")??''}${"+"}${squint_core.get(g, "id")??''}`, "with", g, "weight", weight, "told", told_20(f, g));

});
const shared_23 = (function (figs) {
const mine_24 = squint_core.mapv((function (i) {
return squint_core.nth(Ms_1, i);

}), used_3);
return squint_core.vec(squint_core.mapcat((function (v) {
return squint_core.mapcat((function (rh) {
const fs_25 = squint_core.filterv((function (f) {
if ((squint_core.get(f, "voice") === v)) {
return (squint_core.get(f, "rhythm") === rh)} else {
return false};

}), figs);
if (squint_core.empty_QMARK_(fs_25)) {
return []} else {
const ws_26 = weighed(mine_24, squint_core.mapv((function (f) {
return squint_core.assoc(f, "motive", used_3.indexOf(squint_core.get(f, "motive")));

}), fs_25));
const all_27 = squint_core.reduce(squint_core._PLUS_, 0, squint_core.map((function (f) {
return (led_18(f) * squint_core.get(f, "weight"));

}), ws_26));
return squint_core.mapv((function (f) {
return squint_core.assoc(f, "motive", squint_core.nth(used_3, squint_core.get(f, "motive")), "told", told_20(f, null), "weight", ((squint_core.nth(in_voice, v) * squint_core.get(squint_core.get(manner_6, "rhythms"), rh) * led_18(f) * squint_core.get(f, "weight")) / Math.pow(all_27, EASE)));

}), ws_26);
};

}), squint_core.filterv((function (x) {
return squint_core.get(squint_core.get(manner_6, "rhythms"), x);

}), names_9));

}), [1, 2, 3]));

});
const pairs_of_28 = (function (figs, gs) {
const quiet_29 = (function (g) {
return (led_18(g) * Math.pow(2, (-(squint_core.reduce(squint_core._PLUS_, 0, squint_core.map((function (d) {
return squint_core.max(0, (Math.abs(d) - 1));

}), squint_core.get(g, "moves")))))));

});
const sums_30 = [0, 0, 0, 0];
const out_31 = [];
for (let G__32 of squint_core.iterable(gs)) {
const g_33 = G__32;
(sums_30[squint_core.get(g_33, "voice")] = (squint_core.nth(sums_30, squint_core.get(g_33, "voice")) + quiet_29(g_33)))
};
for (let G__34 of squint_core.iterable(shared_23(figs))) {
const f_35 = G__34;
for (let G__36 of squint_core.iterable(gs)) {
const g_37 = G__36;
if (squint_core.truth_((((((side_11 == null)) || (((side_11 === "under") === (squint_core.get(f_35, "voice") < squint_core.get(g_37, "voice")))))) && (((squint_core.not((() => {
const and_38_39 = squint_core.get(f_35, "late");
if (squint_core.truth_(and_38_39)) {
return squint_core.get(g_37, "late")} else {
return and_38_39};

})())) && (pair_QMARK_(f_35, g_37))))))) {
const x_40 = squint_core.get(squint_core.get(f_35, "sounds"), "midi");
const y_41 = squint_core.get(squint_core.get(g_37, "sounds"), "midi");
const sweet_42 = squint_core.count(squint_core.filterv((function (i) {
return [3, 4, 8, 9].includes(squint_core.mod(Math.abs((x_40[i] - y_41[i])), 12));

}), squint_core.range(PER_BEAT)));
out_31.push(joined_22(f_35, g_37, (squint_core.get(f_35, "weight") * rhythm_with(squint_core.get(f_35, "rhythm"), squint_core.get(g_37, "rhythm")) * squint_core.nth(in_voice, squint_core.get(g_37, "voice")) * (quiet_29(g_37) / squint_core.nth(sums_30, squint_core.get(g_37, "voice"))) * (sweet_42 + 1))))}
}
};
return out_31;

});
const links_of_43 = (function (all) {
const free_44 = squint_core.filterv((function (f) {
return (squint_core.get(f, "kind") === "free");

}), all);
const quiet_45 = (function (g) {
return (led_18(g) * Math.pow(2, (-(squint_core.reduce(squint_core._PLUS_, 0, squint_core.map((function (d) {
return (Math.abs(d) - 1);

}), squint_core.get(g, "moves")))))));

});
const out_46 = [];
const sums_47 = ({});
for (let G__48 of squint_core.iterable(free_44)) {
const f_49 = G__48;
for (let G__50 of squint_core.iterable(free_44)) {
const g_51 = G__50;
if (squint_core.truth_((((squint_core.get(f_49, "voice") < squint_core.get(g_51, "voice"))) && ((() => {
const and_52_53 = squint_core.get(linking, linked_as(f_49, g_51));
if (squint_core.truth_(and_52_53)) {
if (squint_core.every_QMARK_((function (i) {
const or_54_55 = squint_core.get(squint_core.get(f_49, "sounds"), "struck")[i];
if (squint_core.truth_(or_54_55)) {
return or_54_55} else {
return squint_core.get(squint_core.get(g_51, "sounds"), "struck")[i]};

}), squint_core.range(PER_BEAT))) {
return pair_QMARK_(f_49, g_51)} else {
return false}} else {
return and_52_53};

})())))) {
const x_56 = squint_core.get(squint_core.get(f_49, "sounds"), "midi");
const y_57 = squint_core.get(squint_core.get(g_51, "sounds"), "midi");
const sweet_58 = squint_core.count(squint_core.filterv((function (i) {
return [3, 4, 8, 9].includes(squint_core.mod((x_56[i] - y_57[i]), 12));

}), squint_core.range(PER_BEAT)));
out_46.push(joined_22(f_49, g_51, (squint_core.nth(in_voice, squint_core.get(f_49, "voice")) * squint_core.nth(in_voice, squint_core.get(g_51, "voice")) * quiet_45(f_49) * quiet_45(g_51) * (sweet_58 + 1))))}
}
};
for (let G__59 of squint_core.iterable(out_46)) {
const x_60 = G__59;
const k_61 = linked_as(x_60, squint_core.get(x_60, "with"));
(sums_47[k_61] = ((() => {
const or_62_63 = sums_47[k_61];
if (squint_core.truth_(or_62_63)) {
return or_62_63} else {
return 0};

})() + squint_core.get(x_60, "weight")))
};
return squint_core.mapv((function (x) {
const k_64 = linked_as(x, squint_core.get(x, "with"));
return squint_core.assoc(x, "weight", ((squint_core.get(linking, k_64) * squint_core.get(x, "weight")) / sums_47[k_64]));

}), out_46);

});
const total_65 = (function (xs) {
return squint_core.reduce((function (a, x) {
return (a + squint_core.get(x, "weight"));

}), 0, xs);

});
const scaled_to_66 = (function (xs, t) {
const s_67 = total_65(xs);
return squint_core.mapv((function (x) {
return squint_core.assoc(x, "weight", ((t * squint_core.get(x, "weight")) / s_67));

}), xs);

});
const pinned_68 = (function (q, pin) {
if ((pin === "none")) {
return none_19(q, 1)} else {
const vec___69_72 = pin.split("+");
const a_73 = squint_core.nth(vec___69_72, 0, null);
const b_74 = squint_core.nth(vec___69_72, 1, null);
const get_it_75 = (function (id) {
return squint_core.some((function (f) {
if ((squint_core.get(f, "id") === id)) {
return f;
};

}), squint_core.nth(S_15, q));

});
const f_76 = get_it_75(a_73);
const g_77 = ((squint_core.truth_(b_74)) ? (get_it_75(b_74)) : (null));
if (squint_core.truth_(((squint_core.truth_(f_76)) ? (((squint_core.truth_(g_77)) ? (pair_QMARK_(f_76, g_77)) : (g_77))) : (f_76)))) {
return joined_22(f_76, g_77, 1)} else {
if (squint_core.truth_(((squint_core.truth_(f_76)) ? (((squint_core.not(b_74)) && (squint_core.empty_QMARK_(squint_core.get(f_76, "hits"))))) : (f_76)))) {
return squint_core.assoc(f_76, "weight", 1, "told", told_20(f_76, null))} else {
return null}};
};

});
const beats_78 = squint_core.mapv((function (q) {
const pin_79 = pins_2[q];
const fixed_80 = ((squint_core.truth_(pin_79)) ? (pinned_68(q, pin_79)) : (null));
if (squint_core.truth_(fixed_80)) {
return [fixed_80]} else {
const all_81 = squint_core.nth(S_15, q);
const figs_82 = ((squint_core.truth_(squint_core.seq(used_3))) ? (fit(Ms_1, used_3, all_81)) : ([]));
const one_83 = shared_23(squint_core.filterv((function (f) {
if (squint_core.empty_QMARK_(squint_core.get(f, "hits"))) {
return squint_core.not(squint_core.get(f, "late"))} else {
return false};

}), figs_82));
const of_motives_84 = ((squint_core.truth_(counter_10)) ? (pairs_of_28(figs_82, squint_core.filterv((function (g) {
if ((shape_id(g) === counter_10)) {
return !(squint_core.get(g, "kind") === "free")} else {
return false};

}), all_81))) : ([]));
const free_85 = ((squint_core.truth_(((squint_core.truth_(counter_10)) ? ((linked_12 > 0)) : (counter_10)))) ? (links_of_43(all_81)) : ([]));
const two_86 = ((squint_core.empty_QMARK_(free_85)) ? (of_motives_84) : (((squint_core.empty_QMARK_(of_motives_84)) ? (free_85) : (scaled_to_66(of_motives_84, (1 - linked_12)).concat(scaled_to_66(free_85, linked_12))))));
const figs_87 = ((squint_core.empty_QMARK_(two_86)) ? (((squint_core.truth_(squint_core.seq(one_83))) ? (scaled_to_66(one_83, 1)) : ([]))) : (((squint_core.empty_QMARK_(one_83)) ? (scaled_to_66(two_86, 1)) : (scaled_to_66(two_86, squint_core.get(answered, "beats")).concat(scaled_to_66(one_83, (1 - squint_core.get(answered, "beats"))))))));
const s_88 = squint_core.get(manner_6, "still");
const ends_89 = (() => {
const or_90_91 = squint_core.get(manner_6, "ends");
if (squint_core.truth_(or_90_91)) {
return or_90_91} else {
return ({})};

})();
const weighs_92 = (function (f) {
const t_93 = together(r, q, f);
if ((t_93 === "xxx-")) {
const or_94_95 = squint_core.get(ends_89, "stuck");
if (squint_core.truth_(or_94_95)) {
return or_94_95} else {
return 1};
} else {
if (squint_core.truth_(((squint_core.truth_(counter_10)) ? (t_93.endsWith("-")) : (counter_10)))) {
const or_96_97 = squint_core.get(ends_89, "empty");
if (squint_core.truth_(or_96_97)) {
return or_96_97} else {
return 1};
} else {
return 1}};

});
const figs_98 = ((squint_core.truth_((() => {
const and_99_100 = squint_core.seq(figs_87);
if (squint_core.truth_(and_99_100)) {
return !(squint_core.get(how, "together") === false)} else {
return and_99_100};

})())) ? (scaled_to_66(squint_core.mapv((function (f) {
return squint_core.assoc(f, "weight", (weighs_92(f) * squint_core.get(f, "weight")));

}), figs_87), 1)) : (figs_87));
return figs_98.concat([none_19(q, ((squint_core.truth_(squint_core.seq(figs_98))) ? (squint_core.max(0.0001, (s_88 / (1 - s_88)))) : (1)))]);
};

}), squint_core.range(squint_core.get(P, "T")));
const keeps_101 = squint_core.get(manner_6, "keeps");
const again_102 = (function (much, a, b, share) {
return ((1 - much) + (((a === b)) ? ((much / share(b))) : (0)));

});
const turn_103 = (function (x, y) {
if ((((squint_core.get(x, "voice") === 0)) || ((squint_core.get(y, "voice") === 0)))) {
return 1} else {
return ((((squint_core.get(x, "says") === squint_core.get(y, "says"))) ? (again_the_same) : (1)) * (((((squint_core.get(x, "late") > 0)) && ((squint_core.get(x, "late") === squint_core.get(y, "late"))))) ? (late_again) : (1)) * ((squint_core.truth_((() => {
const or_104_105 = squint_core.get(x, "free");
if (squint_core.truth_(or_104_105)) {
return or_104_105} else {
return squint_core.get(y, "free")};

})())) ? (0.6) : ((() => {
const v_106 = squint_core.get(x, "voice");
const w_107 = squint_core.get(x, "with");
const v2_108 = squint_core.get(y, "voice");
const w2_109 = squint_core.get(y, "with");
return (again_102((((((w_107 > 0)) && ((w2_109 > 0)))) ? (both_go_on) : (goes_on)), v_106, v2_108, (function (v) {
return squint_core.nth(in_voice, v);

})) * again_102(keeps_101, squint_core.get(x, "rhythm"), squint_core.get(y, "rhythm"), (function (rh) {
const or_110_111 = squint_core.get(squint_core.get(manner_6, "rhythms"), rh);
if (squint_core.truth_(or_110_111)) {
return or_110_111} else {
return 1};

})) * (((((w_107 === 0)) || ((w2_109 === 0)))) ? (1) : ((((v_106 === v2_108)) ? ((((w_107 === w2_109)) ? (1.7) : (0.3))) : ((((v2_108 === w_107)) ? ((((w2_109 === v_106)) ? (3) : (0.3))) : (0.5)))))));

})())))};

});
const groups_112 = squint_core.mapv((function (fs) {
const by_113 = (new Map());
for (let G__114 of squint_core.iterable(fs)) {
const f_115 = G__114;
const k_116 = squint_core.get(squint_core.get(f_115, "told"), "says");
const g_117 = by_113.get(k_116);
if (squint_core.truth_(g_117)) {
(g_117["weight"] = (squint_core.get(g_117, "weight") + squint_core.get(f_115, "weight")));
squint_core.get(g_117, "figures").push(f_115)} else {
by_113.set(k_116, ({"told": squint_core.get(f_115, "told"), "weight": squint_core.get(f_115, "weight"), "figures": [f_115]}))}
};
return squint_core.vec(by_113.values());

}), beats_78);
const n_118 = squint_core.count(beats_78);
const scaled_119 = (function (xs) {
const s_120 = squint_core.reduce(squint_core._PLUS_, 0, xs);
return squint_core.mapv((function (x) {
return (x / s_120);

}), xs);

});
const ones_121 = (function (gs) {
return squint_core.mapv((function (_) {
return 1;

}), gs);

});
const facing_122 = squint_core.mapv((function (q) {
return squint_core.mapv((function (a) {
return squint_core.mapv((function (b) {
return turn_103(squint_core.get(a, "told"), squint_core.get(b, "told"));

}), squint_core.nth(groups_112, (q + 1)));

}), squint_core.nth(groups_112, q));

}), squint_core.range((n_118 - 1)));
const sum_over_123 = (function (k, f) {
let i_124 = 0;
let s_125 = 0;
while(true){
if ((i_124 === k)) {
return s_125} else {
let G__126 = (i_124 + 1);
let G__127 = (s_125 + f(i_124));
i_124 = G__126;
s_125 = G__127;
continue;
};
;break;
}
;

});
const after_128 = (() => {
let q_129 = (n_118 - 2);
let acc_130 = [ones_121(squint_core.nth(groups_112, (n_118 - 1)))];
while(true){
if ((q_129 < 0)) {
return acc_130} else {
const next_131 = squint_core.nth(groups_112, (q_129 + 1));
const then_132 = squint_core.nth(acc_130, 0);
const k_133 = squint_core.count(next_131);
let G__134 = (q_129 - 1);
let G__135 = squint_core.into([scaled_119(squint_core.mapv((function (row) {
return sum_over_123(k_133, (function (i) {
return (row[i] * squint_core.get(next_131[i], "weight") * then_132[i]);

}));

}), squint_core.nth(facing_122, q_129)))], acc_130);
q_129 = G__134;
acc_130 = G__135;
continue;
};
;break;
}

})();
const before_136 = (() => {
let q_137 = 1;
let acc_138 = [ones_121(squint_core.nth(groups_112, 0))];
while(true){
if ((q_137 === n_118)) {
return acc_138} else {
const past_139 = squint_core.nth(groups_112, (q_137 - 1));
const then_140 = squint_core.nth(acc_138, (q_137 - 1));
const rows_141 = squint_core.nth(facing_122, (q_137 - 1));
const k_142 = squint_core.count(past_139);
let G__143 = (q_137 + 1);
let G__144 = squint_core.conj(acc_138, scaled_119(squint_core.mapv((function (j) {
return sum_over_123(k_142, (function (i) {
return (rows_141[i][j] * squint_core.get(past_139[i], "weight") * then_140[i]);

}));

}), squint_core.range(squint_core.count(squint_core.nth(groups_112, q_137))))));
q_137 = G__143;
acc_138 = G__144;
continue;
};
;break;
}

})();
return ({"motives": Ms_1, "used": used_3, "beats": beats_78, "groups": groups_112, "facing": facing_122, "after": after_128, "count": squint_core.reduce((function (a, fs) {
return (a * squint_core.max(1, (squint_core.count(fs) - (((squint_core.get(manner_6, "still") > 0)) ? (0) : (1)))));

}), 1, beats_78), "through": squint_core.mapv((function (q) {
const xs_145 = squint_core.vec(squint_core.mapcat((function (g, a, b) {
return squint_core.mapv((function (f) {
return squint_core.assoc(f, "mass", (squint_core.get(f, "weight") * a * b));

}), squint_core.get(g, "figures"));

}), squint_core.nth(groups_112, q), squint_core.nth(before_136, q), squint_core.nth(after_128, q)));
const all_146 = squint_core.reduce((function (a, x) {
return (a + squint_core.get(x, "mass"));

}), 0, xs_145);
return squint_core.vec(squint_core.sort_by((function (f) {
return (-(squint_core.get(f, "mass")));

}), squint_core.mapv((function (x) {
return squint_core.assoc(x, "mass", (squint_core.get(x, "mass") / all_146));

}), xs_145)));

}), squint_core.range(n_118))});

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
return squint_core.reduce((function (acc, p__16) {
const vec___1_4 = p__16;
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

export { shares, stock, kind_words, LEAP, manners, together, LATE, both_go_on, counters, leaps, kind_of, EASE, filled, goes_on, again_the_same, links, late_again, rhythms, voice_words, draw, leaping, linking, placed, SIXTEENTH, answered, moves_of, in_voice, motives, PER_BEAT, landing, motive, note_at, world }

// SPDX-License-Identifier: MPL-2.0
// GENERATED from engine/motive.cljc by Squint 0.16.220 (tools/compile.mjs): do not edit; edit the .cljc and compile again.
import * as squint_core from './squint-core.mjs';
import * as h from './harmony.mjs';
import * as l from './line.mjs';
import * as p from './pulse.mjs';
var SIXTEENTH = 0.5;
var MOVES = 4;
var shares = ({"same": 0.51, "turned": 0.13, "near": 0.03, "exact": 0.57});
var late_again = 0.02;
var manners = ({"varied": ({"rhythms": ({"xxxx": 0.28, "-xxx": 0.12, "x-x-": 0.38, "x-xx": 0.14, "xxx-": 0.04, "x--x": 0.04}), "still": 0.02, "keeps": 0.2, "ends": ({"empty": 0.12, "stuck": 0.05}), "says": "varied, as in Bach's Orgelbüchlein"}), "airy": ({"rhythms": ({"xxxx": 0.1, "-xxx": 0.05, "x-x-": 0.4, "x-xx": 0.24, "xxx-": 0.1, "x--x": 0.11}), "still": 0.3, "keeps": 0.2, "ends": ({"empty": 1, "stuck": 0.05}), "says": "airy, with beats of rest"}), "running": ({"rhythms": ({"xxxx": 1}), "still": 0, "keeps": 1, "says": "all in sixteenths"})});
var manner_of = function (r, how) {
const name_1 = (() => {
const or_2_3 = squint_core.get(how, "manner");
if (squint_core.truth_(or_2_3)) {
return or_2_3} else {
return "varied"};

})();
const base_4 = squint_core.get(manners, name_1);
const own_5 = squint_core.get(how, "patterns");
const n_6 = p.per(r);
const given_7 = ((squint_core.truth_(squint_core.seq(Object.keys(((squint_core.truth_(own_5)) ? (own_5) : (({}))))))) ? (own_5) : (null));
const rh_8 = ((squint_core.truth_(given_7)) ? (given_7) : ((((n_6 === 4)) ? (squint_core.get(base_4, "rhythms")) : (squint_core.get(squint_core.get(p.usual, n_6), name_1)))));
const sum_9 = squint_core.reduce(squint_core._PLUS_, 0, Object.values(rh_8));
return squint_core.assoc(base_4, "own", !(given_7 == null), "rhythms", (((((n_6 === 4)) && ((given_7 == null)))) ? (rh_8) : (squint_core.into(({}), squint_core.map((function (p__13) {
const vec___10_13 = p__13;
const k_14 = squint_core.nth(vec___10_13, 0, null);
const w_15 = squint_core.nth(vec___10_13, 1, null);
return [k_14, (w_15 / sum_9)];

}), Object.entries(rh_8))))));

};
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
return squint_core.some((function (p__14) {
const vec___6_9 = p__14;
const v_10 = squint_core.nth(vec___6_9, 0, null);
const line_11 = squint_core.nth(vec___6_9, 1, null);
if (squint_core.not(moving_4.includes(v_10))) {
return squint_core.some((function (n) {
if (!(squint_core.get(n, "midi") == null)) {
if (squint_core.not(squint_core.get(n, "tie"))) {
return (squint_core.get(n, "at") === p.part(r, (l.BEAT * q), i))} else {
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

}), squint_core.range(p.per(r))).join("");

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
const long$_3 = Math.min(MOVES, (n_2 - 1));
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
if (((squint_core.not(late)) && ((((squint_core.count(moves) === MOVES)) && ((((a_1 === 1)) || ((b_2 === 1)))))))) {
return "near"} else {
return null}}};

};
var far = function (M, moves, kind, late) {
const k_1 = (((kind === "turned")) ? (-1) : (1));
return squint_core.reduce(squint_core._PLUS_, 0, squint_core.map_indexed((function (i, d) {
if (squint_core.truth_((() => {
const or_2_3 = ((squint_core.truth_(late)) ? ((i === 0)) : (late));
if (squint_core.truth_(or_2_3)) {
return or_2_3} else {
return (i >= MOVES)};

})())) {
return 0} else {
return Math.abs((d - (k_1 * (() => {
const or_4_5 = squint_core.nth(squint_core.get(M, "moves"), i, null);
if (squint_core.truth_(or_4_5)) {
return or_4_5} else {
return 0};

})())))};

}), moves));

};
var of_which = function (Ms, moves, late) {
return squint_core.reduce((function (best, p__15) {
const vec___1_4 = p__15;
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
if ((((squint_core.get(n, "at") <= at)) && ((p.ends(n) > at)))) {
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
var sounds_of = function (ns, has, to, unit) {
const out_1 = ({"midi": [], "struck": [], "chord": []});
for (let G__2 of squint_core.iterable(ns)) {
const n_3 = G__2;
for (let G__4 of squint_core.iterable(squint_core.range(Math.round((squint_core.get(n_3, "len") / unit))))) {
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
const or_16_17 = (() => {
const and_14_15 = p.late_QMARK_(rhythm);
if (squint_core.truth_(and_14_15)) {
if ((v === 3)) {
if (squint_core.truth_(x_10)) {
return (squint_core.get(x_10, "at") === from_8)} else {
return x_10}} else {
return false}} else {
return and_14_15};

})();
if (squint_core.truth_(or_16_17)) {
return or_16_17} else {
if ((x_10 == null)) {
return true} else {
if ((y_11 == null)) {
return true} else {
if ((squint_core.get(x_10, "midi") == null)) {
return true} else {
if ((squint_core.get(y_11, "midi") == null)) {
return true} else {
const or_18_19 = squint_core.get(x_10, "kind");
if (squint_core.truth_(or_18_19)) {
return or_18_19} else {
const or_22_23 = (() => {
const and_20_21 = squint_core.get(y_11, "kind");
if (squint_core.truth_(and_20_21)) {
return squint_core.get(y_11, "tie")} else {
return and_20_21};

})();
if (squint_core.truth_(or_22_23)) {
return or_22_23} else {
if ((p.ends(x_10) < to_9)) {
return true} else {
return (squint_core.get(chord_13, "letters")[h.letter(squint_core.get(x_10, "fifths"))] == null)}};
};
}}}}};

})())) {
return []} else {
const lens_24 = p.lens(rhythm);
const k_25 = squint_core.count(lens_24);
const begins_26 = squint_core.reduce((function (a, n) {
return squint_core.conj(a, (a.at(-1) + n));

}), [0], lens_24);
const starts_27 = squint_core.mapv((function (i) {
return p.part(r, from_8, i);

}), begins_26);
const unit_28 = p.unit(r);
const late_29 = p.late_QMARK_(rhythm);
const spare_30 = (((((k_25 === 4)) && (squint_core.not(late_29)))) ? (1) : (0));
const s0_31 = l.step_of(squint_core.get(x_10, "midi"), squint_core.get(x_10, "fifths"));
const s_end_32 = l.step_of(squint_core.get(y_11, "midi"), squint_core.get(y_11, "fifths"));
const others_33 = squint_core.filterv((function (w) {
return !(w === v);

}), squint_core.range(squint_core.count(lines_6)));
const key_34 = ((squint_core.truth_(squint_core.get(P, "keys"))) ? (squint_core.nth(squint_core.get(P, "keys"), q)) : (squint_core.get(P, "key")));
const sounding_35 = (function (w, at) {
return note_at(squint_core.nth(lines_6, w), at);

});
const has_36 = (function (s) {
return !(squint_core.get(chord_13, "letters")[squint_core.mod(s, 7)] == null);

});
const out_37 = [];
const judge_38 = (function (steps, hits) {
const ns_39 = l.sung(squint_core.vec(squint_core.map_indexed((function (i, s) {
return ({"at": squint_core.nth(starts_27, i), "len": p.snap((unit_28 * squint_core.nth(lens_24, i))), "step": s});

}), steps)), ids_5, squint_core.get(P, "chords"), key_34);
const all_40 = squint_core.conj(ns_39, ({"at": to_9, "midi": squint_core.get(y_11, "midi"), "fifths": squint_core.get(y_11, "fifths"), "step": s_end_32}));
if (squint_core.every_QMARK_((function (i) {
const a_41 = squint_core.nth(all_40, (i - 1));
const b_42 = squint_core.nth(all_40, i);
const semis_43 = Math.abs((squint_core.get(b_42, "midi") - squint_core.get(a_41, "midi")));
const d_44 = Math.abs((squint_core.get(b_42, "step") - squint_core.get(a_41, "step")));
const inner_45 = (i < k_25);
if (((!inner_45) || ((((squint_core.get(b_42, "midi") >= squint_core.nth(squint_core.nth(room, v), 0))) && ((squint_core.get(b_42, "midi") <= squint_core.nth(squint_core.nth(room, v), 1))))))) {
const and_48_49 = (() => {
const G__16_46 = d_44;
switch (G__16_46) {case 0:
return (semis_43 === 0);

break;
case 1:
if ((semis_43 === 1)) {
return true} else {
return (semis_43 === 2)};

break;
default:
return !(((semis_43 === 6)) || ((((semis_43 === 10)) || ((((semis_43 === 11)) || ((semis_43 > 12)))))))};

})();
if (squint_core.truth_(and_48_49)) {
if (squint_core.every_QMARK_((function (at) {
const o_50 = note_at(squint_core.nth(lines_6, 4, []), at);
const c_51 = note_at(squint_core.nth(lines_6, 0), at);
const and_54_55 = (((o_50 == null)) || ((((squint_core.get(o_50, "midi") == null)) || (((!inner_45) || ((() => {
const or_52_53 = has_36(squint_core.get(b_42, "step"));
if (squint_core.truth_(or_52_53)) {
return or_52_53} else {
if (!(squint_core.get(o_50, "at") === at)) {
return true} else {
return consonant_QMARK_(squint_core.get(b_42, "midi"), squint_core.get(o_50, "midi"))}};

})()))))));
if (squint_core.truth_(and_54_55)) {
if (!inner_45) {
return true} else {
if (squint_core.not(squint_core.get(c_51, "kind"))) {
return true} else {
if ((squint_core.get(c_51, "midi") > squint_core.get(b_42, "midi"))) {
const or_56_57 = has_36(squint_core.get(b_42, "step"));
if (squint_core.truth_(or_56_57)) {
return or_56_57} else {
if (!(squint_core.get(c_51, "at") === at)) {
return true} else {
return consonant_QMARK_(squint_core.get(b_42, "midi"), squint_core.get(c_51, "midi"))}};
} else {
return false}}}} else {
return and_54_55};

}), ((inner_45) ? (squint_core.mapv((function (j) {
return p.part(r, squint_core.get(b_42, "at"), j);

}), squint_core.range(1, squint_core.nth(lens_24, i)))) : ([])))) {
return squint_core.every_QMARK_((function (w) {
const o_58 = sounding_35(w, squint_core.get(b_42, "at"));
const before_59 = sounding_35(w, (squint_core.get(b_42, "at") - 0.25));
if ((o_58 == null)) {
return true} else {
if ((squint_core.get(o_58, "midi") == null)) {
return true} else {
const or_73_74 = (() => {
const and_60_61 = ((!inner_45) || ((((w === 4)) || ((((w < v)) ? ((squint_core.get(b_42, "midi") < squint_core.get(o_58, "midi"))) : ((squint_core.get(b_42, "midi") > squint_core.get(o_58, "midi"))))))));
if (squint_core.truth_(and_60_61)) {
const and_64_65 = ((!inner_45) || (((squint_core.not(squint_core.get(o_58, "kind"))) || (((!(squint_core.get(o_58, "at") === squint_core.get(b_42, "at"))) || ((() => {
const or_62_63 = has_36(l.step_of(squint_core.get(o_58, "midi"), squint_core.get(o_58, "fifths")));
if (squint_core.truth_(or_62_63)) {
return or_62_63} else {
return consonant_QMARK_(squint_core.get(b_42, "midi"), squint_core.get(o_58, "midi"))};

})()))))));
if (squint_core.truth_(and_64_65)) {
const and_70_71 = ((!inner_45) || (((squint_core.not(squint_core.get(o_58, "kind"))) || ((() => {
const or_66_67 = has_36(squint_core.get(b_42, "step"));
if (squint_core.truth_(or_66_67)) {
return or_66_67} else {
const or_68_69 = has_36(l.step_of(squint_core.get(o_58, "midi"), squint_core.get(o_58, "fifths")));
if (squint_core.truth_(or_68_69)) {
return or_68_69} else {
return consonant_QMARK_(squint_core.get(b_42, "midi"), squint_core.get(o_58, "midi"))};
};

})()))));
if (squint_core.truth_(and_70_71)) {
if ((before_59 == null)) {
return true} else {
if ((squint_core.get(before_59, "midi") == null)) {
return true} else {
if ((squint_core.get(before_59, "midi") === squint_core.get(o_58, "midi"))) {
return true} else {
if ((squint_core.get(a_41, "midi") === squint_core.get(b_42, "midi"))) {
return true} else {
const p_72 = pc_perfect(squint_core.get(a_41, "midi"), squint_core.get(before_59, "midi"));
if ((p_72 === -1)) {
return true} else {
return !(p_72 === pc_perfect(squint_core.get(b_42, "midi"), squint_core.get(o_58, "midi")))};
}}}}} else {
return and_70_71};
} else {
return and_64_65};
} else {
return and_60_61};

})();
if (squint_core.truth_(or_73_74)) {
return or_73_74} else {
if ((((w > 0)) && ((w < 4)))) {
if (squint_core.truth_(hits.includes(w))) {
} else {
hits.push(w)};
return true;
}};
}};

}), others_33)} else {
return false}} else {
return and_48_49};
} else {
return false};

}), squint_core.range(1, (k_25 + 1)))) {
return ns_39;
};

});
const go_75 = (function (steps, moves) {
const here_76 = steps.at(-1);
if ((squint_core.count(moves) === (k_25 - 1))) {
const moves_77 = squint_core.conj(moves, (s_end_32 - here_76));
const of_78 = ((squint_core.truth_(Ms)) ? (of_which(Ms, moves_77, late_29)) : (({"motive": -1, "kind": "free", "far": 0})));
if (squint_core.truth_(((squint_core.truth_(of_78)) ? ((() => {
const and_79_80 = ((squint_core.truth_(Ms)) ? (Ms) : ([1, 2].includes(Math.abs((s_end_32 - here_76)))));
if (squint_core.truth_(and_79_80)) {
const or_81_82 = has_36(here_76);
if (squint_core.truth_(or_81_82)) {
return or_81_82} else {
return (Math.abs((s_end_32 - here_76)) === 1)};
} else {
return and_79_80};

})()) : (of_78)))) {
const hits_83 = [];
const temp__23171__auto___84 = judge_38(steps, hits_83);
if (squint_core.truth_(temp__23171__auto___84)) {
const ns_85 = temp__23171__auto___84;
return out_37.push(({"beat": q, "late": late_29, "moves": moves_77, "voice": v, "hits": hits_83, "motive": squint_core.get(of_78, "motive"), "id": `${((squint_core.truth_(Ms)) ? ("") : ("~"))??''}${v??''}${":"}${rhythm??''}${":"}${moves_77.join(" ")??''}`, "kind": squint_core.get(of_78, "kind"), "notes": ns_85, "rhythm": rhythm, "sounds": (() => {
const heard_86 = sounds_of(ns_85, has_36, squint_core.get(y_11, "midi"), unit_28);
if (squint_core.truth_(late_29)) {
(squint_core.get(heard_86, "struck")[0] = false)};
return heard_86;

})(), "far": squint_core.get(of_78, "far")}));
};
};
} else {
for (let G__87 of squint_core.iterable(((squint_core.truth_(((squint_core.truth_(Ms)) ? ((squint_core.count(moves) < MOVES)) : (Ms)))) ? ((((k_25 > MOVES)) ? ([-3, -2, -1, 1, 2, 3]) : ([-5, -4, -3, -2, -1, 1, 2, 3, 4, 5]))) : ((((k_25 > MOVES)) ? ([-1, 1]) : ([-2, -1, 1, 2])))))) {
const d_88 = G__87;
const s_89 = (here_76 + d_88);
const step_QMARK__90 = (Math.abs(d_88) === 1);
const to_91 = squint_core.conj(moves, d_88);
if (squint_core.truth_((() => {
const and_94_95 = (() => {
const or_92_93 = has_36(here_76);
if (squint_core.truth_(or_92_93)) {
return or_92_93} else {
return step_QMARK__90};

})();
if (squint_core.truth_(and_94_95)) {
const and_100_101 = (() => {
const or_96_97 = has_36(s_89);
if (squint_core.truth_(or_96_97)) {
return or_96_97} else {
if (step_QMARK__90) {
const and_98_99 = has_36(here_76);
if (squint_core.truth_(and_98_99)) {
return squint_core.not(((squint_core.truth_(late_29)) ? ((squint_core.count(moves) === 0)) : (late_29)))} else {
return and_98_99};
} else {
return step_QMARK__90}};

})();
if (squint_core.truth_(and_100_101)) {
if ((Ms == null)) {
return true} else {
return squint_core.some((function (M) {
if ((off(M, to_91, 1, late_29) <= spare_30)) {
return true} else {
return (off(M, to_91, -1, late_29) <= spare_30)};

}), Ms)}} else {
return and_100_101};
} else {
return and_94_95};

})())) {
go_75(squint_core.conj(steps, s_89), to_91)}
}
return null};

});
go_75([s0_31], []);
return out_37;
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
const n_15 = (squint_core.count(x_9) - 1);
let i_16 = 1;
while(true){
if ((i_16 > n_15)) {
return true} else {
const p_17 = x_9[i_16];
const q_18 = y_10[i_16];
const sp_19 = sa_11[i_16];
const sq_20 = sb_12[i_16];
const d_21 = squint_core.mod((p_17 - q_18), 12);
const p0_22 = x_9[(i_16 - 1)];
const q0_23 = y_10[(i_16 - 1)];
if ((((i_16 < n_15)) && ((p_17 <= q_18)))) {
return false} else {
if (squint_core.truth_((((i_16 < n_15)) && ((() => {
const and_28_29 = (() => {
const or_24_25 = ((squint_core.truth_(sp_19)) ? (squint_core.not(cb_14[i_16])) : (sp_19));
if (squint_core.truth_(or_24_25)) {
return or_24_25} else {
const or_26_27 = ((squint_core.truth_(sq_20)) ? (squint_core.not(ca_13[i_16])) : (sq_20));
if (squint_core.truth_(or_26_27)) {
return or_26_27} else {
if (squint_core.truth_(sp_19)) {
if (squint_core.truth_(sq_20)) {
if (squint_core.not(ca_13[i_16])) {
return true} else {
return squint_core.not(cb_14[i_16])}} else {
return sq_20}} else {
return sp_19}};
};

})();
if (squint_core.truth_(and_28_29)) {
return squint_core.not(consonant_QMARK_(p_17, q_18))} else {
return and_28_29};

})())))) {
return false} else {
if (squint_core.truth_(((squint_core.truth_(sp_19)) ? (((squint_core.truth_(sq_20)) ? (((!(p_17 === p0_22)) && (((!(q_18 === q0_23)) && ((((((d_21 === 0)) || ((((d_21 === 5)) || ((d_21 === 7)))))) && ((d_21 === squint_core.mod((p0_22 - q0_23), 12))))))))) : (sq_20))) : (sp_19)))) {
return false} else {
let G__30 = (i_16 + 1);
i_16 = G__30;
continue;
}}};
};
;break;
}
;

};
var linking = ({"-xxx x-x-": 0.73, "-xxx x-xx": 0.12, "-xxx x--x": 0.06, "x-xx xxx-": 0.07, "x--x xxx-": 0.02});
var links_in = function (r, own) {
if ((((p.per(r) === 4)) && ((own == null)))) {
return linking} else {
return squint_core.into(({}), squint_core.map((function (ab) {
return [ab.sort().join(" "), 1];

}), p.shared(((squint_core.truth_(own)) ? (own) : (p.ids(r))))))};

};
var linkers = function (r) {
const all_1 = squint_core.vec(squint_core.mapcat((function (k) {
return k.split(" ");

}), Object.keys(squint_core.into(links_in(r, null), links_in(r, p.ids(r))))));
const used_2 = squint_core.filterv((function (x) {
return all_1.includes(x);

}), p.ids(r));
return squint_core.filterv(p.late_QMARK_, used_2).concat(squint_core.filterv((function (x) {
return squint_core.not(p.late_QMARK_(x));

}), used_2));

};
var rhythms_for = function (Ms, r) {
return squint_core.filterv((function (rh) {
if (squint_core.not(p.late_QMARK_(rh))) {
return true} else {
return squint_core.every_QMARK_((function (M) {
return (squint_core.count(squint_core.get(M, "shape")) === MOVES);

}), Ms)};

}), p.ids(r));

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
return `${squint_core.get(f, "rhythm")??''}${" "}${squint_core.mapv(sign, squint_core.get(f, "moves").slice(((squint_core.truth_(squint_core.get(f, "late"))) ? (1) : (0)), MOVES)).join(" ")??''}`;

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
return (p.ends(n) > lo)} else {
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
var place_of = function (n) {
return Math.round((12 * squint_core.get(n, "at")));

};
var placed = function (r) {
return squint_core.assoc(r, "lines", squint_core.vec(squint_core.map_indexed((function (v, line) {
return squint_core.mapv((function (n) {
return squint_core.assoc(n, "kind", `${((squint_core.truth_(squint_core.get(n, "kind"))) ? (`${squint_core.get(n, "kind")??''}${" "}`) : (""))??''}at-${v??''}-${place_of(n)??''}`);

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
const free_2 = linkers(r);
const end_3 = (squint_core.get(P, "T") - squint_core.get(P, "last"));
const ran_4 = squint_core.filterv((function (n) {
const and_5_6 = squint_core.get(n, "kind");
if (squint_core.truth_(and_5_6)) {
const and_7_8 = squint_core.get(n, "kind").startsWith("line");
if (squint_core.truth_(and_7_8)) {
return (squint_core.get(n, "len") <= SIXTEENTH)} else {
return and_7_8};
} else {
return and_5_6};

}), squint_core.vec(squint_core.mapcat(squint_core.identity, squint_core.get(r, "lines"))));
return squint_core.mapv((function (q) {
if (squint_core.truth_(((squint_core.empty_QMARK_(Ms_1)) || (((((!(from == null)) && ((((q < from)) || ((q >= to)))))) || (((squint_core.not(squint_core.get(squint_core.get(r, "setting"), "voices"))) || ((((q >= end_3)) || (squint_core.some((function (n) {
return (Math.floor((squint_core.get(n, "at") / l.BEAT)) === q);

}), ran_4))))))))))) {
return []} else {
return squint_core.mapv((function (f) {
return led(r, f);

}), squint_core.mapcat((function (v) {
return squint_core.vec(squint_core.mapcat((function (rh) {
return figures_of(P, r, Ms_1, rh, v, q);

}), rhythms_for(Ms_1, r))).concat(squint_core.vec(squint_core.mapcat((function (rh) {
return figures_of(P, r, null, rh, v, q);

}), free_2)));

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

}), squint_core.range(squint_core.count(a)));
return ((((a === b)) ? (squint_core.get(answered, "same")) : ((1 - squint_core.get(answered, "same")))) * ((full_QMARK__1) ? (squint_core.get(answered, "full")) : ((1 - squint_core.get(answered, "full")))));

};
var counters = function (P, S, how, r) {
const Ms_1 = motives(P);
const used_2 = (() => {
const or_3_4 = squint_core.get(how, "motives");
if (squint_core.truth_(or_3_4)) {
return or_3_4} else {
return squint_core.vec(squint_core.range(squint_core.count(Ms_1)))};

})();
const manner_5 = manner_of(r, how);
const counted_6 = (((p.per(r) === 4)) && (squint_core.not(squint_core.get(manner_5, "own"))));
const found_7 = ({});
const beats_8 = squint_core.filterv((function (fs) {
return squint_core.seq(fs);

}), S);
for (let G__9 of squint_core.iterable(squint_core.map_indexed(squint_core.vector, Ms_1))) {
const vec___10_13 = G__9;
const m_14 = squint_core.nth(vec___10_13, 0, null);
const M_15 = squint_core.nth(vec___10_13, 1, null);
for (let G__16 of squint_core.iterable(squint_core.filterv((function (x) {
if (squint_core.not(squint_core.get(manner_5, "own"))) {
return true} else {
return squint_core.get(squint_core.get(manner_5, "rhythms"), x)};

}), rhythms_for(Ms_1, r)))) {
const rh_17 = G__16;
for (let G__18 of squint_core.iterable([1, -1])) {
const k_19 = G__18;
const shape_20 = squint_core.mapv((function (s) {
if ((s === 0)) {
return 0} else {
return (k_19 * s)};

}), squint_core.get(M_15, "shape").slice(((squint_core.truth_(p.late_QMARK_(rh_17))) ? (1) : (0)), squint_core.count(p.lens(rh_17))));
const id_21 = `${rh_17??''}${" "}${shape_20.join(" ")??''}`;
if (squint_core.truth_((() => {
const and_22_23 = squint_core.some((function (s) {
return !(s === 0);

}), shape_20);
if (squint_core.truth_(and_22_23)) {
return (found_7[id_21] == null)} else {
return and_22_23};

})())) {
(found_7[id_21] = ({"id": id_21, "rhythm": rh_17, "shape": shape_20, "motive": m_14, "turned": (k_19 === -1), "under": 0, "over": 0, "of": squint_core.count(beats_8)}))}
}
}
};
for (let G__24 of squint_core.iterable(beats_8)) {
const fs_25 = G__24;
const by_26 = ({});
const mine_27 = squint_core.filterv((function (f) {
return squint_core.get(squint_core.get(manner_5, "rhythms"), squint_core.get(f, "rhythm"));

}), fit(Ms_1, used_2, fs_25));
for (let G__28 of squint_core.iterable(fs_25)) {
const g_29 = G__28;
const id_30 = shape_id(g_29);
if (squint_core.truth_((() => {
const and_31_32 = found_7[id_30];
if (squint_core.truth_(and_31_32)) {
return !(squint_core.get(g_29, "kind") === "free")} else {
return and_31_32};

})())) {
(() => {
const or_33_34 = by_26[id_30];
if (squint_core.truth_(or_33_34)) {
return or_33_34} else {
return (by_26[id_30] = [])};

})().push(g_29)}
};
for (let G__35 of squint_core.iterable(Object.entries(by_26))) {
const vec___36_39 = G__35;
const id_40 = squint_core.nth(vec___36_39, 0, null);
const gs_41 = squint_core.nth(vec___36_39, 1, null);
const c_42 = found_7[id_40];
const goes_43 = (function (under) {
return squint_core.some((function (g) {
return squint_core.some((function (f) {
if ((under === (squint_core.get(f, "voice") < squint_core.get(g, "voice")))) {
if (squint_core.not((() => {
const and_44_45 = squint_core.get(f, "late");
if (squint_core.truth_(and_44_45)) {
return squint_core.get(g, "late")} else {
return and_44_45};

})())) {
return pair_QMARK_(f, g)} else {
return false}} else {
return false};

}), mine_27);

}), gs_41);

});
if (squint_core.truth_(goes_43(true))) {
(c_42["under"] = (squint_core.get(c_42, "under") + 1))};
if (squint_core.truth_(goes_43(false))) {
(c_42["over"] = (squint_core.get(c_42, "over") + 1))}
}
};
const worth_46 = (function (c) {
return (squint_core.min(squint_core.get(c, "under"), squint_core.get(c, "over")) * Math.sqrt(((counted_6) ? (squint_core.get(squint_core.get(answered, "rhythms"), squint_core.get(c, "rhythm"))) : ((() => {
const or_47_48 = squint_core.get(squint_core.get(manner_5, "rhythms"), squint_core.get(c, "rhythm"));
if (squint_core.truth_(or_47_48)) {
return or_47_48} else {
return 0.01};

})()))));

});
return squint_core.vec(squint_core.sort_by((function (c) {
return (-(worth_46(c)));

}), squint_core.filterv((function (c) {
return ((squint_core.get(c, "under") + squint_core.get(c, "over")) > 0);

}), Object.values(found_7))));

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
const manner_6 = manner_of(r, how);
const names_7 = rhythms_for(Ms_1, r);
const linking_8 = links_in(r, ((squint_core.truth_(squint_core.get(manner_6, "own"))) ? (squint_core.filterv((function (x) {
return squint_core.get(squint_core.get(manner_6, "rhythms"), x);

}), p.ids(r))) : (null)));
const parts_9 = squint_core.range(p.per(r));
const stuck_10 = `${"x".repeat((p.per(r) - 1))??''}-`;
const counter_11 = squint_core.get(how, "counter");
const side_12 = squint_core.get(how, "side");
const linked_13 = (() => {
const or_14_15 = squint_core.get(how, "links");
if (squint_core.truth_(or_14_15)) {
return or_14_15} else {
if ((squint_core.get(how, "links") === 0)) {
return 0} else {
return links}};

})();
const S_16 = (() => {
const or_17_18 = squint_core.get(how, "stock");
if (squint_core.truth_(or_17_18)) {
return or_17_18} else {
return stock(P, r)};

})();
const led_19 = (function (f) {
if ((squint_core.get(how, "lines") === false)) {
return 1} else {
return squint_core.get(f, "led")};

});
const none_20 = (function (q, w) {
return ({"id": "none", "voice": 0, "beat": q, "kind": "none", "moves": [], "notes": [], "weight": w, "told": ({"voice": 0, "says": ""})});

});
const told_21 = (function (f, g) {
const free_22 = (squint_core.get(f, "kind") === "free");
return ({"voice": squint_core.get(f, "voice"), "rhythm": squint_core.get(f, "rhythm"), "with": ((squint_core.truth_(g)) ? (squint_core.get(g, "voice")) : (0)), "late": ((squint_core.truth_(squint_core.get(f, "late"))) ? (squint_core.get(f, "voice")) : (((squint_core.truth_(((squint_core.truth_(g)) ? (squint_core.get(g, "late")) : (g)))) ? (squint_core.get(g, "voice")) : (0)))), "free": free_22, "says": `${squint_core.get(f, "voice")??''}${" "}${shape_id(f)??''}${((squint_core.truth_(g)) ? (`${" + "}${squint_core.get(g, "voice")??''}${" "}${shape_id(g)??''}`) : (""))??''}`});

});
const joined_23 = (function (f, g, weight) {
return squint_core.assoc(f, "id", `${squint_core.get(f, "id")??''}${"+"}${squint_core.get(g, "id")??''}`, "with", g, "weight", weight, "told", told_21(f, g));

});
const shared_24 = (function (figs) {
const mine_25 = squint_core.mapv((function (i) {
return squint_core.nth(Ms_1, i);

}), used_3);
return squint_core.vec(squint_core.mapcat((function (v) {
return squint_core.mapcat((function (rh) {
const fs_26 = squint_core.filterv((function (f) {
if ((squint_core.get(f, "voice") === v)) {
return (squint_core.get(f, "rhythm") === rh)} else {
return false};

}), figs);
if (squint_core.empty_QMARK_(fs_26)) {
return []} else {
const ws_27 = weighed(mine_25, squint_core.mapv((function (f) {
return squint_core.assoc(f, "motive", used_3.indexOf(squint_core.get(f, "motive")));

}), fs_26));
const all_28 = squint_core.reduce(squint_core._PLUS_, 0, squint_core.map((function (f) {
return (led_19(f) * squint_core.get(f, "weight"));

}), ws_27));
return squint_core.mapv((function (f) {
return squint_core.assoc(f, "motive", squint_core.nth(used_3, squint_core.get(f, "motive")), "told", told_21(f, null), "weight", ((squint_core.nth(in_voice, v) * squint_core.get(squint_core.get(manner_6, "rhythms"), rh) * led_19(f) * squint_core.get(f, "weight")) / Math.pow(all_28, EASE)));

}), ws_27);
};

}), squint_core.filterv((function (x) {
return squint_core.get(squint_core.get(manner_6, "rhythms"), x);

}), names_7));

}), [1, 2, 3]));

});
const pairs_of_29 = (function (figs, gs) {
const quiet_30 = (function (g) {
return (led_19(g) * Math.pow(2, (-(squint_core.reduce(squint_core._PLUS_, 0, squint_core.map((function (d) {
return squint_core.max(0, (Math.abs(d) - 1));

}), squint_core.get(g, "moves")))))));

});
const sums_31 = [0, 0, 0, 0];
const out_32 = [];
for (let G__33 of squint_core.iterable(gs)) {
const g_34 = G__33;
(sums_31[squint_core.get(g_34, "voice")] = (squint_core.nth(sums_31, squint_core.get(g_34, "voice")) + quiet_30(g_34)))
};
for (let G__35 of squint_core.iterable(shared_24(figs))) {
const f_36 = G__35;
for (let G__37 of squint_core.iterable(gs)) {
const g_38 = G__37;
if (squint_core.truth_((((((side_12 == null)) || (((side_12 === "under") === (squint_core.get(f_36, "voice") < squint_core.get(g_38, "voice")))))) && (((squint_core.not((() => {
const and_39_40 = squint_core.get(f_36, "late");
if (squint_core.truth_(and_39_40)) {
return squint_core.get(g_38, "late")} else {
return and_39_40};

})())) && (pair_QMARK_(f_36, g_38))))))) {
const x_41 = squint_core.get(squint_core.get(f_36, "sounds"), "midi");
const y_42 = squint_core.get(squint_core.get(g_38, "sounds"), "midi");
const sweet_43 = squint_core.count(squint_core.filterv((function (i) {
return [3, 4, 8, 9].includes(squint_core.mod(Math.abs((x_41[i] - y_42[i])), 12));

}), parts_9));
out_32.push(joined_23(f_36, g_38, (squint_core.get(f_36, "weight") * rhythm_with(squint_core.get(f_36, "rhythm"), squint_core.get(g_38, "rhythm")) * squint_core.nth(in_voice, squint_core.get(g_38, "voice")) * (quiet_30(g_38) / squint_core.nth(sums_31, squint_core.get(g_38, "voice"))) * (sweet_43 + 1))))}
}
};
return out_32;

});
const links_of_44 = (function (all) {
const free_45 = squint_core.filterv((function (f) {
return (squint_core.get(f, "kind") === "free");

}), all);
const quiet_46 = (function (g) {
return (led_19(g) * Math.pow(2, (-(squint_core.reduce(squint_core._PLUS_, 0, squint_core.map((function (d) {
return (Math.abs(d) - 1);

}), squint_core.get(g, "moves")))))));

});
const out_47 = [];
const sums_48 = ({});
for (let G__49 of squint_core.iterable(free_45)) {
const f_50 = G__49;
for (let G__51 of squint_core.iterable(free_45)) {
const g_52 = G__51;
if (squint_core.truth_((((squint_core.get(f_50, "voice") < squint_core.get(g_52, "voice"))) && ((() => {
const and_53_54 = squint_core.get(linking_8, linked_as(f_50, g_52));
if (squint_core.truth_(and_53_54)) {
if (squint_core.every_QMARK_((function (i) {
const or_55_56 = squint_core.get(squint_core.get(f_50, "sounds"), "struck")[i];
if (squint_core.truth_(or_55_56)) {
return or_55_56} else {
return squint_core.get(squint_core.get(g_52, "sounds"), "struck")[i]};

}), parts_9)) {
return pair_QMARK_(f_50, g_52)} else {
return false}} else {
return and_53_54};

})())))) {
const x_57 = squint_core.get(squint_core.get(f_50, "sounds"), "midi");
const y_58 = squint_core.get(squint_core.get(g_52, "sounds"), "midi");
const sweet_59 = squint_core.count(squint_core.filterv((function (i) {
return [3, 4, 8, 9].includes(squint_core.mod((x_57[i] - y_58[i]), 12));

}), parts_9));
out_47.push(joined_23(f_50, g_52, (squint_core.nth(in_voice, squint_core.get(f_50, "voice")) * squint_core.nth(in_voice, squint_core.get(g_52, "voice")) * quiet_46(f_50) * quiet_46(g_52) * (sweet_59 + 1))))}
}
};
for (let G__60 of squint_core.iterable(out_47)) {
const x_61 = G__60;
const k_62 = linked_as(x_61, squint_core.get(x_61, "with"));
(sums_48[k_62] = ((() => {
const or_63_64 = sums_48[k_62];
if (squint_core.truth_(or_63_64)) {
return or_63_64} else {
return 0};

})() + squint_core.get(x_61, "weight")))
};
return squint_core.mapv((function (x) {
const k_65 = linked_as(x, squint_core.get(x, "with"));
return squint_core.assoc(x, "weight", ((squint_core.get(linking_8, k_65) * squint_core.get(x, "weight")) / sums_48[k_65]));

}), out_47);

});
const total_66 = (function (xs) {
return squint_core.reduce((function (a, x) {
return (a + squint_core.get(x, "weight"));

}), 0, xs);

});
const scaled_to_67 = (function (xs, t) {
const s_68 = total_66(xs);
return squint_core.mapv((function (x) {
return squint_core.assoc(x, "weight", ((t * squint_core.get(x, "weight")) / s_68));

}), xs);

});
const pinned_69 = (function (q, pin) {
if ((pin === "none")) {
return none_20(q, 1)} else {
const vec___70_73 = pin.split("+");
const a_74 = squint_core.nth(vec___70_73, 0, null);
const b_75 = squint_core.nth(vec___70_73, 1, null);
const get_it_76 = (function (id) {
return squint_core.some((function (f) {
if ((squint_core.get(f, "id") === id)) {
return f;
};

}), squint_core.nth(S_16, q));

});
const f_77 = get_it_76(a_74);
const g_78 = ((squint_core.truth_(b_75)) ? (get_it_76(b_75)) : (null));
if (squint_core.truth_(((squint_core.truth_(f_77)) ? (((squint_core.truth_(g_78)) ? (pair_QMARK_(f_77, g_78)) : (g_78))) : (f_77)))) {
return joined_23(f_77, g_78, 1)} else {
if (squint_core.truth_(((squint_core.truth_(f_77)) ? (((squint_core.not(b_75)) && (squint_core.empty_QMARK_(squint_core.get(f_77, "hits"))))) : (f_77)))) {
return squint_core.assoc(f_77, "weight", 1, "told", told_21(f_77, null))} else {
return null}};
};

});
const beats_79 = squint_core.mapv((function (q) {
const pin_80 = pins_2[q];
const fixed_81 = ((squint_core.truth_(pin_80)) ? (pinned_69(q, pin_80)) : (null));
if (squint_core.truth_(fixed_81)) {
return [fixed_81]} else {
const all_82 = squint_core.nth(S_16, q);
const figs_83 = ((squint_core.truth_(squint_core.seq(used_3))) ? (fit(Ms_1, used_3, all_82)) : ([]));
const one_84 = shared_24(squint_core.filterv((function (f) {
if (squint_core.empty_QMARK_(squint_core.get(f, "hits"))) {
return squint_core.not(squint_core.get(f, "late"))} else {
return false};

}), figs_83));
const of_motives_85 = ((squint_core.truth_(counter_11)) ? (pairs_of_29(figs_83, squint_core.filterv((function (g) {
if ((shape_id(g) === counter_11)) {
return !(squint_core.get(g, "kind") === "free")} else {
return false};

}), all_82))) : ([]));
const free_86 = ((squint_core.truth_(((squint_core.truth_(counter_11)) ? ((linked_13 > 0)) : (counter_11)))) ? (links_of_44(all_82)) : ([]));
const two_87 = ((squint_core.empty_QMARK_(free_86)) ? (of_motives_85) : (((squint_core.empty_QMARK_(of_motives_85)) ? (free_86) : (scaled_to_67(of_motives_85, (1 - linked_13)).concat(scaled_to_67(free_86, linked_13))))));
const figs_88 = ((squint_core.empty_QMARK_(two_87)) ? (((squint_core.truth_(squint_core.seq(one_84))) ? (scaled_to_67(one_84, 1)) : ([]))) : (((squint_core.empty_QMARK_(one_84)) ? (scaled_to_67(two_87, 1)) : (scaled_to_67(two_87, squint_core.get(answered, "beats")).concat(scaled_to_67(one_84, (1 - squint_core.get(answered, "beats"))))))));
const s_89 = squint_core.get(manner_6, "still");
const ends_90 = (() => {
const or_91_92 = squint_core.get(manner_6, "ends");
if (squint_core.truth_(or_91_92)) {
return or_91_92} else {
return ({})};

})();
const weighs_93 = (function (f) {
const t_94 = together(r, q, f);
if ((t_94 === stuck_10)) {
const or_95_96 = squint_core.get(ends_90, "stuck");
if (squint_core.truth_(or_95_96)) {
return or_95_96} else {
return 1};
} else {
if (squint_core.truth_(((squint_core.truth_(counter_11)) ? (t_94.endsWith("-")) : (counter_11)))) {
const or_97_98 = squint_core.get(ends_90, "empty");
if (squint_core.truth_(or_97_98)) {
return or_97_98} else {
return 1};
} else {
return 1}};

});
const figs_99 = ((squint_core.truth_((() => {
const and_100_101 = squint_core.seq(figs_88);
if (squint_core.truth_(and_100_101)) {
return !(squint_core.get(how, "together") === false)} else {
return and_100_101};

})())) ? (scaled_to_67(squint_core.mapv((function (f) {
return squint_core.assoc(f, "weight", (weighs_93(f) * squint_core.get(f, "weight")));

}), figs_88), 1)) : (figs_88));
return figs_99.concat([none_20(q, ((squint_core.truth_(squint_core.seq(figs_99))) ? (squint_core.max(0.0001, (s_89 / (1 - s_89)))) : (1)))]);
};

}), squint_core.range(squint_core.get(P, "T")));
const keeps_102 = squint_core.get(manner_6, "keeps");
const again_103 = (function (much, a, b, share) {
return ((1 - much) + (((a === b)) ? ((much / share(b))) : (0)));

});
const turn_104 = (function (x, y) {
if ((((squint_core.get(x, "voice") === 0)) || ((squint_core.get(y, "voice") === 0)))) {
return 1} else {
return ((((squint_core.get(x, "says") === squint_core.get(y, "says"))) ? (again_the_same) : (1)) * (((((squint_core.get(x, "late") > 0)) && ((squint_core.get(x, "late") === squint_core.get(y, "late"))))) ? (late_again) : (1)) * ((squint_core.truth_((() => {
const or_105_106 = squint_core.get(x, "free");
if (squint_core.truth_(or_105_106)) {
return or_105_106} else {
return squint_core.get(y, "free")};

})())) ? (0.6) : ((() => {
const v_107 = squint_core.get(x, "voice");
const w_108 = squint_core.get(x, "with");
const v2_109 = squint_core.get(y, "voice");
const w2_110 = squint_core.get(y, "with");
return (again_103((((((w_108 > 0)) && ((w2_110 > 0)))) ? (both_go_on) : (goes_on)), v_107, v2_109, (function (v) {
return squint_core.nth(in_voice, v);

})) * again_103(keeps_102, squint_core.get(x, "rhythm"), squint_core.get(y, "rhythm"), (function (rh) {
const or_111_112 = squint_core.get(squint_core.get(manner_6, "rhythms"), rh);
if (squint_core.truth_(or_111_112)) {
return or_111_112} else {
return 1};

})) * (((((w_108 === 0)) || ((w2_110 === 0)))) ? (1) : ((((v_107 === v2_109)) ? ((((w_108 === w2_110)) ? (1.7) : (0.3))) : ((((v2_109 === w_108)) ? ((((w2_110 === v_107)) ? (3) : (0.3))) : (0.5)))))));

})())))};

});
const groups_113 = squint_core.mapv((function (fs) {
const by_114 = (new Map());
for (let G__115 of squint_core.iterable(fs)) {
const f_116 = G__115;
const k_117 = squint_core.get(squint_core.get(f_116, "told"), "says");
const g_118 = by_114.get(k_117);
if (squint_core.truth_(g_118)) {
(g_118["weight"] = (squint_core.get(g_118, "weight") + squint_core.get(f_116, "weight")));
squint_core.get(g_118, "figures").push(f_116)} else {
by_114.set(k_117, ({"told": squint_core.get(f_116, "told"), "weight": squint_core.get(f_116, "weight"), "figures": [f_116]}))}
};
return squint_core.vec(by_114.values());

}), beats_79);
const n_119 = squint_core.count(beats_79);
const scaled_120 = (function (xs) {
const s_121 = squint_core.reduce(squint_core._PLUS_, 0, xs);
return squint_core.mapv((function (x) {
return (x / s_121);

}), xs);

});
const ones_122 = (function (gs) {
return squint_core.mapv((function (_) {
return 1;

}), gs);

});
const facing_123 = squint_core.mapv((function (q) {
return squint_core.mapv((function (a) {
return squint_core.mapv((function (b) {
return turn_104(squint_core.get(a, "told"), squint_core.get(b, "told"));

}), squint_core.nth(groups_113, (q + 1)));

}), squint_core.nth(groups_113, q));

}), squint_core.range((n_119 - 1)));
const sum_over_124 = (function (k, f) {
let i_125 = 0;
let s_126 = 0;
while(true){
if ((i_125 === k)) {
return s_126} else {
let G__127 = (i_125 + 1);
let G__128 = (s_126 + f(i_125));
i_125 = G__127;
s_126 = G__128;
continue;
};
;break;
}
;

});
const after_129 = (() => {
let q_130 = (n_119 - 2);
let acc_131 = [ones_122(squint_core.nth(groups_113, (n_119 - 1)))];
while(true){
if ((q_130 < 0)) {
return acc_131} else {
const next_132 = squint_core.nth(groups_113, (q_130 + 1));
const then_133 = squint_core.nth(acc_131, 0);
const k_134 = squint_core.count(next_132);
let G__135 = (q_130 - 1);
let G__136 = squint_core.into([scaled_120(squint_core.mapv((function (row) {
return sum_over_124(k_134, (function (i) {
return (row[i] * squint_core.get(next_132[i], "weight") * then_133[i]);

}));

}), squint_core.nth(facing_123, q_130)))], acc_131);
q_130 = G__135;
acc_131 = G__136;
continue;
};
;break;
}

})();
const before_137 = (() => {
let q_138 = 1;
let acc_139 = [ones_122(squint_core.nth(groups_113, 0))];
while(true){
if ((q_138 === n_119)) {
return acc_139} else {
const past_140 = squint_core.nth(groups_113, (q_138 - 1));
const then_141 = squint_core.nth(acc_139, (q_138 - 1));
const rows_142 = squint_core.nth(facing_123, (q_138 - 1));
const k_143 = squint_core.count(past_140);
let G__144 = (q_138 + 1);
let G__145 = squint_core.conj(acc_139, scaled_120(squint_core.mapv((function (j) {
return sum_over_124(k_143, (function (i) {
return (rows_142[i][j] * squint_core.get(past_140[i], "weight") * then_141[i]);

}));

}), squint_core.range(squint_core.count(squint_core.nth(groups_113, q_138))))));
q_138 = G__144;
acc_139 = G__145;
continue;
};
;break;
}

})();
return ({"motives": Ms_1, "used": used_3, "beats": beats_79, "groups": groups_113, "facing": facing_123, "after": after_129, "count": squint_core.reduce((function (a, fs) {
return (a * squint_core.max(1, (squint_core.count(fs) - (((squint_core.get(manner_6, "still") > 0)) ? (0) : (1)))));

}), 1, beats_79), "through": squint_core.mapv((function (q) {
const xs_146 = squint_core.vec(squint_core.mapcat((function (g, a, b) {
return squint_core.mapv((function (f) {
return squint_core.assoc(f, "mass", (squint_core.get(f, "weight") * a * b));

}), squint_core.get(g, "figures"));

}), squint_core.nth(groups_113, q), squint_core.nth(before_137, q), squint_core.nth(after_129, q)));
const all_147 = squint_core.reduce((function (a, x) {
return (a + squint_core.get(x, "mass"));

}), 0, xs_146);
return squint_core.vec(squint_core.sort_by((function (f) {
return (-(squint_core.get(f, "mass")));

}), squint_core.mapv((function (x) {
return squint_core.assoc(x, "mass", (squint_core.get(x, "mass") / all_147));

}), xs_146)));

}), squint_core.range(n_119))});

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
return squint_core.reduce((function (acc, p__17) {
const vec___1_4 = p__17;
const f_5 = squint_core.nth(vec___1_4, 0, null);
const part_6 = squint_core.nth(vec___1_4, 1, null);
if ((((squint_core.get(f_5, "id") === "none")) || (!(squint_core.get(f_5, "voice") === v)))) {
return acc} else {
const from_7 = (l.BEAT * squint_core.get(f_5, "beat"));
const to_8 = (from_7 + l.BEAT);
return squint_core.vec(squint_core.mapcat((function (n) {
const a_9 = squint_core.get(n, "at");
const b_10 = p.ends(n);
if ((((b_10 <= from_7)) || ((a_9 > from_7)))) {
return [((squint_core.truth_((((a_9 === to_8)) && (squint_core.get(n, "tie"))))) ? (squint_core.assoc(n, "tie", false)) : (n))]} else {
return squint_core.vec(squint_core.concat((((a_9 < from_7)) ? ([squint_core.assoc(n, "len", p.snap((from_7 - a_9)))]) : ([])), squint_core.map_indexed((function (i, x) {
return squint_core.assoc(n, "at", squint_core.get(x, "at"), "len", squint_core.get(x, "len"), "midi", ((squint_core.truth_((() => {
const and_11_12 = squint_core.get(f_5, "late");
if (squint_core.truth_(and_11_12)) {
if ((i === 0)) {
return (a_9 === from_7)} else {
return false}} else {
return and_11_12};

})())) ? (null) : (squint_core.get(x, "midi"))), "fifths", squint_core.get(x, "fifths"), "tie", (((i === 0)) && ((((a_9 < from_7)) && ((((squint_core.get(x, "midi") === squint_core.get(n, "midi"))) && ((squint_core.get(x, "fifths") === squint_core.get(n, "fifths")))))))), "kind", `${part_6??''}${" beat-"}${squint_core.get(f_5, "beat")??''}`);

}), squint_core.get(f_5, "notes")), (((b_10 > to_8)) ? ([squint_core.assoc(n, "at", to_8, "len", p.snap((b_10 - to_8)), "tie", false)]) : ([]))))};

}), acc));
};

}), line, squint_core.vec(squint_core.mapcat((function (f) {
if (squint_core.truth_(squint_core.get(f, "with"))) {
return [[f, "motive"], [squint_core.get(f, "with"), "motive counter"]]} else {
return [[f, "motive"]]};

}), filling)));

}), squint_core.get(r, "lines"))));

};

export { shares, MOVES, stock, kind_words, LEAP, manners, manner_of, together, place_of, both_go_on, counters, leaps, kind_of, EASE, filled, goes_on, again_the_same, links, late_again, voice_words, draw, leaping, linking, placed, SIXTEENTH, answered, moves_of, in_voice, motives, landing, motive, note_at, world }

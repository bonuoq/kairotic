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
const judge_26 = (function (steps) {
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
const go_50 = (function (steps, moves) {
const here_51 = steps.at(-1);
if ((squint_core.count(moves) === (k_17 - 1))) {
const moves_52 = squint_core.conj(moves, (s_end_21 - here_51));
const of_53 = of_which(Ms, moves_52);
if (squint_core.truth_(((squint_core.truth_(of_53)) ? ((() => {
const and_54_55 = squint_core.some((function (d) {
return !(d === 0);

}), moves_52);
if (squint_core.truth_(and_54_55)) {
const or_56_57 = has_24(here_51);
if (squint_core.truth_(or_56_57)) {
return or_56_57} else {
return (Math.abs((s_end_21 - here_51)) === 1)};
} else {
return and_54_55};

})()) : (of_53)))) {
const temp__23171__auto___58 = judge_26(steps);
if (squint_core.truth_(temp__23171__auto___58)) {
const ns_59 = temp__23171__auto___58;
return out_25.push(({"beat": q, "moves": moves_52, "voice": v, "motive": squint_core.get(of_53, "motive"), "id": `${v??''}${":"}${rhythm??''}${":"}${moves_52.join(" ")??''}`, "kind": squint_core.get(of_53, "kind"), "notes": ns_59, "rhythm": rhythm, "far": squint_core.get(of_53, "far")}));
};
};
} else {
for (let G__60 of squint_core.iterable(squint_core.range(-5, 6))) {
const d_61 = G__60;
const s_62 = (here_51 + d_61);
const step_QMARK__63 = (Math.abs(d_61) === 1);
const to_64 = squint_core.conj(moves, d_61);
if (squint_core.truth_((() => {
const and_67_68 = (() => {
const or_65_66 = has_24(here_51);
if (squint_core.truth_(or_65_66)) {
return or_65_66} else {
return step_QMARK__63};

})();
if (squint_core.truth_(and_67_68)) {
const and_71_72 = (() => {
const or_69_70 = has_24(s_62);
if (squint_core.truth_(or_69_70)) {
return or_69_70} else {
if (step_QMARK__63) {
return has_24(here_51)} else {
return step_QMARK__63}};

})();
if (squint_core.truth_(and_71_72)) {
return squint_core.some((function (M) {
if ((off(M, to_64, 1) <= spare_19)) {
return true} else {
return (off(M, to_64, -1) <= spare_19)};

}), Ms)} else {
return and_71_72};
} else {
return and_67_68};

})())) {
go_50(squint_core.conj(steps, s_62), to_64)}
}
return null};

});
go_50([s0_20], []);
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
const end_10 = (squint_core.get(P, "T") - squint_core.get(P, "last"));
const ran_11 = squint_core.filterv((function (n) {
const and_12_13 = squint_core.get(n, "kind");
if (squint_core.truth_(and_12_13)) {
return (squint_core.get(n, "len") <= SIXTEENTH)} else {
return and_12_13};

}), squint_core.vec(squint_core.mapcat(squint_core.identity, squint_core.get(r, "lines"))));
const none_14 = (function (q, w) {
return ({"id": "none", "voice": 0, "beat": q, "kind": "none", "moves": [], "notes": [], "weight": w, "state": 0});

});
const n_r_15 = squint_core.count(names_9);
const state_16 = (function (f) {
return (1 + (n_r_15 * (squint_core.get(f, "voice") - 1)) + names_9.indexOf(squint_core.get(f, "rhythm")));

});
const all_of_17 = (function (q, which, rs) {
return squint_core.vec(squint_core.mapcat((function (v) {
return squint_core.mapcat((function (rh) {
return squint_core.mapv((function (f) {
return squint_core.assoc(f, "motive", squint_core.nth(which, squint_core.get(f, "motive")), "state", state_16(f), "weight", (squint_core.nth(in_voice, v) * (() => {
const or_18_19 = squint_core.get(squint_core.get(manner_6, "rhythms"), rh);
if (squint_core.truth_(or_18_19)) {
return or_18_19} else {
return 1};

})() * squint_core.get(f, "weight")));

}), (() => {
const mine_20 = squint_core.mapv((function (i) {
return squint_core.nth(Ms_1, i);

}), which);
return weighed(mine_20, figures_of(P, r, mine_20, rh, v, q));

})());

}), rs);

}), [1, 2, 3]));

});
const beats_21 = squint_core.mapv((function (q) {
const runs_22 = squint_core.some((function (n) {
return (Math.floor((squint_core.get(n, "at") / l.BEAT)) === q);

}), ran_11);
const moves_QMARK__23 = (() => {
const and_24_25 = squint_core.seq(Ms_1);
if (squint_core.truth_(and_24_25)) {
const and_26_27 = squint_core.get(squint_core.get(r, "setting"), "voices");
if (squint_core.truth_(and_26_27)) {
if ((q < end_10)) {
return squint_core.not(runs_22)} else {
return false}} else {
return and_26_27};
} else {
return and_24_25};

})();
const pin_28 = pins_2[q];
const fixed_29 = ((squint_core.truth_(pin_28)) ? ((((pin_28 === "none")) ? (none_14(q, 1)) : (((squint_core.truth_(moves_QMARK__23)) ? (squint_core.some((function (f) {
if ((squint_core.get(f, "id") === pin_28)) {
return squint_core.assoc(f, "weight", 1);
};

}), all_of_17(q, squint_core.vec(squint_core.range(squint_core.count(Ms_1))), [squint_core.nth(pin_28.split(":"), 1)]))) : (null))))) : (null));
if (squint_core.truth_(fixed_29)) {
return [fixed_29]} else {
const figs_30 = ((squint_core.truth_(((squint_core.truth_(moves_QMARK__23)) ? (squint_core.seq(used_3)) : (moves_QMARK__23)))) ? (all_of_17(q, used_3, squint_core.filterv((function (x) {
return squint_core.get(squint_core.get(manner_6, "rhythms"), x);

}), names_9))) : ([]));
const s_31 = squint_core.get(manner_6, "still");
const sum_32 = squint_core.reduce(squint_core._PLUS_, 0, squint_core.map("weight", figs_30));
return squint_core.conj(figs_30, none_14(q, ((squint_core.truth_(squint_core.seq(figs_30))) ? (squint_core.max((0.0001 * sum_32), ((s_31 * sum_32) / (1 - s_31)))) : (1))));
};

}), squint_core.range(squint_core.get(P, "T")));
const S_33 = ((3 * n_r_15) + 1);
const keeps_34 = squint_core.get(manner_6, "keeps");
const again_35 = (function (much, a, b, share) {
return ((1 - much) + (((a === b)) ? ((much / share(b))) : (0)));

});
const turns_36 = squint_core.mapv((function (u) {
return squint_core.mapv((function (v) {
if ((((u === 0)) || ((v === 0)))) {
return 1} else {
const a_37 = (u - 1);
const b_38 = (v - 1);
return (again_35(goes_on, Math.floor((a_37 / n_r_15)), Math.floor((b_38 / n_r_15)), (function (v) {
return squint_core.nth(in_voice, (v + 1));

})) * again_35(keeps_34, squint_core.mod(a_37, n_r_15), squint_core.mod(b_38, n_r_15), (function (i) {
const or_39_40 = squint_core.get(squint_core.get(manner_6, "rhythms"), squint_core.nth(names_9, i));
if (squint_core.truth_(or_39_40)) {
return or_39_40} else {
return 1};

})));
};

}), squint_core.range(S_33));

}), squint_core.range(S_33));
const turn_41 = (function (u, v) {
return squint_core.nth(squint_core.nth(turns_36, u), v);

});
const by_state_42 = squint_core.mapv((function (fs) {
return squint_core.reduce((function (a, f) {
(a[squint_core.get(f, "state")] = (squint_core.nth(a, squint_core.get(f, "state")) + squint_core.get(f, "weight")));
return a;

}), squint_core.vec(squint_core.map((function (_) {
return 0;

}), squint_core.range(S_33))), fs);

}), beats_21);
const n_43 = squint_core.count(beats_21);
const scaled_44 = (function (xs) {
const s_45 = squint_core.reduce(squint_core._PLUS_, 0, xs);
return squint_core.mapv((function (x) {
return (x / s_45);

}), xs);

});
const ones_46 = squint_core.mapv((function (_) {
return 1;

}), squint_core.range(S_33));
const after_47 = (() => {
let q_48 = (n_43 - 1);
let acc_49 = [ones_46];
while(true){
if ((q_48 === 0)) {
return acc_49} else {
let G__50 = (q_48 - 1);
let G__51 = squint_core.into([scaled_44(squint_core.mapv((function (u) {
return squint_core.reduce((function (a, v) {
return (a + (turn_41(u, v) * squint_core.nth(squint_core.nth(by_state_42, q_48), v) * squint_core.nth(squint_core.nth(acc_49, 0), v)));

}), 0, squint_core.range(S_33));

}), squint_core.range(S_33)))], acc_49);
q_48 = G__50;
acc_49 = G__51;
continue;
};
;break;
}

})();
const before_52 = (() => {
let q_53 = 1;
let acc_54 = [ones_46];
while(true){
if ((q_53 === n_43)) {
return acc_54} else {
let G__55 = (q_53 + 1);
let G__56 = squint_core.conj(acc_54, scaled_44(squint_core.mapv((function (v) {
return squint_core.reduce((function (a, u) {
return (a + (turn_41(u, v) * squint_core.nth(squint_core.nth(by_state_42, (q_53 - 1)), u) * squint_core.nth(squint_core.nth(acc_54, (q_53 - 1)), u)));

}), 0, squint_core.range(S_33));

}), squint_core.range(S_33))));
q_53 = G__55;
acc_54 = G__56;
continue;
};
;break;
}

})();
return ({"motives": Ms_1, "used": used_3, "beats": beats_21, "after": after_47, "turn": turn_41, "count": squint_core.reduce((function (a, fs) {
return (a * squint_core.max(1, (squint_core.count(fs) - (((squint_core.get(manner_6, "still") > 0)) ? (0) : (1)))));

}), 1, beats_21), "through": squint_core.mapv((function (q) {
const ms_57 = squint_core.mapv((function (f) {
return (squint_core.get(f, "weight") * squint_core.nth(squint_core.nth(before_52, q), squint_core.get(f, "state")) * squint_core.nth(squint_core.nth(after_47, q), squint_core.get(f, "state")));

}), squint_core.nth(beats_21, q));
const all_58 = squint_core.reduce(squint_core._PLUS_, 0, ms_57);
return squint_core.vec(squint_core.sort_by((function (f) {
return (-(squint_core.get(f, "mass")));

}), squint_core.map((function (f, m) {
return squint_core.assoc(f, "mass", (m / all_58));

}), squint_core.nth(beats_21, q), ms_57)));

}), squint_core.range(n_43))});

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
return squint_core.reduce((function (acc, f) {
if ((((squint_core.get(f, "id") === "none")) || (!(squint_core.get(f, "voice") === v)))) {
return acc} else {
const from_1 = (l.BEAT * squint_core.get(f, "beat"));
const to_2 = (from_1 + l.BEAT);
return squint_core.vec(squint_core.mapcat((function (n) {
const a_3 = squint_core.get(n, "at");
const b_4 = (a_3 + squint_core.get(n, "len"));
if ((((b_4 <= from_1)) || ((a_3 > from_1)))) {
return [((squint_core.truth_((((a_3 === to_2)) && (squint_core.get(n, "tie"))))) ? (squint_core.assoc(n, "tie", false)) : (n))]} else {
return squint_core.vec(squint_core.concat((((a_3 < from_1)) ? ([squint_core.assoc(n, "len", (from_1 - a_3))]) : ([])), squint_core.map_indexed((function (i, x) {
return squint_core.assoc(n, "at", squint_core.get(x, "at"), "len", squint_core.get(x, "len"), "midi", squint_core.get(x, "midi"), "fifths", squint_core.get(x, "fifths"), "tie", (((i === 0)) && ((((a_3 < from_1)) && ((((squint_core.get(x, "midi") === squint_core.get(n, "midi"))) && ((squint_core.get(x, "fifths") === squint_core.get(n, "fifths")))))))), "kind", `${"motive beat-"}${squint_core.get(f, "beat")??''}`);

}), squint_core.get(f, "notes")), (((b_4 > to_2)) ? ([squint_core.assoc(n, "at", to_2, "len", (b_4 - to_2), "tie", false)]) : ([]))))};

}), acc));
};

}), line, filling);

}), squint_core.get(r, "lines"))));

};

export { shares, kind_words, manners, kind_of, filled, goes_on, rhythms, voice_words, draw, SIXTEENTH, in_voice, motives, PER_BEAT, motive, note_at, world }

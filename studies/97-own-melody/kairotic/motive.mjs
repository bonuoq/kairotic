// SPDX-License-Identifier: MPL-2.0
// GENERATED from engine/motive.cljc by Squint 0.16.220 (tools/compile.mjs): do not edit; edit the .cljc and compile again.
import * as squint_core from './squint-core.mjs';
import * as h from './harmony.mjs';
import * as l from './line.mjs';
import * as pass from './passing.mjs';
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
return squint_core.assoc(base_4, "own", !(given_7 == null), "rhythms", (((((n_6 === 4)) && ((given_7 == null)))) ? (rh_8) : (squint_core.into(({}), squint_core.map((function (p__18) {
const vec___10_13 = p__18;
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
return squint_core.some((function (p__19) {
const vec___6_9 = p__19;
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
var heard_on_QMARK_ = function (r, q, v) {
return squint_core.some((function (p__20) {
const vec___1_4 = p__20;
const w_5 = squint_core.nth(vec___1_4, 0, null);
const line_6 = squint_core.nth(vec___1_4, 1, null);
if (!(w_5 === v)) {
return squint_core.some((function (n) {
if (!(squint_core.get(n, "midi") == null)) {
if (squint_core.not(squint_core.get(n, "tie"))) {
return (squint_core.get(n, "at") === (l.BEAT * q))} else {
return false}} else {
return false};

}), line_6)} else {
return false};

}), squint_core.map_indexed(squint_core.vector, squint_core.get(r, "lines")));

};
var goes_on = 0.75;
var both_go_on = 0.6;
var in_voice = [0, 0.31, 0.46, 0.23];
var kind_words = ({"same": "in the shape of", "turned": "upside down,", "near": "with one move turned,", "free": "a free link", "figure": "a figure of the piece,", "none": "nothing moves here"});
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
return squint_core.reduce((function (best, p__21) {
const vec___1_4 = p__21;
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
var graces = ({"inner": ({"turn": 0.068, "lean": 0.053, "seventh": 0.22}), "bass": ({"turn": 0.01, "lean": 0.004, "seventh": 0.012})});
var grace_ways = ({"on": 0.25, "up": 0.15});
var grace_amounts = ({"none": 0, "bach": 1, "more": 3});
var grace_words = ({"turn": "a double neighbour", "lean": "an appoggiatura", "seventh": "a 7th by leap"});
var plain = function (S) {
return squint_core.mapv((function (fs) {
return squint_core.filterv((function (f) {
return squint_core.empty_QMARK_(squint_core.get(f, "graces"));

}), fs);

}), S);

};
var graces_of = function (steps, has, root) {
const out_1 = [];
const end_2 = (squint_core.count(steps) - 1);
let i_3 = 1;
while(true){
if ((i_3 >= end_2)) {
return out_1} else {
const s_4 = squint_core.nth(steps, i_3);
const in$_5 = (s_4 - squint_core.nth(steps, (i_3 - 1)));
const to_6 = (squint_core.nth(steps, (i_3 + 1)) - s_4);
if (squint_core.truth_(has(s_4))) {
let G__7 = (i_3 + 1);
i_3 = G__7;
continue;
} else {
if ((((Math.abs(in$_5) === 1)) && ((Math.abs(to_6) === 2)))) {
out_1.push(({"kind": "turn", "at": i_3}));
let G__8 = (i_3 + 2);
i_3 = G__8;
continue;
} else {
if ((Math.abs(in$_5) > 1)) {
out_1.push(({"kind": (((squint_core.mod((s_4 - root), 7) === 6)) ? ("seventh") : ("lean")), "at": i_3, "on": (sign(in$_5) === sign(to_6)), "up": (to_6 > 0)}));
let G__9 = (i_3 + 1);
i_3 = G__9;
continue;
} else {
let G__10 = (i_3 + 1);
i_3 = G__10;
continue;
}}};
};
;break;
}
;

};
var grace_led = function (f) {
return squint_core.reduce((function (a, g) {
return (a * ((squint_core.truth_(squint_core.get(g, "on"))) ? (squint_core.get(grace_ways, "on")) : (1)) * ((squint_core.truth_((() => {
const and_1_2 = squint_core.get(g, "up");
if (squint_core.truth_(and_1_2)) {
return (squint_core.get(g, "kind") === "seventh")} else {
return and_1_2};

})())) ? (squint_core.get(grace_ways, "up")) : (1)));

}), 1, (() => {
const or_3_4 = squint_core.get(f, "graces");
if (squint_core.truth_(or_3_4)) {
return or_3_4} else {
return []};

})());

};
var grace_of = function (f) {
if (squint_core.truth_(squint_core.seq(squint_core.get(f, "graces")))) {
return f} else {
if (squint_core.truth_((() => {
const and_1_2 = squint_core.get(f, "with");
if (squint_core.truth_(and_1_2)) {
return squint_core.seq(squint_core.get(squint_core.get(f, "with"), "graces"))} else {
return and_1_2};

})())) {
return squint_core.get(f, "with")} else {
return null}};

};
var grace_says = function (f, name) {
return squint_core.mapv((function (g) {
const ns_1 = squint_core.get(f, "notes");
const n_2 = squint_core.nth(ns_1, squint_core.get(g, "at"));
return `${squint_core.get(grace_words, squint_core.get(g, "kind"))??''}${(((squint_core.get(g, "kind") === "turn")) ? (`${" round "}${name(squint_core.nth(ns_1, (squint_core.get(g, "at") - 1)))??''}`) : (`${" on "}${name(n_2)??''}`))??''}`;

}), (() => {
const or_3_4 = squint_core.get(f, "graces");
if (squint_core.truth_(or_3_4)) {
return or_3_4} else {
return []};

})());

};
var beat_of = function (P, r, rhythm, v, q) {
const map___1_3 = r;
const map___1_4 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___1_3))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___1_3))) ? (map___1_3) : (squint_core.seq_to_map_for_destructuring(map___1_3)))) : (map___1_3));
const ids_5 = squint_core.get(map___1_4, "ids");
const lines_6 = squint_core.get(map___1_4, "lines");
const from_7 = (l.BEAT * q);
const lens_8 = p.lens(rhythm);
const begins_9 = squint_core.reduce((function (a, n) {
return squint_core.conj(a, (a.at(-1) + n));

}), [0], lens_8);
const chord_10 = squint_core.some((function (c) {
if ((squint_core.get(c, "id") === squint_core.nth(ids_5, q))) {
return c;
};

}), squint_core.get(P, "chords"));
return ({"q": q, "r": r, "v": v, "key": ((squint_core.truth_(squint_core.get(P, "keys"))) ? (squint_core.nth(squint_core.get(P, "keys"), q)) : (squint_core.get(P, "key"))), "unit": p.unit(r), "lines": lines_6, "ids": ids_5, "lens": lens_8, "k": squint_core.count(lens_8), "root": h.letter(squint_core.nth(squint_core.get(chord_10, "tones"), 0)), "rhythm": rhythm, "has": (function (s) {
return !(squint_core.get(chord_10, "letters")[squint_core.mod(s, 7)] == null);

}), "starts": squint_core.mapv((function (i) {
return p.part(r, from_7, i);

}), begins_9), "chords": squint_core.get(P, "chords"), "to": (from_7 + l.BEAT)});

};
var judged = function (B, steps, y, hits, others) {
const map___1_3 = B;
const map___1_4 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___1_3))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___1_3))) ? (map___1_3) : (squint_core.seq_to_map_for_destructuring(map___1_3)))) : (map___1_3));
const r_5 = squint_core.get(map___1_4, "r");
const v_6 = squint_core.get(map___1_4, "v");
const ids_7 = squint_core.get(map___1_4, "ids");
const chords_8 = squint_core.get(map___1_4, "chords");
const lines_9 = squint_core.get(map___1_4, "lines");
const to_10 = squint_core.get(map___1_4, "to");
const lens_11 = squint_core.get(map___1_4, "lens");
const k_12 = squint_core.get(map___1_4, "k");
const starts_13 = squint_core.get(map___1_4, "starts");
const unit_14 = squint_core.get(map___1_4, "unit");
const key_15 = squint_core.get(map___1_4, "key");
const has_16 = squint_core.get(map___1_4, "has");
const s_end_17 = l.step_of(squint_core.get(y, "midi"), squint_core.get(y, "fifths"));
const sounding_18 = (function (w, at) {
return note_at(squint_core.nth(lines_9, w), at);

});
const ns_19 = l.sung(squint_core.vec(squint_core.map_indexed((function (i, s) {
return ({"at": squint_core.nth(starts_13, i), "len": p.snap((unit_14 * squint_core.nth(lens_11, i))), "step": s});

}), steps)), ids_7, chords_8, key_15);
const all_20 = squint_core.conj(ns_19, ({"at": to_10, "midi": squint_core.get(y, "midi"), "fifths": squint_core.get(y, "fifths"), "step": s_end_17}));
if (squint_core.every_QMARK_((function (i) {
const a_21 = squint_core.nth(all_20, (i - 1));
const b_22 = squint_core.nth(all_20, i);
const semis_23 = Math.abs((squint_core.get(b_22, "midi") - squint_core.get(a_21, "midi")));
const d_24 = Math.abs((squint_core.get(b_22, "step") - squint_core.get(a_21, "step")));
const inner_25 = (i < k_12);
if (((!inner_25) || ((((squint_core.get(b_22, "midi") >= squint_core.nth(squint_core.nth(room, v_6), 0))) && ((squint_core.get(b_22, "midi") <= squint_core.nth(squint_core.nth(room, v_6), 1))))))) {
const and_28_29 = (() => {
const G__22_26 = d_24;
switch (G__22_26) {case 0:
return (semis_23 === 0);

break;
case 1:
if ((semis_23 === 1)) {
return true} else {
return (semis_23 === 2)};

break;
default:
return !(((semis_23 === 6)) || ((((semis_23 === 10)) || ((((semis_23 === 11)) || ((semis_23 > 12)))))))};

})();
if (squint_core.truth_(and_28_29)) {
if (squint_core.every_QMARK_((function (at) {
const o_30 = note_at(squint_core.nth(lines_9, 4, []), at);
const c_31 = note_at(squint_core.nth(lines_9, 0), at);
const and_34_35 = (((o_30 == null)) || ((((squint_core.get(o_30, "midi") == null)) || (((!inner_25) || ((() => {
const or_32_33 = has_16(squint_core.get(b_22, "step"));
if (squint_core.truth_(or_32_33)) {
return or_32_33} else {
if (!(squint_core.get(o_30, "at") === at)) {
return true} else {
return consonant_QMARK_(squint_core.get(b_22, "midi"), squint_core.get(o_30, "midi"))}};

})()))))));
if (squint_core.truth_(and_34_35)) {
if (!inner_25) {
return true} else {
if (squint_core.not(squint_core.get(c_31, "kind"))) {
return true} else {
if ((squint_core.get(c_31, "midi") > squint_core.get(b_22, "midi"))) {
const or_36_37 = has_16(squint_core.get(b_22, "step"));
if (squint_core.truth_(or_36_37)) {
return or_36_37} else {
if (!(squint_core.get(c_31, "at") === at)) {
return true} else {
return consonant_QMARK_(squint_core.get(b_22, "midi"), squint_core.get(c_31, "midi"))}};
} else {
return false}}}} else {
return and_34_35};

}), ((inner_25) ? (squint_core.mapv((function (j) {
return p.part(r_5, squint_core.get(b_22, "at"), j);

}), squint_core.range(1, squint_core.nth(lens_11, i)))) : ([])))) {
return squint_core.every_QMARK_((function (w) {
const o_38 = sounding_18(w, squint_core.get(b_22, "at"));
const before_39 = sounding_18(w, (squint_core.get(b_22, "at") - 0.25));
if ((o_38 == null)) {
return true} else {
if ((squint_core.get(o_38, "midi") == null)) {
return true} else {
const or_53_54 = (() => {
const and_40_41 = ((!inner_25) || ((((w === 4)) || ((((w < v_6)) ? ((squint_core.get(b_22, "midi") < squint_core.get(o_38, "midi"))) : ((squint_core.get(b_22, "midi") > squint_core.get(o_38, "midi"))))))));
if (squint_core.truth_(and_40_41)) {
const and_44_45 = ((!inner_25) || (((squint_core.not(squint_core.get(o_38, "kind"))) || (((!(squint_core.get(o_38, "at") === squint_core.get(b_22, "at"))) || ((() => {
const or_42_43 = has_16(l.step_of(squint_core.get(o_38, "midi"), squint_core.get(o_38, "fifths")));
if (squint_core.truth_(or_42_43)) {
return or_42_43} else {
return consonant_QMARK_(squint_core.get(b_22, "midi"), squint_core.get(o_38, "midi"))};

})()))))));
if (squint_core.truth_(and_44_45)) {
const and_50_51 = ((!inner_25) || (((squint_core.not(squint_core.get(o_38, "kind"))) || ((() => {
const or_46_47 = has_16(squint_core.get(b_22, "step"));
if (squint_core.truth_(or_46_47)) {
return or_46_47} else {
const or_48_49 = has_16(l.step_of(squint_core.get(o_38, "midi"), squint_core.get(o_38, "fifths")));
if (squint_core.truth_(or_48_49)) {
return or_48_49} else {
return consonant_QMARK_(squint_core.get(b_22, "midi"), squint_core.get(o_38, "midi"))};
};

})()))));
if (squint_core.truth_(and_50_51)) {
if ((before_39 == null)) {
return true} else {
if ((squint_core.get(before_39, "midi") == null)) {
return true} else {
if ((squint_core.get(before_39, "midi") === squint_core.get(o_38, "midi"))) {
return true} else {
if ((squint_core.get(a_21, "midi") === squint_core.get(b_22, "midi"))) {
return true} else {
const p_52 = pc_perfect(squint_core.get(a_21, "midi"), squint_core.get(before_39, "midi"));
if ((p_52 === -1)) {
return true} else {
return !(p_52 === pc_perfect(squint_core.get(b_22, "midi"), squint_core.get(o_38, "midi")))};
}}}}} else {
return and_50_51};
} else {
return and_44_45};
} else {
return and_40_41};

})();
if (squint_core.truth_(or_53_54)) {
return or_53_54} else {
if ((((w > 0)) && ((w < 4)))) {
if (squint_core.truth_(hits.includes(w))) {
} else {
hits.push(w)};
return true;
}};
}};

}), others)} else {
return false}} else {
return and_28_29};
} else {
return false};

}), squint_core.range(1, (k_12 + 1)))) {
return ns_19;
};

};
var figure_from = function (B, y, steps, moves, others, grace_QMARK_) {
const map___1_3 = B;
const map___1_4 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___1_3))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___1_3))) ? (map___1_3) : (squint_core.seq_to_map_for_destructuring(map___1_3)))) : (map___1_3));
const v_5 = squint_core.get(map___1_4, "v");
const q_6 = squint_core.get(map___1_4, "q");
const rhythm_7 = squint_core.get(map___1_4, "rhythm");
const has_8 = squint_core.get(map___1_4, "has");
const root_9 = squint_core.get(map___1_4, "root");
const unit_10 = squint_core.get(map___1_4, "unit");
const hits_11 = [];
const gs_12 = ((squint_core.truth_(grace_QMARK_)) ? (graces_of(squint_core.conj(steps, l.step_of(squint_core.get(y, "midi"), squint_core.get(y, "fifths"))), has_8, root_9)) : ([]));
const ns_13 = judged(B, steps, y, hits_11, others);
const late_14 = p.late_QMARK_(rhythm_7);
if (squint_core.truth_(((squint_core.truth_(ns_13)) ? (squint_core.every_QMARK_((function (g) {
if (!(squint_core.get(g, "kind") === "turn")) {
return true} else {
if ((Math.abs((squint_core.get(squint_core.nth(ns_13, squint_core.get(g, "at")), "midi") - squint_core.get(squint_core.nth(ns_13, (squint_core.get(g, "at") + 1)), "midi"))) > 2)) {
return (squint_core.get(squint_core.nth(ns_13, (squint_core.get(g, "at") - 1)), "midi") === squint_core.get(squint_core.nth(ns_13, (squint_core.get(g, "at") + 2), y), "midi"))} else {
return false}};

}), gs_12)) : (ns_13)))) {
return ({"beat": q_6, "late": late_14, "moves": moves, "voice": v_5, "hits": hits_11, "graces": gs_12, "id": `${v_5??''}${":"}${rhythm_7??''}${":"}${moves.join(" ")??''}`, "notes": ns_13, "rhythm": rhythm_7, "sounds": (() => {
const heard_15 = sounds_of(ns_13, has_8, squint_core.get(y, "midi"), unit_10);
if (squint_core.truth_(late_14)) {
(squint_core.get(heard_15, "struck")[0] = false)};
return heard_15;

})()});
};

};
var figures_of = function (P, r, Ms, rhythm, v, q, grace_QMARK_) {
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
const B_26 = beat_of(P, r, rhythm, v, q);
const map___24_27 = B_26;
const map___24_28 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___24_27))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___24_27))) ? (map___24_27) : (squint_core.seq_to_map_for_destructuring(map___24_27)))) : (map___24_27));
const k_29 = squint_core.get(map___24_28, "k");
const has_30 = squint_core.get(map___24_28, "has");
const late_31 = p.late_QMARK_(rhythm);
const spare_32 = (((((k_29 === 4)) && (squint_core.not(late_31)))) ? (1) : (0));
const s0_33 = l.step_of(squint_core.get(x_10, "midi"), squint_core.get(x_10, "fifths"));
const s_end_34 = l.step_of(squint_core.get(y_11, "midi"), squint_core.get(y_11, "fifths"));
const others_35 = squint_core.filterv((function (w) {
return !(w === v);

}), squint_core.range(squint_core.count(lines_6)));
const out_36 = [];
const second_QMARK__37 = (function (steps) {
const n_38 = squint_core.count(steps);
if (squint_core.truth_(grace_QMARK_)) {
if ((n_38 > 2)) {
if (squint_core.not(has_30(squint_core.nth(steps, (n_38 - 1))))) {
return squint_core.not(has_30(squint_core.nth(steps, (n_38 - 2))))} else {
return false}} else {
return false}} else {
return grace_QMARK_};

});
const go_39 = (function (steps, moves) {
const here_40 = steps.at(-1);
if ((squint_core.count(moves) === (k_29 - 1))) {
const moves_41 = squint_core.conj(moves, (s_end_34 - here_40));
const of_42 = ((squint_core.truth_(Ms)) ? (of_which(Ms, moves_41, late_31)) : (({"motive": -1, "kind": "free", "far": 0})));
if (squint_core.truth_(((squint_core.truth_(of_42)) ? ((() => {
const and_43_44 = ((squint_core.truth_(Ms)) ? (Ms) : ([1, 2].includes(Math.abs((s_end_34 - here_40)))));
if (squint_core.truth_(and_43_44)) {
const and_47_48 = (() => {
const or_45_46 = has_30(here_40);
if (squint_core.truth_(or_45_46)) {
return or_45_46} else {
return (Math.abs((s_end_34 - here_40)) === 1)};

})();
if (squint_core.truth_(and_47_48)) {
if (squint_core.not(second_QMARK__37(steps))) {
return true} else {
return (s_end_34 === steps.at(-3))}} else {
return and_47_48};
} else {
return and_43_44};

})()) : (of_42)))) {
const temp__23171__auto___49 = figure_from(B_26, y_11, steps, moves_41, others_35, grace_QMARK_);
if (squint_core.truth_(temp__23171__auto___49)) {
const f_50 = temp__23171__auto___49;
return out_36.push(squint_core.merge(f_50, ({"id": `${((squint_core.truth_(Ms)) ? ("") : ("~"))??''}${squint_core.get(f_50, "id")??''}`, "motive": squint_core.get(of_42, "motive"), "kind": squint_core.get(of_42, "kind"), "far": squint_core.get(of_42, "far")})));
};
};
} else {
for (let G__51 of squint_core.iterable(((squint_core.truth_(((squint_core.truth_(Ms)) ? ((squint_core.count(moves) < MOVES)) : (Ms)))) ? ((((k_29 > MOVES)) ? ([-3, -2, -1, 1, 2, 3]) : ([-5, -4, -3, -2, -1, 1, 2, 3, 4, 5]))) : ((((k_29 > MOVES)) ? ([-1, 1]) : ([-2, -1, 1, 2])))))) {
const d_52 = G__51;
const s_53 = (here_40 + d_52);
const step_QMARK__54 = (Math.abs(d_52) === 1);
const to_55 = squint_core.conj(moves, d_52);
if (squint_core.truth_((() => {
const and_60_61 = (() => {
const or_56_57 = has_30(here_40);
if (squint_core.truth_(or_56_57)) {
return or_56_57} else {
if (step_QMARK__54) {
return step_QMARK__54} else {
if (squint_core.truth_(grace_QMARK_)) {
if ((squint_core.count(steps) > 1)) {
const and_58_59 = has_30(steps.at(-2));
if (squint_core.truth_(and_58_59)) {
if ((Math.abs(moves.at(-1)) === 1)) {
if ((d_52 === (-2 * moves.at(-1)))) {
return squint_core.not(has_30(s_53))} else {
return false}} else {
return false}} else {
return and_58_59};
} else {
return false}} else {
return grace_QMARK_}}};

})();
if (squint_core.truth_(and_60_61)) {
if (((squint_core.not(second_QMARK__37(steps))) || ((s_53 === steps.at(-3))))) {
const and_70_71 = (() => {
const or_62_63 = has_30(s_53);
if (squint_core.truth_(or_62_63)) {
return or_62_63} else {
const and_64_65 = ((step_QMARK__54) ? (step_QMARK__54) : (((squint_core.truth_(grace_QMARK_)) ? ((k_29 <= MOVES)) : (grace_QMARK_))));
if (squint_core.truth_(and_64_65)) {
const and_68_69 = (() => {
const or_66_67 = has_30(here_40);
if (squint_core.truth_(or_66_67)) {
return or_66_67} else {
return !step_QMARK__54};

})();
if (squint_core.truth_(and_68_69)) {
return squint_core.not(((squint_core.truth_(late_31)) ? ((squint_core.count(moves) === 0)) : (late_31)))} else {
return and_68_69};
} else {
return and_64_65};
};

})();
if (squint_core.truth_(and_70_71)) {
if ((Ms == null)) {
return true} else {
return squint_core.some((function (M) {
if ((off(M, to_55, 1, late_31) <= spare_32)) {
return true} else {
return (off(M, to_55, -1, late_31) <= spare_32)};

}), Ms)}} else {
return and_70_71};
} else {
return false}} else {
return and_60_61};

})())) {
go_39(squint_core.conj(steps, s_53), to_55)}
}
return null};

});
go_39([s0_33], []);
return out_36;
};

};
var proper_QMARK_ = function (B, steps, grace_QMARK_) {
const map___1_3 = B;
const map___1_4 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___1_3))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___1_3))) ? (map___1_3) : (squint_core.seq_to_map_for_destructuring(map___1_3)))) : (map___1_3));
const has_5 = squint_core.get(map___1_4, "has");
const rhythm_6 = squint_core.get(map___1_4, "rhythm");
const k_7 = squint_core.get(map___1_4, "k");
const late_8 = p.late_QMARK_(rhythm_6);
const n_9 = (squint_core.count(steps) - 1);
const move_10 = (function (i) {
return (squint_core.nth(steps, (i + 1)) - squint_core.nth(steps, i));

});
let i_11 = ((squint_core.truth_(late_8)) ? (1) : (0));
while(true){
if ((i_11 >= n_9)) {
return true} else {
if (squint_core.truth_(has_5(squint_core.nth(steps, i_11)))) {
let G__12 = (i_11 + 1);
i_11 = G__12;
continue;
} else {
if ((i_11 === ((squint_core.truth_(late_8)) ? (1) : (0)))) {
return false} else {
const in$_13 = move_10((i_11 - 1));
const to_14 = move_10(i_11);
const small_15 = (Math.abs(in$_13) === 1);
const next_QMARK__16 = ((((i_11 + 1) === n_9)) || (has_5(squint_core.nth(steps, (i_11 + 1)))));
if (squint_core.truth_(((small_15) ? ((((Math.abs(to_14) === 1)) && (((squint_core.truth_(next_QMARK__16)) ? (next_QMARK__16) : ((in$_13 === to_14)))))) : (small_15)))) {
let G__17 = (i_11 + 1);
i_11 = G__17;
continue;
} else {
if (squint_core.truth_(((squint_core.truth_(grace_QMARK_)) ? (((small_15) ? ((((to_14 === (-2 * in$_13))) && (((((i_11 + 1) < n_9)) && ((move_10((i_11 + 1)) === in$_13)))))) : (small_15))) : (grace_QMARK_)))) {
let G__18 = (i_11 + 2);
i_11 = G__18;
continue;
} else {
if (squint_core.truth_(((squint_core.truth_(grace_QMARK_)) ? ((((k_7 <= MOVES)) && (((!small_15) && ((((Math.abs(to_14) === 1)) && (((squint_core.truth_(next_QMARK__16)) ? (has_5(squint_core.nth(steps, (i_11 - 1)))) : (next_QMARK__16))))))))) : (grace_QMARK_)))) {
let G__19 = (i_11 + 1);
i_11 = G__19;
continue;
} else {
return false}}};
}}};
;break;
}
;

};
var leader = function (P, r, q) {
const temp__23171__auto___1 = squint_core.nth((() => {
const or_2_3 = squint_core.get(r, "lead");
if (squint_core.truth_(or_2_3)) {
return or_2_3} else {
return []};

})(), q, null);
if (squint_core.truth_(temp__23171__auto___1)) {
const x_4 = temp__23171__auto___1;
const v_5 = squint_core.get(x_4, "voice");
const line_6 = squint_core.nth(squint_core.get(r, "lines"), v_5);
const from_7 = (l.BEAT * q);
const a_8 = note_at(line_6, from_7);
const y_9 = note_at(line_6, (from_7 + l.BEAT));
if (squint_core.truth_(((squint_core.truth_(a_8)) ? (((squint_core.truth_(y_9)) ? (((!(squint_core.get(a_8, "midi") == null)) && (((!(squint_core.get(y_9, "midi") == null)) && ((((squint_core.get(a_8, "kind") == null)) && (((squint_core.not((() => {
const and_10_11 = squint_core.get(y_9, "kind");
if (squint_core.truth_(and_10_11)) {
return squint_core.get(y_9, "tie")} else {
return and_10_11};

})())) && ((p.ends(a_8) >= (from_7 + l.BEAT))))))))))) : (y_9))) : (a_8)))) {
const B_12 = beat_of(P, r, squint_core.get(x_4, "rhythm"), v_5, q);
const s0_13 = l.step_of(squint_core.get(a_8, "midi"), squint_core.get(a_8, "fifths"));
const steps_14 = squint_core.reduce((function (out, d) {
return squint_core.conj(out, (out.at(-1) + d));

}), [s0_13], squint_core.get(x_4, "moves"));
if (squint_core.truth_((((steps_14.at(-1) === l.step_of(squint_core.get(y_9, "midi"), squint_core.get(y_9, "fifths")))) && ((() => {
const and_15_16 = squint_core.get(B_12, "has")(s0_13);
if (squint_core.truth_(and_15_16)) {
return proper_QMARK_(B_12, steps_14, true)} else {
return and_15_16};

})())))) {
const temp__23171__auto___17 = figure_from(B_12, y_9, steps_14.slice(0, -1), squint_core.get(x_4, "moves"), squint_core.filterv((function (w) {
return !(w === v_5);

}), squint_core.range(squint_core.count(squint_core.get(r, "lines")))), true);
if (squint_core.truth_(temp__23171__auto___17)) {
const f_18 = temp__23171__auto___17;
return squint_core.assoc(f_18, "motive", squint_core.get(x_4, "figure"), "kind", "figure", "far", 0);
};
};
};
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
var with_leader = function (f, r, figs) {
return squint_core.mapv((function (x) {
return led(r, x);

}), ((squint_core.truth_(f)) ? (squint_core.into([f], squint_core.filterv((function (x) {
return !(squint_core.get(x, "id") === squint_core.get(f, "id"));

}), figs))) : (figs)));

};
var stock = function (P, r, from, to, grace_QMARK_) {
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
return with_leader(leader(P, r, q), r, squint_core.mapcat((function (v) {
return squint_core.vec(squint_core.mapcat((function (rh) {
return figures_of(P, r, Ms_1, rh, v, q, grace_QMARK_);

}), rhythms_for(Ms_1, r))).concat(squint_core.vec(squint_core.mapcat((function (rh) {
return figures_of(P, r, null, rh, v, q, grace_QMARK_);

}), free_2)));

}), [1, 2, 3]))};

}), squint_core.range(squint_core.get(P, "T")));

};
var fit = function (Ms, used, all) {
const figs_1 = squint_core.filterv((function (f) {
return squint_core.not(["free", "figure"].includes(squint_core.get(f, "kind")));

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

}), plain(S));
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
return squint_core.not(["free", "figure"].includes(squint_core.get(g_29, "kind")))} else {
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
var HOME = 0.15;
var home_QMARK_ = function (f) {
if ((squint_core.count(squint_core.get(f, "moves")) > 0)) {
return (squint_core.reduce(squint_core._PLUS_, 0, squint_core.get(f, "moves")) === 0)} else {
return false};

};
var world = function (P, r, pins, how) {
const home_1 = ((squint_core.truth_(squint_core.get(how, "home"))) ? ((((squint_core.get(how, "home") === true)) ? (HOME) : (squint_core.get(how, "home")))) : (null));
const Ms_2 = motives(P);
const pins_3 = ((squint_core.truth_(pins)) ? (pins) : (({})));
const used_4 = (() => {
const or_5_6 = squint_core.get(how, "motives");
if (squint_core.truth_(or_5_6)) {
return or_5_6} else {
return squint_core.vec(squint_core.range(squint_core.count(Ms_2)))};

})();
const manner_7 = manner_of(r, how);
const names_8 = rhythms_for(Ms_2, r);
const linking_9 = links_in(r, ((squint_core.truth_(squint_core.get(manner_7, "own"))) ? (squint_core.filterv((function (x) {
return squint_core.get(squint_core.get(manner_7, "rhythms"), x);

}), p.ids(r))) : (null)));
const parts_10 = squint_core.range(p.per(r));
const stuck_11 = `${"x".repeat((p.per(r) - 1))??''}-`;
const counter_12 = squint_core.get(how, "counter");
const side_13 = squint_core.get(how, "side");
const linked_14 = (() => {
const or_15_16 = squint_core.get(how, "links");
if (squint_core.truth_(or_15_16)) {
return or_15_16} else {
if ((squint_core.get(how, "links") === 0)) {
return 0} else {
return links}};

})();
const amount_17 = (() => {
const or_18_19 = squint_core.get(how, "graces");
if (squint_core.truth_(or_18_19)) {
return or_18_19} else {
return "none"};

})();
const with_graces_20 = (squint_core.get(grace_amounts, amount_17) > 0);
const all_of_21 = (() => {
const or_22_23 = squint_core.get(how, "stock");
if (squint_core.truth_(or_22_23)) {
return or_22_23} else {
return stock(P, r, null, null, with_graces_20)};

})();
const S_24 = ((with_graces_20) ? (all_of_21) : (plain(all_of_21)));
const led_25 = (function (f) {
return (grace_led(f) * (((squint_core.get(how, "lines") === false)) ? (1) : (squint_core.get(f, "led"))));

});
const none_26 = (function (q, w) {
return ({"id": "none", "voice": 0, "beat": q, "kind": "none", "moves": [], "notes": [], "weight": w, "told": ({"voice": 0, "says": ""})});

});
const told_27 = (function (f, g) {
const free_28 = (squint_core.get(f, "kind") === "free");
return ({"voice": squint_core.get(f, "voice"), "rhythm": squint_core.get(f, "rhythm"), "with": ((squint_core.truth_(g)) ? (squint_core.get(g, "voice")) : (0)), "late": ((squint_core.truth_(squint_core.get(f, "late"))) ? (squint_core.get(f, "voice")) : (((squint_core.truth_(((squint_core.truth_(g)) ? (squint_core.get(g, "late")) : (g)))) ? (squint_core.get(g, "voice")) : (0)))), "free": free_28, "says": `${squint_core.get(f, "voice")??''}${" "}${shape_id(f)??''}${((squint_core.truth_(g)) ? (`${" + "}${squint_core.get(g, "voice")??''}${" "}${shape_id(g)??''}`) : (""))??''}`});

});
const joined_29 = (function (f, g, weight) {
return squint_core.assoc(f, "id", `${squint_core.get(f, "id")??''}${"+"}${squint_core.get(g, "id")??''}`, "with", g, "weight", weight, "told", told_27(f, g));

});
const shared_30 = (function (figs) {
const mine_31 = squint_core.mapv((function (i) {
return squint_core.nth(Ms_2, i);

}), used_4);
return squint_core.vec(squint_core.mapcat((function (v) {
return squint_core.mapcat((function (rh) {
const fs_32 = squint_core.filterv((function (f) {
if ((squint_core.get(f, "voice") === v)) {
return (squint_core.get(f, "rhythm") === rh)} else {
return false};

}), figs);
if (squint_core.empty_QMARK_(fs_32)) {
return []} else {
const ws_33 = weighed(mine_31, squint_core.mapv((function (f) {
return squint_core.assoc(f, "motive", used_4.indexOf(squint_core.get(f, "motive")));

}), fs_32));
const all_34 = squint_core.reduce(squint_core._PLUS_, 0, squint_core.map((function (f) {
return (led_25(f) * squint_core.get(f, "weight"));

}), ws_33));
return squint_core.mapv((function (f) {
return squint_core.assoc(f, "motive", squint_core.nth(used_4, squint_core.get(f, "motive")), "told", told_27(f, null), "weight", ((squint_core.nth(in_voice, v) * squint_core.get(squint_core.get(manner_7, "rhythms"), rh) * led_25(f) * squint_core.get(f, "weight")) / Math.pow(all_34, EASE)));

}), ws_33);
};

}), squint_core.filterv((function (x) {
return squint_core.get(squint_core.get(manner_7, "rhythms"), x);

}), names_8));

}), [1, 2, 3]));

});
const pairs_of_35 = (function (figs, gs) {
const quiet_36 = (function (g) {
return (led_25(g) * Math.pow(2, (-(squint_core.reduce(squint_core._PLUS_, 0, squint_core.map((function (d) {
return squint_core.max(0, (Math.abs(d) - 1));

}), squint_core.get(g, "moves")))))));

});
const sums_37 = [0, 0, 0, 0];
const out_38 = [];
for (let G__39 of squint_core.iterable(gs)) {
const g_40 = G__39;
(sums_37[squint_core.get(g_40, "voice")] = (squint_core.nth(sums_37, squint_core.get(g_40, "voice")) + quiet_36(g_40)))
};
for (let G__41 of squint_core.iterable(shared_30(figs))) {
const f_42 = G__41;
for (let G__43 of squint_core.iterable(gs)) {
const g_44 = G__43;
if (squint_core.truth_((((((side_13 == null)) || (((side_13 === "under") === (squint_core.get(f_42, "voice") < squint_core.get(g_44, "voice")))))) && (((squint_core.not((() => {
const and_45_46 = squint_core.get(f_42, "late");
if (squint_core.truth_(and_45_46)) {
return squint_core.get(g_44, "late")} else {
return and_45_46};

})())) && (pair_QMARK_(f_42, g_44))))))) {
const x_47 = squint_core.get(squint_core.get(f_42, "sounds"), "midi");
const y_48 = squint_core.get(squint_core.get(g_44, "sounds"), "midi");
const sweet_49 = squint_core.count(squint_core.filterv((function (i) {
return [3, 4, 8, 9].includes(squint_core.mod(Math.abs((x_47[i] - y_48[i])), 12));

}), parts_10));
out_38.push(joined_29(f_42, g_44, (squint_core.get(f_42, "weight") * rhythm_with(squint_core.get(f_42, "rhythm"), squint_core.get(g_44, "rhythm")) * squint_core.nth(in_voice, squint_core.get(g_44, "voice")) * (quiet_36(g_44) / squint_core.nth(sums_37, squint_core.get(g_44, "voice"))) * (sweet_49 + 1))))}
}
};
return out_38;

});
const links_of_50 = (function (all) {
const free_51 = squint_core.filterv((function (f) {
return (squint_core.get(f, "kind") === "free");

}), all);
const quiet_52 = (function (g) {
return (led_25(g) * Math.pow(2, (-(squint_core.reduce(squint_core._PLUS_, 0, squint_core.map((function (d) {
return (Math.abs(d) - 1);

}), squint_core.get(g, "moves")))))));

});
const out_53 = [];
const sums_54 = ({});
for (let G__55 of squint_core.iterable(free_51)) {
const f_56 = G__55;
for (let G__57 of squint_core.iterable(free_51)) {
const g_58 = G__57;
if (squint_core.truth_((((squint_core.get(f_56, "voice") < squint_core.get(g_58, "voice"))) && ((() => {
const and_59_60 = squint_core.get(linking_9, linked_as(f_56, g_58));
if (squint_core.truth_(and_59_60)) {
if (squint_core.every_QMARK_((function (i) {
const or_61_62 = squint_core.get(squint_core.get(f_56, "sounds"), "struck")[i];
if (squint_core.truth_(or_61_62)) {
return or_61_62} else {
return squint_core.get(squint_core.get(g_58, "sounds"), "struck")[i]};

}), parts_10)) {
return pair_QMARK_(f_56, g_58)} else {
return false}} else {
return and_59_60};

})())))) {
const x_63 = squint_core.get(squint_core.get(f_56, "sounds"), "midi");
const y_64 = squint_core.get(squint_core.get(g_58, "sounds"), "midi");
const sweet_65 = squint_core.count(squint_core.filterv((function (i) {
return [3, 4, 8, 9].includes(squint_core.mod((x_63[i] - y_64[i]), 12));

}), parts_10));
out_53.push(joined_29(f_56, g_58, (squint_core.nth(in_voice, squint_core.get(f_56, "voice")) * squint_core.nth(in_voice, squint_core.get(g_58, "voice")) * quiet_52(f_56) * quiet_52(g_58) * (sweet_65 + 1))))}
}
};
for (let G__66 of squint_core.iterable(out_53)) {
const x_67 = G__66;
const k_68 = linked_as(x_67, squint_core.get(x_67, "with"));
(sums_54[k_68] = ((() => {
const or_69_70 = sums_54[k_68];
if (squint_core.truth_(or_69_70)) {
return or_69_70} else {
return 0};

})() + squint_core.get(x_67, "weight")))
};
return squint_core.mapv((function (x) {
const k_71 = linked_as(x, squint_core.get(x, "with"));
return squint_core.assoc(x, "weight", ((squint_core.get(linking_9, k_71) * squint_core.get(x, "weight")) / sums_54[k_71]));

}), out_53);

});
const total_72 = (function (xs) {
return squint_core.reduce((function (a, x) {
return (a + squint_core.get(x, "weight"));

}), 0, xs);

});
const scaled_to_73 = (function (xs, t) {
const s_74 = total_72(xs);
return squint_core.mapv((function (x) {
return squint_core.assoc(x, "weight", ((t * squint_core.get(x, "weight")) / s_74));

}), xs);

});
const heard_together_75 = (function (q, figs) {
const ends_76 = (() => {
const or_77_78 = squint_core.get(manner_7, "ends");
if (squint_core.truth_(or_77_78)) {
return or_77_78} else {
return ({})};

})();
const weighs_79 = (function (f) {
const t_80 = together(r, q, f);
if ((t_80 === stuck_11)) {
const or_81_82 = squint_core.get(ends_76, "stuck");
if (squint_core.truth_(or_81_82)) {
return or_81_82} else {
return 1};
} else {
if (squint_core.truth_(((squint_core.truth_(counter_12)) ? (t_80.endsWith("-")) : (counter_12)))) {
const or_83_84 = squint_core.get(ends_76, "empty");
if (squint_core.truth_(or_83_84)) {
return or_83_84} else {
return 1};
} else {
return 1}};

});
if (squint_core.truth_((() => {
const and_85_86 = squint_core.seq(figs);
if (squint_core.truth_(and_85_86)) {
return !(squint_core.get(how, "together") === false)} else {
return and_85_86};

})())) {
return scaled_to_73(squint_core.mapv((function (f) {
return squint_core.assoc(f, "weight", (weighs_79(f) * squint_core.get(f, "weight")));

}), figs), 1)} else {
return figs};

});
const led_by_87 = (function (q, x, all) {
const quiet_88 = (function (g) {
return (led_25(g) * Math.pow(2, (-(squint_core.reduce(squint_core._PLUS_, 0, squint_core.map((function (d) {
return squint_core.max(0, (Math.abs(d) - 1));

}), squint_core.get(g, "moves")))))));

});
const a_89 = squint_core.get(squint_core.get(x, "sounds"), "midi");
const had_90 = (new Set());
const all_91 = squint_core.filterv((function (g) {
if (squint_core.truth_(had_90.has(squint_core.get(g, "id")))) {
return null} else {
had_90.add(squint_core.get(g, "id"));
return true;
};

}), all);
const two_92 = ((squint_core.not(counter_12)) ? ([]) : (squint_core.vec(squint_core.keep((function (g) {
if (squint_core.truth_(((!(squint_core.get(g, "voice") === squint_core.get(x, "voice"))) && ((() => {
const and_93_94 = squint_core.get(squint_core.get(manner_7, "rhythms"), squint_core.get(g, "rhythm"));
if (squint_core.truth_(and_93_94)) {
if (squint_core.not((() => {
const and_95_96 = squint_core.get(x, "late");
if (squint_core.truth_(and_95_96)) {
return squint_core.get(g, "late")} else {
return and_95_96};

})())) {
return pair_QMARK_(x, g)} else {
return false}} else {
return and_93_94};

})())))) {
const b_97 = squint_core.get(squint_core.get(g, "sounds"), "midi");
const sweet_98 = squint_core.count(squint_core.filterv((function (i) {
return [3, 4, 8, 9].includes(squint_core.mod(Math.abs((a_89[i] - b_97[i])), 12));

}), parts_10));
return joined_29(x, g, (squint_core.nth(in_voice, squint_core.get(g, "voice")) * quiet_88(g) * (sweet_98 + 1) * (((shape_id(g) === counter_12)) ? (3) : (1))));
};

}), all_91))));
const sums_99 = squint_core.reduce((function (acc, y) {
const k_100 = squint_core.get(squint_core.get(y, "with"), "rhythm");
(acc[k_100] = ((() => {
const or_101_102 = acc[k_100];
if (squint_core.truth_(or_101_102)) {
return or_101_102} else {
return 0};

})() + squint_core.get(y, "weight")));
return acc;

}), ({}), two_92);
const two_103 = squint_core.mapv((function (y) {
const k_104 = squint_core.get(squint_core.get(y, "with"), "rhythm");
return squint_core.assoc(y, "weight", ((rhythm_with(squint_core.get(x, "rhythm"), k_104) * squint_core.get(squint_core.get(manner_7, "rhythms"), k_104) * squint_core.get(y, "weight")) / sums_99[k_104]));

}), two_92);
const one_105 = ((((squint_core.empty_QMARK_(squint_core.get(x, "hits"))) && (squint_core.not((() => {
const and_106_107 = squint_core.get(x, "late");
if (squint_core.truth_(and_106_107)) {
return squint_core.not(heard_on_QMARK_(r, q, squint_core.get(x, "voice")))} else {
return and_106_107};

})())))) ? ([squint_core.assoc(x, "weight", 1, "told", told_27(x, null))]) : ([]));
return heard_together_75(q, ((squint_core.empty_QMARK_(two_103)) ? (one_105) : (((squint_core.empty_QMARK_(one_105)) ? (scaled_to_73(two_103, 1)) : (scaled_to_73(two_103, squint_core.get(answered, "beats")).concat(scaled_to_73(one_105, (1 - squint_core.get(answered, "beats")))))))));

});
const pinned_108 = (function (q, pin) {
if ((pin === "none")) {
return none_26(q, 1)} else {
const vec___109_112 = pin.split("+");
const a_113 = squint_core.nth(vec___109_112, 0, null);
const b_114 = squint_core.nth(vec___109_112, 1, null);
const get_it_115 = (function (id) {
return squint_core.some((function (f) {
if ((squint_core.get(f, "id") === id)) {
return f;
};

}), squint_core.nth(all_of_21, q));

});
const f_116 = get_it_115(a_113);
const g_117 = ((squint_core.truth_(b_114)) ? (get_it_115(b_114)) : (null));
if (squint_core.truth_(((squint_core.truth_(f_116)) ? (((squint_core.truth_(g_117)) ? (pair_QMARK_(f_116, g_117)) : (g_117))) : (f_116)))) {
return joined_29(f_116, g_117, 1)} else {
if (squint_core.truth_(((squint_core.truth_(f_116)) ? (((squint_core.not(b_114)) && (squint_core.empty_QMARK_(squint_core.get(f_116, "hits"))))) : (f_116)))) {
return squint_core.assoc(f_116, "weight", 1, "told", told_27(f_116, null))} else {
return null}};
};

});
const options_118 = (function (q, all) {
const figs_119 = ((squint_core.truth_(squint_core.seq(used_4))) ? (fit(Ms_2, used_4, all)) : ([]));
const one_120 = shared_30(squint_core.filterv((function (f) {
if (squint_core.empty_QMARK_(squint_core.get(f, "hits"))) {
return squint_core.not(squint_core.get(f, "late"))} else {
return false};

}), figs_119));
const of_motives_121 = ((squint_core.truth_(counter_12)) ? (pairs_of_35(figs_119, squint_core.filterv((function (g) {
if ((shape_id(g) === counter_12)) {
return squint_core.not(["free", "figure"].includes(squint_core.get(g, "kind")))} else {
return false};

}), all))) : ([]));
const free_122 = ((squint_core.truth_(((squint_core.truth_(counter_12)) ? ((linked_14 > 0)) : (counter_12)))) ? (links_of_50(all)) : ([]));
const two_123 = ((squint_core.empty_QMARK_(free_122)) ? (of_motives_121) : (((squint_core.empty_QMARK_(of_motives_121)) ? (free_122) : (scaled_to_73(of_motives_121, (1 - linked_14)).concat(scaled_to_73(free_122, linked_14))))));
const figs_124 = ((squint_core.empty_QMARK_(two_123)) ? (((squint_core.truth_(squint_core.seq(one_120))) ? (scaled_to_73(one_120, 1)) : ([]))) : (((squint_core.empty_QMARK_(one_120)) ? (scaled_to_73(two_123, 1)) : (scaled_to_73(two_123, squint_core.get(answered, "beats")).concat(scaled_to_73(one_120, (1 - squint_core.get(answered, "beats"))))))));
const figs_125 = heard_together_75(q, figs_124);
return figs_125;

});
const graced_126 = (function (figs, all) {
const by_127 = ({});
const times_128 = squint_core.get(grace_amounts, amount_17);
for (let G__129 of squint_core.iterable(figs)) {
const f_130 = G__129;
const temp__23171__auto___131 = grace_of(f_130);
if (squint_core.truth_(temp__23171__auto___131)) {
const g_132 = temp__23171__auto___131;
const k_133 = `${(((squint_core.get(g_132, "voice") === 3)) ? ("bass") : ("inner"))??''}${" "}${squint_core.get(squint_core.nth(squint_core.get(g_132, "graces"), 0), "kind")??''}`;
(() => {
const or_134_135 = by_127[k_133];
if (squint_core.truth_(or_134_135)) {
return or_134_135} else {
return (by_127[k_133] = [])};

})().push(f_130)}
};
return squint_core.vec(squint_core.mapcat((function (p__23) {
const vec___136_139 = p__23;
const k_140 = squint_core.nth(vec___136_139, 0, null);
const fs_141 = squint_core.nth(vec___136_139, 1, null);
const vec___142_145 = k_140.split(" ");
const part_146 = squint_core.nth(vec___142_145, 0, null);
const kind_147 = squint_core.nth(vec___142_145, 1, null);
return scaled_to_73(fs_141, (all * times_128 * squint_core.get(squint_core.get(graces, part_146), kind_147) * squint_core.apply(squint_core.max, squint_core.mapv((function (f) {
return squint_core.min(1, led_25(grace_of(f)));

}), fs_141))));

}), Object.entries(by_127)));

});
const beats_148 = squint_core.mapv((function (q) {
const pin_149 = pins_3[q];
const fixed_150 = ((squint_core.truth_(pin_149)) ? (pinned_108(q, pin_149)) : (null));
if (squint_core.truth_(fixed_150)) {
return [fixed_150]} else {
const plain_ones_151 = options_118(q, ((with_graces_20) ? (squint_core.filterv((function (f) {
return squint_core.empty_QMARK_(squint_core.get(f, "graces"));

}), squint_core.nth(S_24, q))) : (squint_core.nth(S_24, q))));
const x_152 = squint_core.some((function (f) {
if ((squint_core.get(f, "kind") === "figure")) {
return f;
};

}), squint_core.nth(all_of_21, q));
const lead_153 = ((squint_core.truth_(x_152)) ? (led_by_87(q, x_152, squint_core.nth(S_24, q))) : ([]));
const figs_154 = ((with_graces_20) ? (plain_ones_151.concat(graced_126(options_118(q, squint_core.nth(S_24, q)), ((squint_core.truth_(squint_core.seq(plain_ones_151))) ? (1) : (0.0001))))) : (plain_ones_151));
const s_155 = ((squint_core.truth_(squint_core.seq(lead_153))) ? (0.000001) : (squint_core.get(manner_7, "still")));
const figs_156 = ((squint_core.truth_(squint_core.seq(lead_153))) ? (lead_153.concat(((squint_core.truth_(squint_core.seq(figs_154))) ? (scaled_to_73(figs_154, 0.000001)) : ([])))) : (figs_154));
const weighs_157 = pass.weigher(P, r, q, squint_core.get(how, "passing"), squint_core.get(how, "passes"));
const figs_158 = ((squint_core.truth_(weighs_157)) ? (squint_core.mapv((function (f) {
return squint_core.assoc(f, "weight", (weighs_157(f) * squint_core.get(f, "weight")));

}), figs_156)) : (figs_156));
const figs_159 = ((squint_core.truth_(home_1)) ? (squint_core.mapv((function (f) {
return squint_core.assoc(f, "weight", (((squint_core.truth_(home_QMARK_(f))) ? (home_1) : (1)) * ((squint_core.truth_((() => {
const and_160_161 = squint_core.get(f, "with");
if (squint_core.truth_(and_160_161)) {
return home_QMARK_(squint_core.get(f, "with"))} else {
return and_160_161};

})())) ? (home_1) : (1)) * squint_core.get(f, "weight")));

}), figs_158)) : (figs_158));
return figs_159.concat([none_26(q, ((squint_core.truth_(squint_core.seq(figs_159))) ? (squint_core.max(((squint_core.truth_(squint_core.seq(lead_153))) ? (0.000001) : (0.0001)), (s_155 / (1 - s_155)))) : (1)))]);
};

}), squint_core.range(squint_core.get(P, "T")));
const keeps_162 = squint_core.get(manner_7, "keeps");
const again_163 = (function (much, a, b, share) {
return ((1 - much) + (((a === b)) ? ((much / share(b))) : (0)));

});
const turn_164 = (function (x, y) {
if ((((squint_core.get(x, "voice") === 0)) || ((squint_core.get(y, "voice") === 0)))) {
return 1} else {
return ((((squint_core.get(x, "says") === squint_core.get(y, "says"))) ? (again_the_same) : (1)) * (((((squint_core.get(x, "late") > 0)) && ((squint_core.get(x, "late") === squint_core.get(y, "late"))))) ? (late_again) : (1)) * ((squint_core.truth_((() => {
const or_165_166 = squint_core.get(x, "free");
if (squint_core.truth_(or_165_166)) {
return or_165_166} else {
return squint_core.get(y, "free")};

})())) ? (0.6) : ((() => {
const v_167 = squint_core.get(x, "voice");
const w_168 = squint_core.get(x, "with");
const v2_169 = squint_core.get(y, "voice");
const w2_170 = squint_core.get(y, "with");
return (again_163((((((w_168 > 0)) && ((w2_170 > 0)))) ? (both_go_on) : (goes_on)), v_167, v2_169, (function (v) {
return squint_core.nth(in_voice, v);

})) * again_163(keeps_162, squint_core.get(x, "rhythm"), squint_core.get(y, "rhythm"), (function (rh) {
const or_171_172 = squint_core.get(squint_core.get(manner_7, "rhythms"), rh);
if (squint_core.truth_(or_171_172)) {
return or_171_172} else {
return 1};

})) * (((((w_168 === 0)) || ((w2_170 === 0)))) ? (1) : ((((v_167 === v2_169)) ? ((((w_168 === w2_170)) ? (1.7) : (0.3))) : ((((v2_169 === w_168)) ? ((((w2_170 === v_167)) ? (3) : (0.3))) : (0.5)))))));

})())))};

});
const groups_173 = squint_core.mapv((function (fs) {
const by_174 = (new Map());
for (let G__175 of squint_core.iterable(fs)) {
const f_176 = G__175;
const k_177 = squint_core.get(squint_core.get(f_176, "told"), "says");
const g_178 = by_174.get(k_177);
if (squint_core.truth_(g_178)) {
(g_178["weight"] = (squint_core.get(g_178, "weight") + squint_core.get(f_176, "weight")));
squint_core.get(g_178, "figures").push(f_176)} else {
by_174.set(k_177, ({"told": squint_core.get(f_176, "told"), "weight": squint_core.get(f_176, "weight"), "figures": [f_176]}))}
};
return squint_core.vec(by_174.values());

}), beats_148);
const n_179 = squint_core.count(beats_148);
const scaled_180 = (function (xs) {
const s_181 = squint_core.reduce(squint_core._PLUS_, 0, xs);
return squint_core.mapv((function (x) {
return (x / s_181);

}), xs);

});
const ones_182 = (function (gs) {
return squint_core.mapv((function (_) {
return 1;

}), gs);

});
const facing_183 = squint_core.mapv((function (q) {
return squint_core.mapv((function (a) {
return squint_core.mapv((function (b) {
return turn_164(squint_core.get(a, "told"), squint_core.get(b, "told"));

}), squint_core.nth(groups_173, (q + 1)));

}), squint_core.nth(groups_173, q));

}), squint_core.range((n_179 - 1)));
const sum_over_184 = (function (k, f) {
let i_185 = 0;
let s_186 = 0;
while(true){
if ((i_185 === k)) {
return s_186} else {
let G__187 = (i_185 + 1);
let G__188 = (s_186 + f(i_185));
i_185 = G__187;
s_186 = G__188;
continue;
};
;break;
}
;

});
const after_189 = (() => {
let q_190 = (n_179 - 2);
let acc_191 = [ones_182(squint_core.nth(groups_173, (n_179 - 1)))];
while(true){
if ((q_190 < 0)) {
return acc_191} else {
const next_192 = squint_core.nth(groups_173, (q_190 + 1));
const then_193 = squint_core.nth(acc_191, 0);
const k_194 = squint_core.count(next_192);
let G__195 = (q_190 - 1);
let G__196 = squint_core.into([scaled_180(squint_core.mapv((function (row) {
return sum_over_184(k_194, (function (i) {
return (row[i] * squint_core.get(next_192[i], "weight") * then_193[i]);

}));

}), squint_core.nth(facing_183, q_190)))], acc_191);
q_190 = G__195;
acc_191 = G__196;
continue;
};
;break;
}

})();
const before_197 = (() => {
let q_198 = 1;
let acc_199 = [ones_182(squint_core.nth(groups_173, 0))];
while(true){
if ((q_198 === n_179)) {
return acc_199} else {
const past_200 = squint_core.nth(groups_173, (q_198 - 1));
const then_201 = squint_core.nth(acc_199, (q_198 - 1));
const rows_202 = squint_core.nth(facing_183, (q_198 - 1));
const k_203 = squint_core.count(past_200);
let G__204 = (q_198 + 1);
let G__205 = squint_core.conj(acc_199, scaled_180(squint_core.mapv((function (j) {
return sum_over_184(k_203, (function (i) {
return (rows_202[i][j] * squint_core.get(past_200[i], "weight") * then_201[i]);

}));

}), squint_core.range(squint_core.count(squint_core.nth(groups_173, q_198))))));
q_198 = G__204;
acc_199 = G__205;
continue;
};
;break;
}

})();
return ({"motives": Ms_2, "used": used_4, "beats": beats_148, "groups": groups_173, "facing": facing_183, "after": after_189, "count": squint_core.reduce((function (a, fs) {
return (a * squint_core.max(1, (squint_core.count(fs) - (((squint_core.get(manner_7, "still") > 0)) ? (0) : (1)))));

}), 1, beats_148), "through": squint_core.mapv((function (q) {
const xs_206 = squint_core.vec(squint_core.mapcat((function (g, a, b) {
return squint_core.mapv((function (f) {
return squint_core.assoc(f, "mass", (squint_core.get(f, "weight") * a * b));

}), squint_core.get(g, "figures"));

}), squint_core.nth(groups_173, q), squint_core.nth(before_197, q), squint_core.nth(after_189, q)));
const all_207 = squint_core.reduce((function (a, x) {
return (a + squint_core.get(x, "mass"));

}), 0, xs_206);
return squint_core.vec(squint_core.sort_by((function (f) {
return (-(squint_core.get(f, "mass")));

}), squint_core.mapv((function (x) {
return squint_core.assoc(x, "mass", (squint_core.get(x, "mass") / all_207));

}), xs_206)));

}), squint_core.range(n_179))});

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
return squint_core.reduce((function (acc, p__24) {
const vec___1_4 = p__24;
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

export { HOME, leader, shares, MOVES, stock, kind_words, grace_says, LEAP, grace_words, manners, manner_of, together, place_of, both_go_on, counters, grace_amounts, leaps, kind_of, graces, EASE, filled, goes_on, again_the_same, plain, links, late_again, grace_ways, voice_words, draw, leaping, linking, placed, SIXTEENTH, answered, moves_of, in_voice, judged, proper_QMARK_, motives, landing, beat_of, motive, note_at, world }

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
var CUT = 1e-9;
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
return squint_core.assoc(base_4, "own", !(given_7 == null), "rhythms", (((((n_6 === 4)) && ((given_7 == null)))) ? (rh_8) : (squint_core.into(({}), squint_core.map((function (p__23) {
const vec___10_13 = p__23;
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
return squint_core.some((function (p__24) {
const vec___6_9 = p__24;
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
return squint_core.some((function (p__25) {
const vec___1_4 = p__25;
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
var said_most = function (phrases) {
const all_1 = squint_core.vec(squint_core.mapcat((function (i) {
return squint_core.mapv((function (x) {
return squint_core.assoc(x, "phrase", i);

}), moves_of(squint_core.nth(phrases, i)));

}), squint_core.range(squint_core.count(phrases))));
const long$_2 = squint_core.reduce(squint_core.max, 0, squint_core.map((function (x) {
return squint_core.count(squint_core.get(x, "moves"));

}), all_1));
const said_3 = (function (x, k) {
return squint_core.mapv((function (s) {
if ((s === 0)) {
return 0} else {
return (k * s)};

}), squint_core.get(x, "shape")).join(" ");

});
const found_4 = [];
for (let G__5 of squint_core.iterable(squint_core.filterv((function (x) {
return (squint_core.count(squint_core.get(x, "moves")) === long$_2);

}), all_1))) {
const x_6 = G__5;
const had_7 = squint_core.some((function (f) {
if ((((said_3(f, 1) === said_3(x_6, 1))) || ((said_3(f, 1) === said_3(x_6, -1))))) {
return f;
};

}), found_4);
if ((had_7 == null)) {
found_4.push(squint_core.assoc(x_6, "upright", 1, "times", 1, "other", null))} else {
if ((said_3(had_7, 1) === said_3(x_6, 1))) {
(had_7["upright"] = (squint_core.get(had_7, "upright") + 1));
(had_7["times"] = (squint_core.get(had_7, "times") + 1))} else {
(had_7["times"] = (squint_core.get(had_7, "times") + 1));
if ((squint_core.get(had_7, "other") == null)) {
(had_7["other"] = x_6)}}}
};
return squint_core.vec(squint_core.sort_by((function (f) {
return (-(squint_core.get(f, "times")));

}), squint_core.mapv((function (f) {
if (squint_core.truth_((() => {
const and_8_9 = squint_core.get(f, "other");
if (squint_core.truth_(and_8_9)) {
return ((squint_core.get(f, "times") - squint_core.get(f, "upright")) > squint_core.get(f, "upright"))} else {
return and_8_9};

})())) {
return squint_core.merge(f, ({"moves": squint_core.get(squint_core.get(f, "other"), "moves"), "shape": squint_core.get(squint_core.get(f, "other"), "shape"), "from": squint_core.get(squint_core.get(f, "other"), "from"), "notes": squint_core.get(squint_core.get(f, "other"), "notes"), "phrase": squint_core.get(squint_core.get(f, "other"), "phrase")}))} else {
return f};

}), found_4)));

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
return squint_core.reduce((function (best, p__26) {
const vec___1_4 = p__26;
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
const G__27_26 = d_24;
switch (G__27_26) {case 0:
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
var hanging_QMARK_ = function (B) {
const map___1_3 = B;
const map___1_4 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___1_3))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___1_3))) ? (map___1_3) : (squint_core.seq_to_map_for_destructuring(map___1_3)))) : (map___1_3));
const r_5 = squint_core.get(map___1_4, "r");
const v_6 = squint_core.get(map___1_4, "v");
const q_7 = squint_core.get(map___1_4, "q");
const ids_8 = squint_core.get(map___1_4, "ids");
const chords_9 = squint_core.get(map___1_4, "chords");
const x_10 = (((q_7 > 0)) ? (note_at(squint_core.nth(squint_core.get(r_5, "lines"), v_6), ((l.BEAT * q_7) - 0.01))) : (null));
const chord_11 = ((squint_core.truth_(x_10)) ? (squint_core.some((function (c) {
if ((squint_core.get(c, "id") === squint_core.nth(ids_8, (q_7 - 1)))) {
return c;
};

}), chords_9)) : (null));
return Boolean(((squint_core.truth_(x_10)) ? (((!(squint_core.get(x_10, "midi") == null)) && ((((p.ends(x_10) === (l.BEAT * q_7))) && ((squint_core.get(chord_11, "letters")[h.letter(squint_core.get(x_10, "fifths"))] == null)))))) : (x_10)));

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
const lands_15 = ((squint_core.truth_(late_14)) ? (hanging_QMARK_(B)) : (late_14));
if (squint_core.truth_(((squint_core.truth_(ns_13)) ? (((squint_core.not(((squint_core.truth_(lands_15)) ? ((squint_core.nth(moves, 0) === 0)) : (lands_15)))) && (squint_core.every_QMARK_((function (g) {
if (!(squint_core.get(g, "kind") === "turn")) {
return true} else {
if ((Math.abs((squint_core.get(squint_core.nth(ns_13, squint_core.get(g, "at")), "midi") - squint_core.get(squint_core.nth(ns_13, (squint_core.get(g, "at") + 1)), "midi"))) > 2)) {
return (squint_core.get(squint_core.nth(ns_13, (squint_core.get(g, "at") - 1)), "midi") === squint_core.get(squint_core.nth(ns_13, (squint_core.get(g, "at") + 2), y), "midi"))} else {
return false}};

}), gs_12)))) : (ns_13)))) {
return ({"open": squint_core.not(has_8(steps.at(-1))), "beat": q_6, "lands": lands_15, "late": late_14, "moves": moves, "voice": v_5, "hits": hits_11, "graces": gs_12, "id": `${v_5??''}${":"}${rhythm_7??''}${":"}${moves.join(" ")??''}`, "notes": ns_13, "rhythm": rhythm_7, "sounds": (() => {
const heard_16 = sounds_of(ns_13, has_8, squint_core.get(y, "midi"), unit_10);
if (squint_core.truth_(late_14)) {
(squint_core.get(heard_16, "struck")[0] = false)};
return heard_16;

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
var SAME = 0.05;
var HOME = 0.15;
var home_QMARK_ = function (f) {
if ((squint_core.count(squint_core.get(f, "moves")) > 0)) {
return (squint_core.reduce(squint_core._PLUS_, 0, squint_core.get(f, "moves")) === 0)} else {
return false};

};
var held = function (S, asks) {
return squint_core.mapv((function (fs, q) {
const a_1 = ((squint_core.truth_(asks)) ? (asks) : (({})))[q];
if (squint_core.truth_(a_1)) {
return squint_core.filterv((function (f) {
return !(a_1[squint_core.get(f, "voice")] === "holds");

}), fs)} else {
return fs};

}), S, squint_core.range(squint_core.count(S)));

};
var own_id = function (f) {
return squint_core.nth(squint_core.get(f, "id").split("+"), 0);

};
var musts = function (figs, a) {
const want_1 = squint_core.filterv((function (p__28) {
const vec___2_5 = p__28;
const v_6 = squint_core.nth(vec___2_5, 0, null);
const x_7 = squint_core.nth(vec___2_5, 1, null);
return !(x_7 === "holds");

}), Object.entries(((squint_core.truth_(a)) ? (a) : (({})))));
const does_8 = (function (f, p__29) {
const vec___9_12 = p__29;
const v_13 = squint_core.nth(vec___9_12, 0, null);
const x_14 = squint_core.nth(vec___9_12, 1, null);
const g_15 = (((`${squint_core.get(f, "voice")??''}` === v_13)) ? (f) : (((squint_core.truth_((() => {
const and_16_17 = squint_core.get(f, "with");
if (squint_core.truth_(and_16_17)) {
return (`${squint_core.get(squint_core.get(f, "with"), "voice")??''}` === v_13)} else {
return and_16_17};

})())) ? (squint_core.get(f, "with")) : (null))));
if (squint_core.truth_(g_15)) {
if ((x_14 === "moves")) {
return true} else {
return (own_id(g_15) === x_14)}} else {
return g_15};

});
if (squint_core.truth_(squint_core.seq(want_1))) {
const out_18 = squint_core.filterv((function (f) {
return squint_core.every_QMARK_((function (w) {
return does_8(f, w);

}), want_1);

}), figs);
if (squint_core.truth_(squint_core.seq(out_18))) {
return out_18;
};
};

};
var world = function (P, r, pins, how) {
const asks_1 = (() => {
const or_2_3 = squint_core.get(how, "asks");
if (squint_core.truth_(or_2_3)) {
return or_2_3} else {
return ({})};

})();
const home_4 = ((squint_core.truth_(squint_core.get(how, "home"))) ? ((((squint_core.get(how, "home") === true)) ? (HOME) : (squint_core.get(how, "home")))) : (null));
const Ms_5 = motives(P);
const pins_6 = ((squint_core.truth_(pins)) ? (pins) : (({})));
const used_7 = (() => {
const or_8_9 = squint_core.get(how, "motives");
if (squint_core.truth_(or_8_9)) {
return or_8_9} else {
return squint_core.vec(squint_core.range(squint_core.count(Ms_5)))};

})();
const manner_10 = manner_of(r, how);
const names_11 = rhythms_for(Ms_5, r);
const linking_12 = links_in(r, ((squint_core.truth_(squint_core.get(manner_10, "own"))) ? (squint_core.filterv((function (x) {
return squint_core.get(squint_core.get(manner_10, "rhythms"), x);

}), p.ids(r))) : (null)));
const parts_13 = squint_core.range(p.per(r));
const stuck_14 = `${"x".repeat((p.per(r) - 1))??''}-`;
const counter_15 = squint_core.get(how, "counter");
const side_16 = squint_core.get(how, "side");
const linked_17 = (() => {
const or_18_19 = squint_core.get(how, "links");
if (squint_core.truth_(or_18_19)) {
return or_18_19} else {
if ((squint_core.get(how, "links") === 0)) {
return 0} else {
return links}};

})();
const amount_20 = (() => {
const or_21_22 = squint_core.get(how, "graces");
if (squint_core.truth_(or_21_22)) {
return or_21_22} else {
return "none"};

})();
const with_graces_23 = (squint_core.get(grace_amounts, amount_20) > 0);
const all_of_24 = (() => {
const or_25_26 = squint_core.get(how, "stock");
if (squint_core.truth_(or_25_26)) {
return or_25_26} else {
return stock(P, r, null, null, with_graces_23)};

})();
const S_27 = held(((with_graces_23) ? (all_of_24) : (plain(all_of_24))), asks_1);
const led_28 = (function (f) {
return (grace_led(f) * (((squint_core.get(how, "lines") === false)) ? (1) : (squint_core.get(f, "led"))));

});
const none_29 = (function (q, w) {
return ({"id": "none", "voice": 0, "beat": q, "kind": "none", "moves": [], "notes": [], "weight": w, "told": ({"voice": 0, "says": ""})});

});
const told_30 = (function (f, g) {
const free_31 = (squint_core.get(f, "kind") === "free");
return ({"voice": squint_core.get(f, "voice"), "rhythm": squint_core.get(f, "rhythm"), "with": ((squint_core.truth_(g)) ? (squint_core.get(g, "voice")) : (0)), "late": ((squint_core.truth_(squint_core.get(f, "late"))) ? (squint_core.get(f, "voice")) : (((squint_core.truth_(((squint_core.truth_(g)) ? (squint_core.get(g, "late")) : (g)))) ? (squint_core.get(g, "voice")) : (0)))), "free": free_31, "says": `${squint_core.get(f, "voice")??''}${" "}${shape_id(f)??''}${((squint_core.truth_(g)) ? (`${" + "}${squint_core.get(g, "voice")??''}${" "}${shape_id(g)??''}`) : (""))??''}`});

});
const joined_32 = (function (f, g, weight) {
return squint_core.assoc(f, "id", `${squint_core.get(f, "id")??''}${"+"}${squint_core.get(g, "id")??''}`, "with", g, "weight", weight, "told", told_30(f, g));

});
const shared_33 = (function (figs) {
const mine_34 = squint_core.mapv((function (i) {
return squint_core.nth(Ms_5, i);

}), used_7);
return squint_core.vec(squint_core.mapcat((function (v) {
return squint_core.mapcat((function (rh) {
const fs_35 = squint_core.filterv((function (f) {
if ((squint_core.get(f, "voice") === v)) {
return (squint_core.get(f, "rhythm") === rh)} else {
return false};

}), figs);
if (squint_core.empty_QMARK_(fs_35)) {
return []} else {
const ws_36 = weighed(mine_34, squint_core.mapv((function (f) {
return squint_core.assoc(f, "motive", used_7.indexOf(squint_core.get(f, "motive")));

}), fs_35));
const all_37 = squint_core.reduce(squint_core._PLUS_, 0, squint_core.map((function (f) {
return (led_28(f) * squint_core.get(f, "weight"));

}), ws_36));
return squint_core.mapv((function (f) {
return squint_core.assoc(f, "motive", squint_core.nth(used_7, squint_core.get(f, "motive")), "told", told_30(f, null), "weight", ((squint_core.nth(in_voice, v) * squint_core.get(squint_core.get(manner_10, "rhythms"), rh) * led_28(f) * squint_core.get(f, "weight")) / Math.pow(all_37, EASE)));

}), ws_36);
};

}), squint_core.filterv((function (x) {
return squint_core.get(squint_core.get(manner_10, "rhythms"), x);

}), names_11));

}), [1, 2, 3]));

});
const pairs_of_38 = (function (figs, gs) {
const quiet_39 = (function (g) {
return (led_28(g) * Math.pow(2, (-(squint_core.reduce(squint_core._PLUS_, 0, squint_core.map((function (d) {
return squint_core.max(0, (Math.abs(d) - 1));

}), squint_core.get(g, "moves")))))));

});
const sums_40 = [0, 0, 0, 0];
const out_41 = [];
for (let G__42 of squint_core.iterable(gs)) {
const g_43 = G__42;
(sums_40[squint_core.get(g_43, "voice")] = (squint_core.nth(sums_40, squint_core.get(g_43, "voice")) + quiet_39(g_43)))
};
for (let G__44 of squint_core.iterable(shared_33(figs))) {
const f_45 = G__44;
for (let G__46 of squint_core.iterable(gs)) {
const g_47 = G__46;
if (squint_core.truth_((((((side_16 == null)) || (((side_16 === "under") === (squint_core.get(f_45, "voice") < squint_core.get(g_47, "voice")))))) && (((squint_core.not((() => {
const and_48_49 = squint_core.get(f_45, "late");
if (squint_core.truth_(and_48_49)) {
return squint_core.get(g_47, "late")} else {
return and_48_49};

})())) && (pair_QMARK_(f_45, g_47))))))) {
const x_50 = squint_core.get(squint_core.get(f_45, "sounds"), "midi");
const y_51 = squint_core.get(squint_core.get(g_47, "sounds"), "midi");
const sweet_52 = squint_core.count(squint_core.filterv((function (i) {
return [3, 4, 8, 9].includes(squint_core.mod(Math.abs((x_50[i] - y_51[i])), 12));

}), parts_13));
out_41.push(joined_32(f_45, g_47, (squint_core.get(f_45, "weight") * rhythm_with(squint_core.get(f_45, "rhythm"), squint_core.get(g_47, "rhythm")) * squint_core.nth(in_voice, squint_core.get(g_47, "voice")) * (quiet_39(g_47) / squint_core.nth(sums_40, squint_core.get(g_47, "voice"))) * (sweet_52 + 1))))}
}
};
return out_41;

});
const links_of_53 = (function (all) {
const free_54 = squint_core.filterv((function (f) {
return (squint_core.get(f, "kind") === "free");

}), all);
const quiet_55 = (function (g) {
return (led_28(g) * Math.pow(2, (-(squint_core.reduce(squint_core._PLUS_, 0, squint_core.map((function (d) {
return (Math.abs(d) - 1);

}), squint_core.get(g, "moves")))))));

});
const out_56 = [];
const sums_57 = ({});
for (let G__58 of squint_core.iterable(free_54)) {
const f_59 = G__58;
for (let G__60 of squint_core.iterable(free_54)) {
const g_61 = G__60;
if (squint_core.truth_((((squint_core.get(f_59, "voice") < squint_core.get(g_61, "voice"))) && ((() => {
const and_62_63 = squint_core.get(linking_12, linked_as(f_59, g_61));
if (squint_core.truth_(and_62_63)) {
if (squint_core.every_QMARK_((function (i) {
const or_64_65 = squint_core.get(squint_core.get(f_59, "sounds"), "struck")[i];
if (squint_core.truth_(or_64_65)) {
return or_64_65} else {
return squint_core.get(squint_core.get(g_61, "sounds"), "struck")[i]};

}), parts_13)) {
return pair_QMARK_(f_59, g_61)} else {
return false}} else {
return and_62_63};

})())))) {
const x_66 = squint_core.get(squint_core.get(f_59, "sounds"), "midi");
const y_67 = squint_core.get(squint_core.get(g_61, "sounds"), "midi");
const sweet_68 = squint_core.count(squint_core.filterv((function (i) {
return [3, 4, 8, 9].includes(squint_core.mod((x_66[i] - y_67[i]), 12));

}), parts_13));
out_56.push(joined_32(f_59, g_61, (squint_core.nth(in_voice, squint_core.get(f_59, "voice")) * squint_core.nth(in_voice, squint_core.get(g_61, "voice")) * quiet_55(f_59) * quiet_55(g_61) * (sweet_68 + 1))))}
}
};
for (let G__69 of squint_core.iterable(out_56)) {
const x_70 = G__69;
const k_71 = linked_as(x_70, squint_core.get(x_70, "with"));
(sums_57[k_71] = ((() => {
const or_72_73 = sums_57[k_71];
if (squint_core.truth_(or_72_73)) {
return or_72_73} else {
return 0};

})() + squint_core.get(x_70, "weight")))
};
return squint_core.mapv((function (x) {
const k_74 = linked_as(x, squint_core.get(x, "with"));
return squint_core.assoc(x, "weight", ((squint_core.get(linking_12, k_74) * squint_core.get(x, "weight")) / sums_57[k_74]));

}), out_56);

});
const total_75 = (function (xs) {
return squint_core.reduce((function (a, x) {
return (a + squint_core.get(x, "weight"));

}), 0, xs);

});
const scaled_to_76 = (function (xs, t) {
const s_77 = total_75(xs);
return squint_core.mapv((function (x) {
return squint_core.assoc(x, "weight", ((t * squint_core.get(x, "weight")) / s_77));

}), xs);

});
const heard_together_78 = (function (q, figs) {
const ends_79 = (() => {
const or_80_81 = squint_core.get(manner_10, "ends");
if (squint_core.truth_(or_80_81)) {
return or_80_81} else {
return ({})};

})();
const weighs_82 = (function (f) {
const t_83 = together(r, q, f);
if ((t_83 === stuck_14)) {
const or_84_85 = squint_core.get(ends_79, "stuck");
if (squint_core.truth_(or_84_85)) {
return or_84_85} else {
return 1};
} else {
if (squint_core.truth_(((squint_core.truth_(counter_15)) ? (t_83.endsWith("-")) : (counter_15)))) {
const or_86_87 = squint_core.get(ends_79, "empty");
if (squint_core.truth_(or_86_87)) {
return or_86_87} else {
return 1};
} else {
return 1}};

});
if (squint_core.truth_((() => {
const and_88_89 = squint_core.seq(figs);
if (squint_core.truth_(and_88_89)) {
return !(squint_core.get(how, "together") === false)} else {
return and_88_89};

})())) {
return scaled_to_76(squint_core.mapv((function (f) {
return squint_core.assoc(f, "weight", (weighs_82(f) * squint_core.get(f, "weight")));

}), figs), 1)} else {
return figs};

});
const led_by_90 = (function (q, x, all) {
const quiet_91 = (function (g) {
return (led_28(g) * Math.pow(2, (-(squint_core.reduce(squint_core._PLUS_, 0, squint_core.map((function (d) {
return squint_core.max(0, (Math.abs(d) - 1));

}), squint_core.get(g, "moves")))))));

});
const a_92 = squint_core.get(squint_core.get(x, "sounds"), "midi");
const had_93 = (new Set());
const all_94 = squint_core.filterv((function (g) {
if (squint_core.truth_(had_93.has(squint_core.get(g, "id")))) {
return null} else {
had_93.add(squint_core.get(g, "id"));
return true;
};

}), all);
const two_95 = ((squint_core.not(counter_15)) ? ([]) : (squint_core.vec(squint_core.keep((function (g) {
if (squint_core.truth_(((!(squint_core.get(g, "voice") === squint_core.get(x, "voice"))) && ((() => {
const and_96_97 = squint_core.get(squint_core.get(manner_10, "rhythms"), squint_core.get(g, "rhythm"));
if (squint_core.truth_(and_96_97)) {
if (squint_core.not((() => {
const and_98_99 = squint_core.get(x, "late");
if (squint_core.truth_(and_98_99)) {
return squint_core.get(g, "late")} else {
return and_98_99};

})())) {
return pair_QMARK_(x, g)} else {
return false}} else {
return and_96_97};

})())))) {
const b_100 = squint_core.get(squint_core.get(g, "sounds"), "midi");
const sweet_101 = squint_core.count(squint_core.filterv((function (i) {
return [3, 4, 8, 9].includes(squint_core.mod(Math.abs((a_92[i] - b_100[i])), 12));

}), parts_13));
return joined_32(x, g, (squint_core.nth(in_voice, squint_core.get(g, "voice")) * quiet_91(g) * (sweet_101 + 1) * (((shape_id(g) === counter_15)) ? (3) : (1))));
};

}), all_94))));
const sums_102 = squint_core.reduce((function (acc, y) {
const k_103 = squint_core.get(squint_core.get(y, "with"), "rhythm");
(acc[k_103] = ((() => {
const or_104_105 = acc[k_103];
if (squint_core.truth_(or_104_105)) {
return or_104_105} else {
return 0};

})() + squint_core.get(y, "weight")));
return acc;

}), ({}), two_95);
const two_106 = squint_core.mapv((function (y) {
const k_107 = squint_core.get(squint_core.get(y, "with"), "rhythm");
return squint_core.assoc(y, "weight", ((rhythm_with(squint_core.get(x, "rhythm"), k_107) * squint_core.get(squint_core.get(manner_10, "rhythms"), k_107) * squint_core.get(y, "weight")) / sums_102[k_107]));

}), two_95);
const one_108 = ((((squint_core.empty_QMARK_(squint_core.get(x, "hits"))) && (squint_core.not((() => {
const and_109_110 = squint_core.get(x, "late");
if (squint_core.truth_(and_109_110)) {
return squint_core.not(heard_on_QMARK_(r, q, squint_core.get(x, "voice")))} else {
return and_109_110};

})())))) ? ([squint_core.assoc(x, "weight", 1, "told", told_30(x, null))]) : ([]));
return heard_together_78(q, ((squint_core.empty_QMARK_(two_106)) ? (one_108) : (((squint_core.empty_QMARK_(one_108)) ? (scaled_to_76(two_106, 1)) : (scaled_to_76(two_106, squint_core.get(answered, "beats")).concat(scaled_to_76(one_108, (1 - squint_core.get(answered, "beats")))))))));

});
const pinned_111 = (function (q, pin) {
if ((pin === "none")) {
return none_29(q, 1)} else {
const vec___112_115 = pin.split("+");
const a_116 = squint_core.nth(vec___112_115, 0, null);
const b_117 = squint_core.nth(vec___112_115, 1, null);
const get_it_118 = (function (id) {
return squint_core.some((function (f) {
if ((squint_core.get(f, "id") === id)) {
return f;
};

}), squint_core.nth(all_of_24, q));

});
const f_119 = get_it_118(a_116);
const g_120 = ((squint_core.truth_(b_117)) ? (get_it_118(b_117)) : (null));
if (squint_core.truth_(((squint_core.truth_(f_119)) ? (((squint_core.truth_(g_120)) ? (pair_QMARK_(f_119, g_120)) : (g_120))) : (f_119)))) {
return joined_32(f_119, g_120, 1)} else {
if (squint_core.truth_(((squint_core.truth_(f_119)) ? (((squint_core.not(b_117)) && (squint_core.empty_QMARK_(squint_core.get(f_119, "hits"))))) : (f_119)))) {
return squint_core.assoc(f_119, "weight", 1, "told", told_30(f_119, null))} else {
return null}};
};

});
const by_hand_121 = (function (q) {
const ids_122 = squint_core.filterv((function (x) {
return squint_core.not(["holds", "moves"].includes(x));

}), Object.values((() => {
const or_123_124 = asks_1[q];
if (squint_core.truth_(or_123_124)) {
return or_123_124} else {
return ({})};

})()));
if (squint_core.truth_((() => {
const and_125_126 = squint_core.seq(ids_122);
if (squint_core.truth_(and_125_126)) {
return (squint_core.count(ids_122) < 3)} else {
return and_125_126};

})())) {
const temp__23171__auto___127 = pinned_111(q, ids_122.join("+"));
if (squint_core.truth_(temp__23171__auto___127)) {
const f_128 = temp__23171__auto___127;
return [f_128];
};
};

});
const options_129 = (function (q, all) {
const figs_130 = ((squint_core.truth_(squint_core.seq(used_7))) ? (fit(Ms_5, used_7, all)) : ([]));
const one_131 = shared_33(squint_core.filterv((function (f) {
if (squint_core.empty_QMARK_(squint_core.get(f, "hits"))) {
return squint_core.not(squint_core.get(f, "late"))} else {
return false};

}), figs_130));
const of_motives_132 = ((squint_core.truth_(counter_15)) ? (pairs_of_38(figs_130, squint_core.filterv((function (g) {
if ((shape_id(g) === counter_15)) {
return squint_core.not(["free", "figure"].includes(squint_core.get(g, "kind")))} else {
return false};

}), all))) : ([]));
const free_133 = ((squint_core.truth_(((squint_core.truth_(counter_15)) ? ((linked_17 > 0)) : (counter_15)))) ? (links_of_53(all)) : ([]));
const two_134 = ((squint_core.empty_QMARK_(free_133)) ? (of_motives_132) : (((squint_core.empty_QMARK_(of_motives_132)) ? (free_133) : (scaled_to_76(of_motives_132, (1 - linked_17)).concat(scaled_to_76(free_133, linked_17))))));
const figs_135 = ((squint_core.empty_QMARK_(two_134)) ? (((squint_core.truth_(squint_core.seq(one_131))) ? (scaled_to_76(one_131, 1)) : ([]))) : (((squint_core.empty_QMARK_(one_131)) ? (scaled_to_76(two_134, 1)) : (scaled_to_76(two_134, squint_core.get(answered, "beats")).concat(scaled_to_76(one_131, (1 - squint_core.get(answered, "beats"))))))));
const figs_136 = heard_together_78(q, figs_135);
return figs_136;

});
const graced_137 = (function (figs, all) {
const by_138 = ({});
const times_139 = squint_core.get(grace_amounts, amount_20);
for (let G__140 of squint_core.iterable(figs)) {
const f_141 = G__140;
const temp__23171__auto___142 = grace_of(f_141);
if (squint_core.truth_(temp__23171__auto___142)) {
const g_143 = temp__23171__auto___142;
const k_144 = `${(((squint_core.get(g_143, "voice") === 3)) ? ("bass") : ("inner"))??''}${" "}${squint_core.get(squint_core.nth(squint_core.get(g_143, "graces"), 0), "kind")??''}`;
(() => {
const or_145_146 = by_138[k_144];
if (squint_core.truth_(or_145_146)) {
return or_145_146} else {
return (by_138[k_144] = [])};

})().push(f_141)}
};
return squint_core.vec(squint_core.mapcat((function (p__30) {
const vec___147_150 = p__30;
const k_151 = squint_core.nth(vec___147_150, 0, null);
const fs_152 = squint_core.nth(vec___147_150, 1, null);
const vec___153_156 = k_151.split(" ");
const part_157 = squint_core.nth(vec___153_156, 0, null);
const kind_158 = squint_core.nth(vec___153_156, 1, null);
return scaled_to_76(fs_152, (all * times_139 * squint_core.get(squint_core.get(graces, part_157), kind_158) * squint_core.apply(squint_core.max, squint_core.mapv((function (f) {
return squint_core.min(1, led_28(grace_of(f)));

}), fs_152))));

}), Object.entries(by_138)));

});
const beats_159 = squint_core.mapv((function (q) {
const pin_160 = pins_6[q];
const fixed_161 = ((squint_core.truth_(pin_160)) ? (pinned_111(q, pin_160)) : (null));
if (squint_core.truth_(fixed_161)) {
return [fixed_161]} else {
const plain_ones_162 = options_129(q, ((with_graces_23) ? (squint_core.filterv((function (f) {
return squint_core.empty_QMARK_(squint_core.get(f, "graces"));

}), squint_core.nth(S_27, q))) : (squint_core.nth(S_27, q))));
const x_163 = squint_core.some((function (f) {
if ((squint_core.get(f, "kind") === "figure")) {
return f;
};

}), squint_core.nth(all_of_24, q));
const lead_164 = ((squint_core.truth_(x_163)) ? (led_by_90(q, x_163, squint_core.nth(S_27, q))) : ([]));
const figs_165 = ((with_graces_23) ? (plain_ones_162.concat(graced_137(options_129(q, squint_core.nth(S_27, q)), ((squint_core.truth_(squint_core.seq(plain_ones_162))) ? (1) : (0.0001))))) : (plain_ones_162));
const s_166 = ((squint_core.truth_(squint_core.seq(lead_164))) ? (0.000001) : (squint_core.get(manner_10, "still")));
const figs_167 = ((squint_core.truth_(squint_core.seq(lead_164))) ? (lead_164.concat(((squint_core.truth_(squint_core.seq(figs_165))) ? (scaled_to_76(figs_165, 0.000001)) : ([])))) : (figs_165));
const weighs_168 = pass.weigher(P, r, q, squint_core.get(how, "passing"), squint_core.get(how, "passes"));
const figs_169 = ((squint_core.truth_(weighs_168)) ? (squint_core.mapv((function (f) {
return squint_core.assoc(f, "weight", (weighs_168(f) * squint_core.get(f, "weight")));

}), figs_167)) : (figs_167));
const figs_170 = ((squint_core.truth_(home_4)) ? (squint_core.mapv((function (f) {
return squint_core.assoc(f, "weight", (((squint_core.truth_(home_QMARK_(f))) ? (home_4) : (1)) * ((squint_core.truth_((() => {
const and_171_172 = squint_core.get(f, "with");
if (squint_core.truth_(and_171_172)) {
return home_QMARK_(squint_core.get(f, "with"))} else {
return and_171_172};

})())) ? (home_4) : (1)) * squint_core.get(f, "weight")));

}), figs_169)) : (figs_169));
const temp__23135__auto___173 = (() => {
const or_174_175 = musts(figs_170, asks_1[q]);
if (squint_core.truth_(or_174_175)) {
return or_174_175} else {
return by_hand_121(q)};

})();
if (squint_core.truth_(temp__23135__auto___173)) {
const must_176 = temp__23135__auto___173;
return scaled_to_76(must_176, 1);
} else {
return figs_170.concat([none_29(q, ((squint_core.truth_(squint_core.seq(figs_170))) ? (squint_core.max(((squint_core.truth_(squint_core.seq(lead_164))) ? (0.000001) : (0.0001)), (s_166 / (1 - s_166)))) : (1)))])};
};

}), squint_core.range(squint_core.get(P, "T")));
const keeps_177 = squint_core.get(manner_10, "keeps");
const again_178 = (function (much, a, b, share) {
return ((1 - much) + (((a === b)) ? ((much / share(b))) : (0)));

});
const stands_179 = squint_core.mapv((function (q) {
return squint_core.mapv((function (v) {
const a_180 = note_at(squint_core.nth(squint_core.get(r, "lines"), v), (l.BEAT * q));
const b_181 = note_at(squint_core.nth(squint_core.get(r, "lines"), v), (l.BEAT * (q + 1)));
return Boolean(((squint_core.truth_(a_180)) ? (((squint_core.truth_(b_181)) ? (((!(squint_core.get(a_180, "midi") == null)) && ((squint_core.get(a_180, "midi") === squint_core.get(b_181, "midi"))))) : (b_181))) : (a_180)));

}), [0, 1, 2, 3]);

}), squint_core.range(squint_core.count(beats_159)));
const stuck_at_182 = (function (q, x, y) {
if ((squint_core.get(how, "same") === false)) {
return 1} else {
const bare_183 = (function (t) {
return squint_core.mapv((function (s) {
return s.slice(0, s.lastIndexOf(" "));

}), squint_core.get(t, "says").split(" + "));

});
const now_184 = bare_183(x);
const then_185 = bare_183(y);
if (squint_core.truth_(squint_core.some((function (s) {
if (!(s === "")) {
const and_186_187 = then_185.includes(s);
if (squint_core.truth_(and_186_187)) {
return squint_core.nth(squint_core.nth(stands_179, q), Number(squint_core.nth(s, 0)))} else {
return and_186_187};
} else {
return false};

}), now_184))) {
return SAME} else {
return 1};
};

});
const open_in_188 = (function (f) {
return squint_core.mapv((function (g) {
return squint_core.get(g, "voice");

}), squint_core.filterv((function (g) {
if (squint_core.truth_(g)) {
return squint_core.get(g, "open")} else {
return g};

}), [f, squint_core.get(f, "with")])).join("");

});
const again_in_189 = (function (f) {
return squint_core.mapv((function (g) {
return squint_core.get(g, "voice");

}), squint_core.filterv((function (g) {
if (squint_core.truth_(g)) {
const and_190_191 = squint_core.get(g, "late");
if (squint_core.truth_(and_190_191)) {
return (squint_core.nth(squint_core.get(g, "moves"), 0) === 0)} else {
return and_190_191};
} else {
return g};

}), [f, squint_core.get(f, "with")])).join("");

});
const cut_at_192 = (function (x, y) {
if (squint_core.truth_(squint_core.some((function (v) {
return squint_core.get(x, "open").includes(v);

}), squint_core.get(y, "again").split("")))) {
return CUT} else {
return 1};

});
const turn_193 = (function (x, y) {
if ((((squint_core.get(x, "voice") === 0)) || ((squint_core.get(y, "voice") === 0)))) {
return 1} else {
return ((((squint_core.get(x, "says") === squint_core.get(y, "says"))) ? (again_the_same) : (1)) * (((((squint_core.get(x, "late") > 0)) && ((squint_core.get(x, "late") === squint_core.get(y, "late"))))) ? (late_again) : (1)) * ((squint_core.truth_((() => {
const or_194_195 = squint_core.get(x, "free");
if (squint_core.truth_(or_194_195)) {
return or_194_195} else {
return squint_core.get(y, "free")};

})())) ? (0.6) : ((() => {
const v_196 = squint_core.get(x, "voice");
const w_197 = squint_core.get(x, "with");
const v2_198 = squint_core.get(y, "voice");
const w2_199 = squint_core.get(y, "with");
return (again_178((((((w_197 > 0)) && ((w2_199 > 0)))) ? (both_go_on) : (goes_on)), v_196, v2_198, (function (v) {
return squint_core.nth(in_voice, v);

})) * again_178(keeps_177, squint_core.get(x, "rhythm"), squint_core.get(y, "rhythm"), (function (rh) {
const or_200_201 = squint_core.get(squint_core.get(manner_10, "rhythms"), rh);
if (squint_core.truth_(or_200_201)) {
return or_200_201} else {
return 1};

})) * (((((w_197 === 0)) || ((w2_199 === 0)))) ? (1) : ((((v_196 === v2_198)) ? ((((w_197 === w2_199)) ? (1.7) : (0.3))) : ((((v2_198 === w_197)) ? ((((w2_199 === v_196)) ? (3) : (0.3))) : (0.5)))))));

})())))};

});
const groups_202 = squint_core.mapv((function (fs) {
const by_203 = (new Map());
for (let G__204 of squint_core.iterable(fs)) {
const f_205 = G__204;
const o_206 = open_in_188(f_205);
const again_207 = again_in_189(f_205);
const k_208 = [squint_core.get(squint_core.get(f_205, "told"), "says"), o_206, again_207].join("|");
const g_209 = by_203.get(k_208);
if (squint_core.truth_(g_209)) {
(g_209["weight"] = (squint_core.get(g_209, "weight") + squint_core.get(f_205, "weight")));
squint_core.get(g_209, "figures").push(f_205)} else {
by_203.set(k_208, ({"told": squint_core.get(f_205, "told"), "open": o_206, "again": again_207, "weight": squint_core.get(f_205, "weight"), "figures": [f_205]}))}
};
return squint_core.vec(by_203.values());

}), beats_159);
const n_210 = squint_core.count(beats_159);
const scaled_211 = (function (xs) {
const s_212 = squint_core.reduce(squint_core._PLUS_, 0, xs);
return squint_core.mapv((function (x) {
return (x / s_212);

}), xs);

});
const ones_213 = (function (gs) {
return squint_core.mapv((function (_) {
return 1;

}), gs);

});
const facing_214 = squint_core.mapv((function (q) {
return squint_core.mapv((function (a) {
return squint_core.mapv((function (b) {
return (cut_at_192(a, b) * stuck_at_182(q, squint_core.get(a, "told"), squint_core.get(b, "told")) * turn_193(squint_core.get(a, "told"), squint_core.get(b, "told")));

}), squint_core.nth(groups_202, (q + 1)));

}), squint_core.nth(groups_202, q));

}), squint_core.range((n_210 - 1)));
const sum_over_215 = (function (k, f) {
let i_216 = 0;
let s_217 = 0;
while(true){
if ((i_216 === k)) {
return s_217} else {
let G__218 = (i_216 + 1);
let G__219 = (s_217 + f(i_216));
i_216 = G__218;
s_217 = G__219;
continue;
};
;break;
}
;

});
const after_220 = (() => {
let q_221 = (n_210 - 2);
let acc_222 = [ones_213(squint_core.nth(groups_202, (n_210 - 1)))];
while(true){
if ((q_221 < 0)) {
return acc_222} else {
const next_223 = squint_core.nth(groups_202, (q_221 + 1));
const then_224 = squint_core.nth(acc_222, 0);
const k_225 = squint_core.count(next_223);
let G__226 = (q_221 - 1);
let G__227 = squint_core.into([scaled_211(squint_core.mapv((function (row) {
return sum_over_215(k_225, (function (i) {
return (row[i] * squint_core.get(next_223[i], "weight") * then_224[i]);

}));

}), squint_core.nth(facing_214, q_221)))], acc_222);
q_221 = G__226;
acc_222 = G__227;
continue;
};
;break;
}

})();
const before_228 = (() => {
let q_229 = 1;
let acc_230 = [ones_213(squint_core.nth(groups_202, 0))];
while(true){
if ((q_229 === n_210)) {
return acc_230} else {
const past_231 = squint_core.nth(groups_202, (q_229 - 1));
const then_232 = squint_core.nth(acc_230, (q_229 - 1));
const rows_233 = squint_core.nth(facing_214, (q_229 - 1));
const k_234 = squint_core.count(past_231);
let G__235 = (q_229 + 1);
let G__236 = squint_core.conj(acc_230, scaled_211(squint_core.mapv((function (j) {
return sum_over_215(k_234, (function (i) {
return (rows_233[i][j] * squint_core.get(past_231[i], "weight") * then_232[i]);

}));

}), squint_core.range(squint_core.count(squint_core.nth(groups_202, q_229))))));
q_229 = G__235;
acc_230 = G__236;
continue;
};
;break;
}

})();
return ({"motives": Ms_5, "used": used_7, "beats": beats_159, "groups": groups_202, "facing": facing_214, "after": after_220, "count": squint_core.reduce((function (a, fs) {
return (a * squint_core.max(1, (squint_core.count(fs) - (((squint_core.get(manner_10, "still") > 0)) ? (0) : (1)))));

}), 1, beats_159), "through": squint_core.mapv((function (q) {
const xs_237 = squint_core.vec(squint_core.mapcat((function (g, a, b) {
return squint_core.mapv((function (f) {
return squint_core.assoc(f, "mass", (squint_core.get(f, "weight") * a * b));

}), squint_core.get(g, "figures"));

}), squint_core.nth(groups_202, q), squint_core.nth(before_228, q), squint_core.nth(after_220, q)));
const all_238 = squint_core.reduce((function (a, x) {
return (a + squint_core.get(x, "mass"));

}), 0, xs_237);
return squint_core.vec(squint_core.sort_by((function (f) {
return (-(squint_core.get(f, "mass")));

}), squint_core.mapv((function (x) {
return squint_core.assoc(x, "mass", (squint_core.get(x, "mass") / all_238));

}), xs_237)));

}), squint_core.range(n_210))});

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
const lands_1 = (function (f) {
return squint_core.some((function (x) {
if (squint_core.truth_(x)) {
if ((squint_core.get(x, "beat") === (squint_core.get(f, "beat") - 1))) {
return squint_core.some((function (g) {
if (squint_core.truth_(g)) {
if ((squint_core.get(g, "voice") === squint_core.get(f, "voice"))) {
return squint_core.get(g, "open")} else {
return false}} else {
return g};

}), [x, squint_core.get(x, "with")])} else {
return false}} else {
return x};

}), filling);

});
return squint_core.assoc(r, "filling", filling, "lines", squint_core.vec(squint_core.map_indexed((function (v, line) {
return squint_core.reduce((function (acc, p__31) {
const vec___2_5 = p__31;
const f_6 = squint_core.nth(vec___2_5, 0, null);
const part_7 = squint_core.nth(vec___2_5, 1, null);
if ((((squint_core.get(f_6, "id") === "none")) || (!(squint_core.get(f_6, "voice") === v)))) {
return acc} else {
const from_8 = (l.BEAT * squint_core.get(f_6, "beat"));
const to_9 = (from_8 + l.BEAT);
return squint_core.vec(squint_core.mapcat((function (n) {
const a_10 = squint_core.get(n, "at");
const b_11 = p.ends(n);
if ((((b_11 <= from_8)) || ((a_10 > from_8)))) {
return [((squint_core.truth_((((a_10 === to_9)) && (squint_core.get(n, "tie"))))) ? (squint_core.assoc(n, "tie", false)) : (n))]} else {
return squint_core.vec(squint_core.concat((((a_10 < from_8)) ? ([squint_core.assoc(n, "len", p.snap((from_8 - a_10)))]) : ([])), squint_core.map_indexed((function (i, x) {
return squint_core.assoc(n, "at", squint_core.get(x, "at"), "len", squint_core.get(x, "len"), "midi", ((squint_core.truth_((() => {
const and_12_13 = squint_core.get(f_6, "late");
if (squint_core.truth_(and_12_13)) {
if ((i === 0)) {
if ((a_10 === from_8)) {
return squint_core.not((() => {
const or_14_15 = squint_core.get(f_6, "lands");
if (squint_core.truth_(or_14_15)) {
return or_14_15} else {
return lands_1(f_6)};

})())} else {
return false}} else {
return false}} else {
return and_12_13};

})())) ? (null) : (squint_core.get(x, "midi"))), "fifths", squint_core.get(x, "fifths"), "tie", (((i === 0)) && ((((a_10 < from_8)) && ((((squint_core.get(x, "midi") === squint_core.get(n, "midi"))) && ((squint_core.get(x, "fifths") === squint_core.get(n, "fifths")))))))), "kind", `${part_7??''}${" beat-"}${squint_core.get(f_6, "beat")??''}`);

}), squint_core.get(f_6, "notes")), (((b_11 > to_9)) ? ([squint_core.assoc(n, "at", to_9, "len", p.snap((b_11 - to_9)), "tie", false)]) : ([]))))};

}), acc));
};

}), line, squint_core.vec(squint_core.mapcat((function (f) {
if (squint_core.truth_(squint_core.get(f, "with"))) {
return [[f, "motive"], [squint_core.get(f, "with"), "motive counter"]]} else {
return [[f, "motive"]]};

}), filling)));

}), squint_core.get(r, "lines"))));

};

export { HOME, leader, shares, MOVES, stock, kind_words, grace_says, LEAP, grace_words, manners, manner_of, together, place_of, both_go_on, counters, grace_amounts, said_most, held, leaps, kind_of, CUT, graces, EASE, filled, goes_on, again_the_same, plain, links, late_again, grace_ways, voice_words, draw, leaping, linking, placed, SIXTEENTH, answered, moves_of, in_voice, judged, proper_QMARK_, motives, landing, own_id, beat_of, motive, note_at, world, SAME }

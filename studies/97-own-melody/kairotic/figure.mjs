// SPDX-License-Identifier: MPL-2.0
// GENERATED from engine/figure.cljc by Squint 0.16.220 (tools/compile.mjs): do not edit; edit the .cljc and compile again.
import * as squint_core from './squint-core.mjs';
import * as h from './harmony.mjs';
import * as l from './line.mjs';
import * as m from './motive.mjs';
import * as p from './pulse.mjs';
var PARTS = [19, 12, 8, 6, 5, 4];
var USED = 4;
var amounts = ({"none": 0, "bach": 0.5, "more": 0.8});
var known = [["xxxx 1 -1 -1 -1", [600, 606, 609, 610, 628, 630, 635, 638, 644]], ["-xxx -1 -1 -1", [606, 610, 613, 628, 630, 637, 638, 644]], ["xxxx -1 1 1 1", [600, 606, 620, 628, 644]], ["-xxx -1 1 -2", [602, 625, 627, 643]], ["xxxx 2 -1 -1 -1", [600, 609, 638]], ["xxxx -1 -1 -1 -1", [601, 613, 644]], ["xxxx 1 -2 1 -2", [602, 609, 625]], ["-xxx 1 1 1", [627, 628, 630]], ["xxxx 1 -1 1 -2", [602, 625]], ["xxxx -1 1 -1 -1", [603, 620]], ["-xxx -1 -1 1", [606, 630]], ["xxxx -1 -1 -1 1", [613, 623]], ["x-xx -4 1 1", [620, 637]], ["x-xx 1 -1 -1", [621, 629]], ["x-xx 2 -1 1", [623, 627]], ["-xxx -2 1 -2", [625, 627]], ["x-xx -1 1 1", [629, 637]]];
var room = [[0, 127], [53, 77], [46, 69], [36, 62]];
var pc = function (x) {
return squint_core.mod(x, 12);

};
var perfect = function (a, b) {
const d_1 = squint_core.mod((a - b), 12);
if ((((d_1 === 0)) || ((d_1 === 7)))) {
return d_1} else {
return -1};

};
var id_of = function (pattern, moves) {
return `${pattern??''}${" "}${moves.join(" ")??''}`;

};
var moves_in = function (pattern) {
return squint_core.count(squint_core.filterv((function (c) {
return (c === "x");

}), pattern.split("")));

};
var read_figure = function (text, n) {
const vec___1_4 = text.trim().split((new RegExp("\\s+")));
const seq___2_5 = squint_core.seq(vec___1_4);
const first___3_6 = squint_core.first(seq___2_5);
const seq___2_7 = squint_core.next(seq___2_5);
const pattern_8 = first___3_6;
const moves_9 = seq___2_7;
const moves_10 = squint_core.mapv((function (x) {
return Number(x.replace("−", "-"));

}), ((squint_core.truth_(moves_9)) ? (moves_9) : ([])));
if (squint_core.not((new RegExp("^[x-]+$")).test(pattern_8))) {
return ({"why": "write its pattern, x where a note begins and - where it goes on, then its moves in steps"})} else {
if (!(squint_core.count(pattern_8) === n)) {
return ({"why": `${"its pattern has "}${squint_core.count(pattern_8)??''}${" parts, and the beat "}${n??''}`})} else {
if ((moves_in(pattern_8) < 2)) {
return ({"why": "a figure has two notes or more"})} else {
if (!(squint_core.count(moves_10) === moves_in(pattern_8))) {
return ({"why": `${"a pattern of "}${moves_in(pattern_8)??''}${" notes has "}${moves_in(pattern_8)??''}${" moves, the last to the next beat"}`})} else {
if (!squint_core.every_QMARK_((function (x) {
const and_11_12 = Number.isInteger(x);
if (squint_core.truth_(and_11_12)) {
if (!(x === 0)) {
if ((Math.abs(x) <= 7)) {
return !(Math.abs(x) === 6)} else {
return false}} else {
return false}} else {
return and_11_12};

}), moves_10)) {
return ({"why": "a move is a number of steps, up or down (-): 1 to 5, or 7"})} else {
if ((Math.abs(squint_core.reduce(squint_core._PLUS_, 0, moves_10)) > 7)) {
return ({"why": "it goes further than an octave"})} else {
return ({"id": id_of(pattern_8, moves_10), "pattern": pattern_8, "moves": moves_10})}}}}}};

};
var read_figures = function (text, n) {
const out_1 = [];
const wrong_2 = [];
for (let G__3 of squint_core.iterable(squint_core.filterv((function (s) {
return !(s.trim() === "");

}), ((squint_core.truth_(text)) ? (text) : ("")).split((new RegExp("[,;\\n]")))))) {
const piece_4 = G__3;
const f_5 = read_figure(piece_4, n);
if (squint_core.truth_(squint_core.get(f_5, "why"))) {
wrong_2.push(({"text": piece_4.trim(), "why": squint_core.get(f_5, "why")}))} else {
if (squint_core.not(squint_core.some((function (x) {
return (squint_core.get(x, "id") === squint_core.get(f_5, "id"));

}), out_1))) {
out_1.push(f_5)} else {
}}
};
return ({"figures": out_1, "wrong": wrong_2});

};
var patterns_for = function (n) {
const G__6_1 = n;
switch (G__6_1) {case 3:
return ["xxx", "-xx"];

break;
case 6:
return ["x-x-xx", null];

break;
default:
return ["xxxx", "-xxx"]};

};
var own = function (P, n) {
const vec___1_4 = patterns_for(n);
const whole_5 = squint_core.nth(vec___1_4, 0, null);
const late_6 = squint_core.nth(vec___1_4, 1, null);
const k_7 = moves_in(whole_5);
const out_8 = [];
const add_9 = (function (pattern, moves, M) {
const f_10 = read_figure(id_of(pattern, moves), n);
if (((squint_core.not(squint_core.get(f_10, "why"))) && (squint_core.not(squint_core.some((function (x) {
return (squint_core.get(x, "id") === squint_core.get(f_10, "id"));

}), out_8))))) {
return out_8.push(squint_core.assoc(f_10, "times", (() => {
const or_11_12 = squint_core.get(M, "times");
if (squint_core.truth_(or_11_12)) {
return or_11_12} else {
return 1};

})(), "from", "melody"));
};

});
for (let G__13 of squint_core.iterable(m.motives(P))) {
const M_14 = G__13;
if ((squint_core.count(squint_core.get(M_14, "moves")) >= k_7)) {
add_9(whole_5, squint_core.get(M_14, "moves").slice(0, k_7), M_14)}
};
if (squint_core.truth_(late_6)) {
for (let G__15 of squint_core.iterable(m.motives(P))) {
const M_16 = G__15;
if ((squint_core.count(squint_core.get(M_16, "moves")) >= k_7)) {
add_9(late_6, squint_core.get(M_16, "moves").slice(1, k_7), M_16)}
}};
return out_8;

};
var offered = function (P, n) {
const mine_1 = own(P, n);
const of_2 = (function (id) {
return squint_core.some((function (p__7) {
const vec___3_6 = p__7;
const k_7 = squint_core.nth(vec___3_6, 0, null);
const ps_8 = squint_core.nth(vec___3_6, 1, null);
if ((k_7 === id)) {
return ps_8;
};

}), known);

});
return squint_core.vec(squint_core.concat(squint_core.mapv((function (f) {
return squint_core.assoc(f, "of", of_2(squint_core.get(f, "id")));

}), mine_1), (((n === 4)) ? (squint_core.keep((function (p__8) {
const vec___9_12 = p__8;
const id_13 = squint_core.nth(vec___9_12, 0, null);
const ps_14 = squint_core.nth(vec___9_12, 1, null);
if (squint_core.truth_(squint_core.some((function (f) {
return (squint_core.get(f, "id") === id_13);

}), mine_1))) {
return null} else {
return squint_core.assoc(read_figure(id_13, 4), "of", ps_14, "from", "bach");
};

}), known)) : ([]))));

};
var midi_in = function (chord, s) {
return l.midi_of(s, squint_core.get(chord, "letters")[squint_core.mod(s, 7)]);

};
var places = function (chord, top, under, low, key) {
const out_1 = [];
const tones_2 = squint_core.mapv((function (f) {
return pc((7 * (84 + f)));

}), squint_core.get(chord, "tones"));
const third_3 = squint_core.nth(tones_2, 1);
const seventh_4 = squint_core.nth(tones_2, 3, null);
const leading_5 = pc(((7 * (84 + squint_core.get(key, "tonic"))) + 11));
const dominant_6 = ((squint_core.nth(squint_core.get(chord, "tones"), 1) - squint_core.nth(squint_core.get(chord, "tones"), 0)) === 4);
const notes_7 = (function (v, hi) {
return squint_core.filterv(squint_core.some_QMARK_, squint_core.mapv((function (s) {
if (!(squint_core.get(chord, "letters")[squint_core.mod(s, 7)] == null)) {
const x_8 = midi_in(chord, s);
if ((((x_8 >= squint_core.nth(squint_core.nth(room, v), 0))) && ((((x_8 <= squint_core.nth(squint_core.nth(room, v), 1))) && ((x_8 <= hi)))))) {
return [s, x_8];
};
};

}), squint_core.range(20, 46)));

});
for (let G__9 of squint_core.iterable(notes_7(1, under))) {
const vec___10_13 = G__9;
const a_14 = squint_core.nth(vec___10_13, 0, null);
const am_15 = squint_core.nth(vec___10_13, 1, null);
for (let G__16 of squint_core.iterable(notes_7(2, am_15))) {
const vec___17_20 = G__16;
const t_21 = squint_core.nth(vec___17_20, 0, null);
const tm_22 = squint_core.nth(vec___17_20, 1, null);
if ((((tm_22 >= low)) && (((!(a_14 === t_21)) || ((am_15 === tm_22)))))) {
const ps_23 = [pc(top), pc(am_15), pc(tm_22), pc(low)];
const times_24 = (function (x) {
return squint_core.count(squint_core.filterv((function (y) {
return (x === y);

}), ps_23));

});
out_1.push(({"s": [null, a_14, t_21, null], "m": [top, am_15, tm_22, low], "cost": ((((times_24(third_3) === 0)) ? (50) : (0)) + (((times_24(squint_core.nth(tones_2, 0)) === 0)) ? (3) : (0)) + ((squint_core.truth_(((squint_core.truth_(seventh_4)) ? ((times_24(seventh_4) === 0)) : (seventh_4)))) ? (3) : (0)) + ((squint_core.truth_(((squint_core.truth_(seventh_4)) ? ((times_24(seventh_4) > 1)) : (seventh_4)))) ? (50) : (0)) + ((squint_core.truth_(((dominant_6) ? ((times_24(third_3) > 1)) : (dominant_6)))) ? ((((third_3 === leading_5)) ? (50) : (1.5))) : (0)) + ((((!(third_3 === leading_5)) && ((times_24(leading_5) > 1)))) ? (50) : (0)) + ((((top - am_15) > 12)) ? (2) : (0)) + ((((am_15 - tm_22) > 12)) ? (2) : (0)) + (((am_15 === tm_22)) ? (1) : (0)) + (((tm_22 === low)) ? (2) : (0)))}))}
}
};
const out_25 = squint_core.sort_by("cost", out_1);
const best_26 = squint_core.get(squint_core.nth(out_25, 0, ({"cost": 0})), "cost");
return squint_core.vec(squint_core.filterv((function (x) {
return (squint_core.get(x, "cost") < (best_26 + 8));

}), out_25)).slice(0, 90);

};
var STAYS = 1;
var RETURNS = 2.5;
var way_of = function (from, to, semis, stays) {
const d_1 = Math.abs((to - from));
const x_2 = Math.abs(semis);
if ((d_1 === 0)) {
if ((x_2 === 0)) {
return stays} else {
return 9}} else {
if ((((x_2 === 6)) || ((((x_2 > 9)) || ((((d_1 === 1)) && ((x_2 > 2)))))))) {
return 9} else {
if ((d_1 === 1)) {
return 0.1} else {
if ((d_1 === 2)) {
return 0.6} else {
if ((d_1 === 3)) {
return 1.6} else {
return 2.6}}}}};

};
var ground = function (P, r) {
const by_4 = squint_core.into(({}), squint_core.map((function (c) {
return [squint_core.get(c, "id"), c];

}), squint_core.get(P, "chords")));
const vec___1_5 = squint_core.get(r, "lines");
const tune_6 = squint_core.nth(vec___1_5, 0, null);
const __7 = squint_core.nth(vec___1_5, 1, null);
const __8 = squint_core.nth(vec___1_5, 2, null);
const bass_9 = squint_core.nth(vec___1_5, 3, null);
const at_10 = (function (line, t) {
return m.note_at(line, t);

});
return ({"end": (squint_core.get(P, "T") - squint_core.get(P, "last")), "beats": squint_core.mapv((function (q) {
const t_11 = (l.BEAT * q);
const chord_12 = squint_core.get(by_4, squint_core.nth(squint_core.get(r, "ids"), q));
const top_13 = at_10(tune_6, t_11);
const end_14 = at_10(tune_6, (t_11 + 1.75));
const low_15 = at_10(bass_9, t_11);
return ({"chord": chord_12, "top": squint_core.get(top_13, "midi"), "end": squint_core.get(end_14, "midi"), "low": low_15, "low-step": l.step_of(squint_core.get(low_15, "midi"), squint_core.get(low_15, "fifths")), "places": places(chord_12, squint_core.get(top_13, "midi"), squint_core.min(squint_core.get(top_13, "midi"), squint_core.get(end_14, "midi")), squint_core.get(low_15, "midi"), ((squint_core.truth_(squint_core.get(P, "keys"))) ? (squint_core.nth(squint_core.get(P, "keys"), q)) : (squint_core.get(P, "key"))))});

}), squint_core.range(squint_core.get(P, "T")))});

};
var goings = function (P, r, G, f, q, graces_QMARK_) {
const here_1 = squint_core.nth(squint_core.get(G, "beats"), q);
const next_2 = squint_core.nth(squint_core.get(G, "beats"), (q + 1));
const late_3 = p.late_QMARK_(squint_core.get(f, "pattern"));
const out_4 = [];
const has_5 = squint_core.get(squint_core.get(here_1, "chord"), "letters");
const then_6 = squint_core.get(squint_core.get(next_2, "chord"), "letters");
for (let G__7 of squint_core.iterable([1, 2, 3])) {
const v_8 = G__7;
const B_9 = m.beat_of(P, r, squint_core.get(f, "pattern"), v_8, q);
const steps_of_10 = (function (b) {
if ((v_8 === 3)) {
return [squint_core.get(b, "low-step")]} else {
return squint_core.vec((new Set(squint_core.mapv((function (x) {
return squint_core.nth(squint_core.get(x, "s"), v_8);

}), squint_core.get(b, "places")))))};

});
const new_bass_11 = (((v_8 === 3)) && ((squint_core.get(squint_core.get(here_1, "low"), "at") === (l.BEAT * q))));
const to_notes_12 = steps_of_10(next_2);
if (squint_core.truth_(((squint_core.truth_(late_3)) ? (new_bass_11) : (late_3)))) {
} else {
for (let G__13 of squint_core.iterable(steps_of_10(here_1))) {
const s0_14 = G__13;
for (let G__15 of squint_core.iterable(((squint_core.truth_(late_3)) ? ((((v_8 === 3)) ? ([1, -1, 2, -2]) : ([0, 1, -1, 2, -2, 3, -3, 4, -4]))) : ([null])))) {
const come_16 = G__15;
const moves_17 = ((squint_core.truth_(late_3)) ? (squint_core.into([come_16], squint_core.get(f, "moves"))) : (squint_core.get(f, "moves")));
const steps_18 = squint_core.reduce((function (acc, d) {
return squint_core.conj(acc, (acc.at(-1) + d));

}), [s0_14], moves_17);
const to_19 = steps_18.at(-1);
if (squint_core.truth_((() => {
const and_20_21 = to_notes_12.includes(to_19);
if (squint_core.truth_(and_20_21)) {
return m.proper_QMARK_(B_9, steps_18, graces_QMARK_)} else {
return and_20_21};

})())) {
const y_22 = ({"midi": (((v_8 === 3)) ? (squint_core.get(squint_core.get(next_2, "low"), "midi")) : (midi_in(squint_core.get(next_2, "chord"), to_19))), "fifths": then_6[squint_core.mod(to_19, 7)]});
const hits_23 = [];
const ns_24 = ((!(y_22["fifths"] == null)) ? (m.judged(B_9, steps_18.slice(0, -1), y_22, hits_23, (((v_8 === 3)) ? ([0]) : ([0, 3])))) : (null));
if (squint_core.truth_(((squint_core.truth_(ns_24)) ? (squint_core.empty_QMARK_(hits_23)) : (ns_24)))) {
const ms_25 = squint_core.mapv((function (n) {
return squint_core.get(n, "midi");

}), ns_24.slice(1));
out_4.push(({"open": (has_5[squint_core.mod(steps_18.at(-2), 7)] == null), "late": late_3, "moves": moves_17, "voice": v_8, "lo": squint_core.reduce(squint_core.min, 999, ms_25), "from": s0_14, "strain": (() => {
const or_26_27 = squint_core.get(f, "strain");
if (squint_core.truth_(or_26_27)) {
return or_26_27} else {
return 0};

})(), "come": Math.abs(((squint_core.truth_(come_16)) ? (come_16) : (0))), "last": ms_25.at(-1), "hi": squint_core.reduce(squint_core.max, 0, ms_25), "to": to_19}))}}
}
}}
};
return out_4;

};
var fits = function (P, r, f, graces_QMARK_) {
const G_1 = ground(P, r);
return ({"of": squint_core.get(G_1, "end"), "on": squint_core.count(squint_core.filterv((function (q) {
return squint_core.seq(goings(P, r, G_1, f, q, graces_QMARK_));

}), squint_core.range(squint_core.get(G_1, "end"))))});

};
var home_QMARK_ = function (f) {
if (squint_core.not(p.late_QMARK_(squint_core.get(f, "pattern")))) {
return (squint_core.reduce(squint_core._PLUS_, 0, squint_core.get(f, "moves")) === 0)} else {
return false};

};
var usual = function (P, r, graces_QMARK_, n) {
const worth_1 = (function (f) {
const x_2 = fits(P, r, f, graces_QMARK_);
return squint_core.assoc(f, "on", squint_core.get(x_2, "on"), "beats", squint_core.get(x_2, "of"), "worth", ((squint_core.get(x_2, "on") / squint_core.get(x_2, "of")) * Math.sqrt((() => {
const or_3_4 = squint_core.get(f, "times");
if (squint_core.truth_(or_3_4)) {
return or_3_4} else {
return 1};

})()) * ((squint_core.truth_(home_QMARK_(f))) ? (0.3) : (1))));

});
const good_5 = (function (fs) {
return squint_core.vec(squint_core.sort_by((function (f) {
return (-(squint_core.get(f, "worth")));

}), squint_core.filterv((function (f) {
return (squint_core.get(f, "on") >= (0.1 * squint_core.get(f, "beats")));

}), squint_core.mapv(worth_1, fs))));

});
const mine_6 = good_5(own(P, n));
const whole_7 = squint_core.filterv((function (f) {
return squint_core.not(p.late_QMARK_(squint_core.get(f, "pattern")));

}), mine_6);
const tail_8 = (function (f) {
return squint_core.get(f, "moves").slice(((squint_core.truth_(p.late_QMARK_(squint_core.get(f, "pattern")))) ? (0) : (1))).join(" ");

});
const first3_9 = whole_7.slice(0, 3);
const late_10 = squint_core.filterv((function (f) {
const and_11_12 = p.late_QMARK_(squint_core.get(f, "pattern"));
if (squint_core.truth_(and_11_12)) {
return squint_core.not(squint_core.some((function (x) {
return (tail_8(x) === tail_8(f));

}), first3_9))} else {
return and_11_12};

}), mine_6);
const chosen_13 = squint_core.vec(squint_core.concat(first3_9, late_10.slice(0, (USED - squint_core.count(first3_9)))));
if ((((squint_core.count(chosen_13) >= USED)) || (!(n === 4)))) {
return chosen_13} else {
return squint_core.vec(squint_core.concat(chosen_13, squint_core.filterv((function (f) {
return squint_core.not(squint_core.some((function (x) {
return (squint_core.get(x, "id") === squint_core.get(f, "id"));

}), chosen_13));

}), good_5(squint_core.mapv((function (p__9) {
const vec___14_17 = p__9;
const id_18 = squint_core.nth(vec___14_17, 0, null);
const ps_19 = squint_core.nth(vec___14_17, 1, null);
return squint_core.assoc(read_figure(id_18, 4), "from", "bach", "times", squint_core.count(ps_19));

}), known))).slice(0, (USED - squint_core.count(chosen_13)))))};

};
var crossings = function (P, r, G, q, goes, stays, returns) {
const here_1 = squint_core.nth(squint_core.get(G, "beats"), q);
const next_2 = squint_core.nth(squint_core.get(G, "beats"), (q + 1));
const as_3 = squint_core.get(here_1, "places");
const bs_4 = squint_core.get(next_2, "places");
const still_5 = (q >= squint_core.get(G, "end"));
const chord_6 = squint_core.get(here_1, "chord");
const changes_7 = !(squint_core.get(chord_6, "id") === squint_core.get(squint_core.get(next_2, "chord"), "id"));
const seventh_8 = (((squint_core.count(squint_core.get(chord_6, "tones")) > 3)) ? (pc((7 * (84 + squint_core.nth(squint_core.get(chord_6, "tones"), 3))))) : (null));
const A_9 = [];
const B_10 = [];
const cost_11 = [];
const figure_12 = [];
const go_13 = [];
const by_14 = ({});
const put_15 = (function (a, b, c, f, g) {
A_9.push(a);
B_10.push(b);
cost_11.push(c);
figure_12.push(f);
return go_13.push(g);

});
for (let G__16 of squint_core.iterable(squint_core.map_indexed(squint_core.vector, goes))) {
const vec___17_20 = G__16;
const i_21 = squint_core.nth(vec___17_20, 0, null);
const gs_22 = squint_core.nth(vec___17_20, 1, null);
for (let G__23 of squint_core.iterable(gs_22)) {
const g_24 = G__23;
const k_25 = `${squint_core.get(g_24, "voice")??''}${" "}${squint_core.get(g_24, "from")??''}${" "}${squint_core.get(g_24, "to")??''}`;
(() => {
const or_26_27 = by_14[k_25];
if (squint_core.truth_(or_26_27)) {
return or_26_27} else {
return (by_14[k_25] = [])};

})().push(squint_core.assoc(g_24, "figure", i_21))
}
};
for (let G__28 of squint_core.iterable(squint_core.map_indexed(squint_core.vector, as_3))) {
const vec___29_32 = G__28;
const ia_33 = squint_core.nth(vec___29_32, 0, null);
const a_34 = squint_core.nth(vec___29_32, 1, null);
for (let G__35 of squint_core.iterable(squint_core.map_indexed(squint_core.vector, bs_4))) {
const vec___36_39 = G__35;
const ib_40 = squint_core.nth(vec___36_39, 0, null);
const b_41 = squint_core.nth(vec___36_39, 1, null);
const am_42 = squint_core.get(a_34, "m");
const bm_43 = squint_core.get(b_41, "m");
const clean_44 = (function (from) {
let i_45 = 0;
let j_46 = 1;
while(true){
if ((i_45 === 3)) {
return true} else {
if ((j_46 === 4)) {
let G__47 = (i_45 + 1);
let G__48 = (i_45 + 2);
i_45 = G__47;
j_46 = G__48;
continue;
} else {
if ((((i_45 === 0)) && ((j_46 === 3)))) {
let G__49 = i_45;
let G__50 = (j_46 + 1);
i_45 = G__49;
j_46 = G__50;
continue;
} else {
if (((!(from[i_45] === bm_43[i_45])) && (((!(from[j_46] === bm_43[j_46])) && ((((perfect(from[i_45], from[j_46]) >= 0)) && ((perfect(from[i_45], from[j_46]) === perfect(bm_43[i_45], bm_43[j_46]))))))))) {
return false} else {
let G__51 = i_45;
let G__52 = (j_46 + 1);
i_45 = G__51;
j_46 = G__52;
continue;
}}}};
;break;
}
;

});
if (squint_core.truth_((() => {
const and_53_54 = clean_44(am_42);
if (squint_core.truth_(and_53_54)) {
if ((squint_core.get(here_1, "top") === squint_core.get(here_1, "end"))) {
return true} else {
return clean_44([squint_core.get(here_1, "end"), am_42[1], am_42[2], am_42[3]])}} else {
return and_53_54};

})())) {
const ways_55 = squint_core.mapv((function (v) {
if ((v === 0)) {
return 0} else {
return way_of(squint_core.nth(squint_core.get(a_34, "s"), v), squint_core.nth(squint_core.get(b_41, "s"), v), (bm_43[v] - am_42[v]), stays)};

}), [0, 1, 2]);
const falls_56 = squint_core.reduce(squint_core._PLUS_, 0, squint_core.mapv((function (v) {
if (squint_core.truth_(((changes_7) ? (((!(seventh_8 == null)) && ((((pc(am_42[v]) === seventh_8)) && (squint_core.not([0, 1, 2].includes((am_42[v] - bm_43[v])))))))) : (changes_7)))) {
return 6} else {
return 0};

}), [1, 2]));
const base_57 = (squint_core.get(b_41, "cost") + falls_56 + ((still_5) ? ((4 * (squint_core.nth(ways_55, 1) + squint_core.nth(ways_55, 2)))) : (0)));
put_15(ia_33, ib_40, (base_57 + squint_core.nth(ways_55, 1) + squint_core.nth(ways_55, 2)), -1, null);
if (still_5) {
} else {
const best_58 = ({});
for (let G__59 of squint_core.iterable([1, 2, 3])) {
const v_60 = G__59;
for (let G__61 of squint_core.iterable((() => {
const or_62_63 = by_14[`${v_60??''}${" "}${(((v_60 === 3)) ? (squint_core.get(here_1, "low-step")) : (squint_core.nth(squint_core.get(a_34, "s"), v_60)))??''}${" "}${(((v_60 === 3)) ? (squint_core.get(next_2, "low-step")) : (squint_core.nth(squint_core.get(b_41, "s"), v_60)))??''}`];
if (squint_core.truth_(or_62_63)) {
return or_62_63} else {
return []};

})())) {
const g_64 = G__61;
if ((((((v_60 === 1)) || ((((am_42[1] > squint_core.get(g_64, "hi"))) || ((v_60 === 3)))))) && ((((((v_60 === 2)) || ((((am_42[2] < squint_core.get(g_64, "lo"))) || ((v_60 === 3)))))) && (((((!(v_60 === 3)) || ((am_42[2] > squint_core.get(g_64, "hi"))))) && (squint_core.every_QMARK_((function (u) {
if ((u === v_60)) {
return true} else {
if ((am_42[u] === bm_43[u])) {
return true} else {
if ((squint_core.get(g_64, "last") === bm_43[v_60])) {
return true} else {
const x_65 = perfect(squint_core.get(g_64, "last"), am_42[u]);
if ((x_65 === -1)) {
return true} else {
return !(x_65 === perfect(bm_43[v_60], bm_43[u]))};
}}};

}), [1, 2])))))))) {
const c_66 = (base_57 + (((v_60 === 1)) ? (0) : (squint_core.nth(ways_55, 1))) + (((v_60 === 2)) ? (0) : (squint_core.nth(ways_55, 2))) + squint_core.get(g_64, "strain") + (0.25 * squint_core.get(g_64, "come")) + (((v_60 === 3)) ? (0.5) : (0)) + (((squint_core.get(g_64, "from") === squint_core.get(g_64, "to"))) ? (returns) : (0)));
const k_67 = ((4 * squint_core.get(g_64, "figure")) + v_60);
const had_68 = best_58[k_67];
if ((((had_68 == null)) || ((c_66 < squint_core.get(had_68, "cost"))))) {
(best_58[k_67] = ({"cost": c_66, "go": g_64}))}}
}
};
for (let G__69 of squint_core.iterable(Object.values(best_58))) {
const x_70 = G__69;
put_15(ia_33, ib_40, squint_core.get(x_70, "cost"), squint_core.get(squint_core.get(x_70, "go"), "figure"), squint_core.get(x_70, "go"))
}}}
}
};
return ({"a": A_9, "b": B_10, "cost": cost_11, "figure": figure_12, "go": go_13, "size": squint_core.count(bs_4)});

};
var walk = function (beats, first_costs, worth, orders, bonus, kin) {
const n_1 = squint_core.count(beats);
const back_2 = [];
const long$_3 = squint_core.reduce(squint_core.max, 1, squint_core.map(squint_core.count, orders));
const places_4 = ((squint_core.count(orders) * 3 * long$_3) + 1);
const S_5 = (4 * places_4);
const state_6 = (function (o, v, p) {
return (1 + (((o * 3) + (v - 1)) * long$_3) + p);

});
let q_7 = 0;
let now_8 = squint_core.vec(squint_core.mapcat((function (c) {
return squint_core.into([c], (new Array((S_5 - 1))).fill(Infinity));

}), first_costs));
while(true){
if ((q_7 === n_1)) {
const end_9 = squint_core.reduce((function (b, i) {
if ((((squint_core.mod(i, S_5) < 4)) && ((now_8[i] < now_8[b])))) {
return i} else {
return b};

}), 0, squint_core.range(squint_core.count(now_8)));
if (squint_core.truth_(Number.isFinite(now_8[end_9]))) {
let q_10 = (n_1 - 1);
let at_11 = end_9;
let way_12 = [];
let in$_13 = [];
while(true){
if ((q_10 < 0)) {
return ({"way": squint_core.vec(way_12.reverse()), "in": squint_core.vec(in$_13.reverse())})} else {
const vec___14_17 = back_2[q_10];
const from_18 = squint_core.nth(vec___14_17, 0, null);
const came_19 = squint_core.nth(vec___14_17, 1, null);
const k_20 = from_18[at_11];
way_12.push(k_20);
in$_13.push(Math.floor((squint_core.mod(at_11, S_5) / 4)));
let G__21 = (q_10 - 1);
let G__22 = ((S_5 * squint_core.get(squint_core.nth(beats, q_10), "a")[k_20]) + came_19[at_11]);
let G__23 = way_12;
let G__24 = in$_13;
q_10 = G__21;
at_11 = G__22;
way_12 = G__23;
in$_13 = G__24;
continue;
};
;break;
}
;
};
} else {
const X_25 = squint_core.nth(beats, q_7);
const A_26 = squint_core.get(X_25, "a");
const B_27 = squint_core.get(X_25, "b");
const C_28 = squint_core.get(X_25, "cost");
const F_29 = squint_core.get(X_25, "figure");
const go_30 = squint_core.get(X_25, "go");
const w_31 = worth(q_7);
const size_32 = (S_5 * squint_core.get(X_25, "size"));
const then_33 = (new Array(size_32)).fill(Infinity);
const from_34 = (new Array(size_32)).fill(-1);
const came_35 = (new Array(size_32)).fill(0);
const m_36 = squint_core.count(A_26);
const best_37 = (function (k, s0) {
const g_38 = go_30[k];
const shut_39 = ((squint_core.truth_(((squint_core.truth_(g_38)) ? ((() => {
const and_40_41 = squint_core.get(g_38, "late");
if (squint_core.truth_(and_40_41)) {
return (squint_core.get(g_38, "come") === 0)} else {
return and_40_41};

})()) : (g_38)))) ? (squint_core.get(g_38, "voice")) : (-1));
const a_42 = ((S_5 * A_26[k]) + (4 * s0));
let i_43 = 0;
let b_44 = -1;
while(true){
if ((i_43 === 4)) {
return b_44} else {
let G__45 = (i_43 + 1);
let G__46 = ((squint_core.truth_(((!(i_43 === shut_39)) && ((() => {
const and_47_48 = Number.isFinite(now_8[(a_42 + i_43)]);
if (squint_core.truth_(and_47_48)) {
if ((b_44 < 0)) {
return true} else {
return (now_8[(a_42 + i_43)] < now_8[(a_42 + b_44)])}} else {
return and_47_48};

})())))) ? (i_43) : (b_44));
i_43 = G__45;
b_44 = G__46;
continue;
};
;break;
}
;

});
const reach_49 = (function (k, worth, s0, s1) {
const o_50 = best_37(k, s0);
if ((o_50 >= 0)) {
const c_51 = ((now_8[((S_5 * A_26[k]) + (4 * s0) + o_50)] + C_28[k]) - worth);
const g_52 = go_30[k];
const b_53 = ((S_5 * B_27[k]) + (4 * s1) + ((squint_core.truth_(((squint_core.truth_(g_52)) ? (squint_core.get(g_52, "open")) : (g_52)))) ? (squint_core.get(g_52, "voice")) : (0)));
if ((c_51 < then_33[b_53])) {
(then_33[b_53] = c_51);
(from_34[b_53] = k);
return (came_35[b_53] = ((4 * s0) + o_50));
};
};

});
let k_54 = 0;
while(true){
if ((k_54 < m_36)) {
const x_55 = F_29[k_54];
const n_f_56 = squint_core.count(w_31);
const own_57 = (x_55 < n_f_56);
const f_58 = ((own_57) ? (x_55) : ((x_55 - n_f_56)));
const mine_59 = (((f_58 < 0)) ? (0) : (((own_57) ? (w_31[f_58]) : ((-(kin))))));
if (own_57) {
reach_49(k_54, mine_59, 0, 0)};
if ((f_58 >= 0)) {
const v_60 = squint_core.get(go_30[k_54], "voice");
let o_61 = 0;
while(true){
if ((o_61 < squint_core.count(orders))) {
const order_62 = orders[o_61];
const L_63 = squint_core.count(order_62);
let p_64 = 0;
while(true){
if ((p_64 < L_63)) {
if ((((order_62[p_64] === f_58)) && (!(((order_62[(p_64 + 1)] === f_58)) && ((squint_core.get(go_30[k_54], "from") === squint_core.get(go_30[k_54], "to"))))))) {
reach_49(k_54, (mine_59 + bonus), (((p_64 === 0)) ? (0) : (state_6(o_61, v_60, (p_64 - 1)))), (((p_64 === (L_63 - 1))) ? (0) : (state_6(o_61, v_60, p_64))))};
let G__65 = (p_64 + 1);
p_64 = G__65;
continue;
};break;
}
;
let G__66 = (o_61 + 1);
o_61 = G__66;
continue;
};break;
}
};
let G__67 = (k_54 + 1);
k_54 = G__67;
continue;
};break;
}
;
back_2.push([from_34, came_35]);
let G__68 = (q_7 + 1);
let G__69 = then_33;
q_7 = G__68;
now_8 = G__69;
continue;
};
;break;
}
;

};
var STRAINS = ({"step": 1, "way": 0.5});
var kin_of = function (f) {
const ms_1 = squint_core.get(f, "moves");
const n_2 = squint_core.count(ms_1);
const end_3 = squint_core.nth(ms_1, (n_2 - 1));
const out_4 = [];
const add_5 = (function (xs, strain) {
const y_6 = read_figure(id_of(squint_core.get(f, "pattern"), xs), squint_core.count(squint_core.get(f, "pattern")));
const strain_7 = (strain + ((((end_3 * xs.at(-1)) > 0)) ? (0) : (squint_core.get(STRAINS, "way"))));
if (((squint_core.not(squint_core.get(y_6, "why"))) && (((!(squint_core.get(y_6, "id") === squint_core.get(f, "id"))) && (((squint_core.not(home_QMARK_(y_6))) && (squint_core.not(squint_core.some((function (x) {
return (squint_core.get(x, "id") === squint_core.get(y_6, "id"));

}), out_4))))))))) {
return out_4.push(squint_core.assoc(y_6, "strain", strain_7));
};

});
const lands_8 = [end_3, 1, -1, 2, -2, 3, -3, 4, -4];
const sizes_9 = (function (x) {
if ((Math.abs(x) >= 2)) {
return squint_core.mapv((function (d) {
return (d * Math.sign(x));

}), [1, 2, 3, 4, 5, 7])} else {
return [x]};

});
const inner_10 = ms_1.slice(0, -1);
for (let G__11 of squint_core.iterable(squint_core.reduce((function (acc, x) {
return squint_core.vec(squint_core.mapcat((function (had) {
return squint_core.mapv((function (d) {
return squint_core.conj(had, d);

}), sizes_9(x));

}), acc));

}), [[]], inner_10))) {
const xs_12 = G__11;
for (let G__13 of squint_core.iterable(lands_8)) {
const last_14 = G__13;
add_5(squint_core.conj(xs_12, last_14), 0)
}
};
for (let G__15 of squint_core.iterable(squint_core.map_indexed(squint_core.vector, inner_10))) {
const vec___16_19 = G__15;
const i_20 = squint_core.nth(vec___16_19, 0, null);
const x_21 = squint_core.nth(vec___16_19, 1, null);
if ((Math.abs(x_21) === 1)) {
add_5(squint_core.assoc(ms_1, i_20, (2 * x_21)), squint_core.get(STRAINS, "step"))}
};
return out_4;

};
var LONG = 4;
var BONUS = 3;
var KIN = 0.5;
var OFFERED = 8;
var phrases_in = function (in$, lead) {
return squint_core.vec(squint_core.keep((function (q) {
if ((((squint_core.nth(in$, q) > 0)) && ((((q === 0)) || ((squint_core.nth(in$, (q - 1)) === 0)))))) {
return ({"from": q, "voice": squint_core.get(squint_core.nth(lead, q), "voice")});
};

}), squint_core.range(squint_core.count(in$))));

};
var orders_of = function (goes, figs, end, long$) {
const n_1 = squint_core.count(figs);
const late_2 = squint_core.mapv((function (f) {
return p.late_QMARK_(squint_core.get(f, "pattern"));

}), figs);
const tos_3 = squint_core.mapv((function (gs) {
const by_4 = ({});
for (let G__5 of squint_core.iterable(squint_core.map_indexed(squint_core.vector, gs))) {
const vec___6_9 = G__5;
const f_10 = squint_core.nth(vec___6_9, 0, null);
const xs_11 = squint_core.nth(vec___6_9, 1, null);
for (let G__12 of squint_core.iterable(xs_11)) {
const g_13 = G__12;
for (let G__14 of squint_core.iterable(squint_core.into([`${f_10??''}${" "}${squint_core.get(g_13, "voice")??''}${" "}${squint_core.get(g_13, "from")??''}`], ((squint_core.truth_((() => {
const and_15_16 = squint_core.get(g_13, "late");
if (squint_core.truth_(and_15_16)) {
return (squint_core.get(g_13, "come") === 0)} else {
return and_15_16};

})())) ? ([]) : ([`${f_10??''}${" "}${squint_core.get(g_13, "voice")??''}${" "}${(squint_core.get(g_13, "from") + 0.5)}`]))))) {
const k_17 = G__14;
(() => {
const or_18_19 = by_4[k_17];
if (squint_core.truth_(or_18_19)) {
return or_18_19} else {
return (by_4[k_17] = (new Set()))};

})().add((squint_core.get(g_13, "to") + ((squint_core.truth_(squint_core.get(g_13, "open"))) ? (0.5) : (0))))
}
}
};
return by_4;

}), goes);
const froms_20 = squint_core.mapv((function (gs) {
const by_21 = ({});
for (let G__22 of squint_core.iterable(squint_core.map_indexed(squint_core.vector, gs))) {
const vec___23_26 = G__22;
const f_27 = squint_core.nth(vec___23_26, 0, null);
const xs_28 = squint_core.nth(vec___23_26, 1, null);
for (let G__29 of squint_core.iterable(xs_28)) {
const g_30 = G__29;
const k_31 = `${f_27??''}${" "}${squint_core.get(g_30, "voice")??''}`;
(() => {
const or_32_33 = by_21[k_31];
if (squint_core.truth_(or_32_33)) {
return or_32_33} else {
return (by_21[k_31] = (new Set()))};

})().add(squint_core.get(g_30, "from"))
}
};
return by_21;

}), goes);
const goes_on_34 = (function (order, q, v) {
let p_35 = 0;
let at_36 = squint_core.get(squint_core.nth(froms_20, q), `${squint_core.nth(order, 0)??''}${" "}${v??''}`);
while(true){
if ((((at_36 == null)) || ((at_36.size === 0)))) {
return false} else {
if ((p_35 === squint_core.count(order))) {
return true} else {
const next_37 = (new Set());
for (let G__38 of squint_core.iterable(at_36)) {
const s_39 = G__38;
for (let G__40 of squint_core.iterable((() => {
const or_41_42 = squint_core.get(squint_core.nth(tos_3, (q + p_35)), `${squint_core.nth(order, p_35)??''}${" "}${v??''}${" "}${s_39??''}`);
if (squint_core.truth_(or_41_42)) {
return or_41_42} else {
return []};

})())) {
const t_43 = G__40;
next_37.add(t_43)
}
};
let G__44 = (p_35 + 1);
let G__45 = next_37;
p_35 = G__44;
at_36 = G__45;
continue;
}};
;break;
}
;

});
const all_46 = (() => {
let i_47 = 0;
let acc_48 = [[]];
while(true){
if ((i_47 === long$)) {
return acc_48} else {
let G__49 = (i_47 + 1);
let G__50 = squint_core.vec(squint_core.mapcat((function (o) {
return squint_core.mapv((function (f) {
return squint_core.conj(o, f);

}), squint_core.range(n_1));

}), acc_48));
i_47 = G__49;
acc_48 = G__50;
continue;
};
;break;
}

})();
const often_51 = (function (o, f) {
return squint_core.count(squint_core.filterv((function (x) {
return (x === f);

}), o));

});
const good_52 = squint_core.filterv((function (o) {
const and_53_54 = o.includes(0);
if (squint_core.truth_(and_53_54)) {
if (((new Set(o)).size > 1)) {
if (squint_core.every_QMARK_((function (f) {
return (often_51(o, f) <= often_51(o, 0));

}), squint_core.range(1, n_1))) {
if (squint_core.every_QMARK_((function (i) {
return squint_core.not((() => {
const and_55_56 = squint_core.nth(late_2, squint_core.nth(o, i));
if (squint_core.truth_(and_55_56)) {
return squint_core.nth(late_2, squint_core.nth(o, squint_core.mod((i + 1), long$)))} else {
return and_55_56};

})());

}), squint_core.range(long$))) {
return squint_core.every_QMARK_((function (i) {
if ((squint_core.nth(o, i) === squint_core.nth(o, (i + 1)))) {
return true} else {
return !(squint_core.nth(o, i) === squint_core.nth(o, (i + 2)))};

}), squint_core.range((long$ - 2)))} else {
return false}} else {
return false}} else {
return false}} else {
return and_53_54};

}), all_46);
const times_57 = (function (o) {
let q_58 = 0;
let k_59 = 0;
while(true){
if (((q_58 + long$) > end)) {
return k_59} else {
if (squint_core.truth_(squint_core.some((function (v) {
return goes_on_34(o, q_58, v);

}), [1, 2, 3]))) {
let G__60 = (q_58 + long$);
let G__61 = (k_59 + 1);
q_58 = G__60;
k_59 = G__61;
continue;
} else {
let G__62 = (q_58 + 1);
let G__63 = k_59;
q_58 = G__62;
k_59 = G__63;
continue;
}};
;break;
}
;

});
const found_64 = squint_core.vec(squint_core.sort_by((function (x) {
return (-(squint_core.get(x, "on")));

}), squint_core.mapv((function (o) {
return ({"order": o, "on": times_57(o)});

}), good_52)));
const main_65 = squint_core.filterv((function (x) {
return squint_core.every_QMARK_((function (f) {
return (often_51(squint_core.get(x, "order"), f) < often_51(squint_core.get(x, "order"), 0));

}), squint_core.range(1, n_1));

}), found_64);
if (squint_core.truth_(squint_core.some((function (x) {
return (squint_core.get(x, "on") > 1);

}), main_65))) {
return main_65} else {
return found_64};

};
var parts_of = function (n, beats, amount) {
const ps_1 = PARTS.slice(0, n);
const all_2 = squint_core.reduce(squint_core._PLUS_, 0, ps_1);
return squint_core.mapv((function (x) {
return ((beats * squint_core.get(amounts, amount) * x) / all_2);

}), ps_1);

};
var led = function (P, r, figures, how) {
const map___1_3 = how;
const map___1_4 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___1_3))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___1_3))) ? (map___1_3) : (squint_core.seq_to_map_for_destructuring(map___1_3)))) : (map___1_3));
const amount_5 = squint_core.get(map___1_4, "amount");
const seed_6 = squint_core.get(map___1_4, "seed");
const graces_QMARK__7 = !(squint_core.get(how, "graces") === false);
const figs_8 = ((squint_core.truth_(figures)) ? (figures) : ([])).slice(0, squint_core.count(PARTS));
const T_9 = squint_core.get(P, "T");
if (((squint_core.empty_QMARK_(figs_8)) || ((((squint_core.get(squint_core.get(r, "setting"), "voices") == null)) || ((((squint_core.get(amounts, ((squint_core.truth_(amount_5)) ? (amount_5) : ("bach"))) === 0)) || ((squint_core.count(squint_core.get(r, "lines")) > 4)))))))) {
return squint_core.assoc(r, "lead", null, "order", null, "orders", [], "phrased", [], "told", [])} else {
const G_10 = ground(P, r);
const end_11 = squint_core.get(G_10, "end");
const n_12 = squint_core.count(figs_8);
const by_hand_13 = Array.isArray(squint_core.get(how, "order"));
const phrased_14 = ((squint_core.truth_(by_hand_13)) ? ((((squint_core.count(squint_core.get(how, "order")) > 1)) && (squint_core.every_QMARK_((function (f) {
const and_15_16 = Number.isInteger(f);
if (squint_core.truth_(and_15_16)) {
if ((f >= 0)) {
return (f < n_12)} else {
return false}} else {
return and_15_16};

}), squint_core.get(how, "order"))))) : (((!(squint_core.get(how, "order") === "none")) && ((n_12 > 1)))));
const kins_17 = ((squint_core.truth_(phrased_14)) ? (squint_core.mapv(kin_of, figs_8)) : ([]));
const goes_of_18 = squint_core.mapv((function (q) {
if ((q < end_11)) {
return squint_core.into(squint_core.mapv((function (f) {
return goings(P, r, G_10, f, q, graces_QMARK__7);

}), figs_8), squint_core.mapv((function (ks) {
return squint_core.vec(squint_core.mapcat((function (f) {
return goings(P, r, G_10, f, q, graces_QMARK__7);

}), ks));

}), kins_17))} else {
return []};

}), squint_core.range((T_9 - 1)));
const beats_19 = squint_core.mapv((function (q) {
return crossings(P, r, G_10, q, squint_core.nth(goes_of_18, q), (((squint_core.get(how, "stays") == null)) ? (STAYS) : (squint_core.get(how, "stays"))), (((squint_core.get(how, "returns") == null)) ? (RETURNS) : (squint_core.get(how, "returns"))));

}), squint_core.range((T_9 - 1)));
const could_20 = ((squint_core.truth_(phrased_14)) ? (squint_core.vec(squint_core.filterv((function (x) {
return (squint_core.get(x, "on") > 1);

}), orders_of(squint_core.mapv((function (gs) {
if (squint_core.empty_QMARK_(gs)) {
return gs} else {
return squint_core.mapv((function (i) {
return squint_core.into(squint_core.vec(squint_core.nth(gs, i)), squint_core.nth(gs, (n_12 + i)));

}), squint_core.range(n_12))};

}), goes_of_18), figs_8, end_11, LONG))).slice(0, OFFERED)) : ([]));
const order_21 = ((squint_core.not(phrased_14)) ? (null) : (((squint_core.truth_(by_hand_13)) ? (squint_core.vec(squint_core.get(how, "order"))) : (squint_core.get(squint_core.nth(could_20, 0, null), "order")))));
const orders_22 = ((squint_core.truth_(order_21)) ? ([order_21]) : ([]));
const bonus_23 = (((squint_core.get(how, "bonus") == null)) ? (BONUS) : (squint_core.get(how, "bonus")));
const asked_24 = parts_of(squint_core.count(figs_8), end_11, ((squint_core.truth_(amount_5)) ? (amount_5) : ("bach")));
const firsts_25 = squint_core.mapv("cost", squint_core.get(squint_core.nth(squint_core.get(G_10, "beats"), 0), "places"));
const luck_26 = squint_core.mapv((function (q) {
const rnd_27 = h.random(((7919 * ((squint_core.truth_(seed_6)) ? (seed_6) : (1))) + (613 * (q + 1))));
return squint_core.mapv((function (_) {
return (-(Math.log((-(Math.log(squint_core.max(1e-9, rnd_27())))))));

}), figs_8);

}), squint_core.range((T_9 - 1)));
const count_in_28 = (function (way) {
return squint_core.reduce((function (out, p__10) {
const vec___29_32 = p__10;
const q_33 = squint_core.nth(vec___29_32, 0, null);
const k_34 = squint_core.nth(vec___29_32, 1, null);
const f_35 = squint_core.get(squint_core.nth(beats_19, q_33), "figure")[k_34];
if ((((f_35 >= 0)) && ((f_35 < n_12)))) {
(out[f_35] = (squint_core.nth(out, f_35) + 1))};
return out;

}), squint_core.mapv((function (_) {
return 0;

}), figs_8), squint_core.map_indexed(squint_core.vector, way));

});
const found_36 = (() => {
let i_37 = 0;
let much_38 = squint_core.mapv((function (_) {
return 1.5;

}), figs_8);
let best_39 = null;
while(true){
const way_40 = walk(beats_19, firsts_25, (function (q) {
return squint_core.mapv((function (w, x) {
return (w + (0.7 * x));

}), much_38, squint_core.nth(luck_26, q));

}), orders_22, bonus_23, KIN);
const in$_41 = ((squint_core.truth_(way_40)) ? (squint_core.get(way_40, "in")) : (null));
const way_42 = ((squint_core.truth_(way_40)) ? (squint_core.get(way_40, "way")) : (null));
const had_43 = ((squint_core.truth_(way_42)) ? (count_in_28(way_42)) : (null));
const miss_44 = ((squint_core.truth_(way_42)) ? (squint_core.reduce(squint_core._PLUS_, 0, squint_core.mapv((function (a, b) {
return Math.abs((a - b));

}), had_43, asked_24))) : (null));
const best_45 = ((squint_core.truth_(((squint_core.truth_(way_42)) ? ((((best_39 == null)) || ((miss_44 < squint_core.get(best_39, "miss"))))) : (way_42)))) ? (({"way": way_42, "in": in$_41, "had": had_43, "miss": miss_44})) : (best_39));
if ((((way_42 == null)) || ((((i_37 === 11)) || ((squint_core.get(best_45, "miss") < (0.5 * squint_core.count(figs_8)))))))) {
return best_45} else {
let G__46 = (i_37 + 1);
let G__47 = squint_core.mapv((function (w, a, b) {
return squint_core.max(-8, squint_core.min(9, (w + ((((i_37 < 6)) ? (1) : (0.5)) * Math.log(((b + 0.5) / (a + 0.5)))))));

}), much_38, had_43, asked_24);
let G__48 = best_45;
i_37 = G__46;
much_38 = G__47;
best_39 = G__48;
continue;
};
;break;
}

})();
if ((found_36 == null)) {
return squint_core.assoc(r, "lead", null, "order", null, "orders", [], "phrased", [], "told", [])} else {
const way_49 = squint_core.get(found_36, "way");
const places_at_50 = (function (q) {
if ((q === 0)) {
return squint_core.get(squint_core.nth(beats_19, 0), "a")[squint_core.nth(way_49, 0)]} else {
return squint_core.get(squint_core.nth(beats_19, (q - 1)), "b")[squint_core.nth(way_49, (q - 1))]};

});
const lead_51 = squint_core.mapv((function (q) {
if ((q < (T_9 - 1))) {
const X_52 = squint_core.nth(beats_19, q);
const k_53 = squint_core.nth(way_49, q);
const x_54 = squint_core.get(X_52, "figure")[k_53];
const f_55 = (((x_54 < n_12)) ? (x_54) : ((x_54 - n_12)));
const g_56 = squint_core.get(X_52, "go")[k_53];
if ((f_55 >= 0)) {
return ({"figure": f_55, "kin": (x_54 >= n_12), "voice": squint_core.get(g_56, "voice"), "rhythm": squint_core.get(squint_core.nth(figs_8, f_55), "pattern"), "moves": squint_core.get(g_56, "moves"), "rests": (() => {
const and_57_58 = p.late_QMARK_(squint_core.get(squint_core.nth(figs_8, f_55), "pattern"));
if (squint_core.truth_(and_57_58)) {
return (squint_core.nth(squint_core.get(g_56, "moves"), 0) === 0)} else {
return and_57_58};

})()});
};
};

}), squint_core.range(T_9));
const line_of_59 = (function (v) {
return squint_core.reduce((function (out, q) {
const b_60 = squint_core.nth(squint_core.get(G_10, "beats"), q);
const x_61 = squint_core.nth(squint_core.get(b_60, "places"), places_at_50(q));
const s_62 = squint_core.nth(squint_core.get(x_61, "s"), v);
const midi_63 = squint_core.nth(squint_core.get(x_61, "m"), v);
const k_64 = squint_core.get(r, "chords").findLastIndex((function (c) {
return (squint_core.get(c, "slot") <= q);

}));
const had_65 = out.at(-1);
const L_66 = squint_core.nth(lead_51, q);
if (squint_core.truth_(((squint_core.truth_(had_65)) ? ((((squint_core.get(had_65, "midi") === midi_63)) && ((((squint_core.get(had_65, "chord") === k_64)) && (squint_core.not(((squint_core.truth_(L_66)) ? ((((squint_core.get(L_66, "voice") === v)) && (squint_core.get(L_66, "rests")))) : (L_66)))))))) : (had_65)))) {
(had_65["len"] = (squint_core.get(had_65, "len") + l.BEAT));
return out;
} else {
out.push(({"midi": midi_63, "chord": k_64, "at": (l.BEAT * q), "len": l.BEAT, "fifths": squint_core.get(squint_core.get(b_60, "chord"), "letters")[squint_core.mod(s_62, 7)], "tie": false}));
return out;
};

}), [], squint_core.range(T_9));

});
return squint_core.assoc(r, "lead", lead_51, "order", order_21, "orders", could_20, "phrased", phrases_in(squint_core.get(found_36, "in"), lead_51), "told", squint_core.mapv((function (f, a, b, i) {
return ({"id": squint_core.get(f, "id"), "on": a, "asked": b, "all": squint_core.count(squint_core.filterv((function (x) {
if (squint_core.truth_(x)) {
return (squint_core.get(x, "figure") === i)} else {
return x};

}), lead_51))});

}), figs_8, squint_core.get(found_36, "had"), asked_24, squint_core.range(n_12)), "lines", squint_core.vec(squint_core.map_indexed((function (v, line) {
if ((((v === 1)) || ((v === 2)))) {
return line_of_59(v)} else {
return line};

}), squint_core.get(r, "lines"))));
};
};

};

export { id_of, offered, PARTS, USED, read_figure, moves_in, OFFERED, STAYS, fits, amounts, read_figures, parts_of, orders_of, own, known, BONUS, LONG, RETURNS, usual, KIN, kin_of, led, STRAINS }

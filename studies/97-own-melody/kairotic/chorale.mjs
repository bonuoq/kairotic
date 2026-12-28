// SPDX-License-Identifier: MPL-2.0
// GENERATED from engine/chorale.cljc by Squint 0.16.220 (tools/compile.mjs): do not edit; edit the .cljc and compile again.
import * as squint_core from './squint-core.mjs';
import { readEdn, readText } from '../../75-voice/kairotic/edn.mjs';
import * as w from '../../95-modulation/kairotic/ways.mjs';
import * as h from './harmony.mjs';
import * as b from './bass.mjs';
import * as l from './line.mjs';
import * as m from './motive.mjs';
import * as p from './prelude.mjs';
var counts = readEdn((await readText((new URL("../plan.edn", import.meta.url)))));
var lengths = [1, 2, 4];
var on_the_beat = ({"1": 0.75, "2": 1.4, "4": 2.6});
var TRIES = 24;
var chorale = function (x, length) {
const home_1 = w.read_name(squint_core.get(x, "home"));
const beats_2 = (() => {
const or_3_4 = squint_core.get(x, "beats");
if (squint_core.truth_(or_3_4)) {
return or_3_4} else {
return 4};

})();
const n_5 = squint_core.count(squint_core.get(x, "phrases"));
const up_6 = squint_core.mod((length * squint_core.get(squint_core.nth(squint_core.get(x, "phrases"), 0), "upbeat")), beats_2);
const from_7 = squint_core.volatile_BANG_(0);
const phrases_8 = squint_core.vec(squint_core.map_indexed((function (i, ph) {
const own_9 = squint_core.mapv((function (x) {
return ({"midi": squint_core.get(x, "midi"), "quarters": (length * squint_core.get(x, "quarters"))});

}), squint_core.get(ph, "notes"));
const at_10 = squint_core.deref(from_7);
const T_11 = squint_core.reduce(squint_core._PLUS_, 0, squint_core.map("quarters", own_9));
const rest_of_12 = (((i === (n_5 - 1))) ? (squint_core.mod((up_6 - (at_10 + T_11)), beats_2)) : (0));
const notes_13 = squint_core.vec(squint_core.map_indexed((function (k, x) {
if ((k === (squint_core.count(own_9) - 1))) {
return squint_core.assoc(x, "quarters", (rest_of_12 + squint_core.get(x, "quarters")))} else {
return x};

}), own_9));
squint_core.vreset_BANG_(from_7, (squint_core.deref(from_7) + T_11 + rest_of_12));
return ({"id": squint_core.get(ph, "id"), "from": at_10, "T": (T_11 + rest_of_12), "last": squint_core.get(notes_13.at(-1), "quarters"), "size": squint_core.count(notes_13), "units": squint_core.reduce(squint_core._PLUS_, 0, squint_core.map("quarters", squint_core.get(ph, "notes"))), "notes": squint_core.mapv((function (x) {
return ({"midi": squint_core.get(x, "midi"), "quarters": (squint_core.get(x, "quarters") / 4)});

}), notes_13), "pcs": squint_core.vec(squint_core.mapcat((function (x) {
return squint_core.mapv((function (_) {
return squint_core.mod(squint_core.get(x, "midi"), 12);

}), squint_core.range(squint_core.get(x, "quarters")));

}), notes_13))});

}), squint_core.get(x, "phrases")));
return ({"home": home_1, "cantus": l.melody(squint_core.vec(squint_core.mapcat("notes", phrases_8)), home_1), "name": squint_core.get(x, "name"), "phrases": phrases_8, "T": squint_core.deref(from_7), "id": squint_core.get(x, "id"), "meter": ({"beats": beats_2, "upbeat": up_6}), "length": length, "pcs": squint_core.vec(squint_core.mapcat("pcs", phrases_8))});

};
var melodies = function (phrases) {
const by_1 = (new Map());
for (let G__2 of squint_core.iterable(phrases)) {
const x_3 = G__2;
if ((squint_core.mod(squint_core.get(x_3, "chorale"), 5) === 0)) {
if (squint_core.truth_(by_1.has(squint_core.get(x_3, "chorale")))) {
} else {
by_1.set(squint_core.get(x_3, "chorale"), [])};
by_1.get(squint_core.get(x_3, "chorale")).push(x_3)}
};
return squint_core.vec(squint_core.keep((function (xs) {
const x_4 = squint_core.nth(xs, 0);
const k_5 = squint_core.get(x_4, "key");
if ((((squint_core.count(xs) >= 3)) && (squint_core.every_QMARK_((function (y) {
return (squint_core.count(squint_core.get(y, "satb")) >= 3);

}), xs)))) {
return ({"id": `chorale-${squint_core.get(x_4, "chorale")??''}`, "name": `${"Chorale "}${squint_core.get(x_4, "chorale")??''}${", "}${squint_core.get(x_4, "title")??''}`, "home": p.corpus_key(`${squint_core.get(k_5, "tonic")??''}${" "}${squint_core.get(k_5, "mode")??''}`), "beats": Number(squint_core.nth(squint_core.get(x_4, "meter").split("/"), 0)), "phrases": squint_core.mapv(p.chorale_phrase, xs)});
};

}), by_1.values()));

};
var closes = function (C, i) {
const ph_1 = squint_core.nth(squint_core.get(C, "phrases"), i);
const home_2 = squint_core.get(C, "home");
const pcs_3 = squint_core.get(ph_1, "pcs");
const pc_4 = pcs_3.at(-1);
const pc_before_5 = squint_core.nth(pcs_3, (squint_core.get(ph_1, "T") - squint_core.get(ph_1, "last") - 1));
const T_6 = (() => {
const or_7_8 = squint_core.get(squint_core.get(squint_core.get(counts, (((i === (squint_core.count(squint_core.get(C, "phrases")) - 1))) ? ("last") : ("inner"))), squint_core.get(home_2, "mode")), `${squint_core.mod((pc_4 - (7 * squint_core.get(home_2, "tonic"))), 12)??''}`);
if (squint_core.truth_(or_7_8)) {
return or_7_8} else {
return ({})};

})();
const all_9 = squint_core.vec(squint_core.keep((function (p__3) {
const vec___10_13 = p__3;
const k_14 = squint_core.nth(vec___10_13, 0, null);
const n_15 = squint_core.nth(vec___10_13, 1, null);
const vec___16_19 = k_14.split(" ");
const far_20 = squint_core.nth(vec___16_19, 0, null);
const mode_21 = squint_core.nth(vec___16_19, 1, null);
const a_22 = squint_core.nth(vec___16_19, 2, null);
const b_23 = squint_core.nth(vec___16_19, 3, null);
const key_24 = h.key_named(home_2, Number(far_20), mode_21);
const by_25 = (function (own) {
return squint_core.first(squint_core.filterv((function (c) {
return (squint_core.get(c, "own") === own);

}), h.chords_in(key_24)));

});
const before_26 = by_25(a_22);
const final$_27 = by_25(b_23);
if (squint_core.truth_(((squint_core.truth_(before_26)) ? (((squint_core.truth_(final$_27)) ? ((((squint_core.count(squint_core.get(final$_27, "tones")) === 3)) && ((() => {
const and_28_29 = squint_core.get(final$_27, "pcs").includes(pc_4);
if (squint_core.truth_(and_28_29)) {
return squint_core.get(before_26, "pcs").includes(pc_before_5)} else {
return and_28_29};

})()))) : (final$_27))) : (before_26)))) {
return ({"id": `${squint_core.get(key_24, "name")??''}${" "}${a_22??''}${" "}${b_23??''}`, "key": key_24, "before": squint_core.get(before_26, "id"), "last": squint_core.get(final$_27, "id"), "root": squint_core.nth(squint_core.get(final$_27, "tones"), 0), "minor": ((squint_core.nth(squint_core.get(final$_27, "tones"), 1) - squint_core.nth(squint_core.get(final$_27, "tones"), 0)) === -3), "n": n_15});
};

}), Object.entries(T_6)));
const often_30 = squint_core.filterv((function (c) {
return (squint_core.get(c, "n") > 1);

}), all_9);
const all_31 = ((squint_core.truth_(squint_core.seq(often_30))) ? (often_30) : (all_9));
const sum_32 = squint_core.reduce(squint_core._PLUS_, 0, squint_core.map("n", all_31));
return squint_core.vec(squint_core.sort_by((function (c) {
return (-(squint_core.get(c, "n")));

}), squint_core.mapv((function (c) {
return squint_core.assoc(c, "share", (squint_core.get(c, "n") / sum_32));

}), all_31)));

};
var drawn_of = function (xs, rnd) {
const r_1 = (rnd() * squint_core.reduce(squint_core._PLUS_, 0, squint_core.map("share", xs)));
let i_2 = 0;
let s_3 = 0;
while(true){
const s_4 = (s_3 + squint_core.get(squint_core.nth(xs, i_2), "share"));
if ((((r_1 < s_4)) || ((i_2 === (squint_core.count(xs) - 1))))) {
return squint_core.nth(xs, i_2)} else {
let G__5 = (i_2 + 1);
let G__6 = s_4;
i_2 = G__5;
s_3 = G__6;
continue;
};
;break;
}
;

};
var question = function (C, pl, i, pins) {
const ph_1 = squint_core.nth(squint_core.get(C, "phrases"), i);
const c_2 = squint_core.nth(pl, i);
const key_3 = squint_core.get(c_2, "key");
const from_4 = (((i === 0)) ? (squint_core.get(C, "home")) : (squint_core.get(squint_core.nth(pl, (i - 1)), "key")));
const turns_5 = !(squint_core.get(from_4, "name") === squint_core.get(key_3, "name"));
const own_6 = h.chords_in(key_3);
return ({"pins": squint_core.into(({}), squint_core.keep((function (p__4) {
const vec___7_10 = p__4;
const x_11 = squint_core.nth(vec___7_10, 0, null);
const id_12 = squint_core.nth(vec___7_10, 1, null);
const q_13 = (Number(x_11) - squint_core.get(ph_1, "from"));
if ((((q_13 >= 0)) && ((q_13 < squint_core.get(ph_1, "T"))))) {
return [q_13, id_12];
};

}), Object.entries(((squint_core.truth_(pins)) ? (pins) : (({})))))), "key": key_3, "wish": null, "close": ({"before": squint_core.get(c_2, "before"), "last": squint_core.get(c_2, "last")}), "settled": true, "from": ((turns_5) ? (from_4) : (null)), "rhythm": null, "chords": ((turns_5) ? (squint_core.vec(squint_core.concat(own_6, h.chords_in(from_4)))) : (own_6)), "pcs": squint_core.get(ph_1, "pcs"), "last": squint_core.get(ph_1, "last")});

};
var plan = function (C, fixed, seed) {
let i_1 = 0;
let out_2 = [];
while(true){
if ((i_1 === squint_core.count(squint_core.get(C, "phrases")))) {
return out_2} else {
const cs_3 = closes(C, i_1);
const kept_4 = squint_core.first(squint_core.filterv((function (c) {
return (squint_core.get(c, "id") === ((squint_core.truth_(fixed)) ? (fixed) : (({})))[i_1]);

}), cs_3));
const before_5 = (((i_1 === 0)) || (!(squint_core.nth(out_2, (i_1 - 1)) == null)));
const go_6 = ((squint_core.truth_(((squint_core.truth_(kept_4)) ? (kept_4) : (!before_5)))) ? (cs_3) : (squint_core.filterv((function (c) {
return (squint_core.get(h.stand(question(C, squint_core.conj(out_2, c), i_1, ({})), true), "count") > 0);

}), cs_3)));
const go_7 = ((squint_core.truth_(squint_core.seq(go_6))) ? (go_6) : (cs_3));
let G__8 = (i_1 + 1);
let G__9 = squint_core.conj(out_2, ((squint_core.truth_(kept_4)) ? (kept_4) : ((((squint_core.count(go_7) === 0)) ? (null) : ((((seed == null)) ? (squint_core.nth(go_7, 0)) : (drawn_of(go_7, h.random(((7919 * seed) + i_1))))))))));
i_1 = G__8;
out_2 = G__9;
continue;
};
;break;
}
;

};
var usual_number = function (C, i) {
const ph_1 = squint_core.nth(squint_core.get(C, "phrases"), i);
return (Math.round((squint_core.get(on_the_beat, `${squint_core.get(C, "length")??''}`) * (squint_core.get(ph_1, "units") - 1))) + 1);

};
var ways = function (C, pl, i, pins) {
return squint_core.mapv((function (c) {
const pl2_1 = squint_core.assoc(pl, i, c);
return squint_core.assoc(c, "count", squint_core.get(h.stand(question(C, pl2_1, i, pins), true), "count"), "next", ((squint_core.truth_(((((i + 1) < squint_core.count(pl))) && (squint_core.nth(pl, (i + 1)))))) ? (squint_core.get(h.stand(question(C, pl2_1, (i + 1), pins), true), "count")) : (null)));

}), closes(C, i));

};
var phrase_spans = function (Q, ids, i, from) {
const cs_1 = squint_core.get(Q, "chords");
const xs_2 = h.spans(squint_core.get(Q, "key"), cs_1, ids);
const of_3 = (function (id) {
return squint_core.nth(id.split("."), 0);

});
const by_4 = (function (id) {
return squint_core.first(squint_core.filterv((function (c) {
return (squint_core.get(c, "id") === id);

}), cs_1));

});
return squint_core.vec(squint_core.map_indexed((function (k, x) {
const nxt_5 = squint_core.nth(xs_2, (k + 1), null);
const turns_6 = ((squint_core.truth_(nxt_5)) ? (!(of_3(squint_core.get(x, "id")) === of_3(squint_core.get(nxt_5, "id")))) : (nxt_5));
const new$_7 = ((squint_core.truth_(turns_6)) ? (h.door(cs_1, by_4(squint_core.get(x, "id")), squint_core.get(Q, "key"))) : (null));
return squint_core.assoc(x, "slot", (from + squint_core.get(x, "slot")), "phrase", i, "close", (k === (squint_core.count(xs_2) - 1)), "read", ((squint_core.truth_(new$_7)) ? (squint_core.get(new$_7, "id")) : (null)));

}), xs_2));

};
var signs = function (name) {
const minor_1 = name.endsWith("m");
const n_2 = ((squint_core.truth_(minor_1)) ? (name.slice(0, -1)) : (name));
return `${n_2.slice(0, 1)??''}${n_2.slice(1).replaceAll("b", "♭").replaceAll("#", "♯")??''}${((squint_core.truth_(minor_1)) ? ("m") : (""))??''}`;

};
var named = function (xs) {
const now_1 = squint_core.volatile_BANG_(null);
return squint_core.mapv((function (x) {
const of_2 = squint_core.nth(squint_core.get(x, "id").split("."), 0);
const before_3 = squint_core.deref(now_1);
squint_core.vreset_BANG_(now_1, ((squint_core.truth_(squint_core.get(x, "read"))) ? (squint_core.nth(squint_core.get(x, "read").split("."), 0)) : (of_2)));
return squint_core.assoc(x, "label", `${(((before_3 === of_2)) ? ("") : (`${signs(of_2)??''}${": "}`))??''}${h.label(squint_core.get(x, "id"))??''}${((squint_core.truth_(squint_core.get(x, "read"))) ? (`${" = "}${signs(squint_core.deref(now_1))??''}${": "}${h.label(squint_core.get(x, "read"))??''}`) : (""))??''}`);

}), xs);

};
var stretch = function (C, spans, i, j) {
const phs_1 = squint_core.get(C, "phrases").slice(i, (j + 1));
const before_2 = (((i > 0)) ? (squint_core.nth(squint_core.get(C, "phrases"), (i - 1))) : (null));
const lead_3 = ((squint_core.truth_(before_2)) ? (squint_core.get(before_2, "last")) : (0));
const from_4 = (squint_core.get(squint_core.nth(phs_1, 0), "from") - lead_3);
const notes_5 = squint_core.vec(squint_core.concat(((squint_core.truth_(before_2)) ? ([squint_core.get(before_2, "notes").at(-1)]) : ([])), squint_core.mapcat("notes", phs_1)));
const pcs_6 = squint_core.vec(squint_core.get(C, "pcs").slice(from_4, (squint_core.get(phs_1.at(-1), "from") + squint_core.get(phs_1.at(-1), "T"))));
const seen_7 = (new Map());
for (let G__8 of squint_core.iterable(spans)) {
const x_9 = G__8;
for (let G__10 of squint_core.iterable(h.chords_in(w.read_name(squint_core.nth(squint_core.get(x_9, "id").split("."), 0))))) {
const c_11 = G__10;
seen_7.set(squint_core.get(c_11, "id"), c_11)
}
};
return ({"key": squint_core.get(C, "home"), "chords": squint_core.vec(seen_7.values()), "cantus": l.melody(notes_5, squint_core.get(C, "home")), "pcs": pcs_6, "T": squint_core.count(pcs_6), "from": from_4, "spans": squint_core.mapv((function (x) {
const a_12 = squint_core.max(from_4, squint_core.get(x, "slot"));
return squint_core.assoc(x, "slot", (a_12 - from_4), "len", ((squint_core.get(x, "slot") + squint_core.get(x, "len")) - a_12));

}), named(squint_core.filterv((function (x) {
return ((squint_core.get(x, "slot") + squint_core.get(x, "len")) > from_4);

}), spans)))});

};
var within = function (bass, from, T) {
return squint_core.into(({}), squint_core.keep((function (p__5) {
const vec___1_4 = p__5;
const x_5 = squint_core.nth(vec___1_4, 0, null);
const at_6 = squint_core.nth(vec___1_4, 1, null);
const q_7 = (Number(x_5) - from);
if ((((q_7 >= 0)) && ((q_7 < T)))) {
return [q_7, at_6];
};

}), Object.entries(((squint_core.truth_(bass)) ? (bass) : (({}))))));

};
var USED = 4;
var LINKS = 0.6;
var motives = function (C) {
const all_1 = squint_core.vec(squint_core.mapcat((function (i) {
return squint_core.mapv((function (x) {
return squint_core.assoc(x, "phrase", i);

}), m.moves_of(l.melody(squint_core.get(squint_core.nth(squint_core.get(C, "phrases"), i), "notes"), squint_core.get(C, "home"))));

}), squint_core.range(squint_core.count(squint_core.get(C, "phrases")))));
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
var compose = function (BH, C, pl, how) {
const map___1_3 = how;
const map___1_4 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___1_3))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___1_3))) ? (map___1_3) : (squint_core.seq_to_map_for_destructuring(map___1_3)))) : (map___1_3));
const pins_5 = squint_core.get(map___1_4, "pins");
const bass_6 = squint_core.get(map___1_4, "bass");
const style_7 = squint_core.get(map___1_4, "style");
const seeds_8 = squint_core.get(map___1_4, "seeds");
const numbers_9 = squint_core.get(map___1_4, "numbers");
const all_pins_10 = p.with_chords(pins_5, bass_6);
const spans_11 = [];
const told_12 = [];
const stuck_13 = (() => {
let i_14 = 0;
while(true){
if ((i_14 === squint_core.count(pl))) {
return null} else {
if ((squint_core.nth(pl, i_14) == null)) {
return i_14} else {
const Q_15 = question(C, pl, i_14, all_pins_10);
const W_16 = h.world(Q_15);
const ns_17 = squint_core.get(W_16, "numbers");
const want_18 = (() => {
const or_19_20 = ((squint_core.truth_(numbers_9)) ? (numbers_9[i_14]) : (null));
if (squint_core.truth_(or_19_20)) {
return or_19_20} else {
return usual_number(C, i_14)};

})();
if ((squint_core.count(ns_17) === 0)) {
return i_14} else {
const n_21 = squint_core.get(squint_core.reduce((function (a, x) {
if ((Math.abs((squint_core.get(x, "number") - want_18)) < Math.abs((squint_core.get(a, "number") - want_18)))) {
return x} else {
return a};

}), ns_17), "number");
const before_22 = spans_11.slice();
const ph_23 = squint_core.nth(squint_core.get(C, "phrases"), i_14);
const done_24 = (() => {
let t_25 = 0;
let kept_26 = null;
while(true){
const rnd_27 = h.random(((7919 * (() => {
const or_28_29 = squint_core.nth(((squint_core.truth_(seeds_8)) ? (seeds_8) : ([])), i_14, null);
if (squint_core.truth_(or_28_29)) {
return or_28_29} else {
return 1};

})()) + (104729 * (i_14 + 1)) + t_25));
const ids_30 = h.way(W_16, n_21, false, rnd_27);
const xs_31 = squint_core.vec(squint_core.concat(before_22, phrase_spans(Q_15, ids_30, i_14, squint_core.get(ph_23, "from"))));
const S_32 = stretch(C, xs_31, i_14, i_14);
const low_33 = p.sung_basses(BH, S_32, [], null, ((squint_core.truth_(style_7)) ? (style_7) : ("preludes")), within(bass_6, squint_core.get(S_32, "from"), squint_core.get(S_32, "T")));
const clean_34 = (((squint_core.get(low_33, "sung") === "clean")) && ((squint_core.get(squint_core.get(low_33, "low"), "count") > 0)));
const r_35 = ((clean_34) ? (({"ids": ids_30, "spans": xs_31, "tried": (t_25 + 1), "sung": true})) : (((squint_core.truth_(kept_26)) ? (kept_26) : (({"ids": ids_30, "spans": xs_31, "tried": (t_25 + 1), "sung": false})))));
if (squint_core.truth_(((clean_34) ? (clean_34) : ((t_25 === (TRIES - 1)))))) {
return r_35} else {
let G__36 = (t_25 + 1);
let G__37 = r_35;
t_25 = G__36;
kept_26 = G__37;
continue;
};
;break;
}

})();
for (let G__38 of squint_core.iterable(squint_core.get(done_24, "spans").slice(squint_core.count(before_22)))) {
const x_39 = G__38;
spans_11.push(x_39)
};
told_12.push(({"number": n_21, "numbers": ns_17, "count": squint_core.get(W_16, "total"), "tried": squint_core.get(done_24, "tried"), "sung": squint_core.get(done_24, "sung"), "asked": usual_number(C, i_14)}));
let G__40 = (i_14 + 1);
i_14 = G__40;
continue;
};
}};
;break;
}

})();
if (!(stuck_13 == null)) {
return ({"stuck": stuck_13})} else {
const S_43 = stretch(C, spans_11, 0, (squint_core.count(pl) - 1));
const ids_44 = squint_core.vec(squint_core.mapcat((function (x) {
return squint_core.mapv((function (_) {
return squint_core.get(x, "id");

}), squint_core.range(squint_core.get(x, "len")));

}), spans_11));
const map___41_45 = p.sung_basses(BH, S_43, [], null, ((squint_core.truth_(style_7)) ? (style_7) : ("preludes")), ((squint_core.truth_(bass_6)) ? (bass_6) : (({}))));
const map___41_46 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___41_45))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___41_45))) ? (map___41_45) : (squint_core.seq_to_map_for_destructuring(map___41_45)))) : (map___41_45));
const low_47 = squint_core.get(map___41_46, "low");
const sung_48 = squint_core.get(map___41_46, "sung");
const dice_49 = (function (t) {
const k_50 = squint_core.volatile_BANG_(-1);
return function () {
squint_core.vreset_BANG_(k_50, (squint_core.deref(k_50) + 1));
const x_51 = squint_core.nth(spans_11, squint_core.min(squint_core.deref(k_50), (squint_core.count(spans_11) - 1)));
const i_52 = squint_core.get(x_51, "phrase");
return h.random(((7919 * (() => {
const or_53_54 = squint_core.nth(((squint_core.truth_(seeds_8)) ? (seeds_8) : ([])), i_52, null);
if (squint_core.truth_(or_53_54)) {
return or_53_54} else {
return 1};

})()) + (1299709 * (i_52 + 1)) + (613 * (squint_core.get(x_51, "slot") - squint_core.get(squint_core.nth(squint_core.get(C, "phrases"), i_52), "from"))) + t))();

};

});
const r_55 = (() => {
let t_56 = 0;
let kept_57 = null;
while(true){
const bs_58 = b.draw(low_47, dice_49(t_56));
const r_59 = squint_core.assoc(p.set_voices(BH, S_43, [], ids_44, bs_58), "bass", bs_58);
const ok_60 = Boolean(squint_core.get(squint_core.get(r_59, "setting"), "voices"));
if (squint_core.truth_(((squint_core.truth_(ok_60)) ? (ok_60) : ((t_56 === 11))))) {
if (squint_core.truth_(ok_60)) {
return r_59} else {
if (squint_core.truth_(kept_57)) {
return kept_57} else {
return r_59}}} else {
let G__61 = (t_56 + 1);
let G__62 = r_59;
t_56 = G__61;
kept_57 = G__62;
continue;
};
;break;
}

})();
return squint_core.merge(r_55, ({"piece": squint_core.assoc(S_43, "last", squint_core.get(squint_core.get(C, "phrases").at(-1), "last"), "motives", motives(C), "keys", squint_core.vec(squint_core.mapcat((function (x) {
const k_63 = w.read_name(squint_core.nth(squint_core.get(x, "id").split("."), 0));
return squint_core.mapv((function (_) {
return k_63;

}), squint_core.range(squint_core.get(x, "len")));

}), spans_11))), "basses": low_47, "sung": sung_48, "phrases": told_12, "meter": squint_core.get(C, "meter"), "plan": pl}));
};

};
var through = function (C, pl, i, pins, bass) {
return squint_core.get(h.stand(question(C, pl, i, p.with_chords(pins, bass)), false), "through");

};

export { USED, lengths, LINKS, counts, question, compose, chorale, usual_number, melodies, plan, through, ways, motives, closes }

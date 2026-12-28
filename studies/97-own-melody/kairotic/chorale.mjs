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
var by_quarters = function (notes) {
const out_1 = squint_core.mapv((function (_) {
return [];

}), squint_core.range(squint_core.reduce(squint_core._PLUS_, 0, squint_core.map("quarters", notes))));
let i_2 = 0;
let at_3 = 0;
while(true){
if ((i_2 < squint_core.count(notes))) {
const n_4 = squint_core.nth(notes, i_2);
const to_5 = (at_3 + squint_core.get(n_4, "quarters"));
for (let G__6 of squint_core.iterable(squint_core.range(Math.floor(at_3), Math.ceil(to_5)))) {
const q_7 = G__6;
squint_core.nth(out_1, q_7).push(squint_core.get(n_4, "midi"))
};
let G__8 = (i_2 + 1);
let G__9 = to_5;
i_2 = G__8;
at_3 = G__9;
continue;
};break;
}
;
return out_1;

};
var inside = function (sounding) {
return squint_core.mapv((function (ns) {
if ((squint_core.count(ns) > 1)) {
return squint_core.mapv((function (m) {
return squint_core.mod(m, 12);

}), ns);
};

}), sounding);

};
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

}), (() => {
const or_10_11 = squint_core.get(ph, "sung");
if (squint_core.truth_(or_10_11)) {
return or_10_11} else {
return squint_core.get(ph, "notes")};

})());
const at_12 = squint_core.deref(from_7);
const T_13 = squint_core.reduce(squint_core._PLUS_, 0, squint_core.map("quarters", own_9));
const rest_of_14 = (((i === (n_5 - 1))) ? (squint_core.mod((up_6 - (at_12 + T_13)), beats_2)) : (0));
const notes_15 = squint_core.vec(squint_core.map_indexed((function (k, x) {
if ((k === (squint_core.count(own_9) - 1))) {
return squint_core.assoc(x, "quarters", (rest_of_14 + squint_core.get(x, "quarters")))} else {
return x};

}), own_9));
squint_core.vreset_BANG_(from_7, (squint_core.deref(from_7) + T_13 + rest_of_14));
return ({"id": squint_core.get(ph, "id"), "from": at_12, "T": (T_13 + rest_of_14), "last": squint_core.get(notes_15.at(-1), "quarters"), "size": squint_core.count(notes_15), "units": squint_core.reduce(squint_core._PLUS_, 0, squint_core.map("quarters", squint_core.get(ph, "notes"))), "sounding": by_quarters(notes_15), "notes": squint_core.mapv((function (x) {
return ({"midi": squint_core.get(x, "midi"), "quarters": (squint_core.get(x, "quarters") / 4)});

}), notes_15)});

}), squint_core.get(x, "phrases")));
return ({"home": home_1, "cantus": l.melody(squint_core.vec(squint_core.mapcat("notes", phrases_8)), home_1), "name": squint_core.get(x, "name"), "sounding": squint_core.vec(squint_core.mapcat("sounding", phrases_8)), "phrases": squint_core.mapv((function (ph) {
return squint_core.assoc(ph, "pcs", squint_core.mapv((function (ns) {
return squint_core.mod(squint_core.nth(ns, 0), 12);

}), squint_core.get(ph, "sounding")));

}), phrases_8), "T": squint_core.deref(from_7), "id": squint_core.get(x, "id"), "meter": ({"beats": beats_2, "upbeat": up_6}), "length": length, "pcs": squint_core.vec(squint_core.mapcat((function (ph) {
return squint_core.mapv((function (ns) {
return squint_core.mod(squint_core.nth(ns, 0), 12);

}), squint_core.get(ph, "sounding"));

}), phrases_8))});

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
var RELATIVE = (1 / 17);
var closes = function (C, i) {
const ph_1 = squint_core.nth(squint_core.get(C, "phrases"), i);
const home_2 = squint_core.get(C, "home");
const pcs_3 = squint_core.get(ph_1, "pcs");
const pc_4 = pcs_3.at(-1);
const in_it_5 = squint_core.nth(inside(squint_core.get(ph_1, "sounding")), (squint_core.get(ph_1, "T") - squint_core.get(ph_1, "last") - 1));
const pc_before_6 = squint_core.nth(pcs_3, (squint_core.get(ph_1, "T") - squint_core.get(ph_1, "last") - 1));
const last_QMARK__7 = (i === (squint_core.count(squint_core.get(C, "phrases")) - 1));
const degree_8 = squint_core.mod((pc_4 - (7 * squint_core.get(home_2, "tonic"))), 12);
const table_9 = (function (where, mode, d) {
const or_10_11 = squint_core.get(squint_core.get(squint_core.get(counts, where), mode), `${squint_core.mod(d, 12)??''}`);
if (squint_core.truth_(or_10_11)) {
return or_10_11} else {
return ({})};

});
const fitting_12 = (function (table, off, keep_QMARK_) {
return squint_core.vec(squint_core.keep((function (p__3) {
const vec___13_16 = p__3;
const k_17 = squint_core.nth(vec___13_16, 0, null);
const n_18 = squint_core.nth(vec___13_16, 1, null);
const vec___19_22 = k_17.split(" ");
const far_23 = squint_core.nth(vec___19_22, 0, null);
const mode_24 = squint_core.nth(vec___19_22, 1, null);
const a_25 = squint_core.nth(vec___19_22, 2, null);
const b_26 = squint_core.nth(vec___19_22, 3, null);
const key_27 = h.key_named(home_2, (off + Number(far_23)), mode_24);
const by_28 = (function (own) {
return squint_core.first(squint_core.filterv((function (c) {
return (squint_core.get(c, "own") === own);

}), h.chords_in(key_27)));

});
const before_29 = by_28(a_25);
const final$_30 = by_28(b_26);
if (squint_core.truth_(((squint_core.truth_(before_29)) ? (((squint_core.truth_(final$_30)) ? ((() => {
const and_31_32 = keep_QMARK_(far_23, mode_24, b_26);
if (squint_core.truth_(and_31_32)) {
if ((squint_core.count(squint_core.get(final$_30, "tones")) === 3)) {
const and_33_34 = squint_core.get(final$_30, "pcs").includes(pc_4);
if (squint_core.truth_(and_33_34)) {
if (squint_core.truth_(in_it_5)) {
return h.lean(before_29, in_it_5)} else {
return squint_core.get(before_29, "pcs").includes(pc_before_6)}} else {
return and_33_34};
} else {
return false}} else {
return and_31_32};

})()) : (final$_30))) : (before_29)))) {
return ({"id": `${squint_core.get(key_27, "name")??''}${" "}${a_25??''}${" "}${b_26??''}`, "key": key_27, "before": squint_core.get(before_29, "id"), "last": squint_core.get(final$_30, "id"), "leans": ((squint_core.truth_(in_it_5)) ? (h.lean(before_29, in_it_5)) : (null)), "root": squint_core.nth(squint_core.get(final$_30, "tones"), 0), "minor": ((squint_core.nth(squint_core.get(final$_30, "tones"), 1) - squint_core.nth(squint_core.get(final$_30, "tones"), 0)) === -3), "n": n_18});
};

}), Object.entries(table)));

});
const own_35 = fitting_12(table_9(((last_QMARK__7) ? ("last") : ("inner")), squint_core.get(home_2, "mode"), degree_8), 0, (function () {
return true;

}));
const often_36 = squint_core.filterv((function (c) {
return (squint_core.get(c, "n") > 1);

}), own_35);
const own_37 = ((squint_core.truth_(squint_core.seq(often_36))) ? (often_36) : (own_35));
const major_38 = (function (where) {
return squint_core.filterv((function (c) {
return squint_core.not(squint_core.some((function (o) {
return (squint_core.get(o, "id") === squint_core.get(c, "id"));

}), own_37));

}), fitting_12(table_9(where, "major", (degree_8 - 3)), -3, (function (far, mode, b) {
if ((far === "0")) {
if ((mode === "major")) {
return (b === "I")} else {
return false}} else {
return false};

})));

});
const there_39 = ((squint_core.truth_(((last_QMARK__7) ? ((squint_core.get(home_2, "mode") === "minor")) : (last_QMARK__7)))) ? ((() => {
const xs_40 = major_38("last");
if (squint_core.truth_(squint_core.seq(xs_40))) {
return xs_40} else {
return major_38("inner")};

})()) : ([]));
const all_41 = squint_core.vec(squint_core.concat(own_37, squint_core.mapv((function (c) {
return squint_core.assoc(c, "relative", true);

}), there_39)));
const plain_42 = (function (c) {
return (squint_core.get(c, "n") * (((squint_core.get(c, "leans") === "second")) ? (squint_core.get(h.LEANS, "second")) : (1)));

});
const all_of_43 = (function (xs) {
return squint_core.reduce(squint_core._PLUS_, 0, squint_core.map(plain_42, xs));

});
const part_44 = ((squint_core.truth_((() => {
const and_45_46 = squint_core.seq(own_37);
if (squint_core.truth_(and_45_46)) {
return squint_core.seq(there_39)} else {
return and_45_46};

})())) ? (((RELATIVE * all_of_43(own_37)) / ((1 - RELATIVE) * all_of_43(there_39)))) : (1));
const weight_47 = (function (c) {
return (plain_42(c) * ((squint_core.truth_(squint_core.get(c, "relative"))) ? (part_44) : (1)));

});
const sum_48 = squint_core.reduce(squint_core._PLUS_, 0, squint_core.map(weight_47, all_41));
return squint_core.vec(squint_core.sort_by((function (c) {
return (-(squint_core.get(c, "share")));

}), squint_core.mapv((function (c) {
return squint_core.assoc(c, "share", (weight_47(c) / sum_48));

}), all_41)));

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
var question = function (C, pl, i, pins, leans) {
const ph_1 = squint_core.nth(squint_core.get(C, "phrases"), i);
const c_2 = squint_core.nth(pl, i);
const key_3 = squint_core.get(c_2, "key");
const from_4 = (((i === 0)) ? (squint_core.get(C, "home")) : (squint_core.get(squint_core.nth(pl, (i - 1)), "key")));
const turns_5 = !(squint_core.get(from_4, "name") === squint_core.get(key_3, "name"));
const own_6 = h.chords_in(key_3);
const here_7 = (function (m) {
return squint_core.into(({}), squint_core.keep((function (p__4) {
const vec___8_11 = p__4;
const x_12 = squint_core.nth(vec___8_11, 0, null);
const id_13 = squint_core.nth(vec___8_11, 1, null);
const q_14 = (Number(x_12) - squint_core.get(ph_1, "from"));
if ((((q_14 >= 0)) && ((q_14 < squint_core.get(ph_1, "T"))))) {
return [q_14, id_13];
};

}), Object.entries(((squint_core.truth_(m)) ? (m) : (({}))))));

});
return ({"leans": here_7(leans), "inside": inside(squint_core.get(ph_1, "sounding")), "pins": here_7(pins), "key": key_3, "wish": null, "close": ({"before": squint_core.get(c_2, "before"), "last": squint_core.get(c_2, "last")}), "settled": true, "from": ((turns_5) ? (from_4) : (null)), "rhythm": null, "chords": ((turns_5) ? (squint_core.vec(squint_core.concat(own_6, h.chords_in(from_4)))) : (own_6)), "pcs": squint_core.get(ph_1, "pcs"), "last": squint_core.get(ph_1, "last")});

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
return (squint_core.get(h.stand(question(C, squint_core.conj(out_2, c), i_1, ({}), ({})), true), "count") > 0);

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
var ways = function (C, pl, i, pins, leans) {
return squint_core.mapv((function (c) {
const pl2_1 = squint_core.assoc(pl, i, c);
return squint_core.assoc(c, "count", squint_core.get(h.stand(question(C, pl2_1, i, pins, leans), true), "count"), "next", ((squint_core.truth_(((((i + 1) < squint_core.count(pl))) && (squint_core.nth(pl, (i + 1)))))) ? (squint_core.get(h.stand(question(C, pl2_1, (i + 1), pins, leans), true), "count")) : (null)));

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
const sounding_6 = squint_core.vec(squint_core.get(C, "sounding").slice(from_4, (squint_core.get(phs_1.at(-1), "from") + squint_core.get(phs_1.at(-1), "T"))));
const at_7 = squint_core.volatile_BANG_(0);
const seen_8 = (new Map());
for (let G__9 of squint_core.iterable(spans)) {
const x_10 = G__9;
for (let G__11 of squint_core.iterable(h.chords_in(w.read_name(squint_core.nth(squint_core.get(x_10, "id").split("."), 0))))) {
const c_12 = G__11;
seen_8.set(squint_core.get(c_12, "id"), c_12)
}
};
return ({"inside": squint_core.mapv((function (pcs, midis) {
if (squint_core.truth_(pcs)) {
return ({"pcs": pcs, "midis": midis});
};

}), inside(sounding_6), sounding_6), "spans": squint_core.mapv((function (x) {
const a_13 = squint_core.max(from_4, squint_core.get(x, "slot"));
return squint_core.assoc(x, "slot", (a_13 - from_4), "len", ((squint_core.get(x, "slot") + squint_core.get(x, "len")) - a_13));

}), named(squint_core.filterv((function (x) {
return ((squint_core.get(x, "slot") + squint_core.get(x, "len")) > from_4);

}), spans))), "key": squint_core.get(C, "home"), "cantus": l.melody(notes_5, squint_core.get(C, "home")), "midis": squint_core.mapv((function (ns) {
return squint_core.nth(ns, 0);

}), sounding_6), "T": squint_core.count(sounding_6), "from": from_4, "chords": squint_core.vec(seen_8.values()), "pcs": squint_core.mapv((function (ns) {
return squint_core.mod(squint_core.nth(ns, 0), 12);

}), sounding_6), "quick": squint_core.mapv((function (n) {
const a_14 = squint_core.deref(at_7);
const len_15 = (8 * squint_core.get(n, "quarters"));
squint_core.vreset_BANG_(at_7, (squint_core.deref(at_7) + len_15));
return ({"at": a_14, "len": len_15, "midi": squint_core.get(n, "midi"), "inner": !(squint_core.mod(a_14, 2) === 0)});

}), notes_5)});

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
const leans_10 = squint_core.get(map___1_4, "leans");
const all_pins_11 = p.with_chords(pins_5, bass_6);
const spans_12 = [];
const told_13 = [];
const stuck_14 = (() => {
let i_15 = 0;
while(true){
if ((i_15 === squint_core.count(pl))) {
return null} else {
if ((squint_core.nth(pl, i_15) == null)) {
return i_15} else {
const Q_16 = question(C, pl, i_15, all_pins_11, leans_10);
const W_17 = h.world(Q_16);
const ns_18 = squint_core.get(W_17, "numbers");
const want_19 = (() => {
const or_20_21 = ((squint_core.truth_(numbers_9)) ? (numbers_9[i_15]) : (null));
if (squint_core.truth_(or_20_21)) {
return or_20_21} else {
return usual_number(C, i_15)};

})();
if ((squint_core.count(ns_18) === 0)) {
return i_15} else {
const n_22 = squint_core.get(squint_core.reduce((function (a, x) {
if ((Math.abs((squint_core.get(x, "number") - want_19)) < Math.abs((squint_core.get(a, "number") - want_19)))) {
return x} else {
return a};

}), ns_18), "number");
const before_23 = spans_12.slice();
const ph_24 = squint_core.nth(squint_core.get(C, "phrases"), i_15);
const done_25 = (() => {
let t_26 = 0;
let kept_27 = null;
while(true){
const rnd_28 = h.random(((7919 * (() => {
const or_29_30 = squint_core.nth(((squint_core.truth_(seeds_8)) ? (seeds_8) : ([])), i_15, null);
if (squint_core.truth_(or_29_30)) {
return or_29_30} else {
return 1};

})()) + (104729 * (i_15 + 1)) + t_26));
const ids_31 = h.way(W_17, n_22, false, rnd_28);
const xs_32 = squint_core.vec(squint_core.concat(before_23, phrase_spans(Q_16, ids_31, i_15, squint_core.get(ph_24, "from"))));
const S_33 = stretch(C, xs_32, i_15, i_15);
const low_34 = p.sung_basses(BH, S_33, [], null, ((squint_core.truth_(style_7)) ? (style_7) : ("preludes")), within(bass_6, squint_core.get(S_33, "from"), squint_core.get(S_33, "T")));
const clean_35 = (((squint_core.get(low_34, "sung") === "clean")) && ((squint_core.get(squint_core.get(low_34, "low"), "count") > 0)));
const r_36 = ((clean_35) ? (({"ids": ids_31, "spans": xs_32, "tried": (t_26 + 1), "sung": true})) : (((squint_core.truth_(kept_27)) ? (kept_27) : (({"ids": ids_31, "spans": xs_32, "tried": (t_26 + 1), "sung": false})))));
if (squint_core.truth_(((clean_35) ? (clean_35) : ((t_26 === (TRIES - 1)))))) {
return r_36} else {
let G__37 = (t_26 + 1);
let G__38 = r_36;
t_26 = G__37;
kept_27 = G__38;
continue;
};
;break;
}

})();
for (let G__39 of squint_core.iterable(squint_core.get(done_25, "spans").slice(squint_core.count(before_23)))) {
const x_40 = G__39;
spans_12.push(x_40)
};
told_13.push(({"number": n_22, "numbers": ns_18, "count": squint_core.get(W_17, "total"), "tried": squint_core.get(done_25, "tried"), "sung": squint_core.get(done_25, "sung"), "asked": usual_number(C, i_15)}));
let G__41 = (i_15 + 1);
i_15 = G__41;
continue;
};
}};
;break;
}

})();
if (!(stuck_14 == null)) {
return ({"stuck": stuck_14})} else {
const S_44 = stretch(C, spans_12, 0, (squint_core.count(pl) - 1));
const ids_45 = squint_core.vec(squint_core.mapcat((function (x) {
return squint_core.mapv((function (_) {
return squint_core.get(x, "id");

}), squint_core.range(squint_core.get(x, "len")));

}), spans_12));
const map___42_46 = p.sung_basses(BH, S_44, [], null, ((squint_core.truth_(style_7)) ? (style_7) : ("preludes")), ((squint_core.truth_(bass_6)) ? (bass_6) : (({}))));
const map___42_47 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___42_46))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___42_46))) ? (map___42_46) : (squint_core.seq_to_map_for_destructuring(map___42_46)))) : (map___42_46));
const low_48 = squint_core.get(map___42_47, "low");
const sung_49 = squint_core.get(map___42_47, "sung");
const dice_50 = (function (t) {
const k_51 = squint_core.volatile_BANG_(-1);
return function () {
squint_core.vreset_BANG_(k_51, (squint_core.deref(k_51) + 1));
const x_52 = squint_core.nth(spans_12, squint_core.min(squint_core.deref(k_51), (squint_core.count(spans_12) - 1)));
const i_53 = squint_core.get(x_52, "phrase");
return h.random(((7919 * (() => {
const or_54_55 = squint_core.nth(((squint_core.truth_(seeds_8)) ? (seeds_8) : ([])), i_53, null);
if (squint_core.truth_(or_54_55)) {
return or_54_55} else {
return 1};

})()) + (1299709 * (i_53 + 1)) + (613 * (squint_core.get(x_52, "slot") - squint_core.get(squint_core.nth(squint_core.get(C, "phrases"), i_53), "from"))) + t))();

};

});
const r_56 = (() => {
let t_57 = 0;
let kept_58 = null;
while(true){
const bs_59 = b.draw(low_48, dice_50(t_57));
const r_60 = squint_core.assoc(p.set_voices(BH, S_44, [], ids_45, bs_59), "bass", bs_59);
const ok_61 = Boolean(squint_core.get(squint_core.get(r_60, "setting"), "voices"));
if (squint_core.truth_(((squint_core.truth_(ok_61)) ? (ok_61) : ((t_57 === 11))))) {
if (squint_core.truth_(ok_61)) {
return r_60} else {
if (squint_core.truth_(kept_58)) {
return kept_58} else {
return r_60}}} else {
let G__62 = (t_57 + 1);
let G__63 = r_60;
t_57 = G__62;
kept_58 = G__63;
continue;
};
;break;
}

})();
return squint_core.merge(r_56, ({"leans": squint_core.mapv((function (x, id) {
if (squint_core.truth_(squint_core.get(x, "inside"))) {
return h.lean(squint_core.some((function (c) {
if ((squint_core.get(c, "id") === id)) {
return c;
};

}), squint_core.get(S_44, "chords")), squint_core.get(squint_core.get(x, "inside"), "pcs"));
};

}), squint_core.mapv((function (x) {
return ({"inside": x});

}), squint_core.get(S_44, "inside")), ids_45), "piece": squint_core.assoc(S_44, "last", squint_core.get(squint_core.get(C, "phrases").at(-1), "last"), "motives", motives(C), "keys", squint_core.vec(squint_core.mapcat((function (x) {
const k_64 = w.read_name(squint_core.nth(squint_core.get(x, "id").split("."), 0));
return squint_core.mapv((function (_) {
return k_64;

}), squint_core.range(squint_core.get(x, "len")));

}), spans_12))), "basses": low_48, "sung": sung_49, "phrases": told_13, "meter": squint_core.get(C, "meter"), "plan": pl}));
};

};
var through = function (C, pl, i, pins, bass, leans) {
const Q_1 = question(C, pl, i, p.with_chords(pins, bass), leans);
return squint_core.mapv((function (as, notes) {
if (squint_core.truth_(notes)) {
return squint_core.mapv((function (a) {
return squint_core.assoc(a, "leans", h.lean(squint_core.some((function (c) {
if ((squint_core.get(c, "id") === squint_core.get(a, "id"))) {
return c;
};

}), squint_core.get(Q_1, "chords")), notes));

}), as)} else {
return as};

}), squint_core.get(h.stand(Q_1, false), "through"), squint_core.get(Q_1, "inside"));

};

export { USED, lengths, LINKS, counts, question, compose, chorale, usual_number, melodies, plan, through, ways, motives, RELATIVE, closes }

// SPDX-License-Identifier: MPL-2.0
// GENERATED from engine/schemata.cljc by Squint 0.16.220 (tools/compile.mjs): do not edit; edit the .cljc and compile again.
import * as squint_core from './squint-core.mjs';
import * as t from './tonal.mjs';
var degree_of = ({"ti": 6, "di": 0, "sol": 4, "fi": 3, "do": 0, "li": 5, "re": 1, "la": 5, "te": 6, "mi": 2, "ra": 1, "ri": 1, "se": 4, "le": 5, "me": 2, "si": 4, "fa": 3});
var classes = function (fig) {
if (squint_core.number_QMARK_(fig)) {
return (new Set ([squint_core.mod((fig - 1), 7)]))} else {
const ns_1 = squint_core.map(Number, (() => {
const or_2_3 = `${fig??''}`.match((new RegExp("\\d+", "g")));
if (squint_core.truth_(or_2_3)) {
return or_2_3} else {
return []};

})());
const cs_4 = squint_core.set(squint_core.conj(squint_core.map((function (_PERCENT_1) {
return squint_core.mod((_PERCENT_1 - 1), 7);

}), ns_1), 0));
if ((((1 === squint_core.count(ns_1))) && ((6 === squint_core.first(ns_1))))) {
return squint_core.conj(cs_4, 2)} else {
if ((((1 === squint_core.count(ns_1))) && ((7 === squint_core.first(ns_1))))) {
return squint_core.conj(cs_4, 2, 4)} else {
return cs_4}};
};

};
var events__GT_notes = function (events, galant_QMARK_) {
return squint_core.vec(squint_core.mapcat((function (e) {
const d_1 = e[0];
const chords_2 = e[2];
const o_3 = (() => {
const or_4_5 = e[3];
if (squint_core.truth_(or_4_5)) {
return or_4_5} else {
return ({})};

})();
if (squint_core.truth_(((squint_core.truth_(galant_QMARK_)) ? (squint_core.get(o_3, "pedal")) : (galant_QMARK_)))) {
return squint_core.map_indexed((function (j, ch) {
return ({"d": d_1, "above": classes(ch), "key-on": (() => {
const temp__23171__auto___6 = squint_core.nth((() => {
const or_7_8 = squint_core.get(o_3, "keys");
if (squint_core.truth_(or_7_8)) {
return or_7_8} else {
return []};

})(), j, null);
if (squint_core.truth_(temp__23171__auto___6)) {
const k_9 = temp__23171__auto___6;
return squint_core.get(k_9, "on");
};

})()});

}), chords_2)} else {
return [({"d": d_1, "above": squint_core.reduce(squint_core.into, (new Set ([])), squint_core.map(classes, ((squint_core.truth_(Array.isArray(chords_2))) ? (chords_2) : ([chords_2])))), "key-on": (() => {
const temp__23171__auto___10 = squint_core.nth((() => {
const or_11_12 = squint_core.get(o_3, "keys");
if (squint_core.truth_(or_11_12)) {
return or_11_12} else {
return []};

})(), 0, null);
if (squint_core.truth_(temp__23171__auto___10)) {
const k_13 = temp__23171__auto___10;
return squint_core.get(k_13, "on");
};

})()})]};

}), events));

};
var plain_scales = (new Set (["thirds", "sixths"]));
var skeletons = function (P) {
const sk_1 = (function (prefix, id, s, galant_QMARK_, sequence_QMARK_) {
const mode_2 = squint_core.get(s, "mode");
const minor_twin_3 = P.GALANT[`${id??''}-minor`];
return ({"id": `${prefix??''}${id??''}`, "name": squint_core.get(s, "name"), "ref": squint_core.get(s, "ref"), "about": squint_core.get(s, "about"), "notes": events__GT_notes(squint_core.get(s, "events"), galant_QMARK_), "sequence": sequence_QMARK_, "modes": (((mode_2 === "minor")) ? ((new Set (["minor"]))) : (((squint_core.truth_(((squint_core.truth_(galant_QMARK_)) ? (minor_twin_3) : (galant_QMARK_)))) ? ((new Set (["major"]))) : ((new Set (["major", "minor"]))))))});

});
return squint_core.vec(squint_core.concat(squint_core.lazy((function* () {
for (let G__4 of squint_core.iterable(Object.entries(P.SCHEMATA))) {
const vec___5_8 = G__4;
const id_9 = squint_core.nth(vec___5_8, 0, null);
const s_10 = squint_core.nth(vec___5_8, 1, null);
if (!squint_core.contains_QMARK_(plain_scales, id_9)) {
yield sk_1("partimento/", id_9, s_10, false, true);}
}
return null;

})), squint_core.lazy((function* () {
for (let G__11 of squint_core.iterable(Object.entries(P.SCHEMATA3))) {
const vec___12_15 = G__11;
const id_16 = squint_core.nth(vec___12_15, 0, null);
const s_17 = squint_core.nth(vec___12_15, 1, null);
if (!(id_16 === "tied-bass")) {
yield sk_1("partimento/", id_16, s_17, false, true);}
}
return null;

})), squint_core.lazy((function* () {
for (let G__18 of squint_core.iterable(Object.entries(P.GALANT))) {
const vec___19_22 = G__18;
const id_23 = squint_core.nth(vec___19_22, 0, null);
const s_24 = squint_core.nth(vec___19_22, 1, null);
yield sk_1("galant/", id_23, s_24, true, squint_core.contains_QMARK_((new Set (["leaping-romanesca", "leaping-romanesca-minor", "monte-romanesca", "monte-romanesca-minor"])), id_23));
}
return null;

}))));

};
var bass_pcs = function (K, k, ds) {
const tp_1 = t.tonic_pc(k);
const n_2 = squint_core.count(ds);
return squint_core.vec(squint_core.map_indexed((function (i, d) {
const nx_3 = ((((i + 1) < n_2)) ? (squint_core.nth(ds, (i + 1))) : (null));
const r_4 = ((squint_core.truth_((() => {
const and_5_6 = K.mutable(d);
if (squint_core.truth_(and_5_6)) {
if (!(nx_3 == null)) {
return (nx_3 === (d + 1))} else {
return false}} else {
return and_5_6};

})())) ? (1) : (0));
return t.pc((tp_1 + K.semi(d, r_4)));

}), ds));

};
var fits = function (k, soprano, strong, at, notes) {
const misses_1 = squint_core.keep_indexed((function (j, nt) {
const q_2 = (at + j);
const s_3 = squint_core.nth(soprano, q_2);
const sd_4 = squint_core.get(degree_of, t.deg(k, s_3));
const ic_5 = squint_core.mod((sd_4 - squint_core.mod(squint_core.get(nt, "d"), 7)), 7);
if (squint_core.contains_QMARK_(squint_core.get(nt, "above"), ic_5)) {
return null} else {
return q_2;
};

}), notes);
if ((((squint_core.count(misses_1) <= 1)) && (squint_core.not_any_QMARK_((function (_PERCENT_1) {
return squint_core.nth(strong, _PERCENT_1, false);

}), misses_1)))) {
return squint_core.count(misses_1);
};

};
var placements = function (P, skel, k, soprano, strong, end) {
if (squint_core.contains_QMARK_(squint_core.get(skel, "modes"), squint_core.get(k, "mode"))) {
const K_1 = P.keyOf(({"tonic": squint_core.nth(["C", "C#", "D", "Eb", "E", "F", "F#", "G", "Ab", "A", "Bb", "B"], t.tonic_pc(k)), "mode": squint_core.get(k, "mode")}));
const ns_2 = squint_core.get(skel, "notes");
const n_3 = squint_core.count(ns_2);
const spans_4 = ((squint_core.truth_(squint_core.get(skel, "sequence"))) ? (squint_core.lazy((function* () {
for (let G__5 of squint_core.iterable(squint_core.range(n_3))) {
const from_6 = G__5;
for (let G__7 of squint_core.iterable(squint_core.range(4, ((n_3 - from_6) + 1)))) {
const len_8 = G__7;
yield [from_6, len_8];
}
}
return null;

}))) : ([[0, n_3]]));
return squint_core.vec(squint_core.lazy((function* () {
for (let G__9 of squint_core.iterable(spans_4)) {
const vec___10_13 = G__9;
const from_14 = squint_core.nth(vec___10_13, 0, null);
const len_15 = squint_core.nth(vec___10_13, 1, null);
for (let G__16 of squint_core.iterable(((squint_core.truth_(squint_core.get(skel, "sequence"))) ? (squint_core.range(7)) : ([0])))) {
const shift_17 = G__16;
for (let G__18 of squint_core.iterable(squint_core.range(0, ((end - len_15) + 1)))) {
const at_19 = G__18;
const part_20 = squint_core.mapv((function (_PERCENT_1) {
return squint_core.update(_PERCENT_1, "d", squint_core._PLUS_, shift_17);

}), squint_core.subvec(ns_2, from_14, (from_14 + len_15)));
const m_21 = fits(k, soprano, strong, at_19, part_20);
if (!(m_21 == null)) {
yield ({"schema": skel, "at": at_19, "len": len_15, "shift": shift_17, "key": k, "notes": part_20, "misses": m_21, "pcs": bass_pcs(K_1, k, squint_core.mapv("d", part_20))});}
}
}
}
return null;

})));
};

};
var applied = function (pl) {
const ds_1 = squint_core.mapv("d", squint_core.get(pl, "notes"));
const pcs_2 = squint_core.get(pl, "pcs");
const n_3 = squint_core.count(ds_1);
const ch_4 = squint_core.keep((function (j) {
const dd_5 = (squint_core.nth(ds_1, (j + 1)) - squint_core.nth(ds_1, j));
const nxt_6 = squint_core.nth(pcs_2, (j + 1));
if (squint_core.contains_QMARK_((new Set ([3, -4])), dd_5)) {
return [j, squint_core.nth(pcs_2, j), squint_core.nth(pcs_2, j)]} else {
if ((dd_5 === 1)) {
return [j, t.pc((nxt_6 - 1)), t.pc((nxt_6 + 7))]} else {
return null}};

}), squint_core.range((n_3 - 1)));
if ((squint_core.count(ch_4) >= 2)) {
return squint_core.assoc(pl, "applied", true, "pcs", squint_core.reduce((function (v, p__66) {
const vec___7_10 = p__66;
const j_11 = squint_core.nth(vec___7_10, 0, null);
const b_12 = squint_core.nth(vec___7_10, 1, null);
const __13 = squint_core.nth(vec___7_10, 2, null);
return squint_core.assoc(v, j_11, b_12);

}), pcs_2, ch_4), "roots", squint_core.into(({}), squint_core.map((function (p__67) {
const vec___14_17 = p__67;
const j_18 = squint_core.nth(vec___14_17, 0, null);
const __19 = squint_core.nth(vec___14_17, 1, null);
const r_20 = squint_core.nth(vec___14_17, 2, null);
return [(squint_core.get(pl, "at") + j_18), r_20];

}), ch_4)));
};

};
var score = function (pl) {
return (squint_core.get(pl, "len") - (1.5 * squint_core.get(pl, "misses")));

};
var chosen_placements = function (P, skels, keys, soprano, strong, end, max) {
const all_1 = squint_core.lazy((function* () {
for (let G__2 of squint_core.iterable(keys)) {
const k_3 = G__2;
for (let G__4 of squint_core.iterable(skels)) {
const skel_5 = G__4;
for (let G__6 of squint_core.iterable(placements(P, skel_5, k_3, soprano, strong, end))) {
const pl_7 = G__6;
yield pl_7;
}
}
}
return null;

}));
const best_8 = squint_core.vals(squint_core.reduce((function (m, pl) {
const id_9 = `${squint_core.get(squint_core.get(pl, "schema"), "id")??''}${"|"}${squint_core.get(squint_core.get(pl, "key"), "name")??''}`;
if (((squint_core.contains_QMARK_(m, id_9)) && ((score(squint_core.get(m, id_9)) >= score(pl))))) {
return m} else {
return squint_core.assoc(m, id_9, pl)};

}), ({}), all_1));
const top_10 = squint_core.vec(squint_core.take(max, squint_core.sort_by((function (_PERCENT_1) {
return (-(score(_PERCENT_1)));

}), best_8)));
return squint_core.into(top_10, squint_core.keep(applied, top_10));

};
var realizes_QMARK_ = function (pl, bass) {
const ds_1 = squint_core.mapv("d", squint_core.get(pl, "notes"));
const at_2 = squint_core.get(pl, "at");
return squint_core.every_QMARK_((function (j) {
const dd_3 = (squint_core.nth(ds_1, (j + 1)) - squint_core.nth(ds_1, j));
const dm_4 = (squint_core.nth(bass, (at_2 + j + 1)) - squint_core.nth(bass, (at_2 + j)));
if ((dd_3 === 0)) {
return (dm_4 === 0)} else {
if ((1 === Math.abs(dd_3))) {
const and_5_6 = ((1 <= Math.abs(dm_4)) && (Math.abs(dm_4) <= 2));
if (squint_core.truth_(and_5_6)) {
return (Math.sign(dd_3) === Math.sign(dm_4))} else {
return and_5_6};
} else {
return !(dm_4 === 0)}};

}), squint_core.range((squint_core.count(ds_1) - 1)));

};
var circled = "①②③④⑤⑥⑦";
var why = function (pl) {
const s_1 = squint_core.get(pl, "schema");
return `${squint_core.get(s_1, "name")??''}${" ("}${squint_core.get(s_1, "ref")??''}${") in "}${squint_core.get(squint_core.get(pl, "key"), "name")??''}${", quarters "}${(squint_core.get(pl, "at") + 1)}${"–"}${(squint_core.get(pl, "at") + squint_core.get(pl, "len"))}${": "}${squint_core.clj__GT_js(squint_core.map((function (_PERCENT_1) {
return squint_core.nth(circled, squint_core.mod(squint_core.get(_PERCENT_1, "d"), 7));

}), squint_core.get(pl, "notes"))).join(" ")??''}${(((squint_core.get(pl, "misses") === 0)) ? (", every soprano note fits it") : (", one weak soprano note off it"))??''}${((squint_core.truth_(squint_core.get(pl, "applied"))) ? ("; with applied dominants on its way") : (null))??''}`;

};

export { score, placements, applied, degree_of, bass_pcs, why, circled, events__GT_notes, fits, plain_scales, realizes_QMARK_, classes, skeletons, chosen_placements }

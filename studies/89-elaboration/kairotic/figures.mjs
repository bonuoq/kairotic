// SPDX-License-Identifier: MPL-2.0
// GENERATED from engine/figures.cljc by Squint 0.16.220 (tools/compile.mjs): do not edit; edit the .cljc and compile again.
import * as squint_core from './squint-core.mjs';
import * as t from './tonal.mjs';
var degree_of = ({"ti": 6, "di": 0, "sol": 4, "fi": 3, "do": 0, "li": 5, "re": 1, "la": 5, "te": 6, "mi": 2, "ra": 1, "ri": 1, "se": 4, "le": 5, "me": 2, "si": 4, "fa": 3});
var circled = "①②③④⑤⑥⑦";
var sop_degree = function (k, s) {
const tp_1 = t.tonic_pc(k);
return (squint_core.get(degree_of, t.deg(k, s)) + (7 * Math.floor(((s - tp_1) / 12))));

};
var degree_pcs = function (k, ds) {
const tp_1 = t.tonic_pc(k);
const minor_QMARK__2 = (squint_core.get(k, "mode") === "minor");
const sc_3 = ((minor_QMARK__2) ? ([0, 2, 3, 5, 7, 8, 10]) : ([0, 2, 4, 5, 7, 9, 11]));
const n_4 = squint_core.count(ds);
return squint_core.vec(squint_core.map_indexed((function (i, d) {
const dd_5 = squint_core.mod(d, 7);
const nx_6 = ((((i + 1) < n_4)) ? (squint_core.nth(ds, (i + 1))) : (null));
const up_QMARK__7 = ((minor_QMARK__2) ? (((!(nx_6 == null)) && ((((nx_6 === (d + 1))) && (squint_core.contains_QMARK_((new Set ([5, 6])), dd_5)))))) : (minor_QMARK__2));
return t.pc((tp_1 + squint_core.nth(sc_3, dd_5) + ((squint_core.truth_(up_QMARK__7)) ? (1) : (0))));

}), ds));

};
var consonant = (new Set ([0, 3, 4, 7, 8, 9]));
var misses = function (soprano, strong, at, pcs) {
const ms_1 = squint_core.keep_indexed((function (j, pc) {
const q_2 = (at + j);
if (squint_core.contains_QMARK_(consonant, t.pc((squint_core.nth(soprano, q_2) - pc)))) {
return null} else {
return q_2;
};

}), pcs);
if ((((squint_core.count(ms_1) <= 1)) && (squint_core.not_any_QMARK_((function (_PERCENT_1) {
return squint_core.nth(strong, _PERCENT_1, false);

}), ms_1)))) {
return squint_core.count(ms_1);
};

};
var deg_text = function (ds) {
return squint_core.clj__GT_js(squint_core.map((function (_PERCENT_1) {
return squint_core.nth(circled, squint_core.mod(_PERCENT_1, 7));

}), ds)).join("–");

};
var quarters_text = function (at, len) {
return `${"quarters "}${(at + 1)}${"–"}${(at + len)}`;

};
var imitations = function (k, soprano, end) {
const n_1 = squint_core.count(soprano);
return squint_core.lazy((function* () {
for (let G__2 of squint_core.iterable([5, 4, 3])) {
const len_3 = G__2;
for (let G__4 of squint_core.iterable(squint_core.range(0, n_1))) {
const a_5 = G__4;
for (let G__6 of squint_core.iterable([1, 2, 3])) {
const dl_7 = G__6;
for (let G__8 of squint_core.iterable([[0, "at the octave"], [-4, "at the 5th below"], [-3, "at the 4th below"]])) {
const vec___9_12 = G__8;
const tr_13 = squint_core.nth(vec___9_12, 0, null);
const how_14 = squint_core.nth(vec___9_12, 1, null);
const b_15 = (a_5 + dl_7);
if (((b_15 + len_3) <= end)) {
const motive_16 = squint_core.subvec(soprano, a_5, (a_5 + len_3));
const sd_17 = squint_core.mapv((function (_PERCENT_1) {
return sop_degree(k, _PERCENT_1);

}), motive_16);
if (squint_core.truth_((((squint_core.count(squint_core.distinct(sd_17)) > 2)) && (squint_core.some((function (_PERCENT_1) {
return !(0 === _PERCENT_1);

}), squint_core.map(squint_core._, squint_core.rest(sd_17), sd_17)))))) {
const ds_18 = squint_core.mapv((function (_PERCENT_1) {
return (_PERCENT_1 + tr_13);

}), sd_17);
yield ({"at": b_15, "len": len_3, "ds": ds_18, "pcs": (((tr_13 === 0)) ? (squint_core.mapv(t.pc, motive_16)) : (degree_pcs(k, ds_18))), "figure": "imitation", "how": how_14, "why": `${"the bass takes up the soprano's "}${deg_text(sd_17)??''}${" (quarters "}${(a_5 + 1)}${"–"}${(a_5 + len_3)}${") "}${dl_7??''}${(((dl_7 === 1)) ? (" quarter") : (" quarters"))??''}${" later, "}${how_14??''}${", "}${quarters_text(b_15, len_3)??''}`});}}
}
}
}
}
return null;

}));

};
var exchanges = function (k, soprano, end) {
return squint_core.concat(squint_core.lazy((function* () {
for (let G__1 of squint_core.iterable(squint_core.range(0, (end - 2)))) {
const q_2 = G__1;
const sd_6 = squint_core.mapv((function (_PERCENT_1) {
return sop_degree(k, squint_core.nth(soprano, _PERCENT_1));

}), [q_2, (q_2 + 1), (q_2 + 2)]);
const vec___3_7 = sd_6;
const x_8 = squint_core.nth(vec___3_7, 0, null);
const y_9 = squint_core.nth(vec___3_7, 1, null);
const z_10 = squint_core.nth(vec___3_7, 2, null);
if ((((1 === Math.abs((y_9 - x_8)))) && (((y_9 - x_8) === (z_10 - y_9))))) {
yield ({"at": q_2, "len": 3, "ds": [z_10, y_9, x_8], "pcs": degree_pcs(k, [z_10, y_9, x_8]), "figure": "voice-exchange", "why": `${"the bass sings the soprano's "}${deg_text(sd_6)??''}${" the other way, "}${deg_text([z_10, y_9, x_8])??''}${", "}${quarters_text(q_2, 3)??''}`});}
}
return null;

})), squint_core.lazy((function* () {
for (let G__11 of squint_core.iterable(squint_core.range(0, (end - 1)))) {
const q_12 = G__11;
const sd_16 = squint_core.mapv((function (_PERCENT_1) {
return sop_degree(k, squint_core.nth(soprano, _PERCENT_1));

}), [q_12, (q_12 + 1)]);
const vec___13_17 = sd_16;
const x_18 = squint_core.nth(vec___13_17, 0, null);
const y_19 = squint_core.nth(vec___13_17, 1, null);
if ((2 === Math.abs((y_19 - x_18)))) {
yield ({"at": q_12, "len": 2, "ds": [y_19, x_18], "pcs": degree_pcs(k, [y_19, x_18]), "figure": "voice-exchange", "why": `${"the bass sings the soprano's 3rd "}${deg_text(sd_16)??''}${" the other way, "}${deg_text([y_19, x_18])??''}${", "}${quarters_text(q_12, 2)??''}`});}
}
return null;

})));

};
var wedges = function (k, soprano, end) {
return squint_core.lazy((function* () {
for (let G__1 of squint_core.iterable([6, 5, 4, 3])) {
const len_2 = G__1;
for (let G__3 of squint_core.iterable(squint_core.range(0, ((end - len_2) + 1)))) {
const q_4 = G__3;
const sd_5 = squint_core.mapv((function (_PERCENT_1) {
return sop_degree(k, squint_core.nth(soprano, _PERCENT_1));

}), squint_core.range(q_4, (q_4 + len_2)));
const dirs_6 = squint_core.map(squint_core._, squint_core.rest(sd_5), sd_5);
if (((squint_core.every_QMARK_((function (_PERCENT_1) {
return (1 === Math.abs(_PERCENT_1));

}), dirs_6)) && (squint_core.every_QMARK_((function (_PERCENT_1) {
return (_PERCENT_1 === squint_core.first(dirs_6));

}), dirs_6)))) {
for (let G__7 of squint_core.iterable([[0, "an octave"], [2, "a 10th"]])) {
const vec___8_11 = G__7;
const from_12 = squint_core.nth(vec___8_11, 0, null);
const how_13 = squint_core.nth(vec___8_11, 1, null);
const b0_14 = (squint_core.first(sd_5) - from_12);
const ds_15 = squint_core.mapv((function (_PERCENT_1) {
return (b0_14 - (_PERCENT_1 - squint_core.first(sd_5)));

}), sd_5);
yield ({"at": q_4, "len": len_2, "ds": ds_15, "pcs": degree_pcs(k, ds_15), "figure": "wedge", "why": `${"the bass steps "}${(((squint_core.first(dirs_6) > 0)) ? ("down") : ("up"))??''}${" as the soprano steps "}${(((squint_core.first(dirs_6) > 0)) ? ("up") : ("down"))??''}${", from "}${how_13??''}${" below it, "}${quarters_text(q_4, len_2)??''}${": the voices "}${(((squint_core.first(dirs_6) > 0)) ? ("open") : ("close"))??''}`});
}}
}
}
return null;

}));

};
var basis = function (k, soprano, end) {
return squint_core.lazy((function* () {
for (let G__1 of squint_core.iterable([8, 7, 6, 5])) {
const len_2 = G__1;
for (let G__3 of squint_core.iterable(squint_core.range(0, ((end - len_2) + 1)))) {
const q_4 = G__3;
for (let G__5 of squint_core.iterable(squint_core.range(7))) {
const d0_6 = G__5;
for (let G__7 of squint_core.iterable([-1, 1])) {
const dir_8 = G__7;
const ds_9 = squint_core.mapv((function (_PERCENT_1) {
return (d0_6 + (dir_8 * _PERCENT_1));

}), squint_core.range(len_2));
yield ({"at": q_4, "len": len_2, "ds": ds_9, "pcs": degree_pcs(k, ds_9), "figure": (((dir_8 < 0)) ? ("catabasis") : ("anabasis")), "why": `${"the bass "}${(((dir_8 < 0)) ? ("falls") : ("rises"))??''}${" by step "}${deg_text(ds_9)??''}${", "}${quarters_text(q_4, len_2)??''}${(((dir_8 < 0)) ? (": a figure of lowering (catabasis)") : (": a figure of rising (anabasis)"))??''}`});
}
}
}
}
return null;

}));

};
var passus = function (k, soprano, end) {
if ((squint_core.get(k, "mode") === "minor")) {
const tp_1 = t.tonic_pc(k);
const pcs_2 = squint_core.mapv((function (_PERCENT_1) {
return t.pc((tp_1 - _PERCENT_1));

}), squint_core.range(6));
return squint_core.lazy((function* () {
for (let G__3 of squint_core.iterable(squint_core.range(0, ((end - 6) + 1)))) {
const q_4 = G__3;
yield ({"at": q_4, "len": 6, "pcs": pcs_2, "moves": squint_core.vec(squint_core.repeat(5, -1)), "figure": "passus-duriusculus", "why": `${"the bass falls by semitones from ① to ⑤, "}${quarters_text(q_4, 6)??''}${": the lament's chromatic fourth (passus duriusculus)"}`});
}
return null;

}));
};

};
var catalogue = [({"id": "imitation", "name": "imitation", "ref": "imitatio; Bernhard, Tractatus", "find": imitations}), ({"id": "voice-exchange", "name": "voice exchange", "ref": "Stimmtausch", "find": exchanges}), ({"id": "wedge", "name": "wedge", "ref": "contrary motion by step", "find": wedges}), ({"id": "catabasis", "name": "catabasis", "ref": "Kircher, Musurgia (1650)", "find": basis}), ({"id": "anabasis", "name": "anabasis", "ref": "Kircher, Musurgia (1650)", "find": null}), ({"id": "passus-duriusculus", "name": "passus duriusculus", "ref": "Bernhard, Tractatus", "find": passus})];
var score = function (pl) {
return (squint_core.get(pl, "len") - (1.5 * squint_core.get(pl, "misses")));

};
var placements = function (k, soprano, strong, end) {
const names_1 = squint_core.into(({}), squint_core.map((function (f) {
return [squint_core.get(f, "id"), f];

}), catalogue));
return squint_core.vec(squint_core.lazy((function* () {
for (let G__2 of squint_core.iterable(catalogue)) {
const f_3 = G__2;
if (squint_core.truth_(squint_core.get(f_3, "find"))) {
for (let G__4 of squint_core.iterable(squint_core.get(f_3, "find")(k, soprano, end))) {
const pl_5 = G__4;
const m_6 = misses(soprano, strong, squint_core.get(pl_5, "at"), squint_core.get(pl_5, "pcs"));
if (!(m_6 == null)) {
const fid_7 = squint_core.get(pl_5, "figure");
const fig_8 = squint_core.get(names_1, fid_7);
yield squint_core.assoc(pl_5, "schema", ({"id": `${"counterpoint/"}${fid_7??''}`, "name": squint_core.get(fig_8, "name"), "ref": squint_core.get(fig_8, "ref")}), "key", k, "misses", m_6, "shift", 0, "why", `${squint_core.get(fig_8, "name")??''}${" ("}${squint_core.get(fig_8, "ref")??''}${") in "}${squint_core.get(k, "name")??''}${": "}${squint_core.get(pl_5, "why")??''}${(((m_6 === 0)) ? (", consonant with every soprano note") : (", one weak soprano note against it"))??''}`);}
}}
}
return null;

})));

};
var chosen = function (keys, soprano, strong, end, max) {
const all_1 = squint_core.lazy((function* () {
for (let G__2 of squint_core.iterable(keys)) {
const k_3 = G__2;
for (let G__4 of squint_core.iterable(placements(k_3, soprano, strong, end))) {
const pl_5 = G__4;
yield pl_5;
}
}
return null;

}));
const best_6 = squint_core.vals(squint_core.reduce((function (m, pl) {
const id_7 = `${squint_core.get(squint_core.get(pl, "schema"), "id")??''}${"|"}${squint_core.get(pl, "how")??''}${"|"}${squint_core.get(squint_core.get(pl, "key"), "name")??''}`;
if (((squint_core.contains_QMARK_(m, id_7)) && ((score(squint_core.get(m, id_7)) >= score(pl))))) {
return m} else {
return squint_core.assoc(m, id_7, pl)};

}), ({}), all_1));
return squint_core.vec(squint_core.take(max, squint_core.sort_by((function (_PERCENT_1) {
return (-(score(_PERCENT_1)));

}), best_6)));

};
var realizes_QMARK_ = function (pl, bass) {
const at_1 = squint_core.get(pl, "at");
const temp__23135__auto___2 = squint_core.get(pl, "moves");
if (squint_core.truth_(temp__23135__auto___2)) {
const mv_3 = temp__23135__auto___2;
return squint_core.every_QMARK_((function (j) {
return (squint_core.nth(mv_3, j) === (squint_core.nth(bass, (at_1 + j + 1)) - squint_core.nth(bass, (at_1 + j))));

}), squint_core.range(squint_core.count(mv_3)));
} else {
const ds_4 = squint_core.get(pl, "ds");
return squint_core.every_QMARK_((function (j) {
const dd_5 = (squint_core.nth(ds_4, (j + 1)) - squint_core.nth(ds_4, j));
const dm_6 = (squint_core.nth(bass, (at_1 + j + 1)) - squint_core.nth(bass, (at_1 + j)));
if ((dd_5 === 0)) {
return (dm_6 === 0)} else {
if ((1 === Math.abs(dd_5))) {
const and_7_8 = ((1 <= Math.abs(dm_6)) && (Math.abs(dm_6) <= 2));
if (squint_core.truth_(and_7_8)) {
return (Math.sign(dd_5) === Math.sign(dm_6))} else {
return and_7_8};
} else {
return !(dm_6 === 0)}};

}), squint_core.range((squint_core.count(ds_4) - 1)));
};

};

export { passus, score, misses, placements, catalogue, degree_pcs, degree_of, circled, consonant, realizes_QMARK_, exchanges, chosen, imitations, basis, wedges, sop_degree }

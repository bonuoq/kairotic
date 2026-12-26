// SPDX-License-Identifier: MPL-2.0
// GENERATED from engine/bass.cljc by Squint 0.16.220 (tools/compile.mjs): do not edit; edit the .cljc and compile again.
import * as squint_core from './squint-core.mjs';
import * as core from './core.mjs';
import * as t from './tonal.mjs';
import * as cad from './cadences.mjs';
import * as sch from './schemata.mjs';
import * as under from '../../76-continuo/kairotic/under.mjs';
import * as fig from './figures.mjs';
import * as continuo from '../../76-continuo/kairotic/continuo.mjs';
import * as voices from './voices.mjs';
import * as skel from '../../93-tetrachord/kairotic/skeleton.mjs';
import * as md from './moulds.mjs';
var names = ["C", "C#", "D", "Eb", "E", "F", "F#", "G", "Ab", "A", "Bb", "B"];
var key_text = function (k) {
return `${squint_core.nth(names, t.tonic_pc(k))??''}${" "}${squint_core.get(k, "mode")??''}`;

};
var bridge_key = function (k) {
return ({"tonic": squint_core.nth(names, t.tonic_pc(k)), "mode": squint_core.get(k, "mode")});

};
var root_pc = function (k, ch) {
const temp__23171__auto___1 = squint_core.get(t.roots, ch);
if (squint_core.truth_(temp__23171__auto___1)) {
const r_2 = temp__23171__auto___1;
return t.pc((t.semis(r_2) + t.tonic_pc(k)));
};

};
var quarters = function (n, hold) {
return squint_core.vec(squint_core.range((n - 3 - hold), n));

};
var members = function (ctx, place, c) {
const home_1 = squint_core.get(squint_core.get(ctx, "given"), "key");
const all_2 = cad.per_place(ctx, place, "candidates", home_1, (function () {
return cad.candidates(home_1, squint_core.get(place, "soprano"));

}));
const same_QMARK__3 = (function (x) {
if ((squint_core.get(squint_core.get(x, "key"), "name") === squint_core.get(squint_core.get(c, "key"), "name"))) {
if ((squint_core.get(x, "type") === squint_core.get(c, "type"))) {
if ((squint_core.get(x, "formula") === squint_core.get(c, "formula"))) {
if ((squint_core.get(x, "figure") === squint_core.get(c, "figure"))) {
if ((squint_core.get(x, "hold") === squint_core.get(c, "hold"))) {
if ((squint_core.nth(squint_core.get(x, "bass"), 1) === squint_core.nth(squint_core.get(c, "bass"), 1))) {
return (squint_core.nth(squint_core.get(x, "bass"), 2) === squint_core.nth(squint_core.get(c, "bass"), 2))} else {
return false}} else {
return false}} else {
return false}} else {
return false}} else {
return false}} else {
return false};

});
return squint_core.filterv(same_QMARK__3, all_2);

};
var step1_ctx = function (ctx, place, style) {
const i_1 = squint_core.get(ctx, "index");
return squint_core.assoc(ctx, "chosen", squint_core.subvec(squint_core.vec(squint_core.get(squint_core.get(ctx, "fixed"), "cadences")), 0, i_1), "pinned", ({}), "place", place, "style", style);

};
var member_costs = function (cstep, ctx, place, c, style) {
return cad.per_place(ctx, place, `${"members "}${squint_core.get(c, "id")??''}${" "}${JSON.stringify(squint_core.clj__GT_js(style))??''}`, squint_core.get(c, "key"), (function () {
const cx_1 = step1_ctx(ctx, place, style);
const st_2 = core.effective(style, squint_core.get(cstep, "rules"));
return squint_core.reduce((function (m, x) {
const j_3 = core.judge(squint_core.get(cstep, "rules"), st_2, cx_1, x);
const pc_4 = squint_core.first(squint_core.get(x, "abs"));
if (squint_core.truth_((() => {
const or_5_6 = squint_core.get(j_3, "refused");
if (squint_core.truth_(or_5_6)) {
return or_5_6} else {
if (squint_core.contains_QMARK_(m, pc_4)) {
return (squint_core.get(m, pc_4) <= squint_core.get(j_3, "cost"))} else {
return false}};

})())) {
return m} else {
return squint_core.assoc(m, pc_4, squint_core.get(j_3, "cost"))};

}), ({}), members(ctx, place, c));

}));

};
var family = function (cstep, ctx, place, c) {
return squint_core.vec(squint_core.distinct(squint_core.conj(squint_core.map(Number, squint_core.keys(member_costs(cstep, ctx, place, c, ({"weights": ({}), "off": [], "on": []})))), squint_core.first(squint_core.get(c, "abs")))));

};
var constraints = function (cstep, ctx, place, c, loose, extra) {
const n_7 = squint_core.count(squint_core.get(place, "soprano"));
const h_8 = (() => {
const or_9_10 = squint_core.get(c, "hold");
if (squint_core.truth_(or_9_10)) {
return or_9_10} else {
return 0};

})();
const vec___1_11 = quarters(n_7, h_8);
const seq___2_12 = squint_core.seq(vec___1_11);
const first___3_13 = squint_core.first(seq___2_12);
const seq___2_14 = squint_core.next(seq___2_12);
const q0_15 = first___3_13;
const first___3_16 = squint_core.first(seq___2_14);
const seq___2_17 = squint_core.next(seq___2_14);
const q1_18 = first___3_16;
const first___3_19 = squint_core.first(seq___2_17);
const seq___2_20 = squint_core.next(seq___2_17);
const q2_21 = first___3_19;
const held_22 = seq___2_20;
const k_23 = squint_core.get(c, "key");
const vec___4_24 = squint_core.get(c, "abs");
const __25 = squint_core.nth(vec___4_24, 0, null);
const p_26 = squint_core.nth(vec___4_24, 1, null);
const f_27 = squint_core.nth(vec___4_24, 2, null);
const pen_roots_28 = squint_core.set(squint_core.keep((function (_PERCENT_1) {
return root_pc(k_23, _PERCENT_1);

}), squint_core.nth(squint_core.get(c, "chords"), 1)));
const fin_root_29 = root_pc(k_23, squint_core.first(squint_core.nth(squint_core.get(c, "chords"), 2)));
const fam_30 = squint_core.set(family(cstep, ctx, place, c));
const pc_of_31 = (function (st) {
return t.pc(squint_core.get(st, "b"));

});
const allow_32 = squint_core.into((() => {
const G__1_33 = ({});
(G__1_33[q0_15] = (function (st) {
return squint_core.contains_QMARK_(fam_30, pc_of_31(st));

}));
(G__1_33[q1_18] = (function (st) {
if ((pc_of_31(st) === p_26)) {
if (squint_core.truth_(loose)) {
return loose} else {
if (squint_core.empty_QMARK_(pen_roots_28)) {
return true} else {
return squint_core.contains_QMARK_(pen_roots_28, squint_core.get(st, "root"))}}} else {
return false};

}));
(G__1_33[q2_21] = (function (st) {
if ((pc_of_31(st) === f_27)) {
if (squint_core.truth_(loose)) {
return loose} else {
if ((fin_root_29 == null)) {
return true} else {
return (squint_core.get(st, "root") === fin_root_29)}}} else {
return false};

}));
return G__1_33;

})(), squint_core.map((function (q) {
return [q, (function (st) {
return (pc_of_31(st) === f_27);

})];

}), held_22));
const kt_34 = key_text(k_23);
return ({"allowAt": squint_core.merge_with((function (f, g) {
return function (st) {
const and_35_36 = f(st);
if (squint_core.truth_(and_35_36)) {
return g(st)} else {
return and_35_36};

};

}), allow_32, ((squint_core.truth_(extra)) ? (extra) : (({})))), "keysAt": squint_core.into(({}), squint_core.map((function (q) {
return [q, kt_34];

}), quarters(n_7, h_8))), "family": fam_30});

};
var draws = 32;
var schema_draws = 8;
var mould_draws = 32;
var schema_places = 6;
var line_cost = function (w, parts) {
return squint_core.reduce((function (acc, p__2) {
const vec___1_4 = p__2;
const k_5 = squint_core.nth(vec___1_4, 0, null);
const v_6 = squint_core.nth(vec___1_4, 1, null);
return (acc + ((() => {
const or_7_8 = w[k_5];
if (squint_core.truth_(or_7_8)) {
return or_7_8} else {
return 0};

})() * v_6));

}), 0, Object.entries(parts));

};
var kind_intervals = ({"": [0, 4, 7], "maj7": [0, 4, 7, 11], "m7": [0, 3, 7, 10], "°7": [0, 3, 6, 9], "7": [0, 4, 7, 10], "ø7": [0, 3, 6, 10], "°": [0, 3, 6], "m": [0, 3, 7], "+": [0, 4, 8]});
var note_pc = ({"G#": 8, "A#": 10, "F#": 6, "G": 7, "E": 4, "C": 0, "F": 5, "Ab": 8, "B": 11, "Bb": 10, "Eb": 3, "C#": 1, "D#": 3, "Db": 1, "A": 9, "Gb": 6, "D": 2});
var scale_of = function (k) {
return squint_core.set(squint_core.map((function (_PERCENT_1) {
return t.pc((t.tonic_pc(k) + _PERCENT_1));

}), (((squint_core.get(k, "mode") === "minor")) ? ([0, 2, 3, 5, 7, 8, 9, 10, 11]) : ([0, 2, 4, 5, 7, 9, 11]))));

};
var applied_QMARK_ = function (k, scale, root, kind) {
if (squint_core.contains_QMARK_((new Set (["", "7", "°", "°7", "ø7"])), kind)) {
if (!squint_core.contains_QMARK_((new Set ([t.pc((t.tonic_pc(k) + 7)), t.pc((t.tonic_pc(k) + 11))])), root)) {
return squint_core.some((function (_PERCENT_1) {
return !squint_core.contains_QMARK_(scale, t.pc((root + _PERCENT_1)));

}), squint_core.get(kind_intervals, kind))} else {
return false}} else {
return false};

};
var traits = function (k, soprano, bass, chords) {
const sc_1 = scale_of(k);
const n_2 = (squint_core.count(bass) - 1);
const moves_3 = squint_core.map((function (t) {
return [(squint_core.nth(bass, t) - squint_core.nth(bass, (t - 1))), (squint_core.nth(soprano, t) - squint_core.nth(soprano, (t - 1))), t];

}), squint_core.range(1, squint_core.count(bass)));
const imp_4 = (new Set ([3, 4, 8, 9]));
const cnt_5 = (function (f) {
return squint_core.count(squint_core.filter(f, moves_3));

});
return ({"applied": ((squint_core.truth_(chords)) ? (squint_core.count(squint_core.filter((function (c) {
return applied_QMARK_(k, sc_1, squint_core.get(c, "root"), squint_core.get(c, "kind"));

}), chords))) : (null)), "moves": n_2, "parallel": cnt_5((function (p__3) {
const vec___6_9 = p__3;
const d_10 = squint_core.nth(vec___6_9, 0, null);
const ds_11 = squint_core.nth(vec___6_9, 1, null);
const t_12 = squint_core.nth(vec___6_9, 2, null);
if (!(d_10 === 0)) {
if (!(ds_11 === 0)) {
if ((Math.sign(d_10) === Math.sign(ds_11))) {
if (squint_core.contains_QMARK_(imp_4, t.pc((squint_core.nth(soprano, (t_12 - 1)) - squint_core.nth(bass, (t_12 - 1)))))) {
return squint_core.contains_QMARK_(imp_4, t.pc((squint_core.nth(soprano, t_12) - squint_core.nth(bass, t_12))))} else {
return false}} else {
return false}} else {
return false}} else {
return false};

})), "steps": cnt_5((function (p__4) {
const vec___13_16 = p__4;
const d_17 = squint_core.nth(vec___13_16, 0, null);
return ((1 <= Math.abs(d_17)) && (Math.abs(d_17) <= 2));

})), "contrary": cnt_5((function (p__5) {
const vec___18_21 = p__5;
const d_22 = squint_core.nth(vec___18_21, 0, null);
const ds_23 = squint_core.nth(vec___18_21, 1, null);
if (!(d_22 === 0)) {
if (!(ds_23 === 0)) {
return !squint_core._EQ_(Math.sign(d_22), Math.sign(ds_23))} else {
return false}} else {
return false};

})), "chromatic": squint_core.count(squint_core.remove((function (_PERCENT_1) {
return squint_core.contains_QMARK_(sc_1, t.pc(_PERCENT_1));

}), bass)), "leaps": cnt_5((function (p__6) {
const vec___24_27 = p__6;
const d_28 = squint_core.nth(vec___24_27, 0, null);
return (Math.abs(d_28) > 2);

})), "pcs": squint_core.count(squint_core.distinct(squint_core.map(t.pc, bass))), "octaves": cnt_5((function (p__7) {
const vec___29_32 = p__7;
const d_33 = squint_core.nth(vec___29_32, 0, null);
return (12 === Math.abs(d_33));

})), "range": (squint_core.apply(squint_core.max, bass) - squint_core.apply(squint_core.min, bass))});

};
var chord_of_pcs = function (pcs) {
const ps_1 = squint_core.set(pcs);
return squint_core.first(squint_core.lazy((function* () {
for (let G__2 of squint_core.iterable([["7", [0, 4, 7, 10]], ["°7", [0, 3, 6, 9]], ["ø7", [0, 3, 6, 10]], ["", [0, 4, 7]], ["m", [0, 3, 7]], ["°", [0, 3, 6]], ["7", [0, 4, 10]], ["", [0, 4]]])) {
const vec___3_6 = G__2;
const kind_7 = squint_core.nth(vec___3_6, 0, null);
const ivs_8 = squint_core.nth(vec___3_6, 1, null);
for (let G__9 of squint_core.iterable(squint_core.range(12))) {
const root_10 = G__9;
const want_11 = squint_core.set(squint_core.map((function (_PERCENT_1) {
return t.pc((root_10 + _PERCENT_1));

}), ivs_8));
if (((squint_core.contains_QMARK_(ps_1, root_10)) && (((squint_core.every_QMARK_((function (_PERCENT_1) {
return squint_core.contains_QMARK_(want_11, _PERCENT_1);

}), ps_1)) && (squint_core.every_QMARK_((function (_PERCENT_1) {
return squint_core.contains_QMARK_(ps_1, _PERCENT_1);

}), want_11)))))) {
yield ({"root": root_10, "kind": kind_7});}
}
}
return null;

})));

};
var bach_traits = function (k, satb) {
return traits(k, squint_core.mapv((function (_PERCENT_1) {
return squint_core.nth(_PERCENT_1, 0);

}), satb), squint_core.mapv((function (_PERCENT_1) {
return squint_core.nth(_PERCENT_1, 3);

}), satb), squint_core.vec(squint_core.keep((function (_PERCENT_1) {
return chord_of_pcs(squint_core.map(t.pc, _PERCENT_1));

}), satb)));

};
var dim7_root = function (k, c, nxt) {
const rs_1 = squint_core.map((function (_PERCENT_1) {
return t.pc((squint_core.get(c, "root") + _PERCENT_1));

}), [0, 3, 6, 9]);
const to_2 = ((squint_core.truth_(nxt)) ? (t.pc((nxt - 1))) : (null));
const ti_3 = t.pc((t.tonic_pc(k) + 11));
const or_4_5 = squint_core.first(squint_core.filter((function (_PERCENT_1) {
return (_PERCENT_1 === to_2);

}), rs_1));
if (squint_core.truth_(or_4_5)) {
return or_4_5} else {
const or_6_7 = squint_core.first(squint_core.filter((function (_PERCENT_1) {
return (_PERCENT_1 === ti_3);

}), rs_1));
if (squint_core.truth_(or_6_7)) {
return or_6_7} else {
return squint_core.get(c, "root")};
};

};
var bach_figures = function (k, satb) {
const cs_1 = squint_core.mapv((function (_PERCENT_1) {
return chord_of_pcs(squint_core.map(t.pc, _PERCENT_1));

}), satb);
const n_2 = squint_core.count(satb);
return squint_core.vec(squint_core.lazy((function* () {
for (let G__3 of squint_core.iterable(squint_core.range(n_2))) {
const q_4 = G__3;
yield (yield* (function* () {
const temp__23171__auto___5 = squint_core.nth(cs_1, q_4);
if (squint_core.truth_(temp__23171__auto___5)) {
const c_6 = temp__23171__auto___5;
const nx_7 = squint_core.some((function (u) {
const temp__23135__auto___8 = squint_core.nth(cs_1, u);
if (squint_core.truth_(temp__23135__auto___8)) {
const c2_9 = temp__23135__auto___8;
if (!squint_core._EQ_(squint_core.get(c2_9, "root"), squint_core.get(c_6, "root"))) {
return squint_core.get(c2_9, "root");
};
} else {
return null};

}), squint_core.range((q_4 + 1), n_2));
const c_10 = (((squint_core.get(c_6, "kind") === "°7")) ? (squint_core.assoc(c_6, "root", dim7_root(k, c_6, nx_7))) : (c_6));
const b_11 = t.pc(squint_core.nth(squint_core.nth(satb, q_4), 3));
const kind_12 = squint_core.get(c_10, "kind");
const fig_13 = under.figureOf(({"kind": kind_12, "root": squint_core.get(c_10, "root"), "bass": b_11}));
if (squint_core.truth_(fig_13)) {
return under.figureText(squint_core.get(c_10, "root"), kind_12, fig_13, bridge_key(k));
};
};

})());
}
return null;

})));

};
var raise = function (l) {
if (squint_core.truth_(l.endsWith("b"))) {
return squint_core.subs(l, 0, (squint_core.count(l) - 1))} else {
return `${l??''}${"#"}`};

};
var lower = function (l) {
if (squint_core.truth_(l.endsWith("#"))) {
return squint_core.subs(l, 0, (squint_core.count(l) - 1))} else {
return `${l??''}b`};

};
var spell_line = function (keys, bass) {
const n_1 = squint_core.count(bass);
return squint_core.vec(squint_core.lazy((function* () {
for (let G__2 of squint_core.iterable(squint_core.range(n_1))) {
const t_3 = G__2;
yield (yield* (function* () {
const k_4 = t.read_key(squint_core.nth(keys, t_3));
const m_5 = squint_core.nth(bass, t_3);
const nm_6 = (function (x) {
return t.fifths_name((squint_core.get(k_4, "tonic") + squint_core.get(t.syllables, t.deg(k_4, x))));

});
const nx_7 = squint_core.first(squint_core.filter((function (_PERCENT_1) {
return !squint_core._EQ_(_PERCENT_1, m_5);

}), squint_core.subvec(bass, (t_3 + 1))));
const base_8 = nm_6(m_5);
const l_9 = ((((squint_core.contains_QMARK_(scale_of(k_4), t.pc(m_5))) || ((nx_7 == null)))) ? (base_8) : (((((nx_7 - m_5) === 1)) ? (raise(nm_6((m_5 - 1)))) : (((((nx_7 - m_5) === -1)) ? (lower(nm_6((m_5 + 1)))) : (base_8))))));
const l_10 = ((squint_core.truth_(squint_core.seq(l_9))) ? (l_9) : (base_8));
const alter_11 = squint_core.reduce(squint_core._PLUS_, squint_core.map((function (_PERCENT_1) {
const G__8_12 = _PERCENT_1;
switch (G__8_12) {case "#":
return 1;

break;
case "b":
return -1;

break;
default:
return 0};

}), squint_core.rest(l_10)));
return `${l_10??''}${(Math.floor(((m_5 - alter_11) / 12)) - 1)}`;

})());
}
return null;

})));

};
var lines = function (cstep, ctx, place, c, pl) {
const home_1 = squint_core.get(squint_core.get(ctx, "given"), "key");
const dom_2 = (new Set (["", "7", "°", "°7", "ø7"]));
const extra_3 = ((squint_core.truth_(squint_core.get(pl, "allow"))) ? (squint_core.get(pl, "allow")) : (((squint_core.truth_(squint_core.get(pl, "join"))) ? ((() => {
const G__9_4 = ({});
(G__9_4[0] = (function (st) {
return squint_core.contains_QMARK_((new Set ([0, 5, 7, 12])), Math.abs((squint_core.get(st, "b") - squint_core.get(pl, "join"))));

}));
return G__9_4;

})()) : (((squint_core.truth_(pl)) ? (squint_core.into(({}), squint_core.map_indexed((function (j, pc) {
const q_5 = (squint_core.get(pl, "at") + j);
const r_6 = squint_core.get(squint_core.get(pl, "roots"), q_5);
return [q_5, ((!(r_6 == null)) ? ((function (st) {
if ((t.pc(squint_core.get(st, "b")) === pc)) {
if ((squint_core.get(st, "root") === r_6)) {
return squint_core.contains_QMARK_(dom_2, squint_core.get(st, "kind"))} else {
return false}} else {
return false};

})) : ((function (st) {
return (t.pc(squint_core.get(st, "b")) === pc);

})))];

}), squint_core.get(pl, "pcs")))) : (null))))));
const build_7 = (function (loose) {
const map___8_10 = constraints(cstep, ctx, place, c, loose, extra_3);
const map___8_11 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___8_10))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___8_10))) ? (map___8_10) : (squint_core.seq_to_map_for_destructuring(map___8_10)))) : (map___8_10));
const allowAt_12 = squint_core.get(map___8_11, "allowAt");
const keysAt_13 = squint_core.get(map___8_11, "keysAt");
return under.underBridge(({"soprano": squint_core.get(place, "soprano"), "key": bridge_key(home_1), "strong": (() => {
const or_14_15 = squint_core.get(place, "strong");
if (squint_core.truth_(or_14_15)) {
return or_14_15} else {
return []};

})(), "continuo": continuo, "allowAt": allowAt_12, "keysAt": keysAt_13, "learn": true}));

});
const u0_16 = build_7(false);
const loose_17 = squint_core.not(u0_16.possible);
const u_18 = ((loose_17) ? (build_7(true)) : (u0_16));
if (squint_core.not(u_18.possible)) {
return []} else {
const r_19 = core.rng(((squint_core.truth_(squint_core.get(pl, "mould"))) ? ((1709 + (31 * squint_core.get(pl, "mould")) + squint_core.get(pl, "at"))) : (((squint_core.truth_(squint_core.get(pl, "join"))) ? (589) : (((squint_core.truth_(squint_core.get(pl, "skeleton"))) ? ((931 + squint_core.get(pl, "skeleton"))) : (((squint_core.truth_(pl)) ? ((89 + squint_core.get(pl, "at") + (7 * squint_core.get(pl, "shift")) + ((squint_core.truth_(squint_core.get(pl, "applied"))) ? (1000) : (0)) + (13 * squint_core.count(squint_core.get(squint_core.get(pl, "schema"), "id"))))) : (89)))))))));
const w_20 = u_18.weights;
const best_21 = (new Map());
const n10_22 = ((squint_core.truth_(squint_core.get(pl, "mould"))) ? (mould_draws) : (((squint_core.truth_(pl)) ? (schema_draws) : (draws))));
let __23 = 0;
for (;__23<n10_22;__23++) {
(() => {
const temp__23171__auto___24 = u_18.draw(r_19);
if (squint_core.truth_(temp__23171__auto___24)) {
const d_25 = temp__23171__auto___24;
const id_26 = d_25.bass.join(" ");
const cost_27 = line_cost(w_20, d_25.parts);
const chords_28 = squint_core.mapv((function (x) {
return ({"root": squint_core.get(note_pc, squint_core.get(x, "root")), "kind": squint_core.get(x, "kind")});

}), d_25.chords);
if (squint_core.truth_((() => {
const and_31_32 = ((squint_core.truth_((((pl == null)) || ((() => {
const or_29_30 = squint_core.get(pl, "join");
if (squint_core.truth_(or_29_30)) {
return or_29_30} else {
return squint_core.get(pl, "skeleton")};

})())))) ? (true) : (((squint_core.truth_(squint_core.get(pl, "ok"))) ? (squint_core.get(pl, "ok")(squint_core.vec(d_25.bass), squint_core.vec(d_25.chords))) : (((squint_core.truth_(squint_core.get(pl, "ds"))) ? (fig.realizes_QMARK_(pl, squint_core.vec(d_25.bass))) : (sch.realizes_QMARK_(pl, squint_core.vec(d_25.bass))))))));
if (squint_core.truth_(and_31_32)) {
if (squint_core.not(best_21.has(id_26))) {
return true} else {
return (cost_27 < squint_core.get(best_21.get(id_26), "cost"))}} else {
return and_31_32};

})())) {
return best_21.set(id_26, ({"tie": ((squint_core.truth_(squint_core.get(pl, "mould"))) ? (squint_core.get(pl, "tie")(squint_core.vec(d_25.bass), squint_core.vec(d_25.chords))) : (null)), "source-why": ((squint_core.truth_(squint_core.get(pl, "mould"))) ? (squint_core.get(pl, "why")) : (((squint_core.truth_(squint_core.get(pl, "join"))) ? (squint_core.get(pl, "why")) : (((squint_core.truth_(squint_core.get(pl, "skeleton"))) ? (squint_core.get(pl, "why")) : (((squint_core.truth_(pl)) ? ((() => {
const or_33_34 = squint_core.get(pl, "why");
if (squint_core.truth_(or_33_34)) {
return or_33_34} else {
return sch.why(pl)};

})()) : ("the bridge's commonest ways under each quarter (Study 63)")))))))), "bass": squint_core.vec(d_25.bass), "parts": d_25.parts, "weights": w_20, "source": ((squint_core.truth_(squint_core.get(pl, "mould"))) ? (`${"mould/"}${squint_core.get(pl, "mould-id")??''}`) : (((squint_core.truth_(squint_core.get(pl, "join"))) ? ("join") : (((squint_core.truth_(squint_core.get(pl, "skeleton"))) ? (`${"skeleton/"}${squint_core.get(pl, "sets").join("+")??''}`) : (((squint_core.truth_(pl)) ? (`${squint_core.get(squint_core.get(pl, "schema"), "id")??''}${((squint_core.truth_(squint_core.get(pl, "applied"))) ? ("+applied") : (null))??''}`) : ("bridge")))))))), "loose": loose_17, "keys": squint_core.vec(d_25.keys), "id": id_26, "cost": cost_27, "chords": squint_core.vec(d_25.chords), "source-name": ((squint_core.truth_(squint_core.get(pl, "mould"))) ? (`${"mould "}${squint_core.get(pl, "mould-name")??''}`) : (((squint_core.truth_(squint_core.get(pl, "join"))) ? ("bridge, from the phrase before") : (((squint_core.truth_(squint_core.get(pl, "skeleton"))) ? (`${"skeleton ("}${squint_core.get(pl, "sets").join(" and ")??''}${")"}`) : (((squint_core.truth_(pl)) ? (`${squint_core.get(squint_core.get(pl, "schema"), "name")??''}${((squint_core.truth_(squint_core.get(pl, "applied"))) ? (" + applied") : (null))??''}`) : ("bridge")))))))), "names": spell_line(squint_core.vec(d_25.keys), squint_core.vec(d_25.bass)), "figures": squint_core.vec(d_25.figures), "span": ((squint_core.truth_(((squint_core.truth_(pl)) ? (((squint_core.not(squint_core.get(pl, "join"))) && (squint_core.not(squint_core.get(pl, "skeleton"))))) : (pl)))) ? ([squint_core.get(pl, "at"), (squint_core.get(pl, "at") + squint_core.get(pl, "len"))]) : (null)), "traits": traits(home_1, squint_core.get(place, "soprano"), squint_core.vec(d_25.bass), chords_28)}));
};
};

})()
};
return squint_core.vec(squint_core.sort_by("cost", squint_core.vec(best_21.values())));
};

};
var schema_lines = function (cstep, ctx, place, c) {
const temp__23135__auto___1 = squint_core.get(squint_core.get(ctx, "given"), "partimento");
if (squint_core.truth_(temp__23135__auto___1)) {
const P_2 = temp__23135__auto___1;
const skels_3 = (() => {
const or_4_5 = squint_core.get(squint_core.get(ctx, "given"), "skeletons");
if (squint_core.truth_(or_4_5)) {
return or_4_5} else {
return sch.skeletons(P_2)};

})();
const n_6 = squint_core.count(squint_core.get(place, "soprano"));
const q0_7 = squint_core.first(quarters(n_6, (() => {
const or_8_9 = squint_core.get(c, "hold");
if (squint_core.truth_(or_8_9)) {
return or_8_9} else {
return 0};

})()));
const home_10 = squint_core.get(squint_core.get(ctx, "given"), "key");
const keys_11 = (((squint_core.get(home_10, "name") === squint_core.get(squint_core.get(c, "key"), "name"))) ? ([home_10]) : ([home_10, squint_core.get(c, "key")]));
const pls_12 = sch.chosen_placements(P_2, skels_3, keys_11, squint_core.get(place, "soprano"), (() => {
const or_13_14 = squint_core.get(place, "strong");
if (squint_core.truth_(or_13_14)) {
return or_13_14} else {
return []};

})(), q0_7, schema_places);
return squint_core.vec(squint_core.mapcat((function (pl) {
return squint_core.take(2, lines(cstep, ctx, place, c, pl));

}), pls_12));
} else {
return []};

};
var figure_places = 6;
var figure_lines = function (cstep, ctx, place, c) {
const n_1 = squint_core.count(squint_core.get(place, "soprano"));
const q0_2 = squint_core.first(quarters(n_1, (() => {
const or_3_4 = squint_core.get(c, "hold");
if (squint_core.truth_(or_3_4)) {
return or_3_4} else {
return 0};

})()));
const home_5 = squint_core.get(squint_core.get(ctx, "given"), "key");
const keys_6 = (((squint_core.get(home_5, "name") === squint_core.get(squint_core.get(c, "key"), "name"))) ? ([home_5]) : ([home_5, squint_core.get(c, "key")]));
const pls_7 = fig.chosen(keys_6, squint_core.get(place, "soprano"), (() => {
const or_8_9 = squint_core.get(place, "strong");
if (squint_core.truth_(or_8_9)) {
return or_8_9} else {
return []};

})(), q0_2, figure_places);
return squint_core.vec(squint_core.mapcat((function (pl) {
return squint_core.take(2, lines(cstep, ctx, place, c, pl));

}), pls_7));

};
var skeleton_places = 6;
var skeleton_width = 150;
var skeleton_of = function (cstep, ctx, place, c) {
const home_7 = squint_core.get(squint_core.get(ctx, "given"), "key");
const n_8 = squint_core.count(squint_core.get(place, "soprano"));
const h_9 = (() => {
const or_10_11 = squint_core.get(c, "hold");
if (squint_core.truth_(or_10_11)) {
return or_10_11} else {
return 0};

})();
const vec___1_12 = quarters(n_8, h_9);
const seq___2_13 = squint_core.seq(vec___1_12);
const first___3_14 = squint_core.first(seq___2_13);
const seq___2_15 = squint_core.next(seq___2_13);
const q0_16 = first___3_14;
const first___3_17 = squint_core.first(seq___2_15);
const seq___2_18 = squint_core.next(seq___2_15);
const q1_19 = first___3_17;
const first___3_20 = squint_core.first(seq___2_18);
const seq___2_21 = squint_core.next(seq___2_18);
const q2_22 = first___3_20;
const held_23 = seq___2_21;
const vec___4_24 = squint_core.get(c, "abs");
const __25 = squint_core.nth(vec___4_24, 0, null);
const p_26 = squint_core.nth(vec___4_24, 1, null);
const f_27 = squint_core.nth(vec___4_24, 2, null);
const fam_28 = squint_core.set(family(cstep, ctx, place, c));
const hk_29 = bridge_key(home_7);
const ck_30 = bridge_key(squint_core.get(c, "key"));
const cad_q_31 = squint_core.set(quarters(n_8, h_9));
const keys_32 = squint_core.mapv((function (q) {
if (squint_core.contains_QMARK_(cad_q_31, q)) {
return ck_30} else {
return hk_29};

}), squint_core.range(n_8));
const strong_33 = (() => {
const s_34 = (() => {
const or_35_36 = squint_core.get(place, "strong");
if (squint_core.truth_(or_35_36)) {
return or_35_36} else {
return []};

})();
return squint_core.mapv((function (q) {
return squint_core.boolean$(squint_core.nth(s_34, q, false));

}), squint_core.range(n_8));

})();
const g_37 = skel.givenOfLine(({"key": hk_29, "midis": squint_core.vec(squint_core.get(place, "soprano")), "strong": strong_33, "keys": keys_32}));
const K_38 = squint_core.get(g_37, "K");
const pc_of_39 = (function (code) {
return t.pc(skel.midi(K_38, code));

});
const only_40 = (function (ok) {
return squint_core.filterv((function (_PERCENT_1) {
return ok(pc_of_39(_PERCENT_1));

}), squint_core.get(g_37, "others"));

});
const allow_41 = squint_core.into((() => {
const G__11_42 = ({});
(G__11_42[q0_16] = only_40((function (_PERCENT_1) {
return squint_core.contains_QMARK_(fam_28, _PERCENT_1);

})));
(G__11_42[q1_19] = only_40((function (_PERCENT_1) {
return (_PERCENT_1 === p_26);

})));
(G__11_42[q2_22] = only_40((function (_PERCENT_1) {
return (_PERCENT_1 === f_27);

})));
return G__11_42;

})(), squint_core.map((function (q) {
return [q, only_40((function (_PERCENT_1) {
return (_PERCENT_1 === f_27);

}))];

}), held_23));
const J_43 = skel.judges(g_37, ({"ends": [8, 3, 5]}));
const ls_44 = skel.bestLines(g_37, J_43, ({"width": skeleton_width, "allow": allow_41}));
const by_pcs_45 = squint_core.reduce((function (m, l) {
const pcs_46 = squint_core.mapv(pc_of_39, squint_core.get(l, "U"));
const k_47 = pcs_46.join(" ");
if (squint_core.contains_QMARK_(m, k_47)) {
return m} else {
return squint_core.assoc(m, k_47, squint_core.assoc(l, "pcs", pcs_46, "midis", squint_core.mapv((function (_PERCENT_1) {
return skel.midi(K_38, _PERCENT_1);

}), squint_core.get(l, "U"))))};

}), ({}), ls_44);
return squint_core.vec(squint_core.take(skeleton_places, squint_core.sort_by("cost", squint_core.vals(by_pcs_45))));

};
var skeleton_lines = function (cstep, ctx, place, c) {
const n_1 = squint_core.count(squint_core.get(place, "soprano"));
return squint_core.vec(squint_core.mapcat(squint_core.identity, squint_core.map_indexed((function (j, l) {
return squint_core.take(1, lines(cstep, ctx, place, c, ({"skeleton": (j + 1), "at": 0, "len": n_1, "pcs": squint_core.get(l, "pcs"), "sets": squint_core.get(l, "sets"), "why": `${"a bass the rules of "}${squint_core.mapv((function (_PERCENT_1) {
const G__12_2 = _PERCENT_1;
switch (G__12_2) {case "counterpoint":
return "counterpoint (canon-2, Studies 38–46)";

break;
default:
return "partimento (partimento-1, Studies 51–59, the Rule of the Octave)"};

}), squint_core.get(l, "sets")).join(" and ")??''}${" allow under the soprano, note against note (Study 93's skeleton); the bridge chose its chords and registers"}`})));

}), skeleton_of(cstep, ctx, place, c))));

};
var mould_places = 6;
var chord_pcs = function (x) {
const temp__23171__auto___1 = squint_core.get(kind_intervals, squint_core.get(x, "kind"));
if (squint_core.truth_(temp__23171__auto___1)) {
const ivs_2 = temp__23171__auto___1;
const r_3 = squint_core.get(note_pc, squint_core.get(x, "root"));
if (!(r_3 == null)) {
return squint_core.mapv((function (_PERCENT_1) {
return t.pc((r_3 + _PERCENT_1));

}), ivs_2);
};
};

};
var mould_placements = function (cstep, ctx, place, c) {
const home_7 = squint_core.get(squint_core.get(ctx, "given"), "key");
const sop_8 = squint_core.get(place, "soprano");
const n_9 = squint_core.count(sop_8);
const strong_10 = (() => {
const or_11_12 = squint_core.get(place, "strong");
if (squint_core.truth_(or_11_12)) {
return or_11_12} else {
return []};

})();
const h_13 = (() => {
const or_14_15 = squint_core.get(c, "hold");
if (squint_core.truth_(or_14_15)) {
return or_14_15} else {
return 0};

})();
const vec___1_16 = quarters(n_9, h_13);
const q0_17 = squint_core.nth(vec___1_16, 0, null);
const q1_18 = squint_core.nth(vec___1_16, 1, null);
const vec___4_19 = squint_core.get(c, "abs");
const __20 = squint_core.nth(vec___4_19, 0, null);
const p_21 = squint_core.nth(vec___4_19, 1, null);
const fam_22 = squint_core.set(family(cstep, ctx, place, c));
const keys_23 = (((squint_core.get(home_7, "name") === squint_core.get(squint_core.get(c, "key"), "name"))) ? ([home_7]) : ([home_7, squint_core.get(c, "key")]));
const falls_QMARK__24 = (function (a, b) {
return ((1 <= (a - b)) && ((a - b) <= 2));

});
return squint_core.vec(squint_core.take(mould_places, squint_core.reduce((function (acc, x) {
if (squint_core.truth_(squint_core.some((function (_PERCENT_1) {
if ((squint_core.get(_PERCENT_1, "mould") === squint_core.get(x, "mould"))) {
return (squint_core.get(_PERCENT_1, "at") === squint_core.get(x, "at"))} else {
return false};

}), acc))) {
return acc} else {
return squint_core.conj(acc, x)};

}), [], squint_core.sort_by((function (x) {
return ((-10000 * squint_core.get(squint_core.get(x, "m"), "bach")) + ((squint_core.truth_(squint_core.get(x, "strong?"))) ? (0) : (1000)) + (-(squint_core.get(x, "at"))));

}), squint_core.lazy((function* () {
for (let G__25 of squint_core.iterable(squint_core.map_indexed(squint_core.vector, md.moulds))) {
const vec___26_29 = G__25;
const i_30 = squint_core.nth(vec___26_29, 0, null);
const m_31 = squint_core.nth(vec___26_29, 1, null);
for (let G__32 of squint_core.iterable(keys_23)) {
const k_33 = G__32;
for (let G__34 of squint_core.iterable(squint_core.range(1, (q0_17 + 1)))) {
const q_35 = G__34;
const tp_36 = t.tonic_pc(k_33);
const r_37 = t.pc((tp_36 + squint_core.get(m_31, "root")));
const kinds_38 = squint_core.get(squint_core.get(m_31, "kinds"), (((squint_core.get(k_33, "mode") === "minor")) ? ("minor") : ("major")));
const ivs_39 = squint_core.get(kind_intervals, squint_core.first(kinds_38));
const pcs_40 = squint_core.mapv((function (_PERCENT_1) {
return t.pc((r_37 + _PERCENT_1));

}), ivs_39);
const sev_41 = squint_core.nth(pcs_40, 3);
const bpc_42 = squint_core.nth(pcs_40, squint_core.get(m_31, "bass"));
const held_bass_43 = (squint_core.get(m_31, "bass") === 3);
const s_44 = t.pc(squint_core.nth(sop_8, q_35));
const s_holds_45 = (((s_44 === sev_41)) && ((((squint_core.nth(sop_8, (q_35 - 1)) === squint_core.nth(sop_8, q_35))) && (falls_QMARK__24(squint_core.nth(sop_8, q_35), squint_core.nth(sop_8, (q_35 + 1)))))));
if (squint_core.truth_((yield* (function* () {
const and_46_47 = squint_core.some((function (_PERCENT_1) {
return (_PERCENT_1 === s_44);

}), pcs_40);
if (squint_core.truth_(and_46_47)) {
const and_48_49 = ((!squint_core._EQ_(s_44, sev_41)) || (s_holds_45));
if (squint_core.truth_(and_48_49)) {
if (squint_core.not(((held_bass_43) ? ((s_44 === sev_41)) : (held_bass_43)))) {
if ((((q_35 < q0_17)) || (squint_core.contains_QMARK_(fam_22, bpc_42)))) {
if (!held_bass_43) {
return true} else {
if (((q_35 + 1) < q1_18)) {
return true} else {
return squint_core.contains_QMARK_((new Set ([t.pc((sev_41 - 1)), t.pc((sev_41 - 2))])), p_21)}}} else {
return false}} else {
return false}} else {
return and_48_49};
} else {
return and_46_47};

})()))) {
yield ({"key": k_33, "sev": sev_41, "bpc": bpc_42, "q0": q0_17, "m": m_31, "strong?": squint_core.boolean$(squint_core.nth(strong_10, q_35, false)), "mould": (i_30 + 1), "voice": ((held_bass_43) ? ("bass") : (((squint_core.truth_(s_holds_45)) ? ("soprano") : (null)))), "root": r_37, "at": q_35, "sop": sop_8, "len": 1, "mould-id": squint_core.get(m_31, "id"), "kinds": squint_core.set(kinds_38), "mould-name": squint_core.get(m_31, "name")});}
}
}
}
return null;

}))))));

};
var mould_pl = function (p__13) {
const map___1_3 = p__13;
const map___1_4 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___1_3))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___1_3))) ? (map___1_3) : (squint_core.seq_to_map_for_destructuring(map___1_3)))) : (map___1_3));
const x_5 = map___1_4;
const at_6 = squint_core.get(map___1_4, "at");
const sev_7 = squint_core.get(map___1_4, "sev");
const root_8 = squint_core.get(map___1_4, "root");
const kinds_9 = squint_core.get(map___1_4, "kinds");
const bpc_10 = squint_core.get(map___1_4, "bpc");
const voice_11 = squint_core.get(map___1_4, "voice");
const m_12 = squint_core.get(map___1_4, "m");
const key_13 = squint_core.get(map___1_4, "key");
const q0_14 = squint_core.get(map___1_4, "q0");
const sop_15 = squint_core.get(map___1_4, "sop");
const held_bass_16 = (voice_11 === "bass");
const tie_17 = (function (_bass, chords) {
const after_18 = chord_pcs(squint_core.nth(chords, (at_6 + 1), null));
return ({"from": (at_6 - 1), "at": at_6, "to": (at_6 + 1), "pc": sev_7, "mould": squint_core.get(m_12, "id"), "res": squint_core.first(squint_core.filter((function (r) {
return squint_core.some((function (_PERCENT_1) {
return (_PERCENT_1 === r);

}), after_18);

}), [t.pc((sev_7 - 1)), t.pc((sev_7 - 2))])), "voice": voice_11, "voices": squint_core.mapv(squint_core.first, squint_core.sort_by((function (_PERCENT_1) {
return (-(squint_core.second(_PERCENT_1)));

}), squint_core.filter((function (_PERCENT_1) {
return squint_core.contains_QMARK_((new Set (["A", "T"])), squint_core.first(_PERCENT_1));

}), squint_core.get(m_12, "voices"))))});

});
const res_19 = (new Set ([t.pc((sev_7 - 1)), t.pc((sev_7 - 2))]));
const pc_of_20 = (function (st) {
return t.pc(squint_core.get(st, "b"));

});
return squint_core.assoc(x_5, "allow", (() => {
const G__14_21 = (() => {
const G__15_22 = ({});
(G__15_22[at_6] = (function (st) {
if ((pc_of_20(st) === bpc_10)) {
if ((squint_core.get(st, "root") === root_8)) {
return squint_core.contains_QMARK_(kinds_9, squint_core.get(st, "kind"))} else {
return false}} else {
return false};

}));
return G__15_22;

})();
if (held_bass_16) {
return ({...G__14_21,[(at_6 - 1)]:(function (st) {
return (pc_of_20(st) === sev_7);

}),[(at_6 + 1)]:(function (st) {
return squint_core.contains_QMARK_(res_19, pc_of_20(st));

})})} else {
return G__14_21};

})(), "ok", (function (bass, chords) {
const before_23 = chord_pcs(squint_core.nth(chords, (at_6 - 1), null));
const after_24 = chord_pcs(squint_core.nth(chords, (at_6 + 1), null));
if (squint_core.truth_(before_23)) {
if (squint_core.truth_(after_24)) {
if ((3 === squint_core.count(before_23))) {
const and_25_26 = squint_core.some((function (_PERCENT_1) {
return (_PERCENT_1 === sev_7);

}), before_23);
if (squint_core.truth_(and_25_26)) {
const and_27_28 = squint_core.some((function (_PERCENT_1) {
return squint_core.contains_QMARK_(res_19, _PERCENT_1);

}), after_24);
if (squint_core.truth_(and_27_28)) {
if (squint_core.not_any_QMARK_((function (u) {
if (!squint_core._EQ_(u, at_6)) {
return squint_core.contains_QMARK_((new Set (["m7", "maj7", "ø7"])), squint_core.get(squint_core.nth(chords, u, null), "kind"))} else {
return false};

}), squint_core.range(q0_14))) {
const and_29_30 = ((squint_core.truth_(voice_11)) ? (voice_11) : (squint_core.seq(voices.tie_inners(({"bass": bass, "tie": tie_17(bass, chords)}), ({"soprano": sop_15})))));
if (squint_core.truth_(and_29_30)) {
if (!held_bass_16) {
return true} else {
if ((squint_core.nth(bass, (at_6 - 1)) === squint_core.nth(bass, at_6))) {
return ((1 <= (squint_core.nth(bass, at_6) - squint_core.nth(bass, (at_6 + 1)))) && ((squint_core.nth(bass, at_6) - squint_core.nth(bass, (at_6 + 1))) <= 2))} else {
return false}}} else {
return and_29_30};
} else {
return false}} else {
return and_27_28};
} else {
return and_25_26};
} else {
return false}} else {
return after_24}} else {
return before_23};

}), "tie", tie_17, "why", `${squint_core.get(m_12, "why")??''}${"; Bach "}${squint_core.get(m_12, "bach")??''}${" times in 1 832 phrases"}${((squint_core.truth_(squint_core.get(m_12, "ijzerman"))) ? (`${"; IJzerman's appendix II: "}${squint_core.get(m_12, "ijzerman")??''}`) : (null))??''}${", in "}${key_text(key_13)??''}${", quarter "}${(at_6 + 1)}${(() => {
const G__16_31 = voice_11;
switch (G__16_31) {case "bass":
return ", the bass holding it";

break;
case "soprano":
return ", the soprano holding it";

break;
default:
return ", an inner voice holding it"};

})()??''}`);

};
var mould_lines = function (cstep, ctx, place, c) {
return squint_core.vec(squint_core.mapcat((function (x) {
return squint_core.take(1, lines(cstep, ctx, place, c, mould_pl(x)));

}), mould_placements(cstep, ctx, place, c)));

};
var prev_last = function (ctx) {
const i_1 = squint_core.get(ctx, "index");
const prev_2 = (((i_1 > 0)) ? (squint_core.nth((() => {
const or_3_4 = squint_core.get(ctx, "chosen");
if (squint_core.truth_(or_3_4)) {
return or_3_4} else {
return []};

})(), (i_1 - 1), null)) : (null));
if (squint_core.truth_(squint_core.seq(squint_core.get(prev_2, "bass")))) {
return squint_core.last(squint_core.get(prev_2, "bass"));
};

};
var join_lines = function (cstep, ctx, place, c) {
const temp__23135__auto___1 = prev_last(ctx);
if (squint_core.truth_(temp__23135__auto___1)) {
const a_2 = temp__23135__auto___1;
return squint_core.vec(squint_core.take(10, lines(cstep, ctx, place, c, ({"join": a_2, "why": `${"the bridge's lines that go on from the phrase before (its last bass, "}${t.fifths_name((squint_core.get(squint_core.get(c, "key"), "tonic") + squint_core.get(t.syllables, t.deg(squint_core.get(c, "key"), a_2))))??''}${"): starting on that note, its octave, a 4th or a 5th from it"}`}))));
} else {
return []};

};
var all_lines = function (cstep, ctx, place, c) {
const bl_1 = lines(cstep, ctx, place, c, null);
const seen_2 = squint_core.set(squint_core.map("id", bl_1));
const sl_3 = squint_core.remove((function (_PERCENT_1) {
return squint_core.contains_QMARK_(seen_2, squint_core.get(_PERCENT_1, "id"));

}), squint_core.concat(schema_lines(cstep, ctx, place, c), figure_lines(cstep, ctx, place, c), skeleton_lines(cstep, ctx, place, c), mould_lines(cstep, ctx, place, c)));
return squint_core.vec(squint_core.sort_by("cost", squint_core.into(bl_1, squint_core.vals(squint_core.reduce((function (m, x) {
if (((squint_core.contains_QMARK_(m, squint_core.get(x, "id"))) && ((squint_core.get(squint_core.get(m, squint_core.get(x, "id")), "cost") <= squint_core.get(x, "cost"))))) {
return m} else {
return squint_core.assoc(m, squint_core.get(x, "id"), x)};

}), ({}), sl_3)))));

};
var groups = [({"id": "bass/chord", "doc": "The chord over each bass note: how often Bach puts it over that degree, there in the phrase.", "features": ["chord", "kind", "position", "applied", "appliedRoot", "sameChord"]}), ({"id": "bass/against-soprano", "doc": "The bass against the soprano: the intervals between them and how they move together.", "features": ["vertical", "pair", "follow", "par36", "beat"]}), ({"id": "bass/motion", "doc": "How the bass moves: steps, 3rds and leaps as Bach's basses take them.", "features": ["move", "motion", "held", "leap", "mstep", "third", "wide"]}), ({"id": "bass/register", "doc": "Where the bass lies: its height over the phrase and its tilt.", "features": ["height0", "height1", "height2", "height3", "height4", "height5", "height6", "tilt"]}), ({"id": "bass/keys", "doc": "The keys under the phrase and the functions of its chords: how they change and resolve.", "features": ["keys", "functions", "resolve", "leading"]}), ({"id": "bass/dissonance", "doc": "The dissonances: sevenths and suspensions, and how they are prepared and resolved.", "features": ["dissonance", "sevHeld", "sevStepW", "sevStepS", "sevFree", "sevSopRes", "sevSopFree"]}), ({"id": "bass/ends", "doc": "How the phrase begins and comes to its fermata (the cadence's notes are step 1's).", "features": ["start", "end", "endChord", "endCue", "finish", "cadence", "cadenceSteps", "cadenceTable", "cad3"]})];
var group_rule = function (g) {
return ({"id": squint_core.get(g, "id"), "kind": "soft", "doc": squint_core.get(g, "doc"), "fn": (function (_ctx, cand) {
const w_1 = squint_core.get(cand, "weights");
const ps_2 = squint_core.get(cand, "parts");
const xs_3 = squint_core.keep((function (f) {
const v_4 = ps_2[f];
if (((!(v_4 == null)) && (!(v_4 === 0)))) {
return [f, ((() => {
const or_5_6 = w_1[f];
if (squint_core.truth_(or_5_6)) {
return or_5_6} else {
return 0};

})() * v_4)];
};

}), squint_core.get(g, "features"));
const c_7 = squint_core.reduce(squint_core._PLUS_, 0, squint_core.map(squint_core.second, xs_3));
if (squint_core.truth_(squint_core.seq(xs_3))) {
return ({"cost": c_7, "why": (function () {
return `${"the bridge's "}${squint_core.vec(squint_core.map((function (p__17) {
const vec___8_11 = p__17;
const f_12 = squint_core.nth(vec___8_11, 0, null);
const v_13 = squint_core.nth(vec___8_11, 1, null);
return `${f_12??''}${" "}${v_13.toFixed(2)??''}`;

}), squint_core.take(3, squint_core.sort_by((function (_PERCENT_1) {
return (-(Math.abs(squint_core.second(_PERCENT_1))));

}), xs_3)))).join(", ")??''}`;

})});
};

})});

};
var kept_cadence = function (cstep) {
return ({"id": "bass/cadence-kept", "kind": "hard", "doc": "The line keeps step 1's cadence: the bass of its last two quarters, and one of its family before them.", "fn": (function (ctx, cand) {
const c_7 = squint_core.nth(squint_core.get(squint_core.get(ctx, "fixed"), "cadences"), squint_core.get(ctx, "index"));
const place_8 = squint_core.get(ctx, "place");
const n_9 = squint_core.count(squint_core.get(place_8, "soprano"));
const vec___1_10 = quarters(n_9, (() => {
const or_11_12 = squint_core.get(c_7, "hold");
if (squint_core.truth_(or_11_12)) {
return or_11_12} else {
return 0};

})());
const q0_13 = squint_core.nth(vec___1_10, 0, null);
const q1_14 = squint_core.nth(vec___1_10, 1, null);
const q2_15 = squint_core.nth(vec___1_10, 2, null);
const b_16 = squint_core.get(cand, "bass");
const vec___4_17 = squint_core.get(c_7, "abs");
const __18 = squint_core.nth(vec___4_17, 0, null);
const p_19 = squint_core.nth(vec___4_17, 1, null);
const f_20 = squint_core.nth(vec___4_17, 2, null);
if (!squint_core._EQ_(t.pc(squint_core.nth(b_16, q1_14)), p_19)) {
return ({"why": "its penultimate bass is not the cadence's"})} else {
if (!squint_core._EQ_(t.pc(squint_core.nth(b_16, q2_15)), f_20)) {
return ({"why": "its last bass is not the cadence's"})} else {
if (squint_core.not(squint_core.some((function (_PERCENT_1) {
return (_PERCENT_1 === t.pc(squint_core.nth(b_16, q0_13)));

}), family(cstep, ctx, place_8, c_7)))) {
return ({"why": "its bass before the cadence is not of the cadence's family"})} else {
return null}}};

})});

};
var cadence_weight = function (cstep) {
return ({"id": "bass/cadence-member", "kind": "soft", "doc": "The member of the cadence's family the line takes, as step 1 weighs it: what step 1 charges the cadence with that bass before it, beyond what it charges the cadence it chose.", "fn": (function (ctx, cand) {
const c_1 = squint_core.nth(squint_core.get(squint_core.get(ctx, "fixed"), "cadences"), squint_core.get(ctx, "index"));
const place_2 = squint_core.get(ctx, "place");
const q0_3 = squint_core.first(quarters(squint_core.count(squint_core.get(place_2, "soprano")), (() => {
const or_4_5 = squint_core.get(c_1, "hold");
if (squint_core.truth_(or_4_5)) {
return or_4_5} else {
return 0};

})()));
const pc_6 = t.pc(squint_core.nth(squint_core.get(cand, "bass"), q0_3));
const cs_7 = member_costs(cstep, ctx, place_2, c_1, squint_core.get(ctx, "style"));
const own_8 = squint_core.get(cs_7, squint_core.first(squint_core.get(c_1, "abs")));
const x_9 = squint_core.get(cs_7, pc_6);
if (((!(x_9 == null)) && (((!(own_8 == null)) && (!(pc_6 === squint_core.first(squint_core.get(c_1, "abs")))))))) {
return ({"cost": (x_9 - own_8), "why": (function () {
return `${"before the cadence "}${t.fifths_name((squint_core.get(squint_core.get(c_1, "key"), "tonic") + squint_core.get(t.syllables, t.deg(squint_core.get(c_1, "key"), (60 + pc_6)))))??''}${" where step 1 chose "}${t.fifths_name((squint_core.get(squint_core.get(c_1, "key"), "tonic") + squint_core.get(t.syllables, squint_core.nth(squint_core.get(c_1, "bass"), 0))))??''}${": step 1 charges it "}${(x_9 - own_8).toFixed(2)??''}${" more"}`;

})});
};

})});

};
var join_costs = ({"octave": 0, "same": 0.44, "fourth-fifth": 0.91, "step": 0.95, "third": 1.2, "sixth-seventh": 1.73, "wider": 1.98});
var join_class = function (a, b) {
const d_1 = Math.abs((b - a));
if ((d_1 === 0)) {
return "same"} else {
if ((d_1 <= 2)) {
return "step"} else {
if ((d_1 <= 4)) {
return "third"} else {
if ((((d_1 === 5)) || ((d_1 === 7)))) {
return "fourth-fifth"} else {
if ((d_1 === 12)) {
return "octave"} else {
if ((d_1 < 12)) {
return "sixth-seventh"} else {
return "wider"}}}}}};

};
var join_words = ({"fourth-fifth": "a 4th or a 5th", "same": "the same note", "octave": "an octave", "step": "a step", "third": "a 3rd", "sixth-seventh": "a 6th or a 7th", "wider": "more than an octave"});
var join_rule = ({"id": "bass/join", "kind": "soft", "doc": "Across the fermata: from the last bass of the phrase before (the line it shows or was given) to this line's first, as Bach's bass goes on more or less often than chance: the octave and the same note far more, a 6th, a 7th or wider far less.", "fn": (function (ctx, cand) {
const i_1 = squint_core.get(ctx, "index");
const prev_2 = (((i_1 > 0)) ? (squint_core.nth((() => {
const or_3_4 = squint_core.get(ctx, "chosen");
if (squint_core.truth_(or_3_4)) {
return or_3_4} else {
return []};

})(), (i_1 - 1), null)) : (null));
const pb_5 = ((squint_core.truth_(prev_2)) ? (squint_core.get(prev_2, "bass")) : (null));
if (squint_core.truth_(squint_core.seq(pb_5))) {
const a_6 = squint_core.last(pb_5);
const b_7 = squint_core.first(squint_core.get(cand, "bass"));
const k_8 = join_class(a_6, b_7);
const c_9 = squint_core.get(join_costs, k_8);
if ((c_9 > 0)) {
return ({"cost": c_9, "why": (function () {
return `${"from the phrase before, "}${squint_core.get(join_words, k_8)??''}${": Bach's bass goes on so "}${(((c_9 > 1.2)) ? ("less often than chance") : ("less often than by an octave"))??''}`;

})});
};
};

})});
var rules = function (cstep) {
return squint_core.into([kept_cadence(cstep), seventh_rule(cstep), inner_rule(cstep), cadence_weight(cstep), join_rule], squint_core.map(group_rule, groups));

};
var candidates_of = function (cstep, ctx, place) {
const temp__23135__auto___1 = squint_core.nth(squint_core.get(squint_core.get(ctx, "fixed"), "cadences"), squint_core.get(ctx, "index"));
if (squint_core.truth_(temp__23135__auto___1)) {
const c_2 = temp__23135__auto___1;
const base_3 = cad.per_place(ctx, place, `${"bass "}${squint_core.get(c_2, "id")??''}`, squint_core.get(c_2, "key"), (function () {
return all_lines(cstep, ctx, place, c_2);

}));
const ids_4 = cad.per_place(ctx, place, `${"bass ids "}${squint_core.get(c_2, "id")??''}`, squint_core.get(c_2, "key"), (function () {
return squint_core.set(squint_core.map("id", base_3));

}));
const joins_5 = cad.per_place(ctx, place, `${"bass join "}${squint_core.get(c_2, "id")??''}${"|"}${prev_last(ctx)??''}`, squint_core.get(c_2, "key"), (function () {
return squint_core.vec(squint_core.remove((function (_PERCENT_1) {
return squint_core.contains_QMARK_(ids_4, squint_core.get(_PERCENT_1, "id"));

}), join_lines(cstep, ctx, place, c_2)));

}));
if (squint_core.truth_(squint_core.seq(joins_5))) {
return squint_core.vec(squint_core.sort_by("cost", squint_core.into(base_3, joins_5)))} else {
return base_3};
} else {
return []};

};
var refusable_QMARK_ = function (cstep, ctx, cand) {
const place_1 = squint_core.get(ctx, "place");
if (squint_core.not(squint_core.get(voices.inner_fit(ctx, place_1, cand), "fits"))) {
return squint_core.some((function (_PERCENT_1) {
return squint_core.get(voices.inner_fit(ctx, place_1, _PERCENT_1), "fits");

}), candidates_of(cstep, ctx, place_1))} else {
return false};

};
var seventh_rule = function (cstep) {
return ({"id": "bass/seventh-prepared", "kind": "hard", "doc": "A 7th outside the dominant's family and the diminished 7th's is prepared, as Bach prepares it: a line whose 7th finds its tone in no voice of the chord before, and under which alto and tenor do not fit, is refused (unless no line of the phrase lets them).", "fn": (function (ctx, cand) {
const u_1 = voices.unprepared(cand);
if (squint_core.truth_((() => {
const and_2_3 = squint_core.seq(u_1);
if (squint_core.truth_(and_2_3)) {
return refusable_QMARK_(cstep, ctx, cand)} else {
return and_2_3};

})())) {
const map___4_6 = squint_core.first(u_1);
const map___4_7 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___4_6))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___4_6))) ? (map___4_6) : (squint_core.seq_to_map_for_destructuring(map___4_6)))) : (map___4_6));
const quarter_8 = squint_core.get(map___4_7, "quarter");
const figure_9 = squint_core.get(map___4_7, "figure");
return ({"why": `${"the 7th of the "}${figure_9??''}${" on quarter "}${(quarter_8 + 1)}${" is in no voice of the chord before: no voice can prepare it"}`});
};

})});

};
var inner_rule = function (cstep) {
return ({"id": "bass/inner-voices", "kind": "hard", "doc": "Alto and tenor fit under the line playing its figures (step 4's voices, Study 76's bach-4): a line under which they cannot is refused, unless no line of the phrase lets them (then step 4 says where they stop). A 7th no voice can prepare is bass/seventh-prepared's.", "fn": (function (ctx, cand) {
if (squint_core.truth_(((squint_core.empty_QMARK_(voices.unprepared(cand))) && (refusable_QMARK_(cstep, ctx, cand))))) {
return ({"why": squint_core.get(voices.inner_fit(ctx, squint_core.get(ctx, "place"), cand), "why")});
};

})});

};
var step = function (cstep) {
return ({"id": "bass", "doc": "Under each phrase, the whole bass to its fermata, inside its cadence: the quarter before it and every register.", "places": (function (ctx) {
return squint_core.get(squint_core.get(ctx, "given"), "phrases");

}), "candidates": (function (ctx, place) {
return candidates_of(cstep, ctx, place);

}), "rules": rules(cstep)});

};
var problem = function (p) {
const cstep_1 = squint_core.first(squint_core.filter((function (_PERCENT_1) {
return (squint_core.get(_PERCENT_1, "id") === "cadences");

}), squint_core.get(p, "steps")));
return squint_core.update(p, "steps", (function (_PERCENT_1) {
return squint_core.conj(squint_core.vec(_PERCENT_1), step(cstep_1));

}));

};

export { schema_places, join_costs, spell_line, kept_cadence, member_costs, bridge_key, note_pc, bach_traits, traits, group_rule, mould_draws, lines, members, constraints, candidates_of, applied_QMARK_, join_class, key_text, scale_of, skeleton_places, quarters, mould_lines, join_lines, join_rule, chord_of_pcs, bach_figures, all_lines, rules, figure_lines, mould_placements, mould_places, root_pc, names, step1_ctx, kind_intervals, family, mould_pl, skeleton_width, skeleton_of, inner_rule, line_cost, problem, prev_last, schema_draws, cadence_weight, seventh_rule, draws, schema_lines, skeleton_lines, groups, figure_places, join_words, step }

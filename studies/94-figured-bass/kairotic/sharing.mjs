// SPDX-License-Identifier: MPL-2.0
// GENERATED from engine/sharing.cljc by Squint 0.16.220 (tools/compile.mjs): do not edit; edit the .cljc and compile again.
import * as squint_core from './squint-core.mjs';
import { load } from '../../_shared/packages.mjs';
import { readEdn, readText } from '../../75-voice/kairotic/edn.mjs';
import { holds } from '../../80-answer/kairotic/choose.mjs';
import { givenOfLine, D, midi, name, mod } from '../../93-tetrachord/kairotic/skeleton.mjs';
import * as G from '../../93-tetrachord/kairotic/figures.mjs';
import { SHARING_TABLES } from './sharing-tables.mjs';
import * as F from './figuration.mjs';
var tonal = (await load("rules", "tonal.mjs"));
var data = readEdn((await readText((new URL("../sharing.edn", import.meta.url)))));
var sharings = squint_core.get(data, "sharings");
var levels = squint_core.get(data, "levels");
var recommended = function (style) {
return squint_core.get(squint_core.get(data, "recommends"), style);

};
var HELD = "figure/held/H";
var GIVEN = "given";
var voices_of = function (phrase, l, inner) {
const roles_1 = (((squint_core.count(inner) === 2)) ? (["alto", "tenor"]) : (squint_core.mapv((function (_, i) {
if ((i === 0)) {
return "alto"} else {
return `${"inner "}${(i + 1)}`};

}), inner, squint_core.range(squint_core.count(inner)))));
return squint_core.vec(squint_core.concat([({"role": "soprano", "midis": squint_core.vec(squint_core.get(phrase, "soprano"))})], squint_core.map((function (r, ms) {
return ({"role": r, "midis": squint_core.vec(ms)});

}), roles_1, inner), [({"role": "bass", "midis": squint_core.vec(squint_core.get(l, "bass"))})]));

};
var place = function (role, t) {
return `${role??''}${":"}${t??''}`;

};
var own_rules = squint_core.filterv((function (_PERCENT_1) {
return ["surface/interval", "surface/range", "surface/consonance", "surface/two-dissonances"].includes(squint_core.get(_PERCENT_1, "id"));

}), G.surface_rules);
var voice_options = function (above, phrase, p__25, style) {
const map___1_3 = p__25;
const map___1_4 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___1_3))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___1_3))) ? (map___1_3) : (squint_core.seq_to_map_for_destructuring(map___1_3)))) : (map___1_3));
const role_5 = squint_core.get(map___1_4, "role");
const midis_6 = squint_core.get(map___1_4, "midis");
const map___7_12 = above;
const map___7_13 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___7_12))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___7_12))) ? (map___7_12) : (squint_core.seq_to_map_for_destructuring(map___7_12)))) : (map___7_12));
const K_14 = squint_core.get(map___7_13, "K");
const n_15 = squint_core.get(map___7_13, "n");
const chord_16 = squint_core.get(map___7_13, "chord");
const keys_17 = squint_core.get(map___7_13, "keys");
const units_18 = squint_core.get(givenOfLine(({"key": squint_core.get(above, "key"), "midis": midis_6, "strong": squint_core.get(phrase, "strong"), "keys": keys_17})), "units");
const vec___9_19 = (() => {
const or_20_21 = squint_core.get(squint_core.get(data, "ranges"), role_5);
if (squint_core.truth_(or_20_21)) {
return or_20_21} else {
return [47, 76]};

})();
const lo_22 = squint_core.nth(vec___9_19, 0, null);
const hi_23 = squint_core.nth(vec___9_19, 1, null);
const steps_24 = squint_core.mapv(D, units_18);
const m0_25 = squint_core.nth(midis_6, 0);
const d0_26 = squint_core.nth(steps_24, 0);
const in_steps_27 = (function (m) {
return (d0_26 + Math.round(((m - m0_25) * (7 / 12))));

});
const g_28 = ({"range": [(2 + squint_core.min(in_steps_27(lo_22), squint_core.apply(squint_core.min, steps_24))), (squint_core.max(in_steps_27(hi_23), squint_core.apply(squint_core.max, steps_24)) - 2)]});
const chordal_QMARK__29 = (function (t, c) {
return squint_core.nth(chord_16, t).includes(mod(midi(K_14, c), 12));

});
const bound_QMARK__30 = (function (u) {
const and_31_32 = ((0 < u) && (u < n_15));
if (squint_core.truth_(and_31_32)) {
if ((squint_core.nth(units_18, u) === squint_core.nth(units_18, (u - 1)))) {
if ((role_5 === "bass")) {
return (squint_core.nth(squint_core.get(above, "figure"), u) === "4/2")} else {
return squint_core.not(chordal_QMARK__29(u, squint_core.nth(units_18, u)))}} else {
return false}} else {
return and_31_32};

});
return squint_core.vec(squint_core.lazy((function* () {
for (let G__33 of squint_core.iterable(squint_core.range((n_15 - 1)))) {
const t_34 = G__33;
yield (yield* (function* () {
const a_35 = squint_core.nth(units_18, t_34);
const b_36 = squint_core.nth(units_18, (t_34 + 1));
const here_37 = t_34;
const ctx_38 = ({"steps": (D(b_36) - D(a_35)), "suspended": bound_QMARK__30(here_37), "held": bound_QMARK__30((here_37 + 1))});
const v_39 = (function (c, _) {
return ({"consonant": chordal_QMARK__29(here_37, c)});

});
return squint_core.vec(squint_core.lazy((function* () {
for (let G__40 of squint_core.iterable(squint_core.filterv((function (_PERCENT_1) {
const and_41_42 = holds(squint_core.get(_PERCENT_1, "when"), ctx_38);
if (squint_core.truth_(and_41_42)) {
if ((role_5 === "bass")) {
return true} else {
return !(squint_core.get(_PERCENT_1, "id") === "figure/octave")}} else {
return and_41_42};

}), F.figures))) {
const f_43 = G__40;
for (let G__44 of squint_core.iterable(G.variantsOf(f_43))) {
const one_45 = G__44;
const shape_46 = G.shapeOf(squint_core.get(one_45, "notes"), ctx_38["steps"]);
const codes_47 = F.codes_of(above, here_37, shape_46, a_35, b_36);
const x_48 = ({"g": g_28, "K": K_14, "f": f_43, "shape": shape_46, "codes": codes_47, "b": b_36, "v": v_39});
const refused_49 = (((squint_core.count(codes_47) > 1)) ? (squint_core.some((function (r) {
if (squint_core.truth_((((squint_core.get(r, "asked") == null)) || (Boolean(squint_core.get(squint_core.get(style, "rules"), squint_core.get(r, "asked"))))))) {
const temp__23171__auto___50 = squint_core.get(r, "fn")(x_48);
if (squint_core.truth_(temp__23171__auto___50)) {
const why_51 = temp__23171__auto___50;
return ({"rule": squint_core.get(r, "id"), "why": why_51});
};
};

}), own_rules)) : (null));
for (let G__52 of squint_core.iterable(squint_core.get(f_43, "cells"))) {
const cell_53 = G__52;
const ls_54 = squint_core.get(F.lengths, cell_53);
const o_55 = ({"chordal": squint_core.mapv((function (_PERCENT_1) {
return chordal_QMARK__29(here_37, _PERCENT_1);

}), codes_47), "why": squint_core.get(f_43, "why"), "midis": squint_core.mapv((function (_PERCENT_1) {
return midi(K_14, _PERCENT_1);

}), codes_47), "mould": squint_core.get(one_45, "mould"), "next": midi(K_14, b_36), "id": `${squint_core.get(one_45, "id")??''}${"/"}${cell_53??''}`, "at": squint_core.mapv((function (_, i) {
return squint_core.reduce(squint_core._PLUS_, 0, ls_54.slice(0, i));

}), codes_47, squint_core.range(squint_core.count(codes_47))), "cell": cell_53, "seldom": F.seldom(above, ((squint_core.truth_(role_5.startsWith("inner"))) ? ("tenor") : (role_5)), here_37, ctx_38["steps"], cell_53, shape_46), "refused": ((squint_core.truth_(refused_49)) ? (refused_49) : (null)), "names": squint_core.mapv((function (_PERCENT_1) {
return name(K_14, _PERCENT_1);

}), codes_47)});
yield ({...o_55,["cost"]:F.style_cost(style, o_55)});
}
}
}
return null;

})));

})());
}
return null;

})));

};
var as_given = function (above, p__26, os, own, silent_QMARK_) {
const map___1_3 = p__26;
const map___1_4 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___1_3))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___1_3))) ? (map___1_3) : (squint_core.seq_to_map_for_destructuring(map___1_3)))) : (map___1_3));
const role_5 = squint_core.get(map___1_4, "role");
const map___6_8 = above;
const map___6_9 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___6_8))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___6_8))) ? (map___6_8) : (squint_core.seq_to_map_for_destructuring(map___6_8)))) : (map___6_8));
const K_10 = squint_core.get(map___6_9, "K");
const chord_11 = squint_core.get(map___6_9, "chord");
const keys_12 = squint_core.get(map___6_9, "keys");
return squint_core.vec(squint_core.map_indexed((function (t, here) {
const held_13 = here.find((function (o) {
return (squint_core.get(o, "id") === HELD);

}));
const after_14 = silent_QMARK_((t + 1));
const mine_15 = squint_core.get(own, place(role_5, t));
const held_16 = squint_core.assoc(held_13, "silent", silent_QMARK_(t), "next", ((squint_core.truth_(after_14)) ? (null) : (squint_core.get(held_13, "next"))));
if (squint_core.truth_(silent_QMARK_(t))) {
return [held_16]} else {
if (squint_core.truth_(mine_15)) {
const midis_17 = squint_core.into([squint_core.nth(squint_core.get(held_16, "midis"), 0)], squint_core.mapv("midi", mine_15));
return [held_16, squint_core.assoc(held_16, "id", GIVEN, "mould", GIVEN, "cell", GIVEN, "why", "What was given.", "midis", midis_17, "names", squint_core.into([squint_core.nth(squint_core.get(held_16, "names"), 0)], squint_core.mapv((function (x) {
const d_18 = tonal.degreeIn(K_10, squint_core.get(x, "midi"), squint_core.nth(keys_12, t));
return name(K_10, tonal.codeOf3(squint_core.get(d_18, "d"), squint_core.get(d_18, "r")));

}), mine_15)), "at", squint_core.into([0], squint_core.mapv("at", mine_15)), "chordal", squint_core.mapv((function (_PERCENT_1) {
return squint_core.nth(chord_11, t).includes(mod(_PERCENT_1, 12));

}), midis_17), "cost", 0)];
} else {
if (squint_core.truth_(after_14)) {
return [held_16]} else {
return here}}};

}), os));

};
var lasting = function (o) {
return squint_core.mapv((function (a, i) {
return (squint_core.nth(squint_core.get(o, "at"), (i + 1), 1) - a);

}), squint_core.get(o, "at"), squint_core.range(squint_core.count(squint_core.get(o, "at"))));

};
var moments = function (p, q) {
const ts_1 = squint_core.vec(squint_core.sort(squint_core.into((new Set ([])), squint_core.concat(squint_core.get(p, "at"), squint_core.get(q, "at")))));
const at_2 = (function (o, x) {
return squint_core.get(o, "at").findLastIndex((function (y) {
return (y <= x);

}));

});
return squint_core.mapv((function (x) {
return [at_2(p, x), at_2(q, x)];

}), ts_1);

};
var motion_cost = (() => {
const m_1 = squint_core.get(SHARING_TABLES, "motion");
const all_2 = squint_core.reduce(squint_core._PLUS_, 0, Object.values(m_1));
return squint_core.into(({}), squint_core.lazy((function* () {
for (let G__3 of squint_core.iterable(Object.entries(m_1))) {
const vec___4_7 = G__3;
const k_8 = squint_core.nth(vec___4_7, 0, null);
const n_9 = squint_core.nth(vec___4_7, 1, null);
yield [k_8, (Math.log((all_2 / n_9)) / 2)];
}
return null;

})));

})();
var motion = function (p, q) {
const a_1 = squint_core.nth(squint_core.get(p, "midis"), 1);
const b_2 = squint_core.nth(squint_core.get(q, "midis"), 1);
const da_3 = (a_1 - squint_core.nth(squint_core.get(p, "midis"), 0));
const db_4 = (b_2 - squint_core.nth(squint_core.get(q, "midis"), 0));
const i_5 = mod((a_1 - b_2), 12);
if (((da_3 * db_4) < 0)) {
return "contrary"} else {
if (((da_3 * db_4) === 0)) {
return "oblique"} else {
if (squint_core.truth_([3, 4, 8, 9].includes(i_5))) {
return "parallel"} else {
return "similar"}}};

};
var together = function (p, q, pr, qr) {
const pm_1 = (squint_core.count(squint_core.get(p, "midis")) > 1);
const qm_2 = (squint_core.count(squint_core.get(q, "midis")) > 1);
if (squint_core.truth_(((squint_core.not(((pm_1) ? (pm_1) : (qm_2)))) || ((() => {
const or_3_4 = squint_core.get(p, "silent");
if (squint_core.truth_(or_3_4)) {
return or_3_4} else {
return squint_core.get(q, "silent")};

})())))) {
return ({"cost": 0})} else {
const a0_5 = squint_core.nth(squint_core.get(p, "midis"), 0);
const b0_6 = squint_core.nth(squint_core.get(q, "midis"), 0);
const ms_7 = moments(p, q);
const up_8 = squint_core.mapv((function (p__27) {
const vec___9_12 = p__27;
const i_13 = squint_core.nth(vec___9_12, 0, null);
const __14 = squint_core.nth(vec___9_12, 1, null);
return squint_core.nth(squint_core.get(p, "midis"), i_13);

}), ms_7);
const low_15 = squint_core.mapv((function (p__28) {
const vec___16_19 = p__28;
const __20 = squint_core.nth(vec___16_19, 0, null);
const j_21 = squint_core.nth(vec___16_19, 1, null);
return squint_core.nth(squint_core.get(q, "midis"), j_21);

}), ms_7);
const ups_22 = squint_core.conj(up_8, squint_core.get(p, "next"));
const lows_23 = squint_core.conj(low_15, squint_core.get(q, "next"));
const k_24 = squint_core.count(ms_7);
const both_25 = `${pr??''}${" and "}${qr??''}`;
const crossed_26 = (((a0_5 >= b0_6)) && ((((((squint_core.get(p, "next") == null)) || ((((squint_core.get(q, "next") == null)) || ((squint_core.get(p, "next") >= squint_core.get(q, "next"))))))) && (squint_core.some((function (x) {
return (squint_core.nth(up_8, x) < squint_core.nth(low_15, x));

}), squint_core.range(k_24))))));
const clash_27 = squint_core.some((function (x) {
const vec___28_31 = squint_core.nth(ms_7, x);
const i_32 = squint_core.nth(vec___28_31, 0, null);
const j_33 = squint_core.nth(vec___28_31, 1, null);
if (squint_core.truth_((((i_32 > 0)) && ((((j_33 > 0)) && ((((squint_core.nth(squint_core.get(p, "at"), i_32) === squint_core.nth(squint_core.get(q, "at"), j_33))) && (((squint_core.not((() => {
const and_34_35 = squint_core.nth(squint_core.get(p, "chordal"), i_32);
if (squint_core.truth_(and_34_35)) {
return squint_core.nth(squint_core.get(q, "chordal"), j_33)} else {
return and_34_35};

})())) && ([1, 2, 6, 10, 11].includes(mod((squint_core.nth(up_8, x) - squint_core.nth(low_15, x)), 12)))))))))))) {
return `${squint_core.nth(squint_core.get(p, "names"), i_32)??''}${" and "}${squint_core.nth(squint_core.get(q, "names"), j_33)??''}`;
};

}), squint_core.range(k_24));
const parallel_36 = squint_core.some((function (x) {
const y_37 = (x + 1);
const heard_38 = ((!(squint_core.nth(ups_22, y_37) == null)) && (!(squint_core.nth(lows_23, y_37) == null)));
const i0_39 = mod((squint_core.nth(ups_22, x) - squint_core.nth(lows_23, x)), 12);
const i1_40 = mod((squint_core.nth(ups_22, y_37) - squint_core.nth(lows_23, y_37)), 12);
const principal_41 = (((squint_core.nth(ups_22, x) === a0_5)) && ((((squint_core.nth(lows_23, x) === b0_6)) && ((y_37 === k_24)))));
if (squint_core.truth_(((heard_38) ? (((!principal_41) && ((((i0_39 === i1_40)) && ((((((i0_39 === 0)) || ((i0_39 === 7)))) && (((!(squint_core.nth(lows_23, x) === squint_core.nth(lows_23, y_37))) && ((Math.sign((squint_core.nth(ups_22, y_37) - squint_core.nth(ups_22, x))) === Math.sign((squint_core.nth(lows_23, y_37) - squint_core.nth(lows_23, x))))))))))))) : (heard_38)))) {
if ((i0_39 === 0)) {
return "octaves"} else {
return "5ths"};
};

}), squint_core.range(k_24));
if (squint_core.truth_(Boolean(crossed_26))) {
return ({"rule": "sharing/crossing", "why": `${both_25}${" cross"}`})} else {
if (squint_core.truth_(Boolean(parallel_36))) {
return ({"rule": "sharing/parallels", "why": `${both_25}${" make parallel "}${parallel_36??''}`})} else {
if (squint_core.truth_(Boolean(clash_27))) {
return ({"rule": "sharing/clash", "why": `${both_25}${" strike "}${clash_27??''}${" together, a dissonance"}`})} else {
return ({"cost": ((squint_core.truth_(((pm_1) ? (qm_2) : (pm_1)))) ? ((squint_core.get(motion_cost, motion(p, q)) + (((squint_core.get(p, "cell") === squint_core.get(q, "cell"))) ? (0) : (1)))) : (0))})}}};
};

};
var FAULT = 1000;
var quarter = function (voices, os, dear, fixed) {
const n_1 = squint_core.count(voices);
const roles_2 = squint_core.mapv("role", voices);
const held_3 = squint_core.mapv((function (v) {
return v.find((function (o) {
return (squint_core.get(o, "id") === HELD);

}));

}), os);
const moving_4 = squint_core.mapv((function (v) {
return squint_core.vec(squint_core.sort_by(dear, squint_core.filterv((function (_PERCENT_1) {
return !(squint_core.get(_PERCENT_1, "cell") === "H");

}), v)));

}), os);
const free_5 = squint_core.mapv((function (v) {
return squint_core.filterv((function (_PERCENT_1) {
return squint_core.not(Boolean(squint_core.get(_PERCENT_1, "refused")));

}), v);

}), moving_4);
const mine_6 = squint_core.mapv((function (v, i) {
return v.find((function (o) {
return (squint_core.get(o, "id") === squint_core.get(fixed, i));

}));

}), os, squint_core.range(n_1));
const kept_7 = (new Map());
const pair_8 = (function (i, p, j, q) {
const k_9 = `${i??''}${squint_core.get(p, "id")??''}${j??''}${squint_core.get(q, "id")??''}`;
if (squint_core.truth_(kept_7.has(k_9))) {
} else {
kept_7.set(k_9, together(p, q, squint_core.nth(roles_2, i), squint_core.nth(roles_2, j)))};
return kept_7.get(k_9);

});
const can_10 = (function (i, in$, force) {
if (squint_core.not(in$)) {
return [squint_core.nth(held_3, i)]} else {
if (squint_core.truth_(Boolean(squint_core.nth(mine_6, i)))) {
return [squint_core.nth(mine_6, i)]} else {
if (squint_core.truth_((((squint_core.count(squint_core.nth(free_5, i)) === 0)) && (((squint_core.truth_(force)) ? (force) : ((squint_core.get(fixed, i) === "moves"))))))) {
return squint_core.nth(moving_4, i)} else {
return squint_core.nth(free_5, i)}}};

});
const pinned_11 = squint_core.mapv((function (i) {
return Boolean(squint_core.get(fixed, i));

}), squint_core.range(n_1));
const best_12 = (function (set, force) {
const cans_13 = squint_core.mapv((function (i) {
return can_10(i, !(0 === (set & (1 << i))), force);

}), squint_core.range(n_1));
const found_14 = ({"cost": Infinity, "chosen": null, "faults": null});
const go_15 = (function go (i, chosen, cost, faults) {
if ((i === n_1)) {
if ((cost < found_14.cost)) {
found_14.cost = cost;
found_14.chosen = chosen;
return found_14.faults = faults;
}} else {
for (let G__16 of squint_core.iterable(squint_core.nth(cans_13, i))) {
const o_17 = G__16;
const own_18 = Boolean(squint_core.get(o_17, "refused"));
const c0_19 = (cost + dear(o_17) + ((squint_core.truth_(own_18)) ? (FAULT) : (0)));
if ((c0_19 < found_14.cost)) {
const r_20 = squint_core.reduce((function (acc, j) {
if (squint_core.truth_(acc)) {
const x_21 = pair_8(j, squint_core.nth(chosen, j), i, o_17);
if ((squint_core.get(x_21, "rule") == null)) {
return ({"cost": (squint_core.get(acc, "cost") + squint_core.get(x_21, "cost")), "faults": squint_core.get(acc, "faults")})} else {
if (squint_core.truth_(((squint_core.truth_(force)) ? (force) : ((() => {
const or_22_23 = squint_core.nth(pinned_11, i);
if (squint_core.truth_(or_22_23)) {
return or_22_23} else {
return squint_core.nth(pinned_11, j)};

})())))) {
return ({"cost": (squint_core.get(acc, "cost") + FAULT), "faults": squint_core.conj(squint_core.get(acc, "faults"), x_21)})} else {
return null}};
};

}), ({"cost": c0_19, "faults": ((squint_core.truth_(own_18)) ? (squint_core.conj(faults, squint_core.get(o_17, "refused"))) : (faults))}), squint_core.range(i));
if (squint_core.truth_(r_20)) {
go((i + 1), squint_core.conj(chosen, o_17), squint_core.get(r_20, "cost"), squint_core.get(r_20, "faults"))}}
}
return null};

});
go_15(0, [], 0, []);
if (squint_core.truth_(found_14.chosen)) {
return ({"chosen": found_14.chosen, "cost": found_14.cost, "faults": found_14.faults});
};

});
const all_24 = squint_core.mapv((function (h, f, m) {
if (squint_core.truth_(((squint_core.truth_(m)) ? ((squint_core.get(m, "id") === GIVEN)) : (m)))) {
return [m]} else {
return squint_core.into([h], f)};

}), held_3, free_5, mine_6);
const fits_25 = squint_core.memoize((function (i, j) {
return squint_core.mapv((function (p) {
return squint_core.mapv((function (q) {
return (squint_core.get(pair_8(i, p, j, q), "rule") == null);

}), squint_core.nth(all_24, j));

}), squint_core.nth(all_24, i));

}));
const ways_26 = (function ways (i, chosen) {
if ((i === n_1)) {
return 1} else {
const rows_27 = squint_core.mapv((function (c, j) {
return squint_core.nth(fits_25(j, i), c);

}), chosen, squint_core.range(i));
let x_28 = 0;
let sum_29 = 0;
while(true){
if ((x_28 === squint_core.count(squint_core.nth(all_24, i)))) {
return sum_29} else {
const at_30 = x_28;
let G__31 = (x_28 + 1);
let G__32 = ((squint_core.truth_(rows_27.every((function (row) {
return squint_core.nth(row, at_30);

})))) ? ((sum_29 + ways((i + 1), squint_core.conj(chosen, at_30)))) : (sum_29));
x_28 = G__31;
sum_29 = G__32;
continue;
};
;break;
}
;
};

});
return ({"best": best_12, "ways": (function () {
return ways_26(0, []);

}), "pair": pair_8});

};
var way = function (semitones) {
const d_1 = Math.abs(semitones);
if ((d_1 === 0)) {
return "same"} else {
if ((d_1 <= 2)) {
return "step"} else {
if ((d_1 <= 4)) {
return "third"} else {
if ((d_1 <= 7)) {
return "fourth-fifth"} else {
return "more"}}}};

};
var way_words = ({"same": "a note repeated", "step": "a step to go", "third": "a 3rd to fill", "fourth-fifth": "a 4th or 5th to go", "more": "a wide leap to go"});
var by_way = squint_core.reduce((function (m, p__29) {
const vec___1_7 = p__29;
const k_8 = squint_core.nth(vec___1_7, 0, null);
const vec___4_9 = squint_core.nth(vec___1_7, 1, null);
const a_10 = squint_core.nth(vec___4_9, 0, null);
const n_11 = squint_core.nth(vec___4_9, 1, null);
const vec___12_18 = k_8.split("|");
const v_19 = squint_core.nth(vec___12_18, 0, null);
const w_20 = squint_core.nth(vec___12_18, 1, null);
const kk_21 = `${v_19??''}${"|"}${w_20??''}`;
const vec___15_22 = squint_core.get(m, kk_21, [0, 0]);
const x_23 = squint_core.nth(vec___15_22, 0, null);
const y_24 = squint_core.nth(vec___15_22, 1, null);
return squint_core.assoc(m, kk_21, [(x_23 + a_10), (y_24 + n_11)]);

}), ({}), Object.entries(squint_core.get(SHARING_TABLES, "rates")));
var rate = function (role, semitones, was, below) {
const r_7 = ((squint_core.truth_(role.startsWith("inner"))) ? ("tenor") : (role));
const w_8 = way(semitones);
const vec___1_9 = squint_core.get(squint_core.get(SHARING_TABLES, "rates"), `${r_7??''}${"|"}${w_8??''}${"|"}${((squint_core.truth_(was)) ? ("moved") : ("still"))??''}${"|"}${squint_core.min(2, below)??''}`, [0, 0]);
const a_10 = squint_core.nth(vec___1_9, 0, null);
const n_11 = squint_core.nth(vec___1_9, 1, null);
const vec___4_12 = squint_core.get(by_way, `${r_7??''}${"|"}${w_8??''}`, [1, 10]);
const x_13 = squint_core.nth(vec___4_12, 0, null);
const y_14 = squint_core.nth(vec___4_12, 1, null);
return ({"p": ((a_10 + (4 * ((x_13 + 0.5) / (y_14 + 1)))) / (n_11 + 4)), "moved": x_13, "times": y_14, "way": w_8});

};
var in_QMARK_ = function (set, i) {
return !(0 === (set & (1 << i)));

};
var size = function (set) {
let s_1 = set;
let n_2 = 0;
while(true){
if ((s_1 === 0)) {
return n_2} else {
let G__3 = (s_1 >> 1);
let G__4 = (n_2 + (s_1 & 1));
s_1 = G__3;
n_2 = G__4;
continue;
};
;break;
}
;

};
var counted = function (voices, t, before, set) {
let i_1 = (squint_core.count(voices) - 1);
let below_2 = 0;
let cost_3 = 0;
while(true){
if ((i_1 < 0)) {
return cost_3} else {
const map___4_8 = squint_core.nth(voices, i_1);
const map___4_9 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___4_8))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___4_8))) ? (map___4_8) : (squint_core.seq_to_map_for_destructuring(map___4_8)))) : (map___4_8));
const role_10 = squint_core.get(map___4_9, "role");
const midis_11 = squint_core.get(map___4_9, "midis");
const moves_12 = in_QMARK_(set, i_1);
const map___6_13 = rate(role_10, (squint_core.nth(midis_11, (t + 1)) - squint_core.nth(midis_11, t)), in_QMARK_(before, i_1), below_2);
const map___6_14 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___6_13))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___6_13))) ? (map___6_13) : (squint_core.seq_to_map_for_destructuring(map___6_13)))) : (map___6_13));
const p_15 = squint_core.get(map___6_14, "p");
let G__16 = (i_1 - 1);
let G__17 = ((squint_core.truth_(moves_12)) ? ((below_2 + 1)) : (below_2));
let G__18 = (cost_3 - (Math.log(((squint_core.truth_(moves_12)) ? (p_15) : ((1 - p_15)))) / 2));
i_1 = G__16;
below_2 = G__17;
cost_3 = G__18;
continue;
};
;break;
}
;

};
var sharing_cost = function (sharing, level, voices, t, before, set) {
return ((squint_core.get(sharing, "counted") * counted(voices, t, before, set)) + squint_core.nth((() => {
const or_1_2 = squint_core.get(sharing, "moving");
if (squint_core.truth_(or_1_2)) {
return or_1_2} else {
return [0, 0, 0, 0, 0]};

})(), squint_core.min(4, size(set))) + squint_core.nth((() => {
const or_3_4 = squint_core.get(level, "moving");
if (squint_core.truth_(or_3_4)) {
return or_3_4} else {
return [0, 0, 0, 0, 0]};

})(), squint_core.min(4, size(set))) + ((() => {
const or_5_6 = squint_core.get(sharing, "again");
if (squint_core.truth_(or_5_6)) {
return or_5_6} else {
return 0};

})() * size((before & set))) + squint_core.reduce((function (s, i) {
return (s + ((squint_core.truth_(in_QMARK_(set, i))) ? ((() => {
const or_9_10 = squint_core.get((() => {
const or_7_8 = squint_core.get(sharing, "voices");
if (squint_core.truth_(or_7_8)) {
return or_7_8} else {
return ({})};

})(), squint_core.get(squint_core.nth(voices, i), "role"));
if (squint_core.truth_(or_9_10)) {
return or_9_10} else {
return 0};

})()) : (0)));

}), 0, squint_core.range(squint_core.count(voices))));

};
var who_moves = function (sharing, levels, voices, can) {
const n_1 = squint_core.count(can);
const table_2 = (() => {
let t_3 = (n_1 - 1);
let rest_4 = null;
let out_5 = squint_core.list();
while(true){
if ((t_3 < 0)) {
return squint_core.vec(out_5)} else {
const at_6 = t_3;
const after_7 = rest_4;
const sets_8 = squint_core.mapv(Number, Object.keys(squint_core.nth(can, at_6)));
const row_9 = squint_core.into(({}), squint_core.lazy((function* () {
for (let G__10 of squint_core.iterable(squint_core.range((1 << squint_core.count(voices))))) {
const before_11 = G__10;
yield [before_11, squint_core.reduce((function (m, s) {
const c_12 = (sharing_cost(sharing, squint_core.nth(levels, at_6), voices, at_6, before_11, s) + (FAULT * squint_core.count(squint_core.get(squint_core.get(squint_core.nth(can, at_6), s), "faults"))) + ((squint_core.truth_(after_7)) ? (squint_core.get(squint_core.get(after_7, s), "cost")) : (0)));
if ((c_12 < squint_core.get(m, "cost"))) {
return ({"cost": c_12, "set": s})} else {
return m};

}), ({"cost": Infinity, "set": 0}), sets_8)];
}
return null;

})));
let G__13 = (t_3 - 1);
let G__14 = row_9;
let G__15 = squint_core.cons(row_9, out_5);
t_3 = G__13;
rest_4 = G__14;
out_5 = G__15;
continue;
};
;break;
}

})();
return squint_core.get(squint_core.reduce((function (p__30, t) {
const map___16_18 = p__30;
const map___16_19 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___16_18))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___16_18))) ? (map___16_18) : (squint_core.seq_to_map_for_destructuring(map___16_18)))) : (map___16_18));
const before_20 = squint_core.get(map___16_19, "before");
const sets_21 = squint_core.get(map___16_19, "sets");
const s_22 = squint_core.get(squint_core.get(squint_core.nth(table_2, t), before_20), "set");
return ({"before": s_22, "sets": squint_core.conj(sets_21, s_22)});

}), ({"before": 0, "sets": []}), squint_core.range(n_1)), "sets");

};
var prepare = function (phrase, l, k, opts) {
const style_1 = F.by_id(F.styles, squint_core.get(opts, "style"));
const movement_2 = F.by_id(F.movements, (() => {
const or_3_4 = squint_core.get(opts, "movement");
if (squint_core.truth_(or_3_4)) {
return or_3_4} else {
return F.recommended(squint_core.get(style_1, "id"))};

})());
const voices_5 = voices_of(phrase, l, (() => {
const or_6_7 = squint_core.get(opts, "inner");
if (squint_core.truth_(or_6_7)) {
return or_6_7} else {
return []};

})());
const quarters_of_8 = squint_core.range((squint_core.count(squint_core.get(l, "bass")) - 1));
const level_at_9 = (function (t) {
const x_10 = squint_core.get(opts, "level");
const y_11 = ((squint_core.truth_(Array.isArray(x_10))) ? (squint_core.nth(x_10, squint_core.min(t, (squint_core.count(x_10) - 1)))) : (x_10));
if (!(y_11 == null)) {
return levels.find((function (z) {
return (squint_core.get(z, "level") === y_11);

}));
};

});
const levels_of_12 = squint_core.mapv(level_at_9, quarters_of_8);
const movement_of_13 = squint_core.mapv((function (z) {
if (squint_core.truth_(((squint_core.truth_(z)) ? ((() => {
const and_14_15 = squint_core.get(z, "movement");
if (squint_core.truth_(and_14_15)) {
return (squint_core.get(opts, "movement") == null)} else {
return and_14_15};

})()) : (z)))) {
return F.by_id(F.movements, squint_core.get(z, "movement"))} else {
return movement_2};

}), levels_of_12);
const own_16 = (() => {
const or_17_18 = squint_core.get(opts, "own");
if (squint_core.truth_(or_17_18)) {
return or_17_18} else {
return ({})};

})();
const silent_19 = (() => {
const or_20_21 = squint_core.get(opts, "silent");
if (squint_core.truth_(or_20_21)) {
return or_20_21} else {
return []};

})();
const silent_QMARK__22 = (function (v) {
return function (t) {
return silent_19.includes(place(squint_core.get(v, "role"), t));

};

});
const above_23 = squint_core.assoc(F.read_above(phrase, l, k, []), "key", k);
const by_voice_24 = squint_core.mapv((function (v) {
return as_given(above_23, v, voice_options(above_23, phrase, v, style_1), own_16, silent_QMARK__22(v));

}), voices_5);
const fixed_25 = squint_core.into(({}), squint_core.lazy((function* () {
for (let G__26 of squint_core.iterable(squint_core.map(squint_core.vector, voices_5, squint_core.range(squint_core.count(voices_5))))) {
const vec___27_30 = G__26;
const v_31 = squint_core.nth(vec___27_30, 0, null);
const i_32 = squint_core.nth(vec___27_30, 1, null);
for (let G__33 of squint_core.iterable(squint_core.range((squint_core.get(above_23, "n") - 1)))) {
const t_34 = G__33;
const p_35 = place(squint_core.get(v_31, "role"), t_34);
const asked_36 = squint_core.get((yield* (function* () {
const or_37_38 = squint_core.get(opts, "fixed");
if (squint_core.truth_(or_37_38)) {
return or_37_38} else {
return ({})};

})()), p_35);
const quiet_39 = silent_QMARK__22(v_31);
const x_40 = ((squint_core.truth_(quiet_39(t_34))) ? ("holds") : (((squint_core.truth_(squint_core.get(own_16, p_35))) ? (GIVEN) : (((squint_core.truth_((yield* (function* () {
const and_41_42 = quiet_39((t_34 + 1));
if (squint_core.truth_(and_41_42)) {
return asked_36} else {
return and_41_42};

})()))) ? ("holds") : (asked_36))))));
if (squint_core.truth_(((squint_core.truth_(x_40)) ? ((((x_40 === "moves")) || ((((x_40 === "holds")) || (squint_core.some((function (_PERCENT_1) {
return (squint_core.get(_PERCENT_1, "id") === x_40);

}), squint_core.nth(squint_core.nth(by_voice_24, i_32), t_34))))))) : (x_40)))) {
yield [p_35, x_40];}
}
}
return null;

})));
const sets_43 = squint_core.range((1 << squint_core.count(voices_5)));
const quarters_44 = squint_core.vec(squint_core.lazy((function* () {
for (let G__45 of squint_core.iterable(squint_core.range((squint_core.get(above_23, "n") - 1)))) {
const t_46 = G__45;
yield (yield* (function* () {
const here_47 = t_46;
return quarter(voices_5, squint_core.mapv((function (_PERCENT_1) {
return squint_core.nth(_PERCENT_1, here_47);

}), by_voice_24), (function (o) {
return (squint_core.get(o, "cost") + F.movement_cost(squint_core.nth(movement_of_13, here_47), squint_core.nth(squint_core.get(phrase, "strong"), here_47), o));

}), squint_core.mapv((function (v) {
const x_48 = squint_core.get(fixed_25, place(squint_core.get(v, "role"), here_47));
if ((x_48 === HELD)) {
return "holds"} else {
return x_48};

}), voices_5));

})());
}
return null;

})));
const can_49 = squint_core.vec(squint_core.map_indexed((function (t, q) {
return squint_core.into(({}), squint_core.lazy((function* () {
for (let G__50 of squint_core.iterable(sets_43)) {
const s_51 = G__50;
if (squint_core.every_QMARK_((function (i) {
const x_52 = squint_core.get(fixed_25, place(squint_core.get(squint_core.nth(voices_5, i), "role"), t));
if ((x_52 == null)) {
return true} else {
if ((((x_52 === "holds")) || ((x_52 === HELD)))) {
return squint_core.not(in_QMARK_(s_51, i))} else {
return in_QMARK_(s_51, i)}};

}), squint_core.range(squint_core.count(voices_5)))) {
const b_53 = squint_core.get(q, "best")(s_51, false);
if (squint_core.truth_(b_53)) {
yield [s_51, b_53];}}
}
return null;

})));

}), quarters_44));
return ({"by-voice": by_voice_24, "movement": movement_2, "quarters": quarters_44, "style": style_1, "levels": levels_of_12, "above": above_23, "fixed": fixed_25, "can": can_49, "voices": voices_5, "movements": movement_of_13});

};
var last_prepared = ({"said": null, "ready": null});
var prepared = function (phrase, l, k, opts) {
const said_1 = JSON.stringify([squint_core.vec(squint_core.get(phrase, "soprano")), squint_core.get(phrase, "strong"), squint_core.vec(squint_core.get(l, "bass")), squint_core.get(l, "figures"), squint_core.get(l, "chords"), squint_core.get(l, "keys"), k, squint_core.get(opts, "style"), squint_core.get(opts, "movement"), squint_core.get(opts, "inner"), squint_core.get(opts, "fixed"), squint_core.get(opts, "level"), squint_core.get(opts, "own"), squint_core.get(opts, "silent")]);
if ((said_1 === last_prepared.said)) {
} else {
last_prepared.ready = prepare(phrase, l, k, opts);
last_prepared.said = said_1};
return last_prepared.ready;

};
var written_out = function (midis, chosen) {
const n_1 = squint_core.count(midis);
return squint_core.conj(squint_core.vec(squint_core.mapcat((function (o, t) {
const ls_2 = lasting(o);
return squint_core.map_indexed((function (i, m) {
return ({"t": (t + squint_core.nth(squint_core.get(o, "at"), i)), "d": squint_core.nth(ls_2, i), "midi": m, "t0": t, "added": (((i > 0)) && (!(squint_core.get(o, "id") === GIVEN)))});

}), squint_core.get(o, "midis"));

}), chosen, squint_core.range((n_1 - 1)))), ({"t": (n_1 - 1), "d": 1, "midi": squint_core.nth(midis, (n_1 - 1)), "t0": (n_1 - 1), "added": false}));

};
var share = function (p__31, sharing) {
const map___1_3 = p__31;
const map___1_4 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___1_3))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___1_3))) ? (map___1_3) : (squint_core.seq_to_map_for_destructuring(map___1_3)))) : (map___1_3));
const voices_5 = squint_core.get(map___1_4, "voices");
const quarters_6 = squint_core.get(map___1_4, "quarters");
const can_7 = squint_core.get(map___1_4, "can");
const movement_8 = squint_core.get(map___1_4, "movement");
const movements_9 = squint_core.get(map___1_4, "movements");
const levels_10 = squint_core.get(map___1_4, "levels");
const sets_11 = who_moves(sharing, levels_10, voices_5, can_7);
const bests_12 = squint_core.mapv((function (s, t) {
return squint_core.get(squint_core.nth(can_7, t), s);

}), sets_11, squint_core.range(squint_core.count(sets_11)));
return ({"sharing": squint_core.get(sharing, "id"), "name": squint_core.get(sharing, "name"), "why": squint_core.get(sharing, "why"), "movement": squint_core.get((() => {
const or_13_14 = squint_core.first(movements_9);
if (squint_core.truth_(or_13_14)) {
return or_13_14} else {
return movement_8};

})(), "id"), "sets": sets_11, "voices": squint_core.vec(squint_core.map_indexed((function (i, v) {
const chosen_15 = squint_core.mapv((function (_PERCENT_1) {
return squint_core.nth(squint_core.get(_PERCENT_1, "chosen"), i);

}), bests_12);
return ({"role": squint_core.get(v, "role"), "chosen": squint_core.mapv("id", chosen_15), "moving": squint_core.mapv((function (_PERCENT_1) {
return in_QMARK_(_PERCENT_1, i);

}), sets_11), "notes": written_out(squint_core.get(v, "midis"), chosen_15)});

}), voices_5)), "moving": squint_core.reduce(squint_core._PLUS_, 0, squint_core.map(size, sets_11)), "warnings": squint_core.vec(squint_core.mapcat((function (b, t) {
return squint_core.map((function (f) {
return ({"t": t, "rule": squint_core.get(f, "rule"), "why": squint_core.get(f, "why")});

}), squint_core.get(b, "faults"));

}), bests_12, squint_core.range(squint_core.count(bests_12))))});

};
var all_ways = function (p__32) {
const map___1_3 = p__32;
const map___1_4 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___1_3))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___1_3))) ? (map___1_3) : (squint_core.seq_to_map_for_destructuring(map___1_3)))) : (map___1_3));
const quarters_5 = squint_core.get(map___1_4, "quarters");
return squint_core.reduce((function (p, q) {
return (p * BigInt(squint_core.get(q, "ways")()));

}), BigInt(1), quarters_5);

};
var shared = function (phrase, l, k, opts) {
const ready_1 = prepared(phrase, l, k, opts);
return squint_core.assoc(share(ready_1, F.by_id(sharings, (() => {
const or_2_3 = squint_core.get(opts, "sharing");
if (squint_core.truth_(or_2_3)) {
return or_2_3} else {
return recommended(squint_core.get(squint_core.get(ready_1, "style"), "id"))};

})())), "ways", (((squint_core.get(opts, "count") === false)) ? (null) : (all_ways(ready_1))));

};
var proposals = function (phrase, l, k, opts) {
const ready_1 = prepared(phrase, l, k, opts);
const ways_2 = all_ways(ready_1);
const best_3 = recommended(squint_core.get(squint_core.get(ready_1, "style"), "id"));
const seen_4 = (new Set());
return squint_core.filterv((function (p) {
const s_5 = JSON.stringify(squint_core.mapv("chosen", squint_core.get(p, "voices")));
if (squint_core.truth_((((squint_core.get(p, "moving") === 0)) || (seen_4.has(s_5))))) {
return null} else {
seen_4.add(s_5);
return true;
};

}), squint_core.mapv((function (s) {
return squint_core.assoc(share(ready_1, s), "recommended", (squint_core.get(s, "id") === best_3), "ways", ways_2);

}), squint_core.sort_by((function (_PERCENT_1) {
if ((squint_core.get(_PERCENT_1, "id") === best_3)) {
return 0} else {
return 1};

}), sharings)));

};
var options = function (phrase, l, k, opts) {
const map___1_3 = prepared(phrase, l, k, opts);
const map___1_4 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___1_3))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___1_3))) ? (map___1_3) : (squint_core.seq_to_map_for_destructuring(map___1_3)))) : (map___1_3));
const ready_5 = map___1_4;
const voices_6 = squint_core.get(map___1_4, "voices");
const by_voice_7 = squint_core.get(map___1_4, "by-voice");
const quarters_8 = squint_core.get(map___1_4, "quarters");
const can_9 = squint_core.get(map___1_4, "can");
const now_10 = share(ready_5, F.by_id(sharings, (() => {
const or_11_12 = squint_core.get(opts, "sharing");
if (squint_core.truth_(or_11_12)) {
return or_11_12} else {
return recommended(squint_core.get(squint_core.get(ready_5, "style"), "id"))};

})()));
const on_13 = squint_core.mapv((function (s, t) {
return squint_core.get(squint_core.get(squint_core.nth(can_9, t), s), "chosen");

}), squint_core.get(now_10, "sets"), squint_core.range(squint_core.count(squint_core.get(now_10, "sets"))));
return squint_core.vec(squint_core.map_indexed((function (i, v) {
return ({"role": squint_core.get(v, "role"), "quarters": squint_core.vec(squint_core.map_indexed((function (t, os) {
const others_14 = squint_core.nth(on_13, t);
const pair_15 = squint_core.get(squint_core.nth(quarters_8, t), "pair");
const below_16 = squint_core.count(squint_core.filterv((function (_PERCENT_1) {
return (squint_core.count(squint_core.get(_PERCENT_1, "midis")) > 1);

}), others_14.slice((i + 1))));
const was_17 = (((t > 0)) && (squint_core.nth(squint_core.get(squint_core.nth(squint_core.get(now_10, "voices"), i), "moving"), (t - 1))));
const r_18 = rate(squint_core.get(v, "role"), (squint_core.nth(squint_core.get(v, "midis"), (t + 1)) - squint_core.nth(squint_core.get(v, "midis"), t)), was_17, below_16);
return ({"rate": squint_core.assoc(r_18, "words", squint_core.get(way_words, squint_core.get(r_18, "way"))), "figures": squint_core.mapv((function (o) {
return squint_core.assoc(o, "against", (() => {
const or_20_21 = squint_core.some((function (j) {
if ((j === i)) {
return null} else {
const x_19 = (((j < i)) ? (pair_15(j, squint_core.nth(others_14, j), i, o)) : (pair_15(i, o, j, squint_core.nth(others_14, j))));
if ((squint_core.get(x_19, "rule") == null)) {
return null} else {
return x_19;
};
};

}), squint_core.range(squint_core.count(others_14)));
if (squint_core.truth_(or_20_21)) {
return or_20_21} else {
return null};

})());

}), os)});

}), squint_core.nth(by_voice_7, i)))});

}), voices_6));

};
var set_id = function (voices, set) {
const in$_1 = squint_core.filterv(squint_core.some_QMARK_, squint_core.map_indexed((function (i, v) {
if (squint_core.truth_(in_QMARK_(set, i))) {
return squint_core.get(v, "role");
};

}), voices));
if ((squint_core.count(in$_1) === 0)) {
return "nobody"} else {
return in$_1.join("+")};

};
var voice_claims = function (voices, t, before, set, sharing, cost) {
const at_1 = `${"quarter "}${(t + 1)}`;
const said_2 = squint_core.filterv(squint_core.some_QMARK_, squint_core.map_indexed((function (i, v) {
if (squint_core.truth_(in_QMARK_(set, i))) {
const r_3 = rate(squint_core.get(v, "role"), (squint_core.nth(squint_core.get(v, "midis"), (t + 1)) - squint_core.nth(squint_core.get(v, "midis"), t)), in_QMARK_(before, i), 0);
return `${"the "}${squint_core.get(v, "role")??''}${" has "}${squint_core.get(way_words, squint_core.get(r_3, "way"))??''}${": there Bach's moves "}${Math.round((100 * (squint_core.get(r_3, "moved") / squint_core.get(r_3, "times"))))??''}${" times in 100"}`;
};

}), voices));
return [({"claim": `${set_id(voices, set)??''}${" moves"}`, "by": squint_core.get(sharing, "id"), "at": at_1, "rule": squint_core.get(sharing, "id"), "cost": cost, "why": (((squint_core.count(said_2) === 0)) ? ("every voice holds its note") : (said_2.join("; ")))})];

};
var trace = function (phrase, l, k, opts) {
const map___1_3 = prepared(phrase, l, k, opts);
const map___1_4 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___1_3))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___1_3))) ? (map___1_3) : (squint_core.seq_to_map_for_destructuring(map___1_3)))) : (map___1_3));
const ready_5 = map___1_4;
const voices_6 = squint_core.get(map___1_4, "voices");
const by_voice_7 = squint_core.get(map___1_4, "by-voice");
const quarters_8 = squint_core.get(map___1_4, "quarters");
const can_9 = squint_core.get(map___1_4, "can");
const style_10 = squint_core.get(map___1_4, "style");
const movements_11 = squint_core.get(map___1_4, "movements");
const levels_12 = squint_core.get(map___1_4, "levels");
const fixed_13 = squint_core.get(map___1_4, "fixed");
const sharing_14 = F.by_id(sharings, (() => {
const or_15_16 = squint_core.get(opts, "sharing");
if (squint_core.truth_(or_15_16)) {
return or_15_16} else {
return recommended(squint_core.get(style_10, "id"))};

})());
const now_17 = share(ready_5, sharing_14);
const sets_18 = squint_core.get(now_17, "sets");
const warned_19 = (function (t, pred) {
const w_20 = squint_core.filterv((function (_PERCENT_1) {
if ((squint_core.get(_PERCENT_1, "t") === t)) {
return pred(_PERCENT_1)} else {
return false};

}), squint_core.get(now_17, "warnings"));
if ((squint_core.count(w_20) > 0)) {
return squint_core.mapv("why", w_20).join("; ");
};

});
const mine_21 = (function (i, t) {
return Boolean(squint_core.get((() => {
const or_22_23 = squint_core.get(opts, "fixed");
if (squint_core.truth_(or_22_23)) {
return or_22_23} else {
return ({})};

})(), place(squint_core.get(squint_core.nth(voices_6, i), "role"), t)));

});
const all_24 = squint_core.range((1 << squint_core.count(voices_6)));
return squint_core.into(squint_core.vec(squint_core.map_indexed((function (t, s) {
const before_25 = (((t > 0)) ? (squint_core.nth(sets_18, (t - 1))) : (0));
const here_26 = squint_core.nth(can_9, t);
const alt_27 = (function (x) {
const c_28 = sharing_cost(sharing_14, squint_core.nth(levels_12, t), voices_6, t, before_25, x);
return ({"id": set_id(voices_6, x), "label": set_id(voices_6, x), "topos": squint_core.get(sharing_14, "id"), "cost": c_28, "claims": voice_claims(voices_6, t, before_25, x, sharing_14, c_28)});

});
const ok_29 = squint_core.vec(squint_core.sort_by("cost", squint_core.mapv((function (_PERCENT_1) {
return alt_27(Number(_PERCENT_1));

}), Object.keys(here_26))));
const no_30 = squint_core.filterv((function (_PERCENT_1) {
return squint_core.not(Boolean(squint_core.get(here_26, _PERCENT_1)));

}), all_24);
const by_me_31 = squint_core.some((function (_PERCENT_1) {
return mine_21(_PERCENT_1, t);

}), squint_core.range(squint_core.count(voices_6)));
const w_32 = warned_19(t, (function (_) {
return true;

}));
const G__33_33 = ({"step": "sharing", "place": ({"id": `${"who "}${(t + 1)}`, "label": `${"quarter "}${(t + 1)}${", who moves"}`}), "chosen": set_id(voices_6, s), "by": ((squint_core.truth_(by_me_31)) ? ("musician") : ("engine")), "remain": squint_core.count(ok_29), "why": ((squint_core.truth_(by_me_31)) ? ("as the musician fixed it, and the rest at the least cost") : (`${squint_core.get(sharing_14, "name")??''}${((squint_core.truth_(squint_core.nth(levels_12, t))) ? (`${", at level "}${squint_core.get(squint_core.nth(levels_12, t), "level")??''}`) : (null))??''}${": the least cost over the phrase"}`)), "alternatives": ok_29, "refused": squint_core.mapv((function (x) {
const f_34 = squint_core.first((() => {
const or_35_36 = squint_core.get(squint_core.get(squint_core.nth(quarters_8, t), "best")(x, true), "faults");
if (squint_core.truth_(or_35_36)) {
return or_35_36} else {
return []};

})());
const fault_37 = ((squint_core.truth_(f_34)) ? (f_34) : (({"rule": "sharing/fixed", "why": "not what the musician fixed on this quarter"})));
return ({"id": set_id(voices_6, x), "label": set_id(voices_6, x), "topos": squint_core.get(sharing_14, "id"), "claims": [({"claim": `${set_id(voices_6, x)??''}${" moves"}`, "by": squint_core.get(sharing_14, "id"), "at": `${"quarter "}${(t + 1)}`, "rule": squint_core.get(fault_37, "rule"), "why": squint_core.get(fault_37, "why"), "refused": true})]});

}), no_30)});
if (squint_core.truth_(Boolean(w_32))) {
return ({...G__33_33,["warning"]:w_32})} else {
return G__33_33};

}), sets_18)), squint_core.lazy((function* () {
for (let G__38 of squint_core.iterable(squint_core.range(squint_core.count(sets_18)))) {
const t_39 = G__38;
for (let G__40 of squint_core.iterable(squint_core.range(squint_core.count(voices_6)))) {
const i_41 = G__40;
yield (yield* (function* () {
const v_42 = squint_core.nth(voices_6, i_41);
const moves_43 = in_QMARK_(squint_core.nth(sets_18, t_39), i_41);
const os_44 = squint_core.nth(squint_core.nth(by_voice_7, i_41), t_39);
const id_45 = squint_core.nth(squint_core.get(squint_core.nth(squint_core.get(now_17, "voices"), i_41), "chosen"), t_39);
const claim_46 = (function (o) {
const c_47 = ({"claim": `${squint_core.get(o, "mould")??''}${" on "}${squint_core.get(o, "cell")??''}`, "by": squint_core.get(style_10, "id"), "at": `${"quarter "}${(t_39 + 1)}${", "}${squint_core.get(v_42, "role")??''}`});
if (squint_core.truth_(Boolean(squint_core.get(o, "refused")))) {
return ({...c_47,["rule"]:squint_core.get(squint_core.get(o, "refused"), "rule"),["why"]:squint_core.get(squint_core.get(o, "refused"), "why"),["refused"]:true})} else {
return ({...c_47,["rule"]:squint_core.get(o, "mould"),["why"]:squint_core.get(o, "why"),["cost"]:squint_core.get(o, "cost")})};

});
const alt_48 = (function (o) {
return ({"id": squint_core.get(o, "id"), "label": squint_core.get(o, "names").join(" "), "topos": squint_core.get(o, "mould"), "cost": squint_core.get(o, "cost"), "claims": [claim_46(o)]});

});
const of_49 = ((squint_core.truth_(moves_43)) ? (squint_core.filterv((function (_PERCENT_1) {
return !(squint_core.get(_PERCENT_1, "id") === HELD);

}), os_44)) : (squint_core.filterv((function (_PERCENT_1) {
return (squint_core.get(_PERCENT_1, "id") === HELD);

}), os_44)));
const left_50 = squint_core.filterv((function (_PERCENT_1) {
if ((squint_core.get(_PERCENT_1, "id") === id_45)) {
return true} else {
return squint_core.not(Boolean(squint_core.get(_PERCENT_1, "refused")))};

}), of_49);
const own_51 = of_49.find((function (o) {
return (squint_core.get(o, "id") === id_45);

}));
const w_52 = ((squint_core.truth_(mine_21(i_41, t_39))) ? (warned_19(t_39, (function (_) {
return true;

}))) : (null));
const G__34_53 = ({"step": "figuration", "place": ({"id": `${squint_core.get(v_42, "role")??''}${" "}${(t_39 + 1)}`, "label": `${"quarter "}${(t_39 + 1)}${", "}${squint_core.get(v_42, "role")??''}`}), "chosen": id_45, "by": (((squint_core.get(fixed_13, place(squint_core.get(v_42, "role"), t_39)) === id_45)) ? ("musician") : ("engine")), "remain": squint_core.count(left_50), "why": (((id_45 === GIVEN)) ? ("what was given") : ((((squint_core.get(fixed_13, place(squint_core.get(v_42, "role"), t_39)) === id_45)) ? ("fixed by the musician") : (((squint_core.truth_(moves_43)) ? (`${squint_core.get(squint_core.nth(movements_11, t_39), "name")??''}${": the least cost in the style of "}${squint_core.get(style_10, "name")??''}${", together with the other voices"}`) : ("it holds while others move, or all rest")))))), "alternatives": squint_core.mapv(alt_48, left_50), "refused": squint_core.mapv(alt_48, squint_core.filterv((function (_PERCENT_1) {
return squint_core.not(left_50.includes(_PERCENT_1));

}), of_49))});
if (squint_core.truth_((yield* (function* () {
const or_54_55 = Boolean(squint_core.get(own_51, "refused"));
if (squint_core.truth_(or_54_55)) {
return or_54_55} else {
return Boolean(w_52)};

})()))) {
return ({...G__34_53,["warning"]:((squint_core.truth_(w_52)) ? (w_52) : (squint_core.get(squint_core.get(own_51, "refused"), "why")))})} else {
return G__34_53};

})());
}
}
return null;

})));

};
var pins_of = function (voices, n, pins) {
const m_1 = squint_core.count(voices);
return squint_core.reduce((function (fixed, p__35) {
const vec___2_5 = p__35;
const e_6 = squint_core.nth(vec___2_5, 0, null);
const id_7 = squint_core.nth(vec___2_5, 1, null);
const e_8 = Number(e_6);
if ((e_8 < n)) {
const who_9 = id_7.split("+");
return squint_core.reduce((function (f, v) {
const p_10 = place(squint_core.get(v, "role"), e_8);
if ((squint_core.get(f, p_10) == null)) {
return squint_core.assoc(f, p_10, ((squint_core.truth_(who_9.includes(squint_core.get(v, "role")))) ? ("moves") : ("holds")))} else {
return f};

}), fixed, voices);
} else {
return squint_core.assoc(fixed, place(squint_core.get(squint_core.nth(voices, mod((e_8 - n), m_1)), "role"), Math.floor(((e_8 - n) / m_1))), id_7)};

}), ({}), Object.entries(pins));

};
var system = function (phrase, l, k, opts) {
const voices_1 = voices_of(phrase, l, (() => {
const or_2_3 = squint_core.get(opts, "inner");
if (squint_core.truth_(or_2_3)) {
return or_2_3} else {
return []};

})());
const n_4 = (squint_core.count(squint_core.get(l, "bass")) - 1);
return ({"id": "figured-bass/sharing", "title": "The figuration shared among the voices", "given": `${squint_core.count(voices_1)??''}${" voices of "}${(n_4 + 1)}${" principal notes, and their chords"}`, "moment": "written", "topoi": [], "pins": true, "run": (function (o) {
return trace(phrase, l, k, squint_core.assoc(((squint_core.truth_(opts)) ? (opts) : (({}))), "fixed", pins_of(voices_1, n_4, (() => {
const or_5_6 = squint_core.get(o, "pins");
if (squint_core.truth_(or_5_6)) {
return or_5_6} else {
return ({})};

})())));

})});

};

export { HELD, shared, trace, rate, sharings, proposals, levels, recommended, system, GIVEN, options }

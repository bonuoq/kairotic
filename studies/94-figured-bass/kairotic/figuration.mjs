// SPDX-License-Identifier: MPL-2.0
// GENERATED from engine/figuration.cljc by Squint 0.16.220 (tools/compile.mjs): do not edit; edit the .cljc and compile again.
import * as squint_core from './squint-core.mjs';
import { load } from '../../_shared/packages.mjs';
import { readEdn, readText } from '../../75-voice/kairotic/edn.mjs';
import { holds } from '../../80-answer/kairotic/choose.mjs';
import { DIMINUTION_TABLES } from '../../63-bridges/kairotic/diminution-tables.mjs';
import * as real from '../../76-continuo/kairotic/realize.mjs';
import { givenOfLine, between, D, A, midi, name, mod } from '../../93-tetrachord/kairotic/skeleton.mjs';
import * as G from '../../93-tetrachord/kairotic/figures.mjs';
var tonal = (await load("rules", "tonal.mjs"));
var rules_js = (await load("rules", "rules.mjs"));
var M93 = readEdn((await readText((new URL("../../93-tetrachord/moulds.edn", import.meta.url)))));
var data = readEdn((await readText((new URL("../figuration.edn", import.meta.url)))));
var figures = squint_core.into(squint_core.vec(squint_core.get(M93, "figures")), squint_core.get(data, "figures"));
var styles = squint_core.into(squint_core.vec(squint_core.get(data, "styles")), squint_core.get(M93, "styles"));
var movements = squint_core.get(data, "movements");
var by_id = function (xs, id) {
const or_1_2 = xs.find((function (x) {
return (squint_core.get(x, "id") === id);

}));
if (squint_core.truth_(or_1_2)) {
return or_1_2} else {
return squint_core.nth(xs, 0)};

};
var recommended = function (style) {
return squint_core.get(squint_core.get(data, "recommends"), style);

};
var key_at = function (l, k, t) {
const temp__23135__auto___1 = squint_core.nth((() => {
const or_2_3 = squint_core.get(l, "keys");
if (squint_core.truth_(or_2_3)) {
return or_2_3} else {
return []};

})(), t, null);
if (squint_core.truth_(temp__23135__auto___1)) {
const s_4 = temp__23135__auto___1;
const vec___5_8 = s_4.split(" ");
const tonic_9 = squint_core.nth(vec___5_8, 0, null);
const mode_10 = squint_core.nth(vec___5_8, 1, null);
return ({"tonic": tonic_9, "mode": ((squint_core.truth_(mode_10)) ? (mode_10) : ("major"))});
} else {
return k};

};
var figured_pcs = function (KL, bass, figure) {
const d_1 = squint_core.get(tonal.degreeOf(KL, bass), "d");
const ok_2 = squint_core.get((() => {
const or_3_4 = squint_core.get(rules_js.CHORDS4, figure);
if (squint_core.truth_(or_3_4)) {
return or_3_4} else {
return squint_core.get(rules_js.CHORDS4, "5/3")};

})(), "ok");
const there_5 = squint_core.mapv((function (_PERCENT_1) {
return mod((d_1 + _PERCENT_1), 7);

}), squint_core.into([0], ok_2));
const dominant_6 = (() => {
const or_7_8 = (((mod(d_1, 7) === 4)) && (there_5.includes(6)));
if (squint_core.truth_(or_7_8)) {
return or_7_8} else {
const and_9_10 = there_5.includes(6);
if (squint_core.truth_(and_9_10)) {
return there_5.includes(1)} else {
return and_9_10};
};

})();
return squint_core.mapv((function (x) {
return mod(KL.midi(x, ((squint_core.truth_(((squint_core.truth_(dominant_6)) ? ((((x === 6)) && ((squint_core.get(KL, "mode") === "minor")))) : (dominant_6)))) ? (1) : (0))), 12);

}), there_5);

};
var read_above = function (phrase, l, k, inner) {
const n_1 = squint_core.count(squint_core.get(l, "bass"));
const keys_2 = squint_core.mapv((function (_PERCENT_1) {
return key_at(l, k, _PERCENT_1);

}), squint_core.range(n_1));
const given_3 = (function (midis) {
return givenOfLine(({"key": k, "midis": midis, "strong": squint_core.get(phrase, "strong"), "keys": keys_2}));

});
const g_4 = given_3(squint_core.get(phrase, "soprano"));
const K_5 = squint_core.get(g_4, "K");
const KL_6 = squint_core.mapv((function (_PERCENT_1) {
return tonal.keyOf(_PERCENT_1);

}), keys_2);
const chord_7 = squint_core.mapv((function (t) {
const or_12_13 = (() => {
const temp__23171__auto___8 = squint_core.nth((() => {
const or_9_10 = squint_core.get(l, "chords");
if (squint_core.truth_(or_9_10)) {
return or_9_10} else {
return []};

})(), t, null);
if (squint_core.truth_(temp__23171__auto___8)) {
const ch_11 = temp__23171__auto___8;
return real.pcsOf(ch_11);
};

})();
if (squint_core.truth_(or_12_13)) {
return or_12_13} else {
return figured_pcs(squint_core.nth(KL_6, t), squint_core.nth(squint_core.get(l, "bass"), t), squint_core.nth(squint_core.get(l, "figures"), t))};

}), squint_core.range(n_1));
return ({"figure": squint_core.get(l, "figures"), "spelt": squint_core.mapv((function (pcs, key) {
return squint_core.into(({}), squint_core.keep((function (pc) {
const temp__23171__auto___14 = tonal.degreeIn(K_5, (48 + pc), key);
if (squint_core.truth_(temp__23171__auto___14)) {
const x_15 = temp__23171__auto___14;
return [mod(squint_core.get(x_15, "d"), 7), pc];
};

}), pcs));

}), chord_7, keys_2), "bass": squint_core.get(given_3(squint_core.get(l, "bass")), "units"), "strong": squint_core.get(phrase, "strong"), "n": n_1, "chord": chord_7, "g": squint_core.assoc(g_4, "range", [squint_core.get(tonal.degreeOf(K_5, 40), "d"), squint_core.get(tonal.degreeOf(K_5, 60), "d")]), "inner": ((squint_core.truth_(inner)) ? (inner) : ([])), "keys": keys_2, "KL": KL_6, "K": K_5});

};
var context = function (p__13, t) {
const map___1_3 = p__13;
const map___1_4 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___1_3))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___1_3))) ? (map___1_3) : (squint_core.seq_to_map_for_destructuring(map___1_3)))) : (map___1_3));
const bass_5 = squint_core.get(map___1_4, "bass");
const figure_6 = squint_core.get(map___1_4, "figure");
const n_7 = squint_core.get(map___1_4, "n");
const bound_QMARK__8 = (function (u) {
const and_9_10 = ((0 < u) && (u < n_7));
if (squint_core.truth_(and_9_10)) {
if ((squint_core.nth(bass_5, u) === squint_core.nth(bass_5, (u - 1)))) {
return (squint_core.nth(figure_6, u) === "4/2")} else {
return false}} else {
return and_9_10};

});
return ({"steps": (D(squint_core.nth(bass_5, (t + 1))) - D(squint_core.nth(bass_5, t))), "suspended": bound_QMARK__8(t), "held": bound_QMARK__8((t + 1))});

};
var spell = function (p__14, t, a, s, next) {
const map___1_3 = p__14;
const map___1_4 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___1_3))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___1_3))) ? (map___1_3) : (squint_core.seq_to_map_for_destructuring(map___1_3)))) : (map___1_3));
const K_5 = squint_core.get(map___1_4, "K");
const KL_6 = squint_core.get(map___1_4, "KL");
const keys_7 = squint_core.get(map___1_4, "keys");
const spelt_8 = squint_core.get(map___1_4, "spelt");
const L_9 = squint_core.nth(KL_6, t);
const d_10 = (D(a) + s);
const ld_11 = (squint_core.get(tonal.degreeOf(L_9, midi(K_5, a)), "d") + s);
const pc_12 = squint_core.get(squint_core.nth(spelt_8, t), mod(d_10, 7));
const r_13 = ((!(pc_12 == null)) ? ((() => {
const or_14_15 = [0, 1, -1].find((function (r) {
return (mod(L_9.midi(ld_11, r), 12) === pc_12);

}));
if (squint_core.truth_(or_14_15)) {
return or_14_15} else {
return 0};

})()) : ((((((squint_core.get(squint_core.nth(keys_7, t), "mode") === "minor")) && ((((mod(ld_11, 7) >= 5)) && ((D(next) > d_10)))))) ? (1) : (0))));
const x_16 = tonal.degreeIn(K_5, L_9.midi(ld_11, r_13), squint_core.nth(keys_7, t));
return tonal.codeOf3(squint_core.get(x_16, "d"), squint_core.get(x_16, "r"));

};
var codes_of = function (above, t, shape, a, b) {
let j_1 = (squint_core.count(shape) - 1);
let next_2 = b;
let codes_3 = [];
while(true){
if ((j_1 < 0)) {
return codes_3} else {
const s_4 = squint_core.nth(shape, j_1);
const c_5 = (((s_4 === 0)) ? (a) : (((((D(a) + s_4) === D(b))) ? (b) : (spell(above, t, a, s_4, next_2)))));
let G__6 = (j_1 - 1);
let G__7 = c_5;
let G__8 = squint_core.into([c_5], codes_3);
j_1 = G__6;
next_2 = G__7;
codes_3 = G__8;
continue;
};
;break;
}
;

};
var filling_rules = [({"id": "figuration/crossing", "fn": (function (p__15) {
const map___1_3 = p__15;
const map___1_4 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___1_3))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___1_3))) ? (map___1_3) : (squint_core.seq_to_map_for_destructuring(map___1_3)))) : (map___1_3));
const K_5 = squint_core.get(map___1_4, "K");
const codes_6 = squint_core.get(map___1_4, "codes");
const inner_7 = squint_core.get(map___1_4, "inner");
return squint_core.some((function (c) {
if (squint_core.truth_(squint_core.some((function (_PERCENT_1) {
return (midi(K_5, c) > squint_core.nth(_PERCENT_1, 0));

}), inner_7))) {
return `${name(K_5, c)??''}${" goes above a voice that fills it"}`;
};

}), codes_6);

})}), ({"id": "figuration/parallels", "fn": (function (p__16) {
const map___8_10 = p__16;
const map___8_11 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___8_10))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___8_10))) ? (map___8_10) : (squint_core.seq_to_map_for_destructuring(map___8_10)))) : (map___8_10));
const K_12 = squint_core.get(map___8_11, "K");
const codes_13 = squint_core.get(map___8_11, "codes");
const b_14 = squint_core.get(map___8_11, "b");
const inner_15 = squint_core.get(map___8_11, "inner");
const x_16 = midi(K_12, squint_core.peek(codes_13));
const y_17 = midi(K_12, b_14);
return squint_core.some((function (p__17) {
const vec___18_21 = p__17;
const p_22 = squint_core.nth(vec___18_21, 0, null);
const q_23 = squint_core.nth(vec___18_21, 1, null);
const i_24 = mod((p_22 - x_16), 12);
const j_25 = mod((q_23 - y_17), 12);
if (((!(x_16 === y_17)) && ((((i_24 === j_25)) && ((((((i_24 === 0)) || ((i_24 === 7)))) && ((Math.sign((y_17 - x_16)) === Math.sign((q_23 - p_22)))))))))) {
return `${name(K_12, squint_core.peek(codes_13))??''}${"–"}${name(K_12, b_14)??''}${": parallel "}${(((i_24 === 0)) ? ("octaves") : ("5ths"))??''}${" with a voice that fills it"}`;
};

}), inner_15);

})})];
var rules = squint_core.into(squint_core.vec(G.surface_rules), filling_rules);
var into_next = ["surface/parallels", "surface/dissonance-under-parallels", "figuration/parallels"];
var judge = function (x, style) {
const back_1 = (squint_core.peek(squint_core.get(x, "codes")) === squint_core.nth(squint_core.get(x, "codes"), 0));
return squint_core.some((function (r) {
if (squint_core.truth_((() => {
const and_2_3 = (((squint_core.get(r, "asked") == null)) || (Boolean(squint_core.get(squint_core.get(style, "rules"), squint_core.get(r, "asked")))));
if (squint_core.truth_(and_2_3)) {
return squint_core.not(((back_1) ? (into_next.includes(squint_core.get(r, "id"))) : (back_1)))} else {
return and_2_3};

})())) {
const temp__23171__auto___4 = squint_core.get(r, "fn")(x);
if (squint_core.truth_(temp__23171__auto___4)) {
const why_5 = temp__23171__auto___4;
return ({"rule": squint_core.get(r, "id"), "why": why_5});
};
};

}), rules);

};
var lengths = squint_core.into(({}), squint_core.lazy((function* () {
for (let G__1 of squint_core.iterable(Object.entries(G.CELLS))) {
const vec___2_5 = G__1;
const c_6 = squint_core.nth(vec___2_5, 0, null);
const ls_7 = squint_core.nth(vec___2_5, 1, null);
yield [c_6, squint_core.mapv((function (_PERCENT_1) {
return (_PERCENT_1 / 4);

}), ls_7)];
}
return null;

})));
var seldom = function (p__18, voice, t, steps, cell, shape) {
const map___1_3 = p__18;
const map___1_4 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___1_3))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___1_3))) ? (map___1_3) : (squint_core.seq_to_map_for_destructuring(map___1_3)))) : (map___1_3));
const strong_5 = squint_core.get(map___1_4, "strong");
const keys_6 = squint_core.get(map___1_4, "keys");
const there_7 = squint_core.get(squint_core.get(DIMINUTION_TABLES, "tables"), `${voice??''}${"|"}${((squint_core.truth_(squint_core.nth(strong_5, t))) ? ("strong") : ("weak"))??''}${"|"}${squint_core.get(squint_core.nth(keys_6, t), "mode")??''}${"|"}${steps??''}`);
const id_8 = (((cell === "H")) ? ("-") : (`${squint_core.get(lengths, cell).join(" ")??''}${"|"}${shape.join(",")??''}`));
const all_9 = Object.entries(((squint_core.truth_(there_7)) ? (there_7) : (({}))));
const sum_10 = (function (es) {
return squint_core.reduce((function (s, p__19) {
const vec___11_14 = p__19;
const __15 = squint_core.nth(vec___11_14, 0, null);
const n_16 = squint_core.nth(vec___11_14, 1, null);
return (s + n_16);

}), 0, es);

});
const met_17 = sum_10(squint_core.filterv((function (p__20) {
const vec___18_21 = p__20;
const f_22 = squint_core.nth(vec___18_21, 0, null);
const __23 = squint_core.nth(vec___18_21, 1, null);
return (f_22.replace((new RegExp("[#b]", "g")), "") === id_8);

}), all_9));
return (Math.log((squint_core.max(1, sum_10(all_9)) / squint_core.max(0.5, met_17))) / 2);

};
var style_cost = function (style, o) {
if (squint_core.truth_(squint_core.get(style, "counts"))) {
return squint_core.get(o, "seldom")} else {
return (squint_core.get(squint_core.get(style, "figures"), squint_core.get(o, "mould"), squint_core.get(style, "figure-cost")) + squint_core.get(squint_core.get(style, "cells"), squint_core.get(o, "cell"), 0) + (0.01 * squint_core.get(o, "seldom")))};

};
var movement_cost = function (movement, strong, o) {
return (squint_core.get((() => {
const or_1_2 = ((squint_core.truth_(strong)) ? (squint_core.get(movement, "strong")) : (null));
if (squint_core.truth_(or_1_2)) {
return or_1_2} else {
return squint_core.get(movement, "cells")};

})(), squint_core.get(o, "cell"), 0) + squint_core.get(squint_core.get(movement, "figures"), squint_core.get(o, "mould"), 0));

};
var options = function (phrase, l, k, opts) {
const style_3 = by_id(styles, squint_core.get(opts, "style"));
const map___1_4 = read_above(phrase, l, k, squint_core.get(opts, "inner"));
const map___1_5 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___1_4))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___1_4))) ? (map___1_4) : (squint_core.seq_to_map_for_destructuring(map___1_4)))) : (map___1_4));
const above_6 = map___1_5;
const g_7 = squint_core.get(map___1_5, "g");
const K_8 = squint_core.get(map___1_5, "K");
const n_9 = squint_core.get(map___1_5, "n");
const bass_10 = squint_core.get(map___1_5, "bass");
const chord_11 = squint_core.get(map___1_5, "chord");
const inner_12 = squint_core.get(map___1_5, "inner");
return squint_core.vec(squint_core.lazy((function* () {
for (let G__13 of squint_core.iterable(squint_core.range((n_9 - 1)))) {
const t_14 = G__13;
yield (yield* (function* () {
const a_15 = squint_core.nth(bass_10, t_14);
const b_16 = squint_core.nth(bass_10, (t_14 + 1));
const ctx_17 = context(above_6, t_14);
const here_18 = squint_core.nth(chord_11, t_14);
const other_19 = squint_core.nth(squint_core.get(g_7, "units"), t_14);
const after_20 = squint_core.nth(squint_core.get(g_7, "units"), (t_14 + 1));
const v_21 = (function (c, o) {
return squint_core.assoc(between(g_7, o, c), "consonant", here_18.includes(mod(midi(K_8, c), 12)));

});
const around_22 = squint_core.mapv((function (w) {
return [squint_core.nth(w, t_14), squint_core.nth(w, (t_14 + 1))];

}), inner_12);
return squint_core.vec(squint_core.lazy((function* () {
for (let G__23 of squint_core.iterable(squint_core.filterv((function (_PERCENT_1) {
return holds(squint_core.get(_PERCENT_1, "when"), ctx_17);

}), figures))) {
const f_24 = G__23;
for (let G__25 of squint_core.iterable(G.variantsOf(f_24))) {
const one_26 = G__25;
const shape_27 = G.shapeOf(squint_core.get(one_26, "notes"), squint_core.get(ctx_17, "steps"));
const codes_28 = codes_of(above_6, t_14, shape_27, a_15, b_16);
const x_29 = ({"v": v_21, "other": other_19, "g": g_7, "inner": around_22, "after": after_20, "shape": shape_27, "b": b_16, "f": f_24, "t": 1, "codes": codes_28, "U": [(((t_14 > 0)) ? (squint_core.nth(bass_10, (t_14 - 1))) : (a_15)), a_15], "K": K_8});
const refused_30 = (((squint_core.count(codes_28) > 1)) ? (judge(x_29, style_3)) : (null));
for (let G__31 of squint_core.iterable(squint_core.get(f_24, "cells"))) {
const cell_32 = G__31;
const o_33 = ({"id": `${squint_core.get(one_26, "id")??''}${"/"}${cell_32??''}`, "mould": squint_core.get(one_26, "mould"), "cell": cell_32, "why": squint_core.get(f_24, "why"), "midis": squint_core.mapv((function (_PERCENT_1) {
return midi(K_8, _PERCENT_1);

}), codes_28), "names": squint_core.mapv((function (_PERCENT_1) {
return name(K_8, _PERCENT_1);

}), codes_28), "seldom": seldom(above_6, "bass", t_14, squint_core.get(ctx_17, "steps"), cell_32, shape_27), "refused": ((squint_core.truth_(refused_30)) ? (refused_30) : (null))});
yield ({...o_33,["cost"]:style_cost(style_3, o_33)});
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
var one_figure = function (allowed, fixed) {
const ways_1 = (new Map());
const mine_2 = squint_core.first(squint_core.keep((function (p__21) {
const vec___3_6 = p__21;
const t_7 = squint_core.nth(vec___3_6, 0, null);
const id_8 = squint_core.nth(vec___3_6, 1, null);
if (squint_core.truth_(id_8.startsWith("figure/held"))) {
return null} else {
return squint_core.some((function (_PERCENT_1) {
if ((squint_core.get(_PERCENT_1, "id") === id_8)) {
return _PERCENT_1;
};

}), squint_core.nth(allowed, Number(t_7)));
};

}), Object.entries(fixed)));
const key_9 = (function (o) {
return `${squint_core.get(o, "mould")??''}${"/"}${squint_core.get(o, "cell")??''}`;

});
for (let G__10 of squint_core.iterable(allowed)) {
const os_11 = G__10;
const seen_12 = (new Set());
for (let G__13 of squint_core.iterable(os_11)) {
const o_14 = G__13;
if (!(squint_core.get(o_14, "cell") === "H")) {
const w_15 = (() => {
const or_16_17 = ways_1.get(key_9(o_14));
if (squint_core.truth_(or_16_17)) {
return or_16_17} else {
return ({"n": 0, "cost": 0})};

})();
if (squint_core.truth_(seen_12.has(key_9(o_14)))) {
} else {
seen_12.add(key_9(o_14));
ways_1.set(key_9(o_14), ({"n": (squint_core.get(w_15, "n") + 1), "cost": (squint_core.get(w_15, "cost") + squint_core.get(o_14, "cost"))}))}}
}
};
if (squint_core.truth_(mine_2)) {
return key_9(mine_2)} else {
return squint_core.first(squint_core.first(squint_core.sort_by((function (p__22) {
const vec___18_21 = p__22;
const __22 = squint_core.nth(vec___18_21, 0, null);
const w_23 = squint_core.nth(vec___18_21, 1, null);
return ((squint_core.get(w_23, "cost") / squint_core.get(w_23, "n") / 100) - squint_core.get(w_23, "n"));

}), Array.from(ways_1.entries()))))};

};
var choose = function (phrase, opts_by_quarter, movement, fixed) {
const allowed_1 = squint_core.vec(squint_core.map_indexed((function (t, os) {
return squint_core.filterv((function (_PERCENT_1) {
if (squint_core.not(Boolean(squint_core.get(_PERCENT_1, "refused")))) {
return true} else {
return (squint_core.get(_PERCENT_1, "id") === squint_core.get(fixed, t))};

}), os);

}), opts_by_quarter));
const one_2 = ((squint_core.truth_(squint_core.get(movement, "one"))) ? (one_figure(allowed_1, fixed)) : (null));
const dear_3 = (function (t, o) {
return (squint_core.get(o, "cost") + movement_cost(movement, squint_core.nth(squint_core.get(phrase, "strong"), t), o) + ((squint_core.truth_((() => {
const and_4_5 = squint_core.get(movement, "one");
if (squint_core.truth_(and_4_5)) {
return !(squint_core.get(o, "cell") === "H")} else {
return and_4_5};

})())) ? ((((one_2 === `${squint_core.get(o, "mould")??''}${"/"}${squint_core.get(o, "cell")??''}`)) ? (-20) : (20))) : (0)));

});
return ({"allowed": allowed_1, "chosen": squint_core.vec(squint_core.map_indexed((function (t, os) {
const or_6_7 = os.find((function (o) {
return (squint_core.get(o, "id") === squint_core.get(fixed, t));

}));
if (squint_core.truth_(or_6_7)) {
return or_6_7} else {
return squint_core.reduce((function (x, o) {
if ((dear_3(t, o) < dear_3(t, x))) {
return o} else {
return x};

}), os)};

}), allowed_1))});

};
var written_out = function (l, chosen) {
const n_1 = squint_core.count(squint_core.get(l, "bass"));
return squint_core.conj(squint_core.vec(squint_core.mapcat((function (o, t) {
const ls_2 = squint_core.get(lengths, squint_core.get(o, "cell"));
return squint_core.map_indexed((function (i, m) {
return ({"t": squint_core.reduce(squint_core._PLUS_, t, ls_2.slice(0, i)), "d": squint_core.nth(ls_2, i), "midi": m, "t0": t, "added": (i > 0)});

}), squint_core.get(o, "midis"));

}), chosen, squint_core.range((n_1 - 1)))), ({"t": (n_1 - 1), "d": 1, "midi": squint_core.nth(squint_core.get(l, "bass"), (n_1 - 1)), "t0": (n_1 - 1), "added": false}));

};
var figured_by = function (phrase, l, os, movement, fixed) {
const map___1_3 = choose(phrase, os, movement, fixed);
const map___1_4 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___1_3))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___1_3))) ? (map___1_3) : (squint_core.seq_to_map_for_destructuring(map___1_3)))) : (map___1_3));
const allowed_5 = squint_core.get(map___1_4, "allowed");
const chosen_6 = squint_core.get(map___1_4, "chosen");
return ({"movement": squint_core.get(movement, "id"), "name": squint_core.get(movement, "name"), "why": squint_core.get(movement, "why"), "notes": written_out(l, chosen_6), "chosen": squint_core.mapv("id", chosen_6), "moving": squint_core.count(squint_core.filterv((function (_PERCENT_1) {
return !(squint_core.get(_PERCENT_1, "cell") === "H");

}), chosen_6)), "ways": squint_core.reduce((function (p, a) {
return (p * BigInt(squint_core.count(a)));

}), BigInt(1), allowed_5), "warnings": squint_core.vec(squint_core.keep_indexed((function (t, o) {
if (squint_core.truth_(Boolean(squint_core.get(o, "refused")))) {
return ({"t": t, "rule": squint_core.get(squint_core.get(o, "refused"), "rule"), "why": squint_core.get(squint_core.get(o, "refused"), "why")});
};

}), chosen_6))});

};
var figured = function (phrase, l, k, opts) {
const style_1 = by_id(styles, squint_core.get(opts, "style"));
return figured_by(phrase, l, options(phrase, l, k, opts), by_id(movements, (() => {
const or_2_3 = squint_core.get(opts, "movement");
if (squint_core.truth_(or_2_3)) {
return or_2_3} else {
return recommended(squint_core.get(style_1, "id"))};

})()), (() => {
const or_4_5 = squint_core.get(opts, "fixed");
if (squint_core.truth_(or_4_5)) {
return or_4_5} else {
return ({})};

})());

};
var proposals = function (phrase, l, k, opts) {
const style_1 = by_id(styles, squint_core.get(opts, "style"));
const best_2 = recommended(squint_core.get(style_1, "id"));
const os_3 = options(phrase, l, k, opts);
const seen_4 = (new Set());
return squint_core.filterv((function (p) {
const s_5 = squint_core.mapv((function (_PERCENT_1) {
return `${squint_core.get(_PERCENT_1, "t")??''}${":"}${squint_core.get(_PERCENT_1, "midi")??''}`;

}), squint_core.get(p, "notes")).join(" ");
if (squint_core.truth_((((squint_core.get(p, "moving") === 0)) || (seen_4.has(s_5))))) {
return null} else {
seen_4.add(s_5);
return true;
};

}), squint_core.mapv((function (m) {
return squint_core.assoc(figured_by(phrase, l, os_3, m, (() => {
const or_6_7 = squint_core.get(opts, "fixed");
if (squint_core.truth_(or_6_7)) {
return or_6_7} else {
return ({})};

})()), "recommended", (squint_core.get(m, "id") === best_2));

}), squint_core.sort_by((function (_PERCENT_1) {
if ((squint_core.get(_PERCENT_1, "id") === best_2)) {
return 0} else {
return 1};

}), movements)));

};
var claim = function (o, t, style) {
const c_1 = ({"claim": `${squint_core.get(o, "mould")??''}${" on "}${squint_core.get(o, "cell")??''}`, "by": squint_core.get(style, "id"), "at": `${"quarter "}${(t + 1)}`});
if (squint_core.truth_(Boolean(squint_core.get(o, "refused")))) {
return ({...c_1,["rule"]:squint_core.get(squint_core.get(o, "refused"), "rule"),["why"]:squint_core.get(squint_core.get(o, "refused"), "why"),["refused"]:true})} else {
return ({...c_1,["rule"]:squint_core.get(o, "mould"),["why"]:squint_core.get(o, "why"),["cost"]:squint_core.get(o, "cost")})};

};
var trace = function (phrase, l, k, opts) {
const style_3 = by_id(styles, squint_core.get(opts, "style"));
const movement_4 = by_id(movements, (() => {
const or_5_6 = squint_core.get(opts, "movement");
if (squint_core.truth_(or_5_6)) {
return or_5_6} else {
return recommended(squint_core.get(style_3, "id"))};

})());
const fixed_7 = (() => {
const or_8_9 = squint_core.get(opts, "fixed");
if (squint_core.truth_(or_8_9)) {
return or_8_9} else {
return ({})};

})();
const os_10 = options(phrase, l, k, opts);
const map___1_11 = choose(phrase, os_10, movement_4, fixed_7);
const map___1_12 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___1_11))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___1_11))) ? (map___1_11) : (squint_core.seq_to_map_for_destructuring(map___1_11)))) : (map___1_11));
const allowed_13 = squint_core.get(map___1_12, "allowed");
const chosen_14 = squint_core.get(map___1_12, "chosen");
const alt_15 = (function (t, o) {
return ({"id": squint_core.get(o, "id"), "label": squint_core.get(o, "names").join(" "), "topos": squint_core.get(o, "mould"), "cost": squint_core.get(o, "cost"), "claims": [claim(o, t, style_3)]});

});
return squint_core.vec(squint_core.map_indexed((function (t, o) {
const mine_16 = (squint_core.get(o, "id") === squint_core.get(fixed_7, t));
const G__23_17 = ({"step": "figuration", "place": ({"id": `${"quarter "}${(t + 1)}`, "label": `${"quarter "}${(t + 1)}`}), "chosen": squint_core.get(o, "id"), "by": ((mine_16) ? ("musician") : ("engine")), "remain": squint_core.count(squint_core.nth(allowed_13, t)), "why": ((mine_16) ? ("fixed by the musician") : (`${squint_core.get(movement_4, "name")??''}${": the least cost in the style of "}${squint_core.get(style_3, "name")??''}`)), "alternatives": squint_core.mapv((function (_PERCENT_1) {
return alt_15(t, _PERCENT_1);

}), squint_core.nth(allowed_13, t)), "refused": squint_core.mapv((function (_PERCENT_1) {
return alt_15(t, _PERCENT_1);

}), squint_core.filterv((function (_PERCENT_1) {
return squint_core.not(squint_core.nth(allowed_13, t).includes(_PERCENT_1));

}), squint_core.nth(os_10, t)))});
if (squint_core.truth_(Boolean(squint_core.get(o, "refused")))) {
return ({...G__23_17,["warning"]:squint_core.get(squint_core.get(o, "refused"), "why")})} else {
return G__23_17};

}), chosen_14));

};
var system = function (phrase, l, k, opts) {
return ({"id": "figured-bass/figuration", "title": "The figuration of a chosen bass", "given": `${squint_core.count(squint_core.get(l, "bass"))??''}${" principal notes and their chords"}`, "moment": "written", "topoi": [], "pins": true, "run": (function (o) {
return trace(phrase, l, k, squint_core.assoc(((squint_core.truth_(opts)) ? (opts) : (({}))), "fixed", (() => {
const or_1_2 = squint_core.get(o, "pins");
if (squint_core.truth_(or_1_2)) {
return or_1_2} else {
return ({})};

})()));

})});

};

export { seldom, figures, trace, lengths, movement_cost, figured, movements, proposals, styles, by_id, codes_of, style_cost, recommended, system, options, filling_rules, read_above }

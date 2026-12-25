// SPDX-License-Identifier: MPL-2.0
// GENERATED from engine/figures.cljc by Squint 0.16.220 (tools/compile.mjs): do not edit; edit the .cljc and compile again.
import * as squint_core from './squint-core.mjs';
import { holds } from '../../80-answer/kairotic/choose.mjs';
import * as florid from '../../64-florid/kairotic/florid.mjs';
import { between, D, A, midi, name, mod } from './skeleton.mjs';
var CELLS = florid.CELLS;
var prefers = florid.RHYTHM;
var shapeOf = function (notes, s) {
return squint_core.mapv((function (x) {
if ((x === "next")) {
return s} else {
if (squint_core.truth_(Array.isArray(x))) {
return ((squint_core.nth(x, 1) * Math.sign(s)) + 0)} else {
return x}};

}), notes);

};
var variantsOf = function (f) {
if (squint_core.truth_(squint_core.get(f, "variants"))) {
return squint_core.mapv((function (v) {
return squint_core.assoc(f, "id", `${squint_core.get(f, "id")??''}${"+"}${squint_core.get(v, "id")??''}`, "mould", squint_core.get(f, "id"), "notes", squint_core.get(v, "notes"));

}), squint_core.get(f, "variants"))} else {
return [squint_core.assoc(f, "mould", squint_core.get(f, "id"))]};

};
var contextOf = function (g, U) {
const bound_QMARK__1 = (function (t, c) {
if ((0 === (t & 1))) {
if ((squint_core.nth(U, t) === c)) {
return squint_core.not(squint_core.get(between(g, squint_core.nth(squint_core.get(g, "units"), t), c), "consonant"))} else {
return false}} else {
return false};

});
return squint_core.mapv((function (t) {
const a_2 = squint_core.nth(U, t);
return ({"steps": (D(squint_core.nth(U, (t + 1))) - D(a_2)), "suspended": (((t > 0)) && ((((squint_core.nth(U, (t - 1)) === a_2)) && (bound_QMARK__1(t, a_2))))), "held": bound_QMARK__1((t + 1), a_2)});

}), squint_core.range((squint_core.count(U) - 1)));

};
var spell = function (K, d, next) {
const degree_1 = mod(d, 7);
if ((((D(next) === (d + 1))) && ((((K.ficta(d) > 0)) && (((squint_core.not(K.fictaAtEnd(d))) && ((((degree_1 === 6)) || ((((degree_1 === 5)) && ((A(next) === 1)))))))))))) {
return ((3 * d) + 2)} else {
return ((3 * d) + 1)};

};
var codes_of = function (K, shape, a, b) {
let j_1 = (squint_core.count(shape) - 1);
let next_2 = b;
let codes_3 = [];
while(true){
if ((j_1 < 0)) {
return codes_3} else {
const step_4 = squint_core.nth(shape, j_1);
const d_5 = (D(a) + step_4);
const c_6 = (((step_4 === 0)) ? (a) : ((((d_5 === D(b))) ? (b) : (spell(K, d_5, next_2)))));
let G__7 = (j_1 - 1);
let G__8 = c_6;
let G__9 = squint_core.into([c_6], codes_3);
j_1 = G__7;
next_2 = G__8;
codes_3 = G__9;
continue;
};
;break;
}
;

};
var kind = function (v) {
if ((squint_core.get(v, "cls") === 0)) {
return "octaves"} else {
return "5ths"};

};
var surface_rules = [({"id": "surface/interval", "fn": (function (p__3) {
const map___1_3 = p__3;
const map___1_4 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___1_3))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___1_3))) ? (map___1_3) : (squint_core.seq_to_map_for_destructuring(map___1_3)))) : (map___1_3));
const K_5 = squint_core.get(map___1_4, "K");
const codes_6 = squint_core.get(map___1_4, "codes");
const b_7 = squint_core.get(map___1_4, "b");
const line_8 = squint_core.conj(codes_6, b_7);
return squint_core.some((function (j) {
const p_9 = squint_core.nth(line_8, (j - 1));
const q_10 = squint_core.nth(line_8, j);
const semis_11 = Math.abs((midi(K_5, q_10) - midi(K_5, p_9)));
const steps_12 = Math.abs((D(q_10) - D(p_9)));
if ((((semis_11 === 6)) || ((((semis_11 === 10)) || ((((semis_11 === 11)) || ((((semis_11 > 12)) || ((((steps_12 === 1)) && ((semis_11 === 3)))))))))))) {
return `${name(K_5, p_9)??''}${"–"}${name(K_5, q_10)??''}${": a tritone, a 7th, an augmented 2nd or wider than an octave"}`;
};

}), squint_core.range(1, squint_core.count(line_8)));

})}), ({"id": "surface/range", "fn": (function (p__4) {
const map___13_15 = p__4;
const map___13_16 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___13_15))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___13_15))) ? (map___13_15) : (squint_core.seq_to_map_for_destructuring(map___13_15)))) : (map___13_15));
const g_17 = squint_core.get(map___13_16, "g");
const codes_18 = squint_core.get(map___13_16, "codes");
const vec___19_22 = squint_core.get(g_17, "range");
const lo_23 = squint_core.nth(vec___19_22, 0, null);
const hi_24 = squint_core.nth(vec___19_22, 1, null);
if (squint_core.truth_(squint_core.some((function (_PERCENT_1) {
if ((D(_PERCENT_1) < (lo_23 - 2))) {
return true} else {
return (D(_PERCENT_1) > (hi_24 + 2))};

}), codes_18))) {
return "out of range";
};

})}), ({"id": "surface/crossing", "fn": (function (p__5) {
const map___25_27 = p__5;
const map___25_28 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___25_27))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___25_27))) ? (map___25_27) : (squint_core.seq_to_map_for_destructuring(map___25_27)))) : (map___25_27));
const K_29 = squint_core.get(map___25_28, "K");
const codes_30 = squint_core.get(map___25_28, "codes");
const v_31 = squint_core.get(map___25_28, "v");
const other_32 = squint_core.get(map___25_28, "other");
return squint_core.some((function (_PERCENT_1) {
if ((squint_core.get(v_31(_PERCENT_1, other_32), "steps") < 0)) {
return `${name(K_29, _PERCENT_1)??''}${" crosses the other voice"}`;
};

}), codes_30);

})}), ({"id": "surface/consonance", "fn": (function (p__6) {
const map___33_35 = p__6;
const map___33_36 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___33_35))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___33_35))) ? (map___33_35) : (squint_core.seq_to_map_for_destructuring(map___33_35)))) : (map___33_35));
const K_37 = squint_core.get(map___33_36, "K");
const f_38 = squint_core.get(map___33_36, "f");
const shape_39 = squint_core.get(map___33_36, "shape");
const codes_40 = squint_core.get(map___33_36, "codes");
const v_41 = squint_core.get(map___33_36, "v");
const other_42 = squint_core.get(map___33_36, "other");
return squint_core.some((function (i) {
if (((!(squint_core.nth(shape_39, i) === 0)) && (((squint_core.not(squint_core.get(f_38, "free").includes(i))) && (squint_core.not(squint_core.get(v_41(squint_core.nth(codes_40, i), other_42), "consonant"))))))) {
return `${name(K_37, squint_core.nth(codes_40, i))??''}${" is dissonant, and this figure does not free it"}`;
};

}), squint_core.range(1, squint_core.count(codes_40)));

})}), ({"id": "surface/two-dissonances", "asked": "two-dissonances", "fn": (function (p__7) {
const map___43_45 = p__7;
const map___43_46 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___43_45))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___43_45))) ? (map___43_45) : (squint_core.seq_to_map_for_destructuring(map___43_45)))) : (map___43_45));
const K_47 = squint_core.get(map___43_46, "K");
const codes_48 = squint_core.get(map___43_46, "codes");
const v_49 = squint_core.get(map___43_46, "v");
const other_50 = squint_core.get(map___43_46, "other");
return squint_core.some((function (i) {
const p_51 = squint_core.nth(codes_48, (i - 1));
const q_52 = squint_core.nth(codes_48, i);
if (((!(p_51 === q_52)) && (((squint_core.not(squint_core.get(v_49(q_52, other_50), "consonant"))) && (squint_core.not(squint_core.get(v_49(p_51, other_50), "consonant"))))))) {
return `${name(K_47, p_51)??''}${" and "}${name(K_47, q_52)??''}${": two dissonances together"}`;
};

}), squint_core.range(1, squint_core.count(codes_48)));

})}), ({"id": "surface/parallels", "fn": (function (p__8) {
const map___53_55 = p__8;
const map___53_56 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___53_55))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___53_55))) ? (map___53_55) : (squint_core.seq_to_map_for_destructuring(map___53_55)))) : (map___53_55));
const K_57 = squint_core.get(map___53_56, "K");
const t_58 = squint_core.get(map___53_56, "t");
const codes_59 = squint_core.get(map___53_56, "codes");
const b_60 = squint_core.get(map___53_56, "b");
const v_61 = squint_core.get(map___53_56, "v");
const other_62 = squint_core.get(map___53_56, "other");
const after_63 = squint_core.get(map___53_56, "after");
if ((1 === (t_58 & 1))) {
const l_64 = squint_core.nth(codes_59, (squint_core.count(codes_59) - 1));
const p_65 = v_61(l_64, other_62);
const q_66 = v_61(b_60, after_63);
if (squint_core.truth_(((!(l_64 === b_60)) && ((() => {
const and_67_68 = squint_core.get(p_65, "perfect");
if (squint_core.truth_(and_67_68)) {
const and_69_70 = squint_core.get(q_66, "perfect");
if (squint_core.truth_(and_69_70)) {
if ((squint_core.get(p_65, "cls") === squint_core.get(q_66, "cls"))) {
return (Math.sign((D(b_60) - D(l_64))) === Math.sign((D(after_63) - D(other_62))))} else {
return false}} else {
return and_69_70};
} else {
return and_67_68};

})())))) {
return `${name(K_57, l_64)??''}${"–"}${name(K_57, b_60)??''}${": parallel "}${kind(p_65)??''}${" made by the diminution"}`;
};
};

})}), ({"id": "surface/dissonance-under-parallels", "asked": "dissonance-under-parallels", "fn": (function (p__9) {
const map___71_73 = p__9;
const map___71_74 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___71_73))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___71_73))) ? (map___71_73) : (squint_core.seq_to_map_for_destructuring(map___71_73)))) : (map___71_73));
const U_75 = squint_core.get(map___71_74, "U");
const t_76 = squint_core.get(map___71_74, "t");
const codes_77 = squint_core.get(map___71_74, "codes");
const b_78 = squint_core.get(map___71_74, "b");
const v_79 = squint_core.get(map___71_74, "v");
const other_80 = squint_core.get(map___71_74, "other");
const after_81 = squint_core.get(map___71_74, "after");
if ((1 === (t_76 & 1))) {
const before_82 = squint_core.nth(U_75, (t_76 - 1));
const p_83 = v_79(before_82, other_80);
const q_84 = v_79(b_78, after_81);
const way_85 = squint_core.filterv((function (_PERCENT_1) {
return !(_PERCENT_1 === before_82);

}), squint_core.into([squint_core.nth(U_75, t_76)], squint_core.rest(codes_77)));
if (squint_core.truth_((() => {
const and_86_87 = squint_core.get(p_83, "perfect");
if (squint_core.truth_(and_86_87)) {
const and_88_89 = squint_core.get(q_84, "perfect");
if (squint_core.truth_(and_88_89)) {
if ((squint_core.get(p_83, "cls") === squint_core.get(q_84, "cls"))) {
if (!(before_82 === b_78)) {
const and_90_91 = squint_core.seq(way_85);
if (squint_core.truth_(and_90_91)) {
return squint_core.every_QMARK_((function (_PERCENT_1) {
return squint_core.not(squint_core.get(v_79(_PERCENT_1, other_80), "consonant"));

}), way_85)} else {
return and_90_91};
} else {
return false}} else {
return false}} else {
return and_88_89};
} else {
return and_86_87};

})())) {
return `${"a dissonance alone between two "}${kind(p_83)??''}${" does not save them"}`;
};
};

})})];
var judge = function (x, style) {
return squint_core.some((function (r) {
if (squint_core.truth_((((squint_core.get(r, "asked") == null)) || (Boolean(squint_core.get(squint_core.get(style, "rules"), squint_core.get(r, "asked"))))))) {
const temp__23171__auto___1 = squint_core.get(r, "fn")(x);
if (squint_core.truth_(temp__23171__auto___1)) {
const why_2 = temp__23171__auto___1;
return ({"rule": squint_core.get(r, "id"), "why": why_2});
};
};

}), surface_rules);

};
var optionsAt = function (g, U, t, ctx, figures, style) {
const K_1 = squint_core.get(g, "K");
const a_2 = squint_core.nth(U, t);
const b_3 = squint_core.nth(U, (t + 1));
const other_4 = squint_core.nth(squint_core.get(g, "units"), t);
const after_5 = squint_core.nth(squint_core.get(g, "units"), (t + 1));
const v_6 = (function (c, o) {
return between(g, o, c);

});
return squint_core.vec(squint_core.lazy((function* () {
for (let G__7 of squint_core.iterable(squint_core.filterv((function (_PERCENT_1) {
return holds(squint_core.get(_PERCENT_1, "when"), ctx);

}), figures))) {
const f_8 = G__7;
for (let G__9 of squint_core.iterable(variantsOf(f_8))) {
const one_10 = G__9;
const shape_11 = shapeOf(squint_core.get(one_10, "notes"), squint_core.get(ctx, "steps"));
const codes_12 = codes_of(K_1, shape_11, a_2, b_3);
const refused_13 = (yield* (function* () {
const or_14_15 = judge(({"v": v_6, "other": other_4, "g": g, "after": after_5, "shape": shape_11, "b": b_3, "f": f_8, "t": t, "codes": codes_12, "U": U, "K": K_1}), style);
if (squint_core.truth_(or_14_15)) {
return or_14_15} else {
return null};

})());
for (let G__16 of squint_core.iterable(squint_core.get(f_8, "cells"))) {
const cell_17 = G__16;
yield ({"why": squint_core.get(f_8, "why"), "ties": (squint_core.nth(codes_12, (squint_core.count(codes_12) - 1)) === b_3), "mould": squint_core.get(one_10, "mould"), "id": `${squint_core.get(one_10, "id")??''}${"/"}${cell_17??''}`, "shape": shape_11, "codes": codes_12, "cell": cell_17, "last": squint_core.peek(squint_core.get(CELLS, cell_17)), "refused": refused_13, "names": squint_core.mapv((function (_PERCENT_1) {
return name(K_1, _PERCENT_1);

}), codes_12)});
}
}
}
return null;

})));

};
var follows = function (o, cell) {
return florid.tieOk(o, cell);

};
var beat_weight = [1, 0, 0.3, 0, 0.6, 0, 0.3, 0];
var onsets = function (bar) {
const out_1 = [];
squint_core.reduce((function (p, len) {
out_1.push([p, len]);
return (p + len);

}), 0, squint_core.get(CELLS, squint_core.nth(bar, 0)).concat(squint_core.get(CELLS, squint_core.nth(bar, 1))));
return out_1;

};
var activity = function (bar) {
return (((squint_core.count(squint_core.get(CELLS, squint_core.nth(bar, 0))) + squint_core.count(squint_core.get(CELLS, squint_core.nth(bar, 1)))) - 2) / 4);

};
var rhythmParts = function (cells, density, cell_costs) {
const bars_1 = squint_core.mapv((function (i) {
return [squint_core.nth(cells, i), squint_core.nth(cells, (i + 1))];

}), [0, 2, 4]);
const said_2 = squint_core.mapv((function (_PERCENT_1) {
return _PERCENT_1.join();

}), bars_1);
const parts_3 = ({});
const add_4 = (function (k, x) {
if ((x === 0)) {
return null} else {
return (parts_3[k] = ((k in parts_3 ? parts_3[k] : 0) + x));
};

});
for (let G__5 of squint_core.iterable(cells)) {
const c_6 = G__5;
add_4("style-rhythm", squint_core.get(cell_costs, c_6, 0))
};
const n10_7 = 3;
let i_8 = 0;
for (;i_8<n10_7;i_8++) {
(() => {
const bar_9 = squint_core.nth(bars_1, i_8);
const notes_10 = onsets(bar_9);
const one_11 = squint_core.nth(said_2, i_8);
const before_12 = (((i_8 > 0)) ? (squint_core.nth(said_2, (i_8 - 1))) : (null));
const before_that_13 = (((i_8 > 1)) ? (squint_core.nth(said_2, (i_8 - 2))) : (null));
for (let G__14 of squint_core.iterable(squint_core.rest(notes_10))) {
const vec___15_18 = G__14;
const at_19 = squint_core.nth(vec___15_18, 0, null);
const len_20 = squint_core.nth(vec___15_18, 1, null);
if ((len_20 > squint_core.nth(squint_core.nth(notes_10, 0), 1))) {
add_4("longer-on-the-beat", (squint_core.get(prefers, "mpr5") * (1 - (squint_core.nth(beat_weight, at_19) / 2))))}
};
if ((squint_core.count(squint_core.get(CELLS, squint_core.nth(bar_9, 0))) > squint_core.count(squint_core.get(CELLS, squint_core.nth(bar_9, 1))))) {
add_4("calm-then-busy", squint_core.get(prefers, "inner"))};
if ((((before_12 === one_11)) && (!(one_11 === "H,H")))) {
add_4("again", (((before_that_13 === one_11)) ? (squint_core.get(prefers, "third")) : (squint_core.get(prefers, "again"))))} else {
if ((before_that_13 === one_11)) {
add_4("again", squint_core.get(prefers, "aba"))} else {
}};
return add_4("arc", (squint_core.get(prefers, "arc") * Math.abs((activity(bar_9) - (density * Math.sin(((Math.PI * (i_8 + 0.5)) / 3)))))));

})()
};
return parts_3;

};
var RHYTHM_WORDS = ({"longer-on-the-beat": "a longer note off the beat than on it", "calm-then-busy": "the bar's first half busier than its second", "style-rhythm": "what the style makes these rhythms cost", "again": "a bar like the one before (once it draws, a third time it tires)", "arc": "how far from the arc of activity asked"});

export { contextOf, variantsOf, optionsAt, CELLS, follows, shapeOf, surface_rules, rhythmParts, RHYTHM_WORDS }

// SPDX-License-Identifier: MPL-2.0
// GENERATED from engine/skeleton.cljc by Squint 0.16.220 (tools/compile.mjs): do not edit; edit the .cljc and compile again.
import * as squint_core from './squint-core.mjs';
import { load } from '../../_shared/packages.mjs';
var packages = (await Promise.all([load("rules", "rules.mjs"), load("rules", "canon.mjs"), load("rules", "tonal.mjs"), load("rules", "soft.mjs")]));
var rules_js = squint_core.nth(packages, 0);
var canon = squint_core.nth(packages, 1);
var tonal = squint_core.nth(packages, 2);
var soft = squint_core.nth(packages, 3);
var codeOf = tonal.codeOf;
var D = tonal.codeDegree;
var A = tonal.codeAlter;
var mod = tonal.mod;
var fig_class = tonal.FIG_CLASS;
var class_fig = tonal.CLASS_FIG;
var N = 7;
var STRONG = [0, 2, 4, 6];
var MODES = ({"ionian": "C", "dorian": "D", "phrygian": "E", "lydian": "F", "mixolydian": "G", "aeolian": "A"});
var LETTERS = ["C", "D", "E", "F", "G", "A", "B"];
var RULE_SETS = ["counterpoint", "partimento"];
var plain = function (s) {
return s.replace("♯", "#").replace("♭", "b");

};
var name = function (K, c) {
return K.name(D(c), A(c));

};
var midi = function (K, c) {
return K.midi(D(c), A(c));

};
var n_of = function (g) {
const or_1_2 = g.n;
if (squint_core.truth_(or_1_2)) {
return or_1_2} else {
return N};

};
var strong_of = function (g) {
const or_1_2 = g.strong;
if (squint_core.truth_(or_1_2)) {
return or_1_2} else {
return STRONG};

};
var weak_QMARK_ = function (g, t) {
return squint_core.not(strong_of(g).includes(t));

};
var givenOf = function (spec) {
const map___1_3 = spec;
const map___1_4 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___1_3))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___1_3))) ? (map___1_3) : (squint_core.seq_to_map_for_destructuring(map___1_3)))) : (map___1_3));
const mode_5 = squint_core.get(map___1_4, "mode", "aeolian");
const line_6 = squint_core.get(map___1_4, "line", "tear");
const place_7 = squint_core.get(map___1_4, "place", "above");
const final$_8 = squint_core.get(MODES, mode_5);
if (squint_core.truth_(final$_8)) {
} else {
throw (new Error(`${"no such mode: "}${mode_5??''}`))};
const key_9 = ({"tonic": final$_8, "mode": mode_5});
const K_10 = tonal.keyOf(key_9);
const first_letter_11 = (((line_6 === "tear")) ? ("A") : (final$_8));
const above_12 = (place_7 === "above");
const i_13 = LETTERS.indexOf(first_letter_11);
const octave_14 = ((above_12) ? ((((i_13 <= 2)) ? (5) : (4))) : ((((i_13 <= 2)) ? (4) : (3))));
const top_15 = codeOf(K_10, `${first_letter_11??''}${octave_14??''}`);
const codes_16 = squint_core.mapv((function (_PERCENT_1) {
return tonal.codeOf3((D(top_15) - _PERCENT_1), 0);

}), [0, 1, 2, 3]);
const low_17 = D(squint_core.nth(codes_16, 3));
const high_18 = D(squint_core.nth(codes_16, 0));
return ({"key": key_9, "place": place_7, "mode": mode_5, "line": line_6, "units": squint_core.conj(squint_core.vec(squint_core.mapcat((function (c) {
return [c, c];

}), squint_core.take(3, codes_16))), squint_core.nth(codes_16, 3)), "codes": codes_16, "degrees": squint_core.vec(squint_core.map_indexed((function (j, c) {
const d_19 = (mod(D(c), 7) + 1);
if ((((j === 0)) && ((d_19 === 1)))) {
return 8} else {
return d_19};

}), codes_16)).join(" "), "K": K_10, "names": squint_core.mapv((function (_PERCENT_1) {
return name(K_10, _PERCENT_1);

}), codes_16), "range": ((above_12) ? ([(low_17 - 11), (low_17 + 1)]) : ([(high_18 - 1), (high_18 + 11)]))});

};
var vertical = function (K, lo, hi) {
const steps_1 = (D(hi) - D(lo));
const cls_2 = mod(steps_1, 7);
const semis_3 = (midi(K, hi) - midi(K, lo));
const s_4 = mod(semis_3, 12);
const consonant_5 = (() => {
const G__11_6 = cls_2;
switch (G__11_6) {case 0:
return (s_4 === 0);

break;
case 4:
return (s_4 === 7);

break;
case 2:
if ((s_4 === 3)) {
return true} else {
return (s_4 === 4)};

break;
case 5:
if ((s_4 === 8)) {
return true} else {
return (s_4 === 9)};

break;
};

})();
return ({"steps": steps_1, "semis": semis_3, "cls": cls_2, "consonant": consonant_5, "perfect": ((squint_core.truth_(consonant_5)) ? ((((cls_2 === 0)) || ((cls_2 === 4)))) : (consonant_5)), "says": class_fig[cls_2]});

};
var between = function (g, x, c) {
if ((g.place === "above")) {
return vertical(g.K, c, x)} else {
return vertical(g.K, x, c)};

};
var tie = function (voice, note) {
const before_1 = voice[(voice.length - 1)];
if (squint_core.truth_(((squint_core.truth_(before_1)) ? ((((squint_core.get(before_1, "code") === squint_core.get(note, "code"))) && (((squint_core.get(before_1, "on") + squint_core.get(before_1, "len")) === squint_core.get(note, "on"))))) : (before_1)))) {
(before_1["len"] = (squint_core.get(before_1, "len") + squint_core.get(note, "len")))} else {
voice.push(note)};
return voice;

};
var low_high = function (g, theirs, ours) {
if ((squint_core.get(g, "place") === "above")) {
return [ours, theirs]} else {
return [theirs, ours]};

};
var counterpoint = function (g) {
const map___1_6 = g;
const map___1_7 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___1_6))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___1_6))) ? (map___1_6) : (squint_core.seq_to_map_for_destructuring(map___1_6)))) : (map___1_6));
const units_8 = squint_core.get(map___1_7, "units");
const vec___3_9 = squint_core.get(g, "range");
const lo_10 = squint_core.nth(vec___3_9, 0, null);
const hi_11 = squint_core.nth(vec___3_9, 1, null);
const ds_12 = squint_core.mapv(D, units_8);
const voices_13 = canon.canonVoices(({"given": units_8, "key": squint_core.get(g, "key"), "clo": lo_10, "maxHold": 2, "n": n_of(g), "tonic": 0, "lo": squint_core.apply(Math.min, ds_12), "k": (((squint_core.get(g, "place") === "above")) ? (-7) : (7)), "chi": hi_11, "b": 2, "d": 0, "on": ({"start": false, "final": false, "approach": false, "cadence": false}), "hi": squint_core.apply(Math.max, ds_12), "imitation": 0, "spacing": (() => {
const or_14_15 = g.apart;
if (squint_core.truth_(or_14_15)) {
return or_14_15} else {
return 16};

})()}), "imitation-2");
const comes_16 = squint_core.get(squint_core.nth(squint_core.get(voices_13, "voices"), 1), "solver");
return function (U, t, c) {
const temp__23135__auto___17 = comes_16.check(U, t, c);
if (squint_core.truth_(temp__23135__auto___17)) {
const e_18 = temp__23135__auto___17;
return ({"rule": "counterpoint/line", "why": e_18.replace("the comes: ", "")});
} else {
const X_19 = ({"W": [units_8.slice(0, t), U], "t": t, "x": [squint_core.nth(units_8, t), c]});
return squint_core.some((function (r) {
const temp__23171__auto___20 = r.check(X_19);
if (squint_core.truth_(temp__23171__auto___20)) {
const why_21 = temp__23171__auto___20;
return ({"rule": `${"counterpoint/"}${squint_core.get(r, "id")??''}`, "why": why_21.replace("the comes", "the other voice").replace("the dux", "the given voice")});
};

}), squint_core.get(voices_13, "between"));
};

};

};
var partimento_rules = squint_core.filterv((function (_PERCENT_1) {
return squint_core.not(["edges", "figures", "from-bass", "range"].includes(_PERCENT_1));

}), squint_core.mapv(squint_core.first, squint_core.get_in(rules_js, ["STYLES", "partimento-1", "rules"])));
var bass_rules = ["scale", "hold", "intervals", "leaps", "ficta"];
var rules_by_id = rules_js.RULES;
var rule_over = function (id, world, opts) {
return rules_by_id[id](world, opts);

};
var bass_notes = function (g, codes, struck_QMARK_) {
const keys_1 = g.keys;
return codes.map((function (c, t) {
const G__12_2 = ({"d": D(c), "r": A(c), "strong": squint_core.not(weak_QMARK_(g, t)), "struck": struck_QMARK_(t, c)});
if (squint_core.truth_(keys_1)) {
return ({...G__12_2,["key"]:keys_1[t]})} else {
return G__12_2};

}));

};
var between_rules = ["dissonance", "parallels"];
var rules_over = function (g, bass) {
const world_1 = rules_js.overBassWorld(g.K, bass, ({}));
const ids_2 = (((g.line === "melody")) ? (between_rules) : (partimento_rules));
return ({"world": world_1, "n": n_of(g), "rules": squint_core.mapv((function (_PERCENT_1) {
return rule_over(_PERCENT_1, world_1, (((_PERCENT_1 === "parallels")) ? (({"structural": true})) : (({}))));

}), ids_2)});

};
var ask = function (p__13, U, t, c) {
const map___1_3 = p__13;
const map___1_4 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___1_3))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___1_3))) ? (map___1_3) : (squint_core.seq_to_map_for_destructuring(map___1_3)))) : (map___1_3));
const world_5 = squint_core.get(map___1_4, "world");
const rules_6 = squint_core.get(map___1_4, "rules");
const n_7 = squint_core.get(map___1_4, "n");
const x_8 = world_5.at(U, t, c);
return squint_core.some((function (r) {
const why_9 = r.check(x_8);
if (squint_core.truth_(((squint_core.truth_(why_9)) ? (squint_core.not((((t < (n_7 - 1))) && (why_9.includes("does not end"))))) : (why_9)))) {
return ({"rule": `${"partimento/"}${squint_core.get(r, "id")??''}`, "why": why_9});
};

}), rules_6);

};
var in_chord_QMARK_ = function (chord, cls) {
return chord.split("/").some((function (f) {
return (fig_class(Number(f)) === cls);

}));

};
var octave_chord = function (K, bass, i) {
const notes_1 = squint_core.mapv((function (c) {
return ({"d": D(c), "r": A(c)});

}), bass);
return rules_js.octaveDefault(K, squint_core.mapv((function (_) {
return ({});

}), notes_1), notes_1, i, 3);

};
var figures_judge = function (g) {
const map___1_3 = g;
const map___1_4 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___1_3))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___1_3))) ? (map___1_3) : (squint_core.seq_to_map_for_destructuring(map___1_3)))) : (map___1_3));
const K_5 = squint_core.get(map___1_4, "K");
const units_6 = squint_core.get(map___1_4, "units");
const n_7 = n_of(g);
const S_8 = strong_of(g);
const last_bar_9 = (squint_core.count(squint_core.filterv((function (_PERCENT_1) {
return (_PERCENT_1 < n_7);

}), S_8)) - 1);
return function (U, t, c) {
const end_10 = (t === (n_7 - 1));
const bar_11 = S_8.indexOf(t);
if (squint_core.truth_(((end_10) ? (end_10) : ((bar_11 > 0))))) {
const vec___12_15 = low_high(g, units_6, squint_core.conj(U, c));
const lo_16 = squint_core.nth(vec___12_15, 0, null);
const hi_17 = squint_core.nth(vec___12_15, 1, null);
const bass_18 = squint_core.mapv((function (_PERCENT_1) {
return squint_core.nth(lo_16, _PERCENT_1);

}), squint_core.filterv((function (_PERCENT_1) {
return (_PERCENT_1 <= t);

}), S_8));
const upto_19 = squint_core.count(bass_18);
return squint_core.some((function (i) {
const u_20 = squint_core.nth(S_8, i);
const chord_21 = (((((i === 0)) || ((i === last_bar_9)))) ? ("6/5/3") : (octave_chord(K_5, bass_18, i)));
const v_22 = vertical(K_5, squint_core.nth(lo_16, u_20), squint_core.nth(hi_17, u_20));
const cls_23 = ((squint_core.truth_((() => {
const or_24_25 = squint_core.get(v_22, "consonant");
if (squint_core.truth_(or_24_25)) {
return or_24_25} else {
return (u_20 === (n_7 - 1))};

})())) ? (squint_core.get(v_22, "cls")) : (squint_core.get(vertical(K_5, squint_core.nth(lo_16, (u_20 + 1)), squint_core.nth(hi_17, (u_20 + 1))), "cls")));
if (squint_core.truth_((((cls_23 === 0)) || (in_chord_QMARK_(chord_21, cls_23))))) {
return null} else {
return ({"rule": "partimento/figures", "why": `${"over "}${name(K_5, squint_core.nth(lo_16, u_20))??''}${" a partimento player takes "}${chord_21??''}${", with no "}${class_fig[cls_23]??''}`});
};

}), ((squint_core.truth_(((end_10) ? ((bar_11 < 0)) : (end_10)))) ? ([(upto_19 - 1)]) : (((end_10) ? ((((bar_11 > 0)) ? ([(bar_11 - 1), bar_11]) : ([bar_11]))) : ([(bar_11 - 1)])))));
};

};

};
var partimento = function (g) {
const map___1_6 = g;
const map___1_7 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___1_6))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___1_6))) ? (map___1_6) : (squint_core.seq_to_map_for_destructuring(map___1_6)))) : (map___1_6));
const K_8 = squint_core.get(map___1_7, "K");
const units_9 = squint_core.get(map___1_7, "units");
const vec___3_10 = squint_core.get(g, "range");
const least_11 = squint_core.nth(vec___3_10, 0, null);
const most_12 = squint_core.nth(vec___3_10, 1, null);
const above_13 = (squint_core.get(g, "place") === "above");
const figures_14 = figures_judge(g);
const far_15 = (function (t, c) {
const d_16 = D(c);
const gap_17 = ((above_13) ? ((D(squint_core.nth(units_9, t)) - d_16)) : ((d_16 - D(squint_core.nth(units_9, t)))));
if ((((d_16 < least_11)) || ((d_16 > most_12)))) {
return ({"rule": "partimento/range", "why": "out of range"})} else {
if ((gap_17 < 0)) {
return ({"rule": "partimento/range", "why": "the voices cross"})} else {
if ((gap_17 > (() => {
const or_18_19 = g.apart;
if (squint_core.truth_(or_18_19)) {
return or_18_19} else {
return 16};

})())) {
return ({"rule": "partimento/range", "why": "too far apart"})} else {
return null}}};

});
if (!above_13) {
const over_20 = rules_over(g, bass_notes(g, units_9, (function (t, _) {
return squint_core.not(weak_QMARK_(g, t));

})));
return function (U, t, c) {
const or_21_22 = far_15(t, c);
if (squint_core.truth_(or_21_22)) {
return or_21_22} else {
const or_23_24 = ask(over_20, U, t, c);
if (squint_core.truth_(or_23_24)) {
return or_23_24} else {
return figures_14(U, t, c)};
};

};
} else {
return function (U, t, c) {
const or_25_26 = far_15(t, c);
if (squint_core.truth_(or_25_26)) {
return or_25_26} else {
const or_29_30 = ((squint_core.truth_((((t > 0)) && ((() => {
const and_27_28 = weak_QMARK_(g, t);
if (squint_core.truth_(and_27_28)) {
if (!(squint_core.nth(U, (t - 1)) === c)) {
return squint_core.not(squint_core.get(between(g, squint_core.nth(units_9, t), c), "consonant"))} else {
return false}} else {
return and_27_28};

})())))) ? (({"rule": "partimento/dissonance", "why": "a dissonance on a weak unit: over a held bass"})) : (null));
if (squint_core.truth_(or_29_30)) {
return or_29_30} else {
const or_31_32 = figures_14(U, t, c);
if (squint_core.truth_(or_31_32)) {
return or_31_32} else {
const codes_33 = squint_core.conj(U, c);
const bass_34 = bass_notes(g, codes_33, (function (u, x) {
if ((u === 0)) {
return true} else {
return !(squint_core.nth(codes_33, (u - 1)) === x)};

}));
const own_35 = rules_js.overBassWorld(K_8, bass_34, ({}));
const x_36 = own_35.at(U, t, c);
const or_39_40 = squint_core.some((function (id) {
const temp__23171__auto___37 = rule_over(id, own_35, ({})).check(x_36);
if (squint_core.truth_(temp__23171__auto___37)) {
const why_38 = temp__23171__auto___37;
return ({"rule": `${"partimento/"}${id??''}`, "why": `${"the bass: "}${why_38??''}`});
};

}), bass_rules);
if (squint_core.truth_(or_39_40)) {
return or_39_40} else {
return ask(rules_over(g, bass_34), units_9.slice(0, t), t, squint_core.nth(units_9, t))};
};
};
};

}};

};
var end_name = function (f) {
const G__14_1 = f;
switch (G__14_1) {case 8:
return "an octave";

break;
case 3:
return "a 3rd";

break;
default:
return `${"a "}${f??''}th`};

};
var judges = function (g, style) {
const ends_1 = squint_core.mapv((function (_PERCENT_1) {
return fig_class(_PERCENT_1);

}), squint_core.get(style, "ends"));
const ending_2 = (function (judge) {
return function (U, t, c) {
const or_3_4 = judge(U, t, c);
if (squint_core.truth_(or_3_4)) {
return or_3_4} else {
if ((t === (n_of(g) - 1))) {
const v_5 = between(g, squint_core.nth(squint_core.get(g, "units"), t), c);
if (squint_core.truth_((() => {
const and_6_7 = squint_core.get(v_5, "consonant");
if (squint_core.truth_(and_6_7)) {
return ends_1.includes(squint_core.get(v_5, "cls"))} else {
return and_6_7};

})())) {
return null} else {
return ({"rule": "style/ends", "why": `${"it ends on "}${squint_core.mapv(end_name, squint_core.get(style, "ends")).join(", ")??''}${", not a "}${squint_core.get(v_5, "says")??''}`});
};
}};

};

});
return ({"counterpoint": ending_2(counterpoint(g)), "partimento": ending_2(partimento(g))});

};
var candidates = function (g) {
const vec___1_4 = squint_core.get(g, "range");
const lo_5 = squint_core.nth(vec___1_4, 0, null);
const hi_6 = squint_core.nth(vec___1_4, 1, null);
const or_7_8 = g.others;
if (squint_core.truth_(or_7_8)) {
return or_7_8} else {
return squint_core.vec(squint_core.lazy((function* () {
for (let G__9 of squint_core.iterable(squint_core.range(lo_5, (hi_6 + 1)))) {
const d_10 = G__9;
for (let G__11 of squint_core.iterable([-1, 0, 1])) {
const a_12 = G__11;
if ((((a_12 === 0)) || ((squint_core.get(g, "K").ficta(d_10) === a_12)))) {
yield tonal.codeOf3(d_10, a_12);}
}
}
return null;

})))};

};
var line_weights = squint_core.assoc(soft.defaultWeights(), "alternation", 0);
var quality = function (l, h) {
const G__15_1 = mod((h - l), 7);
switch (G__15_1) {case 0:
return "perfect";

break;
case 4:
return "perfect";

break;
case 2:
return "imperfect";

break;
case 5:
return "imperfect";

break;
default:
return "dissonant"};

};
var sum = function (parts) {
return Object.values(parts).reduce((function (a, b) {
return (a + b);

}), 0);

};
var costParts = function (g, U, t, c, style) {
const units_1 = g.units;
const weak_2 = (((t > 0)) && (weak_QMARK_(g, t)));
const n_3 = n_of(g);
if (squint_core.truth_(((squint_core.truth_(weak_2)) ? ((U[(t - 1)] === c)) : (weak_2)))) {
return ({})} else {
const weights_4 = (() => {
const or_5_6 = squint_core.get(style, "weights");
if (squint_core.truth_(or_5_6)) {
return or_5_6} else {
return ({})};

})();
const v_7 = between(g, units_1[t], c);
const discord_8 = squint_core.not(squint_core.get(v_7, "consonant"));
const minor_9 = (((((t === (n_3 - 1))) && ((((squint_core.get(v_7, "cls") === 2)) && ((mod(squint_core.get(v_7, "semis"), 12) === 3)))))) ? (squint_core.get(weights_4, "minor-third-at-the-end", 0)) : (0));
const after_10 = ((squint_core.truth_(((squint_core.truth_(weak_2)) ? ((() => {
const and_11_12 = squint_core.get(v_7, "perfect");
if (squint_core.truth_(and_11_12)) {
return squint_core.not(squint_core.get(between(g, units_1[(t - 1)], U[(t - 1)]), "consonant"))} else {
return and_11_12};

})()) : (weak_2)))) ? (squint_core.get(weights_4, "imperfect-after-discord", 0)) : (0));
const ds_13 = U.map((function (x) {
return D(x);

}));
const ctx_14 = ({"N": n_3, "strong": (function (u) {
return squint_core.not(weak_QMARK_(g, u));

}), "quality": quality, "lowerFirst": (((g.place === "above")) ? ((function (x, y) {
return [y, x];

})) : ((function (x, y) {
return [x, y];

}))), "dissonant": (function () {
return discord_8;

}), "suspension": ((squint_core.not(weak_2)) && (discord_8))});
return Object.assign(({}), (((minor_9 === 0)) ? (null) : (({"minor-third-at-the-end": minor_9}))), (((after_10 === 0)) ? (null) : (({"imperfect-after-discord": after_10}))), soft.melodicParts(ds_13, D(c), line_weights), soft.verticalParts(units_1.slice(0, t).map((function (x) {
return D(x);

})), ds_13, D(units_1[t]), D(c), ctx_14, line_weights), ((squint_core.truth_(weak_2)) ? (({"inside-the-bar": 2})) : (null)));
};

};
var octave_QMARK_ = function (g, U) {
const map___1_6 = g;
const map___1_7 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___1_6))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___1_6))) ? (map___1_6) : (squint_core.seq_to_map_for_destructuring(map___1_6)))) : (map___1_6));
const K_8 = squint_core.get(map___1_7, "K");
const units_9 = squint_core.get(map___1_7, "units");
const vec___3_10 = low_high(g, units_9, U);
const lo_11 = squint_core.nth(vec___3_10, 0, null);
const hi_12 = squint_core.nth(vec___3_10, 1, null);
const S_13 = strong_of(g);
const n_14 = n_of(g);
const bass_15 = S_13.map((function (t) {
return lo_11[t];

}));
const and_16_17 = bass_15.every((function (c, i) {
if ((i === 0)) {
return true} else {
return (1 === Math.abs((D(c) - D(bass_15[(i - 1)]))))};

}));
if (squint_core.truth_(and_16_17)) {
return squint_core.every_QMARK_((function (i) {
const t_18 = squint_core.nth(S_13, i);
const v_19 = vertical(K_8, squint_core.nth(lo_11, t_18), squint_core.nth(hi_12, t_18));
const cls_20 = ((squint_core.truth_((() => {
const or_21_22 = squint_core.get(v_19, "consonant");
if (squint_core.truth_(or_21_22)) {
return or_21_22} else {
return (t_18 === (n_14 - 1))};

})())) ? (squint_core.get(v_19, "cls")) : (squint_core.get(vertical(K_8, squint_core.nth(lo_11, (t_18 + 1)), squint_core.nth(hi_12, (t_18 + 1))), "cls")));
if ((cls_20 === 0)) {
return true} else {
return in_chord_QMARK_(octave_chord(K_8, bass_15, i), cls_20)};

}), squint_core.range(squint_core.count(S_13)))} else {
return and_16_17};

};
var factsOf = function (g, U) {
const units_1 = g.units;
const V_2 = strong_of(g).map((function (t) {
return between(g, units_1[t], U[t]);

}));
const bound_3 = squint_core.mapv((function (_PERCENT_1) {
return _PERCENT_1.says;

}), V_2.filter((function (v, i) {
if ((i > 0)) {
return squint_core.not(v.consonant)} else {
return false};

})));
return ({"mode": squint_core.get(g, "mode"), "place": squint_core.get(g, "place"), "line": squint_core.get(g, "degrees"), "strong": squint_core.mapv((function (_PERCENT_1) {
return _PERCENT_1.says;

}), V_2).join(" "), "bound": ((squint_core.truth_(squint_core.seq(bound_3))) ? (bound_3.join(" ")) : (null)), "octave": octave_QMARK_(g, U)});

};
var lines_of = function (g, judge, codes, fixed, free, style, found) {
const U_1 = [];
const n_2 = n_of(g);
const go_3 = (function go (cost) {
const t_4 = U_1.length;
if ((t_4 === n_2)) {
return found(U_1, cost)} else {
const pin_5 = fixed[t_4];
const pinned_6 = !(pin_5 == null);
for (let G__7 of squint_core.iterable(((pinned_6) ? ([pin_5]) : (codes)))) {
const c_8 = G__7;
if (squint_core.truth_((() => {
const or_9_10 = ((squint_core.truth_(free)) ? (pinned_6) : (free));
if (squint_core.truth_(or_9_10)) {
return or_9_10} else {
return (judge(U_1, t_4, c_8) == null)};

})())) {
const cost_11 = (cost + sum(costParts(g, U_1, t_4, c_8, style)));
U_1.push(c_8);
go(cost_11);
U_1.pop()}
}
return null;
};

});
return go_3(0);

};
var lines = function (g, J, opts) {
const map___1_3 = opts;
const map___1_4 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___1_3))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___1_3))) ? (map___1_3) : (squint_core.seq_to_map_for_destructuring(map___1_3)))) : (map___1_3));
const rules_5 = squint_core.get(map___1_4, "rules", "either");
const fixed_6 = squint_core.get(map___1_4, "fixed", ({}));
const free_7 = squint_core.get(map___1_4, "free", false);
const style_8 = squint_core.get(map___1_4, "style", ({}));
const both_9 = (rules_5 === "both");
const codes_10 = candidates(g);
const found_11 = (new Map());
for (let G__12 of squint_core.iterable(((squint_core.truth_(((both_9) ? (both_9) : ((rules_5 === "either"))))) ? (RULE_SETS) : ([rules_5])))) {
const set_name_13 = G__12;
lines_of(g, squint_core.get(J, set_name_13), codes_10, fixed_6, free_7, style_8, (function (U, cost) {
const k_14 = U.join();
const had_15 = found_11.get(k_14);
if (squint_core.truth_(had_15)) {
return squint_core.get(had_15, "sets").push(set_name_13)} else {
return found_11.set(k_14, ({"U": U.slice(), "cost": cost, "sets": [set_name_13]}))};

}))
};
return squint_core.filterv((function (_PERCENT_1) {
if (!both_9) {
return true} else {
return (squint_core.count(squint_core.get(_PERCENT_1, "sets")) === 2)};

}), Array.from(found_11.values()));

};
var givenOfLine = function (spec) {
const map___1_3 = spec;
const map___1_4 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___1_3))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___1_3))) ? (map___1_3) : (squint_core.seq_to_map_for_destructuring(map___1_3)))) : (map___1_3));
const key_5 = squint_core.get(map___1_4, "key");
const midis_6 = squint_core.get(map___1_4, "midis");
const strong_7 = squint_core.get(map___1_4, "strong");
const keys_8 = squint_core.get(map___1_4, "keys");
const low_9 = squint_core.get(map___1_4, "low", 40);
const high_10 = squint_core.get(map___1_4, "high", 62);
const apart_11 = squint_core.get(map___1_4, "apart", 20);
const K_12 = tonal.keyOf(key_5);
const n_13 = squint_core.count(midis_6);
const keys_14 = ((squint_core.truth_(keys_8)) ? (keys_8) : (squint_core.mapv((function (_) {
return key_5;

}), midis_6)));
const code_in_15 = (function (m, L) {
const dr_16 = tonal.degreeIn(K_12, m, L);
if (squint_core.truth_(dr_16)) {
return tonal.codeOf3(squint_core.get(dr_16, "d"), squint_core.get(dr_16, "r"));
};

});
const units_17 = squint_core.mapv((function (m, t) {
return code_in_15(m, squint_core.nth(keys_14, t));

}), midis_6, squint_core.range(n_13));
const lo_18 = squint_core.get(tonal.degreeOf(K_12, low_9), "d");
const hi_19 = squint_core.get(tonal.degreeOf(K_12, high_10), "d");
const codes_20 = squint_core.vec(squint_core.sort(squint_core.into((new Set ([])), squint_core.lazy((function* () {
for (let G__21 of squint_core.iterable(squint_core.into((new Set ([])), squint_core.map((function (_PERCENT_1) {
return `${squint_core.get(_PERCENT_1, "tonic")??''}${" "}${squint_core.get(_PERCENT_1, "mode")??''}`;

}), keys_14)))) {
const L_22 = G__21;
const vec___23_26 = L_22.split(" ");
const tn_27 = squint_core.nth(vec___23_26, 0, null);
const md_28 = squint_core.nth(vec___23_26, 1, null);
const KL_29 = tonal.keyOf(({"tonic": tn_27, "mode": md_28}));
for (let G__30 of squint_core.iterable(squint_core.range(-14, 21))) {
const d_31 = G__30;
for (let G__32 of squint_core.iterable(((squint_core.truth_(KL_29.mutable(d_31))) ? ([0, 1]) : ([0])))) {
const r_33 = G__32;
const m_34 = KL_29.midi(d_31, r_33);
const c_35 = code_in_15(m_34, ({"tonic": tn_27, "mode": md_28}));
if (squint_core.truth_(((squint_core.truth_(c_35)) ? (((low_9 <= m_34) && (m_34 <= high_10))) : (c_35)))) {
yield c_35;}
}
}
}
return null;

})))));
return ({"key": key_5, "place": "above", "strong": squint_core.filterv((function (_PERCENT_1) {
return squint_core.nth(strong_7, _PERCENT_1);

}), squint_core.range(n_13)), "n": n_13, "mode": squint_core.get(key_5, "mode"), "apart": apart_11, "keys": keys_14, "line": "melody", "others": codes_20, "units": units_17, "codes": units_17, "degrees": "", "K": K_12, "names": squint_core.mapv((function (_PERCENT_1) {
return name(K_12, _PERCENT_1);

}), units_17), "range": [lo_18, hi_19]});

};
var bestLines = function (g, J, opts) {
const map___1_3 = opts;
const map___1_4 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___1_3))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___1_3))) ? (map___1_3) : (squint_core.seq_to_map_for_destructuring(map___1_3)))) : (map___1_3));
const width_5 = squint_core.get(map___1_4, "width", 200);
const allow_6 = squint_core.get(map___1_4, "allow", ({}));
const style_7 = squint_core.get(map___1_4, "style", ({}));
const rules_8 = squint_core.get(map___1_4, "rules", "either");
const both_9 = (rules_8 === "both");
const codes_10 = candidates(g);
const n_11 = n_of(g);
const found_12 = (new Map());
for (let G__13 of squint_core.iterable(((squint_core.truth_(((both_9) ? (both_9) : ((rules_8 === "either"))))) ? (RULE_SETS) : ([rules_8])))) {
const set_name_14 = G__13;
const judge_15 = squint_core.get(J, set_name_14);
const beam_16 = (() => {
let t_17 = 0;
let beam_18 = [({"U": [], "cost": 0})];
while(true){
if ((((t_17 === n_11)) || (squint_core.empty_QMARK_(beam_18)))) {
return beam_18} else {
const cs_19 = (() => {
const or_20_21 = squint_core.get(allow_6, t_17);
if (squint_core.truth_(or_20_21)) {
return or_20_21} else {
const or_22_23 = allow_6[t_17];
if (squint_core.truth_(or_22_23)) {
return or_22_23} else {
return codes_10};
};

})();
const next_24 = squint_core.vec(squint_core.lazy((function* () {
for (let G__25 of squint_core.iterable(beam_18)) {
const map___26_28 = G__25;
const map___26_29 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___26_28))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___26_28))) ? (map___26_28) : (squint_core.seq_to_map_for_destructuring(map___26_28)))) : (map___26_28));
const U_30 = squint_core.get(map___26_29, "U");
const cost_31 = squint_core.get(map___26_29, "cost");
for (let G__32 of squint_core.iterable(cs_19)) {
const c_33 = G__32;
if ((judge_15(U_30, t_17, c_33) == null)) {
yield ({"U": squint_core.conj(U_30, c_33), "cost": (cost_31 + sum(costParts(g, U_30, t_17, c_33, style_7)))});}
}
}
return null;

})));
let G__34 = (t_17 + 1);
let G__35 = squint_core.vec(squint_core.take(width_5, squint_core.sort_by("cost", next_24)));
t_17 = G__34;
beam_18 = G__35;
continue;
};
;break;
}

})();
for (let G__36 of squint_core.iterable(beam_16)) {
const map___37_39 = G__36;
const map___37_40 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___37_39))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___37_39))) ? (map___37_39) : (squint_core.seq_to_map_for_destructuring(map___37_39)))) : (map___37_39));
const U_41 = squint_core.get(map___37_40, "U");
const cost_42 = squint_core.get(map___37_40, "cost");
const k_43 = U_41.join();
const had_44 = found_12.get(k_43);
if (squint_core.truth_(had_44)) {
squint_core.get(had_44, "sets").push(set_name_14)} else {
found_12.set(k_43, ({"U": U_41, "cost": cost_42, "sets": [set_name_14]}))}
}
};
return squint_core.vec(squint_core.sort_by("cost", squint_core.filterv((function (_PERCENT_1) {
if (!both_9) {
return true} else {
return (squint_core.count(squint_core.get(_PERCENT_1, "sets")) === 2)};

}), Array.from(found_12.values()))));

};

export { factsOf, n_of, judges, STRONG, lines, sum, vertical, candidates, tie, givenOfLine, name, MODES, givenOf, LETTERS, plain, mod, between, N, bestLines, midi, A, strong_of, RULE_SETS, D, codeOf, costParts }

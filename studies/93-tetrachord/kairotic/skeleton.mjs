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
var weak_QMARK_ = function (t) {
return (1 === (t & 1));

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
const voices_13 = canon.canonVoices(({"given": units_8, "key": squint_core.get(g, "key"), "clo": lo_10, "maxHold": 2, "n": N, "tonic": 0, "lo": squint_core.apply(Math.min, ds_12), "k": (((squint_core.get(g, "place") === "above")) ? (-7) : (7)), "chi": hi_11, "b": 2, "d": 0, "on": ({"start": false, "final": false, "approach": false, "cadence": false}), "hi": squint_core.apply(Math.max, ds_12), "imitation": 0, "spacing": 16}), "imitation-2");
const comes_14 = squint_core.get(squint_core.nth(squint_core.get(voices_13, "voices"), 1), "solver");
return function (U, t, c) {
const temp__23135__auto___15 = comes_14.check(U, t, c);
if (squint_core.truth_(temp__23135__auto___15)) {
const e_16 = temp__23135__auto___15;
return ({"rule": "counterpoint/line", "why": e_16.replace("the comes: ", "")});
} else {
const X_17 = ({"W": [units_8.slice(0, t), U], "t": t, "x": [squint_core.nth(units_8, t), c]});
return squint_core.some((function (r) {
const temp__23171__auto___18 = r.check(X_17);
if (squint_core.truth_(temp__23171__auto___18)) {
const why_19 = temp__23171__auto___18;
return ({"rule": `${"counterpoint/"}${squint_core.get(r, "id")??''}`, "why": why_19.replace("the comes", "the other voice").replace("the dux", "the given voice")});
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
var bass_notes = function (codes, struck_QMARK_) {
return codes.map((function (c, t) {
return ({"d": D(c), "r": A(c), "strong": squint_core.not(weak_QMARK_(t)), "struck": struck_QMARK_(t, c)});

}));

};
var rules_over = function (K, bass) {
const world_1 = rules_js.overBassWorld(K, bass, ({}));
return ({"world": world_1, "rules": squint_core.mapv((function (_PERCENT_1) {
return rule_over(_PERCENT_1, world_1, (((_PERCENT_1 === "parallels")) ? (({"structural": true})) : (({}))));

}), partimento_rules)});

};
var ask = function (p__12, U, t, c) {
const map___1_3 = p__12;
const map___1_4 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___1_3))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___1_3))) ? (map___1_3) : (squint_core.seq_to_map_for_destructuring(map___1_3)))) : (map___1_3));
const world_5 = squint_core.get(map___1_4, "world");
const rules_6 = squint_core.get(map___1_4, "rules");
const x_7 = world_5.at(U, t, c);
return squint_core.some((function (r) {
const why_8 = r.check(x_7);
if (squint_core.truth_(((squint_core.truth_(why_8)) ? (squint_core.not((((t < (N - 1))) && (why_8.includes("does not end"))))) : (why_8)))) {
return ({"rule": `${"partimento/"}${squint_core.get(r, "id")??''}`, "why": why_8});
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
return function (U, t, c) {
if (squint_core.truth_((() => {
const or_7_8 = weak_QMARK_(t);
if (squint_core.truth_(or_7_8)) {
return or_7_8} else {
return (t === 0)};

})())) {
return null} else {
const vec___9_12 = low_high(g, units_6, squint_core.conj(U, c));
const lo_13 = squint_core.nth(vec___9_12, 0, null);
const hi_14 = squint_core.nth(vec___9_12, 1, null);
const bass_15 = squint_core.mapv((function (_PERCENT_1) {
return squint_core.nth(lo_13, _PERCENT_1);

}), squint_core.filterv((function (_PERCENT_1) {
return (_PERCENT_1 <= t);

}), STRONG));
const bar_16 = (t / 2);
return squint_core.some((function (i) {
const u_17 = (2 * i);
const chord_18 = (((((i === 0)) || ((i === 3)))) ? ("6/5/3") : (octave_chord(K_5, bass_15, i)));
const v_19 = vertical(K_5, squint_core.nth(lo_13, u_17), squint_core.nth(hi_14, u_17));
const cls_20 = ((squint_core.truth_((() => {
const or_21_22 = squint_core.get(v_19, "consonant");
if (squint_core.truth_(or_21_22)) {
return or_21_22} else {
return (u_17 === (N - 1))};

})())) ? (squint_core.get(v_19, "cls")) : (squint_core.get(vertical(K_5, squint_core.nth(lo_13, (u_17 + 1)), squint_core.nth(hi_14, (u_17 + 1))), "cls")));
if (squint_core.truth_((((cls_20 === 0)) || (in_chord_QMARK_(chord_18, cls_20))))) {
return null} else {
return ({"rule": "partimento/figures", "why": `${"over "}${name(K_5, squint_core.nth(lo_13, u_17))??''}${" a partimento player takes "}${chord_18??''}${", with no "}${class_fig[cls_20]??''}`});
};

}), (((t === (N - 1))) ? ([(bar_16 - 1), bar_16]) : ([(bar_16 - 1)])));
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
if ((gap_17 > 16)) {
return ({"rule": "partimento/range", "why": "too far apart"})} else {
return null}}};

});
if (!above_13) {
const over_18 = rules_over(K_8, bass_notes(units_9, (function (t, _) {
return squint_core.not(weak_QMARK_(t));

})));
return function (U, t, c) {
const or_19_20 = far_15(t, c);
if (squint_core.truth_(or_19_20)) {
return or_19_20} else {
const or_21_22 = ask(over_18, U, t, c);
if (squint_core.truth_(or_21_22)) {
return or_21_22} else {
return figures_14(U, t, c)};
};

};
} else {
return function (U, t, c) {
const or_23_24 = far_15(t, c);
if (squint_core.truth_(or_23_24)) {
return or_23_24} else {
const or_27_28 = ((squint_core.truth_((() => {
const and_25_26 = weak_QMARK_(t);
if (squint_core.truth_(and_25_26)) {
if (!(squint_core.nth(U, (t - 1)) === c)) {
return squint_core.not(squint_core.get(between(g, squint_core.nth(units_9, t), c), "consonant"))} else {
return false}} else {
return and_25_26};

})())) ? (({"rule": "partimento/dissonance", "why": "a dissonance on a weak unit: over a held bass"})) : (null));
if (squint_core.truth_(or_27_28)) {
return or_27_28} else {
const or_29_30 = figures_14(U, t, c);
if (squint_core.truth_(or_29_30)) {
return or_29_30} else {
const codes_31 = squint_core.conj(U, c);
const bass_32 = bass_notes(codes_31, (function (u, x) {
if ((u === 0)) {
return true} else {
return !(squint_core.nth(codes_31, (u - 1)) === x)};

}));
const own_33 = rules_js.overBassWorld(K_8, bass_32, ({}));
const x_34 = own_33.at(U, t, c);
const or_37_38 = squint_core.some((function (id) {
const temp__23171__auto___35 = rule_over(id, own_33, ({})).check(x_34);
if (squint_core.truth_(temp__23171__auto___35)) {
const why_36 = temp__23171__auto___35;
return ({"rule": `${"partimento/"}${id??''}`, "why": `${"the bass: "}${why_36??''}`});
};

}), bass_rules);
if (squint_core.truth_(or_37_38)) {
return or_37_38} else {
return ask(rules_over(K_8, bass_32), units_9.slice(0, t), t, squint_core.nth(units_9, t))};
};
};
};

}};

};
var end_name = function (f) {
const G__13_1 = f;
switch (G__13_1) {case 8:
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
if ((t === (N - 1))) {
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
return squint_core.vec(squint_core.lazy((function* () {
for (let G__7 of squint_core.iterable(squint_core.range(lo_5, (hi_6 + 1)))) {
const d_8 = G__7;
for (let G__9 of squint_core.iterable([-1, 0, 1])) {
const a_10 = G__9;
if ((((a_10 === 0)) || ((squint_core.get(g, "K").ficta(d_8) === a_10)))) {
yield tonal.codeOf3(d_8, a_10);}
}
}
return null;

})));

};
var line_weights = squint_core.assoc(soft.defaultWeights(), "alternation", 0);
var quality = function (l, h) {
const G__14_1 = mod((h - l), 7);
switch (G__14_1) {case 0:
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
const weak_2 = weak_QMARK_(t);
if (squint_core.truth_(((squint_core.truth_(weak_2)) ? ((U[(t - 1)] === c)) : (weak_2)))) {
return ({})} else {
const weights_3 = (() => {
const or_4_5 = squint_core.get(style, "weights");
if (squint_core.truth_(or_4_5)) {
return or_4_5} else {
return ({})};

})();
const v_6 = between(g, units_1[t], c);
const discord_7 = squint_core.not(squint_core.get(v_6, "consonant"));
const minor_8 = (((((t === (N - 1))) && ((((squint_core.get(v_6, "cls") === 2)) && ((mod(squint_core.get(v_6, "semis"), 12) === 3)))))) ? (squint_core.get(weights_3, "minor-third-at-the-end", 0)) : (0));
const after_9 = ((squint_core.truth_(((squint_core.truth_(weak_2)) ? ((() => {
const and_10_11 = squint_core.get(v_6, "perfect");
if (squint_core.truth_(and_10_11)) {
return squint_core.not(squint_core.get(between(g, units_1[(t - 1)], U[(t - 1)]), "consonant"))} else {
return and_10_11};

})()) : (weak_2)))) ? (squint_core.get(weights_3, "imperfect-after-discord", 0)) : (0));
const ds_12 = U.map((function (x) {
return D(x);

}));
const ctx_13 = ({"N": 7, "strong": (function (u) {
return squint_core.not(weak_QMARK_(u));

}), "quality": quality, "lowerFirst": (((g.place === "above")) ? ((function (x, y) {
return [y, x];

})) : ((function (x, y) {
return [x, y];

}))), "dissonant": (function () {
return discord_7;

}), "suspension": ((squint_core.not(weak_2)) && (discord_7))});
return Object.assign(({}), (((minor_8 === 0)) ? (null) : (({"minor-third-at-the-end": minor_8}))), (((after_9 === 0)) ? (null) : (({"imperfect-after-discord": after_9}))), soft.melodicParts(ds_12, D(c), line_weights), soft.verticalParts(units_1.slice(0, t).map((function (x) {
return D(x);

})), ds_12, D(units_1[t]), D(c), ctx_13, line_weights), ((squint_core.truth_(weak_2)) ? (({"inside-the-bar": 2})) : (null)));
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
const bass_13 = STRONG.map((function (t) {
return lo_11[t];

}));
const and_14_15 = bass_13.every((function (c, i) {
if ((i === 0)) {
return true} else {
return (1 === Math.abs((D(c) - D(bass_13[(i - 1)]))))};

}));
if (squint_core.truth_(and_14_15)) {
return squint_core.every_QMARK_((function (i) {
const t_16 = squint_core.nth(STRONG, i);
const v_17 = vertical(K_8, squint_core.nth(lo_11, t_16), squint_core.nth(hi_12, t_16));
const cls_18 = ((squint_core.truth_((() => {
const or_19_20 = squint_core.get(v_17, "consonant");
if (squint_core.truth_(or_19_20)) {
return or_19_20} else {
return (t_16 === (N - 1))};

})())) ? (squint_core.get(v_17, "cls")) : (squint_core.get(vertical(K_8, squint_core.nth(lo_11, (t_16 + 1)), squint_core.nth(hi_12, (t_16 + 1))), "cls")));
if ((cls_18 === 0)) {
return true} else {
return in_chord_QMARK_(octave_chord(K_8, bass_13, i), cls_18)};

}), [0, 1, 2, 3])} else {
return and_14_15};

};
var factsOf = function (g, U) {
const units_1 = g.units;
const V_2 = STRONG.map((function (t) {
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
const go_2 = (function go (cost) {
const t_3 = U_1.length;
if ((t_3 === N)) {
return found(U_1, cost)} else {
const pin_4 = fixed[t_3];
const pinned_5 = !(pin_4 == null);
for (let G__6 of squint_core.iterable(((pinned_5) ? ([pin_4]) : (codes)))) {
const c_7 = G__6;
if (squint_core.truth_((() => {
const or_8_9 = ((squint_core.truth_(free)) ? (pinned_5) : (free));
if (squint_core.truth_(or_8_9)) {
return or_8_9} else {
return (judge(U_1, t_3, c_7) == null)};

})())) {
const cost_10 = (cost + sum(costParts(g, U_1, t_3, c_7, style)));
U_1.push(c_7);
go(cost_10);
U_1.pop()}
}
return null;
};

});
return go_2(0);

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

export { factsOf, judges, STRONG, lines, sum, vertical, candidates, tie, name, MODES, givenOf, LETTERS, plain, mod, between, N, midi, A, RULE_SETS, D, codeOf, costParts }

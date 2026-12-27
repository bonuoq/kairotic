// SPDX-License-Identifier: MPL-2.0
// GENERATED from engine/cadences.cljc by Squint 0.16.220 (tools/compile.mjs): do not edit; edit the .cljc and compile again.
import * as squint_core from './squint-core.mjs';
import * as core from './core.mjs';
import * as t from './tonal.mjs';
import * as topoi from './topoi.mjs';
var types = [({"id": "authentic", "doc": "V → I, the bass falling a 5th or rising a 4th.", "penult": ["sol"], "final": "I", "figures": ["plain", "seven", "sus43", "sixfour"]}), ({"id": "authentic-6", "doc": "V6, V4/3 or vii° → I, the bass moving by step onto the tonic.", "penult": ["ti", "re"], "final": "I", "figures": ["plain"]}), ({"id": "plagal", "doc": "IV or IV6 → I.", "penult": ["fa", "la"], "final": "I", "figures": ["plain"]}), ({"id": "half", "doc": "Any chord → V, the phrase left open on the dominant (from a 6/4 on the same bass too); the V may hold a 4–3 (do falling to ti in an inner voice).", "penult": ["do", "ra", "re", "me", "mi", "fa", "fi", "sol", "la", "te", "ti"], "final": "V", "figures": ["plain", "sus43"]}), ({"id": "phrygian", "doc": "iv6 → V in minor, the bass falling a semitone onto the dominant.", "penult": ["le"], "final": "V", "figures": ["plain"], "modes": (new Set (["minor"]))}), ({"id": "deceptive", "doc": "V → vi, the bass rising a step where the tonic was expected.", "penult": ["sol"], "final": "vi", "figures": ["plain", "seven", "sus43", "sixfour"]})];
var type_ids = squint_core.mapv("id", types);
var figures = ({"plain": "the V as it is", "seven": "the V with its 7th", "sus43": "the V's first quarter with a 4th that falls to the 3rd (the tonic held over the bass's 5th)", "sixfour": "the V's first quarter as a 6/4 (the tonic's 3rd and root over the bass's 5th), then 5/3"});
var final_chord = function (ty, m) {
const G__18_1 = squint_core.get(ty, "final");
switch (G__18_1) {case "I":
if ((m === "minor")) {
return "i"} else {
return "I"};

break;
case "V":
return "V";

break;
case "vi":
if ((m === "minor")) {
return "VI"} else {
return "vi"};

break;
default:
throw (new Error(`${"No matching clause: "}${G__18_1??''}`))};

};
var final_tones = function (ty, m) {
if ((((m === "minor")) && ((squint_core.get(ty, "final") === "I")))) {
return (new Set (["do", "me", "mi", "sol"]))} else {
return t.chord(m, final_chord(ty, m))};

};
var penult_chords = function (ty, m, p) {
const G__19_1 = squint_core.get(ty, "id");
switch (G__19_1) {case "authentic":
return ["V"];

break;
case "deceptive":
return ["V"];

break;
case "authentic-6":
return squint_core.filterv((function (_PERCENT_1) {
return squint_core.contains_QMARK_((new Set (["V", "vii"])), _PERCENT_1);

}), t.chords_over(m, p));

break;
case "plagal":
return squint_core.filterv((function (_PERCENT_1) {
return squint_core.contains_QMARK_((new Set (["IV", "iv", "ii"])), _PERCENT_1);

}), t.chords_over(m, p));

break;
case "phrygian":
return ["iv"];

break;
default:
return squint_core.filterv((function (_PERCENT_1) {
return !(_PERCENT_1 === "V");

}), t.chords_over(m, p))};

};
var v_at = function (bass) {
if ((squint_core.nth(bass, 1) === "sol")) {
if ((squint_core.nth(bass, 0) === "sol")) {
return 0} else {
return 1};
};

};
var plainest = /* @__PURE__ */ (() => {
let f20_1 = null;
const impl23_2 = (function (m, b) {
return plainest(m, b, null);

});
const impl24_3 = (function (m, b, s) {
const plain_4 = (((m === "minor")) ? (["i", "iv", "V", "VI", "ii", "III", "VII", "V/V", "I", "IV", "vii", "vi", "iii"]) : (["I", "IV", "V", "ii", "vi", "V/V", "iii", "vii", "i", "iv", "VI", "III", "VII"]));
const score_5 = (function (ch) {
const k_6 = plain_4.indexOf(ch);
const iv_7 = t.interval(squint_core.get(t.roots, ch), b);
if ((k_6 < 0)) {
return null} else {
if ((iv_7 === 0)) {
return k_6} else {
if (squint_core.contains_QMARK_((new Set ([3, 4])), iv_7)) {
return (k_6 + 0.5)} else {
return null}}};

});
const all_8 = squint_core.filter(score_5, t.chords_over(m, b));
const holds_9 = ((!(s == null)) ? (squint_core.filter((function (_PERCENT_1) {
return squint_core.contains_QMARK_(t.chord(m, _PERCENT_1), s);

}), all_8)) : ([]));
return squint_core.first(squint_core.sort_by(score_5, ((squint_core.truth_(squint_core.seq(holds_9))) ? (holds_9) : (all_8))));

});
f20_1 = (function (...args21) {
const self25_10 = this;
const G__26_11 = args21.length;
switch (G__26_11) {case 2:
return impl23_2.call(self25_10, args21[0], args21[1]);

break;
case 3:
return impl24_3.call(self25_10, args21[0], args21[1], args21[2]);

break;
default:
throw (new Error(`${"Invalid arity: "}${args21.length??''}`))};

});
return f20_1;

})();
var cadence_chords = function (c) {
const m_4 = squint_core.get(squint_core.get(c, "key"), "mode");
const vec___1_5 = squint_core.get(c, "bass");
const __6 = squint_core.nth(vec___1_5, 0, null);
const p_7 = squint_core.nth(vec___1_5, 1, null);
const __8 = squint_core.nth(vec___1_5, 2, null);
const ty_9 = squint_core.first(squint_core.filter((function (_PERCENT_1) {
return (squint_core.get(_PERCENT_1, "id") === squint_core.get(c, "type"));

}), types));
const long_QMARK__10 = (v_at(squint_core.get(c, "bass")) === 0);
const fig_11 = squint_core.get(c, "figure");
const v_12 = ({"name": "V", "seventh": (fig_11 === "seven"), "figure": fig_11});
const penult_13 = (() => {
const G__27_14 = squint_core.get(c, "type");
switch (G__27_14) {case "authentic":
return v_12;

break;
case "deceptive":
return v_12;

break;
case "authentic-6":
return ({"name": "V", "seventh": (p_7 === "re")});

break;
case "plagal":
return ({"name": (((((m_4 === "minor")) && ((p_7 === "fa")))) ? ("iv") : ("IV")), "seventh": false});

break;
case "phrygian":
return ({"name": "iv", "seventh": false});

break;
default:
if (squint_core.truth_(squint_core.get(c, "penult-fig"))) {
return ({"name": "V", "seventh": false, "figure": (() => {
const G__28_16 = squint_core.get(c, "penult-fig");
switch (G__28_16) {case "V6/4":
return "sixfour";

break;
case "V4":
return "sus43";

break;
default:
return "plain"};

})()})} else {
return ({"name": (() => {
const or_18_19 = squint_core.get(c, "penult");
if (squint_core.truth_(or_18_19)) {
return or_18_19} else {
return plainest(m_4, p_7)};

})(), "seventh": false})}};

})();
return [((squint_core.truth_(((long_QMARK__10) ? (squint_core.contains_QMARK_((new Set (["sus43", "sixfour"])), fig_11)) : (long_QMARK__10)))) ? (v_12) : (({"name": squint_core.get(squint_core.get(c, "ante"), "chord"), "seventh": squint_core.get(squint_core.get(c, "ante"), "seventh")}))), penult_13, (() => {
const G__29_20 = ({"name": final_chord(ty_9, m_4), "seventh": false});
if ((((squint_core.get(c, "type") === "half")) && ((fig_11 === "sus43")))) {
return ({...G__29_20,["figure"]:"sus43"})} else {
return G__29_20};

})()];

};
var figured_bass = function (c) {
const m_4 = squint_core.get(squint_core.get(c, "key"), "mode");
const vec___1_5 = squint_core.get(c, "bass");
const __6 = squint_core.nth(vec___1_5, 0, null);
const p_7 = squint_core.nth(vec___1_5, 1, null);
const f_8 = squint_core.nth(vec___1_5, 2, null);
const ty_9 = squint_core.first(squint_core.filter((function (_PERCENT_1) {
return (squint_core.get(_PERCENT_1, "id") === squint_core.get(c, "type"));

}), types));
const over_10 = (function (b) {
const pick_11 = (() => {
const or_12_13 = squint_core.get(c, "penult");
if (squint_core.truth_(or_12_13)) {
return or_12_13} else {
return plainest(m_4, b)};

})();
if (squint_core.truth_(pick_11)) {
return t.figured(m_4, pick_11, false, b)} else {
return squint_core.name(b)};

});
const long_QMARK__14 = (v_at(squint_core.get(c, "bass")) === 0);
const penult_15 = (() => {
const G__30_16 = squint_core.get(c, "type");
switch (G__30_16) {case "authentic":
const G__31_18 = squint_core.get(c, "figure");
switch (G__31_18) {case "seven":
return "V7";

break;
case "sus43":
if (long_QMARK__14) {
return "5/3"} else {
return "V4–3"};

break;
case "sixfour":
if (long_QMARK__14) {
return "5/3"} else {
return "V6/4–5/3"};

break;
default:
return "V"};

break;
case "deceptive":
const G__32_20 = squint_core.get(c, "figure");
switch (G__32_20) {case "seven":
return "V7";

break;
case "sus43":
if (long_QMARK__14) {
return "5/3"} else {
return "V4–3"};

break;
case "sixfour":
if (long_QMARK__14) {
return "5/3"} else {
return "V6/4–5/3"};

break;
default:
return "V"};

break;
case "authentic-6":
return t.figured(m_4, "V", (p_7 === "re"), p_7);

break;
case "plagal":
return t.figured(m_4, (((((m_4 === "minor")) && ((p_7 === "fa")))) ? ("iv") : ("IV")), false, p_7);

break;
case "phrygian":
return t.figured(m_4, "iv", false, p_7);

break;
default:
const or_22_23 = squint_core.get(c, "penult-fig");
if (squint_core.truth_(or_22_23)) {
return or_22_23} else {
return over_10(p_7)};
};

})();
return [((squint_core.truth_(((long_QMARK__14) ? ((squint_core.get(c, "figure") === "sus43")) : (long_QMARK__14)))) ? ("V4") : (((squint_core.truth_(((long_QMARK__14) ? ((squint_core.get(c, "figure") === "sixfour")) : (long_QMARK__14)))) ? ("V6/4") : (squint_core.get(squint_core.get(c, "ante"), "figured"))))), penult_15, (((((squint_core.get(c, "type") === "half")) && ((squint_core.get(c, "figure") === "sus43")))) ? ("V4–3") : (t.figured(m_4, final_chord(ty_9, m_4), false, f_8)))];

};
var figure_allowed_QMARK_ = function (ty, fig, ante) {
const and_1_2 = squint_core.some((function (_PERCENT_1) {
return (_PERCENT_1 === fig);

}), squint_core.get(ty, "figures"));
if (squint_core.truth_(and_1_2)) {
if (!(fig === "sixfour")) {
return true} else {
return (ante === "sol")}} else {
return and_1_2};

};
var formula_of = function (ty, fig, bass, ach, sev) {
return topoi.topos_of("cadence", topoi.cadence_facts(ty, fig, bass, ach, sev));

};
var ante_chords = function (m, a, p) {
if ((((a === "sol")) && ((p === "sol")))) {
return [["V", false]]} else {
return squint_core.vec(squint_core.lazy((function* () {
for (let G__1 of squint_core.iterable(t.chords_over(m, a))) {
const ch_2 = G__1;
for (let G__3 of squint_core.iterable([false, true])) {
const sev_4 = G__3;
if (((squint_core.not(sev_4)) || (!(squint_core.get(squint_core.get(t.sevenths, m), ch_2) == null)))) {
yield [ch_2, sev_4];}
}
}
return null;

})))};

};
var candidates = function (home, soprano) {
const memo_1 = (new Map());
const once_2 = (function (id, f) {
if (squint_core.truth_(memo_1.has(id))) {
return memo_1.get(id)} else {
const v_3 = f();
memo_1.set(id, v_3);
return v_3;
};

});
return squint_core.vec(squint_core.lazy((function* () {
for (let G__4 of squint_core.iterable(squint_core.range((repeats(soprano) + 1)))) {
const hold_5 = G__4;
for (let G__6 of squint_core.iterable(t.neighbours(home))) {
const vec___7_10 = G__6;
const rel_11 = squint_core.nth(vec___7_10, 0, null);
const k_12 = squint_core.nth(vec___7_10, 1, null);
for (let G__13 of squint_core.iterable(types)) {
const ty_14 = G__13;
if ((((squint_core.get(ty_14, "modes") == null)) || (squint_core.contains_QMARK_(squint_core.get(ty_14, "modes"), squint_core.get(k_12, "mode"))))) {
for (let G__15 of squint_core.iterable(squint_core.get(ty_14, "penult"))) {
const p_16 = G__15;
for (let G__17 of squint_core.iterable(t.chromatic)) {
const a_18 = G__17;
for (let G__19 of squint_core.iterable(squint_core.get(ty_14, "figures"))) {
const fig_20 = G__19;
if (squint_core.truth_(figure_allowed_QMARK_(ty_14, fig_20, a_18))) {
const m_21 = squint_core.get(k_12, "mode");
const f_22 = (yield* (function* () {
const G__33_23 = squint_core.get(ty_14, "final");
switch (G__33_23) {case "I":
return "do";

break;
case "V":
return "sol";

break;
case "vi":
if ((m_21 === "minor")) {
return "le"} else {
return "la"};

break;
default:
throw (new Error(`${"No matching clause: "}${G__33_23??''}`))};

})());
const acs_25 = once_2(`${m_21??''}${a_18??''}${p_16??''}`, (function () {
const x_26 = ante_chords(m_21, a_18, p_16);
if (squint_core.truth_(squint_core.seq(x_26))) {
return x_26} else {
return [[null, false]]};

}));
for (let G__27 of squint_core.iterable(acs_25)) {
const vec___28_31 = G__27;
const ach_32 = squint_core.nth(vec___28_31, 0, null);
const sev_33 = squint_core.nth(vec___28_31, 1, null);
const fig_ante_34 = ((!(ach_32 == null)) ? (once_2(`${m_21??''}${ach_32??''}${sev_33??''}${a_18??''}`, (function () {
return t.figured(m_21, ach_32, sev_33, a_18);

}))) : ("–"));
const bass_35 = [a_18, p_16, f_22];
const fm_36 = formula_of(squint_core.get(ty_14, "id"), fig_20, bass_35, ach_32, sev_33);
yield ({"figure": fig_20, "key": k_12, "bass": bass_35, "ante": ({"chord": ach_32, "seventh": sev_33, "figured": fig_ante_34}), "hold": hold_5, "type": squint_core.get(ty_14, "id"), "spelled": once_2(`sp${squint_core.get(k_12, "name")??''}${a_18??''}${p_16??''}${f_22??''}`, (function () {
return squint_core.mapv((function (_PERCENT_1) {
return t.fifths_name((squint_core.get(k_12, "tonic") + squint_core.get(t.syllables, _PERCENT_1)));

}), bass_35);

})), "demands": squint_core.mapv("why", squint_core.get(squint_core.get(topoi.by_id, fm_36), "asks")), "abs": once_2(`${squint_core.get(k_12, "name")??''}${a_18??''}${p_16??''}${f_22??''}`, (function () {
return squint_core.mapv((function (_PERCENT_1) {
return t.pc((t.semis(_PERCENT_1) + t.tonic_pc(k_12)));

}), bass_35);

})), "id": `${squint_core.get(k_12, "name")??''}${"|"}${squint_core.name(squint_core.get(ty_14, "id"))}${"|"}${fig_ante_34??''}${" "}${squint_core.name(a_18)}${","}${squint_core.name(p_16)}${","}${squint_core.name(f_22)}${"|"}${squint_core.name(fig_20)}${(((hold_5 > 0)) ? (`${"|held "}${hold_5??''}`) : (""))??''}`, "penult-fig": (((((p_16 === "sol")) && ((f_22 === "sol")))) ? ((yield* (function* () {
const G__34_37 = t.deg(k_12, squint_core.nth(window(soprano, hold_5), 1));
switch (G__34_37) {case "mi":
return "V6/4";

break;
case "me":
return "V6/4";

break;
case "do":
return "V4";

break;
default:
return "V"};

})())) : (null)), "formula": fm_36, "chords": [((!(ach_32 == null)) ? ([ach_32]) : ([])), once_2(`${m_21??''}${squint_core.get(ty_14, "id")??''}${p_16??''}`, (function () {
return penult_chords(ty_14, m_21, p_16);

})), [final_chord(ty_14, m_21)]], "penult": once_2(`pen${hold_5??''}${squint_core.get(k_12, "name")??''}${p_16??''}`, (function () {
return plainest(m_21, p_16, t.deg(k_12, squint_core.nth(window(soprano, hold_5), 1)));

})), "relation": rel_11});
}}
}
}
}}
}
}
}
return null;

})));

};
var type_of = function (id) {
return squint_core.first(squint_core.filter((function (_PERCENT_1) {
return (squint_core.get(_PERCENT_1, "id") === id);

}), types));

};
var figure_of = function (satb, k) {
const bass_1 = squint_core.mapv((function (_PERCENT_1) {
return t.deg(k, squint_core.nth(_PERCENT_1, 3));

}), satb);
const at_2 = v_at(bass_1);
if ((at_2 == null)) {
if ((((squint_core.nth(bass_1, 2) === "sol")) && (squint_core.contains_QMARK_(squint_core.set(squint_core.map((function (_PERCENT_1) {
return t.deg(k, _PERCENT_1);

}), squint_core.subvec(squint_core.nth(satb, 2), 0, 3))), "do")))) {
return "sus43"} else {
return "plain"}} else {
const upper_3 = (function (q) {
return squint_core.set(squint_core.map((function (_PERCENT_1) {
return t.deg(k, _PERCENT_1);

}), squint_core.subvec(squint_core.nth(satb, q), 0, 3)));

});
const u_4 = upper_3(at_2);
if (((squint_core.contains_QMARK_(u_4, "do")) && ((((at_2 === 0)) && (((squint_core.contains_QMARK_(u_4, "me")) || (squint_core.contains_QMARK_(u_4, "mi")))))))) {
return "sixfour"} else {
if (squint_core.contains_QMARK_(u_4, "do")) {
return "sus43"} else {
if (squint_core.contains_QMARK_(upper_3(1), "fa")) {
return "seven"} else {
return "plain"}}};
};

};
var repeats = function (soprano) {
const n_1 = squint_core.count(soprano);
let k_2 = 0;
while(true){
if ((((k_2 < 2)) && (((((n_1 - k_2) > 3)) && ((squint_core.nth(soprano, (n_1 - 1 - k_2)) === squint_core.nth(soprano, (n_1 - 2 - k_2)))))))) {
let G__3 = (k_2 + 1);
k_2 = G__3;
continue;
} else {
return k_2};
;break;
}
;

};
var window = function (xs, hold) {
const n_1 = squint_core.count(xs);
return squint_core.subvec(squint_core.vec(xs), (n_1 - 3 - hold), (n_1 - hold));

};
var ante_matches_QMARK_ = function (c, q) {
const map___1_3 = squint_core.get(c, "ante");
const map___1_4 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___1_3))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___1_3))) ? (map___1_3) : (squint_core.seq_to_map_for_destructuring(map___1_3)))) : (map___1_3));
const chord_5 = squint_core.get(map___1_4, "chord");
const seventh_6 = squint_core.get(map___1_4, "seventh");
const m_7 = squint_core.get(squint_core.get(c, "key"), "mode");
if ((chord_5 == null)) {
return true} else {
if ((((chord_5 === "V")) && ((((squint_core.nth(squint_core.get(c, "bass"), 1) === "sol")) && ((squint_core.nth(squint_core.get(c, "bass"), 0) === "sol")))))) {
return true} else {
const up_8 = squint_core.map((function (_PERCENT_1) {
return t.deg(squint_core.get(c, "key"), _PERCENT_1);

}), squint_core.subvec(q, 0, 3));
const sev_9 = squint_core.get(squint_core.get(t.sevenths, m_7), chord_5);
const tones_10 = ((squint_core.truth_(seventh_6)) ? (t.seventh(m_7, chord_5)) : (t.chord(m_7, chord_5)));
const out_11 = squint_core.count(squint_core.remove((function (_PERCENT_1) {
return squint_core.contains_QMARK_(tones_10, _PERCENT_1);

}), up_8));
if ((out_11 <= 1)) {
return (squint_core.boolean$(squint_core.some((function (_PERCENT_1) {
return (_PERCENT_1 === sev_9);

}), up_8)) === squint_core.boolean$(seventh_6))} else {
return false};
}};

};
var matches_QMARK_ = function (c, satb) {
const k_1 = squint_core.get(c, "key");
const ty_2 = type_of(squint_core.get(c, "type"));
const hold_3 = (() => {
const or_4_5 = squint_core.get(c, "hold");
if (squint_core.truth_(or_4_5)) {
return or_4_5} else {
return 0};

})();
const w_6 = window(satb, hold_3);
const tail_7 = squint_core.subvec(squint_core.vec(satb), (squint_core.count(satb) - 1 - hold_3));
const tones_8 = final_tones(ty_2, squint_core.get(k_1, "mode"));
if (squint_core.every_QMARK_(squint_core.true_QMARK_, squint_core.map((function (q, b) {
return (t.pc(squint_core.nth(q, 3)) === b);

}), w_6, squint_core.get(c, "abs")))) {
if (squint_core.every_QMARK_((function (i) {
const q_9 = squint_core.nth(tail_7, i);
const ok_10 = (((i === 0)) ? ((function (v, x) {
if (squint_core.contains_QMARK_(tones_8, x)) {
return true} else {
if ((((v === 1)) || ((v === 2)))) {
return squint_core.contains_QMARK_((((squint_core.get(ty_2, "final") === "V")) ? ((new Set (["do", "la"]))) : ((new Set (["fa", "re"])))), x)} else {
return false}};

})) : ((function (_, x) {
return squint_core.contains_QMARK_(tones_8, x);

})));
if ((t.pc(squint_core.nth(q_9, 3)) === squint_core.nth(squint_core.get(c, "abs"), 2))) {
return squint_core.every_QMARK_(squint_core.true_QMARK_, squint_core.map_indexed((function (v, n) {
return ok_10(v, t.deg(k_1, n));

}), q_9))} else {
return false};

}), squint_core.range(squint_core.count(tail_7)))) {
if ((() => {
const f_11 = figure_of(w_6, k_1);
return ((((((f_11 === "sus43")) && ((((v_at(squint_core.mapv((function (_PERCENT_1) {
return t.deg(k_1, squint_core.nth(_PERCENT_1, 3));

}), w_6)) == null)) && (!(squint_core.get(c, "type") === "half")))))) ? ("plain") : (f_11)) === squint_core.get(c, "figure"));

})()) {
return ante_matches_QMARK_(c, squint_core.nth(w_6, 0))} else {
return false}} else {
return false}} else {
return false};

};
var position = function (i, n) {
if ((i === (n - 1))) {
return "last"} else {
if ((i === 0)) {
return "first"} else {
if ((i === (n - 2))) {
return "penultimate"} else {
return "middle"}}};

};
var per_place = function (ctx, place, tag, k, f) {
const temp__23135__auto___1 = squint_core.get(squint_core.get(ctx, "given"), "memo");
if (squint_core.truth_(temp__23135__auto___1)) {
const memo_2 = temp__23135__auto___1;
const m_3 = (() => {
const or_4_5 = memo_2.get(place);
if (squint_core.truth_(or_4_5)) {
return or_4_5} else {
const m_6 = (new Map());
memo_2.set(place, m_6);
return m_6;
};

})();
const id_7 = `${tag??''}${"|"}${squint_core.get(k, "name")??''}`;
if (squint_core.truth_(m_3.has(id_7))) {
return m_3.get(id_7)} else {
const v_8 = f();
m_3.set(id_7, v_8);
return v_8;
};
} else {
return f()};

};
var sop = function (ctx, c) {
const h_1 = (() => {
const or_2_3 = squint_core.get(c, "hold");
if (squint_core.truth_(or_2_3)) {
return or_2_3} else {
return 0};

})();
return per_place(ctx, squint_core.get(ctx, "place"), `sop${h_1??''}`, squint_core.get(c, "key"), (function () {
return squint_core.mapv((function (_PERCENT_1) {
return t.deg(squint_core.get(c, "key"), _PERCENT_1);

}), window(squint_core.get(squint_core.get(ctx, "place"), "soprano"), h_1));

}));

};
var penult_tones = function (c) {
const m_1 = squint_core.get(squint_core.get(c, "key"), "mode");
const base_2 = squint_core.reduce((function (s, ch) {
return squint_core.into(s, t.seventh(m_1, ch));

}), (new Set ([])), squint_core.nth(squint_core.get(c, "chords"), 1));
const G__35_3 = base_2;
const G__35_4 = (((((squint_core.get(c, "figure") === "seven")) && (!(v_at(squint_core.get(c, "bass")) == null)))) ? (squint_core.conj(G__35_3, "fa")) : (G__35_3));
if ((((squint_core.get(c, "figure") === "sus43")) && ((v_at(squint_core.get(c, "bass")) === 1)))) {
return squint_core.conj(G__35_4, "do")} else {
return G__35_4};

};
var sound_key = function (ctx, c) {
const vec___1_4 = sop(ctx, c);
const __5 = squint_core.nth(vec___1_4, 0, null);
const s1_6 = squint_core.nth(vec___1_4, 1, null);
const s2_7 = squint_core.nth(vec___1_4, 2, null);
return `${squint_core.get(squint_core.get(c, "key"), "mode")??''}${"|"}${squint_core.name(squint_core.get(c, "type"))}${"|"}${squint_core.mapv(squint_core.name, squint_core.get(c, "bass")).join(",")??''}${"|"}${squint_core.name(s1_6)}${","}${squint_core.name(s2_7)}${"|"}${(() => {
const or_8_9 = squint_core.get(c, "hold");
if (squint_core.truth_(or_8_9)) {
return or_8_9} else {
return 0};

})()??''}`;

};
var heard_kept = (new WeakMap());
var heard_keys = function (ctx, c) {
const or_1_2 = heard_kept.get(c);
if (squint_core.truth_(or_1_2)) {
return or_1_2} else {
const k_3 = sound_key(ctx, c);
const v_4 = [k_3, `${k_3??''}${"|"}${figured_bass(c).join(" ")??''}`];
heard_kept.set(c, v_4);
return v_4;
};

};
var heard = ({"id": "cadence/heard", "kind": "hard", "doc": "What the musician heard and marked as not serving: a cadence that sounds like it (the same sound-key: mode, type, bass, the soprano's last two notes) is no longer proposed where the mark holds (its phrase, or with ⇧ every phrase), with the reason given. A mark made while hearing the figures' voice holds only for the same figures (sound-key, then | and the three figures); one made for its phrase only is keyed by the phrase's id and @.", "fn": (function (ctx, c) {
const temp__23171__auto___1 = squint_core.not_empty(squint_core.get(squint_core.get(ctx, "given"), "heard"));
if (squint_core.truth_(temp__23171__auto___1)) {
const m_2 = temp__23171__auto___1;
const vec___3_6 = heard_keys(ctx, c);
const k_7 = squint_core.nth(vec___3_6, 0, null);
const kf_8 = squint_core.nth(vec___3_6, 1, null);
const here_9 = `${squint_core.get(squint_core.get(ctx, "place"), "id")??''}${"@"}`;
const temp__23171__auto___10 = (() => {
const or_11_12 = squint_core.get(m_2, k_7);
if (squint_core.truth_(or_11_12)) {
return or_11_12} else {
const or_13_14 = squint_core.get(m_2, kf_8);
if (squint_core.truth_(or_13_14)) {
return or_13_14} else {
const or_15_16 = squint_core.get(m_2, `${here_9}${k_7??''}`);
if (squint_core.truth_(or_15_16)) {
return or_15_16} else {
return squint_core.get(m_2, `${here_9}${kf_8??''}`)};
};
};

})();
if (squint_core.truth_(temp__23171__auto___10)) {
const why_17 = temp__23171__auto___10;
return ({"why": `${"marked as not serving: "}${why_17??''}`});
};
};

})});
var second_eighth = function (place, q) {
const ns_1 = squint_core.filterv((function (n) {
if ((squint_core.nth(n, 0) >= q)) {
return (squint_core.nth(n, 0) < (q + 1))} else {
return false};

}), (() => {
const or_2_3 = squint_core.get(squint_core.get(place, "lines"), "soprano");
if (squint_core.truth_(or_2_3)) {
return or_2_3} else {
return []};

})());
if ((((2 === squint_core.count(ns_1))) && ((((squint_core.nth(squint_core.nth(ns_1, 0), 0) === q)) && ((squint_core.nth(squint_core.nth(ns_1, 0), 2) === 0.5)))))) {
return squint_core.nth(squint_core.nth(ns_1, 1), 1);
};

};
var passing_in_quarter_QMARK_ = function (ctx, c, tones) {
const place_1 = squint_core.get(ctx, "place");
const h_2 = (() => {
const or_3_4 = squint_core.get(c, "hold");
if (squint_core.truth_(or_3_4)) {
return or_3_4} else {
return 0};

})();
const raw_5 = squint_core.get(place_1, "soprano");
const q_6 = (squint_core.count(raw_5) - 2 - h_2);
const e_7 = (((q_6 >= 0)) ? (second_eighth(place_1, q_6)) : (null));
if (!(e_7 == null)) {
const and_8_9 = ((1 <= Math.abs((e_7 - squint_core.nth(raw_5, q_6)))) && (Math.abs((e_7 - squint_core.nth(raw_5, q_6))) <= 2));
if (squint_core.truth_(and_8_9)) {
return squint_core.contains_QMARK_(tones, t.deg(squint_core.get(c, "key"), e_7))} else {
return and_8_9};
} else {
return false};

};
var hard_rules = [heard, ({"id": "cadence/soprano-on-final", "kind": "hard", "doc": "The soprano's last note is a tone of the last chord.", "fn": (function (ctx, c) {
const s_1 = squint_core.nth(sop(ctx, c), 2);
if (squint_core.contains_QMARK_(final_tones(type_of(squint_core.get(c, "type")), squint_core.get(squint_core.get(c, "key"), "mode")), s_1)) {
return null} else {
return ({"why": "the soprano's last note is not in the last chord"});
};

})}), ({"id": "cadence/soprano-on-penult", "kind": "hard", "doc": "The soprano's penultimate note is a tone of its chord, or the 7th or the 4th the figure asks for, or a passing eighth that moves by step, inside its quarter, to one of them.", "fn": (function (ctx, c) {
const tones_2 = penult_tones(c);
if (squint_core.truth_(((squint_core.contains_QMARK_(tones_2, squint_core.nth(sop(ctx, c), 1))) || (passing_in_quarter_QMARK_(ctx, c, tones_2))))) {
return null} else {
return ({"why": "the soprano's penultimate note is not in the chord under it"});
};

})}), ({"id": "cadence/outer-parallels", "kind": "hard", "doc": "No 5ths or octaves in a row between the soprano and the bass, from the antepenult to the penult or from the penult into the last chord.", "fn": (function (ctx, c) {
const s_6 = sop(ctx, c);
const b_7 = squint_core.get(c, "bass");
const par_8 = (function (i) {
const ia_9 = t.interval(squint_core.nth(b_7, i), squint_core.nth(s_6, i));
const ib_10 = t.interval(squint_core.nth(b_7, (i + 1)), squint_core.nth(s_6, (i + 1)));
if ((((ia_9 === ib_10)) && ((((((ia_9 === 0)) || ((ia_9 === 7)))) && (!squint_core._EQ_(squint_core.nth(b_7, i), squint_core.nth(b_7, (i + 1)))))))) {
if ((ia_9 === 0)) {
return "octaves"} else {
return "5ths"};
};

});
const vec___3_11 = (() => {
const or_14_15 = squint_core.some((function (i) {
const temp__23171__auto___12 = par_8(i);
if (squint_core.truth_(temp__23171__auto___12)) {
const w_13 = temp__23171__auto___12;
return [w_13, i];
};

}), [0, 1]);
if (squint_core.truth_(or_14_15)) {
return or_14_15} else {
return []};

})();
const w_16 = squint_core.nth(vec___3_11, 0, null);
const at_17 = squint_core.nth(vec___3_11, 1, null);
if (squint_core.truth_(w_16)) {
return ({"why": `${"parallel "}${w_16??''}${" between the soprano and the bass, "}${(((at_17 === 0)) ? ("antepenult to penult") : ("penult to last"))??''}`});
};

})}), ({"id": "cadence/sevenths", "kind": "hard", "doc": "A 7th the soprano sings in the cadence (IJzerman, ch. 4, 6 and 7): those of the V's family (a dominant 7th on any degree, a diminished or half-diminished 7th), when their chord goes where it leads, may come unprepared, as semiconsonances, but fall by step; any other is held from the note before and falls by step. A passing note (in and out by step, the same way) is neither.", "fn": (function (ctx, c) {
const m_21 = squint_core.get(squint_core.get(c, "key"), "mode");
const h_22 = (() => {
const or_23_24 = squint_core.get(c, "hold");
if (squint_core.truth_(or_23_24)) {
return or_23_24} else {
return 0};

})();
const raw_25 = squint_core.get(squint_core.get(ctx, "place"), "soprano");
const n_26 = squint_core.count(raw_25);
const at_27 = (n_26 - 3 - h_22);
const vec___18_28 = sop(ctx, c);
const s0_29 = squint_core.nth(vec___18_28, 0, null);
const s1_30 = squint_core.nth(vec___18_28, 1, null);
const s2_31 = squint_core.nth(vec___18_28, 2, null);
const falls_QMARK__32 = (function (a, b) {
return squint_core.contains_QMARK_((new Set ([1, 2])), t.interval(b, a));

});
const held_QMARK__33 = (function (i) {
if ((i > 0)) {
return (squint_core.nth(raw_25, (i - 1)) === squint_core.nth(raw_25, i))} else {
return false};

});
const sevenths_of_34 = (function (chs, x) {
if (squint_core.truth_(squint_core.some((function (_PERCENT_1) {
return squint_core.contains_QMARK_(t.chord(m_21, _PERCENT_1), x);

}), chs))) {
return []} else {
return squint_core.filterv((function (_PERCENT_1) {
return squint_core.contains_QMARK_(t.seventh(m_21, _PERCENT_1), x);

}), chs)};

});
const passing_QMARK__35 = (function (i) {
if ((i > 0)) {
if (((i + 1) < n_26)) {
const a_36 = (squint_core.nth(raw_25, i) - squint_core.nth(raw_25, (i - 1)));
const b_37 = (squint_core.nth(raw_25, (i + 1)) - squint_core.nth(raw_25, i));
const and_38_39 = ((1 <= Math.abs(a_36)) && (Math.abs(a_36) <= 2));
if (squint_core.truth_(and_38_39)) {
const and_40_41 = ((1 <= Math.abs(b_37)) && (Math.abs(b_37) <= 2));
if (squint_core.truth_(and_40_41)) {
return (Math.sign(a_36) === Math.sign(b_37))} else {
return and_40_41};
} else {
return and_38_39};
} else {
return false}} else {
return false};

});
const resolved_QMARK__42 = (function (ch, nexts) {
const to_43 = t.resolves_to(m_21, ch);
if (!(to_43 == null)) {
return squint_core.some((function (_PERCENT_1) {
return (t.root_semis(_PERCENT_1) === to_43);

}), nexts)} else {
return false};

});
const judge_44 = (function (ch, x, nxt, nexts, i, where) {
if ((ch == null)) {
return null} else {
if (squint_core.truth_(passing_QMARK__35(i))) {
return null} else {
if (squint_core.not(falls_QMARK__32(x, nxt))) {
return ({"why": `${"the soprano's 7th of "}${squint_core.name(ch)}${" "}${where??''}${" does not fall by step"}`})} else {
if (((!(ch === "V")) && (((squint_core.not(resolved_QMARK__42(ch, nexts))) && (squint_core.not(held_QMARK__33(i))))))) {
return ({"why": `${"the soprano's 7th of "}${squint_core.name(ch)}${" "}${where??''}${" is not prepared"}`})} else {
return null}}}};

});
const any_ok_45 = (function (chs, x, nxt, nexts, i, where) {
const js_46 = squint_core.mapv((function (_PERCENT_1) {
return judge_44(_PERCENT_1, x, nxt, nexts, i, where);

}), chs);
if (squint_core.truth_((() => {
const and_47_48 = squint_core.seq(js_46);
if (squint_core.truth_(and_47_48)) {
return squint_core.every_QMARK_(squint_core.some_QMARK_, js_46)} else {
return and_47_48};

})())) {
return squint_core.first(js_46);
};

});
const or_49_50 = any_ok_45(sevenths_of_34(squint_core.first(squint_core.get(c, "chords")), s0_29), s0_29, s1_30, squint_core.nth(squint_core.get(c, "chords"), 1), at_27, "before the cadence");
if (squint_core.truth_(or_49_50)) {
return or_49_50} else {
return any_ok_45((((((squint_core.get(c, "figure") === "seven")) && (((!(v_at(squint_core.get(c, "bass")) == null)) && ((s1_30 === "fa")))))) ? (["V"]) : (sevenths_of_34(squint_core.nth(squint_core.get(c, "chords"), 1), s1_30))), s1_30, s2_31, squint_core.nth(squint_core.get(c, "chords"), 2), (at_27 + 1), "on the penultimate")};

})}), ({"id": "cadence/last-in-tonic", "kind": "hard", "doc": "The chorale's last phrase closes in its own key, on its tonic (not in a church mode: a Phrygian chorale ends on its V; nor where the phrases given are a passage, not a whole piece: :passage in :given).", "fn": (function (ctx, c) {
if (((squint_core.not(squint_core.get(squint_core.get(ctx, "given"), "church"))) && (((squint_core.not(squint_core.get(squint_core.get(ctx, "given"), "passage"))) && ((((squint_core.get(ctx, "index") === (squint_core.count(squint_core.get(squint_core.get(ctx, "given"), "phrases")) - 1))) && (((!(squint_core.get(c, "relation") === "tonic")) || (!(squint_core.get(type_of(squint_core.get(c, "type")), "final") === "I")))))))))) {
return ({"why": "the last phrase does not close on the chorale's tonic"});
};

})})];
var counted_rules = [({"id": "cadence/key-by-position", "doc": "Which key a phrase closes in, by where it is in the chorale (first, middle, penultimate, last): by how it stands to the chorale's key (tonic, dominant, subdominant, relative, …), not by how far, so that the subdominant does not pass for as common as the dominant.", "table": "key-by-position", "context": (function (ctx, c) {
const home_1 = squint_core.get(squint_core.get(ctx, "given"), "key");
const p_2 = squint_core.name(position(squint_core.get(ctx, "index"), squint_core.count(squint_core.get(squint_core.get(ctx, "given"), "phrases"))));
const rel_3 = squint_core.name((() => {
const or_4_5 = t.relation(home_1, squint_core.get(c, "key"));
if (squint_core.truth_(or_4_5)) {
return or_4_5} else {
return "far"};

})());
return ({"row": `${squint_core.get(home_1, "mode")??''}${"|"}${p_2}`, "outcome": rel_3, "k": 9, "why": (function () {
return `${rel_3}${" key in the "}${p_2}${" phrase"}`;

})});

})}), ({"id": "cadence/type-by-soprano", "doc": "Which cadence goes under the soprano's last two notes, read in the cadence's key.", "table": "type-by-soprano", "context": (function (ctx, c) {
const vec___6_9 = sop(ctx, c);
const __10 = squint_core.nth(vec___6_9, 0, null);
const s1_11 = squint_core.nth(vec___6_9, 1, null);
const s2_12 = squint_core.nth(vec___6_9, 2, null);
return ({"row": `${squint_core.get(squint_core.get(c, "key"), "mode")??''}${"|"}${squint_core.name(s1_11)}${","}${squint_core.name(s2_12)}`, "outcome": squint_core.name(squint_core.get(c, "type")), "k": squint_core.count(types), "why": (function () {
return `${squint_core.name(squint_core.get(c, "type"))}${" under the soprano's "}${squint_core.name(s1_11)}${"–"}${squint_core.name(s2_12)}`;

})});

})}), ({"id": "cadence/approach", "doc": "The bass note before the cadence's two, by type, by the penultimate bass note and under which last two soprano notes (under mi–re, a half cadence's bass comes onto do from la, ti or do itself).", "table": "approach", "context": (function (ctx, c) {
const vec___13_19 = squint_core.get(c, "bass");
const a_20 = squint_core.nth(vec___13_19, 0, null);
const p_21 = squint_core.nth(vec___13_19, 1, null);
const vec___16_22 = sop(ctx, c);
const __23 = squint_core.nth(vec___16_22, 0, null);
const s1_24 = squint_core.nth(vec___16_22, 1, null);
const s2_25 = squint_core.nth(vec___16_22, 2, null);
return ({"row": `${squint_core.get(squint_core.get(c, "key"), "mode")??''}${"|"}${squint_core.name(squint_core.get(c, "type"))}${"|"}${squint_core.name(p_21)}${"|"}${squint_core.name(s1_24)}${","}${squint_core.name(s2_25)}`, "outcome": squint_core.name(a_20), "k": 12, "why": (function () {
return `${"the bass comes from "}${squint_core.name(a_20)}${" onto "}${squint_core.name(p_21)}${", under the soprano's "}${squint_core.name(s1_24)}${"–"}${squint_core.name(s2_25)}`;

})});

})}), ({"id": "cadence/approach-pair", "optional": true, "replaces": "cadence/approach", "doc": "Off by default; in place of approach when on. The bass's two notes before the cadence's last, together, under the soprano's three notes there: approach weighs the note before the penultimate once the penultimate is chosen, and nothing weighs the penultimate itself (so ii – I6 – V under fa–mi–re passes for as common as re before mi is). Held out (437 phrases): the engine's cadence one Bach writes at least twice there in 74.6 % (63.8 % with approach), never in Bach 24.7 % (35.0 %); Bach's own in the top 3 in 34.8 % (36.2 %), his median rank 6 (7).", "table": "approach-pair", "context": (function (ctx, c) {
const vec___26_32 = squint_core.get(c, "bass");
const a_33 = squint_core.nth(vec___26_32, 0, null);
const p_34 = squint_core.nth(vec___26_32, 1, null);
const vec___29_35 = sop(ctx, c);
const s0_36 = squint_core.nth(vec___29_35, 0, null);
const s1_37 = squint_core.nth(vec___29_35, 1, null);
const s2_38 = squint_core.nth(vec___29_35, 2, null);
return ({"row": `${squint_core.get(squint_core.get(c, "key"), "mode")??''}${"|"}${squint_core.name(squint_core.get(c, "type"))}${"|"}${squint_core.name(s0_36)}${","}${squint_core.name(s1_37)}${","}${squint_core.name(s2_38)}`, "outcome": `${squint_core.name(a_33)}${","}${squint_core.name(p_34)}`, "k": 40, "why": (function () {
return `${"the bass "}${squint_core.name(a_33)}${"–"}${squint_core.name(p_34)}${" under the soprano's "}${squint_core.name(s0_36)}${"–"}${squint_core.name(s1_37)}${"–"}${squint_core.name(s2_38)}`;

})});

})}), ({"id": "cadence/ante-chord", "doc": "The chord over the bass before the cadence's two (ii6/5, IV, I6…), by type and by the bass there.", "table": "ante-chord", "within": true, "context": (function (ctx, c) {
const vec___39_42 = squint_core.get(c, "bass");
const a_43 = squint_core.nth(vec___39_42, 0, null);
const p_44 = squint_core.nth(vec___39_42, 1, null);
return ({"row": `${squint_core.get(squint_core.get(c, "key"), "mode")??''}${"|"}${squint_core.name(squint_core.get(c, "type"))}${"|"}${squint_core.name(a_43)}${","}${squint_core.name(p_44)}`, "outcome": squint_core.get(squint_core.get(c, "ante"), "figured"), "k": 8, "why": (function () {
return `${squint_core.get(squint_core.get(c, "ante"), "figured")??''}${" over "}${squint_core.name(a_43)}${", before "}${squint_core.name(p_44)}`;

})});

})}), ({"id": "cadence/ante-chord-by-soprano", "optional": true, "replaces": "cadence/ante-chord", "tally": false, "doc": "Off by default; in place of ante-chord when on. The same table, but each chord costs against the commonest of the chords there that hold the soprano's note (V6/5, not V6, over ti under fa). Held out (437 phrases): Bach's cadence in the top 3 in 30.0 % (33.2 % with ante-chord), his median rank 12 (9); the engine's cadence one Bach writes at least twice there in 57.7 % (66.6 %).", "table": "ante-chord", "within": true, "context": (function (ctx, c) {
const vec___45_51 = squint_core.get(c, "bass");
const a_52 = squint_core.nth(vec___45_51, 0, null);
const p_53 = squint_core.nth(vec___45_51, 1, null);
const m_54 = squint_core.get(squint_core.get(c, "key"), "mode");
const vec___48_55 = sop(ctx, c);
const s0_56 = squint_core.nth(vec___48_55, 0, null);
const among_57 = ((!(squint_core.get(squint_core.get(c, "ante"), "chord") == null)) ? (squint_core.vec(squint_core.lazy((function* () {
for (let G__58 of squint_core.iterable(ante_chords(m_54, a_52, p_53))) {
const vec___59_62 = G__58;
const ch_63 = squint_core.nth(vec___59_62, 0, null);
const sev_64 = squint_core.nth(vec___59_62, 1, null);
if (((!(ch_63 == null)) && (squint_core.contains_QMARK_(((squint_core.truth_(sev_64)) ? (t.seventh(m_54, ch_63)) : (t.chord(m_54, ch_63))), s0_56)))) {
yield t.figured(m_54, ch_63, sev_64, a_52);}
}
return null;

})))) : (null));
return ({"row": `${m_54??''}${"|"}${squint_core.name(squint_core.get(c, "type"))}${"|"}${squint_core.name(a_52)}${","}${squint_core.name(p_53)}`, "outcome": squint_core.get(squint_core.get(c, "ante"), "figured"), "k": 8, "among": among_57, "why": (function () {
return `${squint_core.get(squint_core.get(c, "ante"), "figured")??''}${" over "}${squint_core.name(a_52)}${", before "}${squint_core.name(p_53)}${", among the chords that hold the soprano's "}${squint_core.name(s0_56)}`;

})});

})}), ({"id": "cadence/ante-chord-soprano-bass", "optional": true, "replaces": "cadence/ante-chord", "doc": "Off by default; in place of ante-chord when on. The chord over the bass before the cadence's two counted by soprano and bass together: by type, by the bass there and by the soprano's note over it. Held out (437 phrases): Bach's cadence in the top 3 in 33.4 % (33.2 % with ante-chord), his median rank 8 (9); the engine's cadence one Bach writes at least twice there in 62.0 % (66.6 %).", "table": "ante-chord-soprano-bass", "within": true, "context": (function (ctx, c) {
const vec___65_71 = squint_core.get(c, "bass");
const a_72 = squint_core.nth(vec___65_71, 0, null);
const p_73 = squint_core.nth(vec___65_71, 1, null);
const vec___68_74 = sop(ctx, c);
const s0_75 = squint_core.nth(vec___68_74, 0, null);
return ({"row": `${squint_core.get(squint_core.get(c, "key"), "mode")??''}${"|"}${squint_core.name(squint_core.get(c, "type"))}${"|"}${squint_core.name(a_72)}${","}${squint_core.name(p_73)}${"|"}${squint_core.name(s0_75)}`, "outcome": squint_core.get(squint_core.get(c, "ante"), "figured"), "k": 8, "why": (function () {
return `${squint_core.get(squint_core.get(c, "ante"), "figured")??''}${" over "}${squint_core.name(a_72)}${" under the soprano's "}${squint_core.name(s0_75)}${", before "}${squint_core.name(p_73)}`;

})});

})}), ({"id": "cadence/figure", "doc": "What the V carries (plain, a 7th, a 4–3, a 6/4), by type, by whether the V lasts two quarters, and under which last two soprano notes: a 7th the soprano holds over from the chord before and resolves (do–do–ti in the dominant's key, fa–mi) is as common as Bach makes it there, not as a 7th anywhere.", "table": "figure", "context": (function (ctx, c) {
const temp__23171__auto___76 = (() => {
const or_77_78 = v_at(squint_core.get(c, "bass"));
if (squint_core.truth_(or_77_78)) {
return or_77_78} else {
if ((squint_core.get(c, "type") === "half")) {
return 2;
}};

})();
if (squint_core.truth_(temp__23171__auto___76)) {
const at_79 = temp__23171__auto___76;
const vec___80_83 = sop(ctx, c);
const __84 = squint_core.nth(vec___80_83, 0, null);
const s1_85 = squint_core.nth(vec___80_83, 1, null);
const s2_86 = squint_core.nth(vec___80_83, 2, null);
return ({"row": `${squint_core.get(squint_core.get(c, "key"), "mode")??''}${"|"}${squint_core.name(squint_core.get(c, "type"))}${"|"}${(() => {
const G__36_87 = at_79;
switch (G__36_87) {case 0:
return "long";

break;
case 1:
return "short";

break;
default:
return "final"};

})()??''}${"|"}${squint_core.name(s1_85)}${","}${squint_core.name(s2_86)}`, "outcome": squint_core.name(squint_core.get(c, "figure")), "k": 4, "why": (function () {
return `${squint_core.get(figures, squint_core.get(c, "figure"))??''}${", under the soprano's "}${squint_core.name(s1_85)}${"–"}${squint_core.name(s2_86)}`;

})});
};

})}), ({"id": "cadence/beat", "doc": "The type of cadence by whether its last chord arrives on a strong beat.", "table": "beat", "context": (function (ctx, c) {
const st_89 = squint_core.get(squint_core.get(ctx, "place"), "strong");
const n_90 = squint_core.count(st_89);
const strong_91 = squint_core.nth(st_89, (n_90 - 1 - (() => {
const or_92_93 = squint_core.get(c, "hold");
if (squint_core.truth_(or_92_93)) {
return or_92_93} else {
return 0};

})()));
const k_94 = ((squint_core.truth_(strong_91)) ? ("strong") : ("weak"));
return ({"row": k_94, "outcome": squint_core.name(squint_core.get(c, "type")), "k": squint_core.count(types), "why": (function () {
return `${squint_core.name(squint_core.get(c, "type"))}${", its last chord on a "}${k_94??''}${" beat"}`;

})});

})}), ({"id": "cadence/after-previous", "doc": "The key a phrase closes in, by how it stands to the key the phrase before closed in.", "table": "after-previous", "context": (function (ctx, c) {
const temp__23171__auto___95 = squint_core.last(squint_core.get(ctx, "chosen"));
if (squint_core.truth_(temp__23171__auto___95)) {
const prev_96 = temp__23171__auto___95;
const d_97 = t.distance(squint_core.get(prev_96, "key"), squint_core.get(c, "key"));
const r_98 = (((d_97 > 2)) ? ("3+") : (`${d_97??''}`));
return ({"row": squint_core.get(squint_core.get(squint_core.get(ctx, "given"), "key"), "mode"), "outcome": r_98, "k": 4, "why": (function () {
return `${"after a close in "}${squint_core.get(squint_core.get(prev_96, "key"), "name")??''}${": "}${r_98??''}${" away"}`;

})});
};

})}), ({"id": "cadence/repeat-in-chorale", "tally": false, "doc": "Where an earlier phrase of the chorale (or a later one the musician pinned) closed in the same key under the same last two soprano notes, writing its cadence again (the same bass and figures) costs what it costs in Bach: in the calibration chorales he writes the same cadence in 32 % of such phrases in major (64 of 202) and 18 % in minor (18 of 101), another in the rest.", "table": "repeat-in-chorale", "within": true, "context": (function (ctx, c) {
const phrases_99 = squint_core.get(squint_core.get(ctx, "given"), "phrases");
const h_100 = (() => {
const or_101_102 = squint_core.get(c, "hold");
if (squint_core.truth_(or_101_102)) {
return or_101_102} else {
return 0};

})();
const last2_103 = (function (sop, hold) {
const w_104 = window(sop, hold);
return [squint_core.mod(squint_core.nth(w_104, 1), 12), squint_core.mod(squint_core.nth(w_104, 2), 12)];

});
const mine_105 = last2_103(squint_core.get(squint_core.get(ctx, "place"), "soprano"), h_100);
const same_QMARK__106 = (function (j, e) {
if (!(e == null)) {
if ((squint_core.get(squint_core.get(e, "key"), "name") === squint_core.get(squint_core.get(c, "key"), "name"))) {
if (((() => {
const or_107_108 = squint_core.get(e, "hold");
if (squint_core.truth_(or_107_108)) {
return or_107_108} else {
return 0};

})() === h_100)) {
return squint_core._EQ_(last2_103(squint_core.get(squint_core.nth(phrases_99, j), "soprano"), h_100), mine_105)} else {
return false}} else {
return false}} else {
return false};

});
const earlier_109 = squint_core.concat(squint_core.keep_indexed((function (j, e) {
if (squint_core.truth_(same_QMARK__106(j, e))) {
return e;
};

}), (() => {
const or_110_111 = squint_core.get(ctx, "chosen");
if (squint_core.truth_(or_110_111)) {
return or_110_111} else {
return []};

})()), squint_core.keep((function (p__37) {
const vec___112_115 = p__37;
const j_116 = squint_core.nth(vec___112_115, 0, null);
const e_117 = squint_core.nth(vec___112_115, 1, null);
const j_118 = Number(j_116);
if (squint_core.truth_((((j_118 > squint_core.get(ctx, "index"))) && (same_QMARK__106(j_118, e_117))))) {
return e_117;
};

}), (() => {
const or_119_120 = squint_core.get(ctx, "pinned");
if (squint_core.truth_(or_119_120)) {
return or_119_120} else {
return ({})};

})()));
if (squint_core.truth_(squint_core.seq(earlier_109))) {
const fb_121 = figured_bass(c);
const again_122 = squint_core.some((function (_PERCENT_1) {
if (squint_core._EQ_(squint_core.get(_PERCENT_1, "bass"), squint_core.get(c, "bass"))) {
return squint_core._EQ_(figured_bass(_PERCENT_1), fb_121)} else {
return false};

}), earlier_109);
return ({"row": squint_core.get(squint_core.get(c, "key"), "mode"), "outcome": ((squint_core.truth_(again_122)) ? ("same") : ("other")), "k": 2, "why": (function () {
if (squint_core.truth_(again_122)) {
return "the same cadence as an earlier phrase under the same soprano, in the same key"} else {
return "another cadence than an earlier phrase under the same soprano"};

})});
};

})}), ({"id": "cadence/key-by-soprano", "doc": "How many of the phrase's soprano notes the cadence's key leaves out of its scale: the whole phrase, not only the cadence's three notes, says which key it closes in.", "table": "key-by-soprano", "context": (function (ctx, c) {
const m_123 = squint_core.get(squint_core.get(c, "key"), "mode");
const out_124 = per_place(ctx, squint_core.get(ctx, "place"), "out", squint_core.get(c, "key"), (function () {
return squint_core.count(squint_core.remove((function (_PERCENT_1) {
return squint_core.contains_QMARK_(squint_core.get(t.scale, m_123), t.deg(squint_core.get(c, "key"), _PERCENT_1));

}), squint_core.get(squint_core.get(ctx, "place"), "soprano")));

}));
const o_125 = (((out_124 > 2)) ? ("3+") : (`${out_124??''}`));
return ({"row": m_123, "outcome": o_125, "k": 4, "why": (function () {
return `${o_125??''}${" of the soprano's notes out of "}${squint_core.get(squint_core.get(c, "key"), "name")??''}`;

})});

})}), ({"id": "cadence/leading-tone", "doc": "Over a V that resolves, whether the soprano's leading tone rises to the tonic or falls.", "table": "leading-tone", "context": (function (ctx, c) {
const vec___126_129 = sop(ctx, c);
const __130 = squint_core.nth(vec___126_129, 0, null);
const s1_131 = squint_core.nth(vec___126_129, 1, null);
const s2_132 = squint_core.nth(vec___126_129, 2, null);
if (((squint_core.contains_QMARK_((new Set (["authentic", "authentic-6", "deceptive"])), squint_core.get(c, "type"))) && ((s1_131 === "ti")))) {
const o_133 = (((s2_132 === "do")) ? ("rises") : ("falls"));
return ({"row": "all", "outcome": o_133, "k": 2, "why": (function () {
return `${"the soprano's leading tone "}${o_133??''}`;

})});
};

})}), ({"id": "cadence/hold", "doc": "Where the soprano strikes its last note again, on which of those quarters the last chord arrives.", "table": "hold", "context": (function (ctx, c) {
const r_134 = repeats(squint_core.get(squint_core.get(ctx, "place"), "soprano"));
const h_135 = (() => {
const or_136_137 = squint_core.get(c, "hold");
if (squint_core.truth_(or_136_137)) {
return or_136_137} else {
return 0};

})();
if ((r_134 > 0)) {
return ({"row": `${r_134??''}`, "outcome": `${h_135??''}`, "k": (r_134 + 1), "why": (function () {
if ((h_135 > 0)) {
return `${"the last chord arrives "}${h_135??''}${" quarter(s) early, held to the end"}`} else {
return "the last chord arrives on the last quarter"};

})});
};

})})];
var antepenult_kind = function (ctx, c) {
const m_6 = squint_core.get(squint_core.get(c, "key"), "mode");
const map___1_7 = squint_core.get(c, "ante");
const map___1_8 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___1_7))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___1_7))) ? (map___1_7) : (squint_core.seq_to_map_for_destructuring(map___1_7)))) : (map___1_7));
const chord_9 = squint_core.get(map___1_8, "chord");
const seventh_10 = squint_core.get(map___1_8, "seventh");
const vec___3_11 = sop(ctx, c);
const s0_12 = squint_core.nth(vec___3_11, 0, null);
if ((v_at(squint_core.get(c, "bass")) === 0)) {
return null} else {
if ((((chord_9 == null)) || (squint_core.contains_QMARK_(((squint_core.truth_(seventh_10)) ? (t.seventh(m_6, chord_9)) : (t.chord(m_6, chord_9))), s0_12)))) {
return "chord"} else {
const h_13 = (() => {
const or_14_15 = squint_core.get(c, "hold");
if (squint_core.truth_(or_14_15)) {
return or_14_15} else {
return 0};

})();
const raw_16 = squint_core.get(squint_core.get(ctx, "place"), "soprano");
const n_17 = squint_core.count(raw_16);
const at_18 = (n_17 - 3 - h_13);
const x_19 = squint_core.nth(raw_16, at_18);
const a_20 = (((at_18 > 0)) ? (squint_core.nth(raw_16, (at_18 - 1))) : (null));
const b_21 = squint_core.nth(raw_16, (at_18 + 1));
const step_QMARK__22 = (function (u, v) {
if (!(u == null)) {
return ((1 <= Math.abs((v - u))) && (Math.abs((v - u)) <= 2))} else {
return false};

});
if (squint_core.truth_((((a_20 === x_19)) && ((() => {
const and_23_24 = step_QMARK__22(x_19, b_21);
if (squint_core.truth_(and_23_24)) {
return (b_21 < x_19)} else {
return and_23_24};

})())))) {
return "suspension"} else {
if (squint_core.truth_((() => {
const and_25_26 = step_QMARK__22(a_20, x_19);
if (squint_core.truth_(and_25_26)) {
return step_QMARK__22(x_19, b_21)} else {
return and_25_26};

})())) {
if ((Math.sign((x_19 - a_20)) === Math.sign((b_21 - x_19)))) {
return "passing"} else {
return "neighbour"}} else {
if (squint_core.truth_(step_QMARK__22(x_19, b_21))) {
return "appoggiatura"} else {
return "free"}}};
};
};

};
var soprano_antepenult = ({"id": "cadence/soprano-antepenult", "kind": "soft", "weight": 1.5, "doc": "The soprano's note before the cadence's two, over the chord the cadence puts there: a chord tone is free; a suspension or a passing note costs 1, a neighbour or an appoggiatura 2, and so does a note outside a plain V held two quarters (in Bach's calibration chorales, 95 % of these notes are chord tones, under 1 % each of the others); a free note is refused (soprano-figured).", "fn": (function (ctx, c) {
const G__38_1 = antepenult_kind(ctx, c);
switch (G__38_1) {case "suspension":
return ({"cost": 1, "why": `${"the soprano's note before the cadence is a "}${squint_core.name(antepenult_kind(ctx, c))}${" note over "}${squint_core.get(squint_core.get(c, "ante"), "figured")??''}`});

break;
case "passing":
return ({"cost": 1, "why": `${"the soprano's note before the cadence is a "}${squint_core.name(antepenult_kind(ctx, c))}${" note over "}${squint_core.get(squint_core.get(c, "ante"), "figured")??''}`});

break;
case "neighbour":
return ({"cost": 2, "why": `${"the soprano's note before the cadence is a "}${squint_core.name(antepenult_kind(ctx, c))}${" over "}${squint_core.get(squint_core.get(c, "ante"), "figured")??''}${", rare in Bach there"}`});

break;
case "appoggiatura":
return ({"cost": 2, "why": `${"the soprano's note before the cadence is a "}${squint_core.name(antepenult_kind(ctx, c))}${" over "}${squint_core.get(squint_core.get(c, "ante"), "figured")??''}${", rare in Bach there"}`});

break;
default:
const vec___3_6 = sop(ctx, c);
const s0_7 = squint_core.nth(vec___3_6, 0, null);
if ((((v_at(squint_core.get(c, "bass")) === 0)) && (((!squint_core.contains_QMARK_((new Set (["sus43", "sixfour"])), squint_core.get(c, "figure"))) && (!squint_core.contains_QMARK_((new Set (["sol", "ti", "re", "fa"])), s0_7)))))) {
return ({"cost": 2, "why": `${"the soprano's "}${squint_core.name(s0_7)}${" over the held V is not one of its tones, rare in Bach there"}`});
};
};

})});
var soprano_figured = ({"id": "cadence/soprano-figured", "kind": "hard", "doc": "The figures account for the soprano. Over the bass before the cadence, its note is a tone of the chord, or a suspension, passing, neighbour note or appoggiatura that moves on by step. Over a V held two quarters with a 4 (V4 5/3), it is not the 3 the 4 holds back, nor the 6 (with the 4 that is a 6/4); under a 6/4, not the 3 or the 5 it delays.", "fn": (function (ctx, c) {
const vec___1_4 = sop(ctx, c);
const s0_5 = squint_core.nth(vec___1_4, 0, null);
if ((v_at(squint_core.get(c, "bass")) === 0)) {
if ((((squint_core.get(c, "figure") === "sus43")) && (squint_core.contains_QMARK_((new Set (["mi", "me"])), s0_5)))) {
return ({"why": `${"the soprano's "}${squint_core.name(s0_5)}${" over the held V is a 6: with the 4 it makes a 6/4, not V4 5/3"}`})} else {
if ((((squint_core.get(c, "figure") === "sus43")) && ((s0_5 === "ti")))) {
return ({"why": "the soprano's ti over the held V is the 3 the 4 holds back"})} else {
if ((((squint_core.get(c, "figure") === "sixfour")) && (squint_core.contains_QMARK_((new Set (["ti", "re"])), s0_5)))) {
return ({"why": `${"the soprano's "}${squint_core.name(s0_5)}${" over the held V is what the 6/4 delays"}`})} else {
return null}}}} else {
if ((antepenult_kind(ctx, c) === "free")) {
return ({"why": `${"the soprano's "}${squint_core.name(s0_5)}${" is not in "}${squint_core.get(squint_core.get(c, "ante"), "figured")??''}${" and does not move on by step"}`});
}};

})});
var soprano_chord_tones = ({"id": "cadence/soprano-chord-tones", "kind": "hard", "optional": true, "replaces": "cadence/soprano-antepenult", "doc": "Off by default. The soprano sings, on each of the cadence's three quarters, a note the figures name: a tone of the chord, or a 7th, a 4 or a 6/4 the figure writes. A passing, neighbour or suspended note before the cadence, which soprano-antepenult lets through at a cost, is refused. (The last two quarters are held to this already, soprano-on-penult and soprano-on-final, but for a passing eighth inside the penultimate quarter, which this rule refuses too.) Over a V held two quarters, its first quarter holds sol, ti or re; fa only with a 7th; do with a 4–3; do or mi with a 6/4.", "fn": (function (ctx, c) {
const vec___1_4 = sop(ctx, c);
const s0_5 = squint_core.nth(vec___1_4, 0, null);
const s1_6 = squint_core.nth(vec___1_4, 1, null);
if (!squint_core.contains_QMARK_(penult_tones(c), s1_6)) {
return ({"why": `${"the soprano's "}${squint_core.name(s1_6)}${" on the penultimate quarter is a passing eighth, not a tone of its chord"}`})} else {
if ((v_at(squint_core.get(c, "bass")) === 0)) {
const ok_7 = (() => {
const G__39_8 = (new Set (["sol", "ti", "re"]));
const G__39_9 = (((squint_core.get(c, "figure") === "seven")) ? (squint_core.conj(G__39_8, "fa")) : (G__39_8));
const G__39_10 = (((squint_core.get(c, "figure") === "sus43")) ? (squint_core.conj(G__39_9, "do")) : (G__39_9));
if ((squint_core.get(c, "figure") === "sixfour")) {
return squint_core.into(G__39_10, ["do", "mi", "me"])} else {
return G__39_10};

})();
if (squint_core.contains_QMARK_(ok_7, s0_5)) {
return null} else {
return ({"why": `${"the soprano's "}${squint_core.name(s0_5)}${" over the held V is not a note its figures name"}`});
};
} else {
const k_11 = antepenult_kind(ctx, c);
if (((!(k_11 == null)) && (!(k_11 === "chord")))) {
return ({"why": `${"the soprano's "}${squint_core.name(s0_5)}${" before the cadence is a "}${squint_core.name(k_11)}${" note over "}${squint_core.get(squint_core.get(c, "ante"), "figured")??''}${", not one of its tones"}`});
};
}};

})});
var functions = ({"major": ({"I": "T", "IV": "S", "ii": "S", "V": "D", "vii": "D"}), "minor": ({"i": "T", "I": "T", "iv": "S", "IV": "S", "ii": "S", "V": "D", "vii": "D", "VII": "D"})});
var penult_chord = function (c) {
const chs_1 = squint_core.nth(squint_core.get(c, "chords"), 1);
if ((squint_core.count(chs_1) === 1)) {
return squint_core.first(chs_1)} else {
if (squint_core.truth_(squint_core.get(c, "penult-fig"))) {
return "V"} else {
const or_2_3 = squint_core.get(c, "penult");
if (squint_core.truth_(or_2_3)) {
return or_2_3} else {
return plainest(squint_core.get(squint_core.get(c, "key"), "mode"), squint_core.nth(squint_core.get(c, "bass"), 1))};
}};

};
var dominant_to_subdominant = ({"id": "cadence/dominant-to-subdominant", "kind": "soft", "optional": true, "doc": "Off by default. The dominant does not go to the subdominant inside the cadence (V – IV, vii – ii…): it costs 2. Free where Bach does it: a IV6 passing over la between V and I (V – IV6 – I, 8 of the 26 times he goes D → S in 2271 cadences), and a subdominant over the tonic's repeated bass (vii6 – IV6/4 – I, 5 times). The functions are the data in `functions`.", "fn": (function (ctx, c) {
const m_4 = squint_core.get(squint_core.get(c, "key"), "mode");
const fs_5 = squint_core.get(functions, m_4);
const vec___1_6 = squint_core.get(c, "bass");
const a_7 = squint_core.nth(vec___1_6, 0, null);
const p_8 = squint_core.nth(vec___1_6, 1, null);
const f_9 = squint_core.nth(vec___1_6, 2, null);
const chs_10 = [squint_core.get(squint_core.get(c, "ante"), "chord"), penult_chord(c), final_chord(type_of(squint_core.get(c, "type")), m_4)];
const fn_of_11 = (function (ch) {
if (!(ch == null)) {
return squint_core.get(fs_5, ch);
};

});
const bad_12 = (function (i) {
const x_13 = squint_core.nth(chs_10, i);
const y_14 = squint_core.nth(chs_10, (i + 1));
const bx_15 = squint_core.nth(squint_core.get(c, "bass"), i);
const by_16 = squint_core.nth(squint_core.get(c, "bass"), (i + 1));
const after_17 = ((((i + 1) < 2)) ? (squint_core.nth(squint_core.get(c, "bass"), (i + 2))) : (null));
if ((fn_of_11(x_13) === "D")) {
if ((fn_of_11(y_14) === "S")) {
if (!(((by_16 === "la")) && ((((y_14 === "IV")) && ((((bx_15 === "sol")) && ((after_17 === "do")))))))) {
return !(((by_16 === "do")) && ((((after_17 === "do")) || ((bx_15 === "do")))))} else {
return false}} else {
return false}} else {
return false};

});
const i_18 = squint_core.first(squint_core.filter(bad_12, [0, 1]));
if (!(i_18 == null)) {
return ({"cost": 2, "why": `${squint_core.name(squint_core.nth(chs_10, i_18))}${" goes to "}${squint_core.name(squint_core.nth(chs_10, (i_18 + 1)))}${": the dominant to the subdominant"}`});
};

})});
var soft_rules = function (tables) {
return squint_core.conj(squint_core.mapv((function (_PERCENT_1) {
return core.counted(tables, _PERCENT_1);

}), counted_rules), soprano_antepenult, dominant_to_subdominant);

};
var all_hard_rules = squint_core.conj(hard_rules, soprano_figured, soprano_chord_tones);
var context_rules = (new Set (["cadence/heard", "cadence/after-previous", "cadence/repeat-in-chorale"]));
var kept_rules = function (rules) {
return squint_core.mapv((function (_PERCENT_1) {
if (squint_core.contains_QMARK_(context_rules, squint_core.get(_PERCENT_1, "id"))) {
return _PERCENT_1} else {
return squint_core.assoc(_PERCENT_1, "pure", true)};

}), rules);

};
var step = function (tables) {
return ({"id": "cadences", "doc": "At each fermata, the whole cadence as one decision: key, type, the bass's last three quarters, the V's figure.", "places": (function (ctx) {
return squint_core.get(squint_core.get(ctx, "given"), "phrases");

}), "candidates": (function (ctx, place) {
return per_place(ctx, place, "candidates", squint_core.get(squint_core.get(ctx, "given"), "key"), (function () {
return candidates(squint_core.get(squint_core.get(ctx, "given"), "key"), squint_core.get(place, "soprano"));

}));

}), "rules": kept_rules(squint_core.into(all_hard_rules, soft_rules(tables)))});

};
var problem = function (key, phrases, tables) {
return ({"given": ({"key": t.read_key(key), "church": !(squint_core.get(key, "church") == null), "phrases": phrases, "memo": (new Map())}), "steps": [step(tables)]});

};

export { passing_in_quarter_QMARK_, window, repeats, cadence_chords, hard_rules, per_place, figures, soprano_figured, penult_chord, heard_keys, dominant_to_subdominant, figure_allowed_QMARK_, final_tones, figure_of, heard, second_eighth, candidates, sop, types, soprano_antepenult, position, kept_rules, all_hard_rules, soft_rules, formula_of, counted_rules, penult_chords, functions, v_at, type_ids, soprano_chord_tones, figured_bass, ante_chords, sound_key, type_of, plainest, problem, ante_matches_QMARK_, matches_QMARK_, heard_kept, antepenult_kind, context_rules, penult_tones, step, final_chord }

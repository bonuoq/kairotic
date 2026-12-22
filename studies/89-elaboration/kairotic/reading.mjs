// SPDX-License-Identifier: MPL-2.0
// GENERATED from engine/reading.cljc by Squint 0.16.220 (tools/compile.mjs): do not edit; edit the .cljc and compile again.
import * as squint_core from './squint-core.mjs';
import * as t from './tonal.mjs';
var voices = ["soprano", "alto", "tenor", "bass"];
var sounding = function (line, x) {
return squint_core.some((function (n) {
if ((((squint_core.nth(n, 0) <= x)) && ((x < (squint_core.nth(n, 0) + squint_core.nth(n, 2)))))) {
return n;
};

}), line);

};
var pitches_at = function (p, x) {
return squint_core.mapv((function (v) {
const G__10_1 = sounding(squint_core.get(squint_core.get(p, "lines"), v), x);
if ((G__10_1 == null)) {
return null} else {
return squint_core.nth(G__10_1, 1)};

}), voices);

};
var degrees = function (k, ps) {
return squint_core.mapv((function (_PERCENT_1) {
if (!(_PERCENT_1 == null)) {
return t.deg(k, _PERCENT_1);
};

}), ps);

};
var read_chord = function (k, ds) {
const m_1 = squint_core.get(k, "mode");
const b_2 = squint_core.last(ds);
const upper_3 = squint_core.filterv(squint_core.some_QMARK_, squint_core.butlast(ds));
if (!(b_2 == null)) {
return squint_core.reduce((function (best, x) {
if ((((best == null)) || ((squint_core.get(x, "score") < squint_core.get(best, "score"))))) {
return x} else {
return best};

}), null, squint_core.lazy((function* () {
for (let G__4 of squint_core.iterable(squint_core.get(t.chords, m_1))) {
const vec___5_8 = G__4;
const nm_9 = squint_core.nth(vec___5_8, 0, null);
const __10 = squint_core.nth(vec___5_8, 1, null);
for (let G__11 of squint_core.iterable([false, true])) {
const sev_12 = G__11;
const ns_13 = ((squint_core.truth_(sev_12)) ? (t.seventh(m_1, nm_9)) : (t.chord(m_1, nm_9)));
if (((squint_core.contains_QMARK_(ns_13, b_2)) && (((squint_core.not(sev_12)) || ((squint_core.count(ns_13) > 3)))))) {
const out_14 = squint_core.filterv((function (_PERCENT_1) {
return !squint_core.contains_QMARK_(ns_13, _PERCENT_1);

}), upper_3);
const all_15 = squint_core.into((new Set ([])), squint_core.conj(upper_3, b_2));
const missing_16 = squint_core.count(squint_core.filter((function (_PERCENT_1) {
return !squint_core.contains_QMARK_(all_15, _PERCENT_1);

}), ns_13));
if (((squint_core.not(sev_12)) || (squint_core.contains_QMARK_(all_15, squint_core.get(squint_core.get(t.sevenths, m_1), nm_9))))) {
yield ({"name": nm_9, "seventh": sev_12, "out": out_14, "score": ((10 * squint_core.count(out_14)) + (2 * missing_16) + (((b_2 === squint_core.get(t.roots, nm_9))) ? (0) : (1)) + ((squint_core.truth_(sev_12)) ? (0.5) : (0)))});}}
}
}
return null;

})));
};

};
var final_at = function (p) {
const bass_1 = squint_core.get(squint_core.get(p, "lines"), "bass");
const n_2 = squint_core.count(squint_core.get(p, "satb"));
const last_on_3 = Math.floor(squint_core.nth(squint_core.last(bass_1), 0));
const same_4 = (function (q) {
const a_5 = squint_core.nth(squint_core.get(p, "satb"), q);
const b_6 = squint_core.nth(squint_core.get(p, "satb"), (n_2 - 1));
return squint_core.every_QMARK_(squint_core.true_QMARK_, squint_core.map((function (x, y) {
return (x === y);

}), a_5, b_6));

});
let q_7 = (n_2 - 1);
while(true){
if (squint_core.truth_((((q_7 > squint_core.max(2, last_on_3))) && (same_4((q_7 - 1)))))) {
let G__8 = (q_7 - 1);
q_7 = G__8;
continue;
} else {
return squint_core.max(q_7, 2)};
;break;
}
;

};
var v_figure = function (k, p, q0, q1) {
const at_1 = (function (x) {
return degrees(k, pitches_at(p, x));

});
const times_2 = squint_core.vec(squint_core.mapcat((function (q) {
return [q, (q + 0.5)];

}), squint_core.range(q0, q1)));
const first_upper_3 = squint_core.set(squint_core.butlast(at_1(q0)));
const later_4 = squint_core.set(squint_core.mapcat((function (_PERCENT_1) {
return squint_core.butlast(at_1(_PERCENT_1));

}), squint_core.rest(times_2)));
const any_5 = squint_core.set(squint_core.mapcat((function (_PERCENT_1) {
return squint_core.butlast(at_1(_PERCENT_1));

}), times_2));
if (((squint_core.contains_QMARK_(first_upper_3, "do")) && (((squint_core.contains_QMARK_(first_upper_3, "mi")) && (squint_core.contains_QMARK_(later_4, "ti")))))) {
return "sixfour"} else {
if (((squint_core.contains_QMARK_(first_upper_3, "do")) && (squint_core.contains_QMARK_(later_4, "ti")))) {
return "sus43"} else {
if (squint_core.contains_QMARK_(any_5, "fa")) {
return "seven"} else {
return "plain"}}};

};
var formula = function (m, bass, chords, fig) {
const vec___1_7 = bass;
const a_8 = squint_core.nth(vec___1_7, 0, null);
const pn_9 = squint_core.nth(vec___1_7, 1, null);
const f_10 = squint_core.nth(vec___1_7, 2, null);
const vec___4_11 = squint_core.map("name", chords);
const ca_12 = squint_core.nth(vec___4_11, 0, null);
const cp_13 = squint_core.nth(vec___4_11, 1, null);
const cf_14 = squint_core.nth(vec___4_11, 2, null);
const tonic_QMARK__15 = squint_core.contains_QMARK_((new Set (["I", "i"])), cf_14);
const v_QMARK__16 = (cp_13 === "V");
if (squint_core.truth_(((tonic_QMARK__15) ? (((v_QMARK__16) ? ((((pn_9 === "sol")) && ((f_10 === "do")))) : (v_QMARK__16))) : (tonic_QMARK__15)))) {
if ((fig === "sixfour")) {
return "compound-64"} else {
if ((fig === "sus43")) {
return "compound-43"} else {
if (squint_core.truth_((((a_8 === "fa")) && ((((ca_12 === "ii")) && (squint_core.get(squint_core.first(chords), "seventh"))))))) {
return "with-65"} else {
if ((fig === "seven")) {
return "dominant-7"} else {
return "simple"}}}}} else {
if (squint_core.truth_(((tonic_QMARK__15) ? ((((f_10 === "do")) && ((((pn_9 === "re")) && (squint_core.contains_QMARK_((new Set (["V", "vii"])), cp_13)))))) : (tonic_QMARK__15)))) {
return "tenor"} else {
if (squint_core.truth_(((tonic_QMARK__15) ? ((((f_10 === "do")) && ((((pn_9 === "ti")) && (squint_core.contains_QMARK_((new Set (["V", "vii"])), cp_13)))))) : (tonic_QMARK__15)))) {
return "leading-tone"} else {
if (squint_core.truth_(((tonic_QMARK__15) ? ((((f_10 === "do")) && (squint_core.contains_QMARK_((new Set (["IV", "iv"])), cp_13)))) : (tonic_QMARK__15)))) {
return "plagal"} else {
if ((((cf_14 === "V")) && ((((f_10 === "sol")) && ((((m === "minor")) && ((((pn_9 === "le")) && ((cp_13 === "iv")))))))))) {
return "phrygian"} else {
if ((((cf_14 === "V")) && ((f_10 === "sol")))) {
return "half"} else {
if (squint_core.truth_(((v_QMARK__16) ? ((((pn_9 === "sol")) && (squint_core.contains_QMARK_((new Set (["vi", "VI"])), cf_14)))) : (v_QMARK__16)))) {
return "deceptive"} else {
return null}}}}}}};

};
var read_cadence = function (p) {
const k_1 = t.read_key(squint_core.last(squint_core.get(p, "keys")));
const m_2 = squint_core.get(k_1, "mode");
const n_3 = squint_core.count(squint_core.get(p, "satb"));
const at_4 = (function (x) {
return degrees(k_1, pitches_at(p, x));

});
const q0_5 = final_at(p);
const q_6 = (() => {
let q_7 = q0_5;
while(true){
if (squint_core.truth_((((q_7 > 2)) && ((((squint_core.last(at_4(q_7)) === squint_core.last(at_4((q_7 - 1))))) && ((() => {
const a_8 = read_chord(k_1, at_4(q_7));
const b_9 = read_chord(k_1, at_4((q_7 - 1)));
if (squint_core.truth_(a_8)) {
if (squint_core.truth_(b_9)) {
return (squint_core.get(a_8, "name") === squint_core.get(b_9, "name"))} else {
return b_9}} else {
return a_8};

})())))))) {
let G__10 = (q_7 - 1);
q_7 = G__10;
continue;
} else {
return q_7};
;break;
}

})();
const chord_on_11 = (function (x) {
const c0_12 = read_chord(k_1, at_4(x));
const c1_13 = read_chord(k_1, at_4((x + 0.5)));
if (squint_core.truth_(((squint_core.truth_(c1_13)) ? ((((c0_12 == null)) || ((squint_core.count(squint_core.get(c1_13, "out")) < squint_core.count(squint_core.get(c0_12, "out")))))) : (c1_13)))) {
return c1_13} else {
return c0_12};

});
const qs_14 = [(q_6 - 2), (q_6 - 1), q_6];
const bass_15 = squint_core.mapv((function (_PERCENT_1) {
return squint_core.last(at_4(_PERCENT_1));

}), qs_14);
const v_on_16 = (function (x) {
const or_18_19 = squint_core.some((function (y) {
const ch_17 = read_chord(k_1, at_4(y));
if (squint_core.truth_(((squint_core.truth_(ch_17)) ? ((squint_core.get(ch_17, "name") === "V")) : (ch_17)))) {
return ch_17;
};

}), [x, (x + 0.5), (x + 0.75)]);
if (squint_core.truth_(or_18_19)) {
return or_18_19} else {
return chord_on_11(x)};

});
const chords_20 = squint_core.mapv((function (x, b) {
if ((((b === "sol")) && ((x < q_6)))) {
return v_on_16(x)} else {
return chord_on_11(x)};

}), qs_14, bass_15);
const v0_21 = (((((squint_core.nth(bass_15, 0) === "sol")) && ((squint_core.nth(bass_15, 1) === "sol")))) ? ((q_6 - 2)) : ((q_6 - 1)));
const fig_22 = (((squint_core.nth(bass_15, 1) === "sol")) ? (v_figure(k_1, p, v0_21, q_6)) : ("plain"));
const figured_23 = squint_core.mapv((function (ch, b) {
if (squint_core.truth_(((squint_core.truth_(ch)) ? (!(b == null)) : (ch)))) {
return t.figured(m_2, squint_core.get(ch, "name"), squint_core.get(ch, "seventh"), b)} else {
return "?"};

}), chords_20, bass_15);
const fm_24 = ((squint_core.every_QMARK_(squint_core.some_QMARK_, chords_20)) ? (formula(m_2, bass_15, chords_20, fig_22)) : (null));
return ({"figure": fig_22, "figured": figured_23, "key": k_1, "bass": bass_15, "hold": (n_3 - 1 - q_6), "at": q_6, "shape": `${squint_core.mapv((function (_PERCENT_1) {
if (!(_PERCENT_1 == null)) {
return squint_core.name(_PERCENT_1)} else {
return "?"};

}), bass_15).join("–")??''}${" · "}${figured_23.join(" – ")??''}${" in "}${m_2??''}`, "formula": fm_24, "chords": chords_20});

};

export { v_figure, voices, read_chord, degrees, sounding, read_cadence, pitches_at, final_at, formula }

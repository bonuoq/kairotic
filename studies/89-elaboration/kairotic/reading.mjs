// SPDX-License-Identifier: MPL-2.0
// GENERATED from engine/reading.cljc by Squint 0.16.220 (tools/compile.mjs): do not edit; edit the .cljc and compile again.
import * as squint_core from './squint-core.mjs';
import * as t from './tonal.mjs';
import * as topoi from './topoi.mjs';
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
const G__45_1 = sounding(squint_core.get(squint_core.get(p, "lines"), v), x);
if ((G__45_1 == null)) {
return null} else {
return squint_core.nth(G__45_1, 1)};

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
if (((squint_core.contains_QMARK_(first_upper_3, "do")) && (((((squint_core.contains_QMARK_(first_upper_3, "mi")) || (squint_core.contains_QMARK_(first_upper_3, "me")))) && (squint_core.contains_QMARK_(later_4, "ti")))))) {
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
const ty_17 = ((squint_core.truth_(((tonic_QMARK__15) ? (((v_QMARK__16) ? ((((pn_9 === "sol")) && ((f_10 === "do")))) : (v_QMARK__16))) : (tonic_QMARK__15)))) ? ("authentic") : (((squint_core.truth_(((tonic_QMARK__15) ? ((((f_10 === "do")) && (((squint_core.contains_QMARK_((new Set (["re", "ti"])), pn_9)) && (squint_core.contains_QMARK_((new Set (["V", "vii"])), cp_13)))))) : (tonic_QMARK__15)))) ? ("authentic-6") : (((squint_core.truth_(((tonic_QMARK__15) ? ((((f_10 === "do")) && (squint_core.contains_QMARK_((new Set (["IV", "iv"])), cp_13)))) : (tonic_QMARK__15)))) ? ("plagal") : ((((((cf_14 === "V")) && ((((f_10 === "sol")) && ((((m === "minor")) && ((((pn_9 === "le")) && ((cp_13 === "iv")))))))))) ? ("phrygian") : ((((((cf_14 === "V")) && ((f_10 === "sol")))) ? ("half") : (((squint_core.truth_(((v_QMARK__16) ? ((((pn_9 === "sol")) && (squint_core.contains_QMARK_((new Set (["vi", "VI"])), cf_14)))) : (v_QMARK__16)))) ? ("deceptive") : (null))))))))))));
if (squint_core.truth_(ty_17)) {
return topoi.topos_of("cadence", topoi.cadence_facts(ty_17, fig, bass, ca_12, squint_core.get(squint_core.first(chords), "seventh")));
};

};
var read_cadence = /* @__PURE__ */ (() => {
let f46_1 = null;
const impl49_2 = (function (p) {
return read_cadence(p, false);

});
const impl50_3 = (function (p, last_QMARK_) {
const ks_4 = squint_core.get(p, "keys");
const k_5 = t.read_key(squint_core.last(ks_4));
const r_6 = read_in(p, k_5);
const prev_7 = squint_core.some((function (x) {
const k2_8 = t.read_key(x);
if (squint_core.truth_(t.same_key_QMARK_(k2_8, k_5))) {
return null} else {
return k2_8;
};

}), squint_core.reverse(ks_4));
const home_9 = ((squint_core.truth_(squint_core.get(p, "key"))) ? (t.read_key(squint_core.get(p, "key"))) : (null));
const full_QMARK__10 = (function (x) {
const and_11_12 = squint_core.get(x, "formula");
if (squint_core.truth_(and_11_12)) {
if (!(squint_core.get(x, "formula") === "half")) {
return squint_core.contains_QMARK_((new Set (["I", "i"])), squint_core.get(squint_core.last(squint_core.get(x, "chords")), "name"))} else {
return false}} else {
return and_11_12};

});
const open_QMARK__13 = (((squint_core.get(r_6, "formula") == null)) || ((squint_core.get(r_6, "formula") === "half")));
if (squint_core.truth_(((squint_core.truth_(prev_7)) ? ((((squint_core.get(k_5, "mode") === "major")) && ((((squint_core.get(prev_7, "mode") === "minor")) && (open_QMARK__13))))) : (prev_7)))) {
const r2_14 = read_in(p, prev_7);
if (squint_core.truth_(full_QMARK__10(r2_14))) {
return squint_core.assoc(r2_14, "picardy", (squint_core.get(squint_core.last(squint_core.get(r2_14, "chords")), "name") === "I"))} else {
return r_6};
} else {
if (squint_core.truth_(((squint_core.truth_(last_QMARK_)) ? (((squint_core.truth_(home_9)) ? ((((squint_core.get(home_9, "mode") === "minor")) && (((squint_core.not(t.same_key_QMARK_(home_9, k_5))) && (open_QMARK__13))))) : (home_9))) : (last_QMARK_)))) {
const r2_15 = read_in(p, home_9);
if (squint_core.truth_(full_QMARK__10(r2_15))) {
return squint_core.assoc(r2_15, "picardy", (squint_core.get(squint_core.last(squint_core.get(r2_15, "chords")), "name") === "I"))} else {
return r_6};
} else {
if (squint_core.truth_(((squint_core.not(last_QMARK_)) && (((squint_core.truth_(home_9)) ? ((((squint_core.get(home_9, "mode") === "minor")) && (((squint_core.not(t.same_key_QMARK_(home_9, k_5))) && (open_QMARK__13))))) : (home_9)))))) {
const r2_16 = read_in(p, home_9);
if (squint_core.truth_((() => {
const and_17_18 = full_QMARK__10(r2_16);
if (squint_core.truth_(and_17_18)) {
if ((squint_core.get(squint_core.last(squint_core.get(r2_16, "chords")), "name") === "I")) {
return squint_core.contains_QMARK_((new Set (["V", "vii"])), squint_core.get(squint_core.nth(squint_core.get(r2_16, "chords"), 1, null), "name"))} else {
return false}} else {
return and_17_18};

})())) {
return squint_core.assoc(r2_16, "picardy", true)} else {
return r_6};
} else {
return r_6}}};

});
f46_1 = (function (...args47) {
const self51_19 = this;
const G__52_20 = args47.length;
switch (G__52_20) {case 1:
return impl49_2.call(self51_19, args47[0]);

break;
case 2:
return impl50_3.call(self51_19, args47[0], args47[1]);

break;
default:
throw (new Error(`${"Invalid arity: "}${args47.length??''}`))};

});
return f46_1;

})();
var read_in = function (p, k) {
const m_1 = squint_core.get(k, "mode");
const n_2 = squint_core.count(squint_core.get(p, "satb"));
const at_3 = (function (x) {
return degrees(k, pitches_at(p, x));

});
const q0_4 = final_at(p);
const q_5 = (() => {
let q_6 = q0_4;
while(true){
if (squint_core.truth_((((q_6 > 2)) && ((((squint_core.last(at_3(q_6)) === squint_core.last(at_3((q_6 - 1))))) && ((() => {
const a_7 = read_chord(k, at_3(q_6));
const b_8 = read_chord(k, at_3((q_6 - 1)));
if (squint_core.truth_(a_7)) {
if (squint_core.truth_(b_8)) {
return (squint_core.get(a_7, "name") === squint_core.get(b_8, "name"))} else {
return b_8}} else {
return a_7};

})())))))) {
let G__9 = (q_6 - 1);
q_6 = G__9;
continue;
} else {
return q_6};
;break;
}

})();
const chord_on_10 = (function (x) {
const c0_11 = read_chord(k, at_3(x));
const c1_12 = read_chord(k, at_3((x + 0.5)));
if (squint_core.truth_(((squint_core.truth_(c1_12)) ? ((((c0_11 == null)) || ((squint_core.count(squint_core.get(c1_12, "out")) < squint_core.count(squint_core.get(c0_11, "out")))))) : (c1_12)))) {
return c1_12} else {
return c0_11};

});
const qs_13 = [(q_5 - 2), (q_5 - 1), q_5];
const bass_14 = squint_core.mapv((function (_PERCENT_1) {
return squint_core.last(at_3(_PERCENT_1));

}), qs_13);
const v_on_15 = (function (x) {
const or_17_18 = squint_core.some((function (y) {
const ch_16 = read_chord(k, at_3(y));
if (squint_core.truth_(((squint_core.truth_(ch_16)) ? ((squint_core.get(ch_16, "name") === "V")) : (ch_16)))) {
return ch_16;
};

}), [x, (x + 0.5), (x + 0.75)]);
if (squint_core.truth_(or_17_18)) {
return or_17_18} else {
return chord_on_10(x)};

});
const chords_19 = squint_core.mapv((function (x, b) {
if ((((b === "sol")) && ((x < q_5)))) {
return v_on_15(x)} else {
return chord_on_10(x)};

}), qs_13, bass_14);
const v0_20 = (((((squint_core.nth(bass_14, 0) === "sol")) && ((squint_core.nth(bass_14, 1) === "sol")))) ? ((q_5 - 2)) : ((q_5 - 1)));
const fig_21 = (((squint_core.nth(bass_14, 1) === "sol")) ? (v_figure(k, p, v0_20, q_5)) : ((((squint_core.nth(bass_14, 2) === "sol")) ? ((((v_figure(k, p, q_5, (q_5 + 1)) === "sus43")) ? ("sus43") : ("plain"))) : ("plain"))));
const figured_22 = squint_core.mapv((function (ch, b) {
if (squint_core.truth_(((squint_core.truth_(ch)) ? (!(b == null)) : (ch)))) {
return t.figured(m_1, squint_core.get(ch, "name"), squint_core.get(ch, "seventh"), b)} else {
return "?"};

}), chords_19, bass_14);
const fm_23 = ((squint_core.every_QMARK_(squint_core.some_QMARK_, chords_19)) ? (formula(m_1, bass_14, chords_19, fig_21)) : (null));
return ({"figure": fig_21, "figured": figured_22, "key": k, "bass": bass_14, "hold": (n_2 - 1 - q_5), "at": q_5, "shape": `${squint_core.mapv((function (_PERCENT_1) {
if (!(_PERCENT_1 == null)) {
return squint_core.name(_PERCENT_1)} else {
return "?"};

}), bass_14).join("–")??''}${" · "}${figured_22.join(" – ")??''}${" in "}${m_1??''}`, "formula": fm_23, "chords": chords_19});

};

export { v_figure, voices, read_chord, degrees, sounding, read_cadence, pitches_at, final_at, formula, read_in }

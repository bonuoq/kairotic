// SPDX-License-Identifier: MPL-2.0
// GENERATED from engine/tonal.cljc by Squint 0.16.220 (tools/compile.mjs): do not edit; edit the .cljc and compile again.
import * as squint_core from './squint-core.mjs';
var pc = function (n) {
return squint_core.mod((squint_core.mod(n, 12) + 12), 12);

};
var letters = ["c", "d", "e", "f", "g", "a", "b"];
var letter_fifths = ({"c": 0, "d": 2, "e": 4, "f": -1, "g": 1, "a": 3, "b": 5});
var fifths_pc = function (f) {
return pc((7 * f));

};
var spelled_fifths = function (s) {
return squint_core.reduce((function (acc, ch) {
if ((((ch === "#")) || ((ch === "♯")))) {
return (acc + 7)} else {
if ((((ch === "b")) || ((((ch === "♭")) || ((ch === "-")))))) {
return (acc - 7)} else {
return acc}};

}), squint_core.get(letter_fifths, squint_core.subs(s, 0, 1).toLowerCase()), squint_core.subs(s, 1));

};
var fifths_name = function (f) {
const alter_1 = Math.floor(((f + 1) / 7));
const base_2 = (f - (7 * alter_1));
const letter_3 = squint_core.some((function (p__21) {
const vec___4_7 = p__21;
const l_8 = squint_core.nth(vec___4_7, 0, null);
const v_9 = squint_core.nth(vec___4_7, 1, null);
if ((v_9 === base_2)) {
return l_8;
};

}), letter_fifths);
return `${letter_3??''}${(() => {
const G__22_10 = alter_1;
switch (G__22_10) {case 2:
return "##";

break;
case 1:
return "#";

break;
case -1:
return "b";

break;
case -2:
return "bb";

break;
default:
return ""};

})()??''}`;

};
var key_of = function (f, mode) {
const n_1 = fifths_name(f);
return ({"tonic": f, "mode": mode, "name": (((mode === "minor")) ? (`${n_1??''}m`) : (`${squint_core.subs(n_1, 0, 1).toUpperCase()??''}${squint_core.subs(n_1, 1)}`))});

};
var read_key = function (k) {
if (squint_core.string_QMARK_(k)) {
const vec___1_4 = k.split(" ");
const t_5 = squint_core.nth(vec___1_4, 0, null);
const m_6 = squint_core.nth(vec___1_4, 1, null);
return key_of(spelled_fifths(t_5), (((m_6 === "minor")) ? ("minor") : ("major")));
} else {
return key_of(spelled_fifths(squint_core.get(k, "tonic")), (((squint_core.get(k, "mode") === "minor")) ? ("minor") : ("major")))};

};
var same_key_QMARK_ = function (a, b) {
if ((squint_core.get(a, "tonic") === squint_core.get(b, "tonic"))) {
return (squint_core.get(a, "mode") === squint_core.get(b, "mode"))} else {
return false};

};
var tonic_pc = function (k) {
return fifths_pc(squint_core.get(k, "tonic"));

};
var signature = function (k) {
if ((squint_core.get(k, "mode") === "minor")) {
return (squint_core.get(k, "tonic") - 3)} else {
return squint_core.get(k, "tonic")};

};
var relative = function (k) {
if ((squint_core.get(k, "mode") === "major")) {
return key_of((squint_core.get(k, "tonic") + 3), "minor")} else {
return key_of((squint_core.get(k, "tonic") - 3), "major")};

};
var neighbours = function (k) {
const d_1 = key_of((squint_core.get(k, "tonic") + 1), squint_core.get(k, "mode"));
const s_2 = key_of((squint_core.get(k, "tonic") - 1), squint_core.get(k, "mode"));
const other_3 = (function (x) {
return key_of(squint_core.get(x, "tonic"), (((squint_core.get(x, "mode") === "minor")) ? ("major") : ("minor")));

});
return [["tonic", k], ["dominant", d_1], ["subdominant", s_2], ["relative", relative(k)], ["relative-dominant", relative(d_1)], ["relative-subdominant", relative(s_2)], ["parallel", other_3(k)], ["dominant-parallel", other_3(d_1)]];

};
var relation = function (a, b) {
return squint_core.some((function (p__23) {
const vec___1_4 = p__23;
const r_5 = squint_core.nth(vec___1_4, 0, null);
const k_6 = squint_core.nth(vec___1_4, 1, null);
if (squint_core.truth_(same_key_QMARK_(k_6, b))) {
return r_5;
};

}), neighbours(a));

};
var distance = function (a, b) {
if (squint_core.truth_(same_key_QMARK_(a, b))) {
return 0} else {
const ds_1 = Math.abs((signature(a) - signature(b)));
return (ds_1 + (((squint_core.get(a, "mode") === squint_core.get(b, "mode"))) ? (0) : (1)));
};

};
var syllables = ({"ti": 5, "di": 7, "sol": 1, "fi": 6, "do": 0, "li": 10, "re": 2, "la": 3, "te": -2, "mi": 4, "ra": -5, "ri": 9, "se": -6, "le": -4, "me": -3, "si": 8, "fa": -1});
var by_fifths = squint_core.into(({}), squint_core.map((function (p__24) {
const vec___1_4 = p__24;
const s_5 = squint_core.nth(vec___1_4, 0, null);
const f_6 = squint_core.nth(vec___1_4, 1, null);
return [f_6, s_5];

}), syllables));
var semis = function (d) {
return fifths_pc(squint_core.get(syllables, d));

};
var deg = function (k, midi) {
const r_1 = pc((midi - tonic_pc(k)));
return squint_core.some((function (f) {
if ((fifths_pc(f) === r_1)) {
return squint_core.get(by_fifths, f);
};

}), [0, 1, -1, 2, -2, 3, -3, 4, -4, 5, -5, 6]);

};
var chromatic = ["do", "ra", "re", "me", "mi", "fa", "fi", "sol", "le", "la", "te", "ti"];
var interval = function (a, b) {
return pc((semis(b) - semis(a)));

};
var scale = ({"major": (new Set (["do", "re", "mi", "fa", "sol", "la", "ti"])), "minor": (new Set (["ti", "sol", "do", "re", "la", "te", "le", "me", "fa"]))});
var chords = ({"major": ({"I": (new Set (["do", "mi", "sol"])), "ii": (new Set (["re", "fa", "la"])), "iii": (new Set (["mi", "sol", "ti"])), "IV": (new Set (["fa", "la", "do"])), "V": (new Set (["sol", "ti", "re"])), "vi": (new Set (["la", "do", "mi"])), "vii": (new Set (["ti", "re", "fa"])), "V/V": (new Set (["re", "fi", "la"]))}), "minor": ({"IV": (new Set (["fa", "la", "do"])), "VII": (new Set (["te", "re", "fa"])), "I": (new Set (["do", "mi", "sol"])), "vii": (new Set (["ti", "re", "fa"])), "ii": (new Set (["re", "fa", "le"])), "iv": (new Set (["fa", "le", "do"])), "V/V": (new Set (["re", "fi", "la"])), "V": (new Set (["sol", "ti", "re"])), "VI": (new Set (["le", "do", "me"])), "III": (new Set (["me", "sol", "te"])), "i": (new Set (["do", "me", "sol"]))})});
var sevenths = ({"major": ({"I": "ti", "ii": "do", "iii": "re", "IV": "mi", "V": "fa", "vi": "sol", "vii": "la", "V/V": "do"}), "minor": ({"VII": "le", "I": "te", "vii": "le", "ii": "do", "iv": "me", "V/V": "do", "V": "fa", "VI": "sol", "III": "re", "i": "te"})});
var roots = ({"IV": "fa", "VII": "te", "I": "do", "vii": "ti", "ii": "re", "iii": "mi", "iv": "fa", "V/V": "re", "V": "sol", "VI": "le", "III": "me", "i": "do", "vi": "la"});
var chord = function (m, c) {
return squint_core.get(squint_core.get(chords, m), c);

};
var chords_over = function (m, b) {
return squint_core.vec(squint_core.keep((function (p__25) {
const vec___1_4 = p__25;
const c_5 = squint_core.nth(vec___1_4, 0, null);
const ds_6 = squint_core.nth(vec___1_4, 1, null);
if (squint_core.contains_QMARK_(ds_6, b)) {
return c_5;
};

}), squint_core.get(chords, m)));

};
var seventh = function (m, c) {
const s_1 = squint_core.get(squint_core.get(sevenths, m), c);
if (!(s_1 == null)) {
return squint_core.conj(chord(m, c), s_1)} else {
return chord(m, c)};

};
var resolves_to = function (m, c) {
const ds_1 = seventh(m, c);
const r_2 = squint_core.get(roots, c);
const shape_3 = squint_core.set(squint_core.map((function (_PERCENT_1) {
return interval(r_2, _PERCENT_1);

}), ds_1));
const is_QMARK__4 = (function (xs) {
if ((squint_core.count(ds_1) === 4)) {
return squint_core.every_QMARK_((function (_PERCENT_1) {
return squint_core.contains_QMARK_(shape_3, _PERCENT_1);

}), xs)} else {
return false};

});
if (squint_core.truth_(is_QMARK__4([0, 4, 7, 10]))) {
return pc((semis(r_2) + 5))} else {
if (squint_core.truth_((() => {
const or_5_6 = is_QMARK__4([0, 3, 6, 9]);
if (squint_core.truth_(or_5_6)) {
return or_5_6} else {
return is_QMARK__4([0, 3, 6, 10])};

})())) {
return pc((semis(r_2) + 1))} else {
return null}};

};
var root_semis = function (c) {
return semis(squint_core.get(roots, c));

};
var figured = function (m, c, sev_QMARK_, bass) {
const iv_1 = interval(squint_core.get(roots, c), bass);
const fig_2 = ((squint_core.truth_(sev_QMARK_)) ? ((((iv_1 === 0)) ? ("7") : (((squint_core.contains_QMARK_((new Set ([3, 4])), iv_1)) ? ("6/5") : (((squint_core.contains_QMARK_((new Set ([6, 7, 8])), iv_1)) ? ("4/3") : ("4/2"))))))) : ((((iv_1 === 0)) ? ("") : (((squint_core.contains_QMARK_((new Set ([3, 4])), iv_1)) ? ("6") : ("6/4"))))));
if ((c === "V/V")) {
return `V${fig_2??''}${"/V"}`} else {
return `${squint_core.name(c)}${fig_2??''}`};

};

export { letter_fifths, spelled_fifths, read_key, fifths_name, scale, roots, resolves_to, same_key_QMARK_, fifths_pc, syllables, figured, chromatic, seventh, interval, root_semis, neighbours, chords_over, key_of, distance, signature, by_fifths, chord, sevenths, semis, deg, tonic_pc, relative, chords, letters, pc, relation }

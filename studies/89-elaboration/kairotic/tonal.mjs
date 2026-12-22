// SPDX-License-Identifier: MPL-2.0
// GENERATED from engine/tonal.cljc by Squint 0.16.220 (tools/compile.mjs): do not edit; edit the .cljc and compile again.
import * as squint_core from './squint-core.mjs';
var pc = function (n) {
return squint_core.mod((squint_core.mod(n, 12) + 12), 12);

};
var letter = ({"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11});
var tonic_pc = function (s) {
return squint_core.reduce((function (acc, ch) {
if ((((ch === "#")) || ((ch === "♯")))) {
return (acc + 1)} else {
if ((((ch === "b")) || ((((ch === "♭")) || ((ch === "-")))))) {
return (acc - 1)} else {
return acc}};

}), squint_core.get(letter, squint_core.subs(s, 0, 1)), squint_core.subs(s, 1));

};
var major_names = ["C", "Db", "D", "Eb", "E", "F", "F#", "G", "Ab", "A", "Bb", "B"];
var minor_names = ["C", "C#", "D", "Eb", "E", "F", "F#", "G", "G#", "A", "Bb", "B"];
var key_of = function (t, mode) {
const t_1 = pc(t);
return ({"tonic": t_1, "mode": mode, "name": `${squint_core.get((((mode === "minor")) ? (minor_names) : (major_names)), t_1)??''}${" "}${mode??''}`});

};
var read_key = function (k) {
if (squint_core.string_QMARK_(k)) {
const vec___1_4 = k.split(" ");
const t_5 = squint_core.nth(vec___1_4, 0, null);
const m_6 = squint_core.nth(vec___1_4, 1, null);
return key_of(tonic_pc(t_5), (((m_6 === "minor")) ? ("minor") : ("major")));
} else {
return key_of(tonic_pc(squint_core.get(k, "tonic")), (((squint_core.get(k, "mode") === "minor")) ? ("minor") : ("major")))};

};
var relative = function (k) {
if ((squint_core.get(k, "mode") === "major")) {
return key_of((squint_core.get(k, "tonic") + 9), "minor")} else {
return key_of((squint_core.get(k, "tonic") + 3), "major")};

};
var fifth_up = function (k) {
return key_of((squint_core.get(k, "tonic") + 7), squint_core.get(k, "mode"));

};
var fifth_down = function (k) {
return key_of((squint_core.get(k, "tonic") + 5), squint_core.get(k, "mode"));

};
var neighbours = function (k) {
const d_1 = fifth_up(k);
const s_2 = fifth_down(k);
return [["tonic", k], ["dominant", d_1], ["subdominant", s_2], ["relative", relative(k)], ["relative-dominant", relative(d_1)], ["relative-subdominant", relative(s_2)]];

};
var relation = function (a, b) {
return squint_core.some((function (p__5) {
const vec___1_4 = p__5;
const r_5 = squint_core.nth(vec___1_4, 0, null);
const k_6 = squint_core.nth(vec___1_4, 1, null);
if ((((squint_core.get(k_6, "tonic") === squint_core.get(b, "tonic"))) && ((squint_core.get(k_6, "mode") === squint_core.get(b, "mode"))))) {
return r_5;
};

}), neighbours(a));

};
var over = function (k, n) {
return pc((n - squint_core.get(k, "tonic")));

};
var scale = ({"major": (new Set ([0, 2, 4, 5, 7, 9, 11])), "minor": (new Set ([0, 2, 3, 5, 7, 8, 9, 10, 11]))});
var chords = ({"major": ({"I": (new Set ([0, 4, 7])), "ii": (new Set ([2, 5, 9])), "iii": (new Set ([4, 7, 11])), "IV": (new Set ([5, 9, 0])), "V": (new Set ([7, 11, 2])), "vi": (new Set ([9, 0, 4])), "vii": (new Set ([11, 2, 5])), "V/V": (new Set ([2, 6, 9]))}), "minor": ({"IV": (new Set ([5, 9, 0])), "I": (new Set ([0, 4, 7])), "vii": (new Set ([11, 2, 5])), "ii": (new Set ([2, 5, 8])), "iv": (new Set ([5, 8, 0])), "V/V": (new Set ([2, 6, 9])), "V": (new Set ([7, 11, 2])), "VI": (new Set ([8, 0, 3])), "III": (new Set ([3, 7, 10])), "i": (new Set ([0, 3, 7]))})});
var chord = function (m, c) {
return squint_core.get(squint_core.get(chords, m), c);

};
var chords_over = function (m, b) {
return squint_core.vec(squint_core.keep((function (p__6) {
const vec___1_4 = p__6;
const c_5 = squint_core.nth(vec___1_4, 0, null);
const pcs_6 = squint_core.nth(vec___1_4, 1, null);
if (squint_core.contains_QMARK_(pcs_6, b)) {
return c_5;
};

}), squint_core.get(chords, m)));

};
var seventh = function (m, c) {
const pcs_1 = chord(m, c);
if ((c === "V")) {
return pcs_1} else {
const root_2 = squint_core.some((function (r) {
if (((((squint_core.contains_QMARK_(pcs_1, pc((r + 7)))) || (squint_core.contains_QMARK_(pcs_1, pc((r + 6)))))) && (((squint_core.contains_QMARK_(pcs_1, pc((r + 3)))) || (squint_core.contains_QMARK_(pcs_1, pc((r + 4)))))))) {
return r;
};

}), pcs_1);
const sev_3 = ((!(root_2 == null)) ? (squint_core.some((function (d) {
const x_4 = pc((root_2 + d));
if (squint_core.contains_QMARK_(squint_core.get(scale, m), x_4)) {
return x_4;
};

}), [10, 11, 9])) : (null));
if (!(sev_3 == null)) {
return squint_core.conj(pcs_1, sev_3)} else {
return pcs_1};
};

};
var root = function (m, c) {
const pcs_1 = chord(m, c);
return squint_core.some((function (r) {
if (((((squint_core.contains_QMARK_(pcs_1, pc((r + 7)))) || (squint_core.contains_QMARK_(pcs_1, pc((r + 6)))))) && (((squint_core.contains_QMARK_(pcs_1, pc((r + 3)))) || (squint_core.contains_QMARK_(pcs_1, pc((r + 4)))))))) {
return r;
};

}), pcs_1);

};
var resolves_to = function (m, c) {
const pcs_1 = seventh(m, c);
const shape_QMARK__2 = (function (r, shape) {
if ((squint_core.count(pcs_1) === 4)) {
return squint_core.every_QMARK_((function (_PERCENT_1) {
return squint_core.contains_QMARK_(pcs_1, pc((r + _PERCENT_1)));

}), shape)} else {
return false};

});
return squint_core.some((function (r) {
if (squint_core.truth_(shape_QMARK__2(r, [0, 4, 7, 10]))) {
return pc((r + 5))} else {
if (squint_core.truth_((() => {
const or_3_4 = shape_QMARK__2(r, [0, 3, 6, 9]);
if (squint_core.truth_(or_3_4)) {
return or_3_4} else {
return shape_QMARK__2(r, [0, 3, 6, 10])};

})())) {
return pc((r + 1))} else {
return null}};

}), pcs_1);

};

export { major_names, read_key, fifth_up, scale, over, resolves_to, root, seventh, neighbours, chords_over, key_of, chord, fifth_down, tonic_pc, relative, chords, minor_names, pc, letter, relation }

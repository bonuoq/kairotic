// SPDX-License-Identifier: MPL-2.0
// GENERATED from engine/mei.cljc by Squint 0.16.220 (tools/compile.mjs): do not edit; edit the .cljc and compile again.
import * as squint_core from './squint-core.mjs';
import * as export$ from '../../_shared/export.mjs';
import { N, midi, name, tie } from './skeleton.mjs';
var offer = export$.offer;
var given = function (sys) {
return squint_core.get(sys, "notes");

};
var skeleton = function (sys, trace) {
const K_1 = squint_core.get(squint_core.get(sys, "g"), "K");
const voice_2 = [];
for (let G__3 of squint_core.iterable(squint_core.map_indexed(squint_core.vector, squint_core.get(squint_core.get(trace, "skeleton"), "U")))) {
const vec___4_7 = G__3;
const t_8 = squint_core.nth(vec___4_7, 0, null);
const c_9 = squint_core.nth(vec___4_7, 1, null);
tie(voice_2, ({"code": c_9, "name": name(K_1, c_9), "midi": midi(K_1, c_9), "on": (4 * t_8), "len": (((t_8 === (N - 1))) ? (8) : (4))}))
};
return voice_2;

};
var staff = function (label, notes) {
return ({"label": label, "clef": ((((squint_core.reduce(squint_core._PLUS_, 0, squint_core.mapv("midi", notes)) / squint_core.count(notes)) < 57)) ? ("F") : ("G")), "notes": squint_core.mapv((function (n) {
return ({"name": squint_core.get(n, "name"), "units": squint_core.get(n, "len")});

}), notes)});

};
var score = function (sys, trace, with_skeleton) {
const g_1 = squint_core.get(sys, "g");
const theirs_2 = staff("given", given(sys));
const ours_3 = staff("made", squint_core.get(trace, "voice"));
return export$.exportMei(({"title": `${"Tetrachord, "}${squint_core.get(g_1, "degrees")??''}${" in "}${squint_core.get(squint_core.get(g_1, "key"), "tonic")??''}${" "}${squint_core.get(g_1, "mode")??''}`, "source": "Kairotic Study 93 · tetrachord", "key": squint_core.get(g_1, "key"), "unitDen": 8, "unitsPerBar": 8, "meter": [4, 4], "voices": squint_core.into((((squint_core.get(g_1, "place") === "above")) ? ([theirs_2, ours_3]) : ([ours_3, theirs_2])), ((squint_core.truth_(Boolean(with_skeleton))) ? ([staff("skeleton", skeleton(sys, trace))]) : ([]))), "root": ({"study": "93 · tetrachord", "mould": squint_core.get(squint_core.nth(trace, 0), "chosen"), "skeleton": squint_core.get(squint_core.get(trace, "skeleton"), "names"), "figures": squint_core.mapv((function (_PERCENT_1) {
const or_4_5 = squint_core.get(_PERCENT_1, "chosen");
if (squint_core.truth_(or_4_5)) {
return or_4_5} else {
return "none"};

}), squint_core.filterv((function (_PERCENT_1) {
return (squint_core.get(_PERCENT_1, "step") === "figures");

}), trace))})}));

};

export { offer, given, skeleton, score }

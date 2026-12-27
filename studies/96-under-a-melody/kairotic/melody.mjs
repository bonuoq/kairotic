// SPDX-License-Identifier: MPL-2.0
// GENERATED from engine/melody.cljc by Squint 0.16.220 (tools/compile.mjs): do not edit; edit the .cljc and compile again.
import * as squint_core from './squint-core.mjs';
import { readEdn, readText } from '../../75-voice/kairotic/edn.mjs';
var key_name = function (p__1) {
const map___1_3 = p__1;
const map___1_4 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___1_3))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___1_3))) ? (map___1_3) : (squint_core.seq_to_map_for_destructuring(map___1_3)))) : (map___1_3));
const tonic_5 = squint_core.get(map___1_4, "tonic");
const mode_6 = squint_core.get(map___1_4, "mode");
const t_7 = tonic_5.replace("♭", "b").replace("♯", "#");
if ((mode_6 === "minor")) {
return `${t_7.slice(0, 1).toLowerCase()??''}${t_7.slice(1)??''}m`} else {
return t_7};

};
var corpus_key = function (text) {
const vec___1_4 = text.split(" ");
const tonic_5 = squint_core.nth(vec___1_4, 0, null);
const mode_6 = squint_core.nth(vec___1_4, 1, null);
return key_name(({"tonic": tonic_5, "mode": mode_6}));

};
var notes = function (soprano, strong) {
return squint_core.vec(squint_core.map_indexed((function (i, m) {
return ({"midi": m, "quarters": 1, "strong": [Boolean(squint_core.nth(strong, i))]});

}), soprano));

};
var upbeat = function (strong) {
const i_1 = strong.findIndex((function (x) {
return Boolean(x);

}));
if ((i_1 > 0)) {
return i_1} else {
return 0};

};
var stretched = function (ns, n) {
if ((n === 1)) {
return ns} else {
return squint_core.mapv((function (x) {
const q_1 = (n * squint_core.get(x, "quarters"));
return squint_core.assoc(x, "quarters", q_1, "strong", squint_core.mapv((function (_PERCENT_1) {
return (squint_core.mod(_PERCENT_1, 2) === 0);

}), squint_core.range(q_1)));

}), ns)};

};
var loadMelodies = async function () {
return squint_core.mapv((function (m) {
const from_1 = key_name(squint_core.get(m, "key"));
return ({"id": squint_core.get(m, "id"), "name": squint_core.get(m, "name"), "ref": squint_core.get(m, "ref"), "from": from_1, "phrases": squint_core.mapv((function (p) {
return ({"from": from_1, "beats": squint_core.nth(squint_core.get(m, "meter"), 0), "upbeat": upbeat(squint_core.get(p, "strong")), "notes": notes(squint_core.get(p, "soprano"), squint_core.get(p, "strong"))});

}), squint_core.get(m, "phrases"))});

}), readEdn((await readText((new URL("../../94-figured-bass/melodies.edn", import.meta.url))))));

};
var phrase = function (p) {
const keys_1 = squint_core.get(p, "keys");
const to_2 = corpus_key(keys_1.at(-1));
const n_3 = squint_core.count(keys_1);
const entry_4 = (() => {
let i_5 = n_3;
while(true){
if ((((i_5 > 0)) && ((corpus_key(squint_core.nth(keys_1, (i_5 - 1))) === to_2)))) {
let G__6 = (i_5 - 1);
i_5 = G__6;
continue;
} else {
return i_5};
;break;
}

})();
return ({"id": squint_core.get(p, "id"), "from": corpus_key(squint_core.nth(keys_1, 0)), "to": to_2, "entry": (((((entry_4 > 0)) && ((entry_4 < n_3)))) ? (entry_4) : (null)), "beats": ((squint_core.truth_(squint_core.get(p, "meter").startsWith("3"))) ? (3) : (4)), "upbeat": upbeat(squint_core.get(p, "strong")), "notes": notes(squint_core.mapv((function (_PERCENT_1) {
return squint_core.nth(_PERCENT_1, 0);

}), squint_core.get(p, "satb")), squint_core.get(p, "strong"))});

};
var chorales = function (phrases) {
const by_1 = (new Map());
for (let G__2 of squint_core.iterable(phrases)) {
const p_3 = G__2;
if ((((squint_core.mod(squint_core.get(p_3, "chorale"), 5) === 0)) && ((squint_core.count(squint_core.get(p_3, "satb")) >= 3)))) {
if (squint_core.truth_(by_1.has(squint_core.get(p_3, "chorale")))) {
} else {
by_1.set(squint_core.get(p_3, "chorale"), ({"id": `chorale-${squint_core.get(p_3, "chorale")??''}`, "name": `${"Chorale "}${squint_core.get(p_3, "chorale")??''}${", "}${squint_core.get(p_3, "title")??''}`, "ref": "Bach's soprano, one of the chorales the engines were not calibrated on", "phrases": []}))};
squint_core.get(by_1.get(squint_core.get(p_3, "chorale")), "phrases").push(phrase(p_3))}
};
return squint_core.vec(by_1.values());

};
var steps = ({"c": 0, "d": 2, "e": 4, "f": 5, "g": 7, "a": 9, "b": 11});
var read_melody = function (text, beats) {
const out_1 = [];
const tokens_2 = text.replace((new RegExp("\\|", "g")), " | ").split((new RegExp("\\s+"))).filter((function (t) {
return !(t === "");

}));
let i_3 = 0;
let oct_4 = 4;
let q_5 = 0;
let upbeat_6 = null;
while(true){
if ((i_3 < squint_core.count(tokens_2))) {
const t_7 = squint_core.nth(tokens_2, i_3);
if ((t_7 === "|")) {
let G__8 = (i_3 + 1);
let G__9 = oct_4;
let G__10 = q_5;
let G__11 = (((upbeat_6 == null)) ? (squint_core.mod(q_5, beats)) : (upbeat_6));
i_3 = G__8;
oct_4 = G__9;
q_5 = G__10;
upbeat_6 = G__11;
continue;
} else {
const m_12 = t_7.match((new RegExp("^([A-Ga-g])(##|#|bb|b)?(\\d)?(?::(\\d+))?$")));
if ((m_12 == null)) {
return ({"error": `${"\""}${t_7??''}${"\" is not a note: write them as C5, F#4 or Bb4:2"}`})} else {
const o_13 = ((squint_core.truth_(squint_core.nth(m_12, 3))) ? (Number(squint_core.nth(m_12, 3))) : (oct_4));
const n_14 = ((squint_core.truth_(squint_core.nth(m_12, 4))) ? (Number(squint_core.nth(m_12, 4))) : (1));
const midi_15 = ((12 * (o_13 + 1)) + squint_core.get(steps, squint_core.nth(m_12, 1).toLowerCase()) + ((G__2, G__3)=>(G__3 in G__2 ? G__2[G__3] : 0))(({"##": 2, "#": 1, "b": -1, "bb": -2}), (() => {
const or_16_17 = squint_core.nth(m_12, 2);
if (squint_core.truth_(or_16_17)) {
return or_16_17} else {
return ""};

})()));
if ((((n_14 < 1)) || ((n_14 > 16)))) {
return ({"error": `${"\""}${t_7??''}${"\": a note lasts from 1 to 16 quarters"}`})} else {
out_1.push(({"midi": midi_15, "quarters": n_14, "at": q_5}));
let G__18 = (i_3 + 1);
let G__19 = o_13;
let G__20 = (q_5 + n_14);
let G__21 = upbeat_6;
i_3 = G__18;
oct_4 = G__19;
q_5 = G__20;
upbeat_6 = G__21;
continue;
};
};
};
} else {
if ((squint_core.count(out_1) < 3)) {
return ({"error": "write three notes or more"})} else {
if ((q_5 > 64)) {
return ({"error": "a phrase has 64 quarters at most"})} else {
return ({"beats": beats, "upbeat": ((squint_core.truth_(upbeat_6)) ? (upbeat_6) : (0)), "notes": squint_core.mapv((function (x) {
return ({"midi": squint_core.get(x, "midi"), "quarters": squint_core.get(x, "quarters"), "strong": squint_core.mapv((function (k) {
const b_22 = squint_core.mod((((squint_core.get(x, "at") + k) - ((squint_core.truth_(upbeat_6)) ? (upbeat_6) : (0))) + (64 * beats)), beats);
if ((b_22 === 0)) {
return true} else {
if ((beats === 4)) {
return (b_22 === 2)} else {
return false}};

}), squint_core.range(squint_core.get(x, "quarters")))});

}), out_1)})}}};
;break;
}
;

};

export { key_name, notes, stretched, loadMelodies, phrase, chorales, read_melody }

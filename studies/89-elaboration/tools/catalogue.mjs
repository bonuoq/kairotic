// SPDX-License-Identifier: MPL-2.0
// GENERATED from tools/catalogue.cljc by Squint 0.16.220 (tools/compile.mjs): do not edit; edit the .cljc and compile again.
import * as squint_core from '../kairotic/squint-core.mjs';
import * as fs from 'node:fs';
import { PHRASES, heldOut } from './corpus.mjs';
import * as r from '../kairotic/reading.mjs';
import * as t from '../kairotic/tonal.mjs';
var phrases = squint_core.filterv((function (_PERCENT_1) {
return (squint_core.count(squint_core.get(_PERCENT_1, "satb")) >= 3);

}), PHRASES);
var last_of = squint_core.reduce((function (m, p) {
return squint_core.assoc(m, squint_core.get(p, "chorale"), squint_core.get(p, "id"));

}), ({}), phrases);
var entries = squint_core.mapv((function (p) {
const c_1 = r.read_cadence(p, squint_core._EQ_(squint_core.get(last_of, squint_core.get(p, "chorale")), squint_core.get(p, "id")));
const at_2 = squint_core.get(c_1, "at");
const sop_3 = squint_core.mapv(squint_core.first, squint_core.get(p, "satb"));
return ({"figure": squint_core.get(c_1, "figure"), "figured": squint_core.get(c_1, "figured"), "key": squint_core.get(squint_core.get(c_1, "key"), "name"), "soprano": squint_core.mapv((function (_PERCENT_1) {
return t.deg(squint_core.get(c_1, "key"), squint_core.nth(sop_3, _PERCENT_1));

}), [(at_2 - 1), at_2]), "bass": squint_core.get(c_1, "bass"), "mode": squint_core.get(squint_core.get(c_1, "key"), "mode"), "hold": squint_core.get(c_1, "hold"), "chorale": squint_core.get(p, "chorale"), "id": squint_core.get(p, "id"), "shape": squint_core.get(c_1, "shape"), "formula": (() => {
const or_4_5 = squint_core.get(c_1, "formula");
if (squint_core.truth_(or_4_5)) {
return or_4_5} else {
return null};

})(), "heldOut": heldOut(squint_core.get(p, "chorale"))});

}), phrases);
var fields = ["about", "entries", "id", "chorale", "heldOut", "key", "mode", "soprano", "bass", "figured", "figure", "formula", "hold", "shape"];
var text = JSON.stringify(({"about": "Bach's chorale cadences as Study 89 reads them (tools/catalogue.mjs, engine/reading.cljc). From the chorales of studies/_shared/chorales (CC BY-NC-SA 4.0): this file is under the same licence and stays in the study.", "entries": entries}), fields, 0).replaceAll("},{", "},\n{");
var file = (new URL("../data/catalogue.json", import.meta.url));
if (squint_core.truth_(process.argv.includes("--check"))) {
if (!(fs.readFileSync(file, "utf8") === `${text??''}${"\n"}`)) {
console.error("✗ data/catalogue.json is not what the reader reads: run tools/catalogue.mjs");
process.exit(1)} else {
squint_core.println("✓ data/catalogue.json up to date")}} else {
fs.writeFileSync(file, `${text??''}${"\n"}`)};
var commonest = function (xs) {
return squint_core.sort_by((function (_PERCENT_1) {
return (-(squint_core.second(_PERCENT_1)));

}), squint_core.frequencies(xs));

};
let n100 = squint_core.count(entries);
let named101 = squint_core.count(squint_core.filter("formula", entries));
squint_core.println(`${n100??''}${" phrases; "}${named101??''}${" ("}${((100 * named101) / n100).toFixed(1)??''}${" %) an instance of a formula"}`);
for (let G__1 of squint_core.iterable(commonest(squint_core.map((function (_PERCENT_1) {
const or_2_3 = squint_core.get(_PERCENT_1, "formula");
if (squint_core.truth_(or_2_3)) {
return or_2_3} else {
return "none"};

}), entries)))) {
let vec___4102 = G__1;
let f103 = squint_core.nth(vec___4102, 0, null);
let n104 = squint_core.nth(vec___4102, 1, null);
squint_core.println(`${"  "}${f103.padEnd(14)??''}${" "}${n104??''}`)
};
squint_core.println("no formula, by shape (the bass in movable do · his chords · the mode), commonest first:");
for (let G__1 of squint_core.iterable(squint_core.take(30, commonest(squint_core.map("shape", squint_core.remove("formula", entries)))))) {
let vec___2105 = G__1;
let s106 = squint_core.nth(vec___2105, 0, null);
let n107 = squint_core.nth(vec___2105, 1, null);
squint_core.println(`${"  "}${`${n107??''}`.padStart(3)??''}${"  "}${s106??''}`)
};

export { phrases, last_of, entries, fields, text, file, commonest }

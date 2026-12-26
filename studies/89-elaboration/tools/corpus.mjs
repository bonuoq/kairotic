// SPDX-License-Identifier: MPL-2.0
// GENERATED from tools/corpus.cljc by Squint 0.16.220 (tools/compile.mjs): do not edit; edit the .cljc and compile again.
import * as squint_core from '../kairotic/squint-core.mjs';
import * as fs from 'node:fs';
var PHRASES = JSON.parse(fs.readFileSync((new URL("../../_shared/chorales/phrases.json", import.meta.url)), "utf8")).phrases;
var heldOut = function (c) {
return (0 === squint_core.mod(Number(c), 5));

};
var chorales = function () {
const by_1 = (new Map());
for (let G__2 of squint_core.iterable(PHRASES)) {
const p_3 = G__2;
if ((squint_core.count(squint_core.get(p_3, "satb")) >= 3)) {
if (squint_core.truth_(by_1.has(squint_core.get(p_3, "chorale")))) {
} else {
by_1.set(squint_core.get(p_3, "chorale"), ({"chorale": squint_core.get(p_3, "chorale"), "key": squint_core.get(p_3, "key"), "phrases": []}))};
squint_core.get(by_1.get(squint_core.get(p_3, "chorale")), "phrases").push(({"id": squint_core.get(p_3, "id"), "soprano": squint_core.mapv(squint_core.first, squint_core.get(p_3, "satb")), "strong": squint_core.get(p_3, "strong"), "satb": squint_core.get(p_3, "satb"), "keys": squint_core.get(p_3, "keys"), "lines": squint_core.get(p_3, "lines")}))}
};
return squint_core.vec(by_1.values());

};

export { PHRASES, heldOut, chorales }

// SPDX-License-Identifier: MPL-2.0
// GENERATED from engine/load.cljc by Squint 0.16.220 (tools/compile.mjs): do not edit; edit the .cljc and compile again.
import * as squint_core from './squint-core.mjs';
import { readEdn, readText } from '../../75-voice/kairotic/edn.mjs';
var loadExamples = async function () {
return squint_core.get(readEdn((await readText((new URL("../reger.edn", import.meta.url))))), "examples");

};
var loadEnharmonies = async function () {
return squint_core.mapv((function (_PERCENT_1) {
return squint_core.assoc(_PERCENT_1, "enharmonic", true);

}), squint_core.get(readEdn((await readText((new URL("../ijzerman.edn", import.meta.url))))), "examples"));

};

export { loadExamples, loadEnharmonies }

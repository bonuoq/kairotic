// SPDX-License-Identifier: MPL-2.0
// Study 96 · the engine's build: engine/*.cljc compiled to kairotic/*.mjs by Squint (studies/_shared/compile.mjs).
//   npm install --no-save squint-cljs@0.16.220
//   node studies/96-under-a-melody/tools/compile.mjs           writes the .mjs
//   node studies/96-under-a-melody/tools/compile.mjs --check   fails if a kept .mjs is not what its .cljc compiles to
import { compileStudy } from "../../_shared/compile.mjs";

await compileStudy(new URL("../", import.meta.url), { tools: true });

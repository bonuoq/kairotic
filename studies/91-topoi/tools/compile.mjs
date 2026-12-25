// SPDX-License-Identifier: MPL-2.0
// Study 91 · the contract's build: engine/*.cljc compiled to kairotic/*.mjs by Squint (studies/_shared/compile.mjs).
//   npm install --no-save squint-cljs@0.16.220
//   node studies/91-topoi/tools/compile.mjs           writes the .mjs
//   node studies/91-topoi/tools/compile.mjs --check   fails if a kept .mjs is not what its .cljc compiles to
import { compileStudy } from "../../_shared/compile.mjs";

await compileStudy(new URL("../", import.meta.url));

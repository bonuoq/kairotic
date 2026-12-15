// SPDX-License-Identifier: MPL-2.0
// Kairotic · Study 84 · the corpus as JSON lines, a step a line ({v, origin, source, step, intent, before, ops}):
//   node studies/84-futuribles/kairotic/export.mjs > kairotic-corpus.jsonl
import { readFileSync } from "node:fs";
import * as C from "./corpus.mjs";
const at = (p) => new URL(p, import.meta.url);
const cat = (await import(at("../../../docs/tutorials/catalog.mjs").href)).default;
const steps = [...C.fromTutorials(cat), ...C.fromHelp(readFileSync(at("../../../core/kairotic/help.cljs"), "utf8"))];
for (const s of steps) process.stdout.write(JSON.stringify(s) + "\n");
process.stderr.write(JSON.stringify(C.counts(steps)) + "\n");

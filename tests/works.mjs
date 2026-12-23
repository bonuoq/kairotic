// SPDX-License-Identifier: MPL-2.0
// The example works (examples/works, #382) are data that can be read whole: every step does something and says why, in
// English and Spanish; every work make.mjs knows is there, and no other. node tests/works.mjs
import { readFileSync, readdirSync } from "node:fs";

const dir = new URL("../examples/works/", import.meta.url), bad = [];
const both = (x, what) => { for (const l of ["en", "es"]) if (typeof x?.[l] !== "string" || !x[l].trim()) bad.push(`${what}: no ${l}`); };
const known = JSON.parse(readFileSync(new URL("make.mjs", dir), "utf8").match(/const WORKS = (\[[^\]]*\]);/)[1]);
const files = readdirSync(dir).filter((f) => f.endsWith(".mjs") && !["make.mjs", "hands.mjs"].includes(f)).map((f) => f.slice(0, -4));
if ([...known].sort().join() !== files.sort().join()) bad.push(`make.mjs makes ${known}, and there are ${files}`);
let steps = 0;
for (const id of files) {
  const { default: w } = await import(new URL(`${id}.mjs`, dir));
  if (w.id !== id) bad.push(`${id}: its id is ${w.id}`);
  both(w.title, `${id}, title`); both(w.branch, `${id}, branch`);
  w.steps.forEach((s, i) => { steps++; both(s, `${id}, step ${i + 1}`); if (typeof s.do !== "function") bad.push(`${id}, step ${i + 1}: does nothing`); });
}
if (bad.length) { console.error(bad.map((b) => "✗ " + b).join("\n")); process.exit(1); }
console.log(`${files.length} example works, ${steps} steps, each with its why in English and Spanish`);

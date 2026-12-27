// SPDX-License-Identifier: MPL-2.0
// The example works (examples/works, #382) are data that can be read whole (<id>.edn): every step does something with
// the hands of hands.mjs and says why, in English and Spanish; a box is named (:as) before it is used; every work
// make.mjs knows is there, and no other. node tests/works.mjs
import { readFileSync, readdirSync } from "node:fs";
import { readEdn } from "../packages/melopoeia/assets/edn.mjs";
import { toGraph } from "../packages/faust-units/assets/parse.mjs";
import { toFaust } from "../packages/faust-units/assets/graph.mjs";

const dir = new URL("../examples/works/", import.meta.url), bad = [];
const both = (x, what) => { for (const l of ["en", "es"]) if (typeof x?.[l] !== "string" || !x[l].trim()) bad.push(`${what}: no ${l}`); };
const known = JSON.parse(readFileSync(new URL("make.mjs", dir), "utf8").match(/const WORKS = (\[[^\]]*\]);/)[1]);
const files = readdirSync(dir).filter((f) => f.endsWith(".edn")).map((f) => f.slice(0, -4));
// the hands a gesture can name: those of hands.mjs, in kebab case
const HANDS = new Set([...readFileSync(new URL("hands.mjs", dir), "utf8").matchAll(/^    (\w+): async/gm)].map((m) => m[1].replace(/[A-Z]/g, (c) => "-" + c.toLowerCase())));
if ([...known].sort().join() !== files.sort().join()) bad.push(`make.mjs makes ${known}, and there are ${files}`);
// a work's EDN as readEdn reads it, but with a keyword told from a string: outside strings and comments, :name is read
// as "\u0000name" (a map's keys stay names); #work/text and #work/edn as the string or vector after them
const KW = "\u0000";
function read(text) {
  let out = "", i = 0;
  while (i < text.length) {
    const c = text[i];
    if (c === '"') { let j = i + 1; while (text[j] !== '"') j += text[j] === "\\" ? 2 : 1; out += text.slice(i, j + 1); i = j + 1; }
    else if (c === ";") { while (i < text.length && text[i] !== "\n") i++; }
    else if (c === "#" && text.startsWith("#work/", i)) { i = text.indexOf(" ", i); }
    else if (c === ":" && /[\s\[({]/.test(text[i - 1])) { let j = i + 1; while (j < text.length && !/[\s\])}"]/.test(text[j])) j++; out += JSON.stringify(KW + text.slice(i + 1, j)); i = j; }
    else { out += c; i++; }
  }
  const unkw = (x) => typeof x === "string" ? (x.startsWith(KW) ? x.slice(1) : x)
    : Array.isArray(x) ? x.map(unkw) : x && typeof x === "object" ? Object.fromEntries(Object.entries(x).map(([k, v]) => [unkw(k), unkw(v)])) : x;
  const kw = (x) => typeof x === "string" && x.startsWith(KW);
  const w = readEdn(out);
  // the gestures keep their keywords marked, the rest is plain data
  return { ...unkw(w), steps: w[KW + "steps"].map((s) => ({ ...unkw(s), do: s[KW + "do"] })), kw };
}

let steps = 0;
for (const id of files) {
  const w = read(readFileSync(new URL(`${id}.edn`, dir), "utf8"));
  if (w.id !== id) bad.push(`${id}: its id is ${w.id}`);
  both(w.title, `${id}, title`); both(w.branch, `${id}, branch`);
  const named = new Set();
  w.steps.forEach((s, i) => {
    const at = `${id}, step ${i + 1}`;
    steps++; both(s, at);
    if (!Array.isArray(s.do) || !s.do.length) bad.push(`${at}: does nothing`);
    for (const [h, ...args] of s.do || []) {
      const hand = w.kw(h) ? h.slice(1) : null;
      if (!HANDS.has(hand)) { bad.push(`${at}: no hand ${hand ? ":" + hand : JSON.stringify(h)}`); continue; }
      if (hand === "repl") continue;
      const as = args.indexOf(KW + "as");
      // a box is a keyword: a name given before, or the box's own id
      for (const [k, x] of args.entries()) if (w.kw(x) && (as < 0 || (k !== as && k !== as + 1)) && !named.has(x) && !/^\u0000b\d+$/.test(x)) bad.push(`${at}: :${x.slice(1)} names no box yet`);
      if (as >= 0) named.add(args[as + 1]);
    }
  });
}
// the sounds of a work (<id>/sounds.edn, Faust) open whole as a patch of @kairotic/faust-units: every function they
// call is in its vocabulary (none left as a box of code), and the patch is the same when written back as code
let sounds = 0;
for (const d of readdirSync(dir, { withFileTypes: true }).filter((e) => e.isDirectory())) {
  let text;
  try { text = readFileSync(new URL(`${d.name}/sounds.edn`, dir), "utf8"); } catch { continue; }
  for (const [k, src] of Object.entries(readEdn(text))) {
    const at = `${d.name}/sounds.edn ${k}`;
    sounds++;
    try {
      const g = toGraph(src), code = g.boxes.filter((b) => b.type === "faust").map((b) => b.args[0]);
      if (code.length) bad.push(`${at}: not read as a patch: ${code.join(" · ")}`);
      if (toGraph(toFaust(g)).boxes.length !== g.boxes.length) bad.push(`${at}: the patch written back as code is another`);
    } catch (e) { bad.push(`${at}: ${e.texts ? "faust-units does not know " + e.texts.join(" · ") : e.message}`); }
  }
}
if (bad.length) { console.error(bad.map((b) => "✗ " + b).join("\n")); process.exit(1); }
console.log(`${files.length} example works, ${steps} steps, each with its why in English and Spanish; ${sounds} sounds, each open whole as a patch`);

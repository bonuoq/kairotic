// SPDX-License-Identifier: MPL-2.0
// Builds the tutorials and the topics of the help that Kairotic opens as lessons (Study 18, #545):
//   docs/tutorials/<track>/<id>.md  →  docs/tutorials/catalog.edn  {:tutorials [{:id :track :order :title {:en :es}
//   docs/topics/<branch>/<id>.md                                                 :steps [{:title :note :try :code […]}]} …]
//                                                                    :topics [{… :branch :classes :tutorials :works} …]}
//
//   node docs/tutorials/build.mjs [copy/to/tutorials.edn …]
//
// A topic is a lesson with a card: the branch of the map it belongs to, the classes, tutorials and example works
// (examples/works) it leads to. Its first step is an example that sounds. Its notes may hold live values,
// {[:b3 0]}: the first number written in box :b3 (counted from 0), shown in the text and dragged there.
//
// The format (see README.md) reads as plain Markdown on GitHub:
//
//   # From patch to code | Del patch al código
//   track: patch-code
//   order: 1
//
//   ## A box | Una caja
//   keep: :b1 :b14     (optional, right under the title: the step starts clean, keeping only these boxes)
//   @en
//   Text of the step, with `code` and **bold**. Blank lines separate paragraphs.
//   @es
//   Texto del paso…
//   @try.en
//   Something to do here (optional).
//   @try.es
//   Algo que hacer aquí (opcional).
//   ```kairotic
//   (box :b1 "osc~ 220" 40 90)
//   ```
//
// The code of a step is made gesture by gesture when the lesson opens (one form, one event), so each
// step is a point in the history. A step without code is a note on the same point.
import { readFileSync, writeFileSync, readdirSync, statSync } from "node:fs";
import { join, dirname, basename, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { catalogue } from "../../site/edn.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const topicsDir = join(here, "..", "topics");
const TRACKS = ["patch-code", "theory", "composition", "dsp", "faust"];
// the branches of the map (docs/map.md), in its order: a topic's folder
export const BRANCHES = ["core", "patcher", "world", "audio", "listening", "notation", "rhythm", "composition", "claude"];
const WORKS = ["canon", "answer", "free-to-written", "tresillo", "drone", "wind", "second-voice", "keys"];
// a live value in a note: {[:b3 0]}, the number i of box :b3
const LIVE = /\{\[(:b\d+) (\d+)\]\}/g;

function bilingual(s, where) {
  const parts = s.split("|").map((x) => x.trim());
  if (parts.length > 2) throw new Error(`${where}: more than one | in a title`);
  return { en: parts[0], es: parts[1] ?? parts[0] };
}

// splits code into top-level forms, minding strings and comments
function forms(src, where) {
  const out = [];
  let depth = 0, start = -1, inStr = false, esc = false, comment = false;
  for (let i = 0; i < src.length; i++) {
    const c = src[i];
    if (comment) { if (c === "\n") comment = false; continue; }
    if (inStr) {
      if (esc) esc = false; else if (c === "\\") esc = true; else if (c === '"') inStr = false;
      continue;
    }
    if (c === ";") { comment = true; continue; }
    if (c === '"') { inStr = true; continue; }
    if (c === "(" || c === "[" || c === "{") { if (depth === 0) start = i; depth++; }
    else if (c === ")" || c === "]" || c === "}") {
      depth--;
      if (depth < 0) throw new Error(`${where}: unbalanced ${c}`);
      if (depth === 0) out.push(src.slice(start, i + 1).replace(/\s*\n\s*/g, " "));
    }
  }
  if (depth !== 0 || inStr) throw new Error(`${where}: unbalanced code`);
  return out;
}

function parse(text, file, kind) {
  const id = basename(file, ".md");
  const t = kind === "topic"
    ? { id, branch: basename(dirname(file)), order: 99, title: null, classes: [], tutorials: [], works: [], steps: [] }
    : { id, track: basename(dirname(file)), order: 99, title: null, steps: [] };
  let step = null, field = null, code = null;
  const lines = text.split(/\r?\n/);
  lines.forEach((line, n) => {
    const where = `${file}:${n + 1}`;
    if (code !== null) {
      if (/^```\s*$/.test(line)) { step.code.push(...forms(code, where)); code = null; }
      else code += line + "\n";
      return;
    }
    let m;
    if ((m = line.match(/^# (.+)$/)) && !t.title) { t.title = bilingual(m[1], where); return; }
    if (!step && (m = line.match(/^(id|track|order):\s*(.+)$/))) {
      t[m[1]] = m[1] === "order" ? Number(m[2]) : m[2].trim();
      return;
    }
    if (!step && kind === "topic" && (m = line.match(/^(classes|tutorials|works):\s*(.+)$/))) {
      t[m[1]] = m[2].trim().split(/\s*,\s*/).filter(Boolean);
      return;
    }
    if ((m = line.match(/^## (.+)$/))) {
      step = { title: bilingual(m[1], where), note: { en: "", es: "" }, try: { en: "", es: "" }, code: [] };
      t.steps.push(step); field = null; return;
    }
    // keep: :b1 :b14 — the step starts clean, keeping only these boxes (keep: with none, nothing)
    if (step && !field && !step.code.length && (m = line.match(/^keep:\s*(.*)$/))) {
      step.keep = m[1].trim().split(/[\s,]+/).filter(Boolean).map((k) => {
        if (!/^:b\d+$/.test(k)) throw new Error(`${where}: keep: names boxes, :b1 :b14 (not ${k})`);
        return k.slice(1);
      });
      return;
    }
    if ((m = line.match(/^@(en|es|try\.en|try\.es)\s*$/))) {
      if (!step) throw new Error(`${where}: @${m[1]} before the first step (## …)`);
      field = m[1]; return;
    }
    if (/^```kairotic\s*$/.test(line)) {
      if (!step) throw new Error(`${where}: code before the first step`);
      code = ""; return;
    }
    if (step && field) {
      const [k, l] = field.startsWith("try.") ? ["try", field.slice(4)] : ["note", field];
      step[k][l] += line + "\n";
    }
  });
  if (code !== null) throw new Error(`${file}: a code block is not closed`);
  if (!t.title) throw new Error(`${file}: no title (# English | Español)`);
  if (kind === "topic") {
    if (!BRANCHES.includes(t.branch)) throw new Error(`${file}: unknown branch ${t.branch} (${BRANCHES.join(", ")})`);
    for (const w of t.works) if (!WORKS.includes(w)) throw new Error(`${file}: unknown example work ${w} (${WORKS.join(", ")})`);
  } else if (!TRACKS.includes(t.track)) throw new Error(`${file}: unknown track ${t.track} (${TRACKS.join(", ")})`);
  if (!t.steps.length) throw new Error(`${file}: no steps (## …)`);
  t.steps.forEach((s, i) => {
    for (const k of ["note", "try"]) for (const l of ["en", "es"]) s[k][l] = s[k][l].trim();
    if (!s.note.en || !s.note.es) throw new Error(`${file}: step ${i + 1} needs @en and @es`);
    if (!!s.try.en !== !!s.try.es) throw new Error(`${file}: step ${i + 1} has @try in one language only`);
    // a live value names a box the lesson has written by then, and a number its text has
    let written = {};
    for (const [j, st] of t.steps.slice(0, i + 1).entries()) {
      if (st.keep) {
        for (const k of st.keep) if (!(":" + k in written)) throw new Error(`${file}: step ${j + 1} keeps :${k}, which is not on the patch by then`);
        written = Object.fromEntries(Object.entries(written).filter(([b]) => st.keep.includes(b.slice(1))));
      }
      for (const c of st.code) { const b = c.match(/^\(box (:b\d+) "([^"]*)"/); if (b) written[b[1]] = b[2]; }
    }
    for (const l of ["en", "es"]) for (const k of ["note", "try"])
      for (const [, box, n] of s[k][l].matchAll(LIVE)) {
        if (!(box in written)) throw new Error(`${file}: step ${i + 1} (${l}) has a live value of ${box}, which is not written by then`);
        const nums = written[box].split(/\s+/).slice(1).filter((w) => /^-?(\d+\.?\d*|\.\d+)$/.test(w));
        if (Number(n) >= nums.length) throw new Error(`${file}: step ${i + 1} (${l}): ${box} has no number ${n} ("${written[box]}")`);
      }
  });
  if (kind === "topic" && !t.steps[0].code.length) throw new Error(`${file}: a topic's first step is an example (it has no code)`);
  return t;
}

function walk(dir, top) {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? walk(p, top) : (f.endsWith(".md") && dir !== top ? [p] : []);
  });
}

const tutorials = walk(here, here)
  .map((f) => parse(readFileSync(f, "utf8"), f.slice(here.length + 1), "tutorial"))
  .sort((a, b) => TRACKS.indexOf(a.track) - TRACKS.indexOf(b.track) || a.order - b.order);
const topics = walk(topicsDir, topicsDir)
  .map((f) => parse(readFileSync(f, "utf8"), "../topics/" + f.slice(topicsDir.length + 1), "topic"))
  .sort((a, b) => BRANCHES.indexOf(a.branch) - BRANCHES.indexOf(b.branch) || a.order - b.order);

const ids = new Set();
for (const t of [...tutorials, ...topics]) { if (ids.has(t.id)) throw new Error(`two lessons with the id ${t.id}`); ids.add(t.id); }
for (const t of topics) for (const u of t.tutorials)
  if (!tutorials.some((x) => x.id === u)) throw new Error(`topic ${t.id}: no tutorial ${u}`);

const body = catalogue(["SPDX-License-Identifier: CC-BY-SA-4.0",
  "Generated by docs/tutorials/build.mjs from docs/tutorials and docs/topics — edit the .md files, not this."],
  { tutorials, topics });
const outs = [join(here, "catalog.edn"), ...process.argv.slice(2).map((p) => resolve(p))];
for (const o of outs) writeFileSync(o, body);
console.log(`${tutorials.length} tutorial(s), ${topics.length} topic(s), ${[...tutorials, ...topics].reduce((n, t) => n + t.steps.length, 0)} steps → ${outs.join(", ")}`);

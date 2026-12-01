// SPDX-License-Identifier: MPL-2.0
// The line model of Study 76's judge, counted from Bach's chorales (the phrases' `lines`, every chorale but every fifth):
// each inner and bass voice's moves — the interval from the note before (capped at an octave), the note's length (an
// eighth or less "e", a quarter "q", longer "l") and whether it falls on a beat — and how often each follows the two
// before it (a trigram, contexts heard fewer than `min` times left out, the unigram behind them).
//   node studies/_shared/chorales/tools/lines.mjs [phrases file] [line-tables.mjs to write]
import { readFileSync, writeFileSync } from "node:fs";
import { lineEvents, LINE_VOICES } from "../../../76-continuo/kairotic/line.mjs";

export function countLines(phrases, { keep = (p) => Number(p.chorale) % 5 !== 0, min = 3 } = {}) {
  const uni = {}, tri = {};
  for (const v of LINE_VOICES) { uni[v] = {}; tri[v] = {}; }
  for (const p of phrases) {
    if (!keep(p) || !p.lines) continue;
    for (const v of LINE_VOICES) {
      const e = lineEvents(p.lines[v], p.satb.length);
      for (let i = 0; i < e.length; i++) {
        uni[v][e[i]] = (uni[v][e[i]] || 0) + 1;
        if (i >= 2) { const k = e[i - 2] + " " + e[i - 1]; (tri[v][k] ||= {})[e[i]] = (tri[v][k][e[i]] || 0) + 1; }
      }
    }
  }
  const sorted = (o) => Object.fromEntries(Object.keys(o).sort().map((k) => [k, o[k]]));
  for (const v of LINE_VOICES) {
    for (const k of Object.keys(tri[v])) if (Object.values(tri[v][k]).reduce((a, b) => a + b, 0) < min) delete tri[v][k];
    uni[v] = sorted(uni[v]); tri[v] = sorted(Object.fromEntries(Object.entries(tri[v]).map(([k, o]) => [k, sorted(o)])));
  }
  return { uni, tri };
}

function main() {
  const [phrasesFile = "studies/_shared/chorales/phrases.json", target = "studies/76-continuo/kairotic/line-tables.mjs"] = process.argv.slice(2);
  const P = JSON.parse(readFileSync(phrasesFile, "utf8"));
  const T = countLines(P.phrases);
  writeFileSync(target, `// SPDX-License-Identifier: MPL-2.0\n// Bach's lines, counted by studies/_shared/chorales/tools/lines.mjs from the chorales but every fifth (phrases.json: ${P.license || "CC BY-NC-SA 4.0"}).\n// Generated: do not edit.\nexport const LINE_TABLES = ${JSON.stringify(T)};\n`);
  console.log(`→ ${target}`);
}
if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split("/").pop())) main();

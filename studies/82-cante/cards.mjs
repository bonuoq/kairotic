// SPDX-License-Identifier: MPL-2.0
// Kairotic · Study 82 · cante — the cards of the cantes the quantization benchmark has cached, in Bartók's order,
// and what they say together:
//
//   node tests/quantize-corpus/fetch-cante2midi.mjs <the zips of cante2midi>     (once; see its README)
//   node studies/82-cante/cards.mjs [path to cante2midi.edn] [path to a cante.edn] [path to cante2midi_meta.xml]
//
// The experts' styles come last: if cante2midi_meta.xml is in the cache (or given), the filed cards are compared
// with them, family by family, and Bartók's order is tested against random orders.
//
// Prints the table and writes tests/quantize-corpus/.cache/cante-cards.edn (git-ignored). The cantes are read, not
// redistributed; the cards are counts over them.
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { readEdn } from "../75-voice/kairotic/edn.mjs";
import * as K from "./kairotic/card.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const cache = join(here, "../../tests/quantize-corpus/.cache");
const src = process.argv[2] || join(cache, "cante2midi.edn");
const cfg = readEdn(readFileSync(process.argv[3] || join(here, "cante.edn"), "utf8"));
if (!existsSync(src)) {
  console.error(`No ${src}. Run tests/quantize-corpus/fetch-cante2midi.mjs with the zips of cante2midi first.`);
  process.exit(1);
}
const cantes = readEdn(readFileSync(src, "utf8"));
const cards = K.fileOrder(cantes.map((c) => K.card(c, cfg)), cfg);
const D = cfg.degrees;
const pad = (s, n) => String(s ?? "–").padEnd(n);
console.log(pad("cante", 46) + pad("final", 6) + pad("lines", 6) + pad("endings", 18) + pad("mode", 12) + pad("close", 7) +
            pad("range", 8) + pad("rhythm", 10) + pad("tuning", 7) + pad("3 / b3", 10) + pad("turns/s", 8) + "left out");
for (const c of cards) {
  const v = c.voice, th = v ? `${v.intonation["3"]?.cents ?? "–"} / ${v.intonation.b3?.cents ?? "–"}` : "";
  console.log(pad(c.id.replace(/^cante2midi\//, ""), 46) + pad(c.final.name, 6) + pad(c.lines, 6) +
              pad(c.endings.slice(0, cfg.file.endings).map((h) => D[((h % 12) + 12) % 12] + (h >= 12 ? "'" : h < 0 ? "," : "")).join(" "), 18) +
              pad(c.mode.name + (c.mode.both ? " 3+b3" : ""), 12) + pad(c.closes.last.full ? "full" : c.closes.last.b21 ? "b2-1" : "–", 7) +
              pad(`${c.range.low}..${c.range.high}`, 8) + pad(c.rhythm.kind, 10) + pad(v?.tuning, 7) + pad(th, 10) +
              pad(v?.["turns-per-s"], 8) + (v ? v.uncovered : ""));
}
const all = K.together(cards, cfg);
const doubt = cards.filter((c) => !c.final.agree), open = doubt.filter((c) => c.final.from !== "fix");
console.log(`\nThe final read four ways (from :${cfg.final.from}); they disagree in ${doubt.length} of ${cards.length}, ` +
            `${doubt.length - open.length} fixed by ear (:fix), ${open.length} still to decide:`);
for (const c of doubt) console.log("  " + pad(c.id.replace(/^cante2midi\//, ""), 46) + Object.entries(c.final.candidates).map(([k, v]) => `${k} ${v}`).join(", ") +
                                   (c.final.from === "fix" ? `  → ${c.final.name} by ear` : ""));
console.log("\n" + K.edn(all));
mkdirSync(cache, { recursive: true });
const metaPath = process.argv[4] || join(cache, "cante2midi_meta.xml");
let styles = null;
if (existsSync(metaPath)) {
  const styled = K.withStyles(cards, K.readMeta(readFileSync(metaPath, "utf8")), cfg);
  console.log("\nThe experts' styles, after the blind filing (" + metaPath + "):");
  styled.forEach((c, i) => console.log(pad(i + 1, 4) + pad(c.id.replace(/^cante2midi\//, ""), 46) + pad(c.family, 16) + (c.style || "")));
  const fam = K.byFamily(styled, cfg), nb = K.neighbours(styled);
  for (const [f, x] of Object.entries(fam)) console.log("\n" + f + " " + K.edn(x));
  console.log(`\nNeighbours in Bartók's order sharing a family: ${nb.same} of ${nb.pairs} (random orders: ${nb.expected} on average; p = ${nb.p})`);
  styles = { families: fam, neighbours: nb, cards: styled.map((c) => ({ id: c.id, style: c.style, family: c.family })) };
}
const out = join(cache, "cante-cards.edn");
writeFileSync(out, ";; Study 82 · cante: the cards of " + src + ", filed (counts over cante2midi; not for redistribution of the data)\n" +
  "{:together " + K.edn(all) + "\n :styles " + K.edn(styles) + "\n :cards [" + cards.map((c) => K.edn(c)).join("\n         ") + "]}\n");
console.log(`\n${cards.length} cards → ${out}`);

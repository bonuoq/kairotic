// SPDX-License-Identifier: MPL-2.0
// Kairotic · Study 77 · the prosody engine's tests (discussion #536, step 2): the engine reading lang/grc.edn gives
// what Study 74's prosody.mjs gave, kept unchanged in tests/reference/ — every word's syllables, every line read,
// scanned in every metre and timed, over aoidos's texts, the words of Mesomedes's hymns and the Delphic paeans, and a
// few lines chosen for their rules. Study 74's own prosody.mjs is now the engine on grc.edn (its kernel tests keep
// the counts of Odyssey 1.1 and Seikilos's rhythm).
// In Node: node -e 'import("./studies/77-haiku/tests/engine.mjs").then(async m => process.exit(m.report(await m.run())))'
import { loadLanguage, languageUrl } from "../kairotic/language.mjs";
import { prosodyOf } from "../kairotic/prosody.mjs";
import * as REF from "./reference/prosody-grc.mjs";
import * as P74 from "../../74-aoidos/kairotic/prosody.mjs";
import { TEXTS } from "../../74-aoidos/kairotic/aoidos.mjs";
import { MESOMEDES, DELPHIC } from "../../74-aoidos/kairotic/corpus.mjs";

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

// (a few lines for their rules: elision, synizesis, muta cum liquida across words, correption, a diaeresis, iambs)
const CHOSEN = [
  "μῆνιν ἄειδε θεὰ Πηληϊάδεω Ἀχιλῆος",
  "ἄνδρα μοι ἔννεπε, Μοῦσα, πολύτροπον, ὃς μάλα πολλὰ",
  "πλάγχθη, ἐπεὶ Τροίης ἱερὸν πτολίεθρον ἔπερσε·",
  "τὸ τέλος ὁ χρόνος ἀπαιτεῖ.",
  "ἄλγε’ ἔθηκε, πολλὰς δ’ ἰφθίμους ψυχὰς Ἄϊδι προΐαψεν",
  "ὦ τέκνα Κάδμου τοῦ πάλαι νέα τροφή",
  "μηδὲν ὅλως σὺ λῡποῦ· / πρὸς ὀλίγον ἐστὶ τὸ ζῆν",
];

/** The words of a corpus line, its signs and pitches taken away: "Ἄ=C1-ει=Z2-δε=Z1" → "Ἄειδε". */
const wordsOf = (line) => String(line).split(/\s+/).map((tok) => tok.replace(/=[^-\s]*/g, "").replace(/-/g, "")
  .replace(/[^\p{Script=Greek}\p{M}’'ʼ᾽·.,;]/gu, "")).filter(Boolean).join(" ");

export async function run() {
  const results = [], notes = [];
  const t = (what, ok) => results.push([what, !!ok]);
  const E = prosodyOf(await loadLanguage(languageUrl("grc")));

  const texts = [...Object.values(TEXTS).map((x) => x.text), ...CHOSEN];
  for (const piece of [...MESOMEDES, ...DELPHIC]) {
    const ls = (piece.lines || []).map((l) => wordsOf(typeof l === "string" ? l : l.text || l.signs || l.line || "")).filter(Boolean);
    if (ls.length) texts.push(ls.join("\n"));
  }
  t("the texts: aoidos's, the chosen lines, the corpus's", texts.length >= 10);

  // every word's syllables
  const words = [...new Set(texts.flatMap((x) => x.split(/\s+|\/|\n/)).filter(Boolean))];
  const badWords = words.filter((w) => !same(E.wordSyllables(w), REF.wordSyllables(w)));
  t(`every word's syllables as before (${words.length} words)`, badWords.length === 0);
  for (const w of badWords.slice(0, 5)) notes.push("word differs: " + w);

  // every text read; every line in every metre scanned and timed
  let lines = 0, scans = 0, badRead = 0, badScan = 0, badTime = 0;
  for (const text of texts) {
    const a = E.readText(text), b = REF.readText(text);
    if (!same(a, b)) { badRead++; notes.push("read differs: " + text.slice(0, 40)); continue; }
    for (let i = 0; i < a.length; i++) {
      lines++;
      for (const m of [...Object.keys(REF.METRES), "none"]) {
        scans++;
        const sa = E.scan(a[i], m), sb = REF.scan(b[i], m);
        if (!same(sa, sb)) { badScan++; if (badScan <= 5) notes.push(`scan differs (${m}): ${a[i].text}`); continue; }
        if (!sa.ok) continue;
        for (const lastLonger of [true, false]) {
          if (!same(E.timeOf(a[i], sa, { lastLonger }), REF.timeOf(b[i], sb, { lastLonger })) || E.scansionText(sa) !== REF.scansionText(sb)) {
            badTime++; if (badTime <= 5) notes.push(`time differs (${m}): ${a[i].text}`);
          }
        }
      }
    }
  }
  t("every text read as before", badRead === 0);
  t(`every line scanned as before, in every metre (${lines} lines, ${scans} scansions)`, badScan === 0);
  t("every scansion timed as before, the last held longer and not", badTime === 0);
  t("the metres as before", same(E.METRES, REF.METRES));

  // Study 74's prosody.mjs is now the engine on grc.edn
  t("Study 74's prosody.mjs reads grc.edn", same(P74.readText(TEXTS.seikilos.text), E.readText(TEXTS.seikilos.text)) && same(P74.METRES, E.METRES));

  // the language as data: a rule changed in the file changes what the engine reads
  const lang = await loadLanguage(languageUrl("grc"));
  const noMcl = JSON.parse(JSON.stringify(lang));
  noMcl.syllabify.between = noMcl.syllabify.between.filter((r) => !r.pattern);
  const E2 = prosodyOf(noMcl);
  const tr = (E_) => E_.wordSyllables("πολύτροπον").map((s) => s.text).join("-");
  t("a rule taken out of the file: πολύτροπον cut πο-λύτ-ρο-πον, not πο-λύ-τρο-πον", tr(E) === "πο-λύ-τρο-πον" && tr(E2) === "πο-λύτ-ρο-πον");
  const iamb = JSON.parse(JSON.stringify(lang));
  iamb.lines.metres.free.strong = "none";
  const line = E.readText("ἄνδρα μοι ἔννεπε")[0];
  const strong = (E_) => E_.timeOf(line, E_.scan(line, "free")).filter((u) => u.strong).length;
  t("the file says which units of a free line are strong", strong(E) > 0 && strong(prosodyOf(iamb)) === 0);
  notes.push(`${texts.length} texts, ${words.length} words, ${lines} lines, ${scans} scansions`);
  return { results, notes };
}

export function report({ results, notes }) {
  const bad = results.filter((r) => !r[1]);
  for (const [w, ok] of results) console.log((ok ? "  ok   " : "  FAIL ") + w);
  for (const n of notes) console.log("  · " + n);
  console.log(`${results.length - bad.length} / ${results.length} passed`);
  return bad.length ? 1 : 0;
}

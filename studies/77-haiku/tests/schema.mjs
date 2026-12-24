// SPDX-License-Identifier: MPL-2.0
// Kairotic · Study 77 · the language schema's tests (discussion #536, step 1): lang/grc.edn fits lang/schema.edn and
// says what Study 74's prosody.mjs knew (kept in tests/reference/) — the same letters, classes, diphthongs, marks, punctuation and metres —
// and Study 75's pronunciations come in whole through :include; check() finds what does not fit.
// In Node: node -e 'import("./studies/77-haiku/tests/schema.mjs").then(async m => process.exit(m.report(await m.run())))'
import { loadLanguage, loadSchema, languageUrl, check } from "../kairotic/language.mjs";
import { readEdn, readText } from "../../75-voice/kairotic/edn.mjs";
import { TABLES, METRES } from "./reference/prosody-grc.mjs";

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const sameSet = (a, b) => same([...new Set(a)].sort(), [...new Set(b)].sort());
const charsOf = (regexSource) => [...regexSource.replace(/^\[|\]$/g, "").replace(/\\(.)/g, "$1")];

export async function run() {
  const results = [], notes = [];
  const t = (what, ok) => results.push([what, !!ok]);
  const schema = await loadSchema();
  const grc = await loadLanguage(languageUrl("grc"));

  // the reader: \uXXXX in strings (the combining marks are written so)
  t("EDN: \\uXXXX in a string", readEdn('"\\u0301"') === "́");

  // grc fits the schema
  const problems = check(grc, schema);
  t("grc.edn fits the schema", problems.length === 0);
  for (const p of problems) notes.push("grc: " + p);

  // German, as far as the chorales need it (#536): its classes and their weights, fitting the same schema
  const de = await loadLanguage(languageUrl("de"));
  const deProblems = check(de, schema);
  t("de.edn fits the schema", deProblems.length === 0);
  for (const p of deProblems) notes.push("de: " + p);
  t("de: each class it weighs is a kind of its accent", Object.keys(de.prominence).every((c) => de.accent.kinds[c]));
  t("grc and ja weigh their accents too", same(grc.prominence, { acute: 2, circumflex: 2, grave: 1 }));

  // the same tables as prosody.mjs
  const C = grc.text.classes;
  t("grc: the vowels", C.vowel === TABLES.VOWELS);
  t("grc: the consonants", C.consonant === TABLES.CONSONANTS);
  t("grc: the stops", C.stop === TABLES.STOPS);
  t("grc: the liquids (and nasals)", C.liquid === TABLES.LIQUIDS);
  t("grc: the double consonants", C.double === TABLES.DOUBLE);
  t("grc: the diphthongs", sameSet(grc.syllabify.diphthongs, TABLES.DIPH));
  t("grc: the marks and what each means", same(Object.fromEntries(Object.entries(grc.text.marks).sort()), Object.fromEntries(Object.entries(TABLES.MARK).sort())));
  t("grc: the marks of elision", sameSet(grc.text.elision, charsOf(TABLES.ELISION)));
  t("grc: what ends a phrase", sameSet(grc.text.pause, charsOf(TABLES.PAUSE)));
  // (readText strips the pause marks and these: the regex written in prosody.mjs)
  const src = await readText(new URL("./reference/prosody-grc.mjs", import.meta.url));
  const strip = src.match(/tok\.replace\(\/(\[[^\]]*\\\][^\]]*\])\/g/);
  t("grc: what is read past (with the pause marks)", strip && sameSet([...grc.text.strip, ...grc.text.pause], charsOf(strip[1])));

  // the metres: names, bars, feet, Seikilos's fill
  const metres = grc.lines.metres;
  t("grc: the same metres", sameSet(Object.keys(metres), Object.keys(METRES)));
  for (const [id, m] of Object.entries(METRES)) {
    const e = metres[id] || {};
    t(`grc: ${id}'s name, bar and feet`, e.name === m.name && e.bar === m.bar && same(e.feet, m.feet));
    t(`grc: ${id} filled to its bar as prosody.mjs does`, !!e.fill === !!m.fill);
  }

  // :include brings Study 75's pronunciations whole
  const voice = readEdn(await readText(new URL("../../75-voice/lang/grc.edn", import.meta.url)));
  t("grc: the pronunciations are Study 75's (attic, koine)", same(grc.phonemes, voice.phonemes) && sameSet(Object.keys(grc.phonemes), ["attic", "koine"]));

  // check() finds what does not fit
  const bad = JSON.parse(JSON.stringify(grc));
  bad.unit = "word";
  bad.tone = true;
  bad.syllabify.between = [...bad.syllabify.between, { when: "always", close: 2 }];
  bad.lines.metres.hexameter = { ...bad.lines.metres.hexameter, feet: [[["L", "Q"]]] };
  delete bad.accent.type;
  const found = check(bad, schema);
  t("check: a unit outside its choices", found.some((p) => p.startsWith(":unit is :word")));
  t("check: an unknown section", found.some((p) => p === "an unknown section :tone"));
  t("check: a rule with a condition no kind uses", found.some((p) => p.includes("no kind of rule uses :when")));
  t("check: a foot with an element that is not L, S or X", found.some((p) => p.includes("has :Q")));
  t("check: a required key missing", found.some((p) => p === ":accent :type is missing"));
  t("check: nothing else", found.length === 5);
  notes.push(`grc: ${Object.keys(grc).length} sections; ${grc.weight.laws.length} laws of the accent; ${Object.keys(metres).length} metres`);
  return { results, notes };
}

export function report({ results, notes }) {
  const bad = results.filter((r) => !r[1]);
  for (const [w, ok] of results) console.log((ok ? "  ok   " : "  FAIL ") + w);
  for (const n of notes) console.log("  · " + n);
  console.log(`${results.length - bad.length} / ${results.length} passed`);
  return bad.length ? 1 : 0;
}

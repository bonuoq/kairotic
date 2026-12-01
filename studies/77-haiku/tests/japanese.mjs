// SPDX-License-Identifier: MPL-2.0
// Kairotic · Study 77 · Japanese's tests (discussion #536, step 3): lang/ja.edn fits the schema; Bashō's «furu ike ya
// / kawazu tobikomu / mizu no oto» read as 5-7-5 morae, in romaji and in kana; the special morae (N, Q, R); Tokyo's
// pitch from the lexicon and from a mark in the text; the two readings in time (Bekku's eight slots, the morae as they
// are); and Greek still read by the syllable engine.
// In Node: node -e 'import("./studies/77-haiku/tests/japanese.mjs").then(async m => process.exit(m.report(await m.run())))'
import { loadLanguage, loadSchema, languageUrl, check } from "../kairotic/language.mjs";
import { prosodyOf } from "../kairotic/prosody.mjs";

const HAIKU = "furu ike ya / kawazu tobikomu / mizu no oto";
const KANA = "ふるいけや\nかわずとびこむ\nみずのおと";

export async function run() {
  const results = [], notes = [];
  const t = (what, ok) => results.push([what, !!ok]);
  const lang = await loadLanguage(languageUrl("ja"));
  const problems = check(lang, await loadSchema());
  t("ja.edn fits the schema", problems.length === 0);
  for (const p of problems) notes.push("ja: " + p);
  const E = prosodyOf(lang);
  t("prosodyOf reads a language of morae", typeof E.form === "function" && E.lang === lang);

  // the haiku
  const L = E.readText(HAIKU);
  const morae = (l) => l.units.map((u) => u.text || "ː").join(" ");
  t("the haiku: three lines of 5, 7 and 5 morae", L.length === 3 && L.map((l) => l.count).join() === "5,7,5");
  t("the haiku fits its form", E.form(L, "haiku").ok);
  t("its morae", morae(L[0]) === "fu ru i ke ya" && morae(L[1]) === "ka wa zu to bi ko mu" && morae(L[2]) === "mi zu no o to");
  t("furu ike, written apart, read as the lexicon's furuike; ya a particle and a cut", L[0].words.length === 2 && L[0].words[0].text === "furuike" &&
    L[0].words[1].particle && L[0].units[4].cut);
  const K = E.readText(KANA);
  t("the same haiku in kana: the same morae", K.map(morae).join("/") === L.map(morae).join("/"));

  // the special morae
  const kinds = (w) => E.wordMorae(w).morae.map((m) => m.kind).join("");
  t("N: shinbun, kin'en (n' before a vowel)", kinds("shinbun") === "CVNCVN" && kinds("kin'en") === "CVNVN");
  t("Q: kitte, matcha (t before ch), がっこう", kinds("kitte") === "CVQCV" && kinds("matcha") === "CVQCV" && kinds("がっこう") === "CVQCVV");
  t("R: tōkyō (macrons), ookii (a vowel twice), ラーメン (ー)", kinds("tōkyō") === "CVRCVR" && kinds("ookii") === "VRCVR" && kinds("ラーメン") === "CVRCVN");
  t("a form counted in morae, not syllables: tōkyō 4, shinbun 4, kitte 3",
    E.wordMorae("tōkyō").morae.length === 4 && E.wordMorae("shinbun").morae.length === 4 && E.wordMorae("kitte").morae.length === 3);

  // the pitch: Tokyo's pattern from the kernel
  const pitch = (l) => l.units.map((u) => u.pitch || "?").join("");
  t("tobikomu (kernel 3): L H H L", pitch(L[1]).slice(3) === "LHHL" && L[1].units[5].kernel);
  t("mizu no (flat, the particle high), oto (odaka): L H H L H", pitch(L[2]) === "LHHLH");
  t("oto ga: the particle low after odaka", pitch(E.readText("oto ga")[0]) === "LHL");
  t("furuike ya, kawazu (flat, as OJAD's Suzuki-kun reads them): L H H H H, L H H", pitch(L[0]) === "LHHHH" && pitch(L[1]).startsWith("LHH"));
  t("a word the lexicon does not have: no pitch, unknown", pitch(E.readText("sakura")[0]) === "???" && E.readText("sakura")[0].words[0].status === "unknown");
  t("each word says how sure its accent is", L.flatMap((l) => l.words).filter((w) => !w.particle).map((w) => w.status).join() === "predicted,predicted,checked,checked,checked");
  t("a mark in the text gives it: kawazu⁰ (flat), kawaꜜzu, kawazuꜜ",
    pitch(E.readText("kawazu⁰ ga")[0]) === "LHHH" && pitch(E.readText("kawaꜜzu ga")[0]) === "LHLL" && pitch(E.readText("kawazuꜜ ga")[0]) === "LHHL");
  t("the mark wins over the lexicon: tobiꜜkomu", pitch(E.readText("tobiꜜkomu")[0]) === "LHLL");

  // time: Bekku's eight slots, and the morae as they are
  const sc = L.map((l) => E.scan(l, "bekku"));
  t("Bekku: each line in eight slots", sc.every((s) => s.ok) && L.map((l, i) => E.timeOf(l, sc[i]).reduce((a, u) => a + u.beats, 0)).join() === "8,8,8");
  t("Bekku: the rests at the end, 3, 1, 3", L.map((l, i) => E.timeOf(l, sc[i]).filter((u) => u.rest).map((u) => u.beats).join()).join("/") === "3/1/3");
  t("Bekku: a beat every two slots, strong where it begins", E.timeOf(L[1], sc[1]).map((u) => (u.strong ? 1 : 0)).join("") === "10101010");
  t("Bekku as text: fu ru | i ke | ya · | · ·", E.scansionText(sc[0]) === "fu ru | i ke | ya · | · ·");
  t("the default reading is Bekku's", E.scan(L[0]).metre === "bekku");
  const sm = L.map((l) => E.scan(l, "morae"));
  t("the morae as they are: 5, 7, 5 beats, no rests", L.map((l, i) => E.timeOf(l, sm[i]).reduce((a, u) => a + u.beats, 0)).join() === "5,7,5" &&
    L.every((l, i) => !E.timeOf(l, sm[i]).some((u) => u.rest)));
  t("a line longer than eight slots does not fit Bekku's reading", !E.scan(E.readText("kawazu tobikomu mizu")[0], "bekku").ok);

  // Greek, still the syllable engine's
  const G = prosodyOf(await loadLanguage(languageUrl("grc")));
  t("Greek still read in syllables", G.readText("μῆνιν ἄειδε")[0].syllables.length === 5 && !G.form);

  const lex = lang.accent.lexicon;
  notes.push("to confirm in an accent dictionary: " + Object.entries(lex).filter(([, e]) => e.status === "to-check" || e.status === "predicted")
    .map(([w, e]) => `${w} (${e.kernel === null ? "?" : e.kernel})`).join(", "));
  notes.push("the haiku in Bekku's slots: " + sc.map((s) => E.scansionText(s)).join("  /  "));
  notes.push("its pitches: " + L.map(pitch).join(" / "));
  return { results, notes };
}

export function report({ results, notes }) {
  const bad = results.filter((r) => !r[1]);
  for (const [w, ok] of results) console.log((ok ? "  ok   " : "  FAIL ") + w);
  for (const n of notes) console.log("  · " + n);
  console.log(`${results.length - bad.length} / ${results.length} passed`);
  return bad.length ? 1 : 0;
}

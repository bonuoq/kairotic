// SPDX-License-Identifier: MPL-2.0
// @kairotic/melopoeia in Node (discussion #536): the languages' module is up to date with lang/*.edn, every language
// fits the schema and is the same as Study 77's, and read() gives the trees Study 77's engine gives — the Odyssey's
// first line as a hexameter, Bashō's haiku in Bekku's beats. German is cut and classed as the chorales' words are,
// measured against their edition.
//   node tests/melopoeia.mjs
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { languagesModule, target } from "../packages/melopoeia/tools/languages.mjs";
import { loadLanguage, loadSchema, languageIds, check } from "../packages/melopoeia/assets/language.mjs";
import { read, languages, metersOf } from "../packages/melopoeia/assets/melopoeia.mjs";
import { stressOf } from "../packages/melopoeia/assets/stress.mjs";
import * as S77 from "../studies/77-haiku/kairotic/language.mjs";
import { prosodyOf } from "../studies/77-haiku/kairotic/prosody.mjs";
import { rhythmOf } from "../studies/77-haiku/kairotic/rhythm.mjs";
import { TEXTS, aoidos as aoidos74 } from "../studies/74-aoidos/kairotic/aoidos.mjs";
import * as AO from "../packages/melopoeia/assets/aoidos.mjs";
import { sing, use } from "../packages/melopoeia/assets/melopoeia.mjs";
import * as R1 from "../packages/rules/assets/rules.mjs";
import * as R2 from "../packages/rules/assets/systems.mjs";
import * as R3 from "../packages/rules/assets/soft.mjs";
import * as R4 from "../packages/rules/assets/canon.mjs";
import * as R5 from "../packages/rules/assets/tonal.mjs";
import * as PH from "../packages/melopoeia/assets/phonemes.mjs";
import * as TR from "../packages/melopoeia/assets/tract.mjs";
import { DSP } from "../packages/melopoeia/assets/languages.mjs";
import { voice } from "../packages/melopoeia/assets/melopoeia.mjs";
import * as PH75 from "../studies/75-voice/kairotic/phonemes.mjs";
import * as TR75 from "../studies/75-voice/kairotic/tract.mjs";
import * as PH77 from "../studies/77-haiku/kairotic/phonemes.mjs";
import * as SC77 from "../studies/77-haiku/kairotic/scales.mjs";
import * as SC from "../packages/melopoeia/assets/scales.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
let bad = 0, n = 0;
const t = (what, ok, detail) => { n += 1; if (!ok) bad += 1; console.log((ok ? "✓ " : "✗ ") + what + (ok || detail === undefined ? "" : " — " + detail)); };
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

t("assets/languages.mjs is written from lang/*.edn as they are (node packages/melopoeia/tools/languages.mjs)",
  readFileSync(target, "utf8") === languagesModule());

const ids = languageIds();
t("the languages: de, grc and ja (grc-phonemes and schema are not languages)", same(ids, ["de", "grc", "ja"]), ids.join(" "));
const schema = loadSchema();
for (const id of ids) {
  const problems = check(loadLanguage(id), schema);
  t(`${id} fits the schema`, problems.length === 0, problems.join("; "));
  const study = await S77.loadLanguage(S77.languageUrl(id));
  // (its include named here, a path there; meter here, metre there)
  const { include: _a, ...ours } = loadLanguage(id), { include: _b, ...theirs } = study;
  if (id === "de") {
    // German has grown here (its syllables and stress, read from a text): what Study 77 has of it is the same
    t("de keeps Study 77's classes and weights", same(ours.prominence, theirs.prominence) && same(ours.pairs, theirs.pairs) &&
      Object.keys(theirs.accent.kinds).every((k) => k in ours.accent.kinds));
  } else t(`${id} is Study 77's language, its includes merged the same`,
    JSON.stringify(ours) === JSON.stringify(theirs).replace(/metre/g, "meter").replace(/Metre/g, "Meter"));
}
t("grc's phonemes come in through its :include", !!(loadLanguage("grc").phonemes));

const G = prosodyOf(await S77.loadLanguage(S77.languageUrl("grc")));
const J = prosodyOf(await S77.loadLanguage(S77.languageUrl("ja")));
const odyssey = TEXTS.odyssey.text, haiku = "furu ike ya / kawazu tobikomu / mizu no oto";
t("read: the Odyssey's first line as a hexameter, the tree Study 77 makes",
  read("grc", odyssey, { meter: "hexameter" }).edn === rhythmOf(G, odyssey, { metre: "hexameter" }).edn);
t("read: Greek with no meter is read free, as Study 77 does",
  read("grc", odyssey).edn === rhythmOf(G, odyssey, { metre: "free" }).edn);
t("read: the haiku in Bekku's beats (Japanese's default reading), the tree Study 77 makes",
  read("ja", haiku).edn === rhythmOf(J, haiku, { metre: "bekku" }).edn);
t("read: the haiku mora by mora", read("ja", haiku, { meter: "morae" }).edn === rhythmOf(J, haiku, { metre: "morae" }).edn);
const tree = read("ja", haiku).edn;
t("... a tree whose notes carry their lyrics (:syl :accent :lend)", /:syl "fu"/.test(tree) && /:accent :H/.test(tree) && /:lend true/.test(tree), tree.slice(0, 200));
t("... three lines", read("ja", haiku).lines.length === 3);

const throws = (f) => { try { f(); return null; } catch (e) { return e.message; } };
// German, read from a text: a quarter a syllable in 4/4, on the beats that put its stress on the strong ones
const burg = read("de", "Ein feste Burg ist unser Gott, / ein gute Wehr und Waffen.");
t("read: German, Ein feste Burg after an upbeat, as Bach sets it", burg.edn.startsWith('[:voice {:lang "de"} [:measure {:meter [4 4]} [:rest {:dur 3}] [:note {:pitch "b4" :dur 1 :syl "Ein" :accent :F}]] [:measure {} [:note {:pitch "b4" :dur 1 :syl "fe" :wordpos :i :accent :S}]'), burg.edn.slice(0, 300));
t("... its lines' syllables and classes", same(burg.lines.map((l) => [l.upbeat, l.classes.join(" ")]), [[true, "F S Ue C F S Ue C"], [true, "F S Ue C F S Ue"]]), JSON.stringify(burg.lines));
t("... the last syllable held to the end of the bar, a line's end marked", /:syl "fen" :wordpos :t :accent :Ue :lend true\}\]\]\]$/.test(burg.edn) && /:syl "Gott" :accent :C :lend true/.test(burg.edn));
t("... a German meter is refused: it has none", /no meters/.test(throws(() => read("de", "Gott", { meter: "iambic" })) || ""));
const S = stressOf(loadLanguage("de"));
t("German's syllables in the old spelling (Chri-sten, zu-rü-cke, käm-pfen, Mor-gen-stun-de, gro-sse, mensch-lich, ei-ner)",
  same(["Christen", "zurücke", "kämpfen", "Morgenstunde", "grosse", "menschlich", "einer", "verein", "Jungfrau"].map((w) => S.syllabify(w).join("-")),
       ["chri-sten", "zu-rü-cke", "käm-pfen", "mor-gen-stun-de", "gro-sse", "mensch-lich", "ei-ner", "ver-ein", "jung-frau"]),
  ["Christen", "zurücke", "kämpfen", "Morgenstunde", "grosse", "menschlich", "einer", "verein", "Jungfrau"].map((w) => S.syllabify(w).join("-")).join(" "));
t("... and their classes (Herr-lich-keit, re-gie-ren, Er-de, Ge-bot, da-rum)",
  same([["Herrlichkeit"], ["regieren"], ["Erde"], ["Gebot"], ["darum"]].map(([w]) => S.classify(w, S.syllabify(w)).join(" ")), ["S S2 S2", "U S Ue", "S Ue", "U S", "? ?"]),
  [["Herrlichkeit"], ["regieren"], ["Erde"], ["Gebot"], ["darum"]].map(([w]) => S.classify(w, S.syllabify(w)).join(" ")).join(" | "));

// measured against the chorales (their words as the edition prints them, a syllable a note; and their classes)
{
  const L = JSON.parse(readFileSync(join(root, "studies", "_shared", "chorales", "lyrics.json"), "utf8"));
  const clean = (x) => x.replace(/ /g, " ").trim().replace(/^\d+\.\s*/, "").replace(/[^\p{L}'’-]/gu, "").replace(/’/g, "'").replace(/^-+|-+$/g, "");
  let words = 0, cut = 0, classed = 0;
  for (const ph of Object.values(L.phrases)) for (const tx of ph.texts) {
    let cur = null;
    const flush = () => { if (cur && cur.length) { const w = cur.map((x) => x[0]).join(""); const got = S.syllabify(w); words++;
      if (got.join("-") === cur.map((x) => x[0].toLowerCase().replace(/'/g, "")).filter(Boolean).join("-")) cut++;
      if (S.classify(w, got).join() === cur.map((x) => x[1]).join()) classed++; } cur = null; };
    for (const q of tx.quarters) for (const [syl, kind, st] of [q.syl ? [q.syl, q.kind, q.stress] : null, q.off ? [q.off.syl, q.off.kind, q.off.stress] : null].filter(Boolean)) {
      const x = clean(syl); if (!x) continue;
      if (kind === "single" || kind === "begin" || !kind) { flush(); cur = [[x, st]]; if (kind !== "begin") flush(); } else { (cur ||= []).push([x, st]); if (kind === "end") flush(); }
    }
    flush();
  }
  t(`the chorales' sung words cut as their edition prints them: ${cut} of ${words} (${(100 * cut / words).toFixed(1)} %, at least 98.5 %)`, cut / words >= 0.985);
  // the beats: each phrase in 4/4 that Bach sets a quarter a syllable, read as a line, against where he puts them
  const PH = JSON.parse(readFileSync(join(root, "studies", "_shared", "chorales", "phrases.json"), "utf8"));
  const byId = new Map((Array.isArray(PH) ? PH : Object.values(PH.phrases || PH)).map((p) => [p.id, p]));
  let n = 0, sameBeat = 0, nS = 0, sStrong = 0, sBach = 0;
  for (const [id, lp] of Object.entries(L.phrases)) {
    const ph = byId.get(id), tx = lp.texts.find((x) => x.bach) || lp.texts[0];
    if (!ph || ph.meter !== "4/4" || !tx || tx.quarters.some((q) => q.off)) continue;
    const qs = tx.quarters.map((q, i) => [q, i]).filter(([q]) => q.state === "new" && q.syl);
    const text = qs.map(([q]) => (q.kind === "single" || q.kind === "begin" || !q.kind ? " " : "") + q.syl).join("").trim();
    const r = read("de", text);
    if (!r.lines[0] || r.lines[0].units.length !== qs.length) continue;
    const up = r.lines[0].upbeat ? 1 : 0;
    r.lines[0].classes.forEach((c, i) => { const ours = (i + up) % 2 === 0, bach = ph.beat[qs[i][1]] % 2 === 0; n++; if (ours === bach) sameBeat++;
      if (c === "S") { nS++; if (ours) sStrong++; if (bach) sBach++; } });
  }
  t(`German read a quarter a syllable: ${sameBeat} of ${n} syllables on the kind of beat Bach puts them (${(100 * sameBeat / n).toFixed(1)} %, at least 85 %); stressed ones on a strong beat ${(100 * sStrong / nS).toFixed(1)} % (Bach ${(100 * sBach / nS).toFixed(1)} %)`,
    sameBeat / n >= 0.85 && sStrong / nS >= 0.9);
  t(`... classed as the chorales' lyrics are: ${classed} of ${words} (${(100 * classed / words).toFixed(1)} %, at least 99.5 %)`, classed / words >= 0.995);
}
const sonnet = throws(() => read("grc", odyssey, { meter: "sonnet" }));
t("a meter the language does not have is said, with the ones it has", /no meter sonnet.*hexameter/.test(sonnet || ""), sonnet);
t("a language there is not is said", /no language xx/.test(throws(() => read("xx", "a")) || ""));
t("languages(): each with its meters, and whether it reads a text",
  same(languages().map((l) => [l.id, l.reads]), [["de", true], ["grc", true], ["ja", true]]) && metersOf("grc").names.includes("hexameter"));

const pkg = JSON.parse(readFileSync(join(root, "packages", "melopoeia", "package.json"), "utf8"));
const box = readFileSync(join(root, "packages", "melopoeia", "src", "text.cljs"), "utf8");
t("the text box brings the module at the package's own version", box.includes(`@kairotic/melopoeia@${pkg.version}/dist/melopoeia.mjs`));

// aoidos: Study 74's engine in the package, the rules given (use), counting as the study counts
use({ ...R1, ...R2, ...R3, ...R4, ...R5 });
{
  const line = "ἄνδρα μοι ἔννεπε, μοῦσα, πολύτροπον, ὃς μάλα πολλὰ";
  const specs = [{ text: line, melisma: 1 }, { text: line, style: "greek", system: { tonos: "lydian" }, melisma: 1 },
                 { text: line, style: "greek", system: { tonos: "hyperdorian", genera: ["chromatic"] }, melisma: 2 }];
  t("aoidos in the package counts the melodies of a line as Study 74 does (a mode, the Lydian tonos, the chromatic hyperdorian)",
    specs.every((sp) => AO.aoidos(sp).count() === aoidos74(sp).count()), specs.map((sp) => String(AO.aoidos(sp).count())).join(", "));
  const a = sing("grc", line, { meter: "hexameter" }), b = sing("grc", line, { meter: "hexameter" });
  t("sing(): the most likely melody, the same every time, as a tree with each syllable under its note",
    a.edn === b.edn && a.edn.includes(':syl "ἄν"') && a.edn.includes(":pitch") && BigInt(a.count) > 10n ** 15n, a.count);
  const c = sing("grc", line, { meter: "hexameter", seed: 11 }), d = sing("grc", line, { meter: "hexameter", seed: 11 });
  t("... a seed draws one by the style, the same for the same seed", c.edn === d.edn);
  t("... each accent rule not kept, said on its syllable", a.whys.length === 17 && a.accent.every((r) => r.where.every((i) => a.whys[i].length > 0)));
  t("... a church mode, a tonos and its genus", sing("grc", line, { mode: "dorian" }).system === "E dorian" && sing("grc", line, { tonos: "hyperdorian", genus: "chromatic" }).system === "hyperdorian chromatic");
  t("... a language there is not, said", /no language la/.test(throws(() => sing("la", "Arma virumque")) || ""));
  // German: the text box's time, a key, the chorales' style (styles/chorale.edn, counted by its tool)
  const burg = "Ein feste Burg ist unser Gott,\nein gute Wehr und Waffen.\nEr hilft uns frei aus aller Not,\ndie uns jetzt hat betroffen.";
  const g = sing("de", burg), plain = (e) => e.replace(/:pitch "[^"]+"/g, ':pitch "b4"');
  const pitches = (e) => [...e.matchAll(/:pitch "([a-g][#b]*)(\d)"/g)].map((m) => m[1] + m[2]);
  t("sing() in German: G major in the chorales' style, its time the text box's (the same tree, a pitch a syllable)",
    g.system === "G major" && g.style === "chorale" && BigInt(g.count) > 10n ** 20n && plain(g.edn) === read("de", burg).edn, g.count + " · " + g.system);
  t("... it starts and ends where the chorales do, ending on the tonic, in a soprano's register",
    ["g4", "g5", "d4"].includes(pitches(g.edn).at(-1)) && pitches(g.edn).every((x) => /^(d4|e4|f#4|g4|a4|b4|c5|d5|e5|f#5|g5|a5|b5|c6|d6|e6|b3|c4)$/.test(x)), pitches(g.edn).join(" "));
  const em = sing("de", burg, { key: "em" });
  t("... in E minor too, its tonic E4; a seed draws another, the same for the same seed",
    em.system === "E minor" && /^e4$/.test(pitches(em.edn).at(-1)) && sing("de", burg, { seed: 3 }).edn === sing("de", burg, { seed: 3 }).edn && sing("de", burg, { seed: 3 }).edn !== g.edn, pitches(em.edn).join(" "));
  const STY = (await import("../packages/melopoeia/assets/melopoeia.mjs")).STYLE_FILES.chorale;
  const st = sing("de", burg, { stress: true, seed: 1 }), off = sing("de", burg, { seed: 1 });
  t("... stress-height off by default; [:stress] weighs it as the chorales do, and says where a stressed syllable lies low",
    off.stress === 0 && st.stress === STY["stress-height"] && st.stress > 0 && st.accent[0].rule === "stress-height" && st.accent[0].applies > 0
      && st.accent[0].where.length <= off.accent[0].where.length && off.accent[0].where.every((i) => off.whys[i].length > 0), `${off.accent[0].where.length} → ${st.accent[0].where.length} of ${st.accent[0].applies}`);
  t("... a meter, a mode, a note for a key and a style there is not, said",
    /no meters/.test(throws(() => sing("de", burg, { meter: "free" })) || "") && /major or minor key/.test(throws(() => sing("de", burg, { mode: "dorian" })) || "") &&
    /is a note, not a key/.test(throws(() => sing("de", burg, { key: "e" })) || "") && /no style greek/.test(throws(() => sing("de", burg, { style: "greek" })) || ""));
  // Japanese, in Koizumi's scales (Study 77's): counted as Study 74 counts with Study 77's engine and scales
  const haikuText = "furu ike ya / kawazu tobikomu / mizu no oto";
  const J77e = prosodyOf(await S77.loadLanguage(S77.languageUrl("ja")));
  const scales77 = await SC77.loadScales();
  const same77 = [["in", "fifths"], ["yo", "equal"], ["minyo", "fifths"]].every(([sc, tu]) => {
    const ours = sing("ja", haikuText, { scale: sc, tuning: tu });
    const theirs = aoidos74({ prosody: { ...J77e, LANGUAGE: J77e.lang }, text: haikuText, metre: "bekku", melisma: 2, system: SC77.tetrachordSystem(scales77, { scale: sc, tonic: "E", tuning: tu }) });
    return ours.count === String(theirs.count());
  });
  const hj = sing("ja", haikuText);
  t("sing() in Japanese: the haiku in Koizumi's scales, as many melodies as Study 74 counts with Study 77's engine (in, yo equal, min'yō)",
    same77 && hj.count === "4388385324" && hj.system.startsWith("miyako-bushi (in) on E"), hj.count + " · " + hj.system);
  t("... its tree in Bekku's eight slots, each mora under its note with its pitch accent",
    hj.edn.startsWith('[:voice {:lang "ja"}') && hj.edn.includes('8/8[2+2+2+2]') && hj.edn.includes(':syl "fu"') && hj.edn.includes(":accent :H"));
  t("... a seed draws another, the same for the same seed; a church mode too",
    sing("ja", haikuText, { seed: 5 }).edn === sing("ja", haikuText, { seed: 5 }).edn && sing("ja", haikuText, { mode: "dorian" }).system === "E dorian");
  t("... a scale there is not, a tonos for Japanese or a scale for Greek, said",
    /no Japanese scale xx/.test(throws(() => sing("ja", haikuText, { scale: "xx" })) || "") && /Greek tonos sings Greek/.test(throws(() => sing("ja", haikuText, { tonos: "lydian" })) || "") &&
    /Japanese scale sings Japanese/.test(throws(() => sing("grc", line, { scale: "in" })) || ""));
  t("... a tonos there is not is said", /no tonos xx/.test(throws(() => sing("grc", line, { tonos: "xx" })) || ""));
}
{
  // the chorale style is what its tool counts from the corpus (in the studies: the corpus stays there)
  const ST = await import("../studies/_shared/chorales/tools/style.mjs");
  t("styles/chorale.edn is what studies/_shared/chorales/tools/style.mjs counts (calibrated on the even chorales, measured on the odd)",
    readFileSync(ST.target, "utf8") === ST.styleEdn(ST.countStyle()));
}
const abox = readFileSync(join(root, "packages", "melopoeia", "src", "aoidos-box.cljs"), "utf8");
t("the aoidos box brings the module at the package's own version", abox.includes(`@kairotic/melopoeia@${pkg.version}/dist/melopoeia.mjs`));


t("the Japanese scales (systems/japanese.edn) are Study 77's", same(SC.JAPANESE, await SC77.loadScales()));

// ─── sing~: Study 75's voice (step 5) ───
{
  const ph = (x) => x.map((s) => [...s.onset, "|", ...s.nucleus, "|", ...s.coda].join(" ")).join(" · ");
  const odyssey = ["ἄν", "δρα", "μοι", "ἔν", "νε", "πε", "μοῦ", "σα", "πο", "λύ", "τρο", "πον", "ὃς", "μά", "λα", "πολ", "λὰ"];
  const angel = ["ἄγ", "γε", "λος", "Ὅ", "ζῇς", "φαί", "θεῖ", "χρό", "ξέ", "ψυ"];
  t("the voice's table (lang/ipa.edn) is Study 75's, and German's sounds besides", Object.entries(PH75.TABLE).every(([k, v]) => same(PH.TABLE[k], v)) && ["ɪ", "ʊ", "ʏ", "ø", "œ", "ə", "ɐ", "f", "v", "ʃ", "x", "pf", "tʃ"].every((k) => PH.TABLE[k]));
  t("its Faust code (dsp/) is Study 75's, but for the line that says where it is",
    ["voice", "noise"].every((f) => {
      const a = DSP[f].split("\n"), b = readFileSync(join(root, "studies", "75-voice", "kairotic", f + ".dsp"), "utf8").split("\n");
      return a.length === b.length && a.every((l, i) => i === 1 || l === b[i]);
    }));
  t("Greek: each syllable's phonemes as Study 75 reads them, attic and koine (γ before a velar ŋ, the rough breathing h)",
    ["attic", "koine"].every((pr) => [odyssey, angel].every((xs) => ph(PH.phonemesOf("grc", xs, { pron: pr })) === ph(PH75.linePhonemes(xs, pr)))),
    ph(PH.phonemesOf("grc", angel)));
  const J77 = prosodyOf(await S77.loadLanguage(S77.languageUrl("ja")));
  const haiku = "furu ike ya / kawazu tobikomu / mizu no oto", morae = "fu ru i ke ya ka wa zu to bi ko mu mi zu no o to".split(" ");
  const ends = ["", "", "", " ", " / ", "", "", " ", "", "", "", " / ", "", " ", " ", "", ""];
  const kitte = ["ki", "t", "te", "za", "s", "shi", "shi", "n", "bu", "n", "kyō", "to", "sa", "n", "i", "n"];
  const kends = ["", "", " ", "", "", " ", "", "", "", " ", "", " ", "", "", "", " "];
  t("Japanese: each mora's phonemes as Study 77 reads them, sung (tokyo) and spoken (tokyo-spoken)",
    ["tokyo", "tokyo-spoken"].every((pr) => ph(PH.phonemesOf("ja", morae, { pron: pr, ends })) === ph(PH77.textPhonemes(J77, haiku, pr))),
    ph(PH.phonemesOf("ja", morae, { ends })));
  const k77 = PH77.textPhonemes(J77, "kitte zasshi shinbun kyōto san'in", "tokyo-spoken");
  t("... the morae as a text box's tree has them (Q, N, a long vowel held by its note): kitte zasshi shinbun kyōto san'in",
    ph(PH.phonemesOf("ja", kitte, { ends: kends, pron: "tokyo-spoken" })) === ph([...k77.slice(0, 11), ...k77.slice(12)]), ph(PH.phonemesOf("ja", kitte, { ends: kends })));
  t("... a tree whose morae do not read as its text is said", /morae/.test(throws(() => PH.phonemesOf("ja", ["kyo"], { ends: [" "] }).length && PH.phonemesOf("ja", ["ky", "o"], { ends: ["", " "] })) || ""));
  // German, read a word at a time (lang/de-phonemes.edn): the syllables and classes a text de tree has
  const deText = "Ein feste Burg ist unser Gott / Christ lag in Todesbanden / singen danken Stein Sprache lesen Kirche Buch heilig Glocke Herr Wehr Nacht Freude schön Vater";
  const deSs = [...read("de", deText).edn.matchAll(/:syl "([^"]*)"(?: :wordpos :(\w))?(?: :accent :(\w+))?/g)].map((m) => ({ syl: m[1], wp: m[2], acc: m[3] }));
  const deEnds = deSs.map((x) => (["i", "m"].includes(x.wp) ? "" : " "));
  const deSay = (pron) => { const p = PH.phonemesOf("de", deSs.map((x) => x.syl), { pron, ends: deEnds, accents: deSs.map((x) => x.acc) });
    const words = []; let w = ""; p.forEach((x, i) => { w += [...x.onset, ...x.nucleus, ...x.coda].join(""); if (deEnds[i]) { words.push(w); w = ""; } }); return words.join(" "); };
  const sungDe = deSay("sung"), spokenDe = deSay("spoken");
  t("German, sung (the stage's, the default): a vowel long or short by what follows it, an unstressed e a schwa, -er ər, b d g voiceless at a syllable's end, ch k x or ç by its place, s z before a vowel, st sp ʃt ʃp at a word's start, ng ŋ, -ig ɪç",
    sungDe === "aɪn fɛstə bʊrk ɪst ʊnzər gɔt krɪst lak ɪn todəsbandən zɪŋən daŋkən ʃtaɪn ʃpraxə lezən kɪrçə bux haɪlɪç glɔkə hɛr ver naxt frɔʏdə ʃøn fatər", sungDe);
  t("... spoken: an r after a vowel vocalized, an unstressed -er ɐ (Vater fatɐ, unser ʊnzɐ, Herr hɛɐ)",
    spokenDe === sungDe.replace("bʊrk", "bʊɐk").replace("ʊnzər", "ʊnzɐ").replace("kɪrçə", "kɪɐçə").replace("hɛr", "hɛɐ").replace("ver", "veɐ").replace("fatər", "fatɐ"), spokenDe);
  t("... every sound one the voice knows (lang/ipa.edn)", PH.phonemesOf("de", deSs.map((x) => x.syl), { ends: deEnds, accents: deSs.map((x) => x.acc) }).every((x) => [...x.onset, ...x.nucleus, ...x.coda].every((p) => PH.TABLE[p])));
  t("... the pronunciations: sung, spoken", same(PH.pronunciations("de"), ["sung", "spoken"]));
  const notes = odyssey.map((s, i) => ({ t: i * 0.4, dur: 0.38, midi: 60 + (i % 5), syl: s }));
  const ph75 = PH75.linePhonemes(odyssey, "attic");
  const C = TR.curves(notes.map((n, i) => ({ ...n, ph: ph75[i] })), { pron: "attic", size: 1.1 }), C75 = TR75.curves(notes, { pron: "attic", size: 1.1 });
  t("the curves the voice follows are Study 75's, frame by frame (17 syllables, " + C.frames.length + " frames)", same(C.frames, C75.frames) && same(C.segments, C75.segments));
  const r = await voice("grc", notes.map((n, i) => ({ ...n, end: i === 1 ? " " : "" })), { curvesOnly: true });
  t("voice(): each syllable with its phonemes and where it sounds, in the sound's own time",
    r.syllables.length === 17 && same(r.syllables[1].phonemes, ["d", "r", "a"]) && Math.abs(r.syllables[1].start - (0.4 + r.offset)) < 1e-9 && r.duration > 6.8);
  const melisma = await voice("grc", [{ t: 0, dur: 0.5, midi: 64, syl: "ἄν" }, { t: 0.5, dur: 0.5, midi: 66 }, { t: 1, dur: 0.5, midi: 64, syl: "δρα" }], { curvesOnly: true });
  t("... a note without a syllable goes on with the one before (a melisma)", melisma.syllables.length === 2 && melisma.syllables[0].end === 1);
  t("the pronunciations: grc attic, koine; ja tokyo, tokyo-spoken", same(PH.pronunciations("grc"), ["attic", "koine"]) && same(PH.pronunciations("ja"), ["tokyo", "tokyo-spoken"]));
  const sbox = readFileSync(join(root, "packages", "melopoeia", "src", "sing.cljs"), "utf8");
  t("the sing~ box brings the module at the package's own version", sbox.includes(`@kairotic/melopoeia@${pkg.version}/dist/melopoeia.mjs`));
}

console.log(`${n - bad} of ${n}`);
process.exit(bad ? 1 : 0);

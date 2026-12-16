// SPDX-License-Identifier: MPL-2.0
// Kairotic · Study 77 · how a mora sounds (discussions #536, #467): a reading's morae → their phonemes (phonemes.mjs,
// on ja.edn's :phonemes: sung, tokyo, and spoken, tokyo-spoken), each one Study 75's voice knows (ipa.edn), and the voice's segments for the haiku.
// In Node: node -e 'import("./studies/77-haiku/tests/phonemes.mjs").then(async m => process.exit(m.report(await m.run())))'
import { loadLanguage, languageUrl } from "../kairotic/language.mjs";
import { prosodyOf } from "../kairotic/prosody.mjs";
import { textPhonemes, pronunciation } from "../kairotic/phonemes.mjs";
import { TABLE } from "../../75-voice/kairotic/phonemes.mjs";
import { segments } from "../../75-voice/kairotic/tract.mjs";

export async function run() {
  const results = [], notes = [];
  const t = (what, ok) => results.push([what, !!ok]);
  const J = prosodyOf(await loadLanguage(languageUrl("ja")));
  const say = (text, name) => textPhonemes(J, text, name).map((m) => [...m.onset, ...m.nucleus, ...m.coda].join(""));
  const spoken = (text) => say(text, "tokyo-spoken");
  const haiku = say("furu ike ya / kawazu tobikomu / mizu no oto");
  notes.push("the haiku: " + haiku.join(" "));
  t("the haiku, 17 morae: ɸɯ ɾɯ i ke ja · ka wa zɯ to bi ko mɯ · mi zɯ no o to (fu ɸɯ, u ɯ, r ɾ, z within a word)",
    haiku.join(" ") === "ɸɯ ɾɯ i ke ja ka wa zɯ to bi ko mɯ mi zɯ no o to");
  t("before i and u: shi ɕi, chi tɕi, tsu tsɯ, hi çi, ji dʑi at a word's start, ʑi within it (fuji)",
    say("shika chichi tsuki hito jisho fuji").join(" ") === "ɕi ka tɕi tɕi tsɯ ki çi to dʑi ɕo ɸɯ ʑi");
  t("a palatal onset: kyō kjo and its long vowel (R) holding o; z at a word's start dz (zasshi)",
    say("kyōto zasshi").join(" ") === "kjo o to dza ɕ ɕi");
  t("the moraic nasal takes the place of what follows: m before b, n before n or dʑ, ŋ before k, ɴ before a vowel or the end",
    say("ganbaru konnichi san'in jisho").join(" ") === "ga m ba ɾɯ ko n ni tɕi sa ɴ i n dʑi ɕo" && say("shinbun").at(-1) === "ɴ" &&
    say("shinbun kyōto")[3] === "ŋ");
  t("a geminate's first half (Q): a stop's closure, silent (_), a fricative held (ɕ)", say("kitte")[1] === "_" && say("zasshi")[1] === "ɕ");
  // two ways (7 Dec): sung (tokyo, the voice's) — g within a word nasal, every vowel voiced —; spoken (tokyo-spoken) —
  // the same, and i and u between voiceless consonants, and u before a pause, devoiced
  t("bidakuon, in both: g at a word's start g, within it ŋ (kagami ka ŋa mi; gakkō ga)",
    say("kagami gakkō").join(" ").startsWith("ka ŋa mi ga") && spoken("kagami gakkō").join(" ").startsWith("ka ŋa mi ga"));
  t("sung (tokyo, the default): every vowel voiced, each mora carrying its note — shika ɕi ka, kitte ki _ te, desu de sɯ",
    say("shika kitte desu").join(" ") === "ɕi ka ki _ te de sɯ" && pronunciation(J).devoice === undefined);
  t("spoken (tokyo-spoken, extending tokyo): devoiced, whispered — shika ɕi̥ ka, kitte ki̥ _ te, desu de sɯ̥, tsukue tsɯ̥ kɯ e — not before a voiced sound (sukiyaki's ki ja), nor i before a pause",
    spoken("shika kitte desu").join(" ") === "ɕi̥ ka ki̥ _ te de sɯ̥" && spoken("tsukue").join(" ") === "tsɯ̥ kɯ e" && spoken("sukiyaki").join(" ") === "sɯ̥ ki ja ki" &&
    pronunciation(J, "tokyo-spoken").onsets.sh[0] === "ɕ");
  t("the haiku the same either way: none of its morae devoiced", say("furu ike ya / kawazu tobikomu / mizu no oto").join(" ") === spoken("furu ike ya / kawazu tobikomu / mizu no oto").join(" "));
  const all = [...new Set(textPhonemes(J, "furu ike ya kawazu tobikomu mizu no oto kitte zasshi shinbun kyōto chichi fuji ganbaru san'in jisho hyaku kagami desu shika", "tokyo-spoken")
    .flatMap((m) => [...m.onset, ...m.nucleus, ...m.coda]))];
  t("every phoneme one the voice knows (Study 75's ipa.edn): " + all.join(" "), all.every((p) => TABLE[p]));
  // the voice's segments for the haiku, a mora a beat
  const ph = textPhonemes(J, "furu ike ya / kawazu tobikomu / mizu no oto");
  const notesIn = ph.map((p, i) => ({ t: i * 0.3, dur: 0.3, midi: 64, syl: "x", ph: p }));
  const G = segments(notesIn, { pron: "tokyo" });
  t("the voice reads them as they are: 17 syllables, ɸ a fricative, ɾ a tap, ɯ a vowel, no a in their place",
    G.syllables.length === 17 && G.segments.some((s) => s.p === "ɸ" && s.kind === "fricative") && G.segments.some((s) => s.p === "ɾ") &&
    G.segments.filter((s) => s.kind === "vowel").map((s) => s.p).join("") === "ɯɯiea" + "aaɯoioɯ" + "iɯooo");
  return { results, notes };
}

export function report({ results, notes }) {
  const bad = results.filter((r) => !r[1]);
  for (const [w, ok] of results) console.log((ok ? "  ok   " : "  FAIL ") + w);
  for (const n of notes) console.log("  · " + n);
  console.log(`${results.length - bad.length} / ${results.length} passed`);
  return bad.length ? 1 : 0;
}

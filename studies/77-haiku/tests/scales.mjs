// SPDX-License-Identifier: MPL-2.0
// Kairotic · Study 77 · Japanese scales by tetrachords (discussion #536): systems/japanese.edn read; Koizumi's four
// scales (min'yō, miyako-bushi or in, ritsu or yo, ryūkyū) built as two disjunct tetrachords, by pure fifths or
// equally tempered; their concords and spelling; aoidos singing the haiku in each (its lines ending on nuclear tones as a cost);
// the examiner imitating in the in scale; the melody as a tree with its cents.
// In Node: node -e 'import("./studies/77-haiku/tests/scales.mjs").then(async m => process.exit(m.report(await m.run())))'
import { loadLanguage, languageUrl } from "../kairotic/language.mjs";
import { prosodyOf } from "../kairotic/prosody.mjs";
import { tetrachordSystem, loadScales } from "../kairotic/scales.mjs";
import { melodyTree } from "../kairotic/rhythm.mjs";
import { aoidos, examine } from "../../74-aoidos/kairotic/aoidos.mjs";

const HAIKU = "furu ike ya / kawazu tobikomu / mizu no oto";
const near = (a, b) => Math.abs(a - b) < 0.01;

export async function run() {
  const results = [], notes = [];
  const t = (what, ok) => results.push([what, !!ok]);
  const D = await loadScales();
  t("systems/japanese.edn: four tetrachords, four scales, pure fifths by default", Object.keys(D.tetrachords).length === 4 && Object.keys(D.scales).length === 4 && D.tuning.default === "fifths");

  // the four scales on E, by pure fifths: an octave's notes, their letters and cents
  const octave = (S) => S.codesIn(0, 7).map(S.pitchName).join(" ");
  const In = tetrachordSystem(D, { scale: "in", tonic: "E" });
  t("in (miyako-bushi): E F A B C E, two tetrachords E–F–A | B–C–E", octave(In) === "E3 F3 −10¢ A3 −2¢ B3 +2¢ C4 −8¢ E4");
  t("min'yō: E G A B D E", octave(tetrachordSystem(D, { scale: "minyo", tonic: "E" })) === "E3 G3 −6¢ A3 −2¢ B3 +2¢ D4 −4¢ E4");
  t("ritsu, Uehara's yo: E F♯ A B C♯ E (0 2 5 7 9 from its tonic, as Study 78 reads yo)", octave(tetrachordSystem(D, { scale: "ritsu", tonic: "E" })) === "E3 F♯3 +4¢ A3 −2¢ B3 +2¢ C♯4 +6¢ E4" &&
    octave(tetrachordSystem(D, { scale: "yo", tonic: "E" })) === octave(tetrachordSystem(D, { scale: "ritsu", tonic: "E" })));
  t("ryūkyū: E G♯ A B D♯ E", octave(tetrachordSystem(D, { scale: "ryukyu", tonic: "E" })) === "E3 G♯3 +8¢ A3 −2¢ B3 +2¢ D♯4 +10¢ E4");
  // (pure fifths: the fourth 4/3, the fifth 3/2, the in's semitone the limma 256/243, the ryūkyū's third the ditone 81/64)
  const rel = (S, d) => S.noteOf(16 * d).cents;
  t("by pure fifths: the fourth 498.04¢, the fifth 701.96¢, the in's semitone the limma (90.22¢), the ryūkyū's third the ditone (407.82¢)",
    near(rel(In, 3), 498.04) && near(rel(In, 4), 701.96) && near(rel(In, 1), 90.22) && near(rel(tetrachordSystem(D, { scale: "ryukyu" }), 2), 407.82));
  t("equally tempered: E F A B C E, no cents", octave(tetrachordSystem(D, { scale: "in", tonic: "E", tuning: "equal" })) === "E3 F3 A3 B3 C4 E4");
  t("the nuclear tones on degrees 0, 3, 4, 7; the degrees a pentatonic scale leaves out not in it", In.noteOf(0).role === "nuclear" && In.noteOf(48).role === "nuclear" &&
    In.noteOf(64).role === "nuclear" && In.noteOf(16).role === "inner" && !In.codesIn(0, 7).includes(32) && !In.codesIn(0, 7).includes(96));
  t("concords as the Greek system's: the nuclear tones a 4th and a 5th apart; the inner tone a discord with them", In.concord(0, 48) === "4th" && In.concord(0, 64) === "5th" &&
    In.concord(0, 112) === "octave" && In.concord(0, 16) === null);
  t("spelled for the tree: f3 −10¢, c4 −8¢; on D: e♭3", In.spell(16).pitch === "f3" && In.spell(16).cents === -10 && In.spell(80).pitch === "c4" &&
    tetrachordSystem(D, { scale: "in", tonic: "D" }).spell(16).pitch === "eb3");

  // aoidos sings the haiku in each
  const J = prosodyOf(await loadLanguage(languageUrl("ja")));
  const counts = {}, lineEnds = [];
  for (const sc of ["in", "minyo", "ritsu", "ryukyu"]) {
    const A = aoidos({ prosody: J, text: HAIKU, system: tetrachordSystem(D, { scale: sc, tonic: "E" }) });
    counts[sc] = A.count();
    const U = A.engine({ temp: 0 });
    const ends = A.syllables.map((y, s) => (y.lineEnd ? s : -1)).filter((s) => s >= 0).map((s) => U[A.syllables[s].at + A.syllables[s].beats - 1]);
    // (the melody ends on the final, and every line on a nuclear tone: hard rules — nuclear-end, 6 Dec)
    t(`the haiku in ${sc}: melodies keep the hard rules, the engine's ends on the final`, counts[sc] > 0n && A.judge(U) === null && A.deg(U[U.length - 1]) % 7 === 0);
    lineEnds.push(`${sc} ${ends.filter((c) => A.S.noteOf(c).role === "nuclear").length}/3`);
    if (sc === "in") {
      const ex = examine(A, U, { degrees: [1, 0.6, 0.3], ks: [-7], ds: [4], ms: 1500 });
      t("the examiner in the in scale: imitation by motion found", ex.find((x) => x.imitation === 0.3).comes > 0n);
      const tree = melodyTree(J, HAIKU, {}, A, U);
      t("the melody as a tree: its notes spelled with their cents (f3 −10¢)", tree.tree[1][2][1].pitches[1][1].pitch === "f3" && tree.tree[1][2][1].pitches[1][1].cents === -10);
      notes.push(`in, the engine's: ${U.map(A.name).join(" ")}; examiner ${ex.map((x) => `${x.imitation}: ${x.comes}`).join(", ")}`);
    }
  }
  notes.push("the engine's lines ending on a nuclear tone: " + lineEnds.join(", "));
  t("how many melodies, every line ending on a nuclear tone: in 4,388,385,324 · min'yō 15,625,192,758 · ritsu (yo) 11,916,718,030 · ryūkyū 5,820,899,770",
    counts.in === 4388385324n && counts.minyo === 15625192758n && counts.ritsu === 11916718030n && counts.ryukyu === 5820899770n && lineEnds.every((x) => x.endsWith(" 3/3")));
  return { results, notes };
}

export function report({ results, notes }) {
  const bad = results.filter((r) => !r[1]);
  for (const [w, ok] of results) console.log((ok ? "  ok   " : "  FAIL ") + w);
  for (const n of notes) console.log("  · " + n);
  console.log(`${results.length - bad.length} / ${results.length} passed`);
  return bad.length ? 1 : 0;
}

// SPDX-License-Identifier: MPL-2.0
// Kairotic · Study 77 · aoidos on the engine (discussion #536, step 5): Study 74's melody engine reads any language
// the prosody engine reads, its accent costs by the kinds the language file gives (Greek's acute, circumflex and
// grave; Japanese's rise and kernel, with the logic of the acute): melodies for Bashō's haiku, Bekku's rests kept out
// of the melody and put back in its score, the examiner as for Greek, and the melody written as a rhythm tree.
// (Greek's counts, unchanged through the kinds, are Study 74's own tests.)
// In Node: node -e 'import("./studies/77-haiku/tests/aoidos.mjs").then(async m => process.exit(m.report(await m.run())))'
import { loadLanguage, languageUrl } from "../kairotic/language.mjs";
import { prosodyOf } from "../kairotic/prosody.mjs";
import { melodyTree } from "../kairotic/rhythm.mjs";
import { aoidos, examine, judgeAccent, TEXTS } from "../../74-aoidos/kairotic/aoidos.mjs";
import * as GRC from "../../74-aoidos/kairotic/prosody.mjs";

const HAIKU = "furu ike ya / kawazu tobikomu / mizu no oto";
const KEY = { tonic: "E", mode: "dorian" };
const rng = (seed) => () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

export async function run() {
  const results = [], notes = [];
  const t = (what, ok) => results.push([what, !!ok]);
  const J = prosodyOf(await loadLanguage(languageUrl("ja")));

  // the haiku as aoidos reads it
  const A = aoidos({ prosody: J, text: HAIKU, key: KEY });
  const Y = A.syllables;
  t("the haiku planned: 17 morae, a beat each, no error", !A.error && A.plan.beats === 17 && Y.length === 17);
  t("Bekku's rests kept out of the melody, after each line's last mora: 3, 1, 3", Y.filter((y) => y.restAfter).map((y) => `${y.text}:${y.restAfter}`).join() === "ya:3,mu:1,to:3");
  t("the accents by Tokyo's pattern: rises (ru, wa, bi, zu), a kernel (ko), a rise and a kernel (to)",
    Y.map((y) => y.accent ? `${y.text}:${y.accent}` : "").filter(Boolean).join() === "ru:rise,wa:rise,bi:rise,ko:kernel,zu:rise,to:rise-kernel");
  const count = A.count();
  t("melodies for it: 2,121,853,395,932 in E dorian", count === 2121853395932n);
  const strict = aoidos({ prosody: J, text: HAIKU, key: KEY, strict: true }).count();
  t("strict (each kernel its word's highest note, hard): fewer, 381,792,700,827", strict === 381792700827n);

  // a melody, and how it keeps the accent
  const U = A.engine({ temp: 0 });
  t("the engine's melody (temperature 0) keeps every hard rule", U.length === 17 && A.judge(U) === null);
  const R = A.accentReport(U);
  t("the accent rules that apply: 5 rises, 2 kernels holding their words' highest note, 1 fall after a kernel", R["acute-rise"][1] === 5 && R.peak[1] === 2 && R["after-accent"][1] === 1 &&
    R["circumflex-fall"][1] === 0 && R.grave[1] === 0);
  // (the engine's melodies against melodies at random among those the hard rules allow)
  const keptOf = (gen) => { let k = 0, a = 0; for (let i = 0; i < 40; i++) for (const v of Object.values(A.accentReport(gen()))) { k += v[0]; a += v[1]; } return [k, a]; };
  const r = rng(7), [kept, applies] = keptOf(() => A.engine({ temp: 2, random: r })), [kr, ar] = keptOf(() => A.sample(r));
  t("forty of the engine's melodies keep the accent more often than forty at random", kept / applies > kr / ar);
  notes.push(`the haiku, temperature 0: ${U.map(A.name).join(" ")}; accent kept ${Object.entries(R).filter(([, v]) => v[1]).map(([k, v]) => `${k} ${v[0]}/${v[1]}`).join(", ")}; the engine's at temperature 2: ${kept}/${applies}, at random: ${kr}/${ar}`);

  // downdrift (ja.edn's :intonation): a syllable above the word before it in its line costs; the counts unchanged
  const over = (B, seed) => {
    const rr = rng(seed), Z = B.syllables;
    let o = 0, m = 0;
    for (let i = 0; i < 40; i++) {
      const P = B.pitchesOf(B.engine({ temp: 2, random: rr }));
      Z.forEach((y, s) => {
        let w0 = s; while (w0 > 0 && Z[w0 - 1].word === y.word) w0--;
        if (w0 === 0 || Z[w0 - 1].line !== y.line) return;
        let p0 = w0 - 1; while (p0 > 0 && Z[p0 - 1].word === Z[w0 - 1].word) p0--;
        m++; if (Math.max(...P[s]) > Math.max(...P.slice(p0, w0).flat())) o++;
      });
    }
    return [o, m];
  };
  const flat = aoidos({ prosody: J, text: HAIKU, key: KEY, weights: { downdrift: 0 } });
  const [o1, m1] = over(A, 5), [o0, m0] = over(flat, 5);
  t("downdrift, weight 1 from ja.edn: the same melodies counted; fewer syllables above the word before them (40 sampled)", A.weights.downdrift === 1 &&
    flat.count() === count && o1 < o0);
  t("... and the engine's melody (temperature 0): its last line no longer climbs past the word before (D4 D4 D4 E4), every accent rule kept",
    U.slice(13).map(A.name).join(" ") === "D4 D4 D4 E4" && Object.values(R).every((v) => v[0] === v[1]));
  notes.push(`downdrift: syllables above the word before them, 40 sampled: ${o1}/${m1} at weight 1, ${o0}/${m0} without`);

  // judgeAccent with Japanese's kinds: the kernel as an acute
  const kinds = J.lang.accent.kinds;
  const two = [{ accent: null, word: 0, line: 0 }, { accent: "rise", word: 0, line: 0 }, { accent: "kernel", word: 0, line: 0 }, { accent: null, word: 0, line: 0 }];
  const jr = judgeAccent(two, [[60], [62], [64], [62]], kinds);
  t("judgeAccent reads the kinds: a rise rising, a kernel the peak and falling after", jr["acute-rise"][0] === 1 && jr.peak[0] === 1 && jr["after-accent"][0] === 1);
  t("... and Greek's by default, as before", judgeAccent([{ accent: "acute", word: 0, line: 0 }, { accent: null, word: 0, line: 0 }], [[64], [62]])["after-accent"][0] === 1);

  // the examiner, as for Greek: the melody as a dux, imitation by motion
  const ex = examine(A, U, { degrees: [1, 0.6, 0.3], ks: [-7], ds: [4], ms: 1500 });
  const byMotion = ex.find((x) => x.imitation === 0.3);
  t("the examiner: no strict canon at the octave below, but imitation by motion (0.3)", ex.length === 3 && byMotion && byMotion.comes > 0n);
  notes.push("the examiner: " + ex.map((x) => `degree ${x.imitation}: ${x.comes}`).join(", "));

  // the melody as a rhythm tree, with its rests
  const T = melodyTree(J, HAIKU, {}, A, U);
  const first = T.tree[1][2][1];
  t("the melody as a tree: Bekku's measures, its pitches spelled, the syllables under them", T.lines.length === 3 && T.tree[1][1].meter === "8/8[2+2+2+2]" &&
    first.pitches.map((n) => n[1].pitch).join(" ") === U.slice(0, 5).map((c) => A.name(c).replace("♯", "#").toLowerCase()).join(" ") && first.pitches[0][1].syl === "fu" &&
    JSON.stringify(first.shares) === "[[2,[1,1]],[2,[1,1]],[2,[1,-1]],-2]");

  // Greek: a melody with melismas, its syllables divided in the tree
  const O = aoidos({ text: TEXTS.odyssey.text, metre: "hexameter", key: TEXTS.odyssey.key });
  const ro = rng(3);
  let OU = null;
  for (let i = 0; i < 50 && !OU; i++) { const V = O.engine({ temp: 3, random: ro }); if (O.melismas(V) > 0) OU = V; }
  const OT = OU && melodyTree(GRC, TEXTS.odyssey.text, { metre: "hexameter" }, O, OU);
  const leaves = (sh) => sh.reduce((a, x) => a + (Array.isArray(x) ? leaves(x[1]) : x > 0 ? 1 : 0), 0);
  t("Odyssey 1.1 with melismas: a syllable on two notes divided [2 [1 1]], one note each in the tree", OT && JSON.stringify(OT.tree[1][2][1].shares).includes("[2,[1,1]]") &&
    leaves(OT.tree[1][2][1].shares) === O.notesOf(OU).length && OT.tree[1][2][1].pitches.length === O.notesOf(OU).length);
  if (OT) notes.push("Odyssey 1.1 with melismas: " + JSON.stringify(OT.tree[1][2][1].shares));
  return { results, notes };
}

export function report({ results, notes }) {
  const bad = results.filter((r) => !r[1]);
  for (const [w, ok] of results) console.log((ok ? "  ok   " : "  FAIL ") + w);
  for (const n of notes) console.log("  · " + n);
  console.log(`${results.length - bad.length} / ${results.length} passed`);
  return bad.length ? 1 : 0;
}

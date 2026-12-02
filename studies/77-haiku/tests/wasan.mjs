// SPDX-License-Identifier: MPL-2.0
// Kairotic · Study 77 · a corpus of Japanese chant (discussion #536): the six verses of the Nembutsu Wasan (wasan.mjs),
// read with Study 74's corpus reader; their syllables (the kana's morae, held vowels apart), lengths, finals and scale.
// In Node: node -e 'import("./studies/77-haiku/tests/wasan.mjs").then(async m => process.exit(m.report(await m.run())))'
import { NEMBUTSU_WASAN, asPiece, WASAN } from "../kairotic/wasan.mjs";
import { readPiece } from "../../74-aoidos/kairotic/corpus.mjs";
import { asEngine, choicesOf, fit, score } from "../../74-aoidos/kairotic/style.mjs";
import { aoidos, prosodyWeights } from "../../74-aoidos/kairotic/aoidos.mjs";
import { SOFT, defaultWeights } from "../../74-aoidos/kairotic/soft.mjs";
import { tetrachordSystem, loadScales } from "../kairotic/scales.mjs";
import { loadLanguage, languageUrl } from "../kairotic/language.mjs";
import { prosodyOf } from "../kairotic/prosody.mjs";

const PCN = ["C", "C♯", "D", "D♯", "E", "F", "F♯", "G", "G♯", "A", "A♯", "B"];

export async function run() {
  const results = [], notes = [];
  const t = (what, ok) => results.push([what, !!ok]);
  const pieces = NEMBUTSU_WASAN.map((v) => ({ v, p: readPiece(asPiece(v)) }));
  t("six verses, eight phrases each, every syllable with its notes", pieces.length === 6 && pieces.every(({ v, p }) => v.lines.length === 8 && p.syllables.every((s) => s.notes.length > 0)));
  t("the pitch notation an octave below: a,2 is A3 (57) for a quarter", (() => { const s = pieces[0].p.syllables.find((y) => y.text === "ri" && y.lineNo === 4); return s.notes[0].midi === 57 && s.notes[0].chronoi === 2; })());
  const all = pieces.flatMap(({ p }) => p.syllables);
  const held = all.filter((s) => s.text.startsWith("~"));
  t("308 syllables: 291 morae and 17 vowels held on a new note; 9 morae sung to more than one note", all.length === 308 && held.length === 17 &&
    all.filter((s) => s.notes.length > 1).length === 9);
  t("every verse ends falling a fourth on its last mora: A3→E3 (verses 1–4), E4→B3 (5–6)", pieces.every(({ v, p }) => {
    const m = p.syllables.at(-1).notes.map((x) => x.midi);
    return m.length === 2 && m[0] - m[1] === 5 && m[0] === (v.section === "D" ? 57 : 64);
  }));
  // the scale: ritsu (yo) on A for verses 1–4 (A B D E F♯, no F♯ sung), on E for 5–6 (E F♯ A B C♯, no C♯ sung)
  const RITSU = [0, 2, 5, 7, 9];
  const outside = [];
  for (const { v, p } of pieces) {
    const tonic = v.section === "D" ? 9 : 4;
    for (const s of p.syllables) for (const x of s.notes) if (!RITSU.includes((x.midi - tonic + 120) % 12)) outside.push(`${v.n} ${s.text} ${PCN[x.midi % 12]}`);
  }
  notes.push("notes outside ritsu: " + outside.join(", "));
  t("all notes but six in ritsu (yo): on A in verses 1–4, on E (a fifth higher) in 5–6; the six a whole tone below a nuclear tone (C, G)", outside.length === 6);
  const hist = {};
  for (const { v, p } of pieces) if (v.section === "D") for (const s of p.syllables) for (const x of s.notes) hist[x.midi] = (hist[x.midi] || 0) + 1;
  const top = Object.entries(hist).sort((a, b) => b[1] - a[1]).map(([m]) => Number(m));
  t("verses 1–4 sung mostly on D4 and E4, then A3: the nuclear tones of ritsu on A (A, D, E)", top[0] === 62 && top[1] === 64 && top[2] === 57);
  // the style: each verse in ritsu (verses 5–6 an octave down, in the system's register), every beat a choice
  const D = await loadScales();
  const ones = Object.fromEntries([...SOFT.map((r) => r.id), ...Object.keys(prosodyWeights())].map((id) => [id, 1]));
  const w0 = { ...defaultWeights(), ...prosodyWeights() };
  const by = {}, refused = [];
  for (const { v, p } of pieces) {
    const E = asEngine({ piece: p, system: tetrachordSystem(D, { scale: "ritsu", tonic: v.section === "D" ? "A" : "E" }), final: 0,
      shift: v.section === "D" ? 0 : -12, ambitus: [-4, 7], maxRepeat: 16, turnAfterSmallLeap: false, weights: ones, rules: WASAN.rules });
    const c = choicesOf(E);
    by[v.n] = c.choices;
    refused.push(...c.refused.map((x) => ({ ...x, n: v.n, name: x.code === null ? "?" : E.A.name(x.code) })));
  }
  const choices = Object.values(by).flat(), why = (re) => refused.filter((x) => re.test(x.why)).length;
  t("read in ritsu with the wasan's rules: 685 choices; 10 beats refused, all out of the mode (the six Cs and Gs) — the final fall of a fourth and the leader's melismas of five notes now the style's own",
    choices.length === 685 && refused.length === 10 && why(/out of the mode/) === 10);
  // (with the engine's rules the same verses lose 12 more beats: a melisma by a 4th, five notes a syllable)
  const strictR = [];
  for (const { v, p } of pieces) strictR.push(...choicesOf(asEngine({ piece: p, system: tetrachordSystem(D, { scale: "ritsu", tonic: v.section === "D" ? "A" : "E" }), final: 0,
    shift: v.section === "D" ? 0 : -12, ambitus: [-4, 7], maxRepeat: 16, turnAfterSmallLeap: false, weights: ones })).refused);
  t("... with the engine's rules: 22 refused — 8 leaps in a melisma, 4 in the leader's melismas of five notes", strictR.length === 22 &&
    strictR.filter((x) => /melisma moves/.test(x.why)).length === 8 && strictR.filter((x) => /notes a syllable/.test(x.why)).length === 4);
  notes.push("refused: " + refused.map((x) => `${x.n}@${x.t} ${x.name}: ${x.why}`).join("; "));
  const F = fit(choices);
  t("the fit: the note written the cheapest 446 → 586 of 685 times, a choice's log-likelihood −1.23 → −0.68", F.before.first === 446 && F.after.first === 586 &&
    Math.abs(F.before.perChoice + 1.230) < 0.005 && Math.abs(F.after.perChoice + 0.676) < 0.005);
  t("WASAN keeps those weights (within 0.02): leaps dear (4.8), a melisma dear (3.2), a note struck again free, no pull back (step-back, hover 0)",
    Object.entries(WASAN.weights).every(([id, w]) => Math.abs(F.w[id] - w) < 0.02) && WASAN.weights.repeat === 0 && WASAN.weights["step-back"] === 0);
  const tr = [1, 2, 3, 4].flatMap((n) => by[n]), te = [5, 6].flatMap((n) => by[n]), F4 = fit(tr);
  t("learned from verses 1–4 alone, it fits 5–6 a fifth higher: their note the cheapest 157 → 205 of 230 times", te.length === 230 &&
    score(te, w0).first === 157 && score(te, F4.w).first === 205);
  // the haiku sung in the wasan style, in ritsu on A
  const J = prosodyOf(await loadLanguage(languageUrl("ja")));
  const A = aoidos({ prosody: J, text: "furu ike ya / kawazu tobikomu / mizu no oto", system: tetrachordSystem(D, { scale: "ritsu", tonic: "A" }), ambitus: [-4, 7], style: WASAN });
  const U = A.engine({ temp: 0 });
  t("the haiku in the wasan style: its rules kept, ending on A or the E below", A.judge(U) === null && [0, -3].includes(A.deg(U[U.length - 1])));
  notes.push("the haiku in the wasan style: " + A.syllables.map((y) => y.text + " " + U.slice(y.at, y.at + y.beats).filter((c, i, a) => i === 0 || c !== a[i - 1]).map(A.name).join("–")).join(", "));
  notes.push("lengths in eighths: " + pieces.map(({ v, p }) => `${v.n}: ${p.length}`).join(", "));
  return { results, notes };
}

export function report({ results, notes }) {
  const bad = results.filter((r) => !r[1]);
  for (const [w, ok] of results) console.log((ok ? "  ok   " : "  FAIL ") + w);
  for (const n of notes) console.log("  · " + n);
  console.log(`${results.length - bad.length} / ${results.length} passed`);
  return bad.length ? 1 : 0;
}

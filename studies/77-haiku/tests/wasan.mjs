// SPDX-License-Identifier: MPL-2.0
// Kairotic · Study 77 · a corpus of Japanese chant (discussion #536): the six verses of the Nembutsu Wasan (wasan.mjs),
// read with Study 74's corpus reader; their syllables (the kana's morae, held vowels apart), lengths, finals and scale.
// In Node: node -e 'import("./studies/77-haiku/tests/wasan.mjs").then(async m => process.exit(m.report(await m.run())))'
import { NEMBUTSU_WASAN, asPiece, asVerse, verseRole, WASAN } from "../kairotic/wasan.mjs";
import { readPiece } from "../../74-aoidos/kairotic/corpus.mjs";
import { asEngine, choicesOf, fit, score, learnFormula } from "../../74-aoidos/kairotic/style.mjs";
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
  // the style: each verse in ritsu (verses 5–6 an octave down, in the system's register), four lines a verse, every
  // beat a choice
  const D = await loadScales();
  const ones = Object.fromEntries([...SOFT.map((r) => r.id), ...Object.keys(prosodyWeights()), "formula"].map((id) => [id, 1]));
  const w0 = { ...defaultWeights(), ...prosodyWeights() };
  const mk = (v, more = {}) => asEngine({ piece: readPiece(asVerse(v)), system: tetrachordSystem(D, { scale: "ritsu", tonic: v.section === "D" ? "A" : "E", ornaments: true }), final: 0,
    shift: v.section === "D" ? 0 : -12, ambitus: [-4, 7], maxRepeat: 16, turnAfterSmallLeap: false, weights: ones, rules: WASAN.rules, ...more });
  const E0 = NEMBUTSU_WASAN.map((v) => mk(v));
  const role = (pieces) => (line, pi) => verseRole([...new Set(pieces[pi].A.syllables.map((y) => y.line))].indexOf(line));
  const F = learnFormula(E0, role(E0));
  t("the formula learned again is WASAN's: recite on D; a cadence's last syllables D D D B A; the final line on A, its last falling to E",
    JSON.stringify(F) === JSON.stringify(WASAN.formula) && F.recite[3] === 0 && [3, 3, 3, 1, 0].every((d, i) => F.cadence[4 - i][d] === 0) &&
    F.final.every((r) => r[0] === 0) && F.final[0][-3] === 0 && F.last[-3] === 0 && F.last[0] > 2);
  const by = {}, refused = [];
  NEMBUTSU_WASAN.forEach((v, i) => {
    const E = mk(v, { formula: WASAN.formula }), c = choicesOf(E);
    by[v.n] = c.choices;
    refused.push(...c.refused.map((x) => ({ ...x, n: v.n, name: x.code === null ? "?" : E.A.name(x.code) })));
  });
  const choices = Object.values(by).flat(), why = (re) => refused.filter((x) => re.test(x.why)).length;
  t("read in ritsu with its ornaments and the wasan's rules: 692 choices — the six Cs and Gs now ornaments, each rising to its nuclear tone —; 3 refused, the lines ending on B (half cadences): a line ends on a nuclear tone",
    choices.length === 692 && refused.length === 3 && why(/nuclear tone/) === 3);
  const strictR = NEMBUTSU_WASAN.flatMap((v) => choicesOf(mk(v, { rules: undefined })).refused);
  t("... with the engine's rules: 15 refused — 8 leaps in a melisma, 4 in the leader's melismas of five notes, the 3 lines on B", strictR.length === 15 &&
    strictR.filter((x) => /melisma moves/.test(x.why)).length === 8 && strictR.filter((x) => /notes a syllable/.test(x.why)).length === 4);
  notes.push("refused: " + refused.map((x) => `${x.n}@${x.t} ${x.name}: ${x.why}`).join("; "));
  const Fw = fit(choices);
  t("the fit: a choice's log-likelihood −0.75 → −0.46 (the written note the cheapest 541 → 582 of 692 times)", Fw.before.first === 541 && Fw.after.first === 582 &&
    Math.abs(Fw.before.perChoice + 0.749) < 0.005 && Math.abs(Fw.after.perChoice + 0.462) < 0.005);
  t("WASAN keeps those weights (within 0.02): a melisma dear (3.6), leaps (3.2), a note struck again free, an ornament 0.51, the formula 0.76",
    Object.entries(WASAN.weights).every(([id, w]) => Math.abs(Fw.w[id] - w) < 0.02) && WASAN.weights.repeat === 0);
  const noF = fit(NEMBUTSU_WASAN.flatMap((v) => choicesOf(mk(v)).choices));
  notes.push(`without the formula the best fit's log-likelihood ${noF.after.perChoice.toFixed(3)}`);
  t("the formula is worth it: without it the best fit's log-likelihood is lower", noF.after.perChoice < Fw.after.perChoice - 0.1);
  // held out: rules, formula and weights learned from verses 1–4, verses 5–6 (a fifth higher) foretold
  const E4 = E0.slice(0, 4), F4 = learnFormula(E4, role(E4));
  const by4 = NEMBUTSU_WASAN.map((v) => choicesOf(mk(v, { formula: F4 })).choices), byNo = NEMBUTSU_WASAN.map((v) => choicesOf(mk(v)).choices);
  const te4 = [4, 5].flatMap((i) => by4[i]), teNo = [4, 5].flatMap((i) => byNo[i]);
  const s4 = score(te4, fit([0, 1, 2, 3].flatMap((i) => by4[i])).w), sNo = score(teNo, fit([0, 1, 2, 3].flatMap((i) => byNo[i])).w);
  notes.push(`held out (verses 5–6, ${te4.length} choices): log-likelihood ${s4.perChoice.toFixed(3)} with the formula, ${sNo.perChoice.toFixed(3)} without; the written note the cheapest ${s4.first} and ${sNo.first} times`);
  t("learned from verses 1–4 alone, it foretells 5–6 better with the formula", s4.perChoice > sNo.perChoice + 0.05);
  // the haiku sung in the wasan style, in ritsu on A: lines 1 and 2 cadences, line 3 the final
  const J = prosodyOf(await loadLanguage(languageUrl("ja")));
  const A = aoidos({ prosody: J, text: "furu ike ya / kawazu tobikomu / mizu no oto", system: tetrachordSystem(D, { ...WASAN.system, tonic: "A" }), ambitus: [-4, 7], style: WASAN });
  const U = A.engine({ temp: 0 });
  const codes = A.syllables.map((y) => U.slice(y.at, y.at + y.beats).filter((c, i, a) => i === 0 || c !== a[i - 1]));
  const sung = codes.map((cs) => cs.map((c) => A.deg(c)));
  notes.push("the haiku in the wasan style: " + A.syllables.map((y, i) => y.text + " " + codes[i].map((c) => A.name(c)).join("–")).join(", "));
  t("the haiku in the wasan style: its rules kept, reciting on D, each of its first two lines ending on A, the last mora held (holdLast) and falling from A to the E below",
    A.judge(U) === null && sung.filter((x) => x[0] === 3).length >= 6 && sung[4].at(-1) === 0 && sung[11].at(-1) === 0 && sung[16].join(" ") === "0 -3" && A.syllables[16].beats > 1);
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

// SPDX-License-Identifier: MPL-2.0
// Kairotic · Study 77 · a corpus of Japanese chant (discussion #536): the six verses of the Nembutsu Wasan (wasan.mjs),
// read with Study 74's corpus reader; their syllables (the kana's morae, held vowels apart), lengths, finals and scale.
// In Node: node -e 'import("./studies/77-haiku/tests/wasan.mjs").then(async m => process.exit(m.report(await m.run())))'
import { NEMBUTSU_WASAN, asPiece } from "../kairotic/wasan.mjs";
import { readPiece } from "../../74-aoidos/kairotic/corpus.mjs";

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

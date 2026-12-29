// SPDX-License-Identifier: MPL-2.0
// @kairotic/cac · a figured bass's accidentals: a note's :local says the key it is heard in, and nothing else; what its chord
// takes from outside that key is said by its figures ("7/♮5" over D in C minor: D F A♮ C), as a thoroughbass writes it.
// cac bass writes them, and every box that reads a figured bass reads them here. The rules' tables know a chord by its
// numbers alone ("7"): asRead gives them those, and a key that has the chord's notes, for that unit's reading only.
//
//   ♯ ♭ 𝄪 𝄫   a semitone (two) up or down from what the key signature gives; ♮ the natural; # b x bb too, before the number
//             or after it, an accidental alone being the 3rd's ("♮", "6/♭")
const mod = (a, b) => ((a % b) + b) % b;
const LETTERS = "CDEFGAB", NATURAL = [0, 2, 4, 5, 7, 9, 11], SCALE = { major: [0, 2, 4, 5, 7, 9, 11], minor: [0, 2, 3, 5, 7, 8, 10] };
const KINDS = { "": [0, 4, 7], m: [0, 3, 7], "°": [0, 3, 6], "+": [0, 4, 8], 7: [0, 4, 7, 10], m7: [0, 3, 7, 10], maj7: [0, 4, 7, 11], "°7": [0, 3, 6, 9], "ø7": [0, 3, 6, 10], mmaj7: [0, 3, 7, 11] };
const TONICS = { major: ["C", "Db", "D", "Eb", "E", "F", "F#", "G", "Ab", "A", "Bb", "B"], minor: ["C", "C#", "D", "Eb", "E", "F", "F#", "G", "G#", "A", "Bb", "B"] };
// the numbers of a chord over its bass: [root, 3rd, 5th, 7th] above it, by the figure the tables name it by
const NUMBERS = { "5/3": [1, 3, 5], "6/3": [6, 1, 3], "6/4": [4, 6, 1], 7: [1, 3, 5, 7], "6/5": [6, 1, 3, 5], "6/4/3": [4, 6, 1, 3], "4/2": [2, 4, 6, 1] };
const ALTER = { "": 0, "♯": 1, "#": 1, "♭": -1, b: -1, "𝄪": 2, x: 2, "##": 2, "𝄫": -2, bb: -2 };
const SIGN = { "-2": "𝄫", "-1": "♭", 1: "♯", 2: "𝄪" };
const alterOf = (s) => [...s].reduce((a, x) => a + (/[♯#]/.test(x) ? 1 : /[♭b]/.test(x) ? -1 : x === "𝄪" ? 2 : x === "𝄫" ? -2 : 0), 0);
/** "Eb", "f#3", "B♭": {letter (0 is C), pc}, or null. */
function spelt(name) {
  const m = /^([A-Ga-g])([♯♭#b𝄪𝄫]*)/u.exec(String(name || ""));
  if (!m) return null;
  const letter = LETTERS.indexOf(m[1].toUpperCase());
  return { letter, pc: mod(NATURAL[letter] + alterOf(m[2]), 12) };
}
/** "C minor", {tonic: "C", mode: "minor"}: {letter, tonic, mode, text}; a church mode as the major or minor it is nearest. */
export function keyIn(key) {
  if (!key || key.text) return key || null;
  const [name, word] = typeof key === "string" ? key.trim().split(/\s+/) : [key.tonic, key.mode], s = spelt(name);
  if (!s) return null;
  const mode = /^(minor|dorian|phrygian|aeolian|locrian)$/i.test(word || "") || (!word && /m$/.test(name)) ? "minor" : "major";
  return { letter: s.letter, tonic: s.pc, mode, text: `${name} ${mode}` };
}
const signature = (k) => { const out = []; SCALE[k.mode].forEach((x, d) => { out[(k.letter + d) % 7] = mod(k.tonic + x, 12); }); return out; };   // by letter, its pitch class
// a note's letter: its name's, else the key's own for it, else the raised one below (a leading tone)
const letterIn = (k, midi, name) => { const s = spelt(name), pc = mod(midi, 12), sig = signature(k), l = sig.indexOf(pc); return s && s.pc === pc ? s.letter : l >= 0 ? l : Math.max(0, sig.indexOf(mod(pc - 1, 12))); };

/** The figure the tables know, whatever is written: "6" and "6/3", "(5)/3", "6/5/3", "4/3", accidentals too. */
export function plainFigure(fig) {
  const n = new Set((String(fig).match(/\d/g) || []).map(Number)), has = (...xs) => xs.every((x) => n.has(x));
  if (has(7)) return has(4) ? "7/4" : "7";
  if (has(6, 5)) return "6/5";
  if (has(4, 3) && !has(5)) return "6/4/3";
  if (has(2)) return has(5) ? "5/2" : "4/2";
  if (has(6, 4)) return "6/4";
  if (has(6)) return "6/3";
  return has(4) ? "5/4" : "5/3";
}
/** Does a figure say an accidental? */
export const altered = (fig) => /[♯♭♮#b𝄪𝄫x]/u.test(String(fig || ""));
function accidentals(fig) {
  const out = {};
  for (const part of String(fig).split(/[/\s]+/)) {
    const m = /^\(?([♯♭♮#b𝄪𝄫x]*)(\d*)([♯♭♮#b𝄪𝄫x]*)\)?$/u.exec(part), sign = m && (m[1] || m[3]);
    if (sign) out[m[2] ? +m[2] : 3] = sign;
  }
  return out;
}

/** The chord of some pitch classes, its root first: {root, kind}, or null. */
export function chordOf(pcs) {
  const kind = Object.keys(KINDS).find((x) => KINDS[x].length === pcs.length && KINDS[x].every((iv, i) => mod(pcs[0] + iv, 12) === mod(pcs[i], 12)));
  return kind === undefined ? null : { root: mod(pcs[0], 12), kind };
}
/** The chord of a figured note {midi, name, fig} in a key: {root (a pitch class), kind, pcs, figure}, or null where its
 *  notes are no chord of the tables. In minor a dominant and a leading tone's chord have ⑦ raised unless a figure says it. */
export function chordIn(note, key) {
  const k = keyIn(key), figure = plainFigure(note.fig), nums = NUMBERS[figure];
  if (!k || !nums) return null;
  const sig = signature(k), at = letterIn(k, note.midi, note.name), signs = accidentals(note.fig), said = Object.keys(signs).length > 0;
  const pcs = nums.map((n) => {
    if (n === 1) return mod(note.midi, 12);
    const l = (at + n - 1) % 7, sign = signs[n];
    return !sign ? sig[l] : sign === "♮" ? NATURAL[l] : mod(sig[l] + (ALTER[sign] || 0), 12);
  });
  const flat = mod(k.tonic - 2, 12), five = mod(k.tonic + 7, 12);
  if (!said && k.mode === "minor" && pcs[0] === five && pcs[1] === flat) pcs[1] = mod(flat + 1, 12);
  if (!said && k.mode === "minor" && pcs[0] === flat && pcs[2] === mod(k.tonic + 5, 12) && mod(note.midi, 12) !== flat) pcs[0] = mod(flat + 1, 12);
  const chord = chordOf(pcs);
  return chord && { ...chord, pcs, figure };
}

/** Is a chord one of a key's? In minor, those of the dominant with its leading tone. */
export function belongs({ root, kind }, { tonic, mode }) {
  const rel = KINDS[kind].map((x) => mod(root + x - tonic, 12)), r = mod(root - tonic, 12), scale = SCALE[mode];
  if (mode === "minor" && (r === 7 || r === 11)) return rel.every((x) => x !== 10 && (scale.includes(x) || x === 11));
  return rel.every((x) => scale.includes(x));
}
/** The figure of a chord {root, kind} over a bass {midi, name} in a key: its numbers alone where the key has the chord
 *  (in minor, its dominant too), else each note the signature does not give with its accidental; null where the bass's
 *  letter cannot say it. */
export function figureIn(chord, figure, note, key) {
  const k = keyIn(key), nums = NUMBERS[figure];
  if (!k || !nums || !KINDS[chord.kind] || belongs(chord, k)) return figure;
  const sig = signature(k), at = letterIn(k, note.midi, note.name), marks = {};
  for (const [i, n] of nums.entries()) {
    if (n === 1 || KINDS[chord.kind][i] === undefined) continue;
    const l = (at + n - 1) % 7, pc = mod(chord.root + KINDS[chord.kind][i], 12), by = mod(pc - sig[l] + 6, 12) - 6;
    if (!by) continue;
    if (Math.abs(by) > 2) return null;
    marks[n] = pc === NATURAL[l] ? "♮" : SIGN[by];
  }
  return [...new Set([...figure.split("/"), ...Object.keys(marks)].map(Number))].sort((a, b) => b - a).map((n) => (marks[n] || "") + n).join("/");
}

/** A key that has a chord whole, for the tables to read it in: the note's own, the piece's, that of the chord it goes to as
 *  its dominant, or any; null when none has it. */
export function keyFor(chord, next, own, home) {
  const goal = next ? { tonic: next.root, mode: KINDS[next.kind][1] === 3 ? "minor" : "major" } : null;
  const every = ["major", "minor"].flatMap((mode) => [5, 1, 0, 10, 8, 3, 7].map((d) => ({ tonic: mod(chord.root + d, 12), mode })));
  const k = [home, own, goal, ...every].filter(Boolean).find((x) => belongs(chord, x));
  return k ? `${TONICS[k.mode][k.tonic]} ${k.mode}` : null;
}
/** A bass's notes as the rules' tables read them: where a chord is not of its note's key — a figure or the bass itself with an
 *  accidental — the figure's numbers alone and a key that has the chord. The others as they are. */
export function asRead(notes, key) {
  const home = keyIn(key);
  if (!home) return notes;
  const chord = (n) => (n && n.fig ? chordIn({ ...n, name: n.spelt || n.name }, n.key || key) : null);
  return notes.map((n, i) => {
    const said = altered(n && n.fig), c = chord(n), own = n && (keyIn(n.key) || home);
    if (!n || (!said && (!c || belongs(c, own)))) return n;
    const k = c && !belongs(c, own) && keyFor(c, chord(notes[i + 1]), own, home);
    return { ...n, ...(said ? { fig: plainFigure(n.fig) } : {}), ...(k ? { key: k } : {}) };
  });
}

/** In minor, ⑥ and ⑦ as a figured bass's chords have them, a unit each: [[degree, alteration, true]…] for the rules (a unit's
 *  chroma), or null. Raised in the dominant, in a leading tone's chord and where the figures say so; and the ⑥ of iv, iv7 and
 *  ii in a voice that goes up through it to the raised ⑦, the melodic minor's (Bach's chorales, by quarters: of the 56 inner
 *  and upper voices that go from it to the raised ⑦, 52 raise it; ii7's never goes there, and VI and vii°7 keep theirs
 *  natural). sung: the melody's pitches over each note (they are given: what it sings is not taken from it). */
export function asWritten(notes, key, sung = []) {
  return notes.map((n, i) => {
    const k = keyIn((n && n.key) || key), c = n && n.fig && k && k.mode === "minor" ? chordIn({ ...n, name: n.spelt || n.name }, k) : null;
    if (!c) return null;
    const has = (x) => c.pcs.includes(mod(k.tonic + x, 12)), sings = (x) => (sung[i] || []).some((m) => mod(m, 12) === mod(k.tonic + x, 12));
    // (not against the bass's own natural ⑥, or the melody's: no chord of his has both)
    const from = mod(c.root - k.tonic, 12), rises = (from === 5 || (from === 2 && c.kind === "°")) && mod(n.midi - k.tonic, 12) !== 8 && !(sung[i] || []).some((m) => mod(m - k.tonic, 12) === 8);
    const out = [[5, 8, 9], [6, 10, 11]].flatMap(([d, low, high]) => (has(low) && !sings(high) ? (d === 5 && rises ? [[5, 1, "rising"]] : [[d, 0, true]]) : has(high) && !sings(low) ? [[d, 1, true]] : []));
    return out.length ? out : null;
  });
}

/** A bass (fromNotes's notes, as asRead gives them) held to them: each note with its chroma. rules: the module @kairotic/rules'
 *  rules.mjs; soprano: the melody above, [{midi} a unit, or null where it rests], or none. */
export function onlyWritten(rules, notes, key, soprano = null) {
  let at = 0;
  const over = soprano ? notes.map((n) => soprano.slice(at, (at += Math.max(1, n.units || 1))).filter(Boolean).map((x) => x.midi)) : [];
  const chroma = asWritten(notes, key || rules.guessKey(notes.map((n) => n.midi)), over);
  return notes.map((n, i) => (chroma[i] ? { ...n, chroma: chroma[i] } : n));
}

/** What rules.mjs' fromNotes gives, its chords (the figures a box writes under the voices) saying what sounds: in minor, where a
 *  voice raises the ⑥ or the ⑦ of a chord, the figure has its accidental ("5/♮3" for F A♮ C in C minor). */
export function sounding(ob) {
  const plain = ob.chords, K = ob.K;
  ob.chords = (R) => {
    const figs = plain(R);
    return figs && figs.map((fig, t) => {
      const u = ob.units[t], k = keyIn(u.key || ob.key), note = { midi: K.midi(u.d, u.r || 0), name: K.name(u.d, u.r || 0), fig };
      const c = fig && !/\+/.test(fig) && k && k.mode === "minor" ? chordIn(note, k) : null;
      if (!c) return fig;
      const heard = new Set(ob.names.map((v) => mod(ob.midi(R[v][t]), 12)));
      const pcs = c.pcs.map((pc) => { const x = mod(pc - k.tonic, 12), up = mod(pc + 1, 12); return (x === 8 || x === 10) && heard.has(up) && !heard.has(pc) && pc !== mod(note.midi, 12) ? up : pc; });
      const made = pcs.some((pc, i) => pc !== c.pcs[i]) ? chordOf(pcs) : null;
      return (made && figureIn(made, c.figure, note, k)) || fig;
    });
  };
  return ob;
}

// (a box loads the module's default export: api/import-module)
export default { sounding, asRead, asWritten, onlyWritten, chordIn, figureIn, belongs, plainFigure, altered };

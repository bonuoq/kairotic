// SPDX-License-Identifier: MPL-2.0
// Kairotic · Study 77 · a pitch system of tetrachords, from data (discussion #536): Japanese scales as Koizumi Fumio
// describes them (systems/japanese.edn) — two nuclear tones a fourth apart and an inner tone between, a scale two such
// tetrachords disjunct —, tuned by pure fifths or equally, answering what Study 74's greekSystem answers (and
// keySystem before it), so that aoidos sings in it, the examiner imitates in it and a canon is written in it.
//
// spec.ornaments adds, where the scale has no note on its letter, the tone a whole tone below a nuclear tone (role
// "ornament"). Degrees are counted as letters (7 an octave): the tonic 0, its 4th 3, its 5th 4, the octave 7 — the nuclear tones
// where a church mode has its final, 4th and 5th, so a line ending on them is a line ending as aoidos asks —, an inner
// tone at the step its tetrachord gives (1 or 2 above the lower nuclear tone), and the degrees a pentatonic scale
// leaves out not in it. A code is 16·degree (one note a degree). Concords as the Greek system's: unison, 4th, 5th,
// octave.
import { readEdn, readText } from "../../75-voice/kairotic/edn.mjs";

const mod = (a, m) => ((a % m) + m) % m;
const LETTERS = ["c", "d", "e", "f", "g", "a", "b"];
const NATURAL = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };

/** The file of Japanese scales. */
export const japaneseUrl = new URL("../systems/japanese.edn", import.meta.url);
export const loadScales = async (url = japaneseUrl) => readEdn(await readText(url));

/**
 * A system of tetrachords: data (a systems/*.edn file, read), spec {scale ("miyako-bushi", or its alias "in"…), tonic
 * (a letter, "E", in the octave of c = 48; or a MIDI number), tuning ("fifths" or "equal"; the file's default)} →
 * greekSystem's answers (deg, alt, shift, codesIn, at, cents, midi, hz, quality, concord, melodicError, intervalName,
 * pitchName, noteOf, nearest…), and spell (a code as the tree writes it: {pitch: "eb3", cents}).
 */
export function tetrachordSystem(data, spec = {}) {
  const scales = data.scales || {}, T = data.tetrachords || {};
  const scaleId = Object.keys(scales).find((k) => k === spec.scale || scales[k].alias === spec.scale) || Object.keys(scales)[0];
  const scale = scales[scaleId];
  if (!scale) throw new Error(`no such scale: ${spec.scale}`);
  const tuning = spec.tuning || (data.tuning && data.tuning.default) || "fifths";
  const fifth = tuning === "equal" ? 700 : 1200 * Math.log2((data.tuning && data.tuning.fifths && data.tuning.fifths.fifth) || 1.5);
  // (a note n fifths up, folded into the octave; or s semitones)
  const interval = (fifths, semis) => (tuning === "equal" ? semis * 100 : mod(fifths * fifth, 1200));
  const fourth = 1200 - fifth;
  const tonicName = typeof spec.tonic === "string" ? spec.tonic.toLowerCase() : null;
  const tonicMidi = typeof spec.tonic === "number" ? spec.tonic : 48 + NATURAL[(tonicName || "e")[0]] + (/[#♯]/.test(tonicName || "") ? 1 : /[b♭]$/.test(tonicName || "") && tonicName.length > 1 ? -1 : 0);
  const tonicLetter = tonicName ? LETTERS.indexOf(tonicName[0]) : LETTERS.indexOf("cdefgab"[[0, 0, 1, 1, 2, 3, 3, 4, 4, 5, 5, 6][mod(tonicMidi, 12)]]);
  const [lowT, highT] = scale.tetrachords.map((k) => T[k]);
  // one octave: the nuclear tones and the two inner tones, by degree
  const octave = [
    { deg: 0, rel: 0, role: "nuclear", tetrachord: lowT.name },
    { deg: lowT.inner.step, rel: interval(lowT.inner.fifths, lowT.inner.semitones), role: "inner", tetrachord: lowT.name },
    { deg: 3, rel: tuning === "equal" ? 500 : fourth, role: "nuclear", tetrachord: lowT.name },
    { deg: 4, rel: tuning === "equal" ? 700 : fifth, role: "nuclear", tetrachord: highT.name },
    { deg: 4 + highT.inner.step, rel: (tuning === "equal" ? 700 : fifth) + interval(highT.inner.fifths, highT.inner.semitones), role: "inner", tetrachord: highT.name },
  ];
  // (spec.ornaments: a whole tone below each nuclear tone, where the scale has no note on that letter — the wasan's C
  // and G in ritsu on A —, an ornament: aoidos lets it only rise by that tone back to its nuclear tone)
  if (spec.ornaments) {
    const tone = tuning === "equal" ? 200 : mod(2 * fifth, 1200);
    for (const n of [0, 3, 4]) {
      const d = n - 1, dd = mod(d, 7);
      if (octave.some((x) => x.deg === dd)) continue;
      const rel = octave.find((x) => x.deg === n).rel - tone;
      octave.push({ deg: dd, rel: d < 0 ? rel + 1200 : rel, role: "ornament", tetrachord: n === 4 ? highT.name : lowT.name });
    }
  }
  const notes = new Map();
  for (let o = -3; o <= 3; o++) for (const x of octave) {
    const deg = x.deg + 7 * o;
    notes.set(16 * deg, { code: 16 * deg, deg, rel: x.rel + 1200 * o, role: x.role, tetrachord: x.tetrachord });
  }
  const sorted = [...notes.values()].sort((a, b) => a.deg - b.deg);
  const note = (c) => { const x = notes.get(c); if (!x) throw new Error(`no such note in this scale: ${c}`); return x; };
  const deg = (c) => Math.floor(c / 16), alt = (c) => mod(c, 16);
  const cents = (c) => (notes.has(c) ? (tonicMidi - 60) * 100 + notes.get(c).rel : NaN);
  const midi = (c) => tonicMidi + note(c).rel / 100;
  const hz = (c) => 440 * Math.pow(2, (midi(c) - 69) / 12);
  const codesIn = (lo, hi) => sorted.filter((x) => x.deg >= lo && x.deg <= hi).map((x) => x.code);
  const at = (d) => { if (!notes.has(16 * d)) throw new Error(`no degree ${d} in the scale`); return 16 * d; };
  const shift = (c, steps) => (notes.has(c + 16 * steps) ? c + 16 * steps : null);
  const TOL = 15;
  const concord = (a, b) => {
    const ct = Math.abs(note(b).rel - note(a).rel), m = mod(ct, 1200), oct = Math.round(ct / 1200);
    if (m < TOL || m > 1200 - TOL) return oct === 0 ? "unison" : "octave";
    if (Math.abs(m - fourth) < TOL || Math.abs(m - 500) < TOL) return "4th";
    if (Math.abs(m - fifth) < TOL || Math.abs(m - 700) < TOL) return "5th";
    return null;
  };
  const quality = (a, b) => (concord(a, b) ? "perfect" : "dissonant");
  function melodicError(a, b) {
    if (a === b || !notes.has(a) || !notes.has(b)) return null;
    const s = Math.abs(note(b).rel - note(a).rel);
    if (s <= 520) return null;
    if (s < 680) return "a tritone";
    if (s <= 720) return null;
    if (s < 760) return "an augmented 5th";
    if (s <= 960) return null;
    if (s < 1180) return "a 7th";
    if (s <= 1220) return null;
    return "a leap wider than the octave";
  }
  /** A code as the tree writes it: its letter from its degree, its accidental and its cents from its pitch. */
  const spell = (c) => {
    const m = midi(c), d = deg(c), li = tonicLetter + d, letter = LETTERS[mod(li, 7)];
    const octaveOf = Math.floor(li / 7) + Math.floor((tonicMidi - NATURAL[LETTERS[tonicLetter]]) / 12) - 1;
    const natural = 12 * (octaveOf + 1) + NATURAL[letter], k = Math.round(m), acc = k - natural, cts = Math.round((m - k) * 100);
    return { pitch: letter + (acc > 0 ? "#".repeat(acc) : "b".repeat(-acc)) + octaveOf, ...(cts ? { cents: cts } : {}), letter, acc, octave: octaveOf };
  };
  const pitchName = (c) => {
    const s = spell(c);
    return s.letter.toUpperCase() + (s.acc > 0 ? "♯".repeat(s.acc) : "♭".repeat(-s.acc)) + s.octave + (s.cents ? ` ${s.cents > 0 ? "+" : "−"}${Math.abs(s.cents)}¢` : "");
  };
  const NAMES = ["unison", "2nd", "3rd", "4th", "5th", "6th", "7th", "octave"];
  const intervalName = (n) => NAMES[Math.abs(n)] || `${Math.abs(n) + 1}th`;
  const noteOf = (c) => { const x = note(c); return { name: `${x.role} (${x.tetrachord})`, role: x.role, tetrachord: x.tetrachord, degree: x.deg, cents: x.rel }; };
  const nearest = (m, tol = 30) => sorted.filter((x) => Math.abs(tonicMidi + x.rel / 100 - m) * 100 <= tol).map((x) => x.code);
  const name = `${scale.name} on ${pitchName(0).replace(/\d.*/, "")} · ${tuning === "equal" ? "equal temperament" : "pure fifths"}`;
  return {
    def: { name, scale: scaleId, tonic: spec.tonic, tuning, ornaments: !!spec.ornaments }, name, scale: scaleId, tuning,
    // (a line of a Japanese scale ends on a nuclear tone: aoidos's rule nuclear-end; an ornament's role, "ornament")
    lineEndNuclear: true, roleOf: (c) => (notes.has(c) ? notes.get(c).role : null),
    // (greek: answered as the Greek system is — pitches in cents, concords by size —, by aoidos, its canon and examiner)
    greek: true, tetrachordal: true, N: 7, period: 1200, key: null, ficta: false, tonicMidi, nuclear: data.nuclear || [0, 3, 4, 7],
    notes: sorted.map((x) => x.code),
    deg, alt, shift, codesIn, at, cents, midi, hz, quality, concord, melodicError, intervalName, periodName: "octave",
    leaps: { small: 3, large: 5 }, suspensions: { upper: [], lower: [], compound: [] }, forbidCadence: [],
    noteOf, nearest, spell, pitchName, greekName: (c) => noteOf(c).name,
  };
}

export default { tetrachordSystem, loadScales, japaneseUrl };

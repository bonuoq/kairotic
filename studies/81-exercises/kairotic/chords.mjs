// SPDX-License-Identifier: MPL-2.0
// Kairotic · Study 81 · Exercises: chord symbols (#613, point 2) — the cifrado americano of lead sheets and of
// Piano funcional, read and written, and both ways to the engines' format (a bass and its figures).
//
//   read("Cm7b5/Gb") → {root "C", bass "Gb", intervals ["P1" "m3" "d5" "m7"], notes ["C" "Eb" "Gb" "Bb"], kind "m7b5"}
//   write(chord)     → the symbol, in one spelling ("Cm7b5/Gb"): read(write(read(s))) is read(s)
//   identify(names, bass) → the chord those notes make (spelled pitch classes), or null
//   figures(chord, key)    → the figures over its bass, abbreviated as a continuo player reads them ("6", "6/5", "4/3")
//   fromFigures(bass, figs, key) → the chord a figured bass note makes in a key
//   harmony(mat, every)    → the chords of the material's four voices, every so many quarters, as symbols
//
// Spelled throughout: an interval is named by its letters (a diminished 7th is not a major 6th), so C°7 is C Eb Gb
// Bbb and never C Eb F# A. Pure; the names are pitch classes (no octave).

import { parseName, transpose, interval, QUALITIES } from "./exercise.mjs";

const LETTERS = "CDEFGAB", WHITE = [0, 2, 4, 5, 7, 9, 11];
const pcOf = (nm) => { const p = parseName(nm); return (((WHITE[p.i] + p.alt) % 12) + 12) % 12; };
const plainPc = (nm) => { const p = parseName(nm); return p.L + (p.alt > 0 ? "#".repeat(p.alt) : "b".repeat(-p.alt)); };

/** The interval from one pitch class up to another, by its letters, within an octave ("C"→"Eb" is m3). */
export function between(a, b) {
  const A = parseName(a), B = parseName(b);
  const steps = (((B.i - A.i) % 7) + 7) % 7, semis = ((((WHITE[B.i] + B.alt) - (WHITE[A.i] + A.alt)) % 12) + 12) % 12;
  for (const [name, [st, se]] of Object.entries(QUALITIES)) if (st === steps && (se % 12) === semis && st < 7) return name;
  // (a doubly augmented or diminished interval: none of the chords here)
  return null;
}

// ── the kinds of chord: their intervals and how they are written ──
// (the order is the order identify tries them: the simplest reading first)
export const KINDS = [
  ["", ["P1", "M3", "P5"], "triad"], ["m", ["P1", "m3", "P5"], "triad"], ["dim", ["P1", "m3", "d5"], "triad"], ["+", ["P1", "M3", "A5"], "triad"],
  ["7", ["P1", "M3", "P5", "m7"], "dom7"], ["maj7", ["P1", "M3", "P5", "M7"], "seventh"], ["m7", ["P1", "m3", "P5", "m7"], "seventh"],
  ["m7b5", ["P1", "m3", "d5", "m7"], "seventh"], ["dim7", ["P1", "m3", "d5", "d7"], "seventh"], ["m(maj7)", ["P1", "m3", "P5", "M7"], "seventh"],
  ["+7", ["P1", "M3", "A5", "m7"], "seventh"], ["6", ["P1", "M3", "P5", "M6"], "sixth"], ["m6", ["P1", "m3", "P5", "M6"], "sixth"],
  ["sus4", ["P1", "P4", "P5"], "sus"], ["sus2", ["P1", "M2", "P5"], "sus"], ["7sus4", ["P1", "P4", "P5", "m7"], "sus"],
  ["5", ["P1", "P5"], "power"],
];
/** The families a level can allow: triads (major, minor, diminished, augmented), the dominant 7th, the other
 *  sevenths, added sixths, suspensions, power chords, and extended or altered chords (9ths, 11ths, 13ths, alterations). */
export const FAMILIES = ["triad", "dom7", "seventh", "sixth", "sus", "power", "extended"];

const ORDER = ["P1", "m2", "M2", "m3", "M3", "P4", "A4", "d5", "P5", "A5", "m6", "M6", "d7", "m7", "M7", "m9", "M9", "A9", "P11", "A11", "m13", "M13"];
const sortIv = (ivs) => [...new Set(ivs)].sort((a, b) => ORDER.indexOf(a) - ORDER.indexOf(b));

/** Reads a chord symbol. */
export function read(sym) {
  const s0 = String(sym).trim().replace(/♯/g, "#").replace(/♭/g, "b").replace(/Δ/g, "maj").replace(/[−–]/g, "-").replace(/°/g, "dim").replace(/ø/g, "m7b5");
  const m = /^([A-G](?:#{1,2}|b{1,2})?)(.*?)(?:\/([A-G](?:#{1,2}|b{1,2})?))?$/.exec(s0);
  if (!m) throw new Error(`a chord symbol "${sym}" (a root A–G, then its kind: m, dim, +, 7, maj7, m7b5, sus4, 6, 9…)`);
  const root = m[1], bassName = m[3] || root;
  let s = m[2].replace(/^min(?!or)/, "m").replace(/^-/, "m").replace(/^M(?=7|9|11|13)/, "maj").replace(/^aug/, "+").replace(/\(|\)|,/g, " ").trim();
  let third = "M3", fifth = "P5", seventh = null, ext = [];
  const take = (re) => { const x = re.exec(s); if (!x) return null; s = s.slice(x[0].length).trim(); return x; };
  if (take(/^m(?!aj)/)) third = "m3";
  else if (take(/^dim7/)) { third = "m3"; fifth = "d5"; seventh = "d7"; }
  else if (take(/^dim/)) { third = "m3"; fifth = "d5"; }
  else if (take(/^\+/)) fifth = "A5";
  else if (take(/^5(?![0-9])/)) third = null;
  let x;
  if ((x = take(/^maj(7|9|11|13)?/))) { seventh = "M7"; ext = { undefined: [], 7: [], 9: ["M9"], 11: ["M9", "P11"], 13: ["M9", "M13"] }[x[1]]; }
  else if ((x = take(/^(6\/9|69)/))) { ext = ["M6", "M9"]; }
  else if ((x = take(/^6/))) { ext = ["M6"]; }
  else if ((x = take(/^(7|9|11|13)/))) { seventh = seventh || "m7"; ext = { 7: [], 9: ["M9"], 11: ["M9", "P11"], 13: ["M9", "M13"] }[x[1]]; }
  // what follows, in any order: suspensions, added notes, alterations, notes left out
  while (s.length) {
    if ((x = take(/^sus(4|2)?/))) { third = x[1] === "2" ? "M2" : "P4"; continue; }
    if ((x = take(/^add(2|4|9|11|13|6)/))) { ext.push({ 2: "M9", 9: "M9", 4: "P11", 11: "P11", 6: "M6", 13: "M13" }[x[1]]); continue; }
    if ((x = take(/^(b|#)(5|9|11|13)/))) {
      const up = x[1] === "#", n = x[2];
      if (n === "5") fifth = up ? "A5" : "d5";
      else ext = ext.filter((e) => !e.endsWith(n)).concat({ 9: up ? "A9" : "m9", 11: up ? "A11" : "P11", 13: up ? "M13" : "m13" }[n]);
      if (!seventh && n !== "5" && third) seventh = "m7";
      continue;
    }
    if ((x = take(/^(omit|no)(3|5)/))) { if (x[2] === "3") third = null; else fifth = null; continue; }
    throw new Error(`a chord symbol "${sym}": "${s}" not understood`);
  }
  const intervals = sortIv(["P1", third, fifth, seventh, ...ext].filter(Boolean));
  const notes = intervals.map((iv) => plainPc(transpose(root, iv.endsWith("9") || iv.endsWith("11") || iv.endsWith("13") ? compoundDown(iv) : iv)));
  if (m[3] && !notes.map(pcOf).includes(pcOf(bassName)) && !notes.includes(bassName)) { /* a bass outside the chord: kept, written after the slash */ }
  return { root: plainPc(root), bass: plainPc(bassName), intervals, notes, kind: kindOf(intervals) };
}
const compoundDown = (iv) => { const [st, se] = QUALITIES[iv]; for (const [n, [a, b]] of Object.entries(QUALITIES)) if (a === st - 7 && b === se - 12) return n; return iv; };

/** The family of a chord (for what a level allows). */
export function kindOf(ivs) {
  const k = KINDS.find(([, iv]) => iv.length === ivs.length && iv.every((x, i) => x === ivs[i]));
  return k ? k[2] : "extended";
}

/** Writes a chord as a symbol, one spelling for each chord. */
export function write(ch) {
  const ivs = ch.intervals, has = (x) => ivs.includes(x);
  const base = KINDS.find(([, iv]) => iv.length === ivs.length && iv.every((x, i) => x === ivs[i]));
  let suf;
  if (base) suf = base[0];
  else {
    const third = has("m3") ? "m3" : has("M3") ? "M3" : has("P4") ? "sus4" : has("M2") && !has("M9") ? "sus2" : null;
    const fifth = has("d5") ? "d5" : has("A5") ? "A5" : has("P5") ? "P5" : null;
    const sev = has("M7") ? "M7" : has("m7") ? "m7" : has("d7") ? "d7" : null;
    const exts = ivs.filter((x) => /9|11|13/.test(x) || (x === "M6" && sev));
    // the head: its third and seventh
    let head = third === "m3" ? "m" : "";
    if (third === "m3" && fifth === "d5" && sev === "d7") head = "dim7";
    else if (third === "m3" && fifth === "d5" && sev === "m7") head = "m7b5";
    else if (third === "m3" && fifth === "d5" && !sev) head = "dim";
    else if (sev === "M7") head = third === "m3" ? "m(maj7)" : "maj7";
    else if (sev === "m7") head = (third === "m3" ? "m" : "") + "7";
    else if (has("M6") && !sev) head = (third === "m3" ? "m" : "") + "6";
    if (fifth === "A5" && third === "M3") head = "+" + head;
    // the highest natural extension stacked on the seventh, then what is added or altered
    const nat = { M9: 9, P11: 11, M13: 13 };
    const natural = exts.filter((e) => nat[e]);
    const top = sev && natural.length && natural.every((e) => e !== "P11" || natural.includes("M9")) && natural.includes("M9") ? Math.max(...natural.map((e) => nat[e])) : null;
    if (top) head = head.replace(/7$/, String(top)).replace(/maj7$/, "maj" + top).replace(/\(maj7\)$/, `(maj${top})`);
    const covered = top ? natural.filter((e) => nat[e] <= top && (e !== "P11" || top >= 11)) : [];
    const rest = [];
    for (const e of exts) {
      if (covered.includes(e) || (e === "M6" && !sev)) continue;
      rest.push({ m9: "b9", A9: "#9", A11: "#11", m13: "b13", M9: "add9", P11: "add11", M13: "add13", M6: "add6" }[e]);
    }
    if (third === "sus4" || third === "sus2") rest.unshift(third);
    if (fifth === "d5" && !/dim|m7b5/.test(head)) rest.push("b5");
    if (fifth === "A5" && third !== "M3") rest.push("#5");
    if (!third && !/sus/.test(rest.join())) rest.push("no3");
    if (!fifth && third) rest.push("no5");
    const alters = rest.filter((r) => /^[b#]/.test(r)), plain = rest.filter((r) => !/^[b#]/.test(r));
    suf = (head + plain.join("")).replace(/^(m?)6add9/, "$169") + (alters.length ? `(${alters.join(",")})` : "");
  }
  return ch.root + suf + (ch.bass && ch.bass !== ch.root ? "/" + ch.bass : "");
}

/** The chord some notes make (spelled pitch classes; the bass among them): the kind of KINDS whose root and intervals
 *  they are, the simplest first, and the one whose root is the bass before another. Null when they make none. */
export function identify(names, bass) {
  const ns = [...new Set(names.map(plainPc))], b = plainPc(bass || ns[0]), found = [];
  for (const [, ivs] of KINDS) {
    if (ivs.length !== ns.length) continue;
    for (const r of ns) {
      const got = sortIv(ns.map((n) => between(r, n)));
      if (got.length === ivs.length && got.every((x, i) => x === ivs[i])) found.push({ root: r, bass: b, intervals: ivs, notes: ivs.map((iv) => plainPc(transpose(r, iv))), kind: kindOf(ivs) });
    }
  }
  // (two readings of the same notes — C E G A is C6 or Am7/C —: the one in root position over this bass first)
  return found.find((c) => c.root === b) || found[0] || null;
}

/** The figures of a chord over its bass, as a continuo player abbreviates them; with a key, an accidental where the
 *  key signature does not give the note. */
export function figures(ch, key) {
  const bass = ch.bass, gens = [...new Set(ch.notes.filter((n) => n !== bass).map((n) => 1 + ((((parseName(n).i - parseName(bass).i) % 7) + 7) % 7)))].sort((a, b) => b - a);
  const g = gens.join("/");
  const short = { "5/3": "", "6/3": "6", "6/4": "6/4", "7/5/3": "7", "6/5/3": "6/5", "6/4/3": "4/3", "6/4/2": "4/2", "5/4": "5/4", "7/3": "7", "7/5": "7" }[g];
  const figs = short === undefined ? g : short;
  if (!key) return figs;
  const sig = keySig(key);
  // an accidental on the figure whose note the key signature does not give (a lone sharp or flat for the third)
  const marks = [];
  for (const n of ch.notes) {
    if (n === bass) continue;
    const p = parseName(n), want = sig[p.L] || 0;
    if (p.alt !== want) { const gen = 1 + ((((p.i - parseName(bass).i) % 7) + 7) % 7); marks.push([gen, p.alt > want ? "#" : p.alt < want ? (want > 0 && p.alt === 0 ? "♮" : "b") : ""]); }
  }
  let out = figs === "" ? [] : figs.split("/");
  for (const [gen, acc] of marks) {
    const i = out.findIndex((f) => Number(f) === gen);
    if (i >= 0) out[i] = acc + out[i];
    else if (gen === 3) out.push(acc); // the third alone: its accidental by itself, as figured bass writes it
    else out.push(acc + gen);
  }
  return out.join("/");
}

const SHARPS = "FCGDAEB";
function keySig(key) {
  const order = ["Cb", "Gb", "Db", "Ab", "Eb", "Bb", "F", "C", "G", "D", "A", "E", "B", "F#", "C#"];
  const t = plainPc(key.tonic), major = key.mode !== "minor" ? t : plainPc(transpose(t + "4", "m3").replace(/-?\d+$/, ""));
  const f = order.indexOf(major) - 7, sig = {};
  if (f > 0) for (let i = 0; i < f; i++) sig[SHARPS[i]] = 1;
  if (f < 0) for (let i = 0; i < -f; i++) sig[SHARPS[6 - i]] = -1;
  return sig;
}

/** The chord a figured bass note makes in a key: the notes the figures count up from the bass, with the key
 *  signature's accidentals unless a figure says otherwise ("#6", "b3", "♮", "6+"; a lone "#" is the third). */
export function fromFigures(bass, figs, key) {
  const raw = (Array.isArray(figs) ? figs : String(figs || "").split("/")).map((f) => String(f).trim()).filter((f) => f !== "");
  const plainNums = raw.map((f) => f.replace(/[#b♮+n]/g, "")).filter(Boolean).join("/");
  const full = { "": [5, 3], 6: [6, 3], "6/4": [6, 4], 7: [7, 5, 3], "6/5": [6, 5, 3], "4/3": [6, 4, 3], "4/2": [6, 4, 2], 2: [6, 4, 2], "5/4": [5, 4], "7/5/3": [7, 5, 3] }[plainNums];
  const gens = full || plainNums.split("/").map(Number);
  const acc = {};
  for (const f of raw) {
    const n = Number(f.replace(/[#b♮+n]/g, "")) || 3, a = /#|\+/.test(f) ? 1 : /b/.test(f) ? -1 : /♮|n/.test(f) ? 0 : null;
    if (a !== null) acc[n] = a;
  }
  const sig = keySig(key), B = parseName(bass);
  const notes = [plainPc(bass)];
  for (const g of gens) {
    const i = (B.i + g - 1) % 7, L = LETTERS[i], base = sig[L] || 0;
    const alt = acc[g] === undefined ? base : acc[g] === 0 ? 0 : base + acc[g];
    notes.push(L + (alt > 0 ? "#".repeat(alt) : "b".repeat(-alt)));
  }
  return identify(notes, bass);
}

/** The chords of a material's four voices, one every `every` quarters from the first downbeat (and on the upbeat):
 *  [{beat, dur, chord, symbol}] — a chord where the notes sounding make one, else the one before goes on. A new
 *  symbol only where the chord changes. */
export function harmony(mat, every = 1) {
  const voices = ["soprano", "alto", "tenor", "bass"].filter((v) => mat.voices[v]);
  const at = (b) => voices.map((v) => mat.voices[v].find((n) => n.onset <= b + 1e-9 && n.onset + n.dur > b + 1e-9)).filter(Boolean);
  const out = [];
  for (let b = 0; b < mat.quarters - 1e-9; b += b < mat.pickup ? mat.pickup : every) {
    const ns = at(b);
    if (!ns.length) continue;
    const low = ns.reduce((a, n) => (n.midi < a.midi ? n : a));
    const ch = identify(ns.map((n) => n.name.replace(/-?\d+$/, "")), low.name.replace(/-?\d+$/, ""));
    const last = out[out.length - 1];
    if (!ch) { if (last) continue; out.push({ beat: b, chord: null, symbol: null }); continue; }
    const sym = write(ch);
    if (last && last.symbol === sym) continue;
    out.push({ beat: b, chord: ch, symbol: sym });
  }
  out.forEach((h, k) => (h.dur = (k + 1 < out.length ? out[k + 1].beat : mat.quarters) - h.beat));
  return out;
}
export { pcOf, plainPc };

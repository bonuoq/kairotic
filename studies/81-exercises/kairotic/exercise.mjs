// SPDX-License-Identifier: MPL-2.0
// Kairotic · Study 81 · Exercises: an exercise as data (discussion #613). An exercise is an EDN map (exercises/*.edn):
// its premises in words, the instrument it is for, where its material comes from, how it is shown, what is expected
// to sound, what counts as the frame and what as the surface, its phases, the weights of its rubric, and its own
// tests. This file reads one, checks it, draws its material (with a seed) and makes what the rest needs from it:
// the MEI to show, the notes expected, the answers to the questions asked while reading.
//
// Pure: no page, no clock. The chorale corpus (studies/_shared/chorales/phrases.json, CC BY-NC-SA) is passed in.

import * as X from "./export.mjs";
import { harmony, FAMILIES, read as readChord, write as writeChord, pcOf } from "./chords.mjs";
import { fromExercise, problems as planProblems } from "../../83-plan/kairotic/plan.mjs";
import * as L from "../../_shared/live.mjs";
import { holds as whenHolds } from "../../80-answer/kairotic/choose.mjs";

// ── names, intervals, transposition ──
const LETTERS = "CDEFGAB", WHITE = [0, 2, 4, 5, 7, 9, 11];
const NAME = /^([A-G])(#{1,2}|b{1,2})?(-?\d+)?$/;
export function parseName(nm) {
  const m = NAME.exec(X.plain(nm));
  if (!m) throw new Error(`a note name "${nm}"`);
  const alt = !m[2] ? 0 : m[2][0] === "#" ? m[2].length : -m[2].length;
  return { L: m[1], i: LETTERS.indexOf(m[1]), alt, oct: m[3] === undefined ? null : Number(m[3]) };
}
const nameOf = ({ i, alt, oct }) => LETTERS[i] + (alt > 0 ? "#".repeat(alt) : "b".repeat(-alt)) + (oct === null ? "" : oct);
export const midiOf = (nm) => { const p = parseName(nm); return 12 * (p.oct + 1) + WHITE[p.i] + p.alt; };
/** The diatonic step of a name (C4 = 28): what a staff counts. */
export const stepOf = (nm) => { const p = parseName(nm); return p.oct * 7 + p.i; };

const QUALITIES = { P1: [0, 0], A1: [0, 1], d2: [1, 0], m2: [1, 1], M2: [1, 2], A2: [1, 3], d3: [2, 2], m3: [2, 3], M3: [2, 4], A3: [2, 5],
                    d4: [3, 4], P4: [3, 5], A4: [3, 6], d5: [4, 6], P5: [4, 7], A5: [4, 8], d6: [5, 7], m6: [5, 8], M6: [5, 9], A6: [5, 10],
                    d7: [6, 9], m7: [6, 10], M7: [6, 11], A7: [6, 12], d8: [7, 11], P8: [7, 12],
                    m9: [8, 13], M9: [8, 14], A9: [8, 15], P11: [10, 17], A11: [10, 18], m13: [12, 20], M13: [12, 21] };
export { QUALITIES };
/** An interval as written ("M2", "-M2", "P5", "-P8") → {steps, semis}, signed. */
export function interval(s) {
  const m = /^([+-]?)([PMmAd]\d{1,2})$/.exec(String(s).trim());
  if (!m || !QUALITIES[m[2]]) throw new Error(`an interval "${s}" (P1 m2 M2 m3 M3 P4 A4 d5 P5 m6 M6 m7 M7 P8, with - for down)`);
  const k = m[1] === "-" ? -1 : 1, [steps, semis] = QUALITIES[m[2]];
  return { steps: k * steps, semis: k * semis };
}
export const invert = (iv) => ({ steps: -iv.steps, semis: -iv.semis });
/** A name moved by an interval, spelled by it ("Bb3" up a major 2nd is "C4"; "F#4" is "G#4"). Without an octave, a
 *  pitch class ("Eb" up M2 is "F"). */
export function transpose(nm, iv) {
  const p = parseName(nm), I = typeof iv === "string" ? interval(iv) : iv;
  const i = p.i + I.steps, oct = p.oct === null ? null : p.oct + Math.floor(i / 7), j = ((i % 7) + 7) % 7;
  const from = WHITE[p.i] + p.alt + I.semis, natural = WHITE[j] + 12 * Math.floor(i / 7);
  const alt = from - natural;
  if (Math.abs(alt) > 2) throw new Error(`${nm} by ${JSON.stringify(iv)}: more than a double accidental`);
  return nameOf({ i: j, alt, oct });
}
export const transposeKey = (key, iv) => ({ ...key, tonic: transpose(key.tonic, iv) });

// ── clefs and staves ──
const CLEF_REF = { G: "G4", F: "F3", C: "C4" };
/** Where a note sits on a staff in a clef: 0 the bottom line, 8 the top line, a step each. */
export function staffPos(nm, clef) {
  const { shape, line, dis } = X.clefParts(clef);
  return stepOf(nm) - stepOf(CLEF_REF[shape]) + (dis ? 7 : 0) + 2 * (line - 1);
}
/** The ledger lines a note needs in a clef. */
export function ledgers(nm, clef) {
  const p = staffPos(nm, clef);
  return p >= 10 ? Math.floor((p - 8) / 2) : p <= -2 ? Math.floor(-p / 2) : 0;
}

/** Transposing by changing the clef: the clef in which the notes, where they sit, read as the notes an interval
 *  away — and how many octaves the reading is off (0: as it is; 1: play it an octave higher than it reads).
 *  → {clef, octave} or null (no clef of these does it). */
export const SUBSTITUTES = ["G2", "G1", "C1", "C2", "C3", "C4", "C5", "F3", "F4", "F5"];
export function substitute(clef, iv) {
  const I = typeof iv === "string" ? interval(iv) : iv;
  const anchor = (c) => { const { shape, line, dis } = X.clefParts(c); return stepOf(CLEF_REF[shape]) - (dis ? 7 : 0) - 2 * (line - 1); };
  const want = anchor(clef) + I.steps; // where the new clef's bottom line must be, up to octaves
  for (const c of SUBSTITUTES) {
    const d = want - anchor(c);
    if (d % 7 === 0 && X.clefParts(c).shape + X.clefParts(c).line !== X.clefParts(clef).shape + X.clefParts(clef).line) return { clef: c, octave: d / 7 };
  }
  return null;
}
const CLEF_NAMES = { G2: "treble", G1: "French violin", C1: "soprano", C2: "mezzo-soprano", C3: "alto", C4: "tenor", C5: "baritone (C)", F3: "baritone", F4: "bass", F5: "sub-bass" };
const IV_NAMES = { m2: "a minor 2nd", M2: "a major 2nd", m3: "a minor 3rd", M3: "a major 3rd", P4: "a 4th", A4: "an augmented 4th", d5: "a diminished 5th", P5: "a 5th", m6: "a minor 6th", M6: "a major 6th", m7: "a minor 7th", M7: "a major 7th", P8: "an octave" };
/** How to read a transposition, staff by staff: [{voice, clef, by: {clef, octave}, name}] and the key to think in. */
export function transposeHint(ex, mat, phase, instruments, name) {
  const t = String(phase.transpose).replace(/^\+/, ""), I = interval(t), down = t.startsWith("-");
  // (the staves as the view the transposition reads from shows them: the one :from, else the default)
  const from = name || (phase.show && view(ex, phase.show).from) || undefined;
  const ins = instruments[ex.instrument], voices = shownVoices(ex, from), clefs = clefsOf(ex, ins, from);
  const staves = voices.map((v, k) => {
    const c = clefs[k] === "G" ? "G2" : clefs[k] === "F" ? "F4" : clefs[k], by = substitute(c, I);
    return { voice: v, clef: c, by, name: by && CLEF_NAMES[by.clef] };
  });
  const key = transposeKey(mat.written, I);
  return { interval: t, words: `${down ? "down" : "up"} ${IV_NAMES[t.replace(/^-/, "")] || t}`, staves, key: `${X.plain(key.tonic)} ${key.mode || "major"}`, fifths: X.fifthsOf(key) };
}
function clefsOf(ex, ins, name) {
  const v = view(ex, name), voices = shownVoices(ex, name);
  return v.clefs || voices.map((x) => (ins.clefs.length > 1 && ["tenor", "bass"].includes(x) ? ins.clefs[1] : ins.clefs[0]));
}

// ── the instruments and the exercise ──
export const VOICES = ["soprano", "alto", "tenor", "bass"];
const TOP_KEYS = ["id", "title", "premises", "level", "instrument", "material", "views", "answer", "structural", "phases", "rubric", "tests", "gestures"];
const VIEW_KEYS = ["voices", "clefs", "chords", "from"];
const ASKS = ["key", "meter", "cadence"];
const CHECKS = { voices: 1, meter: 1, "accidentals-max": 1, phrases: 1, "ledger-max": 1, quarters: 2, shortest: 1, "in-range": 0, families: 1, "chords-max": 1, "transposed-accidentals-max": 1, substitutes: 0 };
const RECIPE_KEYS = ["tempo", "jitter", "stops", "beats", "wrong", "skip-bars", "octave-slips", "octaves", "drop"];
const OPS = { ">": (a, b) => a > b, ">=": (a, b) => a >= b, "<": (a, b) => a < b, "<=": (a, b) => a <= b };
export const COMPONENTS = ["total", "pulse", "structural", "surface"];

/** What is wrong with an exercise read from EDN, as sentences (none: it can be used). */
export function problems(ex, instruments) {
  const out = [], bad = (s) => out.push(s);
  if (!ex || typeof ex !== "object" || Array.isArray(ex)) return ["an exercise is a map"];
  for (const k of Object.keys(ex)) if (!TOP_KEYS.includes(k)) bad(`an unknown key :${k}`);
  for (const k of ["id", "premises", "instrument", "material", "phases", "rubric"]) if (ex[k] === undefined) bad(`no :${k}`);
  const ins = instruments && instruments[ex.instrument];
  if (ex.instrument !== undefined && !ins) bad(`no instrument :${ex.instrument} (${Object.keys(instruments || {}).map((k) => ":" + k).join(" ")})`);
  const m = ex.material || {};
  // (:line: the notes of a line of a work, its voices by their names there; whoever runs the exercise reads them from it)
  // (:work: the same, of some bars of a work: Study 103)
  const ofWork = m.source === "work", ofLine = m.source === "line" || ofWork, isVoice = (v) => (ofLine ? typeof v === "string" && v !== "" : VOICES.includes(v));
  if (ex.material && m.source !== "chorales" && !ofLine) bad(`:material :source :${m.source} (:chorales :line :work)`);
  if (ofWork) {
    if (typeof m.work !== "string" || !m.work) bad(`:material :work: the name of a work`);
    if (!(Array.isArray(m.bars) && m.bars.length === 2 && m.bars.every(Number.isInteger) && m.bars[0] <= m.bars[1])) bad(":material :bars is [first last]");
    if (!(ex.answer && (ex.answer.play || []).length)) bad(":answer :play: which parts of the work are played");
    for (const k of Object.keys(m)) if (!["source", "work", "bars"].includes(k)) bad(`:material: of a work, an unknown :${k} (:work :bars)`);
  } else if (ofLine) {
    if (!/^@[A-Za-z0-9_-]+$/.test(m.line || "")) bad(`:material :line: the name of a line ("@answer")`);
    if (!(ex.answer && (ex.answer.play || []).length)) bad(":answer :play: which voices of the line are played");
    for (const k of Object.keys(m)) if (!["source", "line", "against"].includes(k)) bad(`:material: of a line, an unknown :${k} (:line :against)`);
  }
  if (m.phrases !== undefined && !(Number.isInteger(m.phrases) && m.phrases >= 1 && m.phrases <= 6)) bad(":material :phrases is 1 to 6");
  if (m.quarters !== undefined && !(Array.isArray(m.quarters) && m.quarters.length === 2 && m.quarters[0] <= m.quarters[1])) bad(":material :quarters is [fewest most]");
  if (!ofLine) for (const k of Object.keys(m)) if (!["source", "phrases", "meter", "meters", "accidentals-max", "quarters", "shortest", "written", "chords", "transposed-accidentals-max"].includes(k)) bad(`:material: an unknown :${k} (:source :phrases :meter :meters :accidentals-max :transposed-accidentals-max :quarters :shortest :written :chords)`);
  if (m.chords) {
    for (const k of Object.keys(m.chords)) if (!["every", "families"].includes(k)) bad(`:material :chords: an unknown :${k} (:every :families)`);
    for (const f of m.chords.families || []) if (!FAMILIES.includes(f)) bad(`:material :chords :families: :${f} (${FAMILIES.map((x) => ":" + x).join(" ")})`);
  }
  const vs = ex.views || {};
  if (((Object.values(vs).some((v) => v && v.chords)) || (ex.answer && ex.answer.chords) || (ex.structural || []).includes("chords")) && !m.chords) bad("chords shown, expected or in the frame, but no :material :chords to make them");
  if (ex.views !== undefined && (typeof vs !== "object" || Array.isArray(vs) || !Object.keys(vs).length)) bad(":views is a map of named views");
  for (const [name, v0] of Object.entries(vs)) {
    const v = v0 || {};
    for (const k of Object.keys(v)) if (!VIEW_KEYS.includes(k)) bad(`view :${name}: an unknown :${k} (${VIEW_KEYS.map((x) => ":" + x).join(" ")})`);
    if (v.from !== undefined && (!vs[v.from] || vs[v.from].from)) bad(`view :${name}: :from :${v.from} is not a view of its own`);
    const voices = shownVoices(ex, name);
    for (const x of voices) if (!isVoice(x)) bad(`view :${name}: a voice :${x} (${VOICES.map((y) => ":" + y).join(" ")})`);
    const clefs = view(ex, name).clefs;
    if (clefs) {
      if (!Array.isArray(clefs) || clefs.length !== voices.length) bad(`view :${name}: :clefs, one clef a voice shown`);
      else for (const c of clefs) { try { X.clefParts(c); } catch (e) { bad(`view :${name}: ${e.message}`); } }
    }
  }
  const voices = shownVoices(ex);
  for (const v of (ex.answer && ex.answer.play) || []) if (!isVoice(v)) bad(`:answer :play: a voice :${v}`);
  if (ins && !ins.poly && (((ex.answer && ex.answer.play) || voices).length > 1 || (ex.answer && ex.answer.chords))) bad(`a ${ins.name} plays one line: :answer :play one voice, no chords`);
  for (const v of ex.structural || []) if (!isVoice(v) && v !== "chords") bad(`:structural: a voice :${v} (or :chords)`);
  const phases = Array.isArray(ex.phases) ? ex.phases : [];
  if (ex.phases !== undefined && !phases.some((p) => p.phase === "play")) bad(":phases needs a :play phase");
  for (const p of phases) {
    if (!["read", "play"].includes(p.phase)) bad(`a phase :${p.phase} (:read :play)`);
    if (p.phase === "play" && !(p.tempo > 0)) bad(":play needs a :tempo (crotchets a minute)");
    if (p.transpose !== undefined) { try { interval(String(p.transpose).replace(/^\+/, "")); } catch (e) { bad(`:transpose: ${e.message}`); } }
    for (const k of Object.keys(p)) if (!["id", "phase", "show", "seconds", "ask", "tempo", "count-in", "transpose", "on", "replay"].includes(k)) bad(`a phase: an unknown :${k} (:id :phase :show :seconds :ask :tempo :count-in :transpose :on :replay)`);
    if (p.replay !== undefined) {
      if (p.phase !== "play") bad("a phase's :replay: only a play phase is played again");
      else for (const k of Object.keys(p.replay || {})) if (!["while", "max", "why"].includes(k)) bad(`a phase's :replay: an unknown :${k} (:while :max :why)`);
    }
    if (p.id !== undefined && (typeof p.id !== "string" || p.id === "done")) bad(`a phase's :id is a keyword, not :done`);
    if (p.on !== undefined && !Array.isArray(p.on)) bad(`a phase's :on is a vector of transitions (as a plan's, Study 83)`);
    if (p.show !== undefined && !vs[p.show]) bad(`a phase shows :${p.show}, not one of :views (${Object.keys(vs).map((x) => ":" + x).join(" ")})`);
    // (a view read in substitute clefs is read only where a phase transposes)
    if (p.show !== undefined && vs[p.show] && vs[p.show].from && !p.transpose) bad(`a phase shows :${p.show} (read in the substitute clefs of a transposition) but does not :transpose`);
    for (const a of p.ask || []) if (!ASKS.includes(a)) bad(`:ask :${a} (${ASKS.map((x) => ":" + x).join(" ")})`);
  }
  // (the phases' :id and :on: the exercise is checked as the plan it runs as — Study 83, #614)
  const ids = phases.map((p) => p.id).filter((x) => x !== undefined);
  if (new Set(ids).size !== ids.length) bad("two phases with the same :id");
  if (phases.length && phases.every((p) => ["read", "play"].includes(p.phase)) && phases.some((p) => p.on !== undefined || p.id !== undefined || p.replay !== undefined))
    for (const pr of planProblems(fromExercise(ex))) bad(`as a plan: ${pr}`);
  if (ex.gestures !== undefined) out.push(...gestureProblems(ex.gestures, ":gestures"));
  const r = ex.rubric || {};
  for (const k of Object.keys(r)) if (!["pulse", "structural", "surface", "stop-cost"].includes(k)) bad(`:rubric :${k} (:pulse :structural :surface :stop-cost)`);
  if (ex.rubric && !((r.pulse || 0) + (r.structural || 0) + (r.surface || 0) > 0)) bad(":rubric: the weights add up to nothing");
  const t = ex.tests;
  if (t) {
    for (const c of t.material || []) {
      const [name, ...args] = c;
      if (!(name in CHECKS)) bad(`a material test :${name} (${Object.keys(CHECKS).map((x) => ":" + x).join(" ")})`);
      else if (args.length !== CHECKS[name]) bad(`[:${name} …] takes ${CHECKS[name]} value${CHECKS[name] === 1 ? "" : "s"}`);
    }
    const perfs = t.performances || {};
    for (const [id, rec] of Object.entries(perfs)) for (const k of Object.keys(rec || {})) if (!RECIPE_KEYS.includes(k)) bad(`performance :${id}: an unknown :${k} (${RECIPE_KEYS.map((x) => ":" + x).join(" ")})`);
    for (const e of t.expect || []) {
      const p = parseExpect(e);
      if (p.error) { bad(p.error); continue; }
      for (const id of [p.a, p.b].filter((x) => typeof x === "string")) if (!(id in perfs)) bad(`${show(e)}: no performance :${id}`);
    }
  }
  return out;
}
// ── gestures: the instrument answers too (#650, idea 9) ──
// A gesture on the instrument (a pedal, a note far outside the score) or a key of the computer is an event of the plan
// the exercise runs as, so that it can be practised without touching the screen. A gesture is data:
//   {:when {:cc 67 :value [:>= 64]} :event :user/again :why "the soft pedal"}
// its :when tested on what came in — {:note n :velocity v} (a key struck), {:cc n :value v} (a pedal, a controller),
// {:key "Escape"} (the computer's keyboard) — with Study 80's syntax (choose.mjs's holds). The events:
//   :user/stop   the phase ends now, as the Stop button ends it (a play phase is judged as it went)
//   :user/again  the phase from its start, unjudged (every phase has that transition: plan.mjs's fromExercise)
// An exercise's :gestures replace its instrument's (instruments.edn); the computer's keys are always there. A note
// taken as a gesture is not heard as played.
export const USER_EVENTS = { "user/stop": "stop: the phase ends now, as the Stop button ends it", "user/again": "again: the phase from its start" };
export const KEY_GESTURES = [{ when: { key: "Escape" }, event: "user/stop", why: "Esc" }, { when: { key: "Backspace" }, event: "user/again", why: "⌫" }];
/** The gestures an exercise listens for: its own (:gestures), else its instrument's, and the computer's keys. */
export function gestures(ex, instruments) {
  const ins = instruments && instruments[ex.instrument];
  return [...(ex.gestures || (ins && ins.gestures) || []), ...KEY_GESTURES];
}
/** What came in ({note velocity}, {cc value}, {key}) as a gesture → {event, why} or null (it is not one). */
export function gestureOf(list, msg) {
  const g = (list || []).find((x) => Object.keys(x.when || {}).length && Object.keys(x.when).every((k) => k in msg) && whenHolds(x.when, msg));
  return g ? { event: g.event, why: g.why || "" } : null;
}
function gestureProblems(list, where) {
  const out = [];
  if (!Array.isArray(list)) return [`${where}: a vector of gestures`];
  for (const g of list) {
    if (!g || !g.when || typeof g.when !== "object" || !Object.keys(g.when).length) out.push(`${where}: a gesture needs a :when ({:note …}, {:cc … :value …} or {:key …})`);
    else for (const k of Object.keys(g.when)) if (!["note", "velocity", "cc", "value", "key"].includes(k)) out.push(`${where}: a gesture's :when tests :${k} (:note :velocity :cc :value :key)`);
    if (!g || !USER_EVENTS[g.event]) out.push(`${where}: a gesture's :event is ${Object.keys(USER_EVENTS).map((x) => ":" + x).join(" or ")}`);
  }
  return out;
}

// ── the premises as a view of the exercise (#650: a live document) ──
// The premises name the exercise's values by their path instead of copying them: "at crotchet = {[:phases 1 :tempo]}",
// "no note shorter than a {[:material :shortest] :note}". The page draws them with those values live (drag one, and the
// file, the material and the tests follow); here they are filled, and checked: a hole the exercise does not have is
// a problem, a number written outside the holes is a loose one (the exercise does not govern it).
const NOTE_NAMES = { 0.125: "demisemiquaver", 0.25: "semiquaver", 0.5: "quaver", 0.75: "dotted quaver", 1: "crotchet", 1.5: "dotted crotchet", 2: "minim", 3: "dotted minim", 4: "semibreve" };
const WORDS = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];
/** How a hole may show its value: {[…] :note} (0.5 → "quaver"), {[…] :words} (2 → "two"), {[…] :interval} ("M2" →
 *  "a major 2nd", "-m3" → "a minor 3rd down"). */
export const FORMATS = {
  note: (v) => NOTE_NAMES[v] || `${v}-crotchet note`,
  words: (v) => (Number.isInteger(v) && v >= 0 && v < WORDS.length ? WORDS[v] : String(v)),
  interval: (v) => { const t = String(v).replace(/^\+/, ""), n = IV_NAMES[t.replace(/^-/, "")] || t; return t.startsWith("-") ? `${n} down` : n; },
};
/** The steps a format's value is dragged through (a note value doubles or halves; others: by its last digit). */
export const STEPS = { note: [0.125, 0.25, 0.5, 1, 2, 4] };
/** The premises with their holes filled from the exercise (with its level, as the page shows it). */
export const premisesText = (ex) => L.fill(ex.premises, ex, FORMATS);
/** What is wrong with the premises as a view: {problems: [holes the exercise does not have, formats not known],
 *  loose: [numbers written outside the holes]}. */
export function premisesProblems(ex) {
  const problems = [];
  for (const h of L.unbound(ex.premises, ex)) problems.push(`the premises name ${h.src}, which the exercise does not have`);
  for (const p of L.pieces(ex.premises)) if (typeof p !== "string" && p.format && !FORMATS[p.format]) problems.push(`the premises: no format :${p.format} (${Object.keys(FORMATS).map((x) => ":" + x).join(" ")})`);
  return { problems, loose: L.loose(ex.premises).map((n) => n.text) };
}

const show = (e) => "[" + e.map((x) => (typeof x === "string" ? ":" + x : x)).join(" ") + "]";
/** An expectation: [:a :> :b] (totals), [:a :pulse :< :b], [:a :total :>= 0.97] → {a, comp, op, b | x}. */
export function parseExpect(e) {
  if (!Array.isArray(e)) return { error: `an expectation ${e} is a vector` };
  if (e.length === 3 && OPS[e[1]]) return { a: e[0], comp: "total", op: e[1], b: e[2] };
  if (e.length === 4 && COMPONENTS.includes(e[1]) && OPS[e[2]]) return typeof e[3] === "number" ? { a: e[0], comp: e[1], op: e[2], x: e[3] } : { a: e[0], comp: e[1], op: e[2], b: e[3] };
  return { error: `${show(e)}: [:a :> :b], [:a :pulse :< :b] or [:a :total :>= 0.97]` };
}
export const holds = (op, a, b) => OPS[op](a, b);

// ── levels ──
const clefId = (c) => { const { shape, line, dis } = X.clefParts(c); return dis ? "G8" : shape + line; };
/** An exercise with what its level gives the material it does not say (the keys read, the shortest note). */
export function withLevel(ex, levels) {
  const L = levels && levels[ex.level];
  if (!L || !ex.material) return ex;
  const m = { ...ex.material };
  for (const k of ["accidentals-max", "transposed-accidentals-max", "shortest"]) if (m[k] === undefined && L[k] !== undefined) m[k] = L[k];
  return { ...ex, material: m };
}
/** What an exercise asks beyond its level, as sentences (none: it is within it). */
export function beyondLevel(ex, levels, instruments) {
  const out = [], L = levels && levels[ex.level];
  if (ex.level === undefined) return ["no :level"];
  if (!L) return [`no level :${ex.level} (${Object.keys(levels || {}).map((k) => ":" + k).join(" ")})`];
  const name = `${L.subject}, ${L.course}`, m = ex.material || {};
  const voices = ((ex.answer && ex.answer.play) || shownVoices(ex)).length;
  if (L["voices-max"] !== undefined && voices > L["voices-max"]) out.push(`${voices} voices read at once: ${name} reads ${L["voices-max"]} at most`);
  for (const k of ["accidentals-max", "transposed-accidentals-max"]) if (m[k] !== undefined && L[k] !== undefined && m[k] > L[k]) out.push(`:${k} ${m[k]}: ${name} goes to ${L[k]}`);
  if (m.shortest !== undefined && L.shortest !== undefined && m.shortest < L.shortest) out.push(`notes as short as ${m.shortest} crotchets: ${name} goes down to ${L.shortest}`);
  const ins = instruments && instruments[ex.instrument];
  const clefs = ins ? Object.keys(ex.views || { score: 1 }).filter((n) => !view(ex, n).from).flatMap((n) => clefsOf(ex, ins, n)) : [];
  for (const c of [...new Set(clefs)]) if (L.clefs && !L.clefs.map(clefId).includes(clefId(c))) out.push(`the clef ${c}: ${name} reads ${L.clefs.join(" ")}`);
  for (const p of ex.phases || []) {
    if (p.transpose !== undefined && !(L.transpose || []).includes(String(p.transpose).replace(/^\+/, ""))) out.push(`a transposition by ${p.transpose}: ${name} transposes by ${(L.transpose || []).join(" ") || "nothing yet"}`);
    if (p.phase === "play" && L.tempo && (p.tempo < L.tempo[0] || p.tempo > L.tempo[1])) out.push(`♩ = ${p.tempo}: ${name} plays between ${L.tempo[0]} and ${L.tempo[1]}`);
  }
  for (const f of (m.chords && (m.chords.families || FAMILIES)) || []) if (!(L.chords || []).includes(f)) out.push(`chords of the family :${f}: ${name} reads ${(L.chords || []).map((x) => ":" + x).join(" ") || "none"}`);
  return out;
}

// ── views ──
// An exercise names its views (:views {:score {…} :substitute {:from :score}}) and each phase says which it shows
// (:show :score). A view keeps what :show kept: the voices, the clefs, the chord symbols; a view :from another is that
// one read in the substitute clefs of the phase's transposition. (Later they will be written with the lenses of #380.)
/** The view an exercise shows by default: :score, or its first. */
export const mainViewName = (ex) => { const vs = ex.views || {}; return vs.score ? "score" : Object.keys(vs)[0] || "score"; };
/** A view by its name (the default one without), with what it takes from the view it is :from. */
export function view(ex, name) {
  const vs = ex.views || {}, v = vs[name || mainViewName(ex)] || {};
  return v.from ? { ...(vs[v.from] || {}), ...v } : v;
}
/** The view a phase shows (its :show, or the default). */
export const phaseView = (ex, phase) => (phase && phase.show) || mainViewName(ex);
/** The voices a view shows (the default view's without a name). */
export const shownVoices = (ex, name) => view(ex, name).voices || (ex.answer && ex.answer.play) || VOICES;

// ── a seeded random ──
export function rng(seed) {
  let a = (seed >>> 0) || 1;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

// ── the material: consecutive phrases of one chorale ──
const QPB = { "4/4": 4, "3/4": 3, "3/2": 6 };
/** The sounding key and the key the player reads, by the instrument (a clarinet in B♭ reads a major 2nd above). */
function keysFor(key, ins) {
  const sounds = interval(ins.sounds || "P1");
  return { sounding: key, written: transposeKey(key, invert(sounds)) };
}
/** The phrases of the corpus that an exercise may draw, as runs of n consecutive phrases of one chorale. */
const CACHE = new WeakMap();
export function candidates(ex, corpus, instruments) {
  const key = JSON.stringify([ex.material, ex.instrument, shownVoices(ex)]);
  if (!CACHE.has(corpus)) CACHE.set(corpus, new Map());
  const memo = CACHE.get(corpus);
  if (!memo.has(key)) memo.set(key, drawable(ex, corpus, instruments));
  return memo.get(key);
}
function drawable(ex, corpus, instruments) {
  const m = ex.material, n = m.phrases || 1, ins = instruments[ex.instrument];
  const meters = m.meters || (m.meter ? [m.meter] : ["4/4", "3/4"]);
  const byChorale = new Map();
  for (const p of corpus.phrases) { if (!byChorale.has(p.chorale)) byChorale.set(p.chorale, []); byChorale.get(p.chorale).push(p); }
  const out = [];
  const voices = shownVoices(ex);
  for (const ps of byChorale.values()) {
    const p0 = ps[0];
    if (!meters.includes(p0.meter) || !QPB[p0.meter]) continue;
    const ks = keysFor(p0.key, ins);
    const fifths = X.fifthsOf(m.written ? ks.written : ks.sounding);
    if (m["accidentals-max"] !== undefined && Math.abs(fifths) > m["accidentals-max"]) continue;
    // (and the keys the play phases transpose into)
    if (m["transposed-accidentals-max"] !== undefined && (ex.phases || []).some((p) => p.transpose && Math.abs(X.fifthsOf(transposeKey(ks.written, interval(String(p.transpose).replace(/^\+/, ""))))) > m["transposed-accidentals-max"])) continue;
    for (let s = 0; s + n <= ps.length; s++) {
      const run = ps.slice(s, s + n);
      // (every voice there from the start of each phrase, and a strong beat in it)
      if (run.some((p) => !p.strong.includes(true) || voices.some((v) => !p.lines[v] || !p.lines[v].length))) continue;
      if (!ins.poly || m.written) {
        const [lo, hi] = ins.range.map(midiOf);
        const sounds = interval(ins.sounds || "P1");
        if (run.some((p) => voices.some((v) => p.lines[v].some(([, mi]) => mi - sounds.semis < lo || mi - sounds.semis > hi)))) continue;
      }
      if (m.shortest && run.some((p) => voices.some((v) => p.lines[v].some(([, , d]) => d < m.shortest - 1e-9)))) continue;
      if (m.quarters || m.chords) {
        const lo = layOut(ex, run, instruments);
        if (m.quarters && (lo.quarters < m.quarters[0] || lo.quarters > m.quarters[1])) continue;
        // (with chords: every chord the four voices make, sampled as asked, one the exercise allows)
        if (m.chords && lo.harmony.some((h) => !h.chord || !(m.chords.families || FAMILIES).includes(h.chord.kind))) continue;
      }
      out.push(run);
    }
  }
  return out;
}

/** The material of an exercise with a seed: the phrases drawn and the notes, laid out in bars.
 *  → {phrases, chorale, title, bwv, meter, quartersPerBar, pickup (quarters), key (sounding), written (the key read),
 *     voices {soprano: [{onset, dur, midi, name, written}] …}, quarters, phraseStarts, cadence} */
export function material(ex, seed, corpus, instruments) {
  const cs = candidates(ex, corpus, instruments);
  if (!cs.length) throw new Error("no chorale in the corpus is what :material asks for");
  const run = cs[Math.floor(rng(seed)() * cs.length)];
  return layOut(ex, run, instruments);
}
/** Lays a run of phrases out in bars: each phrase's first strong beat on a downbeat (its upbeat before it), the last
 *  notes of a phrase held (its fermata) until the next one's upbeat. */
export function layOut(ex, run, instruments) {
  const ins = instruments[ex.instrument], p0 = run[0], qpb = QPB[p0.meter];
  const sounds = interval(ins.sounds || "P1"), toWritten = invert(sounds);
  // (all four voices, whatever is shown: the chords are the four voices' harmony)
  const voices = VOICES.filter((v) => run.every((p) => p.lines[v] && p.lines[v].length)), out = Object.fromEntries(voices.map((v) => [v, []]));
  const firstStrong = (p) => p.strong.indexOf(true);
  const pickup = firstStrong(p0) % qpb;
  let start = 0; const starts = [];
  run.forEach((p, k) => {
    if (k > 0) {
      // the next phrase begins where its first strong beat falls on a downbeat, at the earliest when this one ends
      const prev = run[k - 1], end = start + Math.max(prev.satb.length, ...voices.map((v) => { const l = prev.lines[v][prev.lines[v].length - 1]; return l[0] + l[2]; }));
      let o = end;
      while ((o + firstStrong(p) - pickup) % qpb !== 0) o++;
      for (const v of voices) { const last = out[v][out[v].length - 1]; if (last) last.dur = o - last.onset; }
      start = o;
    }
    starts.push(start);
    for (const v of voices) for (const [on, midi, dur, name] of p.lines[v]) out[v].push({ onset: start + on, dur, midi, name, written: transpose(name, toWritten), phrase: k });
  });
  const quarters = Math.max(...voices.map((v) => { const l = out[v][out[v].length - 1]; return l.onset + l.dur; }));
  const ks = keysFor(p0.key, ins), last = run[run.length - 1];
  const mat = { phrases: run.map((p) => p.id), chorale: p0.chorale, title: p0.title, bwv: p0.bwv, meter: p0.meter, quartersPerBar: qpb,
               pickup, key: ks.sounding, written: ks.written, voices: out, quarters, phraseStarts: starts, cadence: last.cadence, lastKey: last.keys[last.keys.length - 1] };
  // the chord symbols, sounding (the player of a transposing instrument reads them transposed: chordsWritten)
  if (ex.material && ex.material.chords) mat.harmony = harmony(mat, ex.material.chords.every || 1);
  return mat;
}

// ── what it shows, what it expects, what it asks ──
/** The MEI of the material as the player reads it in a view (by default the exercise's main one): one staff a voice
 *  shown, in the view's clefs (or the instrument's), written for the instrument. A view :from another, shown by a
 *  phase that transposes, is that one read in the substitute clefs of the transposition. */
export function meiOf(ex, mat, instruments, { view: name, phase } = {}) {
  const ins = instruments[ex.instrument], vw = view(ex, name), voices = shownVoices(ex, name);
  let clefs = clefsOf(ex, ins, name), key = mat.written, moved = (nm) => nm;
  // (read in the substitute clefs: the notes transposed and moved by the octaves the reading is off, so that they sit
  // where they sat, under the new clefs and the new key signature)
  const hint = vw.from && phase && phase.transpose ? transposeHint(ex, mat, phase, instruments, vw.from) : null;
  if (hint) {
    clefs = hint.staves.map((s) => (s.by ? s.by.clef : s.clef));
    key = transposeKey(mat.written, interval(hint.interval));
  }
  const U = 4; // a unit is a semiquaver
  const vs = voices.map((v, k) => {
    const notes = []; let at = 0;
    if (hint) { const s = hint.staves[k], I = interval(hint.interval), o = s.by ? s.by.octave : 0; moved = (nm) => transpose(transpose(nm, I), { steps: -7 * o, semis: -12 * o }); }
    for (const n of mat.voices[v]) {
      if (n.onset > at) notes.push({ name: null, units: Math.round((n.onset - at) * U) });
      notes.push({ name: moved(n.written), units: Math.round(n.dur * U) });
      at = n.onset + n.dur;
    }
    return { label: v[0].toUpperCase() + v.slice(1), clef: clefs[k], notes };
  });
  const [count, unit] = mat.meter.split("/").map(Number);
  // the chord symbols above the top staff, written for the instrument as its notes are
  const toWritten = invert(interval(ins.sounds || "P1"));
  const chords = vw.chords && mat.harmony ? mat.harmony.filter((h) => h.symbol).map((h) => ({ unit: h.beat * U, text: transposeSymbol(h.symbol, toWritten) })) : [];
  return X.exportMei({ title: ex.title || ex.id, source: "Kairotic Study 81 · Exercises", key, voices: vs, chords,
                       unitDen: 16, unitsPerBar: mat.quartersPerBar * U, meter: [count, unit],
                       pickup: mat.pickup * U, root: { exercise: ex.id, chorale: mat.chorale, phrases: mat.phrases } }).mei;
}

/** A chord symbol moved by an interval, spelled by it ("G7/B" up a major 2nd is "A7/C#"). */
export function transposeSymbol(sym, iv) {
  const ch = readChord(sym), I = typeof iv === "string" ? interval(iv) : iv;
  if (!I.steps && !I.semis) return sym;
  const mv = (n) => transpose(n, I);
  return writeChord({ ...ch, root: mv(ch.root), bass: mv(ch.bass), notes: ch.notes.map(mv) });
}

/** The notes expected to sound, in quarters from the start: {beat, dur, midi, voice, structural, pc?}. Structural: a
 *  note of a structural voice struck on a quarter; the rest (the inner voices, the quavers between) is the surface.
 *  With :answer {:chords true}, each chord's notes too, in any octave and any voicing (pc: the pitch class is what
 *  counts; voice "chords"), its bass structural when :structural has :chords. */
export function expected(ex, mat, phase) {
  const play = (ex.answer && ex.answer.play) || shownVoices(ex), frame = ex.structural || ["soprano", "bass"];
  const evs = [];
  for (const v of play) for (const n of mat.voices[v]) evs.push({ beat: n.onset, dur: n.dur, midi: n.midi, voice: v,
                                                                  structural: frame.includes(v) && Math.abs(n.onset - Math.round(n.onset)) < 1e-9 });
  if (ex.answer && ex.answer.chords && mat.harmony)
    for (const h of mat.harmony) {
      if (!h.chord) continue;
      // (made for the left hand, in the octave below middle C: any other octave counts the same)
      for (const nm of h.chord.notes) evs.push({ beat: h.beat, dur: h.dur, midi: 48 + pcOf(nm), voice: "chords", pc: true,
                                                 structural: frame.includes("chords") && nm === h.chord.bass });
    }
  // a play phase that transposes: everything expected moved by its interval
  if (phase && phase.transpose) { const d = interval(String(phase.transpose).replace(/^\+/, "")).semis; for (const e of evs) e.midi += d; }
  return evs.sort((a, b) => a.beat - b.beat || b.midi - a.midi);
}

const keyName = (k) => `${X.plain(k.tonic)} ${k.mode || "major"}`;
/** The answers to what the read phase asks: the key (as the player reads it), the meter, how it ends. */
export function answers(ex, mat) {
  const k = mat.written;
  let cadence = null;
  if (mat.cadence) {
    const d = (((midiOf(mat.cadence.tonic + "4") - midiOf(mat.key.tonic + "4")) % 12) + 12) % 12;
    cadence = d === 0 ? "on the tonic" : d === 7 ? "on the dominant" : "elsewhere";
  }
  return { key: keyName(k), meter: mat.meter, cadence };
}
/** The choices offered for each question (the right one among them). */
export function choices(ex, mat, seed = 1) {
  const a = answers(ex, mat), r = rng(seed * 7 + 3);
  const t = X.plain(mat.written.tonic), minor = mat.written.mode === "minor";
  const near = (iv) => keyName({ tonic: transpose(t, iv), mode: mat.written.mode });
  const rel = minor ? keyName({ tonic: transpose(t, "m3"), mode: "major" }) : keyName({ tonic: transpose(t, "-m3"), mode: "minor" });
  const keys = [...new Set([a.key, rel, near("P5"), near("P4")])];
  for (let i = keys.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [keys[i], keys[j]] = [keys[j], keys[i]]; }
  return { key: keys, meter: ["4/4", "3/4", "2/2", "6/8"], cadence: ["on the tonic", "on the dominant", "elsewhere"] };
}
/** The key signature of a key, in fifths (−7 … 7). */
export const fifths = (key) => X.fifthsOf(key);

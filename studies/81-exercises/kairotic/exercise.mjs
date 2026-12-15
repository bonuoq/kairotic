// SPDX-License-Identifier: MPL-2.0
// Kairotic · Study 81 · Exercises: an exercise as data (discussion #613). An exercise is an EDN map (exercises/*.edn):
// its premises in words, the instrument it is for, where its material comes from, how it is shown, what is expected
// to sound, what counts as the frame and what as the surface, its phases, the weights of its rubric, and its own
// tests. This file reads one, checks it, draws its material (with a seed) and makes what the rest needs from it:
// the MEI to show, the notes expected, the answers to the questions asked while reading.
//
// Pure: no page, no clock. The chorale corpus (studies/_shared/chorales/phrases.json, CC BY-NC-SA) is passed in.

import * as X from "./export.mjs";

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

const QUALITIES = { P1: [0, 0], m2: [1, 1], M2: [1, 2], A2: [1, 3], m3: [2, 3], M3: [2, 4], d4: [3, 4], P4: [3, 5], A4: [3, 6],
                    d5: [4, 6], P5: [4, 7], A5: [4, 8], m6: [5, 8], M6: [5, 9], m7: [6, 10], M7: [6, 11], P8: [7, 12] };
/** An interval as written ("M2", "-M2", "P5", "-P8") → {steps, semis}, signed. */
export function interval(s) {
  const m = /^([+-]?)([PMmAd]\d)$/.exec(String(s).trim());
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

// ── the instruments and the exercise ──
export const VOICES = ["soprano", "alto", "tenor", "bass"];
const TOP_KEYS = ["id", "title", "premises", "course", "instrument", "material", "show", "answer", "structural", "phases", "rubric", "tests"];
const ASKS = ["key", "meter", "cadence"];
const CHECKS = { voices: 1, meter: 1, "accidentals-max": 1, phrases: 1, "ledger-max": 1, quarters: 2, shortest: 1, "in-range": 0 };
const RECIPE_KEYS = ["tempo", "jitter", "stops", "beats", "wrong", "skip-bars", "octave-slips"];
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
  if (ex.material && m.source !== "chorales") bad(`:material :source :${m.source}: the only source so far is :chorales`);
  if (m.phrases !== undefined && !(Number.isInteger(m.phrases) && m.phrases >= 1 && m.phrases <= 6)) bad(":material :phrases is 1 to 6");
  if (m.quarters !== undefined && !(Array.isArray(m.quarters) && m.quarters.length === 2 && m.quarters[0] <= m.quarters[1])) bad(":material :quarters is [fewest most]");
  for (const k of Object.keys(m)) if (!["source", "phrases", "meter", "meters", "accidentals-max", "quarters", "shortest", "written"].includes(k)) bad(`:material: an unknown :${k} (:source :phrases :meter :meters :accidentals-max :quarters :shortest :written)`);
  const voices = shownVoices(ex);
  for (const v of voices) if (!VOICES.includes(v)) bad(`a voice :${v} (${VOICES.map((x) => ":" + x).join(" ")})`);
  const clefs = ex.show && ex.show.clefs;
  if (clefs) {
    if (!Array.isArray(clefs) || clefs.length !== voices.length) bad(":show :clefs: one clef a voice shown");
    else for (const c of clefs) { try { X.clefParts(c); } catch (e) { bad(`:show :clefs: ${e.message}`); } }
  }
  for (const v of (ex.answer && ex.answer.play) || []) if (!VOICES.includes(v)) bad(`:answer :play: a voice :${v}`);
  if (ins && !ins.poly && ((ex.answer && ex.answer.play) || voices).length > 1) bad(`a ${ins.name} plays one line: :answer :play one voice`);
  for (const v of ex.structural || []) if (!VOICES.includes(v)) bad(`:structural: a voice :${v}`);
  const phases = Array.isArray(ex.phases) ? ex.phases : [];
  if (ex.phases !== undefined && !phases.some((p) => p.phase === "play")) bad(":phases needs a :play phase");
  for (const p of phases) {
    if (!["read", "play"].includes(p.phase)) bad(`a phase :${p.phase} (:read :play)`);
    if (p.phase === "play" && !(p.tempo > 0)) bad(":play needs a :tempo (crotchets a minute)");
    for (const a of p.ask || []) if (!ASKS.includes(a)) bad(`:ask :${a} (${ASKS.map((x) => ":" + x).join(" ")})`);
  }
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
const show = (e) => "[" + e.map((x) => (typeof x === "string" ? ":" + x : x)).join(" ") + "]";
/** An expectation: [:a :> :b] (totals), [:a :pulse :< :b], [:a :total :>= 0.97] → {a, comp, op, b | x}. */
export function parseExpect(e) {
  if (!Array.isArray(e)) return { error: `an expectation ${e} is a vector` };
  if (e.length === 3 && OPS[e[1]]) return { a: e[0], comp: "total", op: e[1], b: e[2] };
  if (e.length === 4 && COMPONENTS.includes(e[1]) && OPS[e[2]]) return typeof e[3] === "number" ? { a: e[0], comp: e[1], op: e[2], x: e[3] } : { a: e[0], comp: e[1], op: e[2], b: e[3] };
  return { error: `${show(e)}: [:a :> :b], [:a :pulse :< :b] or [:a :total :>= 0.97]` };
}
export const holds = (op, a, b) => OPS[op](a, b);

/** The voices an exercise shows. */
export const shownVoices = (ex) => (ex.show && ex.show.voices) || (ex.answer && ex.answer.play) || VOICES;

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
      if (m.quarters && (() => { const q = layOut(ex, run, instruments).quarters; return q < m.quarters[0] || q > m.quarters[1]; })()) continue;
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
  const voices = shownVoices(ex), out = Object.fromEntries(voices.map((v) => [v, []]));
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
  return { phrases: run.map((p) => p.id), chorale: p0.chorale, title: p0.title, bwv: p0.bwv, meter: p0.meter, quartersPerBar: qpb,
           pickup, key: ks.sounding, written: ks.written, voices: out, quarters, phraseStarts: starts, cadence: last.cadence, lastKey: last.keys[last.keys.length - 1] };
}

// ── what it shows, what it expects, what it asks ──
/** The MEI of the material as the player reads it: one staff a voice shown, in the exercise's clefs (or the
 *  instrument's), written for the instrument. */
export function meiOf(ex, mat, instruments) {
  const ins = instruments[ex.instrument], voices = shownVoices(ex);
  const clefs = (ex.show && ex.show.clefs) || voices.map((v) => (ins.clefs.length > 1 && ["tenor", "bass"].includes(v) ? ins.clefs[1] : ins.clefs[0]));
  const U = 4; // a unit is a semiquaver
  const vs = voices.map((v, k) => {
    const notes = []; let at = 0;
    for (const n of mat.voices[v]) {
      if (n.onset > at) notes.push({ name: null, units: Math.round((n.onset - at) * U) });
      notes.push({ name: n.written, units: Math.round(n.dur * U) });
      at = n.onset + n.dur;
    }
    return { label: v[0].toUpperCase() + v.slice(1), clef: clefs[k], notes };
  });
  const [count, unit] = mat.meter.split("/").map(Number);
  return X.exportMei({ title: ex.title || ex.id, source: "Kairotic Study 81 · Exercises", key: mat.written, voices: vs,
                       unitDen: 16, unitsPerBar: mat.quartersPerBar * U, meter: [count, unit],
                       pickup: mat.pickup * U, root: { exercise: ex.id, chorale: mat.chorale, phrases: mat.phrases } }).mei;
}

/** The notes expected to sound, in quarters from the start: {beat, dur, midi, voice, structural}. Structural: a note
 *  of a structural voice struck on a quarter; the rest (the inner voices, the quavers between) is the surface. */
export function expected(ex, mat) {
  const play = (ex.answer && ex.answer.play) || shownVoices(ex), frame = ex.structural || ["soprano", "bass"];
  const evs = [];
  for (const v of play) for (const n of mat.voices[v]) evs.push({ beat: n.onset, dur: n.dur, midi: n.midi, voice: v,
                                                                  structural: frame.includes(v) && Math.abs(n.onset - Math.round(n.onset)) < 1e-9 });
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

// SPDX-License-Identifier: MPL-2.0
// @kairotic/cac · prelude: from a melody to a chorale prelude in Bach's manner, of the Orgelbüchlein's type: the melody plain above, and the
// alto, the tenor and the bass moving with figures under it (discussions #342, #323). `cac prelude` asks it, in a Worker (aside.mjs).
//
// The engine is Study 97's, bundled whole into motive.mjs (tools/elaboration.mjs): the plan of its closes, the harmony, the bass, the voices, the
// figures that lead them, the voices that are late and what moves are all its own, as in the study's page. This file reads a tree's melody into it
// and writes what it gives as a tree's voices: names, figures of the bass, and what each note added is.
//
//   prelude(spec)   spec {notes: [{t, dur, midi, name}] (in beats), key ("C minor", or none: the likeliest), unit (the beats a quarter of the
//                   melody lasts), bar (beats), upbeat, ends ([beat]: where a phrase ends, besides the silences), length, fixed, planSeed, seeds, numbers,
//                   style, lead, figures, leadDraw, late, lateDraw, kind, links, per, draw, asks}: studies/97-own-melody/engine/whole.cljc
//                   → {why} or {key, keys, phrases, voices [{name, notes: [{t, dur, midi, name, figure?, fig?, local?}]}], moving, figures, …}

import { chordOf, figureIn } from "./figures.mjs";

const EPS = 1e-6, mod = (a, b) => ((a % b) + b) % b;
const NAMES = ["soprano", "alto", "tenor", "bass"];
const nameOf = (f, midi) => { const alter = Math.floor((f + 1) / 7), l = "fcgdaeb"[mod(f + 1, 7)]; return l + (alter < 0 ? "b" : "#").repeat(Math.abs(alter)) + (Math.floor((midi - alter) / 12) - 1); };
/** A key as the study names it ("cm", "Eb") and as a tree does ("C minor"). */
export function toStudy(text) {
  const m = /^\s*([A-Ga-g])([#♯b♭]?)\s*(?:(m|minor|min|aeolian|dorian|phrygian|locrian)|(?:major|maj|ionian|lydian|mixolydian)?)\s*$/i.exec(String(text || ""));
  if (!m) return null;
  const a = m[2].replace("♯", "#").replace("♭", "b"), minor = !!m[3] && m[3] !== "M";
  return minor ? m[1].toLowerCase() + a + "m" : m[1].toUpperCase() + a;
}
export const toTree = (k) => (k.endsWith("m") ? `${k[0].toUpperCase()}${k.slice(1, -1)} minor` : `${k} major`);

// a chord's notes, from its root, over its bass: root, 3rd, 5th, 7th
const FIGURES = [["5/3", "7"], ["6/3", "6/5"], ["6/4", "6/4/3"], [null, "4/2"]];
/** The figure of a bass under a chord (its pitch classes, the root first), or null where the bass is none of them. */
export function figureOf(midi, pcs) { const i = pcs.indexOf(mod(midi, 12)); return i < 0 ? null : (FIGURES[i] || [])[pcs.length - 3] || null; }

const store = {};
let engine = null;

export async function prelude(spec) {
  engine = engine || (await import("./motive.mjs"));
  const u = spec.unit || 1, melody = [...spec.notes].sort((a, b) => a.t - b.t), given = spec.key ? toStudy(spec.key) : null;
  if (spec.key && !given) return { why: `no key ${spec.key}: a tonic and major or minor, like D minor` };
  const r = engine.prelude(store, { ...spec, key: given, unit: undefined, beats: Math.max(1, Math.round((spec.bar || 4 * u) / u)),
    notes: melody.map((n) => ({ at: n.t / u, len: n.dur / u, midi: n.midi })), ends: (spec.ends || []).map((e) => e / u) });
  const head = { ...r, key: r.key && toTree(r.key), keys: (r.keys || []).map((k) => ({ ...k, name: toTree(k.name) })), n: r.T, unit: u, from: (r.from || 0) * u, ends: (r.ends || []).map((e) => e * u) };
  const phrases = (r.phrases || []).map((p) => ({ ...p, closes: p.closes.map((c) => ({ ...c, key: toTree(c.key) })) }));
  if (r.why) return { why: r.why, ...(r.key ? { key: head.key, keys: head.keys } : {}), ends: head.ends, n: head.n, from: head.from, phrases };
  // (the last chord lasts what the melody's last note does)
  const last = melody.at(-1), length = spec.length || 1, end = (last.t + last.dur - melody[0].t) / u * length, late = new Map(r.late.map((o) => [`${o.voice}:${o.beat}`, o.name]));
  const at = (t) => (melody[0].t / u + t) * u, voices = r.voices.map((line, v) => {
    const out = [];
    for (const n of line) {
      if (n.at >= end - EPS) continue;
      const had = out.at(-1), len = Math.min(n.len, end - n.at), moves = (n.kind || "").startsWith("motive");
      // (a voice that holds is not struck again; what moves is, unless it is tied)
      if (had && had.midi === n.midi && Math.abs(had.t + had.dur - at(n.at)) < EPS && (n.tie || (v > 0 && !moves && !had.moves))) { had.dur += len * u; continue; }
      const beat = Math.floor(n.at + EPS), off = n.at - beat > EPS, name = late.get(`${v}:${beat}`);
      out.push({ t: at(n.at), dur: len * u, midi: n.midi, name: nameOf(n.fifths, n.midi), moves, ...(v > 0 && off ? { figure: name && !n.said ? `late, ${name}` : n.said || "passing" } : {}) });
    }
    return { name: NAMES[v], notes: out.map(({ moves, ...n }) => n) };
  });
  // the melody is the one given, as it was written, unless its notes are made longer
  if (length === 1) voices[0].notes = melody.map(({ t, dur, midi, name }) => ({ t, dur, midi, name: name || voices[0].notes.find((x) => x.midi === midi)?.name }));
  for (const n of voices[3].notes) {
    const q = Math.round((n.t - at(0)) / u);
    if (n.figure || !r.tones[q]) continue;
    const plain = figureOf(n.midi, r.tones[q]), local = toTree(r.keyed[q]), chord = plain && chordOf(r.tones[q]);
    // (what the chord has from outside its key, its figure says)
    if (plain) Object.assign(n, { fig: (chord && figureIn(chord, plain, n, local)) || plain, ...(local !== head.key ? { local } : {}) });
  }
  const { ids, tones, keyed, ...rest } = head;
  return { ...rest, voices, chords: r.chords.map((x) => ({ ...x, at: at(x.at) })), end: at(end), phrases };
}
export default { prelude };

// SPDX-License-Identifier: MPL-2.0
// Study 78 · listen: the ear's tests, on the six streams made in streams.mjs. In the browser (tests/kernel.html) and
// in Node:
//   node -e 'import("./studies/78-listen/tests/kernel.mjs").then(async m => process.exit(m.report(await m.run())))'
import { readEdn, readText } from "../../75-voice/kairotic/edn.mjs";
import * as E from "../kairotic/ear.mjs";
import * as S from "./streams.mjs";
import { readMidi } from "../kairotic/midi.mjs";

const J = (x) => JSON.stringify(x);

export async function run() {
  const results = [], notes = [];
  const is = (what, ok) => results.push([what, !!ok]);
  const cfg = readEdn(await readText(new URL("../listen.edn", import.meta.url)));
  const ends = (evs) => evs.filter((e) => e.event === "ear/phrase-end");

  is("listen.edn read: thresholds, the yo and in scales, the haiku's three lines",
     cfg.phrase.rest === 0.8 && J(cfg.scales.yo) === "[0,2,5,7,9]" && J(cfg.scales.in) === "[0,1,5,7,8]" && cfg.melodies.haiku.length === 3);

  // ── the pieces ──
  const w = E.weights([{ t: 0, dur: 1, midi: 62 }, { t: 1, dur: 0.5, midi: 64 }, { t: 2, dur: 3, midi: 69 }], 1);
  is("weights: durations by pitch class, a note counted at most 1.5 s, the last counted twice", w[2] === 1 && w[4] === 0.5 && w[9] === 3);
  const yoD = E.weights([62, 64, 67, 69, 71, 62].map((m, i) => ({ t: i, dur: 0.5, midi: m })), 0.5);
  is("all of D yo heard, ending on D: D yo, sure", (() => { const k = E.keyOf(yoD, cfg.scales, cfg.key); return k.tonic === "D" && k.scale === "yo" && k.confidence > 0.5; })());
  const inE = E.weights([64, 65, 69, 71, 72, 64].map((m, i) => ({ t: i, dur: 0.5, midi: m })), 0.5);
  is("all of E in heard, ending on E: E in", (() => { const k = E.keyOf(inE, cfg.scales, cfg.key); return k.tonic === "E" && k.scale === "in"; })());
  const thin = E.weights([62, 67, 69].map((m, i) => ({ t: i, dur: 0.5, midi: m })), 0.5);
  is("only D G A heard (in D yo and in D in alike): not sure", E.keyOf(thin, cfg.scales, cfg.key).confidence < cfg.key.sure);
  is("degrees: A is 4 in D yo, Eb outside it; Eb is 2 in D in",
     E.degree(69, { pc: 2, scale: "yo" }, cfg.scales) === 4 && E.degree(63, { pc: 2, scale: "yo" }, cfg.scales) === null && E.degree(63, { pc: 2, scale: "in" }, cfg.scales) === 2);
  is("contours: an arch, a valley, rising, a wave",
     E.contour([60, 64, 67, 64, 60]).shape === "arch" && E.contour([67, 62, 60, 64, 67]).shape === "valley" &&
     E.contour([60, 62, 64, 67]).shape === "rising" && E.contour([60, 64, 60, 64, 60, 64, 60]).shape === "wave");
  const f = E.find([71, 72, 71, 69, 65, 69, 71], [60, 62, 83, 84, 83, 81, 77, 81, 83, 81, 79]);
  is("a line found inside a phrase, an octave up: sure 1, from its third note, 12 above", f.sure === 1 && f.at === 2 && f.transpose === 12);
  is("a line with one interval missing (a repeated note heard as one): 3 of 4", E.find([64, 65, 69, 69, 71], [64, 65, 69, 71]).sure === 0.75);
  is("EDN out: keywords for keys and words, strings for note names, nil",
     E.edn({ event: "ear/phrase-end", key: { tonic: "D", scale: "yo" }, match: null, contour: ["up", "down"] }) ===
     '{:event :ear/phrase-end :key {:tonic "D" :scale :yo} :match nil :contour [:up :down]}');
  const back = readEdn(E.edn({ a: 1.5, b: "in", c: [1, 2], d: { e: "C#" } }));
  is("what the ear writes, EDN reads back", back.a === 1.5 && back.b === "in" && J(back.c) === "[1,2]" && back.d.e === "C#");

  // ── the six streams ──
  for (const st of S.STREAMS) {
    const evs = E.hear(st.notes, cfg), ph = ends(evs);
    is(`${st.name}: ${st.phrases} phrases heard (${ph.length})`, ph.length === st.phrases);
    notes.push(`${st.name}: ` + ph.map((e) => `${e.start}–${e.t} ${e.notes}n ${e.density}/s ${e.close} ${e["key-recent"].tonic} ${e["key-recent"].scale} ${e.shape}${e.match ? " ♪" + e.match.line : ""}`).join(" · "));
    if (st.closes) is(`${st.name}: closed and open as made (${ph.map((e) => e.close[0]).join("")})`, J(ph.map((e) => e.close)) === J(st.closes));
    if (st.key) is(`${st.name}: the key heard by the last phrase is ${st.key}`, ph.length && `${ph[ph.length - 1]["key-recent"].tonic} ${ph[ph.length - 1]["key-recent"].scale}` === st.key);
    if (st.matches) is(`${st.name}: the haiku's lines found where they are, and only there (${ph.map((e) => (e.match ? e.match.line : "–")).join(" ")})`,
                       J(ph.map((e) => (e.match ? e.match.line : null))) === J(st.matches));
  }
  {
    const ph = ends(E.hear(S.DENSITY.notes, cfg)), d = ph.map((e) => e.density);
    is(`4 · densidad: density rises to the run of eighths and falls back (${d.join(" ")})`, d[0] < d[1] && d[1] < d[2] && d[2] < d[3] && d[3] > d[4] && d[4] > d[5]);
    is("4 · densidad: the fast run is one phrase, its pulse 0.12 s and even", ph[3] && ph[3].pulse.ioi === 0.12 && ph[3].pulse.regular > 0.9);
  }
  {
    const evs = E.hear(S.YO_IN.notes, cfg), ch = evs.filter((e) => e.event === "ear/key-change"), ph = ends(evs);
    is("5 · yo-a-in: D yo told first, sure", ch[0] && ch[0].from === null && ch[0].to.tonic === "D" && ch[0].to.scale === "yo");
    const at = ch[1] ? ph.findIndex((e) => e.t === ch[1].t) : -1;
    is(`5 · yo-a-in: then D yo → D in, within two phrases of the change (at phrase ${at + 1}; it began at ${S.YO_IN.change + 1})`,
       ch.length === 2 && ch[1].from.scale === "yo" && ch[1].to.scale === "in" && ch[1].to.tonic === "D" && at >= S.YO_IN.change && at <= S.YO_IN.change + 1);
    is("5 · yo-a-in: each phrase's own key as played", ph.slice(0, 4).every((e) => e.key.scale === "yo") && ph.slice(4).every((e) => e.key.scale === "in"));
  }
  {
    const ph = ends(E.hear(S.BREATHS.notes, cfg));
    is("6 · respiraciones: a quarter-second breath after a short note does not end a phrase (9 and 7 notes)", ph[0] && ph[0].notes === 9 && ph[1].notes === 7);
    is("6 · respiraciones: a note held under the pedal still ends its phrase when the next comes 2.5 s after it", ph[2] && ph[2].notes === 4 && ph[3].notes === 6);
    is("6 · respiraciones: the rest before each phrase", ph[1]["rest-before"] === 1 && ph[3]["rest-before"] < 0);
  }
  {
    const evs = E.hear(S.HAIKU.notes, cfg), ph = ends(evs);
    is("3 · haiku: the line inside the free phrase found an octave up, from its fourth note", ph[3].match && ph[3].match.transpose === 12 && ph[3].match.at === 3);
    is("a run up the scale through a line's notes, not ending where it ends, is not the line (2 · in-abiertas, phrase 1)", !ends(E.hear(S.IN.notes, cfg))[0].match);
    is("an event as EDN, read back", readEdn(E.edn(ph[3])).match.line === 2);
  }

  // ── live, as the notes come: the same events ──
  for (const st of S.STREAMS) {
    const L = E.listener(cfg), out = [], ns = [...st.notes].sort((a, b) => a.t - b.t);
    // time passes every 50 ms; a note comes when it ends (a note off: its duration is known then)
    const offs = ns.map((n) => ({ ...n, off: n.t + n.dur }));
    let t = 0, i = 0;
    const last = Math.max(...offs.map((n) => n.off)) + 3;
    const pending = [];
    while (t < last) {
      while (i < ns.length && ns[i].t <= t) pending.push(offs[i++]);
      // a note is given once it is over, in order of onset (the ones before it given first)
      while (pending.length && pending[0].off <= t) { const n = pending.shift(); delete n.off; out.push(...L.note(n)); }
      if (!pending.length) out.push(...L.at(t));
      t = Math.round((t + 0.05) * 1000) / 1000;
    }
    const batch = E.hear(st.notes, cfg);
    is(`${st.name}: live, the same events as heard at once`, J(out) === J(batch));
  }

  // ── a MIDI file read ──
  const mid = midiFile([[0, 62, 80, 0.5], [0.5, 64, 70, 0.5], [1, 67, 60, 1]]);
  const m = readMidi(mid);
  is("a MIDI file read as notes: onsets, durations, keys, velocities", m.length === 3 && m[1].t === 0.5 && m[2].dur === 1 && m[0].midi === 62 && m[2].vel === 60);
  const ped = readMidi(midiFile([[0, 62, 80, 0.3], [0.5, 64, 70, 0.3]], [[0.1, 127], [1.5, 0]]));
  is("the sustain pedal held: a note sounds until it is lifted", ped[0].dur === 1.5 && ped[1].dur === 1);
  return { results, notes };
}

// a MIDI file made here: notes [t, key, vel, dur] in seconds at 120 bpm, 480 ticks a beat; pedal [t, value]
function midiFile(ns, pedal = []) {
  const ev = [];
  const tick = (s) => Math.round(s * 960);
  for (const [t, k, v, d] of ns) { ev.push([tick(t), [0x90, k, v]]); ev.push([tick(t + d), [0x80, k, 0]]); }
  for (const [t, v] of pedal) ev.push([tick(t), [0xb0, 64, v]]);
  ev.sort((a, b) => a[0] - b[0] || (a[1][0] === 0x80 ? -1 : 1));
  const bytes = []; let last = 0;
  const vlq = (x) => { const o = [x & 0x7f]; while ((x >>= 7)) o.unshift((x & 0x7f) | 0x80); return o; };
  for (const [t, e] of ev) { bytes.push(...vlq(t - last), ...e); last = t; }
  bytes.push(0, 0xff, 0x2f, 0);
  const u32 = (x) => [(x >>> 24) & 255, (x >>> 16) & 255, (x >>> 8) & 255, x & 255];
  return new Uint8Array([0x4d, 0x54, 0x68, 0x64, ...u32(6), 0, 0, 0, 1, 0x01, 0xe0, 0x4d, 0x54, 0x72, 0x6b, ...u32(bytes.length), ...bytes]);
}

export function report({ results, notes }) {
  const bad = results.filter((r) => !r[1]);
  console.log(results.map(([w, ok]) => (ok ? "  ok   " : "  FAIL ") + w).join("\n"));
  console.log(notes.map((s) => "  · " + s).join("\n"));
  console.log(`${results.length - bad.length} / ${results.length} passed`);
  return bad.length ? 1 : 0;
}

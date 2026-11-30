// SPDX-License-Identifier: MPL-2.0
// Kairotic · Study 75 · a melody played → the same melody sung, in the player's time (discussion #536, point 4 of its
// chain: "Kairotic hears the performance and sings it"). The melody is written, each note with its syllable (or its
// phonemes); someone plays it, on a piano or anything; Basic Pitch hears the recording (Study 73), kairotic.follow's
// frame-by-frame follower aligns it with what is written, by the 88 keys (#308), and each written note takes the
// time it was really played — snapped to an onset Basic Pitch heard for its pitch nearby (the peaks of its onset
// posteriorgram), which the follower alone cannot tell apart in a run of repeated notes. The voice then sings the written syllables at those times.

import * as BP from "../../73-polyphony/kairotic/basicpitch.mjs";
import * as F from "../../73-polyphony/kairotic/follow.mjs";

export const SNAP = 0.25;        // seconds: how far from where the follower put a note its heard onset may be

/** The written notes as the follower's events: each its pitch, for as long as it is written. */
export const eventsOf = (written) => written.map((n) => ({ t: n.t, dur: n.dur, midis: [Math.round(n.midi)] }));

/** Every onset Basic Pitch heard: the peaks in time of its onset posteriorgram above `min`, each with its key — a
 *  note struck again on the same pitch too, which its notes (held through) would not show. → [{t, midi, used}]. */
export function onsetPeaks(heard, min = 0.35) {
  const { onsets: on, n } = heard, K = BP.NOTES, out = [];
  for (let t = 1; t < n - 1; t++) for (let f = 0; f < K; f++) {
    const v = on[t * K + f];
    if (v >= min && v > on[(t - 1) * K + f] && v >= on[(t + 1) * K + f]) out.push({ t: BP.frameTime(t), midi: f + BP.MIDI_OFFSET, used: false });
  }
  return out.sort((a, b) => a.t - b.t);
}

/** Where each written note was played: the follower's arrival, snapped to the nearest onset of its pitch that Basic
 *  Pitch heard within SNAP (each heard onset used once). heard: Study 73's transcribe() result. → [seconds]. */
export function playedTimes(written, heard) {
  const ev = eventsOf(written);
  const obs = F.observations(heard.frames, heard.n, heard.seconds);
  const { arrived } = F.dtwFollow(F.reference(ev), obs, "keys");
  const onsets = onsetPeaks(heard);
  // the first note: the follower starts on it, so its time is the first onset heard of its pitch
  const first = onsets.find((o) => o.midi === ev[0].midis[0]);
  const at = arrived.map((a, j) => (j === 0 ? (first ? first.t : 0) : a));
  // a note the follower passed over (null) takes the time between its neighbours, as written
  for (let j = 0; j < at.length; j++) if (at[j] === null) {
    const k = at.findIndex((x, i) => i > j && x !== null);
    const a = at[j - 1], b = k >= 0 ? at[k] : null;
    at[j] = b === null ? a + (written[j].t - written[j - 1].t) : a + (b - a) * (written[j].t - written[j - 1].t) / (written[k].t - written[j - 1].t);
  }
  // a run of repeated notes (the same pitch struck again: σον ζῇς on one e'): the follower hears one sound and
  // cannot tell where in it each note began, so the run takes the onsets heard of its pitch between where it begins
  // and where the next pitch begins, in order, when there are as many (after the note before it)
  const out = at.slice();
  for (let j = 0; j < ev.length; ) {
    let k = j; while (k + 1 < ev.length && ev[k + 1].midis[0] === ev[j].midis[0]) k++;
    if (k > j) {
      // (between the note before and the next pitch: the follower may enter a run late or early)
      const from = j > 0 && at[j - 1] !== null ? at[j - 1] + 0.05 : 0, to = k + 1 < at.length ? at[k + 1] + SNAP / 2 : Infinity;
      const os = onsets.filter((o) => !o.used && o.midi === ev[j].midis[0] && o.t >= from && o.t < to).sort((a, b) => a.t - b.t);
      if (os.length === k - j + 1) os.forEach((o, i) => { o.used = true; out[j + i] = o.t; at[j + i] = null; });
    }
    j = k + 1;
  }
  return out.map((a, j) => {
    if (at[j] === null) return a;                      // (placed with its run)
    let best = null;
    for (const o of onsets) if (!o.used && o.midi === ev[j].midis[0] && Math.abs(o.t - a) <= SNAP && (!best || Math.abs(o.t - a) < Math.abs(best.t - a))) best = o;
    if (best) { best.used = true; return best.t; }
    return a;
  }).map((t, j, ts) => (j > 0 && t <= ts[j - 1] ? ts[j - 1] + 0.05 : t));
}

/** The written notes in the player's time: each its syllable (or phonemes) and pitch as written, its start where it
 *  was played, lasting until the next (the last as long as written, at the player's last tempo). */
export function inPlayersTime(written, times) {
  return written.map((n, j) => {
    const t = times[j];
    const dur = j + 1 < written.length ? times[j + 1] - t
      : n.dur * (j > 0 ? (times[j] - times[j - 1]) / Math.max(1e-6, written[j].t - written[j - 1].t) : 1);
    return { ...n, t: Math.round(t * 1000) / 1000, dur: Math.max(0.05, Math.round(dur * 1000) / 1000) };
  });
}

/** The written melody played with rubato (seeded), for trying this without a player: {notes (to render), onsets}. */
export const performed = (written, opts) => F.perform(eventsOf(written), opts);

/** The voice (at 44100 Hz) and the performance (at 22050 Hz, Basic Pitch's) heard together: the performance starts at
 *  the voice's offset (where its first note's vowel is), × gain; without a performance, the voice alone. */
export function withPerformance(voice, perf, offset = 0, gain = 0.5) {
  if (!perf) return voice;
  const at = Math.round(offset * 44100), y = new Float32Array(Math.max(voice.length, at + 2 * perf.length));
  y.set(voice);
  for (let i = 0; i < 2 * perf.length; i++) {
    const a = perf[i >> 1], b = perf[Math.min(perf.length - 1, (i >> 1) + 1)];
    y[at + i] += gain * (i & 1 ? (a + b) / 2 : a);          // (twice the rate, every other sample between two)
  }
  let m = 0; for (const x of y) m = Math.max(m, Math.abs(x));
  if (m > 0.95) for (let i = 0; i < y.length; i++) y[i] *= 0.95 / m;
  return y;
}

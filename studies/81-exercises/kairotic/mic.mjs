// SPDX-License-Identifier: MPL-2.0
// Kairotic · Study 81 · Exercises: a melodic instrument heard through a microphone, as notes {t, midi} for the judge.
// One pitch at a time: YIN (de Cheveigné & Kawahara 2002) on frames of the signal, and a note begins where a pitch
// holds for a few frames after silence, after another pitch, or after its own note was struck again (the level
// jumping up). Pure: frames in, notes out; the page feeds it from an AnalyserNode, the tests from a made signal.

/** YIN on one frame: the pitch in Hz and how clear it is (0 … 1), or null where there is none. */
export function yin(buf, sr, { threshold = 0.15, fmin = 60, fmax = 1600 } = {}) {
  const W = Math.floor(buf.length / 2), tmin = Math.max(2, Math.floor(sr / fmax)), tmax = Math.min(W - 1, Math.ceil(sr / fmin));
  const d = new Float32Array(tmax + 2);
  for (let tau = 1; tau <= tmax + 1; tau++) { let s = 0; for (let i = 0; i < W; i++) { const x = buf[i] - buf[i + tau]; s += x * x; } d[tau] = s; }
  // the cumulative mean normalized difference
  let run = 0; const c = new Float32Array(tmax + 2); c[0] = 1;
  for (let tau = 1; tau <= tmax + 1; tau++) { run += d[tau]; c[tau] = run ? (d[tau] * tau) / run : 1; }
  let tau = -1;
  for (let t = tmin; t <= tmax; t++) if (c[t] < threshold) { while (t + 1 <= tmax && c[t + 1] < c[t]) t++; tau = t; break; }
  if (tau < 0) return null;
  // parabolic interpolation around the dip
  const a = c[tau - 1], b = c[tau], e = c[tau + 1], den = a - 2 * b + e;
  const t = den ? tau + (a - e) / (2 * den) : tau;
  return { hz: sr / t, clarity: 1 - b };
}
export const rms = (buf) => { let s = 0; for (const x of buf) s += x * x; return Math.sqrt(s / buf.length); };
export const midiOfHz = (hz) => 69 + 12 * Math.log2(hz / 440);

/** Cuts frames ({t, hz | null, level}) into notes. opts: hold (frames a pitch must last to be a note), gate (the
 *  level below which it is silence), restrike (a jump of the level, in times, that strikes the same note again). */
export function segmenter({ hold = 3, gate = 0.01, restrike = 2.2, cents = 60 } = {}) {
  const notes = [];
  let cand = null, cur = null, lastLevel = 0, quietSince = null;
  return {
    notes,
    push({ t, hz, level }) {
      const voiced = hz && level >= gate;
      const m = voiced ? midiOfHz(hz) : null;
      const struck = voiced && lastLevel > 0 && level > lastLevel * restrike;
      lastLevel = level;
      if (!voiced) { cand = null; if (cur && quietSince === null) quietSince = t; if (cur && t - quietSince > 0.06) cur = null; return null; }
      quietSince = null;
      const same = (x) => x !== null && Math.abs(m - x) * 100 < cents;
      if (cur && same(cur.midi) && !struck) { cand = null; return null; }
      if (cand && same(cand.midi) && !struck) {
        cand.n++; cand.sum += m;
        if (cand.n >= hold) { cur = { t: cand.t, midi: Math.round(cand.sum / cand.n) }; notes.push(cur); cand = null; return cur; }
        return null;
      }
      cand = { t, midi: m, n: 1, sum: m };
      if (struck) cur = null;
      return null;
    },
  };
}

/** A whole signal heard (the tests, or a recording): frames of size n every hop samples. */
export function hear(signal, sr, { n = 2048, hop = 512, ...opts } = {}) {
  const s = segmenter(opts);
  for (let i = 0; i + n <= signal.length; i += hop) {
    const f = signal.subarray(i, i + n), level = rms(f), p = level >= (opts.gate || 0.01) ? yin(f, sr) : null;
    s.push({ t: i / sr, hz: p && p.clarity > 0.8 ? p.hz : null, level });
  }
  return s.notes;
}

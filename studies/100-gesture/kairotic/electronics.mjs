// SPDX-License-Identifier: MPL-2.0
// Kairotic · Study 100 · gesture: what the electronics plays. It has no sound of its own: it is made of grains, short pieces
// of what the player has just played, moved in height and in time. A role (roles.edn) turns what was heard of a gesture into
// what the grains do; that is the whole of its interpretation, and it can be read. Pure: it plans the grains, and somebody else
// plays them (the page with Web Audio, the tests and the tools with mix()).
import { rng } from "../../80-answer/kairotic/choose.mjs";

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const r3 = (x) => Math.round(x * 1000) / 1000;
/** Where v is on the player's own range [lo hi], 0 … 1. */
export const place = (v, [lo, hi]) => clamp((v - lo) / (hi - lo || 1));
const along = ([a, b], x) => a + (b - a) * x;
/** The value at x (0 … 1) of a curve of points [[x v] …]. */
export function curve(points, x) {
  if (!points || !points.length) return 0;
  if (x <= points[0][0]) return points[0][1];
  for (let i = 1; i < points.length; i++) { const [x1, v1] = points[i], [x0, v0] = points[i - 1]; if (x <= x1) return v0 + (v1 - v0) * (x1 === x0 ? 1 : (x - x0) / (x1 - x0)); }
  return points[points.length - 1][1];
}

/** What is wrong with the roles, as sentences. */
export function problems(roles) {
  const out = [], pair = (v) => Array.isArray(v) && v.length === 2 && v.every((x) => typeof x === "number" && x >= 0 && x <= 1);
  for (const [n, r] of Object.entries(roles || {})) {
    if (!r || !["with", "after", "alone", "never"].includes(r.starts)) { out.push(`role :${n}: :starts is :with, :after, :alone or :never`); continue; }
    const needs = r.starts === "with" ? ["loud", "height", "grains"] : r.starts === "after" ? ["loud", "height", "grains", "length"] : [];
    for (const k of needs) if (!pair(r[k])) out.push(`role :${n}: :${k} is [a b], two numbers from 0 to 1`);
  }
  if (!Object.keys(roles || {}).length) out.push("no roles");
  return out;
}

/** What a role makes of what was heard ({loud height length up}, the traits of gesture.mjs) on the player's ranges: {loud
 *  0…1, height MIDI, grains 0…1, length s, slide semitones, wait s, why}. */
export function response(role, x, ranges) {
  const loud = place(x.loud, ranges.loud), high = place(x.height, ranges.height), long = place(x.length ?? 0, ranges.length);
  const out = { loud: r3(along(role.loud, loud)), height: r3(along(ranges.height, along(role.height, high))), grains: r3(along(role.grains, loud)),
                length: r3(along(ranges.length, along(role.length || [0, 1], long))), slide: r3((role.turn ?? 1) * clamp(x.up || 0, -24, 24)), wait: role.wait || 0 };
  out.why = `you: loud ${loud.toFixed(2)}, high ${high.toFixed(2)}; it: loud ${out.loud.toFixed(2)}, high ${place(out.height, ranges.height).toFixed(2)}`;
  return out;
}

const RATE = [3, 45], DUR = [0.22, 0.07]; // grains a second, and how long each is, from sparse to dense

/**
 * A voice of the electronics: it plans its grains as time passes. now(t) → {loud height grains slide-so-far} or null when it is
 * over, as the voice's kind says; source(t) → {from to height read}: the seconds of the recording it takes its sound from, how
 * high that sound is, and how far into it to read, 0 … 1 (none: anywhere). plan(t1) → the grains up to t1: {t, at (where in the recording), dur, rate, height, gain, pan}.
 */
export function voice({ start, now, source, seed = 1 }) {
  const random = rng(seed);
  let next = start, over = false;
  return {
    start, now, get over() { return over; }, stop() { over = true; },
    plan(t1) {
      const out = [];
      while (!over && next < t1) {
        const s = now(next);
        if (!s) { over = true; break; }
        const every = 1 / along(RATE, s.grains), dur = along(DUR, s.grains), src = source(next);
        if (s.loud > 0.01 && src && src.to - src.from > 0.02) {
          const rate = 2 ** (clamp(s.height - src.height + (random() - 0.5) * 0.3, -24, 24) / 12);
          const room = Math.max(0, src.to - src.from - dur * rate);
          out.push({ t: r3(next), at: src.from + (src.read === undefined ? random() : clamp(src.read + (random() - 0.5) * 0.1)) * room, dur, rate, height: r3(s.height),
                     gain: s.loud ** 1.5 * (0.7 + 0.3 * random()) / Math.sqrt(1 + dur / every), pan: (random() - 0.5) * 1.6 });
        }
        next += every * (0.6 + 0.8 * random());
      }
      return out;
    },
  };
}

/** By how much a grain's sound is raised or lowered to be all of one loudness before its own gain, so that a soft gesture can
 *  have a loud answer, and the end of a sound be as good as its beginning. Up to 30 times: silence is not made noise. */
export function makeup(rec, sr, g) {
  const a = Math.max(0, Math.round(g.at * sr)), b = Math.min(rec.length, a + Math.round(g.dur * g.rate * sr)); let s = 0;
  for (let i = a; i < b; i++) s += rec[i] * rec[i];
  return clamp(0.25 / Math.sqrt(s / Math.max(1, b - a) + 1e-9), 0.1, 30);
}
/** A grain added to a stereo pair of samples, from the recording it is taken from. */
export function mix(left, right, rec, sr, g) {
  const n = Math.round(g.dur * sr), i0 = Math.round(g.t * sr), k0 = g.at * sr, m = g.gain * (g.makeup ?? makeup(rec, sr, g)), a = (g.pan + 1) * Math.PI / 4;
  for (let i = 0; i < n && i0 + i < left.length; i++) {
    const p = k0 + i * g.rate, k = Math.floor(p); if (k < 0 || k + 1 >= rec.length) break;
    const v = m * (0.5 - 0.5 * Math.cos(2 * Math.PI * i / n)) * (rec[k] + (rec[k + 1] - rec[k]) * (p - k));
    left[i0 + i] += v * Math.cos(a); right[i0 + i] += v * Math.sin(a);
  }
}

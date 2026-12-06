// SPDX-License-Identifier: MPL-2.0
// Kairotic · Study 74 · aoidos: a Greek style learned from the melodies that survive (corpus.mjs, seikilos.mjs).
//
// The engine chooses each beat among the notes its hard rules allow by a softmax of −cost: p(c) ∝ exp(−Σ w·f(c)),
// f the costs of every soft rule with weight 1 (soft.mjs's melodic ones and the accent's). A style is a set of
// weights w; the one the corpus speaks for is the one under which what Mesomedes wrote is most likely — the
// conditional logit, fitted by gradient ascent on the log-likelihood with a pull towards the engine's own weights
// (the corpus is small): ∂L/∂w = Σ (E_p[f] − f(observed)) − λ (w − w0). A note the hard rules refuse is said, not
// learned from (the rules are not the style's to change), and so is a note the editors supplied.

import { aoidos } from "./aoidos.mjs";
import { degreeOf, codeOf3, keyOf } from "./tonal.mjs";
import { defaultWeights } from "./soft.mjs";
import { prosodyWeights, RULE_WEIGHT } from "./aoidos.mjs";

/** A melody a code a beat in a key, from MIDI numbers (moved by octaves to the key's register: shift). */
export function codesOfMidi(key, midis, shift = 0) {
  const K = keyOf(key);
  return midis.map((m) => { const dr = degreeOf(K, m + shift); return dr ? codeOf3(dr.d, dr.r) : undefined; });
}

/**
 * A piece of the corpus as the engine sees it: spec {piece (corpus.mjs's readPiece), key, shift (semitones to the
 * key's register), chromatic, ambitus, maxRepeat, weights; or system and final, a Greek one: the pitches as they
 * are} (a fragment's start and end not the melody's) → {A (aoidos on the piece's own time), U (its melody, a
 * code a beat), skip (beats not to learn from: supplied notes, unreliable lines)}.
 */
export function asEngine({ piece, key, system, final = 0, shift = 0, chromatic = [], ambitus, maxRepeat = 8, turnAfterSmallLeap = true, weights, rules, formula }) {
  const A = aoidos({ time: piece.syllables, key, system, final, chromatic, ambitus, maxRepeat, turnAfterSmallLeap, weights, rules, formula, open: !!piece.fragments });
  const U = system ? codesInSystem(A, piece.beats.map((m) => m + shift)) : codesOfMidi(key, piece.beats, shift);
  const skip = [];
  piece.syllables.forEach((y) => { let t = y.at; for (const x of y.notes) { for (let j = 0; j < x.chronoi; j++) skip[t + j] = !y.reliable || x.supplied; t += x.chronoi; } });
  return { A, U, skip, piece };
}

/**
 * A melody a code a beat in a Greek system (aoidos's A on one), from MIDI numbers: each pitch the note of the system
 * that sounds it (within 30 cents); where two places sound it (the chromatic paranete synemmenon and the paramese), the
 * one nearest the note before by degree — the line read as it moves.
 */
export function codesInSystem(A, midis, tol = 30) {
  const out = [];
  midis.forEach((m, t) => {
    const cands = A.codes.filter((c) => Math.abs(A.midi(c) - m) * 100 <= tol);
    if (!cands.length) { out.push(undefined); return; }
    const prev = t > 0 && midis[t - 1] === m ? out[t - 1] : undefined;
    if (prev !== undefined && cands.includes(prev)) { out.push(prev); return; }
    const before = out.slice(0, t).reverse().find((c) => c !== undefined);
    out.push(before === undefined ? cands[0] : cands.reduce((b, c) => (Math.abs(A.deg(c) - A.deg(before)) < Math.abs(A.deg(b) - A.deg(before)) ? c : b)));
  });
  return out;
}

/**
 * Each beat's choice: the notes allowed there and their costs (every rule at weight 1), and which was written.
 * → {choices [{t, cands [{c, f {id: value}}], obs (its index)}], refused [{t, code, why}]}.
 */
export function choicesOf({ A, U, skip }) {
  const choices = [], refused = [];
  for (let t = 0; t < U.length; t++) {
    if (U[t] === undefined) { refused.push({ t, code: null, why: "a note out of the mode" }); continue; }
    const before = U.slice(0, t), why = A.why(before, t, U[t]);
    if (why) { refused.push({ t, code: U[t], why: why.reason, rule: why.id }); continue; }
    if (skip[t]) continue;
    const cands = A.codes.filter((c) => A.check(before, t, c) === null).map((c) => ({ c, f: A.costParts(before, c) }));
    choices.push({ t, cands, obs: cands.findIndex((x) => x.c === U[t]) });
  }
  return { choices, refused };
}

const dot = (w, f) => { let s = 0; for (const id in f) s += (w[id] ?? 0) * f[id]; return s; };

/** The log-likelihood of the choices under weights w (natural log), and how often the written note is the cheapest. */
export function score(choices, w) {
  let ll = 0, first = 0;
  for (const { cands, obs } of choices) {
    const e = cands.map((x) => -dot(w, x.f)), m = Math.max(...e);
    const z = e.reduce((a, v) => a + Math.exp(v - m), 0);
    ll += e[obs] - m - Math.log(z);
    if (e[obs] >= m - 1e-9) first++;
  }
  return { ll, perChoice: ll / Math.max(1, choices.length), first, n: choices.length };
}

/**
 * The weights under which the choices are most likely: gradient ascent from w0 (the engine's), pulled towards it by
 * lambda, weights kept ≥ 0. → {w, before, after (score), ids}.
 */
export function fit(choices, { w0 = { ...defaultWeights(), ...prosodyWeights() }, lambda = 0.5, rate = 0.02, iters = 600 } = {}) {
  const ids = [...new Set(choices.flatMap((x) => x.cands.flatMap((c) => Object.keys(c.f))))].sort();
  const prior = (id) => w0[id] ?? (id.startsWith("rule-") ? RULE_WEIGHT : 1);
  const w = Object.fromEntries(ids.map((id) => [id, prior(id)]));
  const before = score(choices, w);
  for (let it = 0; it < iters; it++) {
    const g = Object.fromEntries(ids.map((id) => [id, -lambda * (w[id] - prior(id))]));
    for (const { cands, obs } of choices) {
      const e = cands.map((x) => -dot(w, x.f)), m = Math.max(...e), p = e.map((v) => Math.exp(v - m)), z = p.reduce((a, v) => a + v, 0);
      for (let k = 0; k < cands.length; k++) for (const id in cands[k].f) g[id] += (p[k] / z) * cands[k].f[id];
      for (const id in cands[obs].f) g[id] -= cands[obs].f[id];
    }
    for (const id of ids) w[id] = Math.max(0, w[id] + rate * g[id] / Math.max(1, choices.length) * 10);
  }
  return { w, before, after: score(choices, w), ids };
}

/**
 * A style's formula from its corpus: where its lines' last syllables go. engines: asEngine's {A, U} for each piece;
 * role(line, piece): "cadence", "final" or null (the line not counted for the formula, only for the recitation);
 * K: how many syllables from a line's end are the cadence's. Each beat's degree (from the final) counted by the role
 * and its syllable's place from the line's end (0 the last), or else as the reciting tone, and the piece's very last
 * beat apart (last: where the melody comes to rest); the cost of a degree,
 * −log of its share (add-α), the likeliest 0; a degree never heard, unseen.
 */
export function learnFormula(engines, role, { K = 5, alpha = 0.5 } = {}) {
  const counts = { cadence: Array.from({ length: K }, () => ({})), final: Array.from({ length: K }, () => ({})), recite: {}, last: {} }, all = new Set();
  engines.forEach(({ A, U }, pi) => {
    const Y = A.syllables;
    Y.forEach((y, s) => {
      let k = 0; for (let j = s + 1; j < Y.length && Y[j].line === y.line; j++) k++;
      const r = role(y.line, pi);
      for (let t = y.at; t < y.at + y.beats; t++) {
        if (U[t] === undefined) continue;
        const d = A.deg(U[t]); all.add(d);
        const row = k < K ? (r ? counts[r][k] : null) : counts.recite;
        if (row) row[d] = (row[d] || 0) + 1;
        if (t === U.length - 1) counts.last[d] = (counts.last[d] || 0) + 1;
      }
    });
  });
  const V = all.size;
  const costs = (row) => {
    const N = Object.values(row).reduce((a, b) => a + b, 0), c = {};
    for (const d of all) c[d] = -Math.log(((row[d] || 0) + alpha) / (N + alpha * V));
    const lo = Math.min(...Object.values(c));
    for (const d in c) c[d] = +(c[d] - lo).toFixed(2);
    return c;
  };
  const unseenOf = (rows) => Math.max(...rows.flatMap((r) => Object.values(r)));
  const out = { cadence: counts.cadence.map(costs), final: counts.final.map(costs), recite: costs(counts.recite), last: costs(counts.last) };
  out.unseen = +unseenOf([...out.cadence, ...out.final, out.recite]).toFixed(2);
  return out;
}

export default { asEngine, choicesOf, score, fit, codesOfMidi, codesInSystem, learnFormula };

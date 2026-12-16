// SPDX-License-Identifier: MPL-2.0
// Kairotic · Study 71 · blind: the chorale test (discussions #353, #399, #301). A phrase of Bach's and a bridge — the
// same phrase's first and last chords joined by Study 63's outer voices (outer.mjs: functions, tension, economy, each
// layer on or off), the alto and the tenor written by @kairotic/rules' fromOuter (bach-4) — heard one after the other
// in either order: which is Bach? Where listeners cannot tell, the bridge sounds as his; where they can, the variant
// says which layer they heard missing.
//
//   fill(bridge)      the inner voices of a bridge (bach-4), from Bach's first chord to his last (the alto and the tenor
//                     given there, as the soprano and the bass are), or why none: the bridges no rule can fill are a
//                     result too
//   bachOf(phrase)    Bach's four voices, as the corpus has them (a chord a quarter, a note held where he holds it)
//   deckOf(…)         the trials, drawn once and kept (deck.json): for each variant, phrases not used before, a bridge
//                     of that variant filled — the bridges tried and not filled counted
//   sessionOf(…)      a listening: some trials of each variant, shuffled, Bach first or second at random
//   score(answers)    for each variant: how often Bach was found, its 95% interval (Wilson) and an exact binomial p
//                     against chance (0.5); lower is better for the bridges
//   soundOf(item)     the notes to play: a quarter a unit, a note held tied, the last chord a fermata
//   quarterAt(…)      the quarter sounding at a moment of a side's playing: a listener's mark, placed in the score
//   versus decks      two of the engine's arms on one phrase, no Bach: which sounds more like him (judgeVersus,
//                     versusScore) — the direct measure of whether a change is an improvement (#353)
//
// Pure data and functions.

import { fromOuter } from "./rules.mjs";

// (the variants Study 63 draws, in this order where it draws them; any other it adds — a layer off — after them: the
// list is the bridges', read from them, so a new layer needs nothing here)
export const VARIANTS = ["all", "no-functions", "no-tension", "no-economy", "arch"];
export const variantsOf = (bridges) => { const seen = [...new Set(bridges.map((b) => b.variant))]; return [...VARIANTS.filter((v) => seen.includes(v)), ...seen.filter((v) => !VARIANTS.includes(v)).sort()]; };
/** This kernel's version: the page imports it as blind.mjs?v=VERSION, so a browser that cached an older one fetches this
 *  one (tests/kernel.mjs checks the two agree). Change it with every change here. */
export const VERSION = "2026-12-09-marks";
export const VOICES = ["soprano", "alto", "tenor", "bass"];

// (the seed mixed first — #353: a Park–Miller generator started from a small seed gives a small first value, near 0, and
// consecutive seeds give nearly the same first draws, so rng(seed + i) a phrase opened every phrase alike; mixed, the
// first value over seeds 0–999 is uniform and neighbouring seeds are unrelated)
export const mixSeed = (seed) => { let h = (Math.floor(seed) ^ 0x9e3779b9) >>> 0; h = Math.imul(h ^ (h >>> 16), 0x85ebca6b) >>> 0; h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35) >>> 0; h = (h ^ (h >>> 16)) >>> 0; return (h % 2147483646) + 1; };
export const rng = (seed) => { let s = mixSeed(seed); return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646; };

/** A voice given unit by unit (MIDI) as notes for fromOuter: a note repeated onto a weak unit is held, onto a strong
 *  one struck again. */
export function notesOf(xs, strong, keys = null) {
  const out = [], kOf = (t) => (keys && keys[t] ? (typeof keys[t] === "string" ? keys[t] : keyName(keys[t])) : null);
  xs.forEach((m, t) => {
    if (t && out[out.length - 1].midi === m && !strong[t] && kOf(t) === kOf(t - 1)) { const o = out[out.length - 1]; o.units++; o.strong.push(!!strong[t]); }
    else out.push({ midi: m, units: 1, strong: [!!strong[t]], ...(kOf(t) ? { key: kOf(t) } : {}) });
  });
  return out;
}
/** The units where a voice given as notes is held (its note begun before). */
const heldOf = (notes) => notes.flatMap((n) => Array.from({ length: n.units }, (_, k) => k > 0));
const keyName = (k) => `${String(k.tonic).replace("♯", "#").replace("♭", "b")} ${k.mode || "major"}`;

/** The inner voices of a bridge by bach-4: {satb: [[s, a, t, b]…] (MIDI), held: [[…4]…]}, or {fail: why}. phrase:
 *  Bach's, whose first and last chords the bridge keeps whole (its alto and tenor given there). temp: the engine's
 *  (its soft rules weighed — Bach's own moves, bach-motion, and the functions in local keys among them —; 0 the
 *  likeliest; 1, as the style was measured, moves as often as Bach's inner voices do). A note an inner voice keeps is
 *  struck again, as Bach mostly does, but where it is held into a dissonance with the bass (a suspension). */
export function fill(bridge, { phrase = null, r = Math.random, temp = 1, style = "bach-4" } = {}) {
  // (the bass's units in their keys where the bridge gives them — a tonicization: the inner voices may then take its
  // leading tone, as Bach's do)
  const S = notesOf(bridge.soprano, bridge.strong), B = notesOf(bridge.bass, bridge.strong, bridge.keys || null), n = bridge.soprano.length;
  const ends = (i) => Array.from({ length: n }, (_, t) => (t === 0 || t === n - 1 ? { midi: phrase.satb[t][i], ...(phrase.names ? { name: phrase.names[t][i] } : {}) } : null));
  const inner = phrase ? { alto: ends(1), tenor: ends(2) } : undefined;
  let ob;
  try { ob = fromOuter({ bass: B, soprano: S, key: keyName(bridge.key), style, inner }); } catch (e) { return { fail: e.message || String(e) }; }
  if (ob.count() === 0n) {
    const d = ob.deadEnd ? ob.deadEnd() : null;
    const top = d && d.reasons ? d.reasons.filter(([w]) => w !== "the soprano is given")[0] : null;
    return { fail: d ? `no inner voices: unit ${d.unit + 1}${top ? `, ${top[0]}` : ""}` : "no inner voices" };
  }
  const W = ob.engine({ temp, r });
  if (!W) return { fail: "no inner voices" };
  const hS = heldOf(S), hB = heldOf(B);
  const satb = Array.from({ length: n }, (_, t) => [bridge.soprano[t], ob.midi(W.alto[t]), ob.midi(W.tenor[t]), bridge.bass[t]]);
  const into = (m, t) => [1, 2, 5, 6, 10, 11].includes((((m - bridge.bass[t]) % 12) + 12) % 12);
  const keep = (V, i, t) => t > 0 && V[t] === V[t - 1] && into(satb[t][i], t);
  const held = Array.from({ length: n }, (_, t) => [hS[t], keep(W.alto, 1, t), keep(W.tenor, 2, t), hB[t]]);
  return { satb, held };
}

/** Bach's phrase as the corpus has it: {satb, held} — and with `eighths`, his lines too ({voice: [[onset, MIDI, length]]}). */
export const bachOf = (p, { eighths = false } = {}) => ({ satb: p.satb.map((c) => c.slice()), held: p.held.map((h) => h.slice()),
  ...(eighths && p.lines ? { lines: Object.fromEntries(VOICES.map((v) => [v, clipLine(p.lines[v], p.satb.length)])) } : {}) });
/** A line ([[onset, MIDI, length]]) cut at n quarters: the last chord one quarter long, as the frame's (the fermata is
 *  the player's, the same on both sides — Bach's last note is written longer). */
export const clipLine = (L, n) => L.filter(([on]) => on < n - 1e-6).map(([on, m, d]) => [on, m, Math.min(d, n - on)]);

/**
 * The deck: perVariant trials of each variant, each on a phrase of its own (no phrase twice in the deck), its bridge
 * one of that phrase's draws of the variant that bach-4 can fill. phrases: the corpus's; bridges: bridges.json's.
 * {trials: [{id, phrase, variant, draw, key, strong, bach, bridge}], tried: {variant: {tried, filled}}, failures: {why: n}}
 */
export function deckOf(phrases, bridges, { perVariant = 40, seed = 71, temp = 1, maxLen = 16, log = null, variants = variantsOf(bridges) } = {}) {
  const r = rng(seed), P = new Map(phrases.map((p) => [p.id, p]));
  const of = new Map();
  for (const b of bridges) { const k = `${b.phrase}|${b.variant}`; if (!of.has(k)) of.set(k, []); of.get(k).push(b); }
  // (the phrases with a bridge of every variant, no longer than maxLen units, in an order drawn once)
  const ids = [...P.keys()].filter((id) => P.get(id).satb.length <= maxLen && variants.every((v) => of.has(`${id}|${v}`)));
  for (let i = ids.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [ids[i], ids[j]] = [ids[j], ids[i]]; }
  const trials = [], tried = Object.fromEntries(variants.map((v) => [v, { tried: 0, filled: 0 }])), failures = {};
  let next = 0;
  for (let k = 0; k < perVariant; k++) for (const v of variants) {
    let done = false;
    while (!done && next < ids.length) {
      const id = ids[next++], p = P.get(id);
      tried[v].tried++;
      for (const [draw, b] of of.get(`${id}|${v}`).entries()) {
        const f = fill(b, { phrase: p, r, temp });
        if (f.fail) { const w = f.fail.replace(/unit \d+/, "unit #").replace(/\d+/g, "#"); failures[w] = (failures[w] || 0) + 1; continue; }
        tried[v].filled++;
        trials.push({ id: `${id}/${v}/${draw}`, phrase: id, variant: v, draw, title: p.title, bwv: p.bwv, key: p.key, strong: p.strong, bach: bachOf(p), bridge: f });
        done = true;
        break;
      }
      if (log) log(`${trials.length} trials · ${id} ${v} ${done ? "filled" : "not filled"}`);
    }
  }
  return { variants, trials, tried, failures };
}

/**
 * A listening: perVariant trials of each variant, shuffled; Bach first or second at random. With the deck's controls
 * (`controls`: [{id, kind: "bach-bach" | "engine-engine", a, b, …}]), some trials whose two sides are both Bach's (two
 * of his harmonizations of one tune) or both the engine's: `controls` of them (by default 12% of the trials, at least
 * two, one of each kind), so "both" and "neither" are answers too. [{trial, bachFirst} | {trial, control: true, swap}]
 */
export function sessionOf(deck, { perVariant = 4, seed = Date.now(), done = new Set(), controls = null } = {}) {
  const r = rng(seed), out = [];
  const shuffle = (xs) => { for (let i = xs.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [xs[i], xs[j]] = [xs[j], xs[i]]; } return xs; };
  for (const v of deck.variants || VARIANTS) out.push(...shuffle(deck.trials.filter((t) => t.variant === v && !done.has(t.id))).slice(0, perVariant));
  const items = out.map((trial) => ({ trial, bachFirst: r() < 0.5 }));
  const C = deck.controls || [];
  if (C.length) {
    const pools = ["bach-bach", "engine-engine"].map((kind) => { const all = C.filter((c) => c.kind === kind), fresh = all.filter((c) => !done.has(c.id)); return shuffle(fresh.length ? fresh : all.slice()); });
    if (deck.controlsPer && controls == null) {
      // (the deck says how many of each kind: the cadence deck's Bach–Bach pairs are an arm of their own, #353)
      ["bach-bach", "engine-engine"].forEach((kind, i) => { for (let j = 0; j < (deck.controlsPer[kind] || 0) && pools[i].length; j++) items.push({ trial: pools[i].shift(), control: true, swap: r() < 0.5 }); });
    } else {
      const k = controls ?? Math.max(2, Math.round(0.12 * items.length));
      for (let i = 0; i < k; i++) { const pool = pools[i % 2].length ? pools[i % 2] : pools[(i + 1) % 2]; if (!pool.length) break; items.push({ trial: pool.shift(), control: true, swap: r() < 0.5 }); }
    }
  }
  return shuffle(items);
}

/** The share of the alto's, tenor's and bass's quarters two phrases of the same soprano differ in (0 the same notes). */
export const apart = (A, B) => { let d = 0; A.forEach((c, t) => { for (const v of [1, 2, 3]) if (c[v] !== B[t][v]) d++; }); return d / (3 * A.length); };
/**
 * A Bach–Bach control's other side: of Bach's harmonizations of the same tune (the soprano's moves and beats) in other
 * chorales, brought to this one's key, the one most apart from it — and none closer than `min` (0.4 of the inner and
 * bass notes): Bach set some harmonizations twice, note for note, and two sides alike give the control away (the
 * listener, #353). twins: the candidates (the corpus's phrases). → {twin, shift, apart} or null.
 */
export function twinOf(p, twins, { min = 0.4 } = {}) {
  let best = null;
  for (const q of twins) {
    if (q.chorale === p.chorale || q.satb.length !== p.satb.length) continue;
    const k = p.satb[0][0] - q.satb[0][0], a = apart(p.satb, q.satb.map((c) => c.map((m) => m + k)));
    if (a >= min && (!best || a > best.apart)) best = { twin: q, shift: k, apart: a };
  }
  return best;
}

/** The answers a listener may give: Bach is the first, the second, both, neither — or "I don't know". */
export const ANSWERS = ["first", "second", "both", "neither", "unsure"];
/**
 * A session's item and an answer → {kind ("pair", "bach-bach", "engine-engine"), outcome, correct (null when unsure)}.
 * A pair: "found" (Bach picked), "fooled" (the engine picked), "both", "neither", "unsure". A control: "both",
 * "one" (a side picked), "neither", "unsure"; correct, "both" over two of Bach's and "neither" over two of the engine's.
 */
export function judgeAnswer(item, answer) {
  if (!ANSWERS.includes(answer)) throw new Error(`no such answer: ${answer}`);
  if (!item.control) {
    const k = answer === "first" ? 0 : answer === "second" ? 1 : null;
    const outcome = k === null ? answer : (k === 0) === item.bachFirst ? "found" : "fooled";
    return { kind: "pair", outcome, correct: answer === "unsure" ? null : outcome === "found" };
  }
  const kind = item.trial.kind, outcome = answer === "first" || answer === "second" ? "one" : answer;
  return { kind, outcome, correct: answer === "unsure" ? null : kind === "bach-bach" ? answer === "both" : answer === "neither" };
}

// ─── the statistics ───
const lnFact = (() => { const c = [0]; return (n) => { for (let i = c.length; i <= n; i++) c[i] = c[i - 1] + Math.log(i); return c[n]; }; })();
const binom = (n, k) => Math.exp(lnFact(n) - lnFact(k) - lnFact(n - k) - n * Math.LN2);
/** The exact two-sided binomial p of k of n against 0.5. */
export function binomialP(k, n) {
  if (!n) return 1;
  const pk = binom(n, k);
  let p = 0;
  for (let i = 0; i <= n; i++) { const pi = binom(n, i); if (pi <= pk * (1 + 1e-9)) p += pi; }
  return Math.min(1, p);
}
/** Wilson's 95% interval of k of n. */
export function wilson(k, n, z = 1.96) {
  if (!n) return [0, 1];
  const ph = k / n, d = 1 + (z * z) / n, c = (ph + (z * z) / (2 * n)) / d, h = (z * Math.sqrt((ph * (1 - ph)) / n + (z * z) / (4 * n * n))) / d;
  return [Math.max(0, c - h), Math.min(1, c + h)];
}
/**
 * answers: [{id, variant, kind?, outcome?, correct, sure?}] → {variant: {n, found, fooled, both, neither, unsure, rate
 * (found of those decided), ci, p (found against fooled, as a coin), passes (the engine taken for Bach: fooled or both,
 * of those decided), sure: {n, found}}, overall: …, controls: {"bach-bach": {n, both, one, neither, unsure},
 * "engine-engine": …}}. An answer of before the five (no outcome) is found or fooled by its `correct`.
 */
export function score(answers, variants = VARIANTS) {
  const out = (a) => a.outcome || (a.correct ? "found" : "fooled");
  const count = (as, keys) => Object.fromEntries(keys.map((k) => [k, as.filter((a) => out(a) === k).length]));
  const of = (as) => {
    const c = count(as, ["found", "fooled", "both", "neither", "unsure"]), n = as.length, decided = n - c.unsure, s = as.filter((a) => a.sure);
    return { n, ...c, decided, rate: decided ? c.found / decided : null, ci: wilson(c.found, decided), p: binomialP(c.found, c.found + c.fooled),
             passes: decided ? (c.fooled + c.both) / decided : null, sure: { n: s.length, found: s.filter((a) => a.correct).length } };
  };
  const pairs = answers.filter((a) => !a.kind || a.kind === "pair");
  const vs = [...variants, ...[...new Set(pairs.map((a) => a.variant))].filter((v) => !variants.includes(v))];
  const controls = Object.fromEntries(["bach-bach", "engine-engine"].map((k) => { const as = answers.filter((a) => a.kind === k); return [k, { n: as.length, ...count(as, ["both", "one", "neither", "unsure"]) }]; }));
  return { ...Object.fromEntries(vs.map((v) => [v, of(pairs.filter((a) => a.variant === v))])), overall: of(pairs), controls };
}

/** The notes to play of {satb, held}: a quarter a unit (unit seconds), a note held tied to the one before, the last
 *  chord held fermata times longer. [{midi, on, dur, voice}] */
export function soundOf({ satb, held, lines }, { unit = 0.62, fermata = 2.2 } = {}) {
  const n = satb.length, notes = [], len = (t) => (t === n - 1 ? unit * fermata : unit);
  // (with lines, the eighths: each note at its onset in quarters, the fermata's quarter longer)
  if (lines) {
    const at = (q) => (q <= n - 1 ? q * unit : (n - 1) * unit + (q - (n - 1)) * unit * fermata);
    for (const v of VOICES) for (const [on, m, d] of lines[v] || []) notes.push({ midi: m, on: at(on), dur: at(on + d) - at(on), voice: v });
    return notes.sort((a, b) => a.on - b.on || b.midi - a.midi);
  }
  const on = []; let at = 0;
  for (let t = 0; t < n; t++) { on.push(at); at += len(t); }
  for (let v = 0; v < 4; v++) for (let t = 0; t < n; t++) {
    if (t && held[t][v] && satb[t][v] === satb[t - 1][v]) { notes[notes.length - 1].dur += len(t); continue; }
    notes.push({ midi: satb[t][v], on: on[t], dur: len(t), voice: VOICES[v] });
  }
  return notes.sort((a, b) => a.on - b.on || b.midi - a.midi);
}
/** How long a phrase lasts, in seconds. */
export const lengthOf = (item, o = {}) => Math.max(...soundOf(item, o).map((x) => x.on + x.dur));

// ─── marks: the moment something sounds wrong (#353) ───
/** The quarter sounding s seconds into a side's playing (soundOf's time: a quarter a unit, the last a fermata), the
 *  listener's reaction taken off (lag seconds; 0 by default, the mark kept as heard). → 0 … n − 1 */
export function quarterAt(s, n, { unit = 0.62, lag = 0 } = {}) {
  const q = Math.floor(Math.max(0, s - lag) / unit);
  return Math.max(0, Math.min(n - 1, q));
}

// ─── versus: two of the engine's arms on one phrase (#353) ───
/** The answers to a versus trial: the first or the second sounds more like Bach, no difference, or I don't know. */
export const VERSUS_ANSWERS = ["first", "second", "same", "unsure"];
/**
 * A versus deck's listening: every trial (or `n` of them, those not done first), shuffled, its two arms in either order.
 * [{trial, versus: true, swap}] — swap: the trial's b heard first.
 */
export function versusSessionOf(deck, { n = null, seed = Date.now(), done = new Set() } = {}) {
  const r = rng(seed), shuffle = (xs) => { for (let i = xs.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [xs[i], xs[j]] = [xs[j], xs[i]]; } return xs; };
  const fresh = shuffle(deck.trials.filter((t) => !done.has(t.id))), old = shuffle(deck.trials.filter((t) => done.has(t.id)));
  return [...fresh, ...old].slice(0, n ?? deck.trials.length).map((trial) => ({ trial, versus: true, swap: r() < 0.5 }));
}
/** A versus item and an answer → {kind: "versus", preferred (the arm named, its label; "same"; "unsure")}. */
export function judgeVersus(item, answer) {
  if (!VERSUS_ANSWERS.includes(answer)) throw new Error(`no such answer: ${answer}`);
  const k = answer === "first" ? 0 : answer === "second" ? 1 : null;
  const side = k === null ? null : (k === 0) !== !!item.swap ? 0 : 1;
  return { kind: "versus", preferred: side === null ? answer : item.trial.labels[side] };
}
/** versus answers [{preferred}] and the deck's two arms → {n, [arm]: count, same, unsure, decided, p (the two arms as a
 *  coin), share (of the decided, the first arm's), ci}. */
export function versusScore(answers, arms) {
  const as = answers.filter((a) => a.kind === "versus"), c = (w) => as.filter((a) => a.preferred === w).length;
  const a = c(arms[0]), b = c(arms[1]), decided = a + b;
  return { n: as.length, [arms[0]]: a, [arms[1]]: b, same: c("same"), unsure: c("unsure"), decided, p: binomialP(a, decided), share: decided ? a / decided : null, ci: wilson(a, decided) };
}

// ─── the weights deck: where two sides differ, and a passage of a side (#353) ───
/** The notes each side has that the other has not (a voice's note at the same onset, pitch and length): two sets of
 *  "voice:onset:midi", and the quarters where any voice differs. Sides with lines. */
export function differs(a, b) {
  // (a note: its voice, onset and pitch; one held where the other side strikes again counts as differing too)
  const mapOf = (x) => new Map(VOICES.flatMap((v) => (x.lines[v] || []).map(([on, m, d]) => [`${v}:${+on.toFixed(6)}:${m}`, +d.toFixed(6)])));
  const A = mapOf(a), B = mapOf(b), onlyA = new Set([...A].filter(([k, d]) => B.get(k) !== d).map(([k]) => k)), onlyB = new Set([...B].filter(([k, d]) => A.get(k) !== d).map(([k]) => k));
  const quarters = [...new Set([...onlyA, ...onlyB].map((k) => Math.floor(+k.split(":")[1] + 1e-6)))].sort((x, y) => x - y);
  return { a: onlyA, b: onlyB, quarters };
}
/** A passage of a side: quarters q0 … q1 − 1, its notes clipped to them and moved to start at 0 (the last quarter of the
 *  passage plays as a fermata, as a phrase's last does); `q0` kept, so a mark in it is read back in the phrase's quarters. */
export function excerptOf(item, q0, q1) {
  const n = item.satb.length; q0 = Math.max(0, q0); q1 = Math.min(n, q1);
  const clip = (L) => L.filter(([on, , d]) => on < q1 - 1e-6 && on + d > q0 + 1e-6).map(([on, m, d]) => { const s = Math.max(on, q0), e = Math.min(on + d, q1); return [s - q0, m, e - s]; });
  return { ...item, satb: item.satb.slice(q0, q1), held: item.held ? item.held.slice(q0, q1) : item.held, keys: item.keys ? item.keys.slice(q0, q1) : item.keys,
           lines: Object.fromEntries(Object.entries(item.lines).map(([v, L]) => [v, clip(L)])), q0 };
}
/** One voice of a side (the others left out); "changed": the voice whose notes differ most from the other side. */
export function voiceOf(item, v) { return { ...item, lines: { [v]: item.lines[v] || [] } }; }
export function mostChanged(a, b) {
  const d = differs(a, b), n = {}; for (const k of [...d.a, ...d.b]) { const v = k.split(":")[0]; n[v] = (n[v] || 0) + 1; }
  return Object.entries(n).sort((x, y) => y[1] - x[1])[0]?.[0] || null;
}

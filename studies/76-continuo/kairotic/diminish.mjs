// SPDX-License-Identifier: MPL-2.0
// Study 63 · bridges: the eighths over a frame of quarters (#353, the florid idea of #342 for the chorales) — each
// voice's quarters diminished as Bach diminishes them: two eighths through a passing note, a neighbour, a leap filled,
// a sixteenth turn… drawn from how often he does each in that voice, on that beat, toward that next note
// (diminution-tables.mjs, counted on the chorales' `lines`), never one that makes parallel 5ths or octaves with
// another voice, nor a note out of the quarter's key (its scale; in minor ⑥ and ⑦ both ways) but those Bach altered
// in that figure. A figure is kept in scale steps over the quarter's note, read in the quarter's key, so the passing
// note across a 3rd fills a major 3rd or a minor alike; its accidentals (the raised ⑦, ♯4 before V) as he wrote them. One quarter at a time, every candidate weighed by its count: the
// draw is exact for the costs it has (each quarter's own), the voices one after another, each against the lines
// already written.
//
// Pure data and functions.

import { keyOfName } from "./outer.mjs";
import { DIMINUTION_TABLES } from "./diminution-tables.mjs";

export const VOICES = ["soprano", "alto", "tenor", "bass"];
export const DIM_RANGES = { soprano: [59, 81], alto: [53, 74], tenor: [47, 69], bass: [34, 64] };
const mod = (a, m) => ((a % m) + m) % m;
const EPS = 1e-9;
/** How much a figure weighs whose added note, not reached and left by step, rubs against a voice sounding with it
 *  (0 never, 1 as often as any). */
export const LEAP_DISSONANCE = 0.1;
/** How much more a figure weighs for each of its off-beat eighths that moves with a voice already written, into the
 *  same eighth — the same way a 3rd or 6th apart, or by contrary motion — as Bach's voices move together twice as
 *  often as independent draws make them (×e^weight per eighth). */
export const TOGETHER = { parallel: 1.6, contrary: 0.7 };
/** The most the other figures of a quarter are raised by to take what the rubbing ones lose. */
export const RESHARE = 4;
const STEPS = (d) => Math.abs(d) >= 1 && Math.abs(d) <= 2;
const TON = { C: 0, "C#": 1, Db: 1, D: 2, "D#": 3, Eb: 3, E: 4, F: 5, "F#": 6, Gb: 6, G: 7, "G#": 8, Ab: 8, A: 9, "A#": 10, Bb: 10, B: 11 };
/** The pitch classes a note a voice adds may take in a key: its scale (in minor, ⑥ and ⑦ both ways). */
export function scaleOf(key) {
  const t = TON[String(key.tonic || "C").replace("♯", "#").replace("♭", "b")] ?? 0, minor = key.mode === "minor";
  return new Set((minor ? [0, 2, 3, 5, 7, 8, 9, 10, 11] : [0, 2, 4, 5, 7, 9, 11]).map((x) => mod(t + x, 12)));
}

// (a key's degrees, semitones over its tonic — in minor the natural minor's, the raised ⑥ and ⑦ read as accidentals —
// and each pitch class off them as a degree altered: in major ♯1 ♭3 ♯4 ♯5 ♭7, in minor ♭2 ♯3 ♯4 ♯6 ♯7)
const DEGREES = { major: [0, 2, 4, 5, 7, 9, 11], minor: [0, 2, 3, 5, 7, 8, 10] };
const ALTERED = { major: { 1: [0, 1], 3: [2, -1], 6: [3, 1], 8: [4, 1], 10: [6, -1] }, minor: { 1: [1, -1], 4: [2, 1], 6: [3, 1], 9: [5, 1], 11: [6, 1] } };
const tonicOf = (key) => TON[String(key.tonic || "C").replace("♯", "#").replace("♭", "b")] ?? 0;
/** A MIDI note read in a key: {step (degrees from the tonic's C-octave, 7 an octave), alt (−1, 0, +1)}. */
export function stepOf(m, key) {
  const mode = key.mode === "minor" ? "minor" : "major", t = tonicOf(key), rel = mod(m - t, 12);
  const i = DEGREES[mode].indexOf(rel), [deg, alt] = i >= 0 ? [i, 0] : ALTERED[mode][rel];
  return { step: 7 * Math.round((m - t - rel) / 12) + deg, alt };
}
/** The MIDI note of a step and an accidental in a key (stepOf's inverse). */
export function midiOfStep(step, alt, key) {
  const mode = key.mode === "minor" ? "minor" : "major", deg = mod(step, 7);
  return tonicOf(key) + 12 * Math.floor(step / 7) + DEGREES[mode][deg] + alt;
}

/** A voice of quarters as a line: [[onset, MIDI, length]], a note a quarter. */
export const quartersOf = (notes) => notes.map((m, t) => [t, m, 1]);
/** The note a line sounds at a time (or null). */
export const soundingAt = (line, t) => { for (const [on, m, d] of line) if (on <= t + EPS && t < on + d - EPS) return m; return null; };

/** The figures a quarter may take ({figure: count}), by voice, beat, the key's mode and the next quarter's note (scale
 *  steps in the quarter's key: 1 a 2nd up, −2 a 3rd down — a major 3rd or a minor, the same). */
export function figuresFor(voice, strong, mode, toNext, tables = DIMINUTION_TABLES) {
  return (tables.tables || tables)[`${voice}|${strong ? "strong" : "weak"}|${mode === "minor" ? "minor" : "major"}|${toNext}`] || null;
}
/** A figure ("0.5 0.5|0,1", "0.5 0.25 0.25|0,-1,-2#") over a quarter at `q` whose note is `frame`, in `key`: its notes
 *  [[onset, MIDI, length]] — each a number of steps over the frame's, read in the key, with the accidental Bach gave
 *  it (# raised, b lowered against the key's degrees; none the degree as the key has it); 0 the frame's own note. */
export function notesOf(figure, q, frame, key = { tonic: "C" }) {
  if (figure === "-") return [[q, frame, 1]];
  const [rh, ps] = figure.split("|"), lens = rh.split(" ").map(Number), offs = ps.split(",");
  const f = stepOf(frame, key);
  let on = q;
  return lens.map((d, i) => {
    const o = offs[i], k = parseInt(o, 10), alt = o.endsWith("#") ? 1 : o.endsWith("b") ? -1 : 0;
    const n = [on, k === 0 && !alt ? frame : midiOfStep(f.step + k, alt, key), d]; on += d; return n;
  });
}
/** Whether a figure's offset carries an accidental of its own. */
const altered = (figure, i) => { const o = figure.split("|")[1]?.split(",")[i]; return !!o && /[#b]$/.test(o); };

/** In minor, how often Bach's added notes on ⑥ and ⑦ are raised, by where the line goes next (up a step, down a step,
 *  elsewhere): his eighths over the chorales not held out (an off-beat note, its local key). Up, the melodic minor
 *  raises both; down, both are natural; a ⑦ leapt from is mostly the leading tone. */
/** How much a figure weighs for each note it adds in an inner voice dissonant with the bass (1: as any). */
export const BASS_RUB = 1;
/** Suspensions (step 4; #353, the on-beat 2nds and 7ths classed: his are mostly suspensions, 22.8 dissonant pairs a 100
 *  quarters against our 6): a voice that comes down by step onto its quarter's note may hold the note before over the
 *  beat for an eighth — dissonant there, a 2nd, 7th or 9th with a voice or a 4th over the bass — and resolve onto its
 *  note on the eighth after. Each entry: the chance of it where the voice can (`voice|beat`: the quarter kept whole,
 *  the note before a step above, the resolution not sounding in an upper voice on the beat, no parallels), and of the
 *  held note tied rather than struck again; matched so that his rate of such delayed dissonances, by voice and beat,
 *  is ours (`tools/suspensions.mjs`). */
export const SUSPEND_MATCHED = { "alto|strong": 0.36, "alto|weak": 0.2, "tenor|strong": 0.2, "tenor|weak": 0.45, "bass|strong": 0.11, "bass|weak": 0.2 };
/** Off by default since `deck-sc` (#353: main, with them, chosen 0 times of 4 against 4): pass `suspend:
 *  SUSPEND_MATCHED` to hear them. A figure matched to his rate without its context — where he writes it, over what —
 *  is not yet a rule of his. */
export const SUSPEND = { "alto|strong": 0, "alto|weak": 0, "tenor|strong": 0, "tenor|weak": 0, "bass|strong": 0, "bass|weak": 0 };
export const SUSPEND_TIED = { "alto|strong": 0.05, "alto|weak": 0.5, "tenor|strong": 0.05, "tenor|weak": 0.58, "bass|strong": 0.05, "bass|weak": 0.95 };
export const MELODIC_MINOR = { 6: { up: 0.93, down: 0.08, other: 0.22 }, 7: { up: 0.86, down: 0.1, other: 0.62 } };

// (each added note on minor's ⑥ or ⑦ raised or natural as Bach's are, by the way the line goes on — the next note
// of the figure, or the next quarter's — drawn at his rates; the frame's own note left as it is)
export function melodic(notes, K, nextFrame, rates, r) {
  if (!rates || K.mode !== "minor") return notes;
  return notes.map((x, i) => {
    if (i === 0) return x;
    const s = stepOf(x[1], K), deg = mod(s.step, 7) + 1;
    if (deg !== 6 && deg !== 7) return x;
    const nxt = i + 1 < notes.length ? notes[i + 1][1] : nextFrame;
    if (nxt === null) return x;
    const ds = stepOf(nxt, K).step - s.step, dir = ds === 1 ? "up" : ds === -1 ? "down" : "other";
    const alt = r() < rates[deg][dir] ? 1 : 0;
    return alt === s.alt ? x : [x[0], midiOfStep(s.step, alt, K), x[2]];
  });
}

/** Whether a note [onset, MIDI, length] sounds, while it lasts, against another line's note of the same degree in
 *  `key` but another pitch class (a false relation at one time: F♯ against F). */
export function falseRelation([on, m, d], line, key) {
  const a = stepOf(m, key);
  return line.some(([o, x, l]) => o < on + d - EPS && on < o + l - EPS && mod(x - m, 12) !== 0 && mod(stepOf(x, key).step - a.step, 7) === 0);
}

/** Whether a note [onset, MIDI, length] sounds dissonant against the other lines while it lasts: a 2nd, a 7th or the
 *  tritone against any of them, or a 4th over the lowest note sounding (the bass). */
export function dissonantAgainst([on, m, d], lines) {
  for (const L of lines) for (const [o, y, l] of L) {
    if (!(o < on + d - EPS && on < o + l - EPS)) continue;
    const iv = mod(Math.abs(m - y), 12);
    if ([1, 2, 6, 10, 11].includes(iv)) return true;
    if (iv === 5) {
      const t = Math.max(on, o), low = Math.min(m, ...lines.map((x) => soundingAt(x, t)).filter((z) => z !== null));
      if (Math.min(m, y) === low) return true;
    }
  }
  return false;
}

/** The notes of a line on an off-beat not reached and left by step (an anticipation, an escape tone, a leap). */
export const leapsOf = (L) => L.filter((x, i) => i > 0 && Math.abs(x[0] - Math.round(x[0])) > EPS && !(STEPS(x[1] - L[i - 1][1]) && L[i + 1] && STEPS(L[i + 1][1] - x[1])));
// (a quarter's new notes against the leaps of the voices already diminished: an eighth moving under an escape tone
// written before it rubs as much as the escape tone over a quarter)
const rubsAgainstLeaps = (notes, lines) => notes.some((x, i) => i > 0 && lines.some((L) => leapsOf(L).some((y) => dissonantAgainst(y, [[x]]))));

/** Parallel 5ths or octaves between two lines in the time from `t0` to `t1` (the moment before included). */
export function parallels(a, b, t0, t1) {
  const times = [...new Set([...a, ...b].map(([on]) => on).filter((x) => x > t0 - 1 - EPS && x < t1 + EPS))].sort((x, y) => x - y);
  for (let i = 1; i < times.length; i++) {
    if (times[i] < t0 - EPS) continue;
    const a0 = soundingAt(a, times[i - 1]), a1 = soundingAt(a, times[i]), b0 = soundingAt(b, times[i - 1]), b1 = soundingAt(b, times[i]);
    if ([a0, a1, b0, b1].includes(null) || a0 === a1 || b0 === b1) continue;
    // (the interval either way up: a 5th below as a 5th, not its inversion)
    const i0 = mod(Math.abs(a0 - b0), 12), i1 = mod(Math.abs(a1 - b1), 12);
    if ((i1 === 0 || i1 === 7) && i0 === i1 && Math.sign(a1 - a0) === Math.sign(b1 - b0)) return times[i];
  }
  return null;
}

/**
 * The eighths over a four-voice frame of quarters: {satb: [[S, A, T, B] a quarter] (MIDI), strong, keys (one a
 * quarter, "G major", or `key` for all), voices (those to diminish, in order — default the bass, the tenor, the
 * alto), lines (voices already written, e.g. Bach's soprano, kept as they are), temp (1: as often as Bach; lower,
 * his likeliest figures more), min (a figure's fewest counts to be offered), r}. → {lines: {soprano, alto, tenor,
 * bass} as [[onset, MIDI, length]], figures: {voice: [figure a quarter, "tie" a quarter tied over]}}. A quarter kept
 * whole whose note the quarter before ends on is tied over as often as Bach ties in that voice on that beat.
 */
export function diminish({ satb, strong = [], keys = null, key = null, voices = ["bass", "tenor", "alto"], lines = {}, temp = 1, min = 2, r = Math.random, tables = DIMINUTION_TABLES, leapDissonance = LEAP_DISSONANCE, together = TOGETHER, reshare = RESHARE, melodicMinor = MELODIC_MINOR, bassRub = BASS_RUB, suspend = SUSPEND, suspendTied = SUSPEND_TIED, score = null }) {
  const n = satb.length, T = Math.max(1e-3, temp);
  const keyAt = (q) => (keys && keys[q] ? (typeof keys[q] === "string" ? keyOfName(keys[q]) : keys[q]) : key || { tonic: "C" });
  const out = Object.fromEntries(VOICES.map((v, vi) => [v, lines[v] ? lines[v].map((x) => x.slice(0, 3)) : quartersOf(satb.map((c) => c[vi]))]));
  const figs = {};
  // (scoring: `score` is Bach's lines; each voice walks his own, and at each quarter the share the engine gives the figure
  // he wrote there — its −ln summed, how many quarters his figure was among those allowed, how many not)
  const S = score ? { nll: 0, hit: 0, miss: 0 } : null;
  const SU = { can: {}, did: {} };
  const bachFigure = (L, q, frame, K) => {
    const starts = L.filter(([on]) => on >= q - EPS && on < q + 1 - EPS);
    if (!starts.length || Math.abs(starts[0][0] - q) > EPS) return null;
    if (starts.length === 1) return "-";
    const f = stepOf(frame, K), rh = starts.map(([on, , d]) => +Math.min(d, q + 1 - on).toFixed(3)).join(" ");
    return `${rh}|${starts.map(([, m]) => { if (m === frame) return "0"; const x = stepOf(m, K); return `${x.step - f.step}${x.alt > 0 ? "#" : x.alt < 0 ? "b" : ""}`; }).join(",")}`;
  };
  for (const v of voices) {
    const vi = VOICES.indexOf(v), others = VOICES.filter((w) => w !== v), line = [], done = [...Object.keys(lines).filter((w) => !voices.includes(w)), ...voices.slice(0, voices.indexOf(v))];
    figs[v] = [];
    for (let q = 0; q < n; q++) {
      const frame = satb[q][vi];
      // (the last quarter, the fermata's, kept whole; and a quarter whose note the frame holds from the one before)
      const K = keyAt(q), F = q < n - 1 ? figuresFor(v, strong[q], K.mode, stepOf(satb[q + 1][vi], K).step - stepOf(frame, K).step, tables) : null;
      const cands = [];
      for (const [f, c] of Object.entries(F || { "-": 1 })) {
        if (c < min && f !== "-") continue;
        // (a note the figure adds: in the key's scale, or altered as Bach altered it there — the raised ⑦, a ♯4 to V)
        const notes = melodic(notesOf(f, q, frame, K), K, q < n - 1 ? satb[q + 1][vi] : null, melodicMinor, r), pcs = scaleOf(K);
        if (notes.some(([, m], i) => i > 0 && ((!pcs.has(mod(m, 12)) && !altered(f, i)) || m < DIM_RANGES[v][0] || m > DIM_RANGES[v][1]))) continue;
        // (nor one sounding against its own degree otherwise altered in another voice: no F♯ against an F)
        if (notes.some((x, i) => i > 0 && others.some((w) => falseRelation(x, out[w], K)))) continue;
        // (and a note it adds not reached and left by step — an anticipation, an escape tone, a leap — consonant with every
        // voice sounding with it: Bach's land where they fit; a passing or neighbour note may rub)
        const nextOf = (i) => (i + 1 < notes.length ? notes[i + 1][1] : q < n - 1 ? satb[q + 1][vi] : null);
        const rubs = rubsAgainstLeaps(notes, done.map((w) => out[w])) || notes.some((x, i) => i > 0 && !(STEPS(x[1] - notes[i - 1][1]) && nextOf(i) !== null && STEPS(nextOf(i) - x[1])) &&
                                          dissonantAgainst(x, others.map((w) => out[w])));
        if (rubs && !(leapDissonance > 0)) continue;
        const trial = [...line, ...notes, ...(q < n - 1 ? [[q + 1, satb[q + 1][vi], 1]] : [])];
        if (others.some((w) => parallels(trial, out[w], q, q + 1) !== null)) continue;
        // (eighths moving with a voice already written, into the same off-beat eighth: in 3rds or 6ths, or contrary)
        let tg = 0;
        if (together && (together.parallel || together.contrary)) notes.forEach((x, i) => {
          if (i === 0 || Math.abs(x[0] - Math.round(x[0])) < EPS || x[1] === notes[i - 1][1]) return;
          const da = Math.sign(x[1] - notes[i - 1][1]);
          for (const w of done) { const L = out[w], j = L.findIndex((y) => Math.abs(y[0] - x[0]) < EPS); if (j <= 0 || L[j][1] === L[j - 1][1]) continue;
            const db = Math.sign(L[j][1] - L[j - 1][1]);
            if (da === db && [3, 4, 8, 9].includes(mod(Math.abs(x[1] - L[j][1]), 12))) tg += together.parallel || 0; else if (da === -db) tg += together.contrary || 0; }
        });
        // (an inner voice's added note against the bass sounding with it — a 2nd, 7th, tritone or 4th: Bach's are so a fifth
        // of the time, by step mostly; each such note weighs bassRub)
        let br = 0;
        if (bassRub !== 1 && v !== "bass" && out.bass) notes.forEach((x, i) => { if (i === 0) return; const b = soundingAt(out.bass, x[0]); if (b === null) return;
          const iv = mod(x[1] - b, 12); if ([1, 2, 5, 6, 10, 11].includes(iv)) br++; });
        cands.push({ f, notes, w: Math.pow(c, 1 / T) * (rubs ? leapDissonance : 1) * Math.exp(tg) * Math.pow(bassRub, br), w0: Math.pow(c, 1 / T) });
      }
      // (what the rubbing figures lose goes to the other figures, not to the quarter kept whole: Bach diminishes as
      // often, only elsewhere — up to the figures' own weight)
      { const fs = cands.filter((x) => x.f !== "-"), a = fs.reduce((u, x) => u + x.w0, 0), b = fs.reduce((u, x) => u + x.w, 0);
        if (b > 0 && a > b) { const k = Math.min(a / b, reshare); for (const x of fs) x.w *= k; } }
      if (S) {
        const L = score[v], bf = bachFigure(L, q, frame, K);
        if (bf !== null && q < n - 1) { const tot = cands.reduce((u, x) => u + x.w, 0), me = cands.find((x) => x.f === bf); if (me && tot > 0) { S.nll -= Math.log(me.w / tot); S.hit++; } else S.miss++; }
        line.push(...L.filter(([on]) => on >= q - EPS && on < q + 1 - EPS).map((x) => [x[0], x[1], Math.min(x[2], q + 1 - x[0])]));
        figs[v].push(bf);
        continue;
      }
      // (nothing allowed: the quarter whole, as the frame has it)
      const pick = cands.length ? (() => { let u = r() * cands.reduce((a, x) => a + x.w, 0); for (const x of cands) { u -= x.w; if (u <= 0) return x; } return cands[cands.length - 1]; })()
                                : { f: "-", notes: [[q, frame, 1]] };
      // (a note the frame repeats, kept whole, tied over from the quarter before as often as Bach ties it there)
      const prev = line[line.length - 1], tieP = tables.ties && tables.ties[`${v}|${strong[q] ? "strong" : "weak"}`];
      if (pick.f === "-" && q > 0 && prev && prev[1] === frame && Math.abs(prev[0] + prev[2] - q) < EPS && tieP && r() < tieP.tied / (tieP.tied + tieP.struck)) {
        prev[2] += 1; figs[v].push("tie"); continue;
      }
      // (a suspension: the note before — sounding the eighth before at least — held over the beat for an eighth, onto this
      // quarter's note on the eighth after)
      if (suspend && pick.f === "-" && q > 0 && q < n - 1 && prev && Math.abs(prev[0] + prev[2] - q) < EPS && prev[0] <= q - 0.5 + EPS && prev[1] - frame >= 1 && prev[1] - frame <= 2) {
        const vb = `${v}|${strong[q] ? "strong" : "weak"}`, s = prev[1];
        const at = others.map((w) => [w, soundingAt(out[w], q)]).filter(([, m]) => m !== null);
        const dis = at.some(([w, m]) => { const iv = mod(Math.abs(s - m), 12); return [1, 2, 10, 11].includes(iv) || (iv === 5 && (w === "bass" ? s > m : v === "bass" && m > s)); });
        const doubled = at.some(([w, m]) => w !== "bass" && mod(m, 12) === mod(frame, 12));
        const notes = [[q, s, 0.5], [q + 0.5, frame, 0.5]], trial = [...line, ...notes, [q + 1, satb[q + 1][vi], 1]];
        if (dis && !doubled && !others.some((w) => parallels(trial, out[w], q, q + 1) !== null)) {
          SU.can[vb] = (SU.can[vb] || 0) + 1;
          if (r() < (suspend[vb] || 0)) {
            SU.did[vb] = (SU.did[vb] || 0) + 1;
            if (r() < (suspendTied[vb] ?? 0.5)) { prev[2] += 0.5; line.push([q + 0.5, frame, 0.5]); } else line.push(...notes);
            figs[v].push("sus"); continue;
          }
        }
      }
      line.push(...pick.notes);
      figs[v].push(pick.f);
    }
    out[v] = S ? score[v].map((x) => x.slice(0, 3)) : line;
  }
  return S ? { ...S, lines: out, figures: figs } : { lines: out, figures: figs, suspensions: SU };
}

/**
 * Whether the eighths around a quarter derive its note in a voice — the judge of a diminution, for a rule that reads
 * the quarters (#353: bach-4 at two levels). lines: {voice: [[onset, MIDI, length]]} (the chorale's `lines`, or
 * diminish's); q the quarter; voice; the note the quarter's frame has there (satb) — or derives(frame, lines, q,
 * voice), the frame's quarters first. → how the eighths explain it —
 * "resolved" (left by step within the quarter: a suspension or appoggiatura resolved on its eighth), "passing" (in
 * and out by step the same way), "neighbour" (in and out by step, back), "anticipation" (the next quarter's note,
 * reached by step), "held" (tied over, its next eighth by step) — or null where they do not.
 */
export function derives(lines, q, voice, note) {
  // (also as derives(frame, lines, t, voice): the frame's quarters (satb) first, the note read from them)
  if (Array.isArray(lines)) { const frame = lines; [lines, q, voice] = [q, voice, note]; note = frame[q][VOICES.indexOf(voice)]; }
  const L = lines[voice] || [], at = (t) => soundingAt(L, t);
  const before = at(q - 0.5 + EPS) ?? at(q - 0.25 + EPS), inside = L.filter(([on]) => on > q + EPS && on < q + 1 - EPS).map(([, m]) => m), after = at(q + 1);
  const first = at(q);
  if (first === null || first !== note) return null;
  // (left by step inside the quarter: resolved on its eighth)
  if (inside.length && STEPS(inside[0] - note)) {
    if (before !== null && STEPS(note - before) && Math.sign(note - before) === Math.sign(inside[0] - note)) return "passing";
    if (before !== null && STEPS(note - before)) return "neighbour";
    if (before === note) return "held";
    return "resolved";
  }
  if (!inside.length && after !== null && before !== null && STEPS(note - before) && STEPS(after - note)) return Math.sign(note - before) === Math.sign(after - note) ? "passing" : "neighbour";
  if (!inside.length && after === note && before !== null && STEPS(note - before)) return "anticipation";
  return null;
}

// SPDX-License-Identifier: MPL-2.0
// Kairotic · Study 79 · wavescape (discussion #554): the Fourier coefficients of what sounds, for every stretch of a
// piece at every length — a single segment at the bottom, the whole piece at the apex (Viaccoz, Harasim, Moss &
// Rohrmeier, "Wavescapes", Musicae Scientiae 2022). Pure logic, no drawing.
//
// The coefficients are @kairotic/theory's fourier box's (packages/theory/src/fourier.cljs), with its conventions:
// coefficient k of the weights w of the edo pitch classes is Σ w(p)·e^(2πi·kp/edo) / Σ w, so a single pitch class has
// magnitude 1; its phase in degrees is atan2(Σ w·sin, Σ w·cos), as the box sends it on its right outlet. A segment's
// sums add up, so a stretch's coefficient is the sum of its segments' (prefix sums): every cell in one pass.
//
// The theory is not in this file: a theory file (tonal.edn, for common-practice tonal music) says the pitch-class
// space, how notes weigh, how long a segment is, the coefficients to draw, how strong a magnitude is to look strong,
// and the prototypes (sets and their names) that name a phase: f5's phase near C major's diatonic set reads "C · Am".

export const TAU = 2 * Math.PI;
const mod = (a, n) => ((a % n) + n) % n;

/** A note's pitch class in the theory's space: round(midi · edo / 12) mod edo. */
export const pcOf = (midi, edo = 12) => mod(Math.round(midi * edo / 12), edo);

/** The problems of a theory file (read from EDN), [] when it can be drawn with. */
export function checkTheory(th) {
  const out = [];
  if (!th || typeof th !== "object") return ["the theory is not a map"];
  const edo = th.edo;
  if (!Number.isInteger(edo) || edo < 2) out.push(":edo is not a whole number of at least 2");
  if (!Array.isArray(th.names) || th.names.length !== edo) out.push(`:names does not name the ${edo} pitch classes`);
  if (!["duration", "onsets"].includes(th.weight)) out.push(":weight is neither :duration nor :onsets");
  const sg = th.segments || {};
  for (const k of ["beats", "seconds"]) if (!(sg[k] > 0)) out.push(`:segments :${k} is not a positive length`);
  if (!(Number.isInteger(sg.max) && sg.max >= 2)) out.push(":segments :max is not a whole number of at least 2");
  const sets = th.sets || {};
  for (const [n, s] of Object.entries(sets)) {
    if (s && Array.isArray(s.weights)) { if (s.weights.length !== edo || !s.weights.every((x) => typeof x === "number" && x >= 0)) out.push(`the set :${n}'s :weights are not ${edo} numbers of at least 0`); }
    else if (!Array.isArray(s) || !s.length || !s.every((p) => Number.isInteger(p) && p >= 0 && p < edo)) out.push(`the set :${n} is neither a vector of pitch classes 0–${edo - 1} nor {:weights […]}`);
  }
  if (!Array.isArray(th.show) || !th.show.length) out.push(":show names no coefficient");
  for (const k of th.show || []) {
    const c = (th.coefficients || {})[k];
    if (!Number.isInteger(k) || k < 1 || k > Math.floor(edo / 2)) { out.push(`:show has ${k}, not a coefficient 1–${Math.floor(edo / 2)}`); continue; }
    if (!c) { out.push(`:coefficients has nothing for ${k}`); continue; }
    if (!c.label) out.push(`coefficient ${k} has no :label`);
    if (c.tolerance != null && !(c.tolerance >= 0)) out.push(`coefficient ${k}'s :tolerance is not a number of degrees`);
    if (!(Array.isArray(c.strength) && c.strength.length === 2 && c.strength[0] < c.strength[1])) out.push(`coefficient ${k}'s :strength is not [low high]`);
    for (const p of c.prototypes || []) {
      if (!sets[p.set]) out.push(`coefficient ${k}: a prototype's set :${p.set} is not in :sets`);
      if (typeof p.name !== "string") out.push(`coefficient ${k}: a prototype of :${p.set} has no :name`);
    }
  }
  return out;
}

/** The [Σ w·cos, Σ w·sin] of coefficient k of a weight vector (not divided by the total). */
export function sums(w, k) {
  const edo = w.length;
  let re = 0, im = 0;
  for (let p = 0; p < edo; p++) if (w[p]) { re += w[p] * Math.cos(TAU * k * p / edo); im += w[p] * Math.sin(TAU * k * p / edo); }
  return [re, im];
}

/** Coefficient k of a weight vector as {mag, phase} (phase in degrees, −180…180; 0 when nothing sounds). */
export function coefficient(w, k) {
  const tot = w.reduce((a, b) => a + b, 0);
  if (!(tot > 0)) return { mag: 0, phase: 0 };
  const [re, im] = sums(w, k);
  return { mag: Math.hypot(re, im) / tot, phase: Math.atan2(im, re) * 180 / Math.PI };
}

/** The weights of a set of pitch classes (each 1). */
export const weightsOf = (set, edo = 12) => { const w = new Array(edo).fill(0); for (const p of set) w[mod(p, edo)] += 1; return w; };

/** A name template: {t} the transposition's name, {t+n} the name n classes above it. */
const fill = (tpl, t, names) => tpl.replace(/\{t(?:\+(\d+))?\}/g, (_, n) => names[mod(t + Number(n || 0), names.length)]);

/** A set of the theory as weights over the pitch classes, transposed by t: pitch classes (each 1), or {:weights […]} (a key profile). */
export function setWeights(set, t, edo) {
  const w = new Array(edo).fill(0);
  if (set && Array.isArray(set.weights)) set.weights.forEach((x, p) => { w[mod(p + t, edo)] = x; });
  else for (const p of set) w[mod(p + t, edo)] += 1;
  return w;
}

/**
 * Coefficient k's prototypes: every transposition of each of its sets, one per distinct set (the four diminished
 * sevenths that are one set: the first named), each {name, weights, mag, phase}.
 */
export function prototypes(th, k) {
  const c = th.coefficients[k], edo = th.edo, seen = new Set(), out = [];
  for (const p of c.prototypes || []) {
    for (let t = 0; t < edo; t++) {
      const w = setWeights(th.sets[p.set], t, edo), key = w.join(" ");
      if (seen.has(key)) continue;
      seen.add(key);
      out.push({ name: fill(p.name, t, th.names), weights: w, ...coefficient(w, k) });
    }
  }
  return out;
}

/** The distance between two phases, in degrees (0…180). */
export const apart = (a, b) => { const d = mod(a - b, 360); return Math.min(d, 360 - d); };

/** The prototypes nearest a phase: all within tol degrees of the nearest, nearest first; and how far it is. */
export function nearest(protos, phase, tol = 1) {
  if (!protos.length) return { names: [], off: null };
  const d = protos.map((p) => [apart(p.phase, phase), p]).sort((a, b) => a[0] - b[0]);
  const best = d[0][0];
  return { names: d.filter(([x]) => x - best <= tol).map(([, p]) => p.name), off: best };
}

/** What a phase of coefficient k is called: its nearest prototypes, within the coefficient's :tolerance. */
export const reading = (th, k, protos, phase) => nearest(protos, phase, th.coefficients[k].tolerance ?? 1);

/** The prototypes grouped by phase (those at one phase together), to label a hue ring. */
export function ring(protos, tol = 0.5) {
  const groups = [];
  for (const p of [...protos].sort((a, b) => a.phase - b.phase)) {
    const g = groups.find((x) => apart(x.phase, p.phase) <= tol);
    if (g) g.names.push(p.name); else groups.push({ phase: p.phase, names: [p.name] });
  }
  return groups;
}

/**
 * The notes ({t, dur, midi}) cut into segments: {unit, n, t0, w} — w the weights of the pitch classes in each
 * segment. The segment is the theory's unit (:beats or :seconds, by the notes' time), made longer by whole units when
 * the piece would need more than :max of them (a wavescape of n segments has n(n+1)/2 cells).
 */
export function segment(notes, th, time = "beats") {
  const edo = th.edo, base = th.segments[time], max = th.segments.max;
  const real = notes.filter((n) => n.dur > 0 && Number.isFinite(n.midi));
  if (!real.length) return { unit: base, n: 0, t0: 0, w: [] };
  const t0 = Math.min(...real.map((n) => n.t)), t1 = Math.max(...real.map((n) => n.t + n.dur));
  const unit = base * Math.max(1, Math.ceil((t1 - t0) / base / max));
  const n = Math.max(1, Math.ceil((t1 - t0) / unit - 1e-9));
  const w = Array.from({ length: n }, () => new Array(edo).fill(0));
  for (const note of real) {
    const p = pcOf(note.midi, edo), a = note.t - t0, b = a + note.dur;
    if (th.weight === "onsets") { w[Math.min(n - 1, Math.floor(a / unit + 1e-9))][p] += 1; continue; }
    for (let i = Math.max(0, Math.floor(a / unit)); i < n && i * unit < b; i++) {
      const o = Math.min(b, (i + 1) * unit) - Math.max(a, i * unit);
      if (o > 1e-9) w[i][p] += o;
    }
  }
  return { unit, n, t0, w };
}

/**
 * The wavescape of coefficient k over the segments: cells[r][i], the stretch of r + 1 segments from segment i
 * (r = 0 the bottom row, r = n − 1 the apex), each {mag, phase, tot}.
 */
export function wavescape(seg, k) {
  const { n, w } = seg;
  const pre = [[0, 0, 0]];                         // prefix sums of [Σ w·cos, Σ w·sin, Σ w]
  for (let i = 0; i < n; i++) {
    const [re, im] = sums(w[i], k), tot = w[i].reduce((a, b) => a + b, 0), q = pre[i];
    pre.push([q[0] + re, q[1] + im, q[2] + tot]);
  }
  const cells = [];
  for (let r = 0; r < n; r++) {
    const row = [];
    for (let i = 0; i + r < n; i++) {
      const a = pre[i], b = pre[i + r + 1], re = b[0] - a[0], im = b[1] - a[1], tot = b[2] - a[2];
      row.push(tot > 1e-9 ? { mag: Math.hypot(re, im) / tot, phase: Math.atan2(im, re) * 180 / Math.PI, tot } : { mag: 0, phase: 0, tot: 0 });
    }
    cells.push(row);
  }
  return cells;
}

/** How strong a magnitude looks (0…1), by the coefficient's :strength [low high]. */
export const strength = (mag, [lo, hi]) => Math.max(0, Math.min(1, (mag - lo) / (hi - lo)));

/** [r, g, b] (0–255) of a hue (degrees) at saturation s and lightness l (0…1). */
export function hsl(h, s, l) {
  h = mod(h, 360) / 360;
  const f = (n) => { const k = mod(n + h * 12, 12), a = s * Math.min(l, 1 - l); return l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)); };
  return [f(0), f(8), f(4)].map((x) => Math.round(x * 255));
}

/**
 * A cell's colour: the hue its phase (plus the theory's :hue :zero), mixed from the paper colour to full colour by how
 * strong its magnitude is. paper: [r, g, b]; light: the lightness of full colour (lower on light paper).
 */
export function colour(cell, th, k, paper = [248, 249, 251], light = 0.47) {
  if (!cell.tot) return paper;
  const s = strength(cell.mag, th.coefficients[k].strength), full = hsl(cell.phase + ((th.hue && th.hue.zero) || 0), 0.78, light);
  return paper.map((p, j) => Math.round(p + (full[j] - p) * s));
}

/** A Bach chorale of the corpus (studies/_shared/chorales/phrases.json) as notes {t, dur, midi} in quarters, its phrases one after another. */
export function chorale(phrases, number) {
  const ps = phrases.filter((p) => p.chorale === number);
  const notes = [];
  let at = 0;
  for (const p of ps) {
    for (const voice of Object.values(p.lines)) for (const [on, midi, dur] of voice) notes.push({ t: at + on, dur, midi });
    at += p.satb.length;
  }
  return { notes, title: ps[0] && ps[0].title, bwv: ps[0] && ps[0].bwv, key: ps[0] && ps[0].key };
}

/** Chords one after another (each [midi…] for dur beats) as notes. */
export const chords = (list, dur = 1) => list.flatMap((c, i) => c.map((midi) => ({ t: i * dur, dur, midi })));

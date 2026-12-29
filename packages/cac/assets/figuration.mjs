// SPDX-License-Identifier: MPL-2.0
// Kairotic · @kairotic/cac · figuration: the notes between the principal ones, in one to four voices over a figured bass
// (discussion #323). cac figuration asks it, off the page's thread (assets/aside.mjs).
//
// The engine is Study 94's (elaboration.mjs, bundled from it; discussions #731, #353): who moves on each quarter is
// settled first (its counts of Bach's chorales), then what each plays (Study 93's figures), every voice hearing the
// others; the principal notes and the chords stay. This module reads a tree's voices as that engine wants them, a
// principal note a unit, and writes its answer back on their notes.
//
//   figure(spec)              the voices figured at a level: who moves, what each plays, and what is to be warned of
//   levels(spec)              how much each level moves, for the box's rows
//   choices(spec, voice, u)   what a voice can carry on a unit, and what a rule refuses, with why
//
// With spec.manner "motive" the voices under the melody move with its own motives instead (Study 97's engine, motive.mjs, bundled from it;
// discussion #342): figure and choices answer in the same form, later (a promise), and there are no levels. Then spec has too: kind ("varied",
// "airy", "running"), motives (the places of those at work; the first four), seed (another drawing).
//
// spec: {voices ([{name, notes: [{t, dur, midi, name, fig, key}]}], from the top down, the bass last), key, unit (beats,
// 1), bar (beats, 4), level (0…5, or one a measure), sharing (an id), hold ([names]: voices that keep their notes), fixed
// ({"bass:3": "moves" | "holds" | a figure's id}, units from 0), end (the last beat)}. What comes back is plain data.
import { sharing as S, kinds, fromRules } from "./elaboration.mjs";

const { parseKey, guessKey, keyOf } = await fromRules("tonal.mjs");
const mod = (a, b) => ((a % b) + b) % b;
const EPS = 1e-6, STYLE = "style/chorale-bass-1";

/** The levels and the sharings, as the engine has them: the names and whys the box says. */
export const LEVELS = S.levels.map(({ level, name, why }) => ({ level, name, why }));
export const SHARINGS = S.sharings.map(({ id, name, why }) => ({ id: id.replace("sharing/", ""), name, why }));

// ───────── the chord over each unit ─────────

/** A figure as the engine's tables name it, whatever is written: "6" and "6/3", "(5)/3", "6/5/3", "4/3", accidentals too. */
export function plainFigure(fig) {
  const n = new Set((String(fig).match(/\d/g) || []).map(Number)), has = (...xs) => xs.every((x) => n.has(x));
  if (has(7)) return has(4) ? "7/4" : "7";
  if (has(6, 5)) return "6/5";
  if (has(4, 3) && !has(5)) return "6/4/3";
  if (has(2)) return has(5) ? "5/2" : "4/2";
  if (has(6, 4)) return "6/4";
  if (has(6)) return "6/3";
  return has(4) ? "5/4" : "5/3";
}
const ROLES = [["5/3", "7"], ["6/3", "6/5"], ["6/4", "6/4/3"], [null, "4/2"]];   // the bass as root, 3rd, 5th, 7th
const NAMES = ["C", "C#", "D", "Eb", "E", "F", "F#", "G", "Ab", "A", "Bb", "B"];
/** The chord a figure asks over a bass, as {root, kind}: of those that have its intervals, the one the voices sound and,
 *  where they do not say, the key's (in minor, with its leading tone over ⑤ and ⑦). null where it is no such chord (a 5/4). */
export function chordOver(bass, figure, sounding, key) {
  const K = keyOf(key), tonic = mod(K.midi(0, 0), 12), minor = key.mode === "minor";
  const scale = new Set([0, 1, 2, 3, 4, 5, 6].map((d) => mod(K.midi(d, 0), 12))), lead = mod(tonic + 11, 12);
  let best = null;
  for (const [kind, ivs] of Object.entries(kinds)) for (let i = 0; i < ivs.length; i++) {
    if ((ROLES[i] || [])[ivs.length - 3] !== figure) continue;
    const root = mod(bass - ivs[i], 12), pcs = ivs.map((x) => mod(root + x, 12)), dominant = minor && (root === mod(tonic + 7, 12) || root === lead);
    const inKey = pcs.filter((p) => (dominant ? (scale.has(p) && p !== mod(tonic + 10, 12)) || p === lead : scale.has(p))).length / pcs.length;
    const score = 2 * sounding.filter((p) => pcs.includes(p)).length + inKey - (kind === "+" || kind === "°7" ? 0.1 : 0);
    if (!best || score > best.score + EPS) best = { root: NAMES[root], kind, score };
  }
  return best && { root: best.root, kind: best.kind };
}

// ───────── a tree's voices, as the engine reads them ─────────

const keyText = (k) => `${k.tonic} ${k.mode}`;
function readKey(text, midis) {
  const k = parseKey(text) || guessKey(midis), minor = /^(minor|dorian|phrygian|aeolian|locrian)$/.test(k.mode);
  return { tonic: k.tonic.replace("♯", "#").replace("♭", "b"), mode: minor ? "minor" : "major" };
}
const rolesOf = (n) => ["soprano", ...["alto", "tenor"].slice(0, n - 2), "bass"];

let last = null;
/** The voices a unit at a time: {roles, names, n, midis, own, silent, phrase, line, key, still, bars}. Throws, in words, what
 *  it cannot read. */
function read(spec) {
  const id = JSON.stringify([spec.voices, spec.key, spec.unit, spec.bar]);
  if (last && last.id === id) return last;
  const u = spec.unit || 1, bar = Math.max(1, Math.round((spec.bar || 4) / u)), vs = spec.voices;
  if (vs.length < 2) throw new Error("a melody and a bass at least: two voices");
  if (vs.length > 4) throw new Error(`${vs.length} voices: four at most`);
  const bass = vs.at(-1).notes, end = Math.max(...vs.map((v) => v.notes.at(-1).t + v.notes.at(-1).dur));
  if (!bass.some((x) => x.fig)) throw new Error("the bass has no figures: cac bass, cac inner and cac partimento write them");
  const n = Math.max(1, Math.ceil(end / u - EPS)), roles = rolesOf(vs.length);
  if (n < 2) throw new Error("two notes at least: a note goes to the next");
  const sounding = (ns, t) => ns.findIndex((x) => x.t <= t + EPS && x.t + x.dur > t + EPS);
  const at = vs.map((v) => Array.from({ length: n }, (_, i) => sounding(v.notes, i * u)));
  // (where a voice rests, the engine is told so, and given the note before, or the first)
  const heard = vs.map((v, k) => at[k].map((j, i) => v.notes[j >= 0 ? j : Math.max(0, v.notes.findLastIndex((x) => x.t < i * u + EPS))]));
  // (a note that ends inside a unit, a silence after it, is not figured: the silence stays)
  const own = {}, silent = [], broken = [];
  vs.forEach((v, k) => at[k].forEach((j, i) => {
    if (j < 0) silent.push(`${roles[k]}:${i}`);
    else if (i < n - 1) { const inside = v.notes.filter((x) => x.t > i * u + EPS && x.t < (i + 1) * u - EPS); if (inside.length) own[`${roles[k]}:${i}`] = inside.map((x) => ({ at: x.t / u - i, midi: x.midi }));
      else if (v.notes[j].t + v.notes[j].dur < (i + 1) * u - EPS) broken.push(`${roles[k]}:${i}`); }
  }));
  const key = readKey(spec.key, vs.flatMap((v) => v.notes.map((x) => x.midi))), low = heard.at(-1);
  const figs = low.map((x, i) => x.fig || null), missing = figs.findIndex((f, i) => !f && at.at(-1)[i] >= 0);
  if (missing >= 0) throw new Error(`the bass's ${low[missing].name || "note"} at beat ${+(missing * u + 1).toFixed(3)} has no figure`);
  const figures = figs.map((f) => (f ? plainFigure(f) : "5/3")), keys = low.map((x) => (x.key ? readKey(x.key, []) : key));
  const chords = figures.map((f, i) => chordOver(mod(low[i].midi, 12), f, heard.slice(0, -1).filter((_, k) => at[k][i] >= 0).map((h) => mod(h[i].midi, 12)), keys[i]));
  // (the last note of the melody and of the bass, once both have come, is not moved)
  const still = Math.ceil(Math.max(vs[0].notes.at(-1).t, bass.at(-1).t) / u - EPS);
  return (last = { id, u, bar, n, roles, names: vs.map((v) => v.name), voices: vs, at, own, silent, broken, key, still,
                   strong: Array.from({ length: n }, (_, i) => (bar >= 4 && bar % 2 === 0 ? i % (bar / 2) === 0 : bar === 1 ? i % 2 === 0 : i % bar === 0)),
                   inner: heard.slice(1, -1).map((h) => h.map((x) => x.midi)),
                   phrase: { soprano: heard[0].map((x) => x.midi) }, line: { bass: low.map((x) => x.midi), figures, chords, keys: keys.map(keyText) } });
}

/** The engine's options: what is fixed by name, by role; the voices that hold, and the last note, unless a unit of theirs
 *  is fixed otherwise. */
function asked(P, spec, more) {
  const fixed = {}, role = (name) => P.roles[P.names.indexOf(name)];
  P.names.forEach((nm, k) => { for (let i = 0; i < P.n - 1; i++) if (i >= P.still || (spec.hold || []).includes(nm)) fixed[`${P.roles[k]}:${i}`] = "holds"; });
  for (const [at, x] of Object.entries(spec.fixed || {})) { const j = at.lastIndexOf(":"), r = role(at.slice(0, j)); if (r) fixed[r + at.slice(j)] = x; }
  for (const x of P.broken) fixed[x] = "holds";
  const lv = Array.isArray(spec.level) ? Array.from({ length: P.n - 1 }, (_, i) => spec.level[Math.min(spec.level.length - 1, Math.floor(i / P.bar))]) : spec.level ?? 2;
  return { style: STYLE, sharing: "sharing/" + (spec.sharing || "chorales"), inner: P.inner, own: P.own, silent: P.silent, count: false, fixed, level: lv, ...more };
}
const run = (what, P, spec, more) => S[what]({ ...P.phrase, strong: P.strong }, P.line, P.key, asked(P, spec, more));
// a figure in words: "figure/skip+third-up/Q" → "skip, third up"
const said = (id) => id.replace("figure/", "").replace(/\/\w+$/, "").replace(/\+/g, ", ").replace(/-/g, " ");
const RHYTHMS = { H: "", Q: "even", DQ: "dotted", QE: "a long and two short" };

// ───────── the answer, on the notes given ─────────

/** A voice's notes with its figures in them: [{i (the note given it is, or comes from), first (it begins that note), t, dur,
 *  midi, name (of a note added), added (the figure it belongs to)}]. A principal note held into a unit that moves is one
 *  note until the figure leaves it; what follows the figure is struck again. */
function written(P, k, voice, u) {
  const out = [], notes = P.voices[k].notes, moves = (i) => voice.notes.some((x) => x.t0 === i && x.added);
  notes.forEach((x, i) => {
    let t = x.t, open = null;
    const stop = x.t + x.dur, put = (o) => { if (o.dur > EPS) out.push(o); };
    open = { i, first: true, t, midi: x.midi };
    for (let j = Math.ceil(x.t / u - EPS); j * u < stop - EPS; j++) {
      if (!moves(j) || P.at[k][j] !== i) continue;
      // (after another figure the principal note is struck again; else it goes on)
      if (open.t === undefined) open = { i, first: false, t: j * u, midi: x.midi };
      for (const y of voice.notes.filter((y) => y.t0 === j && y.t > j + EPS)) {
        if (open.t !== undefined) { put({ ...open, dur: y.t * u - open.t }); open = { i }; }
        put({ i, first: false, t: y.t * u, dur: y.d * u, midi: y.midi, name: spelt(P, j, y.midi), added: said(voice.chosen[j]) });
      }
      t = (j + 1) * u;
      if (t < stop - EPS && !(moves(j + 1) && (j + 1) * u < stop - EPS)) open = { i, first: false, t, midi: x.midi };
    }
    if (open.t !== undefined && stop > open.t + EPS) put({ ...open, dur: stop - open.t });
  });
  return out;
}
/** A note's name on a unit, as the key there spells it, written as a tree writes it ("f#4"). */
function spelt(P, i, midi) {
  const key = parseKey(P.line.keys[i]), full = keyOf(key), d = [];
  for (const r of [0, 1, -1]) for (let x = 0; x < 7; x++) if (mod(full.midi(x, r) - midi, 12) === 0) d.push([x, r]);
  // (the scale's note, else a raised one, else a lowered one)
  const [x, r] = d[0], letters = full.name(x, r).replace("♯", "#").replace("♭", "b").replace("𝄪", "##").replace("𝄫", "bb").replace(/-?\d+$/, "");
  const l = letters[0].toLowerCase() + letters.slice(1), alter = [...l.slice(1)].reduce((a, c) => a + (c === "#" ? 1 : -1), 0);
  return l + (Math.floor((midi - alter) / 12) - 1);
}

const perQuarter = (q) => +(q.sets.reduce((s, x) => s + bits(x), 0) / q.sets.length).toFixed(2);
const bits = (x) => { let c = 0; for (; x; x >>= 1) c += x & 1; return c; };

/** The voices figured: {key, level, names, n, bar, sets (who moves on each unit but the last, a bit a voice from the top), moving
 *  (voices a unit), who ([[bool a unit] a voice]), given ([[bool] …]: the units with notes of their own, or silent: not to be
 *  figured), chosen ([[a figure's id] …]), voices ([{name, notes}], written's), warnings ([{unit, rule, why}])}. */
export function figure(spec) {
  const P = read(spec), q = run("shared", P, spec);
  const rested = new Set([...P.silent, ...P.broken, ...Object.keys(P.own)]);
  return { key: keyText(P.key), level: spec.level ?? 2, names: P.names, n: P.n, bar: P.bar, still: P.still, sets: [...q.sets], moving: perQuarter(q),
           who: q.voices.map((v) => [...v.moving].map(Boolean)), chosen: q.voices.map((v) => [...v.chosen]),
           given: P.roles.map((r) => Array.from({ length: P.n - 1 }, (_, i) => rested.has(`${r}:${i}`))),
           voices: q.voices.map((v, k) => ({ name: P.names[k], notes: written(P, k, v, P.u) })),
           warnings: q.warnings.map((w) => ({ unit: w.t, rule: w.rule, why: inNames(P, w.why) })) };
}
// a rule's why with the voices as the tree names them
const inNames = (P, why) => P.roles.reduce((s, r, k) => (r === P.names[k] ? s : s.replace(new RegExp(`\\b${r}\\b`, "g"), `\u0001${k}\u0002`)), String(why)).replace(/\u0001(\d)\u0002/g, (_, k) => P.names[k]);

/** Each level over these voices: [{level, name, why, moving (voices a unit), per ([how many move on each unit])}]. */
export function levels(spec) {
  const P = read(spec);
  return LEVELS.map((l) => { const q = run("shared", P, { ...spec, level: l.level }); return { ...l, moving: perQuarter(q), per: q.sets.map(bits) }; });
}

/** What a voice (by its name) can carry on a unit: {words (its way to the next note), rate (how often Bach's voice moves there),
 *  now (what it plays), rows ([{id, notes (names), said, rhythm, cost, why, no (why a rule refuses it, with the voices as they are)}],
 *  what can be played first, the likeliest first)}. */
export function choices(spec, voice, unit) {
  const P = read(spec), k = P.names.indexOf(voice);
  if (k < 0 || !(unit >= 0 && unit < P.n - 1)) return null;
  const here = run("options", P, spec)[k].quarters[unit], q = run("shared", P, spec);
  const rows = here.figures.map((o) => ({ id: o.id, notes: o.midis.map((m) => spelt(P, unit, m)), said: said(o.id), rhythm: RHYTHMS[o.id.split("/").at(-1)] || "", cost: +o.cost.toFixed(1), why: o.why,
                                          ...(o.refused || o.against ? { no: inNames(P, (o.refused || o.against).why) } : {}) }));
  return { voice, unit, words: here.rate.words, rate: +here.rate.p.toFixed(2), now: q.voices[k].chosen[unit],
           rows: rows.sort((a, b) => !!a.no - !!b.no || a.cost - b.cost) };
}

// ───────── the melody's own motives (Study 97) ─────────

const PLACES = { 2: [0, 3], 3: [0, 1, 3], 4: [0, 1, 2, 3] };   // which of the engine's voices each is: soprano, alto, tenor, bass
const pcOf = (name) => NAMES.indexOf(name);
const fifthsName = (f, midi) => { const alter = Math.floor((f + 1) / 7), l = "fcgdaeb"[mod(f + 1, 7)]; return l + (alter < 0 ? "b" : "#").repeat(Math.abs(alter)) + (Math.floor((midi - alter) / 12) - 1); };
const kindSaid = { same: "", turned: ", upside down", near: ", with one move turned" };
const saidOf = (f) => (f.kind === "free" ? "a free link" : `motive ${f.motive + 1}${kindSaid[f.kind] || ""}`);
const ownId = (f) => f.id.split("+")[0], short = (k) => k.tonic + (k.mode === "minor" ? "m" : "");
let engine = null, kept = null;

const FIFTHS = ["F", "C", "G", "D", "A", "E", "B"], SCALE = { major: [0, 2, 4, 5, 7, 9, 11], minor: [0, 2, 3, 5, 7, 8, 10] };
const fifthOf = (t) => FIFTHS.indexOf(t[0]) + 7 * [...t.slice(1)].reduce((a, c) => a + (c === "#" ? 1 : -1), 0);
const byFifth = (f) => { const n = Math.floor(f / 7); return FIFTHS[mod(f, 7)] + (n < 0 ? "b".repeat(-n) : "#".repeat(n)); };
const scaleOf = (k) => SCALE[k.mode].map((x) => mod(x + 7 * (fifthOf(k.tonic) - 1), 12));
/** The key whose notes the figures of each unit take. A tree's :local is written so that a figure needs no accidental: where
 *  it is one unit's alone, it says how its chord is read, not that the music has gone there; its figures then take the key
 *  nearest to the melody's that has the chord (over d f a c in C minor, eb and not e). Two units or more in it have gone there. */
function heardIn(P) {
  const ks = P.line.keys, home = P.key, first = scaleOf(home);
  return ks.map((text, i) => {
    const c = P.line.chords[i], local = readKey(text, []);
    if (!c || !kinds[c.kind] || text === keyText(home) || text === ks[i - 1] || text === ks[i + 1]) return local;
    const root = pcOf(c.root), pcs = kinds[c.kind].map((x) => mod(root + x, 12));
    const has = (k) => { const t = mod(7 * (fifthOf(k.tonic) - 1), 12), r = mod(root - t, 12), scale = scaleOf(k), lead = k.mode === "minor" && (r === 7 || r === 11);
      return pcs.every((p) => (lead && mod(p - t, 12) >= 10 ? mod(p - t, 12) === 11 : scale.includes(p))); };
    const far = (k) => { const scale = scaleOf(k); return first.filter((p) => !scale.includes(p)).length; };
    const near = [0, 1, -1, 2, -2, 3, -3, 4, -4, 5, -5, 6].flatMap((d) => ["major", "minor"].map((mode) => ({ tonic: byFifth(fifthOf(home.tonic) + d), mode })));
    return [local, ...near].filter(has).reduce((a, k) => (!a || far(k) < far(a) ? k : a), null) || local;
  });
}
/** The voices as Study 97 reads them, and what it had for them: every figure, and the last answer. */
async function motiveOf(spec) {
  engine = engine || (await import("./motive.mjs"));
  const P = read(spec);
  if (kept && kept.P === P) return kept;
  const keys = heardIn(P).map(short), beats = (ns) => ns.map((x) => ({ at: x.t / P.u, len: x.dur / P.u, midi: x.midi }));
  const r = engine.ready({ key: short(P.key), keys, chords: P.line.chords.map((c) => c && { root: pcOf(c.root), kind: c.kind }), voices: P.voices.map((v) => beats(v.notes)), still: P.still }, kinds, 4, null);
  return (kept = { P, r, stock: engine.stock(r), id: null, got: null });
}
// (a second voice with a shape of its own, all through the piece, is the countermotive: it is made from the beginning of a motive)
const counters = (f, g) => !!g && g === f.with && g.kind !== "free";
const PLAYED = (f, v) => [f, f.with].find((g) => g && g.voice === v && g.notes.length);
async function moved(spec) {
  const K = await motiveOf(spec), { P, r } = K, at = PLACES[P.names.length], asks = {}, ask = (i, k, x) => { if (k > 0 && i < P.n - 1) (asks[i] = asks[i] || {})[at[k]] = x; };
  P.names.forEach((nm, k) => { if ((spec.hold || []).includes(nm)) for (let i = 0; i < P.n - 1; i++) ask(i, k, "holds"); });
  for (const [where, x] of Object.entries(spec.fixed || {})) { const j = where.lastIndexOf(":"), k = P.names.indexOf(where.slice(0, j)); if (k > 0) ask(+where.slice(j + 1), k, x); }
  const used = (spec.motives || r.piece.motives.map((_, i) => i).slice(0, 4)).filter((i) => i < r.piece.motives.length);
  const id = JSON.stringify([asks, used, spec.kind]), how = { manner: spec.kind || "varied", motives: used, asks, stock: K.stock, seed: spec.seed || 1 };
  K.got = engine.moved(r, K.id === id ? { ...how, was: K.got } : how); K.id = id;
  return { ...K, at, used };
}
/** As `written`, from the engine's line: the notes given are the ones a figure starts from, and are struck again after it. */
function rewritten(P, k, line) {
  const out = [], notes = P.voices[k].notes, t = (x) => (x * P.u) / 2;
  for (const n of line) {
    if (n.midi == null) continue;
    const i = notes.findIndex((x) => x.t <= t(n.at) + EPS && x.t + x.dur > t(n.at) + EPS), had = out.at(-1), q = /beat-(\d+)/.exec(n.kind || ""), own = !q || Math.abs(n.at - 2 * q[1]) < EPS;
    if (own && n.tie && had && had.i === i) { had.dur = t(n.at + n.len) - had.t; continue; }
    out.push({ i, first: Math.abs(notes[i].t - t(n.at)) < EPS, t: t(n.at), dur: t(n.len), midi: n.midi, ...(own ? {} : { name: fifthsName(n.fifths, n.midi), added: n.said }) });
  }
  return out;
}
async function motiveFigure(spec) {
  const { P, r, got, at, used } = await moved(spec), F = got.filling, plays = (i, k) => PLAYED(F[i], at[k]), units = Array.from({ length: P.n - 1 }, (_, i) => i);
  const say = (line, k) => line.map((n) => { const q = /beat-(\d+)/.exec(n.kind || ""), f = q && plays(+q[1], k); return f ? { ...n, said: counters(F[+q[1]], f) ? "the countermotive" : saidOf(f) } : n; });
  const who = P.names.map((_, k) => units.map((i) => k > 0 && !!plays(i, k))), sets = units.map((i) => who.reduce((a, w, k) => a | (w[i] << k), 0));
  const rests = new Set([...P.silent, ...P.broken, ...Object.keys(P.own)]), warnings = got.missed.map(([unit, v]) => ({ unit, rule: "asked", why: `the ${P.names[at.indexOf(v)]} finds nothing for what is asked of it, beside the others` }));
  if (!r.piece.motives.length) warnings.push({ unit: 0, rule: "motive", why: "the melody never has three different notes in a row: it has no motive" });
  return { key: keyText(P.key), manner: "motive", names: P.names, n: P.n, bar: P.bar, still: P.still, sets, moving: +(sets.reduce((s, x) => s + bits(x), 0) / sets.length).toFixed(2), who,
           chosen: P.names.map((_, k) => units.map((i) => { const f = k > 0 && plays(i, k); return f ? ownId(f) : "holds"; })),
           given: P.roles.map((role, k) => units.map((i) => !k || rests.has(`${role}:${i}`))),
           voices: P.names.map((name, k) => ({ name, notes: rewritten(P, k, k ? say(got.lines[at[k]], k) : r.lines[0]) })),
           motives: r.piece.motives.map((m, i) => ({ notes: m.notes.map((x) => fifthsName(x.fifths, x.midi)), times: m.times, used: used.includes(i),
                                                     per: units.map((q) => P.names.filter((_, k) => k && plays(q, k)?.kind !== "free" && !counters(F[q], plays(q, k)) && plays(q, k)?.motive === i).length) })),
           counter: units.map((q) => P.names.filter((_, k) => k && counters(F[q], plays(q, k))).length),
           links: units.map((q) => P.names.filter((_, k) => k && plays(q, k)?.kind === "free").length), warnings };
}
async function motiveChoices(spec, voice, unit) {
  const { P, got, at } = await moved(spec), k = P.names.indexOf(voice);
  if (k < 1 || !(unit >= 0 && unit < P.n - 1)) return null;
  const ways = engine.ways(got.world, unit, at[k]), f = PLAYED(got.filling[unit], at[k]);
  return { voice, unit, words: null, rate: +ways.reduce((s, w) => s + w.share, 0).toFixed(2), now: f ? ownId(f) : "holds",
           rows: ways.map((w) => ({ id: w.id, notes: w.notes.map((n) => fifthsName(n.fifths, n.midi)), said: saidOf(w), rhythm: w.rhythm, cost: `${w.share < 0.01 ? "<1" : Math.round(100 * w.share)} %` })) };
}
const byMotive = (spec) => spec.manner === "motive";

export default { LEVELS, SHARINGS, plainFigure, chordOver, levels, figure: (spec) => (byMotive(spec) ? motiveFigure(spec) : figure(spec)),
                 choices: (spec, voice, unit) => (byMotive(spec) ? motiveChoices(spec, voice, unit) : choices(spec, voice, unit)) };

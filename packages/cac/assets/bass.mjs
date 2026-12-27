// SPDX-License-Identifier: MPL-2.0
// Kairotic · @kairotic/cac · bass: how a phrase may end, and the figured basses that lead there, from a melody alone
// (discussion #323). cac cadence and cac bass ask it, off the page's thread (assets/aside.mjs): a phrase takes seconds.
//
// The engine is Study 89's (elaboration.mjs, bundled from it; discussion #731), its steps 1 and 2 and nothing of its
// choosing: step 1 lists the cadences the melody admits, step 2 the basses inside one of them, from each of its
// origins (SOURCES). This module reads the phrase and the cadence asked for, writes each bass as a musician figures it,
// and says what each admits above it by asking the engines that would write it: cac inner's alto and tenor
// (inner.mjs), and a continuo (continuo.mjs).
//
// A melody is read a note a unit (a quarter), the notes between them as passing. Everything given back is plain data
// (it crosses from a Worker): names as the tree writes them ("f#3"), figures "6/5", keys "G major".
import { core, cadences as cad, bass as B, schemata, tables, fromRules } from "./elaboration.mjs";
import { inner } from "./inner.mjs";
import { continuo } from "./continuo.mjs";
import * as partimento from "./partimento.mjs";

const [rules, { parseKey, guessKey }] = await Promise.all([fromRules("rules.mjs"), fromRules("tonal.mjs")]);
const mod = (a, b) => ((a % b) + b) % b;
const STYLE = { weights: {}, off: [] };

/** The cadences by type, as the box says them. */
export const TYPES = {
  "authentic": "authentic", "authentic-6": "authentic, by step", "plagal": "plagal",
  "half": "half", "phrygian": "phrygian half", "deceptive": "deceptive",
};
/** Where a bass may come from, in the order they are asked for (the quickest first): the commonest ways under each note
 *  (the bridge, Study 63), a line note against note with the melody (Study 93), a schema of the partimenti, a figure of
 *  counterpoint against the melody, a prepared 7th. */
export const SOURCES = ["bridge", "skeleton", "schemata", "figures", "moulds"];

// ───────── keys and names ─────────

const LETTERS = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };
const pcOfName = (s) => mod([...s.slice(1)].reduce((p, x) => p + ("#♯".includes(x) ? 1 : "b♭".includes(x) ? -1 : 0), LETTERS[s[0].toLowerCase()]), 12);
const plain = (s) => s.replace(/♯/g, "#").replace(/♭/g, "b");
const pretty = (s) => s[0].toUpperCase() + s.slice(1).replace(/#/g, "♯").replace(/b/g, "♭");
// a key of the engine's ({name: "f#m", mode}) as the tree says it: "F# minor"
const keyName = (k) => { const n = plain(k.mode === "minor" ? k.name.replace(/m$/, "") : k.name); return `${n[0].toUpperCase()}${n.slice(1)} ${k.mode}`; };
/** The key as the engine reads it: it knows major and minor; a church mode is read as the one with its 3rd. */
function readKey(key, midis) {
  const said = parseKey(key), k = said || guessKey(midis);
  const minor = /^(minor|dorian|phrygian|aeolian|locrian)$/.test(k.mode), read = { tonic: k.tonic, mode: minor ? "minor" : "major" };
  return { read, text: `${plain(k.tonic)} ${read.mode}`, guessed: !said, ...(k.mode !== read.mode ? { mode: k.mode } : {}) };
}
// a note as a tree writes it: its letter, as the engine spells it, with the octave that makes it midi
const written = (letter, midi) => { const l = plain(letter).toLowerCase(), alter = [...l.slice(1)].reduce((a, x) => a + (x === "#" ? 1 : -1), 0); return l + (Math.floor((midi - alter) / 12) - 1); };

// ───────── the phrase ─────────

let last = null;
/** The phrase in the engine's hands, kept until another comes: spec {melody ([{midi, name} a unit]), strong ([bool a
 *  unit]), key, passage (true, a fragment: it may end open; false, a whole piece: it ends on its tonic)}. */
function open(spec) {
  const midis = spec.melody.map((n) => n.midi), passage = spec.passage !== false;
  const id = JSON.stringify([midis, spec.strong, spec.key || null, passage]);
  if (last && last.id === id) return last;
  if (midis.length < 4) throw new Error("a phrase of four notes at least, a chord a note");
  const place = { soprano: midis, strong: spec.strong }, key = readKey(spec.key, midis);
  const pr = cad.problem(key.read, [place], tables);
  Object.assign(pr.given, { passage, partimento, skeletons: schemata.skeletons(partimento) });
  const judged = core.solve(pr, STYLE, {}).trace[0];
  return (last = { id, place, key, given: pr.given, step: pr.steps[0], names: spec.melody.map((n) => n.name || null),
                   all: judged.alternatives, refused: judged.refused, lines: new Map() });
}
// a note of the melody in words, from its end (1: the last)
const sung = (P, back) => { const i = P.place.soprano.length - back, nm = P.names[i]; return pretty(nm ? nm.replace(/-?\d+$/, "") : ["c", "c#", "d", "eb", "e", "f", "f#", "g", "ab", "a", "bb", "b"][mod(P.place.soprano[i], 12)]); };

// ───────── the cadences ─────────

// a chord's figures from its label in the key: "vi6/5" → "6/5", "V" → "5/3", "V4–3" → "5/3" (what it comes to),
// "V7/V" → "7"
function figureOf(label) {
  if (!label || label === "–") return null;
  const f = label.replace(/\/[♭♯]?[ivIV]+$/, "").replace(/^[♭♯]?[ivIV]+[°ø+]?/, "").split("–").pop();
  return { "": "5/3", "3": "5/3", "6": "6/3", "4": "5/4" }[f] || f;
}
// the octaves a cadence is written in before there is a bass: near the middle of a bass, by small leaps, under the melody
function register(pcs, melody) {
  let best = { cost: Infinity };
  const go = (i, xs, cost) => {
    if (cost >= best.cost) return;
    if (i === pcs.length) { best = { xs, cost }; return; }
    for (let m = 36; m <= 60; m++) if (mod(m, 12) === pcs[i])
      go(i + 1, [...xs, m], cost + Math.abs(m - 48) / 4 + (i ? Math.abs(m - xs[i - 1]) / 3 : 0) + (m > melody[i] ? 100 : 0));
  };
  go(0, [], 0);
  return best.xs;
}
const claimsOf = (j) => [...j.costs].filter((x) => Math.abs(x.cost) > 0.005)
  .map((x) => ({ claim: x.rule, rule: x.rule, by: "engine", cost: +x.cost.toFixed(2), why: core.why_of(x.why) ?? null }));

/** A cadence as plain data: {id, type, label, key, hold (the units its last chord is held on), at (the unit it starts
 *  on), chords (["ii6/5" "V" "I"]), midis, names, figs, cost, claims, breaks (a rule it breaks: only one the musician
 *  wrote)}: its three basses, before there is a line. */
function told(P, j) {
  const c = j.cand, at = P.place.soprano.length - 3 - c.hold, chords = [...cad.figured_bass(c)];
  const midis = register(c.abs, P.place.soprano.slice(at, at + 3));
  return { id: c.id, type: c.type, label: TYPES[c.type], key: keyName(c.key), hold: c.hold, at, chords, midis,
           names: c.spelled.map((s, i) => written(s, midis[i])), figs: chords.map(figureOf), cost: +j.cost.toFixed(2), claims: claimsOf(j),
           ...(j.refused ? { breaks: core.why_of(j.refused.why) } : {}) };
}
const isKey = (P, key) => { const k = key ? readKey(key, []).read : P.key.read, pc = pcOfName(k.tonic); return (j) => j.cand.key.mode === k.mode && mod(7 * j.cand.key.tonic, 12) === pc; };

// why no cadence of a type fits: the note of the melody that prevents it
const FINALS = { major: { I: [0, 4, 7], V: [7, 11, 2], vi: [9, 0, 4] }, minor: { I: [0, 3, 7], V: [7, 11, 2], vi: [8, 0, 3] } };
function whyNot(P, type, key) {
  if (!TYPES[type]) return `no cadence is called ${type}: ${Object.keys(TYPES).join(", ")}`;
  const k = key ? readKey(key, []) : P.key, { mode } = k.read, article = /^[aeiou]/.test(TYPES[type]) ? "an" : "a";
  if (type === "phrygian" && mode !== "minor") return `a phrygian half cadence belongs to minor, and this is ${k.text}`;
  const final = { half: "V", phrygian: "V", deceptive: "vi" }[type] || "I", roman = mode === "minor" ? { I: "i", V: "V", vi: "VI" }[final] : final;
  if (!FINALS[mode][final].includes(mod(P.place.soprano.at(-1) - pcOfName(k.read.tonic), 12)))
    return `the melody's last note, ${sung(P, 1)}, is not in ${roman}, where ${article} ${TYPES[type]} cadence in ${k.text} ends`;
  const mine = P.refused.filter((j) => j.cand.type === type && j.cand.hold === 0 && isKey(P, key)(j));
  if (!mine.length) return `${k.text} is too far from ${P.key.text} for a phrase to end there`;
  const other = mine.find((j) => !/soprano/.test(j.refused.rule));
  return other ? core.why_of(other.refused.why) : `the note before the last, ${sung(P, 2)}, is in none of the chords ${article} ${TYPES[type]} cadence in ${k.text} has there`;
}

const distinct = (xs, id) => { const seen = new Set(); return xs.filter((x) => { const k = id(x); return !seen.has(k) && seen.add(k); }); };

/** The cadences the phrase admits. want: null, the cheapest of each type in the melody's key; {type, key}, the
 *  cheapest of one type, up to six ways. Gives {key, mode, guessed, rows (the first the one recommended), out (each
 *  type of the key's mode that does not fit, and why), why (no row: the note that prevents it), count (of all, in every key)}. */
export function cadences(spec, want = null) {
  const P = open(spec), home = P.all.filter(isKey(P, want && want.key)), head = { key: P.key.text, mode: P.key.mode || null, guessed: P.key.guessed, count: P.all.length };
  const rows = want && want.type
    ? distinct(home.filter((j) => j.cand.type === want.type), (j) => j.cand.abs.join() + cad.figured_bass(j.cand).join()).slice(0, 6)
    : distinct(home, (j) => j.cand.type);
  const out = want && want.type ? [] : Object.keys(TYPES).filter((type) => (type !== "phrygian" || P.key.read.mode === "minor") && !home.some((j) => j.cand.type === type)).map((type) => ({ type, label: TYPES[type], why: whyNot(P, type) }));
  if (rows.length) return { ...head, rows: rows.map((j) => told(P, j)), out };
  return { ...head, rows, out, why: want && want.type ? whyNot(P, want.type, want.key) : `no cadence in ${P.key.text} under this melody's last notes` };
}

/** The cadence asked for, as the engine has it: {id}, {type, key}, {notes ([{midi, fig} or null a unit]: a bass written
 *  by hand, its last notes)} or null, the one recommended. {j, pins ({unit: midi}, what may not move)} or {why}. */
function asked(P, want) {
  const n = P.place.soprano.length, given = (want && want.notes || []).slice(0, n), some = given.some(Boolean);
  const fits = (j) => { const at = n - 3 - j.cand.hold; return given.every((x, q) => !x || q < at || mod(x.midi, 12) === j.cand.abs[Math.min(q - at, 2)]); };
  // (one the box proposed: its notes say where it is, not in which octave)
  const mine = want && want.id && P.all.find((j) => j.cand.id === want.id);
  if (mine && fits(mine)) return { j: mine, pins: {} };
  if (some) {
    const pins = Object.fromEntries(given.flatMap((x, q) => (x ? [[q, x.midi]] : [])));
    // the plainest reading of what is written; one a rule of style refuses too, with the rule (the musician decides), but
    // not a chord the melody is no part of
    // (a figure written chooses among the readings of a bass)
    const read = (j) => { const at = n - 3 - j.cand.hold, f = cad.figured_bass(j.cand).map(figureOf); return given.reduce((k, x, q) => k + (x && x.fig && q >= at && f[Math.min(q - at, 2)] !== x.fig ? 1 : 0), 0); };
    const best = (js) => js.filter(fits).sort((a, b) => read(a) - read(b) || !isKey(P)(a) - !isKey(P)(b) || a.cost - b.cost)[0];
    const j = given[n - 1] ? best(P.all) || best(P.refused.filter((x) => !/soprano/.test(x.refused.rule))) : null;
    const names = given.slice(-3).filter(Boolean).map((x) => pretty((x.name || "").replace(/-?\d+$/, "") || "?")).join("–");
    return j ? { j, pins } : { why: given[n - 1] ? `no cadence is known that ends ${names} under this melody` : "the bass does not reach the end of the melody: its last notes are the cadence" };
  }
  const js = P.all.filter(isKey(P, want && want.key)), j = want && want.type ? js.find((x) => x.cand.type === want.type) : js[0] || P.all[0];
  return j ? { j, pins: {} } : { why: want && want.type ? whyNot(P, want.type, want.key) : "no cadence under this melody's last notes" };
}

// ───────── the basses ─────────

const KINDS = { "": [0, 4, 7], m: [0, 3, 7], "°": [0, 3, 6], "+": [0, 4, 8], 7: [0, 4, 7, 10], m7: [0, 3, 7, 10], maj7: [0, 4, 7, 11], "°7": [0, 3, 6, 9], "ø7": [0, 3, 6, 10] };
const SCALE = { major: [0, 2, 4, 5, 7, 9, 11], minor: [0, 2, 3, 5, 7, 8, 10] };
const TONICS = { major: ["C", "Db", "D", "Eb", "E", "F", "F#", "G", "Ab", "A", "Bb", "B"], minor: ["C", "C#", "D", "Eb", "E", "F", "F#", "G", "G#", "A", "Bb", "B"] };
// is a chord one of a key's? In minor, those of the dominant with its leading tone
function belongs(pcs, root, { tonic, mode }) {
  const rel = pcs.map((p) => mod(p - tonic, 12)), r = mod(root - tonic, 12), scale = SCALE[mode];
  if (mode === "minor" && (r === 7 || r === 11)) return rel.every((x) => x !== 10 && (scale.includes(x) || x === 11));
  return rel.every((x) => scale.includes(x));
}
/** The key a chord of a line is read in, so that its figures need no accidental (a tree's :local): the melody's, the
 *  line's there, that of the chord it goes to as its dominant, or any; null when none has it (its figures say it). */
function localKey(chord, next, home, there) {
  const kinds = KINDS[chord.kind];
  if (!kinds) return null;
  const root = pcOfName(chord.root), pcs = kinds.map((x) => root + x);
  const goal = next && KINDS[next.kind] ? { tonic: pcOfName(next.root), mode: KINDS[next.kind][1] === 3 ? "minor" : "major" } : null;
  const every = ["major", "minor"].flatMap((mode) => [5, 1, 0, 10, 8, 3, 7].map((d) => ({ tonic: mod(root + d, 12), mode })));
  return [home, there, goal, ...every].filter(Boolean).find((x) => belongs(pcs, root, x)) || null;
}
const readName = (s) => { const [tonic, mode] = s.split(" "); return { tonic: pcOfName(tonic), mode }; };

/** A line of the engine as a bass a musician reads: {id, midis, names, figs, keys (a unit's own key, null where it is
 *  the melody's), cost}. */
function row(P, line, pins) {
  const home = readName(P.key.text), n = line.bass.length, there = line.keys.map(readName);
  const locals = line.chords.map((c, t) => localKey(c, line.chords[t + 1], home, there[t]));
  return { id: line.names.join(" "), midis: [...line.bass], names: [...line.names],
           // (a figure the musician wrote stays; one a key of its own explains needs no accidental)
           figs: line.figures.map((f, t) => { const by = pins[t] && pins[t].fig; return by || (locals[t] ? line.chords[t].figure : plain(f)); }).map((f) => ({ 6: "6/3", 5: "5/3" }[f] || f)),
           keys: locals.map((k) => (k && (k.tonic !== home.tonic || k.mode !== home.mode) ? `${TONICS[k.mode][k.tonic]} ${k.mode}` : null)),
           units: n, cost: +line.cost.toFixed(2), loose: !!line.loose };
}

/** What a bass admits above it: {chorale (cac inner's alto and tenor), continuo (a keyboard's right hand)}, asked of the
 *  engines that write them. */
export function admits(P, r, { ms = 500 } = {}) {
  const soprano = P.place.soprano.map((midi, t) => ({ midi, name: P.names[t] || undefined, struck: true }));
  const bass = r.midis.map((midi, t) => ({ midi, name: r.names[t], units: 1, fig: r.figs[t], strong: [!!P.place.strong[t]], ...(r.keys[t] ? { key: r.keys[t] } : {}) }));
  const can = (f) => { try { return !!f(); } catch (e) { return false; } };
  return { chorale: can(() => inner(rules, { soprano, bass, key: P.key.text, want: 1, countMs: ms, searchMs: 2 * ms }).alternatives.some((a) => !a.warning)),
           continuo: can(() => continuo(rules, { soprano, bass, key: P.key.text, countMs: ms, searchMs: 2 * ms }).draw({ seed: 1 })) };
}

const WRITERS = { bridge: null, skeleton: "skeleton_lines", schemata: "schema_lines", figures: "figure_lines", moulds: "mould_lines" };
// what a line is called, by its origin ("schema · Monte Romanesca")
const NAMED = {
  bridge: () => "bridge", skeleton: (l) => (/counterpoint/.test(l.source) ? "counterpoint" : "partimento · Rule of the Octave"),
  schemata: (l) => `schema · ${l["source-name"]}`, figures: (l) => `figure · ${l["source-name"]}`, moulds: (l) => l["source-name"].replace(/^mould /, "mould · ").replace(" to ", " → "),
};

// the lines of one origin inside a cadence, cheapest first, the notes that may not move kept
function linesFrom(P, j, pins, source) {
  const id = JSON.stringify([j.cand.id, pins, source]);
  if (P.lines.has(id)) return P.lines.get(id);
  const c = j.cand, ctx = { given: P.given, fixed: { cadences: [c] }, chosen: [], index: 0, pinned: {}, place: P.place, style: STYLE }, held = Object.entries(pins);
  // (the bridge writes through the notes given; the others are asked whether they pass by them)
  const pl = held.length ? { allow: Object.fromEntries(held.map(([q, m]) => [q, (st) => st.b === m])), ok: () => true, why: "the commonest ways under each note, through the bass's notes given", at: 0, len: 0, shift: 0 } : null;
  const ls = source === "bridge" ? B.lines(P.step, ctx, P.place, c, pl) : B[WRITERS[source]](P.step, ctx, P.place, c);
  const kept = [...ls].filter((l) => held.every(([q, m]) => l.bass[q] === m)).sort((a, b) => a.cost - b.cost);
  P.lines.set(id, kept);
  return kept;
}
const apart = (a, b) => a.midis.filter((m, t) => m !== b.midis[t]).length;

/**
 * The basses of one origin (source: SOURCES') inside a cadence (want: asked's; null, the one recommended): {cadence, rows
 * ([{…row, source, label, why, chorale, continuo}]), tried} or {why}. want.rows says how many (2 of the bridge's, 1 of
 * the others); want.not, the ids already shown. Each is the cheapest that takes an alto and a tenor, or, where none of
 * the first eight does, the cheapest that takes a continuo; what takes neither is not proposed.
 */
export function bass(spec, want = null, source = "bridge") {
  const P = open(spec), found = asked(P, want);
  if (!found.j) return { key: P.key.text, rows: [], why: found.why };
  const notes = (want && want.notes) || [], figured = Object.fromEntries(Object.keys(found.pins).map((q) => [q, notes[q]]));
  const how = (want && want.rows) || (source === "bridge" ? 2 : 1), not = new Set((want && want.not) || []), cadence = told(P, found.j);
  const tried = linesFrom(P, found.j, found.pins, source).map((l) => ({ l, r: row(P, l, figured) })).filter((x) => !not.has(x.r.id)).slice(0, 8);
  const rows = [];
  for (const { l, r } of tried) {
    if (rows.filter((x) => x.chorale).length >= how) break;
    if (rows.some((x) => x.chorale && apart(x, r) * 4 < r.units)) continue;
    const can = admits(P, r);
    if (can.chorale || can.continuo) rows.push({ ...r, ...can, source, label: NAMED[source](l), why: l["source-why"].replace(/ \(Stud(y|ies) [^)]*\)/g, "") });
  }
  const chorale = rows.filter((x) => x.chorale);
  return { key: P.key.text, mode: P.key.mode || null, cadence, tried: tried.length, rows: (chorale.length ? chorale : rows).slice(0, chorale.length ? how : 1) };
}

/** What cac bass will ask for, one at a time: {cadence, steps: [{want, source}]}, every origin inside one cadence, or,
 *  asked for any (want.any), the bridge's cheapest bass inside each type's; {why} where there is none. */
export function plan(spec, want = null) {
  const P = open(spec), head = { key: P.key.text, mode: P.key.mode || null, guessed: P.key.guessed };
  if (want && want.any) {
    const { rows, why } = cadences(spec);
    return rows.length ? { ...head, steps: rows.map((c) => ({ want: { id: c.id, rows: 1 }, source: "bridge" })) } : { ...head, why };
  }
  const found = asked(P, want);
  return found.j ? { ...head, cadence: told(P, found.j), steps: SOURCES.map((source) => ({ want, source })) } : { ...head, why: found.why };
}

// (a box loads the module's default export: api/import-module)
export default { TYPES, SOURCES, cadences, plan, bass };

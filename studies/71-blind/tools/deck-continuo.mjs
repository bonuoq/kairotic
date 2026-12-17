// SPDX-License-Identifier: MPL-2.0
// Study 71 · blind: a deck of whole phrases (Study 76 · continuo), drawn once and kept, so every listener hears the
// same trials: Bach's soprano given, a figured bass written under it (Study 63's under.mjs on @kairotic/rules'
// continuo.mjs) and the voices that play it (bach-4, the figures as a wish), against Bach's own phrase.
//   node studies/71-blind/tools/deck-continuo.mjs [per variant] [seed] [out] [unresolved: "keep" to keep them] [set: strategies | layers | … | versus | versus-bass | solo | quarters] [controls of each kind: 12]
// A phrase of Bach's whose quarters leave a dissonance unresolved — its resolution in the eighths the deck does not
// play (bach-4 refuses it, read in quarters, on a dissonance rule) — is left out, so his phrase does not sound wrong for
// lack of them; the deck lists them (`unresolved`), and with "keep" they are in it again (when both sides have eighths).
// Only the phrases the tables were not counted on (every fifth chorale), no longer than 16 quarters, each phrase once
// in the deck. Variants, the strategies of generation (each Bach's soprano throughout):
//   ("ternary": continuo-ends and bach-bass with eighths, phrases in 3/4 only)
//   continuo        the bass drawn as a bridge (every way to the end weighed), in the chorale's key, the voices on it
//   continuo-ends   the same, its first and last quarters in Bach's local keys
//   left-to-right   Bach's keys at the ends too, but the bass drawn quarter by quarter, each by its cost from the one
//                   before alone (the end seen only to keep a way to it open), as a chain without lookahead
//   bach-bass       the control: Bach's own bass, chords and local keys, our inner voices over them
// ("strategies"; "eighths": continuo, continuo-ends and bach-bass with their eighths against Bach's with his, every
// phrase kept; "layers" for the deck of the bass's layers before: continuo, continuo-no-keys, continuo-no-functions)
// Writes studies/_shared/chorales/deck.json (adapted from phrases.json: CC BY-NC-SA 4.0).
import { readFileSync, writeFileSync } from "node:fs";
import { realize, realizeOnBach, eighthsOf, bestOf, isHeldOut, bachBassAt, bachCadenceAt } from "../../76-continuo/kairotic/realize.mjs";
import { UNDER_CADENCE, UNDER_HEIGHT, UNDER_MOVES, UNDER_SEVENTHS } from "../../76-continuo/kairotic/under.mjs";
import { rng, bachOf, twinOf } from "../kairotic/blind.mjs";
import { fromOuter } from "../kairotic/rules.mjs";

const per = +(process.argv[2] || 40), seed = +(process.argv[3] || 76), out = process.argv[4] || "studies/_shared/chorales/deck.json", set = process.argv[6] || "strategies", eighths = set === "eighths" || set === "ternary" || set === "best" || set === "both" || set === "lines" || set === "now" || set === "fixed" || set === "skeleton" || set === "judged" || set === "cadence" || set === "heard" || set === "versus" || set === "versus-bass" || set === "solo", keep = process.argv[5] === "keep" || eighths;

// (Bach's phrase read in quarters by bach-4: the dissonance rule it breaks first, or null)
const DISSONANCE = /dissonan|suspension|prepared|held into|resolves|7th|passes by step/;
const kn = (k) => k.replace("♯", "#").replace("♭", "b");
const notes = (p, v) => { const out = []; p.satb.forEach((c, t) => { if (t && p.held[t][v] && out.length) { const o = out.at(-1); o.units++; o.strong.push(!!p.strong[t]); return; }
  out.push({ midi: c[v], name: p.names[t][v], units: 1, strong: [!!p.strong[t]], key: kn(p.keys[t]) }); }); return out; };
export function unresolved(p) {
  const ob = fromOuter({ bass: notes(p, 3), soprano: notes(p, 0), key: `${kn(p.key.tonic)} ${p.key.mode}` });
  const j = ob.judge({ soprano: p.satb.map((c, t) => ob.code(p.names[t][0], t)), alto: p.satb.map((c, t) => ob.code(p.names[t][1], t)), tenor: p.satb.map((c, t) => ob.code(p.names[t][2], t)) });
  return j !== null && DISSONANCE.test(String(j)) ? String(j) : null;
}
const BEFORE_601 = Object.fromEntries(Object.keys({ ...UNDER_HEIGHT, ...UNDER_MOVES, ...UNDER_SEVENTHS }).map((k) => [k, 0]));
const P = JSON.parse(readFileSync("studies/_shared/chorales/phrases.json", "utf8"));
const SETS = {
  strategies: { continuo: (p, r) => realize(p, { r }), "continuo-ends": (p, r) => realize(p, { r, ends: "bach" }),
                "left-to-right": (p, r) => realize(p, { r, ends: "bach", lookahead: false }), "bach-bass": (p, r) => realizeOnBach(p, { r }) },
  // (the same, each with its eighths — Study 63's diminish over the quarters, Bach's soprano line as he wrote it, and
  // with bach-bass his bass line too —, against Bach's phrase with his own eighths: every phrase, its dissonances
  // resolved where Bach resolves them)
  eighths: {
    continuo: (p, r) => { const x = realize(p, { r }); return x.satb ? { ...x, lines: eighthsOf(p, x, { r }).lines } : x; },
    "continuo-ends": (p, r) => { const x = realize(p, { r, ends: "bach" }); return x.satb ? { ...x, lines: eighthsOf(p, x, { r }).lines } : x; },
    "bach-bass": (p, r) => { const x = realizeOnBach(p, { r }); return x.satb ? { ...x, lines: eighthsOf(p, x, { r, bass: "bach" }).lines } : x; },
  },
  // (phrases in 3/4 only, with their eighths: the held-out ones first, then the others — those the tables were
  // counted on too, there being only 19 held out —, each phrase once)
  ternary: {
    "continuo-ends": (p, r) => { const x = realize(p, { r, ends: "bach" }); return x.satb ? { ...x, lines: eighthsOf(p, x, { r }).lines } : x; },
    "bach-bass": (p, r) => { const x = realizeOnBach(p, { r }); return x.satb ? { ...x, lines: eighthsOf(p, x, { r, bass: "bach" }).lines } : x; },
  },
  // (one draw against the best of 8 by the judge of lines — Study 76's line.mjs, Bach's lines' moves: the draw whose
  // inner voices and bass, eighths and all, cost the fewest bits a note under his)
  best: {
    "continuo-ends": (p, r) => { const x = realize(p, { r, ends: "bach" }); return x.satb ? { ...x, lines: eighthsOf(p, x, { r }).lines } : x; },
    "continuo-ends-best": (p, r) => bestOf(p, (rr) => { const x = realize(p, { r: rr, ends: "bach" }); return x.satb ? { ...x, lines: eighthsOf(p, x, { r: rr }).lines } : x; }, { draws: 8, r }),
    "bach-bass-best": (p, r) => bestOf(p, (rr) => { const x = realizeOnBach(p, { r: rr }); return x.satb ? { ...x, lines: eighthsOf(p, x, { r: rr, bass: "bach" }).lines } : x; }, { draws: 8, r, voices: ["alto", "tenor"] }),
  },
  // (#560's ends and the judge of lines together: the bridge whose phrase ends where Bach's soprano points, one draw or
  // the best of 8, against the ends fixed to Bach's keys, best of 8)
  both: {
    continuo: (p, r) => { const x = realize(p, { r }); return x.satb ? { ...x, lines: eighthsOf(p, x, { r }).lines } : x; },
    "continuo-best": (p, r) => bestOf(p, (rr) => { const x = realize(p, { r: rr }); return x.satb ? { ...x, lines: eighthsOf(p, x, { r: rr }).lines } : x; }, { draws: 8, r }),
    "continuo-ends-best": (p, r) => bestOf(p, (rr) => { const x = realize(p, { r: rr, ends: "bach" }); return x.satb ? { ...x, lines: eighthsOf(p, x, { r: rr }).lines } : x; }, { draws: 8, r }),
  },
  // (the judge of lines over the eighths alone: one draw of the quarters, its eighths the best of 8 by the judge and
  // as many as Bach's — eighthsOf's default, a few milliseconds —, against the same with one draw of the eighths, as
  // heard so far, and the best of 8 whole realizations, eight times slower)
  lines: {
    continuo: (p, r) => { const x = realize(p, { r }); return x.satb ? { ...x, lines: eighthsOf(p, x, { r }).lines } : x; },
    "continuo-plain": (p, r) => { const x = realize(p, { r }); return x.satb ? { ...x, lines: eighthsOf(p, x, { r, draws: 1 }).lines } : x; },
    "continuo-best": (p, r) => bestOf(p, (rr) => { const x = realize(p, { r: rr }); return x.satb ? { ...x, lines: eighthsOf(p, x, { r: rr, draws: 1 }).lines } : x; }, { draws: 8, r }),
  },
  // (the engine as it stands — #560's ends, #563's eighths by the judge, #567's chromatic tones — against Bach's own
  // bass under our inner voices: what still gives it away, the bass and its chords or the inner voices; 20 each)
  now: {
    continuo: (p, r) => { const x = realize(p, { r }); return x.satb ? { ...x, lines: eighthsOf(p, x, { r }).lines } : x; },
    "bach-bass": (p, r) => { const x = realizeOnBach(p, { r }); return x.satb ? { ...x, lines: eighthsOf(p, x, { r, bass: "bach" }).lines } : x; },
  },
  // (fixed before it is heard, #353's review thread: the engine as it stands — #569, #570, #571 — against Bach's bass
  // under our inner voices, 40 of each and 8 controls of each kind; the session stops at 80 answered pairs, analysed
  // with the earlier ones and the screen's probability as a covariate)
  fixed: {
    continuo: (p, r) => { const x = realize(p, { r }); return x.satb ? { ...x, lines: eighthsOf(p, x, { r }).lines } : x; },
    "bach-bass": (p, r) => { const x = realizeOnBach(p, { r }); return x.satb ? { ...x, lines: eighthsOf(p, x, { r, bass: "bach" }).lines } : x; },
  },
  // (fixed before it is heard, #353: where the bass goes or how it moves. Bach's bass on the strong quarters, the bridge
  // filling the weak (continuo-skeleton), the other way round (continuo-weak), with the engine as it stands and Bach's
  // whole bass as the two ends; 30 of each and 8 controls of each kind, one session of 120 answered pairs)
  skeleton: {
    continuo: (p, r) => { const x = realize(p, { r }); return x.satb ? { ...x, lines: eighthsOf(p, x, { r }).lines } : x; },
    "continuo-skeleton": (p, r) => { const x = realize(p, { r, bassAt: bachBassAt(p, "strong") }); return x.satb ? { ...x, lines: eighthsOf(p, x, { r }).lines } : x; },
    "continuo-weak": (p, r) => { const x = realize(p, { r, bassAt: bachBassAt(p, "weak") }); return x.satb ? { ...x, lines: eighthsOf(p, x, { r }).lines } : x; },
    "bach-bass": (p, r) => { const x = realizeOnBach(p, { r }); return x.satb ? { ...x, lines: eighthsOf(p, x, { r, bass: "bach" }).lines } : x; },
  },
  // (fixed before it is heard, #353: the eighths read at the eighth — bach-4's second level, eighthFaults: the melodic
  // minor kept, as few eighths dissonant with the bass as Bach's — against them as heard so far, over our quarters and
  // over Bach's own four voices in quarters: a 2 × 2, 30 of each and 8 controls of each kind, one session of 120 pairs)
  // (fixed before it is heard, #353: the cadence, step 1 — the bridge as it stands, with Bach's cadence table
  // (UNDER_CADENCE, #593), and with Bach's own cadence given on the last two quarters (his bass and keys there, the
  // rest ours); 20 of each, and 20 Bach–Bach pairs as an arm of their own — two of his settings of one tune, each from
  // its chorale, neither the right one: how often "both" is the baseline for recognition. The box on every trial.)
  cadence: {
    continuo: (p, r) => { const x = realize(p, { r }); return x.satb ? { ...x, lines: eighthsOf(p, x, { r }).lines } : x; },
    "continuo-table": (p, r) => { const x = realize(p, { r, weights: { cadenceTable: UNDER_CADENCE } }); return x.satb ? { ...x, lines: eighthsOf(p, x, { r }).lines } : x; },
    "cadence-given": (p, r) => { const x = realize(p, { r, ...bachCadenceAt(p) }); return x.satb ? { ...x, lines: eighthsOf(p, x, { r }).lines } : x; },
  },
  // (fixed before it is heard, #353: the three changes matched to Bach since the cadence deck — #601 the bass's height,
  // #604 its moves, #606 the soprano's 7th and the strong passing 7th — against the engine as it was for deck-cadence:
  // the same code with their weights at 0, which realizes note for note as it did on 4 December. 30 of each, the box on
  // every trial; 10 Bach–Bach and 4 engine–engine pairs a session.)
  heard: {
    "continuo-before": (p, r) => { const x = realize(p, { r, weights: BEFORE_601 }); return x.satb ? { ...x, lines: eighthsOf(p, x, { r }).lines } : x; },
    continuo: (p, r) => { const x = realize(p, { r }); return x.satb ? { ...x, lines: eighthsOf(p, x, { r }).lines } : x; },
  },
  // (#353's review thread: the engine against itself, no Bach — the two arms of deck-heard on one phrase each, which
  // sounds more like him; the phrases deck-heard played left out, so neither is known from there)
  versus: {
    "continuo-before": (p, r) => { const x = realize(p, { r, weights: BEFORE_601 }); return x.satb ? { ...x, lines: eighthsOf(p, x, { r }).lines } : x; },
    continuo: (p, r) => { const x = realize(p, { r }); return x.satb ? { ...x, lines: eighthsOf(p, x, { r }).lines } : x; },
  },
  // (#353, step 2: #623's tilt of the bass's height through the phrase, heard on the bass alone — the engine with the
  // tilt at 0 against main, both on the mended seed (#624); the other voices left out after the draw, so the pair is
  // judged on the line; each side keeps its four voices too, as \`whole\`, for the listener who asks to hear them)
  "versus-bass": {
    "continuo-untilted": (p, r) => { const x = realize(p, { r, weights: { tilt: 0 } }); return x.satb ? { ...x, lines: eighthsOf(p, x, { r }).lines } : x; },
    continuo: (p, r) => { const x = realize(p, { r }); return x.satb ? { ...x, lines: eighthsOf(p, x, { r }).lines } : x; },
  },
  // (#353, the maintainer's criterion: each voice a line with sense of its own — each voice heard alone, ours against
  // his on one phrase: the bass, the alto, the tenor; main's engine, the others' lines left out after the draw)
  solo: Object.fromEntries(["bass", "alto", "tenor"].map((v) => [`solo-${v}`, (p, r) => { const x = realize(p, { r }); return x.satb ? { ...x, lines: eighthsOf(p, x, { r }).lines } : x; }])),
  judged: {
    "continuo-before": (p, r) => { const x = realize(p, { r }); return x.satb ? { ...x, lines: eighthsOf(p, x, { r, draws: 8, minorWeight: 0, bassWeight: 0 }).lines } : x; },
    continuo: (p, r) => { const x = realize(p, { r }); return x.satb ? { ...x, lines: eighthsOf(p, x, { r }).lines } : x; },
    "bach-quarters-before": (p, r) => { const x = { ...realizeOnBach(p, { r }), satb: p.satb, held: p.held }; return { ...x, lines: eighthsOf(p, x, { r, draws: 8, minorWeight: 0, bassWeight: 0 }).lines }; },
    "bach-quarters": (p, r) => { const x = { ...realizeOnBach(p, { r }), satb: p.satb, held: p.held }; return { ...x, lines: eighthsOf(p, x, { r }).lines }; },
  },
  // (#353, the cycle's closing deck: the engine as it stands against Bach in quarters only — his reduced to his quarters
  // as phrases.json has them, ours before diminish —, "which is Bach's, or both", on the mended phase. How much of what
  // gives ours away is the eighths: the baseline the next engine will be heard against too)
  quarters: { continuo: (p, r) => realize(p, { r }) },
  layers: { continuo: (p, r) => realize(p, { r }), "continuo-no-keys": (p, r) => realize(p, { variant: "no-keys", r }), "continuo-no-functions": (p, r) => realize(p, { variant: "no-functions", r }) },
};
const VARIANTS = SETS[set];
const r = rng(seed), t0 = Date.now();
const ternary = set === "ternary", inThree = (p) => /^3\//.test(String(p.meter));
const candidates = ternary ? [...P.phrases.filter((p) => inThree(p) && isHeldOut(p) && p.satb.length <= 16), ...P.phrases.filter((p) => inThree(p) && !isHeldOut(p) && p.satb.length <= 16)]
                           : P.phrases.filter((p) => isHeldOut(p) && p.satb.length <= 16), left = [];
const heardBefore = set === "quarters" ? new Set(["deck-heard", "deck-versus", "deck-solo", "deck-versus-bass", "deck-weights", "deck-shape", "deck-sc", "deck-passing"].flatMap((d) => JSON.parse(readFileSync(`studies/_shared/chorales/${d}.json`, "utf8")).trials.map((t) => t.phrase))) : new Set();
const ids = (keep ? candidates : candidates.filter((p) => { const w = unresolved(p); if (w) left.push({ phrase: p.id, why: w }); return !w; })).filter((p) => !heardBefore.has(p.id));
{ const shuffle = (xs) => { for (let i = xs.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [xs[i], xs[j]] = [xs[j], xs[i]]; } return xs; };
  // (the ternary deck: the held-out phrases first, shuffled, then the others)
  const parts = ternary ? [ids.filter(isHeldOut), ids.filter((p) => !isHeldOut(p))] : [ids];
  ids.splice(0, ids.length, ...parts.flatMap(shuffle)); }
// (a versus deck: per phrases on which both arms realize, each pair the two arms on one phrase, no Bach)
if (set === "versus" || set === "versus-bass") {
  // (the phrases deck-heard played left out; for the bass's versus deck also deck-versus's and deck-solo's)
  const heardIds = new Set((set === "versus" ? ["deck-heard"] : ["deck-heard", "deck-versus", "deck-solo"]).flatMap((d) => JSON.parse(readFileSync(`studies/_shared/chorales/${d}.json`, "utf8")).trials.map((t) => t.phrase)));
  const [va, vb] = Object.keys(VARIANTS), pairs = [], tried = { [va]: { tried: 0, filled: 0 }, [vb]: { tried: 0, filled: 0 } }, failures = {};
  const side = (x) => ({ satb: x.satb, held: x.held, figures: x.figures, keys: x.keys, lines: set === "versus-bass" ? { bass: x.lines.bass } : x.lines, ...(set === "versus-bass" ? { whole: x.lines } : {}) });
  for (const p of ids) {
    if (pairs.length >= per) break;
    if (heardIds.has(p.id)) continue;
    const xs = [va, vb].map((v) => { tried[v].tried++; const x = VARIANTS[v](p, r); if (x.satb) tried[v].filled++; else { const w = String(x.fail).replace(/quarter \d+/, "quarter #").replace(/\d+/g, "#"); failures[w] = (failures[w] || 0) + 1; } return x; });
    if (!xs.every((x) => x.satb)) continue;
    pairs.push({ id: `${p.id}/versus/${va}+${vb}`, kind: "versus", variant: `${va}+${vb}`, phrase: p.id, title: p.title, bwv: p.bwv, key: p.key, strong: p.strong,
                 a: side(xs[0]), b: side(xs[1]), labels: [va, vb] });
    process.stderr.write(`\r${pairs.length} pairs · ${p.id}`.padEnd(50));
  }
  process.stderr.write("\n");
  writeFileSync(out, JSON.stringify({ source: "Kairotic Study 71 · blind, on Study 76 · continuo: two arms of the engine under Bach's soprano (phrases.json, the chorales the tables were not counted on), no Bach",
    license: P.license, seed, perVariant: per, kind: "continuo", set, eighths, versus: [va, vb], ...(set === "versus-bass" ? { solo: "bass" } : {}), drawn: new Date().toISOString().slice(0, 16) + "Z", variants: [`${va}+${vb}`], trials: pairs, controls: [], tried, failures }));
  console.log(`${pairs.length} pairs in ${((Date.now() - t0) / 1000).toFixed(0)} s → ${out}`);
  for (const v of [va, vb]) console.log(`  ${v}: ${tried[v].filled} of ${tried[v].tried} phrases realized`);
  process.exit(0);
}
const trials = [], tried = Object.fromEntries(Object.keys(VARIANTS).map((v) => [v, { tried: 0, filled: 0 }])), failures = {};
let next = 0;
for (let k = 0; k < per; k++) for (const [v, make] of Object.entries(VARIANTS)) {
  let done = false;
  while (!done && next < ids.length) {
    const p = ids[next++];
    tried[v].tried++;
    const x = make(p, r);
    if (!x.satb) { const w = String(x.fail).replace(/quarter \d+/, "quarter #").replace(/\d+/g, "#"); failures[w] = (failures[w] || 0) + 1; continue; }
    tried[v].filled++;
    trials.push({ id: `${p.id}/${v}/0`, phrase: p.id, variant: v, draw: 0, title: p.title, bwv: p.bwv, key: p.key, strong: p.strong,
                  bach: bachOf(p, { eighths }), bridge: { satb: x.satb, held: x.held, figures: x.figures, keys: x.keys, ...(x.lines ? { lines: x.lines } : {}) } });
    done = true;
    process.stderr.write(`\r${trials.length} trials · ${p.id} ${v}`.padEnd(60));
  }
}
process.stderr.write("\n");
// the controls: trials whose two sides are both Bach's — two of his harmonizations of one tune (the same soprano, its
// rhythm and beats, in another chorale), the other brought to this one's key — or both the engine's (two strategies
// on one soprano, bach-bass aside); on phrases not in the trials, `controls` of each kind
const used = new Set(trials.map((t) => t.phrase)), sig = (p) => p.satb.slice(1).map((c, i) => c[0] - p.satb[i][0]).join() + "|" + p.strong.map(Number).join("");
const bySig = {};
for (const p of P.phrases) (bySig[sig(p)] ||= []).push(p);
const rest = ids.filter((p) => !used.has(p.id)), controls = [], nc = +(process.argv[7] || 12);
const shift = (q, k) => { const b = bachOf(q, { eighths }); return { satb: b.satb.map((c) => c.map((m) => m + k)), held: b.held, ...(b.lines ? { lines: Object.fromEntries(Object.entries(b.lines).map(([v, L]) => [v, L.map(([on, m, d]) => [on, m + k, d])])) } : {}) }; };
for (const p of rest) {
  if (controls.filter((c) => c.kind === "bach-bach").length >= nc) break;
  // (the twin most apart from Bach's phrase, none nearly the same: he set some harmonizations twice note for note)
  const tw = twinOf(p, (bySig[sig(p)] || []).filter((q) => keep || !unresolved(q)));
  if (!tw) continue;
  const twin = tw.twin;
  used.add(p.id);
  controls.push({ id: `${p.id}/bach-bach/${twin.id}`, kind: "bach-bach", variant: "bach-bach", phrase: p.id, twin: twin.id, title: p.title, bwv: p.bwv, twinTitle: twin.title, twinBwv: twin.bwv,
                  key: p.key, strong: p.strong, a: bachOf(p, { eighths }), b: shift(twin, tw.shift), apart: tw.apart, labels: ["Bach", `Bach (${twin.bwv ? (/^BWV/.test(twin.bwv) ? twin.bwv : "BWV " + twin.bwv) : twin.id})`] });
}
const ENGINE = set === "solo" ? [] : Object.keys(VARIANTS).filter((v) => !v.startsWith("bach-bass"));
for (const p of rest) {
  if (controls.filter((c) => c.kind === "engine-engine").length >= nc || ENGINE.length < 1) break;
  if (used.has(p.id)) continue;
  const va = ENGINE[Math.floor(r() * ENGINE.length)], vb = ENGINE.length > 1 ? ENGINE.filter((v) => v !== va)[Math.floor(r() * (ENGINE.length - 1))] : va;
  const x = VARIANTS[va](p, r), y = x.satb && VARIANTS[vb](p, r);
  if (!x.satb || !y || !y.satb) continue;
  used.add(p.id);
  controls.push({ id: `${p.id}/engine-engine/${va}+${vb}`, kind: "engine-engine", variant: `${va}+${vb}`, phrase: p.id, title: p.title, bwv: p.bwv, key: p.key, strong: p.strong,
                  a: { satb: x.satb, held: x.held, figures: x.figures, ...(x.lines ? { lines: x.lines } : {}) }, b: { satb: y.satb, held: y.held, figures: y.figures, ...(y.lines ? { lines: y.lines } : {}) }, labels: [va, vb] });
  process.stderr.write(`\r${controls.length} controls`.padEnd(40));
}
process.stderr.write("\n");
// (the solo deck: each trial and each Bach–Bach control keeps one voice's line only — its variant's, the controls' in turn)
if (set === "solo") {
  const only = (it, v) => ({ ...it, lines: { [v]: it.lines[v] } });
  for (const t of trials) { const v = t.variant.slice(5); t.solo = v; t.bach = only(t.bach, v); t.bridge = only(t.bridge, v); }
  controls.forEach((c, i) => { const v = ["bass", "alto", "tenor"][i % 3]; c.solo = v; c.a = only(c.a, v); c.b = only(c.b, v); });
}
const deck = {
  source: "Kairotic Study 71 · blind, on Study 76 · continuo: Bach's phrases (phrases.json, the chorales the tables were not counted on) and, under his soprano, a figured bass (Study 63's under.mjs) and its voices (@kairotic/rules' bach-4)",
  license: P.license, seed, perVariant: per, kind: "continuo", set, eighths, drawn: new Date().toISOString().slice(0, 16) + "Z",
  variants: Object.keys(VARIANTS), trials, controls, tried, failures, unresolved: keep ? null : left,
  // (how many of each kind of control a session takes, where a deck says: the cadence deck's Bach–Bach pairs an arm)
  ...(set === "cadence" ? { controlsPer: { "bach-bach": 20, "engine-engine": 4 } } : set === "heard" ? { controlsPer: { "bach-bach": 10, "engine-engine": 4 } } : set === "solo" ? { controlsPer: { "bach-bach": 6, "engine-engine": 0 } } : {}),
};
writeFileSync(out, JSON.stringify(deck));
console.log(keep ? "unresolved phrases kept" : `${left.length} of ${candidates.length} phrases left out (a dissonance resolved only in the eighths)`);
console.log(`${controls.filter((c) => c.kind === "bach-bach").length} Bach–Bach and ${controls.filter((c) => c.kind === "engine-engine").length} engine–engine controls`);
console.log(`${trials.length} trials in ${((Date.now() - t0) / 1000).toFixed(0)} s → ${out}`);
for (const v of deck.variants) console.log(`  ${v}: ${tried[v].filled} of ${tried[v].tried} phrases realized`);
console.log(Object.entries(failures).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([w, n]) => `  ${n} ${w}`).join("\n"));

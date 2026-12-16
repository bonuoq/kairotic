// SPDX-License-Identifier: MPL-2.0
// Study 71 · blind: the weights deck (#353). A versus deck whose pairs are the engine as it stands against the same
// engine with one feature's weight turned off, the same randomness on both sides, so what differs comes from that weight
// and what it drags along. Each pair carries what changed (`changes`: the key path, the figures, the voices and quarters
// that differ, chromatic notes, leaps, suspensions), so the listener's choices and reasons can be read against the
// weight's own aim, against what it drags along, or against neither (something not yet counted).
//   node studies/71-blind/tools/deck-weights.mjs [pairs a feature: 8] [seed: 627] [out: studies/_shared/chorales/deck-weights.json] [features: sevenths,moves,eighths]
// The features (fixed before it is heard):
//   sevenths — #606's weights in the bridge (UNDER_SEVENTHS: the soprano's 7th resolved or free, the strong passing 7th);
//   moves    — #604's bands of the bass's moves (UNDER_MOVES);
//   eighths  — the eighths' faults in eighthsOf (minorWeight, bassWeight: the minor's 6th and 7th against their way, the
//              bass's dissonant eighths beyond Bach's rate) — the quarters the same on both sides, only the eighths differ;
//   shape    — #634's shaped draw (UNDER_SHAPE: sixteen draws of the bass, one kept by the whole line's shape) and the
//              moves as they were matched before it: main before #634 against main (the review thread's deck for it);
//   suspensions — #639's suspensions in diminish (SUSPEND) at 0 on the other side: the quarters the same, the eighths
//              drawn with the same randomness (a zero still draws its number), only the suspensions differ;
//   passing  — the passing quarter on a weak beat: the other side's voices with bach-4's figures.weakPass at −1 (a voice
//              passing by step through a note off the chord on a weak quarter is paid for, not charged), not on main;
//   cad3     — the other side is the structural thread's branch cadence-three with cad3 at 0.7 (the cadence's three
//              quarters given the soprano's, step 1): its realize imported from a worktree of that branch, named by
//              the environment's CAD3_TREE (e.g. git worktree add ../cad3 origin/cadence-three). Not on main: drawn
//              only where CAD3_TREE is set.
// "off" names the other side whichever way the feature goes (main has the weight on and the other side not, but for
// cad3, where the other side has it on).
import { readFileSync, writeFileSync } from "node:fs";
import { realize, eighthsOf, isHeldOut } from "../../76-continuo/kairotic/realize.mjs";
import { UNDER_MOVES, UNDER_SEVENTHS, UNDER_SHAPE } from "../../76-continuo/kairotic/under.mjs";
import { rng } from "../kairotic/blind.mjs";
import { SUSPEND } from "../../63-bridges/kairotic/diminish.mjs";
import { STYLES } from "../../76-continuo/kairotic/rules.mjs";
// (the passing quarter on a weak beat: bach-4 with figures.weakPass at −1, matched by the weak beats' passing 7ths and
// 2nds over the bass to his 5.7 a 100, tools/weak-dissonance.mjs; registered for the draw, not in the style yet)
STYLES["bach-4-weak-passing"] = { ...STYLES["bach-4"], figures: { ...STYLES["bach-4"].figures, weakPass: -1 } };
// (cad3's side, from a worktree of cadence-three; loaded only when asked)
const CAD3 = process.env.CAD3_TREE ? await import(`${process.env.CAD3_TREE.replace(/\/$/, "")}/studies/76-continuo/kairotic/realize.mjs`) : null;

const per = +(process.argv[2] || 8), seed = +(process.argv[3] || 627), out = process.argv[4] || "studies/_shared/chorales/deck-weights.json", only = process.argv[5] ? process.argv[5].split(",") : ["sevenths", "moves", "eighths"];
const zero = (w) => Object.fromEntries(Object.keys(w).map((k) => [k, 0]));
// (each arm gets its own generators from the same seeds, so both sides draw the same numbers)
const both = (realizeOpts, eighthOpts = {}) => (p, s) => {
  const x = realize(p, { r: rng(s), ...realizeOpts });
  return x.satb ? { ...x, lines: eighthsOf(p, x, { r: rng(s + 1), ...eighthOpts }).lines } : x;
};
export const FEATURES = {
  sevenths: { aim: "the soprano's 7th and the strong passing 7th (#606)", off: both({ weights: zero(UNDER_SEVENTHS) }) },
  moves: { aim: "the bass's moves by band, as Bach's (#604)", off: both({ weights: zero(UNDER_MOVES) }) },
  // (before #634: one draw, the shape's weights at 0, UNDER_MOVES as matched before it)
  shape: { aim: "the bass's shape over the whole phrase, one draw of sixteen kept (#634), with the moves re-matched", off: both({ weights: { ...zero(UNDER_SHAPE), shapeK: 1, mstep: -0.102, third: -0.377, wide: 0.061 } }) },
  passing: { aim: "the passing quarter on a weak beat (bach-4 figures.weakPass −1): on the other side, not in main", off: both({ style: "bach-4-weak-passing" }) },
  suspensions: { aim: "the suspensions in the eighths (#639, SUSPEND): on in main, at 0 on the other side", off: both({}, { suspend: zero(SUSPEND) }) },
  ...(CAD3 ? { cad3: { aim: "the cadence's three quarters given the soprano's (cad3 at 0.7, branch cadence-three, step 1): on the other side, not in main", off: (p, s) => { const x = CAD3.realize(p, { r: rng(s), weights: { cad3: 0.7 } }); return x.satb ? { ...x, lines: CAD3.eighthsOf(p, x, { r: rng(s + 1) }).lines } : x; } } } : {}),
  eighths: { aim: "the eighths' faults: minor 6th/7th against their way, the bass's dissonant eighths (eighthsOf)", off: both({}, { minorWeight: 0, bassWeight: 0 }) },
};
const MAIN = both({});

// ─── what changed between two sides ───
const E = 1e-6, mod = (a, m) => ((a % m) + m) % m, VOICES = ["soprano", "alto", "tenor", "bass"];
const PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const tonic = (k) => { const m = /^([A-G])([#♯b♭]*)/.exec(k); return mod(PC[m[1]] + [...m[2]].reduce((s, a) => s + ("#♯".includes(a) ? 1 : -1), 0), 12); };
const inScale = (k, m) => (/minor/.test(k) ? [0, 2, 3, 5, 7, 8, 9, 10, 11] : [0, 2, 4, 5, 7, 9, 11]).includes(mod(m - tonic(k), 12));
const sounding = (L, t) => (L.find(([on, , d]) => on <= t + E && on + d > t + E) || [])[1];
function countsOf(x) {
  const n = x.satb.length, L = x.lines, c = { chromatic: 0, leaps: 0, suspensions: 0, keyChanges: 0, sevenths: 0, sixFour: 0 };
  for (const v of ["alto", "tenor", "bass"]) {
    const l = L[v].filter(([on]) => on < n - E);
    for (let i = 0; i < l.length; i++) {
      if (!inScale(x.keys[Math.floor(l[i][0] + E)], l[i][1])) c.chromatic++;
      if (i && Math.abs(l[i][1] - l[i - 1][1]) >= 7) c.leaps++;
    }
  }
  for (let k = 1; k < n; k++) {
    if (x.keys[k] !== x.keys[k - 1]) c.keyChanges++;
    // (a suspension: a lower voice holding or striking again its pitch over the beat into a 2nd, 7th or 4th, then down a step)
    for (const v of ["alto", "tenor", "bass"]) { const l = L[v], m = sounding(l, k), before = sounding(l, k - 0.5); if (m === undefined || m !== before) continue;
      const others = VOICES.filter((u) => u !== v).map((u) => sounding(L[u], k)).filter((z) => z !== undefined);
      if (!others.some((z) => [1, 2, 10, 11].includes(mod(m - z, 12)) || (v !== "bass" && mod(m - sounding(L.bass, k), 12) === 5))) continue;
      const i = l.findIndex(([on, , d]) => on <= k + E && on + d > k + E), nx = l[i + 1]; if (nx && m - nx[1] >= 1 && m - nx[1] <= 2) c.suspensions++; }
  }
  for (const f of x.figures || []) { if (/7|6\/5|4\/3|4\/2/.test(f || "")) c.sevenths++; if (/6\/4/.test(f || "")) c.sixFour++; }
  return c;
}
export function changesOf(a, b) {
  const n = a.satb.length, voices = {}, quarters = new Set();
  for (const v of VOICES) { const qs = []; for (let k = 0; k < n; k++) { const pa = a.lines[v].filter(([on]) => on >= k - E && on < k + 1 - E).map(([on, m]) => `${on}:${m}`).join(), pb = b.lines[v].filter(([on]) => on >= k - E && on < k + 1 - E).map(([on, m]) => `${on}:${m}`).join(); if (pa !== pb) { qs.push(k); quarters.add(k); } } if (qs.length) voices[v] = qs; }
  const figs = (x) => (x.figures || []).map((f) => f || "");
  return { keys: a.keys.join() !== b.keys.join() ? { a: [...new Set(a.keys)].join(" → "), b: [...new Set(b.keys)].join(" → ") } : null,
           figures: figs(a).filter((f, k) => f !== figs(b)[k]).length, quarters: [...quarters].sort((x, y) => x - y), voices,
           eighthsOnly: a.satb.every((c, k) => c.join() === b.satb[k].join()), counts: { a: countsOf(a), b: countsOf(b) } };
}

// ─── the draw ───
if (import.meta.url.endsWith(process.argv[1])) {
  const P = JSON.parse(readFileSync("studies/_shared/chorales/phrases.json", "utf8"));
  const heard = new Set(["deck-heard", "deck-versus", "deck-solo", "deck-versus-bass", ...(out.endsWith("deck-weights.json") ? [] : ["deck-weights"]), ...(out.endsWith("deck-shape.json") ? [] : ["deck-shape"]), ...(out.endsWith("deck-sc.json") ? [] : ["deck-sc"])].flatMap((d) => JSON.parse(readFileSync(`studies/_shared/chorales/${d}.json`, "utf8")).trials.map((t) => t.phrase)));
  const r = rng(seed), ids = P.phrases.filter((p) => isHeldOut(p) && p.satb.length <= 16 && !heard.has(p.id));
  for (let i = ids.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [ids[i], ids[j]] = [ids[j], ids[i]]; }
  const names = Object.keys(FEATURES).filter((f) => only.includes(f)), got = Object.fromEntries(names.map((f) => [f, 0])), tried = { main: { tried: 0, filled: 0 }, off: { tried: 0, filled: 0 } }, trials = [], same = {};
  const side = (x) => ({ satb: x.satb, held: x.held, figures: x.figures, keys: x.keys, lines: x.lines });
  let i = 0, t0 = Date.now();
  for (const p of ids) {
    const f = names.find((g) => got[g] < per); if (!f) break;
    const s = seed * 1000 + i++;
    const xs = [MAIN(p, s), FEATURES[f].off(p, s)]; tried.main.tried++; tried.off.tried++;
    if (xs[0].satb) tried.main.filled++; if (xs[1].satb) tried.off.filled++;
    if (!xs.every((x) => x.satb)) continue;
    const ch = changesOf(xs[0], xs[1]);
    if (!ch.quarters.length) { same[f] = (same[f] || 0) + 1; continue; } // (the weight changed nothing here: no pair to hear)
    trials.push({ id: `${p.id}/weights/${f}`, kind: "versus", variant: `main+no-${f}`, feature: f, aim: FEATURES[f].aim, phrase: p.id, title: p.title, bwv: p.bwv, key: p.key, strong: p.strong,
                  a: side(xs[0]), b: side(xs[1]), labels: ["main", "off"], changes: ch });
    got[f]++;
    process.stderr.write(`\r${trials.length} pairs · ${f} · ${p.id}`.padEnd(50));
  }
  process.stderr.write("\n");
  writeFileSync(out, JSON.stringify({ source: "Kairotic Study 71 · blind, on Study 76 · continuo: the engine as it stands against the same engine with one feature's weight off, the same randomness on both sides, under Bach's soprano (phrases.json, held out), no Bach",
    license: P.license, seed, perVariant: per, kind: "continuo", set: "weights", eighths: true, versus: ["main", "off"], features: Object.fromEntries(names.map((f) => [f, FEATURES[f].aim])),
    drawn: new Date().toISOString().slice(0, 16) + "Z", variants: ["main+off"], trials, controls: [], tried, failures: {}, unchanged: same }));
  console.log(`${trials.length} pairs (${names.map((f) => `${f} ${got[f]}`).join(", ")}) in ${((Date.now() - t0) / 1000).toFixed(0)} s → ${out}; phrases where the weight changed nothing: ${JSON.stringify(same)}`);
}

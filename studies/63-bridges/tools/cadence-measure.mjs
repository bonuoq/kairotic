// SPDX-License-Identifier: MPL-2.0
// Study 63 · bridges: what Bach's cadence table (under-tables' `cadences`, counted on the chorales whose number is not
// a multiple of 5) says of an ending, in bits — Bach's own and ours, on the held-out phrases only. Step 1 (cadences and
// milestones): it measures, it changes nothing.
//   node studies/63-bridges/tools/cadence-measure.mjs bridge [phrases: 150] [seed: 7932] [weights JSON]
//     draws one bass per held-out phrase from under.mjs (the cadence labelled from the bridge's own asked root) and
//     labels Bach's from his four notes; with CADENCE_DECK=<deck.json>, on that deck's phrases instead;
//   node studies/63-bridges/tools/cadence-measure.mjs deck <deck.json> [out.json]
//     labels both sides of every trial of a Study 71 deck from the four notes that sound (functions.mjs' chordOf, as
//     the listener hears them) and writes, per trial id, our label, Bach's, the bits of each and the class of ours:
//     "own" (Bach's label for that phrase), "common" (his table gives it at least 5 % there), "rare" (under 5 %).
// Every cost is cadenceCost's −ln P divided by ln 2: bits.
import { readFileSync, writeFileSync } from "node:fs";
import { underBridge, isHeldOut, cadenceLabel, cadenceContext, cadenceCost } from "../kairotic/under.mjs";
import { UNDER_TABLES } from "../kairotic/under-tables.mjs";
import { chordOf } from "../kairotic/functions.mjs";
import * as C from "../../../packages/rules/assets/continuo.mjs";

const TAB = UNDER_TABLES.cadences, RARE = 0.05;
const PC = { C: 0, "C#": 1, Db: 1, D: 2, "D#": 3, Eb: 3, E: 4, F: 5, "F#": 6, Gb: 6, G: 7, "G#": 8, Ab: 8, A: 9, "A#": 10, Bb: 10, B: 11 };
const kn = (k) => ({ ...k, tonic: String(k.tonic).replace("♯", "#").replace("♭", "b") });

// (an ending's label and its cost in bits, from the last chord's root and the bass's last two notes)
export function cadenceBits(soprano, key, root, bassBefore, bassLast) {
  const label = cadenceLabel(root, bassBefore, bassLast, key), ctx = cadenceContext(soprano, key);
  return { label, ctx, bits: cadenceCost(TAB, ctx, label) / Math.LN2 };
}
// (the same, from the four notes of the phrase's last two quarters)
export function cadenceOfSatb(satb, key) {
  const n = satb.length, ch = chordOf(satb[n - 1]);
  return ch ? cadenceBits(satb.map((c) => c[0]), key, ch.root, satb[n - 2][3], satb[n - 1][3]) : null;
}
const classOf = (ours, bach) => (ours.label === bach.label ? "own" : Math.pow(2, -ours.bits) >= RARE ? "common" : "rare");
const summary = (rows) => {
  const S = { n: rows.length, bach: 0, ours: 0, own: 0, common: 0, rare: 0 };
  for (const r of rows) { S.bach += r.bach.bits; S.ours += r.ours.bits; S[r.class]++; }
  return `${S.n} phrases · Bach's endings ${(S.bach / S.n).toFixed(2)} bits, ours ${(S.ours / S.n).toFixed(2)} · ours his own ${S.own}, another common ${S.common}, another rare ${S.rare} (${(100 * S.rare / S.n).toFixed(0)}%)`;
};

const mode = process.argv[2] || "bridge";
if (mode === "bridge") {
  const DECK = process.env.CADENCE_DECK ? new Set(JSON.parse(readFileSync(process.env.CADENCE_DECK, "utf8")).trials.map((t) => t.phrase)) : null;
  const N = +(process.argv[3] || 150), seed = +(process.argv[4] || 7932), W = process.argv[5] ? JSON.parse(process.argv[5]) : {};
  const P = JSON.parse(readFileSync(new URL("../../_shared/chorales/phrases.json", import.meta.url), "utf8")).phrases.filter((p) => isHeldOut(p) && p.satb.length >= 3)
    .filter((p, i, all) => !process.env.CADENCE_DECK || DECK.has(p.id)).slice(0, N);
  let x = seed; const r = () => ((x = (x * 16807) % 2147483647) - 1) / 2147483646;
  const rows = [];
  for (const p of P) {
    const n = p.satb.length, sop = p.satb.map((c) => c[0]), bach = cadenceOfSatb(p.satb, p.key); if (!bach) continue;
    const U = underBridge({ soprano: sop, key: p.key, strong: p.strong, continuo: C, weights: W, meter: p.meter });
    const y = U.possible ? U.draw(r) : null; if (!y) continue;
    const root = PC[y.chords[n - 1].root] ?? y.chords[n - 1].root, ours = cadenceBits(sop, p.key, root, y.bass[n - 2], y.bass[n - 1]);
    rows.push({ id: p.id, bach, ours, class: classOf(ours, bach) });
  }
  console.log(`bridge (asked roots), weights ${JSON.stringify(W)}: ${summary(rows)}`);
} else if (mode === "deck") {
  const file = process.argv[3], out = process.argv[4], d = JSON.parse(readFileSync(file, "utf8")), rows = [], by = {};
  for (const t of d.trials) {
    if (!t.bridge || !t.bach) continue;
    const key = kn(t.key), bach = cadenceOfSatb(t.bach.satb, key), ours = cadenceOfSatb(t.bridge.satb, key); if (!bach || !ours) continue;
    const row = { id: t.id, variant: t.variant, bach, ours, class: classOf(ours, bach) };
    rows.push(row); (by[t.variant] ||= []).push(row);
  }
  for (const [v, rs] of Object.entries(by)) console.log(`${v}: ${summary(rs)}`);
  if (out) writeFileSync(out, JSON.stringify(Object.fromEntries(rows.map((r) => [r.id, { variant: r.variant, ours: r.ours.label, bach: r.bach.label, oursBits: +r.ours.bits.toFixed(3), bachBits: +r.bach.bits.toFixed(3), class: r.class }])), null, 1));
}

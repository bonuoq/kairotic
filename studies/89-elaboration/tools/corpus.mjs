// SPDX-License-Identifier: MPL-2.0
// Study 89 · the corpus as the engine reads it (Node only): Bach's chorales phrase by phrase (studies/_shared/chorales,
// CC BY-NC-SA: read here, never copied into the engine), grouped by chorale, with the split #353 used: a chorale whose
// number is a multiple of 5 is held out (measured on), the others calibrate.
import { readFileSync } from "node:fs";

const here = (p) => new URL(p, import.meta.url);
export const PHRASES = JSON.parse(readFileSync(here("../../_shared/chorales/phrases.json"), "utf8")).phrases;
export const heldOut = (c) => Number(c) % 5 === 0;

/** The chorales, in order, each {chorale, key, phrases: [{id, soprano, strong, satb}]} (phrases of 3 quarters at least:
 *  a cadence needs three). */
export function chorales() {
  const by = new Map();
  for (const p of PHRASES) {
    if (p.satb.length < 3) continue;
    if (!by.has(p.chorale)) by.set(p.chorale, { chorale: p.chorale, key: p.key, phrases: [] });
    by.get(p.chorale).phrases.push({ id: p.id, soprano: p.satb.map((q) => q[0]), strong: p.strong, satb: p.satb, keys: p.keys, lines: p.lines });
  }
  return [...by.values()];
}

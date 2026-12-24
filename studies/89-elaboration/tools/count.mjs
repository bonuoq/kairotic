// SPDX-License-Identifier: MPL-2.0
// Study 89 · the soft rules' tables, counted in Bach (discussion #731): over the calibration chorales (those whose
// number is not a multiple of 5), every phrase read as the engine reads a candidate — the candidates whose notes are his
// and that pass the hard rules (cadences.cljc's matches?), each weighing 1/k when k readings fit his notes — and each
// counted rule's context and outcome tallied by the rule's own reading (core.cljc's tally). Writes
// engine/cadence_tables.cljc (MPL-2.0, counted from the corpus: its provenance in its header and in THIRD_PARTY.md);
// compile again afterwards.
//   node studies/89-elaboration/tools/count.mjs && node studies/89-elaboration/tools/compile.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { chorales, heldOut } from "./corpus.mjs";
import * as C from "../kairotic/cadences.mjs";
import * as core from "../kairotic/core.mjs";
import * as T from "../kairotic/tonal.mjs";
import * as P from "../kairotic/plan.mjs";

const catalogue = new Map(JSON.parse(readFileSync(new URL("../data/catalogue.json", import.meta.url))).entries.map((e) => [e.id, e]));

/** Bach's reading of each phrase of a chorale: the candidates that sound his notes and pass the hard rules, in the key
 *  the corpus reads at the phrase's end (phrases.json's keys, read from all four voices of the whole phrase: three bass
 *  notes alone often fit more than one key). Where none of them is in that key, all of them. */
export function readings(ch, style = { weights: {}, off: [] }) {
  const problem = C.problem(ch.key, ch.phrases, {});
  const home = T.read_key(ch.key);
  return ch.phrases.map((p, i) => {
    const ctx = { given: problem.given, place: p, index: i, chosen: [] };
    const all = C.candidates(home, p.soprano).filter((c) => C.matches_QMARK_(c, p.satb) && !core.judge(C.all_hard_rules, style, ctx, c).refused);
    // one reading, the catalogue's (engine/reading.cljc: Bach's cadence read from his four voices), where a candidate
    // says it exactly: its key, its bass, its figures and the V's figure; else the candidates in the corpus's key, shared
    const e = catalogue.get(p.id);
    const one = e && all.filter((c) => c.key.name === e.key && c.bass.join() === e.bass.join() && c.figure === e.figure &&
      C.figured_bass(c).join() === e.figured.join());
    if (one && one.length) return [one[0]];
    // else the catalogue's key, bass and V's figure, then its key alone: the corpus's last key can take a half cadence
    // for a close in another key (III4/2 – V/V – V in d minor, ending on A major, read as a 6/4 to an a minor i)
    const near = e && all.filter((c) => c.key.name === e.key && c.bass.join() === e.bass.join() && c.figure === e.figure);
    if (near && near.length) return near;
    const inKey = e && all.filter((c) => c.key.name === e.key);
    if (inKey && inKey.length) return inKey;
    // a phrase the catalogue reads in a key no candidate fits is not counted, rather than counted in a key it is not in
    if (e && e.key) return [];
    const end = T.read_key(p.keys[p.keys.length - 1]).name;
    const his = all.filter((c) => c.key.name === end);
    return his.length ? his : all;
  });
}

const main = import.meta.url === `file://${process.argv[1]}`;
if (main) {
  const tables = {};
  let phrases = 0, read = 0, single = 0;
  const cal = chorales().filter((c) => !heldOut(c.chorale));
  for (const ch of cal) {
    const problem = C.problem(ch.key, ch.phrases, {});
    const R = readings(ch);
    ch.phrases.forEach((p, i) => {
      phrases++;
      const mine = R[i];
      if (!mine.length) return;
      read++; if (mine.length === 1) single++;
      const prevs = i > 0 && R[i - 1].length ? R[i - 1] : [null];
      for (const c of mine) for (const prev of prevs) {
        const ctx = { given: problem.given, place: p, index: i, chosen: prev ? [prev] : [] };
        for (const r of C.counted_rules) if (r.tally !== false) core.tally(tables, r, ctx, c, 1 / (mine.length * prevs.length));
      }
    });
  }
  // the key a phrase closes in is known: the catalogue's (the corpus's reading from all four voices of the whole phrase,
  // where it does not take a minor key's tierce de Picardie for the V of another, data/catalogue.json): counted from there, one per phrase, and not from the readings of three bass notes, which where none fits his
  // key share the phrase among other keys (that once put the subdominant above the dominant in first phrases)
  const kp = C.counted_rules.find((r) => r.id === "cadence/key-by-position");
  tables[kp.table] = {};
  for (const ch of cal) {
    const problem = C.problem(ch.key, ch.phrases, {});
    ch.phrases.forEach((p, i) => {
      const e = catalogue.get(p.id);
      const key = e && e.key ? T.read_key(`${e.key.replace(/m$/, "")} ${e.mode}`) : T.read_key(p.keys[p.keys.length - 1]);
      core.tally(tables, kp, { given: problem.given, place: p, index: i, chosen: [] }, { key, relation: T.relation(problem.given.key, key) }, 1);
    });
  }
  // how often Bach writes again, in a chorale, the cadence (bass and figures) of an earlier phrase that closed in the
  // same key under the same last two soprano notes: from the catalogue's calibration phrases, one count a phrase
  const rp = (tables["repeat-in-chorale"] = {});
  const byChorale = new Map();
  for (const e of catalogue.values()) if (!heldOut(e.chorale) && e.figured) (byChorale.get(e.chorale) || byChorale.set(e.chorale, []).get(e.chorale)).push(e);
  for (const es of byChorale.values()) es.forEach((e, j) => {
    const prev = es.slice(0, j).filter((x) => x.key === e.key && x.soprano.join() === e.soprano.join() && x.hold === e.hold);
    if (!prev.length) return;
    const same = prev.some((x) => x.bass.join() === e.bass.join() && x.figured.join() === e.figured.join());
    const row = (rp[e.mode] ||= {}); row[same ? "same" : "other"] = (row[same ? "same" : "other"] || 0) + 1;
  });
  // the plan of the chorale (engine/plan.cljc): the key each phrase closes in and whether its cadence closes, stays open
  // or deceives, by its place among six (first, early, middle, late, penultimate, last); from the catalogue, one count
  // a phrase, and a phrase whose cadence the catalogue does not name counts only its key
  const pk = (tables["plan-key-by-place"] = {}), pc = (tables["plan-class-by-place"] = {});
  for (const ch of cal) {
    const home = T.read_key(ch.key), n = ch.phrases.length;
    ch.phrases.forEach((p, i) => {
      const e = catalogue.get(p.id);
      if (!e || !e.key) return;
      const row = `${home.mode}|${P.place_of(i, n)}`;
      const key = T.read_key(`${e.key.replace(/m$/, "")} ${e.mode}`);
      const rel = T.relation(home, key) || "far";
      (pk[row] ||= {})[rel] = ((pk[row] ||= {})[rel] || 0) + 1;
      if (e.formula) { const cl = P.class_of(e.formula); (pc[row] ||= {})[cl] = (pc[row][cl] || 0) + 1; }
    });
  }
  // rows and outcomes sorted, counts rounded to 1/1000: the file is the same from one run to the next
  const r3 = (x) => Math.round(x * 1000) / 1000;
  const edn = (o, ind) => "{" + Object.keys(o).sort().map((k, j) => (j ? "\n" + ind : "") + JSON.stringify(k) + " " +
    (typeof o[k] === "object" ? edn(o[k], ind + " ".repeat(JSON.stringify(k).length + 2)) : r3(o[k]))).join("") + "}";
  writeFileSync(new URL("../engine/cadence_tables.cljc", import.meta.url), `;; SPDX-License-Identifier: MPL-2.0
;; Kairotic · Study 89 · the cadence step's tables, counted by tools/count.mjs (do not edit by hand): from ${read} of the
;; ${phrases} phrases of the ${cal.length} chorales of Bach's whose number is not a multiple of 5 (the corpus of
;; studies/_shared/chorales, after Craig Sapp's edition, CC BY-NC-SA 4.0; these counts are MPL-2.0, see THIRD_PARTY.md).
;; {table {row {outcome weight}}}: each phrase weighs 1, shared among the readings that fit his notes.

(ns cadence_tables)

(def tables
  ${edn(tables, "   ")})
`);
  console.log(`${single} read as the catalogue reads them; ${read} of ${phrases} calibration phrases read; ${Object.keys(tables).length} tables, ${Object.values(tables).reduce((s, t) => s + Object.keys(t).length, 0)} rows`);
}

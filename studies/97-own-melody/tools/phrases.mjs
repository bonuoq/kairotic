// SPDX-License-Identifier: MPL-2.0
// Study 97 · do a piece's figures come again in the same order, and does a voice say a motive twice running from the same note, and does it fall silent on a note foreign to its chord? To be read beside what is
// counted in the Orgelbüchlein (README). On chorales kept out of the counts, a note a quarter, two draws each, with no phrase of figures and with the usual one.
// A figure here: two to four notes that begin in a beat of the alto, the tenor or the bass, each with its rhythm and which way it goes, to the next beat too.
//   node studies/97-own-melody/tools/phrases.mjs [part/of, 3/24]          JSON_OUT=file keeps the pieces, to be put together:
//   node studies/97-own-melody/tools/phrases.mjs --read file…             (the README's: the parts 3, 9, 15, 21, 27, 33, 39 and 45 of 48; set on 6, 12, 18 and 24)
import { readFileSync, writeFileSync } from "node:fs";
import * as C from "../kairotic/chorale.mjs";
import * as F from "../kairotic/figure.mjs";
import * as H from "../kairotic/harmony.mjs";
import * as L from "../kairotic/line.mjs";
import * as M from "../kairotic/motive.mjs";
import * as N from "../kairotic/nuance.mjs";
import * as S from "../../95-modulation/kairotic/sound.mjs";
import { loadExamples } from "../../95-modulation/kairotic/load.mjs";
import { corpus } from "./steps.mjs";

const read = process.argv[2] === "--read" ? process.argv.slice(3).map((f) => JSON.parse(readFileSync(f, "utf8"))) : null;
const BH = S.bass_habits(await loadExamples()), parts = (read ? [] : process.argv.slice(2).length ? process.argv.slice(2) : ["3/24"]).map((x) => x.split("/").map(Number)), near = (a, b) => Math.abs(a - b) < 1e-3;
const med = (xs) => { const s = xs.filter((x) => x != null).sort((a, b) => a - b); return s.length ? s[s.length >> 1] : NaN; };
let seed = 1; const rnd = () => (seed = (seed * 48271) % 2147483647) / 2147483647, deal = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/** A voice's figures, one a beat or null: {says (its rhythm and shape), notes}. */
function figures(line, T) {
  const ns = [];
  for (const n of line) {
    if (n.midi == null) continue; const had = ns.at(-1), moves = (n.kind || "").startsWith("motive");
    if (had && (n.tie || (!moves && !had.moves && had.midi === n.midi && near(had.off, n.at / 2)))) { had.off = (n.at + n.len) / 2; continue; }
    ns.push({ on: n.at / 2, off: (n.at + n.len) / 2, midi: n.midi, step: L.step_of(n.midi, n.fifths), moves });
  }
  return Array.from({ length: T }, (_, q) => {
    const h = ns.filter((x) => x.on >= q - 1e-3 && x.on < q + 1 - 1e-3), to = ns.find((x) => near(x.on, q + 1)); if (h.length < 2 || h.length > 4 || !to) return null;
    const all = [...h, to]; if (all.some((x, i) => i && x.on - all[i - 1].off > 0.05)) return null;
    const at = h.map((x) => Math.round((x.on - q) * 4)).join(""); return { says: `${at} ${all.slice(1).map((x, i) => Math.sign(x.step - all[i].step)).join()}`, notes: `${at} ${h.map((x) => x.midi).join()}` };
  });
}
/** Of the groups of n figures running in a voice, how many in 100 come again in the piece; and the same with the figures dealt again. */
function again(voices, n) {
  const runs = []; for (const g of voices) { let r = []; for (const x of [...g, null]) { if (x) r.push(x.says); else { if (r.length) runs.push(r); r = []; } } } if (runs.flat().length < 24) return [null, null];
  const share = (rs) => { const by = {}, all = []; rs.forEach((r, i) => { for (let j = 0; j + n <= r.length; j++) { const k = r.slice(j, j + n).join("|"); all.push([k, i, j]); (by[k] ??= []).push([i, j]); } }); return all.length > 7 ? (100 * all.filter(([k, i, j]) => by[k].some(([a, b]) => a !== i || Math.abs(b - j) >= n)).length) / all.length : null; };
  const lucky = []; for (let z = 0; z < 30; z++) { const d = deal(runs.flat()); let i = 0; lucky.push(share(runs.map((r) => d.slice(i, (i += r.length))))); } return [share(runs), lucky[0] == null ? null : lucky.reduce((a, b) => a + b, 0) / 30];
}
const sets = { "no phrase": { order: "none", same: false }, "the usual one": {} }, got = Object.fromEntries(Object.keys(sets).map((k) => [k, []])), chosen = C.melodies(corpus()).filter((_, i) => parts.some(([p, of]) => i % of === p - 1)); let count = 0;
/** The rests of a voice, and those that come after a note foreign to its chord. */
const stops = Object.fromEntries(Object.keys(sets).map((k) => [k, { all: 0, cut: 0 }]));
function silences(P, x, into) { for (const v of [1, 2, 3]) x.lines[v].forEach((n, i, line) => { const b = line[i - 1]; if (n.midi != null || b?.midi == null) return; into.all++; if (!P.chords.find((k) => k.id === x.ids[Math.floor((n.at - 0.01) / 2)]).pcs.includes(b.midi % 12)) into.cut++; }); }
for (const m of chosen) {
  const c = C.chorale(m, 1), pl = C.plan(c, {}, null); if (pl.some((p) => !p)) continue; const r0 = C.compose(BH, c, pl, { seeds: pl.map(() => 1) }); if (!r0.setting?.voices) continue; count++;
  const P = r0.piece, made = F.usual(P, r0, true, 4);
  for (const [name, { order, same }] of Object.entries(sets)) {
    const r = N.nuanced(P, F.led(P, r0, made, { amount: "bach", seed: 1, order }), { amount: "bach", seed: 1 }), how = { manner: "varied", motives: P.motives.map((_, i) => i).slice(0, C.USED), stock: M.stock(P, r, undefined, undefined, true), links: C.LINKS, graces: "bach", passing: "bach", home: true, same };
    how.counter = M.counters(P, how.stock, how, r)[0]?.id; const W = M.world(P, r, {}, how);
    for (const d of [1, 2]) { const x = M.filled(r, M.draw(W, H.random(d))); got[name].push([1, 2, 3].map((v) => figures(x.lines[v], c.T))); silences(P, x, stops[name]); }
  }
}
for (const x of read || []) { count += x.count; for (const k of Object.keys(got)) { got[k].push(...x.got[k]); stops[k].all += x.stops[k].all; stops[k].cut += x.stops[k].cut; } }
if (process.env.JSON_OUT) writeFileSync(process.env.JSON_OUT, JSON.stringify({ count, got, stops }));
console.log(`${count} chorales, two draws each`);
for (const [name, pieces] of Object.entries(got)) {
  let pairs = 0, twice = 0; for (const p of pieces) for (const g of p) for (let q = 0; q + 1 < g.length; q++) if (g[q] && g[q + 1]) { pairs++; if (g[q].notes === g[q + 1].notes) twice++; }
  console.log(`${name}: groups that come again, in 100 (medians; by chance): ${[2, 3, 4].map((n) => { const x = pieces.map((p) => again(p, n)); return `${n} beats ${med(x.map((y) => y[0])).toFixed(1)} (${med(x.map((y) => y[1])).toFixed(1)})`; }).join(" · ")}; the same notes on the next beat ${((100 * twice) / pairs).toFixed(2)}, of ${pairs}; silences after a note foreign to the chord ${stops[name].cut} of ${stops[name].all}`);
}

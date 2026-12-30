// SPDX-License-Identifier: MPL-2.0
// Study 101 · assist · the kernel's tests, in Node (node studies/101-assist/tests/kernel.mjs) and in the browser (kernel.html).
import * as K from "../kairotic/assist.mjs";

const PC = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };
const note = (x) => ({ name: x, midi: PC[x[0]] + (x[1] === "#" ? 1 : x[1] === "b" && x.length > 2 ? -1 : 0) + 12 * (+x.at(-1) + 1) });
const voice = (s) => s.split(" ").map((x) => (x === "-" ? null : note(x)));
const bassOf = (s) => s.split(" ").map((x) => { const [n, u] = x.split("/"); return { ...note(n), units: +(u || 1) }; });
const DM = { bass: bassOf("d3 c#3 d3 f3 g3 e3 f3 d3 g3 a3 bb3 g3 a3 a2 d3/2"), key: "dm", style: { extends: ["partimento-1", "1.0.0"] } };
const DORIAN = { bass: bassOf("d3 f3 e3 d3 g3 f3 a3 g3 f3 e3 d3/2"), key: "D dorian", style: { extends: ["modal-1", "0.1.0"] } };

export function run() {
  const results = [], notes = [], is = (w, ok) => results.push([w, !!ok]);
  const j = K.assist(DM), U = j.read(voice("f4 a4 a4 f4 g4")).codes;

  // 1 · warnings: an unfinished voice, every breach, and nothing taken away
  const c = j.claims(U);
  is(`an unfinished voice is judged: ${c.map((x) => `unit ${x.at[0][1]}, ${x.note}, ${x.why}`).join("; ")}`, c.length === 1 && c[0].rule === "parallels" && c[0].at[0][1] === 4 && c[0].units.join() === "3,4");
  is("a claim in the form of docs/engines.md", c[0].claim === "assist/parallels" && c[0].by === "partimento-1" && c[0].refused === true && c[0].why.length > 0);
  const bad = j.claims(j.read(voice("d4 c#4 d4 f4 g4")).codes);
  is(`every breach, not only the first (${bad.length})`, bad.length >= 4 && new Set(bad.map((x) => x.at[0][1])).size >= 4);
  is("read up to the first silence", j.read(voice("f4 a4 - f4")).gap === 2);
  is("a note that the key does not spell is said, not judged", j.read([{ name: "e##4", midi: 200 }]).unread.join() === "0");
  is("nothing written: nothing to warn of", j.claims([]).length === 0);

  // 2 · what may come next: counted, and it holds
  const n = j.next(U), sum = n.alternatives.reduce((s, a) => s + BigInt(a.futures), 0n);
  is(`after a warning it still goes on: ${n.ways} ways to the end`, BigInt(n.ways) > 0n);
  is("the ways to the end are those of its notes, added", sum === BigInt(n.ways) && n.remain === n.alternatives.length);
  is("the cheapest first; four of them offered at most, each with how it would go on", n.alternatives.every((a, i, l) => !i || l[i - 1].cost <= a.cost) && n.alternatives.filter((a) => a.offered).length === Math.min(4, n.remain) && n.alternatives[0].tail.length === 3);
  is("each says what it does; the engine chooses none", n.alternatives.every((a) => a.why) && n.chosen === null);
  is("each refused note says why", n.refused.length > 0 && n.refused.every((r) => r.claims[0].refused && r.claims[0].why));
  is("no note is both offered and refused", !n.alternatives.some((a) => n.refused.some((r) => r.code === a.code)));
  const broken = (codes) => j.claims(codes).filter((x) => x.at[0][1] >= U.length);
  is("each note offered breaks nothing", n.alternatives.every((a) => broken([...U, a.code]).length === 0));
  const small = K.assist({ ...DM, bass: bassOf("d3 c#3 d3 a2 d3") });
  let walked = 0; (function go(V) { if (V.length === small.n) { walked++; return; } for (const a of small.next(V, { want: 0 }).alternatives) go([...V, a.code]); })([]);
  is(`the count is exact: ${small.count()} on a short bass, walked one by one: ${walked}`, String(walked) === small.count() && walked > 0);
  is("at the end nothing comes next", j.next(j.best(U)[0].V) === null);

  // 3 · to the end
  const best = j.best(U, 5);
  is("whole lines: they begin as written, reach the end and break nothing more", best.length === 5 && best.every((l) => l.V.length === j.n && l.V.slice(0, U.length).join() === U.join() && broken(l.V).length === 0));
  is("the cheapest first", best.every((l, i) => !i || best[i - 1].cost <= l.cost));
  for (const { id } of K.CRITERIA) {
    const l = K.lines(DM, U, id), far = l.every((a, i) => l.every((b, k) => i === k || a.codes.filter((x, t) => x !== b.codes[t]).length >= 2));
    is(`along ${id}: ${l.length} lines, no two nearly the same, none breaking more`, l.length > 1 && far && l.every((x) => broken(x.codes).length === 0));
  }
  const free = K.lines(DM, [], "leap-size");
  is(`the dearer the leaps, the fewer (${free.map((x) => x.leaps).join(" ")})`, free.at(-1).leaps < free[0].leaps);

  // 4 · its style is data
  const off = K.without(DM.style, "parallels"), jo = K.assist({ ...DM, style: off });
  is("a rule switched off is written in the style, and no longer warns", JSON.stringify(off.rules) === '[["parallels",false]]' && jo.claims(U).length === 0);
  is("…and opens more ways", BigInt(jo.count(U)) > BigInt(j.count(U)));
  is("…switched on again, the style is as it was", JSON.stringify(K.withRule(off, "parallels")) === JSON.stringify(DM.style));
  is("the rules of a style, the one switched off among them", K.rulesOf(off).find((r) => r.id === "parallels").on === false && K.rulesOf(off).every((r) => r.says));
  const heavy = K.weigh(DM.style, "leap-size", 4);
  is("a criterion is a weight of the style; it moves the order, not the count", K.weightsOf(heavy)["leap-size"] === 4 && K.assist({ ...DM, style: heavy }).count(U) === j.count(U) && K.assist({ ...DM, style: heavy }).next(U).alternatives[0].id !== undefined);
  const told = (f) => { try { f(); return ""; } catch (e) { return e.message; } };
  is(`a style that does not exist is told (${told(() => K.assist({ ...DM, style: { extends: "nobody-1" } }))})`, told(() => K.assist({ ...DM, style: { extends: "nobody-1" } })).length > 5);
  is("a style of four voices is told", /4 parts/.test(told(() => K.assist({ ...DM, style: { extends: "chorale-4" } }))));

  // 5 · instead of a written note
  const ins = j.instead(U, 4);
  is(`instead of the G4: ${ins.slice(0, 3).map((x) => x.id).join(", ")} break nothing`, ins[0].breaks === 0 && ins.every((x, i) => !i || ins[i - 1].breaks <= x.breaks) && ins.every((x) => x.code !== U[4]));

  // 6 · another style
  const d = K.assist(DORIAN), dn = d.next(d.read(voice("a4")).codes);
  is(`the modal rules, in D dorian: ${dn.ways} ways after an A4`, BigInt(dn.ways) > 0n && d.by === "modal-1");

  const t0 = performance.now(); K.assist({ ...DM, bass: bassOf("d3 c#3 d3 f3 g3 e3 f3 d3 g3 a3 bb3 g3 f3 a3 d3/2") }).next([]);
  const t1 = performance.now(); j.next(U); j.claims(U); const t2 = performance.now(); K.lines(DM, [], "motion");
  notes.push(`a new bass of 16 units counted in ${Math.round(t1 - t0)} ms; warnings and what may come next in ${(t2 - t1).toFixed(1)} ms; whole lines from nothing in ${Math.round(performance.now() - t2)} ms`);
  return { results, notes };
}

export function report({ results, notes }) {
  for (const [w, ok] of results) console.log((ok ? "  ok   " : "  FAIL ") + w);
  for (const n of notes) console.log("  · " + n);
  const bad = results.filter((r) => !r[1]).length; console.log(`${results.length - bad} / ${results.length}`); return bad ? 1 : 0;
}
if (typeof process !== "undefined" && process.argv?.[1]?.endsWith("101-assist/tests/kernel.mjs")) process.exit(report(run()));

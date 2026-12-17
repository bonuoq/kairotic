// SPDX-License-Identifier: MPL-2.0
// Study 84 · futuribles: the tests of the reader, the corpus and the model. In the browser (tests/kernel.html) and in
// Node:  node -e 'import("./studies/84-futuribles/tests/kernel.mjs").then(async m => process.exit(m.report(await m.run())))'
import { readAll, read, isKw } from "../kairotic/forms.mjs";
import * as C from "../kairotic/corpus.mjs";
import * as F from "../kairotic/futures.mjs";
import * as E from "../kairotic/events.mjs";

const here = (p) => new URL(p, import.meta.url);
const text = async (p) => (typeof process !== "undefined" && process.versions?.node
  ? (await import("node:fs")).readFileSync(here(p), "utf8") : (await fetch(here(p))).text());

/** The corpus as the study reads it: the tutorials and the core help. */
export async function corpus() {
  const cat = (await import(here("../../../docs/tutorials/catalog.mjs").href)).default;
  const help = await text("../../../core/kairotic/help.cljs");
  return [...C.fromTutorials(cat), ...C.fromHelp(help)];
}

export async function run() {
  const results = [], notes = [];
  const is = (w, ok) => results.push([w, !!ok]);

  // the reader
  const f = read('(box :b1 "osc~ 220" 40 110)');
  is("reads a gesture", f.list.length === 5 && isKw(f.list[1], "b1") && f.list[2] === "osc~ 220" && f.list[4] === 110);
  is("strings with escapes, maps, sets, comments", (() => { const [m] = readAll('{:a "x\\"y\\n" :b #{1 2}} ; no'); return m.get(":a") === 'x"y\n' && m.get(":b").set.length === 2; })());

  // the corpus
  const steps = await corpus();
  const n = C.counts(steps);
  is("the tutorials give steps", n.byOrigin.tutorial && n.byOrigin.tutorial.steps >= 40);
  is("the help patches give steps", n.byOrigin.help && n.byOrigin.help.sources >= 60);
  is("every step names its origin, source and intention", steps.every((s) => s.v === C.V && s.origin && s.source && s.intent.en));
  is("no gesture is unread: every code line is events", steps.every((s) => s.events.every((e) => e[0] !== "?")));
  const t = E.tokens(E.lowerAll(["(box :b1 \"mtof\" 40 30)", "(box :b2 \"osc~ 220\" 40 90)", "(connect :b1 0 :b2 0)"]).events).items.map((x) => x.token);
  is("a wire's token is the classes it joins", t[2] === "connect mtof 0 → osc~ 0");
  // the data, not the code: the same changes give the same tokens, as code or as the history keeps them
  const code = ['(box :b1 "osc~ 220" 40 90)', '(box :b2 "gain~ 0.3" 40 140)', "(connect :b1 0 :b2 0)", '(text! :b2 "gain~ 0.1")', "(move :b1 60 90)", "(disconnect :b1 0 :b2 0)", "(delete :b1)"];
  const hist = [["box", "b1", "osc~ 220", 40, 90], ["batch", [["box", "b2", "gain~ 0.3", 40, 140], ["connect", "b1", 0, "b2", 0]]], ["text", "b2", "gain~ 0.1"], ["move", "b1", 60, 90], ["disconnect", "b1", 0, "b2", 0], ["delete", "b1"]];
  const tc = E.tokens(E.lowerAll(code).events).items, th = E.tokens(hist).items;
  is("a history (with a batch) and the code that made it give the same tokens", tc.map((x) => x.token).join("|") === th.map((x) => x.token).join("|"));
  is("…a change of value is its own token, a move is layout, a deletion names its class",
     tc[3].token === "text gain~" && tc[4].kind === "layout" && tc[5].token === "disconnect osc~ 0 → gain~ 0" && tc[6].token === "delete osc~");
  is("a box written again with another text is a change of its text, as the Code tab makes it",
     E.lowerAll(['(box :b1 "osc~ 220" 40 90)', '(box :b1 "osc~ 440" 40 90)']).events[1].join(" ") === "text b1 osc~ 440");
  is("an edit of a box's data is named by the box's class and the edit",
     E.tokens(E.lowerAll(['(box :b1 "canvas" 40 90)', "(axis :b1 :x 0 16)"]).events).items[1].token === "in canvas axis");
  notes.push(`corpus: ${n.steps} steps, ${n.gestures} gestures, ${n.events} events (${n.kinds.work} work, ${n.kinds.layout} layout, ${n.kinds.mark} keyframes), ${n.vocabulary} tokens — tutorials ${n.byOrigin.tutorial.sources} (${n.byOrigin.tutorial.steps} steps, ${n.byOrigin.tutorial.gestures} gestures), help ${n.byOrigin.help.sources} (${n.byOrigin.help.steps} steps, ${n.byOrigin.help.gestures} gestures)`);

  // the model
  const M = F.train(C.sequences(steps), { steps });
  const { patch, history } = F.fromCode(['(box :b1 "osc~ 220" 40 90)', '(box :b2 "gain~ 0.3" 40 140)']);
  const fs = F.futuribles(M, patch, history);
  is("futuribles of osc~ and gain~: five, likeliest first, p summing to at most 1", fs.length === 5 && fs.every((x, i) => i === 0 || x.p <= fs[i - 1].p) && fs.reduce((a, x) => a + x.p, 0) <= 1.0001);
  // the corpus writes a patch's boxes first and its wires after, so a dac~ comes before the wire; the first wire offered
  // is the osc~ into the gain~
  is("…the first is the dac~ that patches like it end in; the first wire, osc~ into gain~", fs[0].token === "box dac~" && fs.find((x) => x.code.startsWith("(connect")).code === "(connect :b1 0 :b2 0)");
  notes.push("after osc~ and gain~: " + fs.map((x) => `${x.token} ${(100 * x.p).toFixed(0)}%`).join(" · "));
  const g = F.fromCode(['(box :b1 "osc~ 220" 40 90)', '(box :b2 "gain~ 0.3" 40 140)', "(connect :b1 0 :b2 0)"]);
  const f2 = F.futuribles(M, g.patch, g.history);
  is("…and once wired, it no longer offers that wire", !f2.some((x) => x.code === "(connect :b1 0 :b2 0)"));
  is("…a box offered is ready to play: the next id, its commonest arguments", f2.filter((x) => x.code.startsWith("(box")).every((x) => x.code.startsWith("(box :b3 ")));
  notes.push("then: " + f2.map((x) => `${x.token} ${(100 * x.p).toFixed(0)}%`).join(" · "));

  // leaving each source out: v2 (events) against v1 (code lines), on the same boxes and wires
  const r = F.evaluate(C.events(steps), steps), r1 = F.evaluate(C.events1(steps), steps), ra = F.evaluate(C.events(steps), steps, F.anyWork);
  const pc = (x, q = r) => (100 * x / q.n).toFixed(1) + "%";
  is("held out, the model is better than the commonest tokens", r.top5 > r.base5 && r.top1 > r.base1);
  is("v1 and v2 are measured on the same gestures", r.n === r1.n && r.known === r1.known);
  is("every event of the work is measured, and v2 offers some of the changes v1 could not", ra.n > r.n && ra.top5 > r.top5);
  notes.push(`held out (${r.n} boxes and wires): first futurible v2 ${pc(r.top1)} (${r.top1}), v1 ${pc(r1.top1, r1)} (${r1.top1}); among five v2 ${pc(r.top5)} (${r.top5}), v1 ${pc(r1.top5, r1)} (${r1.top5}); offerable ${pc(r.known)}; the commonest tokens ${pc(r.base1)}, ${pc(r.base5)}`);
  notes.push(`every event of the work (${ra.n}): first ${pc(ra.top1, ra)}, among five ${pc(ra.top5, ra)}; of the ${ra.n - r.n} that are not boxes or wires, ${ra.top1 - r.top1} first and ${ra.top5 - r.top5} among five`);
  return { results, notes };
}

export function report({ results, notes }) {
  const bad = results.filter((r) => !r[1]);
  for (const [w, ok] of results) console.log((ok ? "  ok   " : "  FAIL ") + w);
  for (const s of notes) console.log("  · " + s);
  console.log(`${results.length - bad.length} / ${results.length} passed`);
  return bad.length ? 1 : 0;
}

// SPDX-License-Identifier: MPL-2.0
// Study 80 · answer: the tests of the strategies and their engines, on Study 78's six streams. In the browser
// (tests/kernel.html) and in Node:
//   node -e 'import("./studies/80-answer/tests/kernel.mjs").then(async m => process.exit(m.report(await m.run())))'
import { readEdn, readText } from "../../75-voice/kairotic/edn.mjs";
import * as C from "../kairotic/choose.mjs";
import * as A from "../kairotic/answer.mjs";
import * as E from "../../78-listen/kairotic/ear.mjs";
import * as S from "../../78-listen/tests/streams.mjs";

const J = (x) => JSON.stringify(x);

export async function run() {
  const results = [], notes = [];
  const is = (what, ok) => results.push([what, !!ok]);
  const listen = readEdn(await readText(new URL("../../78-listen/listen.edn", import.meta.url)));
  const file = readEdn(await readText(new URL("../strategies.edn", import.meta.url)));

  is("strategies.edn read: seven strategies, each with :when, :do and :why", file.strategies.length === 7 && file.strategies.every((s) => s.when && s.do && s.do.engine && s.why));
  is("…each engine one of the engines here", file.strategies.every((s) => A.ENGINES[s.do.engine]));

  // ── the tests of :when ──
  const ev = { event: "ear/phrase-end", close: "open", density: 2.5, match: null, shape: "arch", "key-recent": { scale: "in", confidence: 0.9 } };
  is("a value equal; nil absent; :any present", C.test("open", ev.close) && C.test(null, ev.match) && !C.test("any", ev.match) && C.test("any", ev.shape));
  is("[:< x] [:>= x] [:between a b] [:in …]", C.test(["<", 3], 2.5) && !C.test([">=", 3], 2.5) && C.test(["between", 2, 3], 2.5) && C.test(["in", "falling", "arch"], "arch") && !C.test(["in", "falling"], "arch"));
  is("a map goes into the event's map", C.holds({ "key-recent": { scale: "in", confidence: [">=", 0.5] } }, ev) && !C.holds({ "key-recent": { scale: "yo" } }, ev));
  is("a test on a field that is not there does not hold", !C.test(["<", 3], undefined));
  is("the strategies that hold of an open phrase, not dense: bring-home", file.strategies.filter((s) => C.holds(s.when, ev)).map((s) => s.id).join() === "bring-home");
  let threw = false; try { C.test(["≈", 1], 1); } catch (e) { threw = true; }
  is("an unknown test is an error, not a silent no", threw);

  // ── the chooser ──
  const r1 = C.rng(7), r2 = C.rng(7);
  is("the seeded random repeats itself", J([r1(), r1(), r1()]) === J([r2(), r2(), r2()]));
  const two = { strategies: [{ id: "a", when: {}, do: { engine: "silence" }, weight: 1 }, { id: "b", when: {}, do: { engine: "echo" }, weight: 1 }], chooser: { seed: 3 } };
  const ch = C.chooser(two), seq = Array.from({ length: 12 }, () => ch.choose([{}]).strategy.id);
  is(`never the same twice in a row (${seq.join("")})`, seq.every((x, i) => i === 0 || x !== seq[i - 1]));
  const heavy = { strategies: [{ id: "a", when: {}, do: { engine: "silence" }, weight: 9, repeat: true }, { id: "b", when: {}, do: { engine: "echo" }, weight: 1, repeat: true }], chooser: { seed: 5 } };
  const hc = C.chooser(heavy), counts = { a: 0, b: 0 };
  for (let i = 0; i < 1000; i++) counts[hc.choose([{}]).strategy.id]++;
  is(`weights: 9 to 1 chosen about so (${counts.a}:${counts.b})`, counts.a > 850 && counts.a < 950);
  const pri = C.chooser({ strategies: [{ id: "a", when: {}, do: { engine: "silence" }, weight: 99 }, { id: "b", when: {}, do: { engine: "echo" }, priority: 1, repeat: true }] });
  is("a higher :priority wins whatever the weights", Array.from({ length: 20 }, () => pri.choose([{}]).strategy.id).every((x) => x === "b"));
  const none = C.chooser({ strategies: [{ id: "x", when: { close: "open" }, do: { engine: "echo" } }], chooser: { otherwise: "silence" } });
  is("nothing holds: :otherwise, saying so", none.choose([{ close: "closed" }]).strategy.do.engine === "silence" && none.choose([{ close: "closed" }]).why === "no strategy holds");

  // ── the engines, in D yo and E in ──
  const yoD = A.scaleOf({ tonic: "D", scale: "yo" }, listen.scales), inE = A.scaleOf({ tonic: "E", scale: "in" }, listen.scales);
  is("a scale's steps: D yo D4 E4 G4 is 0 1 2 of octave 5 (D4 = 62)", yoD.deg(62) === 25 && yoD.deg(64) === 26 && yoD.deg(67) === 27 && yoD.midi(25) === 62 && yoD.midi(30) === 74);
  is("a note outside the scale goes to the nearest tone (Eb4 in D yo → D4; C#5 → D5)", yoD.deg(63) === 25 && yoD.midi(yoD.deg(73)) === 74);
  const phr = (ms, ev2) => ({ notes: ms.map((m, i) => ({ t: i * 0.4, dur: i === ms.length - 1 ? 1.2 : 0.36, midi: m, vel: 70 })),
                               event: { register: { low: Math.min(...ms) }, length: ms.length * 0.4 + 0.8, pulse: { ioi: 0.4 }, match: null, ...ev2 } });
  const inScale = (ns, S) => ns.every((n) => S.steps.includes(((n.midi - S.pc) % 12 + 12) % 12));
  const ison = A.ENGINES.ison(phr([64, 65, 69, 71]), { octave: -1, length: 1 }, inE);
  is("ison: E and B under the phrase, an octave lower (E2 B2 under E4), held the phrase's length", J(ison.notes.map((n) => n.midi)) === "[52,59]" && ison.notes[0].dur === 2.4);
  const echo = A.ENGINES.echo(phr([62, 64, 67, 69, 71]), { notes: 3, octave: -1, slower: 2 });
  is("echo: the last three an octave down, twice as slow", J(echo.notes.map((n) => n.midi)) === "[55,57,59]" && echo.notes[1].t === 0.8);
  const mir = A.ENGINES.mirror(phr([64, 65, 69, 71, 69]), { around: "last" }, inE);
  is("mirror in E in: E F A B A around A → C B A F A, in the scale", J(mir.notes.map((n) => n.midi)) === "[72,71,69,65,69]" && inScale(mir.notes, inE));
  const cl = A.ENGINES.close(phr([64, 65, 69, 71, 72, 77]), { to: "tonic" }, inE);
  is("close: from F5 by step to the nearest E (E5), held", J(cl.notes.map((n) => n.midi)) === "[76]" && cl.notes[0].dur >= 1);
  const cl2 = A.ENGINES.close(phr([62, 64, 67, 71]), { to: "tonic" }, yoD);
  is("close: from B4 in D yo, one step up to D5", J(cl2.notes.map((n) => n.midi)) === "[74]");
  const cl3 = A.ENGINES.close(phr([62, 64, 67]), {}, yoD);
  is("close: from G4 in D yo, the nearer D is below: E4 D4", J(cl3.notes.map((n) => n.midi)) === "[64,62]" && inScale(cl3.notes, yoD));
  const ctx = { line: {} };
  const ln = A.ENGINES.line(phr([76, 77, 81, 81, 83], { match: { melody: "haiku", line: 1, transpose: 12 } }), { melody: "haiku", next: true, sing: ["a", "b", "c"] }, inE, ctx, listen);
  is("line: after the haiku's first line played an octave up, its second, an octave up, with its words", J(ln.notes.map((n) => n.midi)) === J(listen.melodies.haiku[1].map((m) => m + 12)) && ln.sing.text === "b" && ln.sing.line === 2);
  const ln3 = A.ENGINES.line(phr([69, 65, 64, 65, 64], { match: { melody: "haiku", line: 3, transpose: 0 } }), { melody: "haiku", next: true }, inE, ctx, listen);
  is("line: after the last line, the first again", J(ln3.notes.map((n) => n.midi)) === J(listen.melodies.haiku[0]));

  // ── the duet: every stream answered ──
  for (const st of S.STREAMS) {
    const ans = A.duet(st.notes, listen, file), ph = E.hear(st.notes, listen).filter((e) => e.event === "ear/phrase-end");
    is(`${st.name}: one answer for each phrase (${ans.length} of ${ph.length})`, ans.length === ph.length);
    is(`${st.name}: each answer after its phrase, and in the scale heard`, ans.every((a, i) => a.t > ph[i].t && a.notes.every((n) => n.t >= a.t) &&
      (a.engine === "echo" || inScale(a.notes, A.scaleOf(ph[i]["key-recent"], listen.scales)))));
    is(`${st.name}: never the same strategy twice in a row, but one that may repeat`, ans.every((a, i) => i === 0 || a.strategy !== ans[i - 1].strategy || file.strategies.find((s) => s.id === a.strategy).repeat));
    notes.push(`${st.name}: ` + ans.map((a) => a.strategy + (a.sing ? ` "${a.sing.text}"` : "")).join(" · "));
    // live, as the notes end and time passes: the same answers
    const L = A.answerer(listen, file), out = [], ns = [...st.notes].sort((a, b) => a.t - b.t), pending = [];
    let t = 0, i = 0; const last = Math.max(...ns.map((n) => n.t + n.dur)) + 3;
    while (t < last) {
      while (i < ns.length && ns[i].t <= t) pending.push(ns[i++]);
      while (pending.length && pending[0].t + pending[0].dur <= t) out.push(...L.note(pending.shift()));
      if (!pending.length) out.push(...L.at(t));
      t = Math.round((t + 0.05) * 1000) / 1000;
    }
    is(`${st.name}: live, the same answers`, J(out) === J(ans));
  }
  {
    const ans = A.duet(S.HAIKU.notes, listen, file);
    is("3 · haiku: each line played answered by the next, sung (2, 3, 1)", ans.slice(0, 3).every((a) => a.strategy === "next-line") && ans.slice(0, 3).map((a) => a.sing.line).join("") === "231");
    const yi = A.duet(S.YO_IN.notes, listen, file);
    is("5 · yo-a-in: a key change grounded by an ison (where it is told)", yi.some((a) => a.strategy === "ground"));
    const dn = A.duet(S.DENSITY.notes, listen, file);
    is("4 · densidad: the fastest phrase left alone or shadowed, never answered with more notes than it had", dn[3] && ["stay-out", "echo-low"].includes(dn[3].strategy) || dn[3].notes.length < 33);
    const again = A.duet(S.HAIKU.notes, listen, file);
    is("the same notes and file, the same answers", J(again) === J(ans));
    const f2 = { ...file, chooser: { ...file.chooser, seed: 99 } };
    const many = S.STREAMS.map((st) => A.duet(st.notes, listen, f2).map((a) => a.strategy).join()).join("|");
    const base = S.STREAMS.map((st) => A.duet(st.notes, listen, file).map((a) => a.strategy).join()).join("|");
    is("another seed, other choices (somewhere)", many !== base);
  }

  // ── the strategies run as a plan (Study 83, #614): the answers are the ones the chooser alone gave ──
  {
    const byChooser = (notes, f) => {
      const L = E.listener(listen), ch = C.chooser(f), out = [];
      const moment = (evs) => { if (evs.some((e) => e.event === "ear/phrase-end")) { const p = ch.choose(evs); if (p) out.push(`${p.strategy.id}:${p.candidates.join("/")}`); } };
      for (const n of [...notes].sort((a, b) => a.t - b.t || a.midi - b.midi)) moment(L.note(n));
      moment(L.at(Infinity));
      return out.join();
    };
    const byPlan = (notes, f) => A.duet(notes, listen, f).map((a) => `${a.strategy}:${a.candidates.join("/")}`).join();
    for (const f of [file, { ...file, chooser: { ...file.chooser, seed: 99 } }])
      is(`answered through Study 83's plan, the same strategies and candidates as the chooser alone (seed ${f.chooser.seed}, six streams)`,
         S.STREAMS.every((st) => byPlan(st.notes, f) === byChooser(st.notes, f)));
  }
  return { results, notes };
}

export function report({ results, notes }) {
  const bad = results.filter((r) => !r[1]);
  console.log(results.map(([w, ok]) => (ok ? "  ok   " : "  FAIL ") + w).join("\n"));
  console.log(notes.map((s) => "  · " + s).join("\n"));
  console.log(`${results.length - bad.length} / ${results.length} passed`);
  return bad.length ? 1 : 0;
}

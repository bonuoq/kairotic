// SPDX-License-Identifier: MPL-2.0
// Study 93 · tetrachord: the kernel's tests. In the browser (tests/kernel.html) and in Node:
//   node -e 'import("./studies/93-tetrachord/tests/kernel.mjs").then(async m => process.exit(m.report(await m.run())))'
import * as K from "../../91-topoi/kairotic/contract.mjs";
import { holds } from "../../80-answer/kairotic/choose.mjs";
import { FIGURES } from "../../64-florid/kairotic/florid.mjs";
import { tetrachord, loadMoulds, PLACES, skeleton as S, diminution as G } from "../kairotic/tetrachord.mjs";
import { add, wayTo, decision, exported } from "../kairotic/choices.mjs";
import { FUX_COSTS } from "../../64-florid/kairotic/measure.mjs";
import { score } from "../kairotic/mei.mjs";

const sum = (xs) => xs.reduce((a, b) => a + b, 0);

export async function run() {
  const results = [], notes = [], is = (what, ok) => results.push([what, !!ok]);
  const M = await loadMoulds(), style = M.style;

  // ── the moulds and the figures, as data ──
  is(`${M.skeletons.length} skeletons and ${M.figures.length} figures, without problems`, !K.problems([...M.skeletons, ...M.figures]).length);
  let cases = 0; const differ = [];
  for (const f of FIGURES) {
    const d = M.figures.find((x) => x.id === `figure/${f.id}`);
    for (let s = -8; s <= 8; s++) for (const sus of [true, false]) for (const tie of [true, false]) {
      const x = { sus, tie }; cases++;
      const theirs = f.fits(s, x) ? (f.variants || [{}]).map((v) => f.shape(s, { ...x, ...v }).map((y) => y + 0).join()).join("|") : null;
      const ours = d && holds(d.when, { steps: s, suspended: sus, held: tie }) ? G.variantsOf(d).map((v) => G.shapeOf(v.notes, s).join()).join("|") : null;
      if (!d || ours !== theirs || d.cells.join() !== f.cells.join() || d.free.join() !== f.free.join()) differ.push(`${f.id} ${s} ${sus} ${tie}`);
    }
  }
  is(`the figures say as data what Study 64's functions do: ${cases} cases${differ.length ? ", not " + differ.slice(0, 3) : ""}`, !differ.length && FIGURES.length === M.figures.length);

  // ── every mode, both places, both readings of the four notes ──
  const ctxOf = (sys, tr) => G.contextOf(sys.g, tr.skeleton.U);
  const sounds = (sys, tr) => {
    // what is heard, checked by itself: bars filled, on each strong half bar a consonance or a suspension that was
    // prepared and goes down by step, and nothing dissonant after a dissonance
    const { g } = sys, U = tr.skeleton.U, V = U.map((c, t) => S.vertical(g.K, ...(g.place === "above" ? [c, g.units[t]] : [g.units[t], c])));
    return sum(tr.voice.map((n) => n.len)) === 32 && tr.voice.every((n, i) => n.on === sum(tr.voice.slice(0, i).map((x) => x.len))) &&
      V.every((v, t) => t % 2 || v.consonant || (t > 0 && U[t - 1] === U[t] && S.D(U[t + 1]) === S.D(U[t]) - 1)) && V.every((v) => v.steps >= 0) &&
      style.ends.includes(V[6].cls === 0 ? 8 : V[6].cls + 1);
  };
  for (const place of ["above", "below"]) for (const line of ["tear", "final"]) {
    const bad = [], n = [];
    for (const mode of Object.keys(S.MODES)) {
      const sys = tetrachord(M, { mode, line, place });
      n.push(`${mode} ${sys.lines}`);
      for (const seed of [null, 1, 2]) {
        const tr = sys.run({ seed });
        if (tr.length !== PLACES.end || K.traceProblems(tr).length || !tr.voice || !sounds(sys, tr) || tr.some((e) => !e.chosen)) bad.push(`${mode}, seed ${seed}`);
      }
    }
    is(`${line}, ${place}: a voice in each of the six modes, three times, its trace whole and its dissonances in order${bad.length ? ": not " + bad.join("; ") : ""}`, !bad.length);
    notes.push(`skeletons, ${line} ${place}: ${n.join(", ")}`);
  }

  // ── the counts are of lines that are there ──
  {
    const sys = tetrachord(M, { mode: "ionian" }), tr = sys.run(), prinner = tr[0].alternatives.find((a) => a.id === "skeleton/prinner");
    is(`A G F E in C: the Prinner (${tr.skeleton.names.join(" ")}), and its ${prinner.futures} lines are its first note's ways on`,
       tr[0].chosen === "skeleton/prinner" && tr.skeleton.names.join(" ") === "F3 F3 E3 E3 D3 D3 C3" && sum(tr[1].alternatives.map((a) => +a.futures)) === +prinner.futures);
    const rhythms = tr.slice(PLACES.rhythm, PLACES.figures), figs = tr.slice(PLACES.figures);
    const at = figs.map((e) => e.alternatives.length), one = tetrachord(M, { mode: "ionian" }).run({ pins: { [PLACES.figures + 1]: figs[1].alternatives[1].id } });
    is(`the figures' ways on multiply: ${figs[0].alternatives[0].futures} from the first half bar`, sum(figs[0].alternatives.map((a) => +a.futures)) >= at[1]);
    is("fixing a figure leaves the skeleton and the rhythm as they were", one.skeleton.names.join() === tr.skeleton.names.join() && one.slice(PLACES.rhythm, PLACES.figures).every((e, i) => e.chosen === rhythms[i].chosen) && one[PLACES.figures + 1].by === "musician");
    const both = tetrachord(M, { mode: "ionian", rules: "both" }), c = tetrachord(M, { mode: "ionian", rules: "counterpoint" }), p = tetrachord(M, { mode: "ionian", rules: "partimento" });
    is(`two sets of rules: ${c.lines} lines by counterpoint, ${p.lines} by partimento, ${both.lines} by both, ${sys.lines} by either`, c.lines + p.lines - both.lines === sys.lines && both.lines > 0 && both.lines < c.lines);
  }

  // ── the lament: 8 7 6 5 in the bass ──
  {
    const sys = tetrachord(M, { mode: "aeolian", place: "below" }), tr = sys.run({ pins: { 0: "skeleton/tenths" } }), sus = sys.run({ pins: { 0: "skeleton/seventh-sixth" } });
    is(`tenths over A G F E close on a major 3rd (${tr.skeleton.names.join(" ")})`, tr.skeleton.names[6] === "G♯3");
    is(`the seventh bound in with a sixth is there too (${sus.skeleton.names.join(" ")}; bound ${sus.skeleton.facts.bound})`, /7/.test(sus.skeleton.facts.bound) && ctxOf(sys, sus).some((x) => x.suspended));
    const octave = sys.run({ pins: { 0: "skeleton/rule-of-the-octave" } });
    const plain = [null, 1, 2, 3, 4, 5].every((seed) => { const x = sys.run({ seed, pins: { 0: "skeleton/rule-of-the-octave" } }); return !x[0].warning && sounds(sys, x); });
    is(`the Rule of the Octave gives the chords, and the style still prepares every dissonance (${octave.skeleton.names.join(" ")}; five draws more)`, plain);
  }

  // ── what the musician fixes ──
  {
    const sys = tetrachord(M, { mode: "aeolian", place: "below" }), base = sys.run(), e = base[3], no = e.refused.find((r) => /^(counterpoint|partimento)\//.test(r.claims[0].rule));
    const tr = sys.run({ pins: { 3: no.id } });
    is(`a refused note fixed (${no.id} in bar 2) stays, with its rule: ${tr[3].warning}`, tr[3].chosen === no.id && tr[3].by === "musician" && tr[3].warning && tr.skeleton.names[2] === no.id);
    const cell = sys.run({ pins: { [PLACES.rhythm]: "Q" } });
    is("a rhythm fixed: the figures below are made for it", cell[PLACES.rhythm].chosen === "Q" && base[PLACES.rhythm].chosen !== "Q" && /\/Q$/.test(cell[PLACES.figures].chosen));
    const fig = base[PLACES.figures + 1], bad = fig.refused[0], kept = bad && sys.run({ pins: { [PLACES.figures + 1]: bad.id } })[PLACES.figures + 1];
    is(`a refused figure fixed stays, with its rule${kept ? `: ${kept.warning}` : ""}`, kept && kept.chosen === bad.id && kept.warning);
    const none = sys.run({ off: M.figures.map((f) => f.id) });
    is("every figure switched off: the skeleton is left, and nothing is claimed", none.skeleton && none.slice(PLACES.figures).every((x) => x.chosen === null && x.remain === 0));
  }
  {
    // the style's rules, switched off, refuse nothing
    const free = { ...M, style: { ...style, rules: { "two-dissonances": false, "dissonance-under-parallels": false } } };
    const pins = { [PLACES.rhythm]: "QE" }, first = (m) => tetrachord(m, { mode: "aeolian", place: "below" }).run({ pins });
    const on = first(M), off = first(free), by = on[PLACES.figures].refused.filter((r) => r.claims[0].rule === "surface/two-dissonances").map((r) => r.label);
    is(`never two dissonances together: ${by.join(", ")} refused, the rhythm kept with its warning; with the rule off, ${off[PLACES.figures].alternatives.length} of them possible`,
       by.length === 2 && on[PLACES.rhythm].warning && off[PLACES.figures].alternatives.length === 2 && !off[PLACES.rhythm].warning);
  }
  for (const spec of [{ mode: "aeolian" }, { mode: "phrygian", place: "below", line: "final" }]) {
    const sys = tetrachord(M, spec), ps = K.promises(sys), no = ps.filter((p) => p.kept === false);
    is(`${sys.given}: what every system promises${no.length ? ": not " + no.map((p) => `${p.id} (${p.why})`).join("; ") : ""}`, !no.length);
  }

  // ── the tree, and the styles ──
  {
    const fux = M.styles.find((s) => s.id === "style/florid-2");
    is("the style after Fux costs what Study 64 fitted to him (FUX_COSTS)", Object.entries(FUX_COSTS.figures).every(([f, x]) => fux.figures[`figure/${f}`] === x) && Object.entries(FUX_COSTS.cells).every(([c, x]) => fux.cells[c] === x));
  }
  {
    const bad = [], first = {};
    for (const st of M.styles) for (const place of ["above", "below"]) {
      const sys = tetrachord({ ...M, style: st }, { mode: "aeolian", place }), tr = sys.run(), levels = sys.tree(tr);
      first[st.id + " " + place] = tr[0].chosen;
      const whole = levels.length === 4 && levels.every((l) => l.nodes.filter((n) => n.chosen).length === 1 && l.nodes.length <= l.total) && !K.traceProblems(tr).length;
      // (choosing a branch, over those it hangs from, gives that branch, and by nobody's rule is it refused)
      let above = {};
      for (const l of levels) {
        for (const n of l.nodes) {
          const to = sys.run({ pins: { ...above, ...n.pins } }), there = sys.tree(to).find((x) => x.step === l.step).nodes.find((x) => x.chosen);
          if (!there || there.id !== n.id || to.some((e) => e.warning)) bad.push(`${st.id} ${place} ${l.step} ${n.label}`);
        }
        above = { ...above, ...l.nodes.find((n) => n.chosen).pins };
      }
      if (!whole) bad.push(`${st.id} ${place}: not whole`);
    }
    is(`the tree: every branch shown can be chosen, without a warning, in ${M.styles.length} styles${bad.length ? ": not " + bad.slice(0, 3).join("; ") : ""}`, !bad.length);
    is(`each style proposes its own first (in the bass: ${M.styles.map((st) => first[st.id + " below"].replace("skeleton/", "")).join(", ")})`, new Set(M.styles.map((st) => first[st.id + " below"])).size === 3);
    const sys = (st) => tetrachord({ ...M, style: st }, { mode: "aeolian", place: "below", rules: "either" }), ids = (st) => sys(st).run()[0].alternatives.map((a) => a.id).sort().join();
    is("what a style does not recommend is still there: the same moulds in the three", new Set(M.styles.map(ids)).size === 1);
    const mine = { ...style, recommends: ["skeleton/fifths-thirds"] }, tr = sys(mine).run();
    is("a recommendation changed: the first proposed changes with it, and its branch says so", tr[0].chosen === "skeleton/fifths-thirds" && sys(mine).tree(tr)[0].nodes.filter((n) => n.recommended).map((n) => n.id).join() === "skeleton/fifths-thirds");
    const few = sys(style), t0 = few.run(), more = few.tree(t0, { more: { skeleton: 12 } })[1].nodes.length;
    is(`more branches asked, more shown (${few.tree(t0)[1].nodes.length}, then ${more})`, more === 12);
    const used = (f, x) => { const s2 = sys({ ...style, figures: { [f]: x } }); return sum(t0[0].alternatives.map((m) => s2.run({ pins: { 0: m.id } }).filter((e) => (e.chosen || "").startsWith(f)).length)); };
    const figs = ["figure/skip", "figure/turn"].map((f) => [f, used(f, 0), used(f, 3)]);
    is(`what a style makes a figure cost moves the choice (${figs.map(([f, a, b]) => `${f.replace("figure/", "")} ${a} times at 0, ${b} at 3`).join("; ")}, over every mould)`, figs.every(([, a, b]) => a >= b) && figs.some(([, a, b]) => a > b));
  }
  {
    // the choices: back to one, another made there: a branch, and the first way is still there
    let h = { choices: [], here: null };
    const sys = tetrachord(M, { mode: "aeolian" }), level = sys.tree(sys.run())[0];
    for (const event of ["a", "b"]) h = add(h.choices, h.here, { type: "material", event, trace: decision(level), state: {} });
    h = add(h.choices, 0, { type: "parameter", event: "c", state: {} });
    is("the choices: going back and choosing again makes a branch, and nothing is lost", wayTo(h.choices, 1).join() === "0,1" && wayTo(h.choices, 2).join() === "0,2" && h.choices.length === 3 && h.here === 2);
    is("…each decision in the trace's form, and all of it exported", !K.traceProblems([h.choices[0].trace]).length && exported(h.choices, {}).choices.length === 3);
  }

  // ── a melody of any length given above: the bass under a chorale's soprano (Study 89) ──
  {
    const strong = [true, false, true, false, true, false, true, false], midis = [67, 67, 69, 71, 72, 71, 69, 67];
    const g = S.givenOfLine({ key: { tonic: "G", mode: "major" }, midis, strong }), J = S.judges(g, { ends: [8, 3, 5] });
    const G2 = g.others.filter((c) => S.midi(g.K, c) % 12 === 7);
    const ls = S.bestLines(g, J, { width: 60, allow: { 7: G2 } });
    const allowed = (l) => l.sets.every((set) => l.U.every((c, t) => !J[set](l.U.slice(0, t), t, c)));
    is(`under a melody: ${ls.length} basses, each allowed at every note by the sets it names, cheapest first, ending on G as asked`,
       ls.length > 0 && ls.every(allowed) && ls.every((l, i) => i === 0 || ls[i - 1].cost <= l.cost) && ls.every((l) => S.midi(g.K, l.U[7]) % 12 === 7) && g.n === 8);
    is("…and the tetrachord's own seven half bars are what it was: the same skeleton", S.n_of({}) === 7 && S.strong_of({}).join() === "0,2,4,6");
  }

  // ── as MEI ──
  {
    const sys = tetrachord(M, { mode: "dorian" }), tr = sys.run(), { mei } = score(sys, tr), three = score(sys, tr, true).mei;
    is("as MEI: two staves for the app, a third with the skeleton for the page", (mei.match(/<staffDef /g) || []).length === 2 && (three.match(/<staffDef /g) || []).length === 3 && (mei.match(/<measure /g) || []).length === 4);
  }
  return { results, notes };
}

export function report({ results, notes }) {
  for (const [what, ok] of results) console.log((ok ? "  ok   " : "  FAIL ") + what);
  for (const s of notes) console.log("  · " + s);
  const bad = results.filter((r) => !r[1]).length;
  console.log(`${results.length - bad} / ${results.length} passed`);
  return bad ? 1 : 0;
}

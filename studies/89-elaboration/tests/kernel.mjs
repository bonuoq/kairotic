// SPDX-License-Identifier: MPL-2.0
// Study 89 · the engine's tests: the core (rules, judging, drawing, the ladder), the tonal reading and the cadence step,
// on the compiled engine. Run in a page (kernel.html) and in Node: node studies/89-elaboration/tests/kernel.mjs
import * as core from "../kairotic/core.mjs";
import { traceProblems } from "../../91-topoi/kairotic/contract.mjs";
import * as T from "../kairotic/tonal.mjs";
import * as C from "../kairotic/cadences.mjs";
import { tables } from "../kairotic/cadence_tables.mjs";
import * as R from "../kairotic/reading.mjs";
import * as TP from "../kairotic/topoi.mjs";
import * as P from "../kairotic/plan.mjs";
import * as B from "../kairotic/bass.mjs";
import * as SC from "../kairotic/schemata.mjs";
import * as FG from "../kairotic/figures.mjs";
import * as V from "../kairotic/voices.mjs";
import * as PM from "../../../packages/cac/assets/partimento.mjs";
import { underBridge } from "../../76-continuo/kairotic/under.mjs";
import { fromOuter } from "../../76-continuo/kairotic/rules.mjs";
import * as CONTINUO from "../../76-continuo/kairotic/continuo.mjs";
import { moulds as MOULDS } from "../kairotic/moulds.mjs";

export async function run() {
  const results = [], notes = [];
  const is = (what, ok) => results.push([what, !!ok]);
  const C_MAJOR = T.key_of(0, "major");

  // tonal
  is("tonics on the line of fifths as the edition writes them: F# 6, Bb −2, E- −3, G♭ −6",
     T.spelled_fifths("F#") === 6 && T.spelled_fifths("Bb") === -2 && T.spelled_fifths("E-") === -3 && T.spelled_fifths("G♭") === -6);
  is("keys named with majors capital, minors small: G♭ major Gb, C♯ minor c#m, E♭ minor ebm",
     T.read_key("G♭ major").name === "Gb" && T.read_key("C♯ minor").name === "c#m" && T.read_key("E♭ minor").name === "ebm");
  is("G major's neighbours: G, D, C, em, bm, am, and by modal exchange gm, dm, at distances 0 1 1 1 2 2 4 3",
     T.neighbours(T.key_of(1, "major")).map(([, k]) => k.name).join(",") === "G,D,C,em,bm,am,gm,dm" &&
     T.neighbours(T.key_of(1, "major")).map(([, k]) => T.distance(T.key_of(1, "major"), k)).join("") === "01112243");
  is("movable do, the minor from do: in G minor, F♯ is ti, B♭ me, E♭ le, E la",
     ["ti", "me", "le", "la"].join() === [66, 70, 63, 64].map((m) => T.deg(T.key_of(1, "minor"), m)).join());
  is("ii with its 7th: re fa la do", [...T.seventh("major", "ii")].sort().join(",") === "do,fa,la,re");
  is("vii° in minor takes the diminished 7th, le; the V takes fa, in both modes (V6/5 before a cadence)",
     T.seventh("minor", "vii").has("le") && [...T.seventh("major", "V")].sort().join(",") === "fa,re,sol,ti" &&
     T.seventh("minor", "V").has("fa"));

  // core: rules, judging, switching off, weights
  const hard = { id: "t/no-odd", kind: "hard", doc: "", fn: (ctx, c) => (c.v % 2 ? { why: "odd" } : null) };
  const soft = { id: "t/big", kind: "soft", doc: "", fn: (ctx, c) => ({ cost: c.v, why: "big" }) };
  const step = { id: "t", places: () => [0, 1], candidates: () => [1, 2, 4, 6].map((v) => ({ id: "v" + v, v })), rules: [hard, soft] };
  const a = core.alternatives(step, { weights: {}, off: [] }, {}, 0);
  is("a hard rule refuses with its why; the rest come cheapest first", a.remain === 3 && a.refused[0].refused.why === "odd" &&
     a.alternatives.map((j) => j.cand.v).join(",") === "2,4,6");
  is("a rule switched off says nothing", core.alternatives(step, { weights: {}, off: ["t/no-odd"] }, {}, 0).remain === 4);
  is("a weight multiplies a soft rule's cost", core.judge([soft], { weights: { "t/big": 0.5 }, off: [] }, {}, { v: 4 }).cost === 2);
  const r1 = core.rng(7), r2 = core.rng(7);
  is("the same seed, the same draws", [r1(), r1(), r1()].join() === [r2(), r2(), r2()].join());
  is("without a random source the cheapest is taken", core.draw(a.alternatives, null, 1) === 0);
  const s = core.solve({ given: {}, steps: [step] }, { weights: {}, off: [] }, { t: { pins: { 1: "v6" } } });
  is("a pin is the musician's choice", s.trace[1].by === "musician" && s.chosen.t[1].v === 6 && s.trace[0].by === "engine");
  let threw = false;
  try { core.solve({ given: {}, steps: [step, step] }, { weights: {}, off: [] }, {}); } catch (e) { threw = /earlier step/.test(e.message); }
  is("a step cannot change what an earlier step chose", threw);
  // a step that searches its places by itself: it sees what is above it, the style and its own opts, and is given on
  let saw = null;
  const seeker = { id: "seek", doc: "", search: (ctx, opts) => { saw = { above: ctx.fixed.t.map((c) => c.id), off: ctx.style.off, pins: opts.pins };
    return { chosen: [{ id: "whole" }], trace: [{ step: "seek", place: { id: "0", label: "all" }, chosen: "whole", by: "engine", remain: 1, why: "found", alternatives: [{ id: "whole", label: "whole", claims: [] }], refused: [] }] }; } };
  const below = { ...step, id: "below", places: (ctx) => ctx.fixed.seek };
  const both = core.solve({ given: {}, steps: [step, seeker, below] }, { weights: {}, off: ["x"] }, { seek: { pins: { 0: "p" } } });
  is("a step may bring its own search: what is above reaches it, and its choice reaches what is below",
     saw.above.join() === s.chosen.t.map((c, i) => (i === 1 ? both.chosen.t[1].id : c.id)).join() && saw.off[0] === "x" && saw.pins[0] === "p" && both.chosen.below.length === 1 && both.trace.length === both.chosen.t.length + 2);
  const broken = core.solve({ given: {}, steps: [step, seeker] }, { weights: {}, off: [] }, { t: { pins: { 0: a.refused[0].cand.id } } });
  const said = core.told(broken.trace, { label: (c) => `v ${c.v}` });
  is("told: the trace in Study 91's form, whole, with its refusals and a broken pin's warning; a search's own entries as they are",
     traceProblems(said).length === 0 && said[0].by === "musician" && /odd/.test(said[0].warning) && said[0].remain === said[0].alternatives.length &&
     said[0].alternatives[0].label.startsWith("v ") && said.at(-1) === broken.trace.at(-1));
  const tab = {};
  core.tally(tab, { table: "x", context: () => ({ row: "r", outcome: "a", k: 2 }) }, {}, {}, 3);
  is("a counted rule tallies by the reading it costs with", tab.x.r.a === 3 && core.cost_of(tab.x.r, "a", 2) < core.cost_of(tab.x.r, "b", 2));

  // the cadence step: the catalogue and the reader
  const cands = C.candidates(C_MAJOR, [64, 62, 60]);
  is("the catalogue offers IV–V–I and ii6/5–V–I in C, the second named as IJzerman's formula with 6/5 on fa",
     cands.some((c) => c.id === "C|authentic|IV fa,sol,do|plain") &&
     cands.find((c) => c.id === "C|authentic|ii6/5 fa,sol,do|plain").formula === "with-65");
  is("no Phrygian cadence in a major key", !cands.some((c) => c.type === "phrygian" && c.key.mode === "major"));
  const sus = [[72, 65, 60, 53], [72, 67, 62, 55], [72, 64, 55, 48]];  // F, G with the tonic held over it, C
  is("a tonic held over the V's bass is read as a 4–3", C.figure_of(sus, C_MAJOR) === "sus43");
  is("the 6/4 on the first of a V of two quarters", C.figure_of([[72, 64, 60, 55], [71, 62, 55, 55], [72, 64, 55, 48]], C_MAJOR) === "sixfour");
  is("matches? reads the notes, the figure with them",
     C.matches_QMARK_(cands.find((c) => c.id === "C|authentic|IV fa,sol,do|sus43"), sus) &&
     !C.matches_QMARK_(cands.find((c) => c.id === "C|authentic|IV fa,sol,do|plain"), sus) &&
     !C.matches_QMARK_(cands.find((c) => c.id === "C|authentic|ii6 fa,sol,do|sus43"), sus));
  is("the soprano struck again at the end: the last chord may arrive early", C.repeats([60, 62, 64, 64, 64]) === 2 &&
     C.candidates(C_MAJOR, [60, 62, 64, 64]).some((c) => c.hold === 1));

  // the sevenths (IJzerman): IV7 under the soprano's E over F, unprepared or held; a passing E; a V7 of V free
  const seventh = (sop, id) => {
    const place = { soprano: sop, strong: sop.map((_, i) => i % 2 === 0) };
    const given = { key: C_MAJOR, church: false, phrases: [place, place] };
    const c = C.candidates(C_MAJOR, sop).find((x) => x.id === id);
    return core.judge(C.hard_rules, { weights: {}, off: [] }, { given, place, index: 0, chosen: [] }, c).refused;
  };
  is("an unprepared 7th of IV in the soprano is refused, by its rule", (seventh([62, 64, 62, 60], "C|authentic|IV7 fa,sol,do|plain") || {}).rule === "cadence/sevenths");
  is("held from the note before, the same 7th is prepared", !seventh([64, 64, 62, 60], "C|authentic|IV7 fa,sol,do|plain"));
  is("passing down by step, it is a passing note", !seventh([65, 64, 62, 60], "C|authentic|IV7 fa,sol,do|plain"));
  is("the 7th of a V of V (D F# A C) going to the V needs no preparation", !seventh([64, 60, 59, 60], "C|authentic|V7/V re,sol,do|plain"));
  is("… but where no V follows, the same C over D is refused", (seventh([64, 60, 62, 64], "C|plagal|V7/V re,la,do|plain") || {}).rule === "cadence/sevenths");
  // octaves or 5ths in a row between the soprano and the bass, at either step of the cadence (Nun lob, mein Seel, phrase 6)
  is("D–E–D over the bass D–E–G (ii I6 V): octaves from the antepenult to the penult, refused",
     (seventh([60, 62, 64, 62], "C|half|ii re,mi,sol|plain") || {}).rule === "cadence/outer-parallels");

  // a chorale's last phrase closes on its tonic; a passage's may end open
  {
    const place = { soprano: [64, 65, 67, 67, 69, 67, 67], strong: [true, false, true, false, true, false, true] };
    const half = C.candidates(C_MAJOR, place.soprano).find((c) => c.type === "half");
    const last = (given) => core.judge(C.hard_rules, { weights: {}, off: [] }, { given, place, index: 0, chosen: [] }, half).refused;
    is("a half cadence ends a whole chorale's last phrase: refused, by its rule", (last({ key: C_MAJOR, church: false, phrases: [place] }) || {}).rule === "cadence/last-in-tonic");
    is("…but it may end a passage (:passage in :given)", (last({ key: C_MAJOR, church: false, passage: true, phrases: [place] }) || {}).rule !== "cadence/last-in-tonic");
  }

  // the step on a phrase, with the tables counted from Bach
  const phrases = [{ id: "a", soprano: [67, 65, 64, 62, 60], strong: [true, false, true, false, true] }];
  const out = core.solve(C.problem({ tonic: "C", mode: "major" }, phrases, tables), { weights: {}, off: [] }, {});
  const first = out.trace[0].alternatives[0].cand;
  is("the last phrase of a chorale in C under 2–1 closes in C on its tonic", first.key.name === "C" && first.abs[2] === 0);
  is("every alternative keeps its reasons", out.trace[0].alternatives.every((j) => j.costs.every((c) => c.rule && c.why)));
  is("the tables hold every counted rule", C.counted_rules.every((r) => tables[r.table]));
  is("the key a phrase closes in is counted by how it stands to the chorale's (tonic, dominant, subdominant…), not by how far",
     Object.keys(tables["key-by-position"]["major|first"]).includes("subdominant") && !Object.keys(tables["key-by-position"]["major|first"]).includes("1"));
  is("what the V carries is counted under the soprano's last two notes: under fa–mi, the 7th the soprano holds and resolves",
     (tables.figure["major|authentic|short|fa,mi"] || {}).seven > 0);
  const fb = (id) => { const a = out.trace[0].alternatives.find((j) => j.cand.id === id); return a && C.figured_bass(a.cand).join(" "); };
  is("a cadence figured as a continuo player reads it: ii6/5 V I; V4 5/3 I (the 4–3 over a V held two quarters, refused under 5-4-3-2-1, whose mi makes it a 6/4); I6 IV I",
     fb("C|authentic|ii6/5 fa,sol,do|plain") === "ii6/5 V I" && C.figured_bass({ key: T.read_key("C major"), type: "authentic", bass: ["sol", "sol", "do"], figure: "sus43", ante: { chord: "V", seventh: false, figured: "V" } }).join(" ") === "V4 5/3 I" &&
     !fb("C|authentic|V sol,sol,do|sus43") &&
     fb("C|plagal|I6 mi,fa,do|plain") === "I6 IV I");
  notes.push(`${out.trace[0].remain} cadences left under 5-4-3-2-1 in C; the first: ${first.id}`);

  // reading Bach: a phrase as phrases.json has it, three quarters in C, each voice a line of [on midi dur name]
  const phrase = (s, a, t, b) => {
    const line = (ns) => ns.map(([on, m, d]) => [on, m, d, ""]);
    const at = (ns, q) => ns.find(([on, , d]) => on <= q && q < on + d)[1];
    return { lines: { soprano: line(s), alto: line(a), tenor: line(t), bass: line(b) }, keys: ["C major"],
             satb: [0, 1, 2].map((q) => [at(s, q), at(a, q), at(t, q), at(b, q)]) };
  };
  const r65 = R.read_cadence(phrase([[0, 74, 1], [1, 71, 1], [2, 72, 1]], [[0, 69, 1], [1, 67, 1], [2, 67, 1]],
                                    [[0, 60, 1], [1, 59, 1], [2, 64, 1]], [[0, 53, 1], [1, 55, 1], [2, 48, 1]]));
  is("Bach read from his four voices: F–G–C under D–B–C, the alto A and the tenor C over F, is ii6/5 – V – I, with 6/5 on fa",
     r65.figured.join(" ") === "ii6/5 V I" && r65.formula === "with-65");
  const r43 = R.read_cadence(phrase([[0, 72, 1], [1, 74, 1], [2, 72, 1]], [[0, 67, 1], [1, 67, 1], [2, 67, 1]],
                                    [[0, 64, 1], [1, 60, 0.5], [1.5, 59, 0.5], [2, 64, 1]], [[0, 48, 1], [1, 55, 1], [2, 48, 1]]));
  is("… and the tenor's C over G falling to B on the eighth: a 4–3 on the V, the compound cadence", r43.figure === "sus43" && r43.formula === "compound-43");
  const r765 = R.read_cadence(phrase([[0, 65, 1], [1, 64, 1], [2, 62, 1]], [[0, 62, 1], [1, 60, 1], [2, 59, 1]],
                                     [[0, 55, 1], [1, 55, 1], [2, 55, 1]], [[0, 47, 1], [1, 48, 1], [2, 43, 1]]));
  is("Bach's V6/5 before a half cadence: B under G, D and F, then C, then G, is read V6/5 – I – V (the V has its 7th before the cadence)",
     r765.figured.join(" ") === "V6/5 I V");

  // an inner phrase in A minor ending on A major, which the corpus reads in D minor: a tierce de Picardie when it comes
  // from the dominant, a half cadence in D minor when it comes plagally (the musician's criterion)
  const inMinor = (ph) => ({ ...ph, keys: ["D minor"], key: "A minor" });
  const fromV = R.read_cadence(inMinor(phrase([[0, 69, 1], [1, 71, 1], [2, 69, 1]], [[0, 65, 1], [1, 68, 1], [2, 64, 1]],
                                              [[0, 62, 1], [1, 64, 1], [2, 61, 1]], [[0, 50, 1], [1, 52, 1], [2, 45, 1]])), false);
  const plagal = R.read_cadence(inMinor(phrase([[0, 76, 1], [1, 77, 1], [2, 76, 1]], [[0, 69, 1], [1, 69, 1], [2, 69, 1]],
                                                [[0, 64, 1], [1, 62, 1], [2, 61, 1]], [[0, 49, 1], [1, 50, 1], [2, 45, 1]])), false);
  is("an inner phrase in minor on its tonic's major chord: iv – V – I is a tierce de Picardie in A minor; I6 – iv – I stays a half cadence in D minor",
     fromV.picardy === true && fromV.key.name === "am" && plagal.picardy !== true && plagal.formula === "half" && plagal.key.name === "dm");

  // the figures account for the soprano: B over a held D in G with a 4 is a 6/4, not V4 5/3
  const sf = C.all_hard_rules.find((r) => r.id === "cadence/soprano-figured");
  const G = T.read_key("G major"), place = { soprano: [69, 71, 69, 67] };
  const held = (figure) => ({ key: G, type: "authentic", bass: ["sol", "sol", "do"], figure, hold: 0, ante: { chord: "V", seventh: false, figured: "V" } });
  is("the soprano's B over a held D in G refuses V4 5/3 (with the 4 it is a 6/4) and admits V6/4 5/3",
     !!sf.fn({ place }, held("sus43")) && !sf.fn({ place }, held("sixfour")));
  // the dominant does not go to the subdominant (optional), but for a subdominant over the tonic's held bass
  const ds = C.soft_rules(tables).find((r) => r.id === "cadence/dominant-to-subdominant");
  const CK = T.read_key("C major");
  const vIV = ds.fn({}, { key: CK, type: "half", bass: ["sol", "fa", "sol"], chords: [["V"], ["IV"], ["V"]], ante: { chord: "V" } });
  const pedal = ds.fn({}, { key: CK, type: "authentic", bass: ["re", "do", "do"], chords: [["vii"], ["IV"], ["I"]], ante: { chord: "vii" } });
  is("V – IV – V costs the dominant going to the subdominant; vii6 – IV6/4 – I over the tonic's held bass does not, and the rule is optional",
     vIV && vIV.cost === 2 && !pedal && ds.optional === true);
  is("approach-pair counts the bass's two notes before the last together, under the soprano's three, and is optional",
     C.soft_rules(tables).find((r) => r.id === "cadence/approach-pair").optional === true &&
     Object.keys(tables["approach-pair"]).some((r) => r.startsWith("major|authentic|mi,re,do")));
  is("a minor half cadence's chord over do is i, not I: the mode's own chords first, and one that holds the soprano",
     C.plainest("minor", "do") === "i" && C.plainest("major", "mi") === "I" && C.plainest("minor", "do", "mi") === "I");
  is("writing again, in one chorale, the cadence of an earlier phrase in the same key under the same soprano is counted in Bach, and costs",
     tables["repeat-in-chorale"].major.same > 0 && tables["repeat-in-chorale"].major.other > tables["repeat-in-chorale"].major.same);
  {
    const dm = T.read_key({ tonic: "D", mode: "minor" });
    const c = C.candidates(dm, [69, 69, 68, 69, 69]).find((x) => x.key.name === "dm" && x.bass.join() === "fi,sol,do");
    is("a cadence's bass is spelled in its key: in d minor the V of the V's 3rd is g#, not ab", c && c.spelled.join() === "g#,a,d");
    const sct = C.all_hard_rules.find((r) => r.id === "cadence/soprano-chord-tones");
    // Ich dank dir, lieber Herre, phrase 5: the soprano's D–C# in eighths over Bach's I6
    const A = T.read_key({ tonic: "A", mode: "major" });
    const place = { id: "x", soprano: [64, 69, 71, 73, 74, 76, 74, 71], strong: [false, true, false, true, false, true, false, true],
                    lines: { soprano: [[0, 64, 1], [1, 69, 1], [2, 71, 1], [3, 73, 1], [4, 74, 1], [5, 76, 1], [6, 74, 0.5], [6.5, 73, 0.5], [7, 71, 1]] } };
    const i6 = C.candidates(A, place.soprano).find((x) => x.key.name === "A" && x.bass.join() === "do,mi,sol" && !x.hold && x.type === "half");
    const pen = C.all_hard_rules.find((r) => r.id === "cadence/soprano-on-penult");
    const cx = { given: { memo: new Map() }, place };
    is("a passing eighth inside the penultimate quarter is let through (D–C# over I6), unless soprano-chord-tones is on",
       i6 && pen.fn(cx, i6) == null && sct.fn(cx, i6) != null && pen.fn({ ...cx, place: { ...place, lines: {} } }, i6) != null);
    is("soprano-chord-tones is optional, hard, and off by default", sct && sct.optional && sct.kind === "hard" && sct.replaces === "cadence/soprano-antepenult");
  }
  {
    const sa = C.soft_rules(tables).find((r) => r.id === "cadence/soprano-antepenult");
    is("soprano-antepenult weighs 1.5 unless the style says otherwise (a rule's own :weight)",
       core.weight({ weights: {} }, sa) === 1.5 && core.weight({ weights: { "cadence/soprano-antepenult": 1 } }, sa) === 1 &&
       core.weight({ weights: {} }, { id: "x" }) === 1);
  }
  // pins: one a hard rule refuses is not lost in silence; a pin later in the chorale reaches the phrases before it
  {
    const two = [{ id: "p1", soprano: [67, 65, 64, 62, 60], strong: [true, false, true, false, true] },
                 { id: "p2", soprano: [67, 65, 64, 62, 60], strong: [true, false, true, false, true] }];
    const pr = C.problem({ tonic: "C", mode: "major" }, two, tables);
    const free = core.solve(pr, { weights: {}, off: [] }, {});
    const bad = free.trace[0].refused[0].cand.id;
    const r = core.solve(pr, { weights: {}, off: [] }, { cadences: { pins: { 0: bad } } }).trace[0];
    is("a pin a hard rule refuses is kept, with a warning: chosen by the musician, among the alternatives, and the trace names the rule it breaks",
       r.by === "musician" && r.alternatives[r.chosen].cand.id === bad && r["pin-refused"] && r["pin-refused"].id === bad && !!r["pin-refused"].rule);
    const none = core.solve(pr, { weights: {}, off: [] }, { cadences: { pins: { 0: "C|nothing|here" } } }).trace[0];
    is("… a pin that is not a candidate of its place cannot be kept: the engine chooses there, and says so",
       none.by === "engine" && none["pin-refused"].why === "not a candidate of this phrase");
    const first = free.trace[0].alternatives[0].cand.id;
    const later = core.solve(pr, { weights: {}, off: [] }, { cadences: { pins: { 1: first } } }).trace[0];
    const costs = later.alternatives.find((j) => j.cand.id === first).costs;
    is("a pin on the second phrase reaches the first: writing the pinned cadence again costs (cadence/repeat-in-chorale)",
       costs.some((c) => c.rule === "cadence/repeat-in-chorale") &&
       !free.trace[0].alternatives[0].costs.some((c) => c.rule === "cadence/repeat-in-chorale"));
  }
  // the topoi: moulds as data, named alike for the engine's candidates and Bach's cadences
  is("every topos says its family, its holes, when it holds, where it comes from and why",
     TP.topoi.every((tp) => tp.family && tp.holes.length && tp.when && tp.source && tp.why));
  is("ii6/5 – V – I is an instance of the topos with-65; IV – V – I of simple; a half cadence of half",
     TP.topos_of("cadence", TP.cadence_facts("authentic", "plain", ["fa", "sol", "do"], "ii", true)) === "with-65" &&
     TP.topos_of("cadence", TP.cadence_facts("authentic", "plain", ["fa", "sol", "do"], "IV", false)) === "simple" &&
     TP.topos_of("cadence", TP.cadence_facts("half", "plain", ["do", "re", "sol"], "I", false)) === "half");
  // the plan of the chorale: the whole row at once, so that a pin redoes the phrases before it as well as after
  const PG = T.key_of(1, "major"), PD = T.key_of(2, "major");
  const cell = (k, fit) => ({ id: P.cell_id(k, "closed"), key: k, relation: "tonic", class: "closed", fit });
  const stay = { "after-previous": { major: { 0: 100, 1: 1, 2: 1, "3+": 1 } } };
  const row2 = [[cell(PG, 0), cell(PD, 0.5)], [cell(PG, 0), cell(PD, 0)]];
  const ids = (s) => s.best.map((k, i) => row2[i][k].id).join(" / ");
  is("the plan: the cheapest row, and a pin on the last phrase draws the one before it to the same key",
     ids(P.search(stay, PG, row2, {})) === "G|closed / G|closed" && ids(P.search(stay, PG, row2, { 1: "D|closed" })) === "D|closed / D|closed");
  {
    const draws = new Set(), pinned = new Set();
    for (let sd = 1; sd <= 40; sd++) {
      draws.add(P.sample(stay, PG, row2, {}, core.rng(sd), 1).join());
      pinned.add(P.sample(stay, PG, row2, { 1: "D|closed" }, core.rng(sd), 1).join());
    }
    is("the plan drawn: rows other than the cheapest come out, and a pin is always kept", draws.size > 1 && draws.has("0,0") && [...pinned].every((k) => k.endsWith(",1")));
  }
  is("the plan: a pin no cell answers leaves no row", P.search(stay, PG, row2, { 1: "em|closed" }) == null);
  is("the plan's places: first, early, middle, late, penultimate, last (in 10 phrases)",
     [0, 1, 4, 6, 8, 9].map((i) => P.place_of(i, 10)).join() === "first,early,middle,late,penultimate,last");
  const pc = { given: {}, fixed: { plan: [{ cells: [cell(PG, 0)] }] }, index: 0 };
  is("cadence/in-plan refuses a cadence in another key than its phrase's cell, and lets one in it through",
     P.in_plan.fn(pc, { key: PD, type: "authentic" }) && !P.in_plan.fn(pc, { key: PG, type: "authentic" }) && P.in_plan.fn(pc, { key: PG, type: "half" }));
  // an optional rule: off until the style names it in :on, and then in place of the rule it replaces
  const opt = { id: "x/new", kind: "soft", optional: true, replaces: "x/old", fn: () => ({ cost: 5, why: "new" }) };
  const old = { id: "x/old", kind: "soft", fn: () => ({ cost: 1, why: "old" }) };
  const optStep = { rules: [old, opt], candidates: () => [{ id: "a" }] };
  const costOf = (style) => core.alternatives(optStep, style, {}, {}).alternatives[0].cost;
  is("an optional rule is off by default, and on (style :on) it takes the place of the rule it replaces",
     costOf({ weights: {}, off: [] }) === 1 && costOf({ weights: {}, off: [], on: ["x/new"] }) === 5);
  // step 2, the whole bass: the bridge's lines inside the cadence step 1 chose, judged by named rules
  {
    const sop = [67, 67, 69, 71, 72, 71, 69, 67], strong = [true, false, true, false, true, false, true, false];
    const U = underBridge({ soprano: sop, key: { tonic: "G", mode: "major" }, strong, continuo: CONTINUO,
                            allowAt: { 5: (s) => ((s.b % 12) + 12) % 12 !== 0 } });
    let never = true; const r = core.rng(3);
    for (let k = 0; k < 20; k++) { const d = U.draw(r); if (d && ((d.bass[5] % 12) + 12) % 12 === 0) never = false; }
    is("the bridge's allowAt: a quarter's state refused is never drawn (no C under the sixth quarter)", U.possible && never);
    const pr = B.problem(P.problem({ tonic: "G", mode: "major" }, [{ soprano: sop, strong }], tables));
    const out = core.solve(pr, { weights: {}, off: [] }, {});
    const c = out.chosen.cadences[0], e = out.trace.find((x) => x.step === "bass");
    const q = B.quarters(sop.length, c.hold || 0), fam = B.family(pr.steps[1], { given: pr.given, fixed: out.chosen, index: 0 }, { soprano: sop, strong }, c);
    const pcs = (m) => ((m % 12) + 12) % 12;
    is("step 2: every line keeps the cadence's last two basses, any octave, and a bass of its family before them",
       e.alternatives.length > 3 && e.alternatives.every((a) => pcs(a.cand.bass[q[1]]) === c.abs[1] && pcs(a.cand.bass[q[2]]) === c.abs[2] && fam.includes(pcs(a.cand.bass[q[0]]))));
    const a0 = e.alternatives[0];
    const named = a0.costs.filter((x) => x.rule !== "bass/cadence-member").reduce((t, x) => t + x.cost, 0);
    is("step 2: the named rules account for the whole of what the bridge charges a line", Math.abs(named - a0.cand.cost) < 1e-6);
    const motion = (a) => (a.costs.find((x) => x.rule === "bass/motion") || { cost: 0 }).cost;
    const e2 = core.alternatives(pr.steps[2], { weights: { "bass/motion": 3 }, off: [] }, { given: pr.given, fixed: out.chosen, index: 0 }, { soprano: sop, strong });
    const same = e2.alternatives.find((x) => x.cand.id === a0.cand.id);
    is("step 2: a rule's weight re-ranks the same lines (motion × 3 adds twice its cost)", same && Math.abs(same.cost - a0.cost - 2 * motion(a0)) < 1e-6);
    const off = core.alternatives(pr.steps[2], { weights: {}, off: ["bass/chord"] }, { given: pr.given, fixed: out.chosen, index: 0 }, { soprano: sop, strong });
    is("step 2: a rule switched off says nothing", off.alternatives.every((x) => !x.costs.some((y) => y.rule === "bass/chord")));
    // step 2's fifth source: Study 93's skeleton under the soprano, the bridge choosing the chords
    const ctx0 = { given: pr.given, fixed: out.chosen, index: 0 }, place = { soprano: sop, strong };
    const sk = B.skeleton_of(pr.steps[1], ctx0, place, c);
    is("skeleton: Study 93's rules write basses under the soprano inside the cadence, a pitch class a quarter, each naming the sets that allow it",
       sk.length > 0 && sk.every((l) => l.sets.length && l.pcs.length === sop.length && l.pcs[q[1]] === c.abs[1] && l.pcs[q[2]] === c.abs[2] && fam.includes(l.pcs[q[0]])));
    const sl = B.skeleton_lines(pr.steps[1], ctx0, place, c);
    is("skeleton: the bridge writes each with the skeleton's pitch classes on every quarter, its source and its why named",
       sl.length > 0 && sl.every((l) => l.source.startsWith("skeleton/") && l["source-why"].includes("Study 93") && sk.some((k) => k.pcs.join() === l.bass.map(pcs).join())));
  }
  // step 2's sixth source: the moulds of dissonance, prepared 7ths, each line writing the voice that holds its 7th
  {
    is("moulds: eight prepared 7ths, Bach's counts beside each (463 in all), each with its why",
       MOULDS.length === 8 && MOULDS.reduce((t, m) => t + m.bach, 0) === 463 && MOULDS.every((m) => m.why && [0, 1, 3].includes(m.bass) && m.kinds.major && m.kinds.minor));
    const sop = [67, 69, 71, 72, 74, 72, 71, 69, 67], strong = sop.map((_, i) => i % 2 === 0);
    const pr = B.problem(P.problem({ tonic: "G", mode: "major" }, [{ soprano: sop, strong }], tables));
    const out = core.solve(pr, { weights: {}, off: [] }, {});
    const c = out.chosen.cadences[0], ctx0 = { given: pr.given, fixed: out.chosen, index: 0 }, place = { soprano: sop, strong };
    const q = B.quarters(sop.length, c.hold || 0), pc = (m) => ((m % 12) + 12) % 12;
    const pls = B.mould_placements(pr.steps[1], ctx0, place, c);
    is("moulds: placed before the cadence's penultimate, at most six, the soprano a tone of the mould's chord (its 7th only where it holds it)",
       pls.length > 0 && pls.length <= 6 && pls.every((x) => x.at >= 1 && x.at < q[1] && (pc(sop[x.at]) !== x.sev || x.voice === "soprano")));
    const ml = B.mould_lines(pr.steps[1], ctx0, place, c);
    const pcsOf = (ch) => ch && ch.root !== undefined ? ({ "": [0, 4, 7], m: [0, 3, 7], "°": [0, 3, 6], "7": [0, 4, 7, 10], m7: [0, 3, 7, 10], maj7: [0, 4, 7, 11], "ø7": [0, 3, 6, 10], "°7": [0, 3, 6, 9] }[ch.kind] || []).map((i) => pc({ C: 0, "C#": 1, Db: 1, D: 2, Eb: 3, E: 4, F: 5, "F#": 6, G: 7, Ab: 8, A: 9, Bb: 10, B: 11 }[ch.root] + i)) : [];
    is("moulds: each line has its 7th on the mould's quarter, its tone in the chord before, its resolution a step below in the chord after, and names its source and tie",
       ml.length > 0 && ml.every((l) => { const t = l.tie; return l.source.startsWith("mould/") && pcsOf(l.chords[t.at])[3] === t.pc && pcsOf(l.chords[t.from]).includes(t.pc) && pcsOf(l.chords[t.to]).includes(t.res) && [1, 2].includes(pc(t.pc - t.res)) && /Bach \d+ times/.test(l["source-why"]); }));
    const l = ml.find((x) => x.tie.voice == null), ins = l ? V.tie_inners(l, place) : [];
    is("moulds: step 4 holds the 7th in an inner voice, from the chord before to its resolution, under the soprano and over the bass",
       ins.length > 0 && ins.every((o) => { const v = o.alto || o.tenor, t = l.tie; return v[t.from] === v[t.at] && pc(v[t.at]) === t.pc && [1, 2].includes(v[t.at] - v[t.to]) && v.filter((x) => x != null).length === 3 && v[t.at] < sop[t.at] && v[t.at] > l.bass[t.at]; }));
    is("moulds: a line without a tie has no inner voice given", !(V.tie_inners({ ...l, tie: null }, place) || []).length);
  }
  // step 2's second source: the partimento's schemata placed under the soprano, the bridge writing the rest
  {
    is("schemata: a figure's classes (5/3 → 8ve 3rd 5th; a lone 6 has its 3rd; a two-part 10 is a 3rd)",
       [...SC.classes("5/3")].sort().join() === "0,2,4" && [...SC.classes("6")].sort().join() === "0,2,5" && [...SC.classes(10)].join() === "2");
    const sk = SC.skeletons(PM), prinner = sk.find((x) => x.id === "galant/prinner");
    is("schemata: every schema of cac but the plain scales, the Prinner as ④ ③ ② ①", sk.length > 15 && !sk.some((x) => x.id.endsWith("/thirds")) && prinner.notes.map((n) => n.d).join() === "3,2,1,0");
    // a Prinner under 6̂ 5̂ 4̂ 3̂ in C (10ths above ④ ③ ② ①), then a cadence
    const C = T.key_of(0, "major"), sop = [69, 67, 65, 64, 62, 62, 60], strong = [true, false, true, false, true, false, true];
    const pls = SC.placements(PM, prinner, C, sop, strong, 4);
    is("schemata: the Prinner is placed where the soprano sings 6̂ 5̂ 4̂ 3̂ over it, its bass f e d c", pls.length === 1 && pls[0].at === 0 && pls[0].pcs.join() === "5,4,2,0");
    is("schemata: a line realizes the Prinner only stepping down with it", SC.realizes_QMARK_(pls[0], [53, 52, 50, 48, 43, 43, 36]) && !SC.realizes_QMARK_(pls[0], [53, 52, 50, 60, 43, 43, 36]));
    const f73 = sk.find((x) => x.id === "partimento/fifths-73");
    const ap = SC.applied({ ...SC.placements(PM, f73, C, [72, 72, 71, 71, 69, 69, 67, 67], [true, false, true, false, true, false, true, false], 8)[0] || {} });
    is("schemata: a Fifth Down Fourth Up with applied dominants asks for a dominant's root on its way", ap && ap.applied && Object.keys(ap.roots).length >= 2);
    const tr = B.traits(C, [72, 71, 72, 74], [48, 55, 54, 50], [{ root: 2, kind: "7" }]);
    is("traits: a line's notes outside the key (f#), its applied dominant (D7 in C), leaps and moves against the soprano",
       tr.chromatic === 1 && tr.applied === 1 && tr.leaps === 2 && tr.moves === 3 && tr.contrary === 3);
    is("traits: Bach's chords read from his four voices (a D7 over f#)", JSON.stringify(B.chord_of_pcs([0, 6, 9, 2])) === JSON.stringify({ root: 2, kind: "7" }));
  }
  // how a line is spelled, and Bach's figures read from his voices
  {
    is("spelling: a note outside the key by where it goes (in C, g# going to a; in D minor, c# to d, b natural to c#)",
       B.spell_line(["C major", "C major"], [56, 57]).join() === "g#3,a3" && B.spell_line(["D minor", "D minor", "D minor", "D minor"], [49, 50, 47, 49]).join() === "c#3,d3,b2,c#3");
    is("spelling: in a minor key, te going down to la stays te (in A minor, g3 f3)", B.spell_line(["A minor", "A minor"], [55, 53]).join() === "g3,f3");
    const dm = T.read_key("D minor");
    is("Bach's figures: his chords over his bass (D minor: d 5/3, c#° over e is ♯6/3, a 6/4)",
       B.bach_figures(dm, [[69, 65, 62, 50], [67, 61, 55, 52], [69, 65, 62, 57]]).join() === "5/3,♯6/3,6/4");
  }
  // across the fermata: the join from the phrase before
  {
    is("join: how the bass goes on (g2 to g2 the same, g2 to g3 an octave, g2 to e3 a 6th, g2 to a3 wider)",
       [B.join_class(43, 43), B.join_class(43, 55), B.join_class(43, 52), B.join_class(43, 57)].join() === "same,octave,sixth-seventh,wider");
    const r = B.rules(null).find((x) => x.id === "bass/join");
    const ctx = { index: 1, chosen: [{ bass: [50, 43] }] };
    is("join: the rule charges a 6th across the fermata more than the same note, the octave nothing, the first phrase nothing",
       r.fn(ctx, { bass: [52] }).cost > r.fn(ctx, { bass: [43] }).cost && r.fn(ctx, { bass: [55] }) == null && r.fn({ index: 0, chosen: [] }, { bass: [52] }) == null);
  }
  // step 2's third source: figures of counterpoint against the soprano
  {
    const C = T.key_of(0, "major"), strong = [true, false, true, false, true, false, true, false];
    // the soprano steps up c d e f; a wedge under it steps down from the octave: c b a g
    const sop = [72, 74, 76, 77, 79, 77, 76, 72];
    const w = [...FG.wedges(C, sop, 6)].find((x) => x.at === 0 && x.len === 4 && x.pcs.join() === "0,11,9,7");
    is("figures: a wedge under a soprano stepping up steps down from the octave (c b a g)", w && w.pcs.join() === "0,11,9,7");
    const im = [...FG.imitations(C, sop, 8)].find((x) => x.at === 2 && x.len === 3 && x.how === "at the octave");
    is("figures: imitation at the octave takes up the soprano's own notes later (c d e two quarters on)", im && im.pcs.join() === "0,2,4");
    const ex = [...FG.exchanges(C, [64, 62, 60, 60], 3)].find((x) => x.len === 3);
    is("figures: a voice exchange sings the soprano's mi re do as do re mi", ex && ex.pcs.join() === "0,2,4");
    is("figures: a placement only where its notes are consonant with the soprano (no 2nd on a strong quarter)",
       FG.misses([72, 74], [true, true], 0, [2, 2]) == null && FG.misses([72, 74], [true, false], 0, [0, 0]) === 1);
    const pd = [...FG.passus(T.read_key("A minor"), Array(8).fill(69), 7)][0];
    is("figures: the passus duriusculus falls by semitones from ① to ⑤ (in A minor, a g# g f# f e), and a line carries it only so",
       pd.pcs.join() === "9,8,7,6,5,4" && FG.realizes_QMARK_(pd, [57, 56, 55, 54, 53, 52]) && !FG.realizes_QMARK_(pd, [57, 55, 55, 54, 53, 52]));
    is("figures: every figure in the catalogue has a name and where it comes from", FG.catalogue.every((f) => f.name && f.ref));
  }
  // step 4: the inner voices between the soprano and a line of step 2, its figures obeyed
  {
    const ch = (root, kind = "") => ({ root, kind, figure: "5/3" });
    const place = { soprano: [76, 77, 74, 72], strong: [true, false, true, false] };
    const line = { id: "48 53 55 48", bass: [48, 53, 55, 48], keys: Array(4).fill("C major"), chords: [ch("C"), ch("F"), ch("G"), ch("C")] };
    const ctx = { given: { memo: new Map() }, fixed: { bass: [line] }, index: 0 };
    const f = V.inner_fit(ctx, place, line);
    is("voices: alto and tenor fit under I IV V I, and how many ways is counted", f.fits && f.count > 0n);
    const rs = V.realizations(ctx, place, line);
    const pcs = (m) => ((m % 12) + 12) % 12, want = [[0, 4, 7], [5, 9, 0], [7, 11, 2], [0, 4, 7]];
    is("voices: each realization keeps the soprano and the bass, and sounds the chord the figures ask",
       rs.length > 1 && rs.every((r) => r.satb.every((q, t) => q[0] === place.soprano[t] && q[3] === line.bass[t] && q.every((m) => want[t].includes(pcs(m))))));
    is("voices: the draws are told again alike (seeded)", V.realizations({ given: { memo: new Map() } }, place, line).map((r) => r.id).join() === rs.map((r) => r.id).join());
    const a = core.alternatives(V.step, { weights: {}, off: [] }, ctx, place);
    is("voices: step 4's alternatives are judged by its named rules, each with its why",
       a.alternatives.length === rs.length && a.alternatives[0].costs.some((c) => c.rule === "voices/spacing" && core.why_of(c.why).startsWith("bach-4's")));
    // a 6/4 over the G (a C chord) under the soprano's d, on a strong quarter: no voices play that chord
    const bad = { ...line, id: "bad", chords: [ch("C"), ch("F"), { root: "C", kind: "", figure: "6/4" }, ch("C")] };
    const g = V.inner_fit(ctx, place, bad);
    is("voices: a line whose figures the voices cannot obey is said so, with the quarter where they stop", !g.fits && /quarter \d/.test(g.why));
    // a 7th no voice can prepare: the ii7's C in no tone of the chord before; the V7's F free, as the dominant's
    const u7 = V.unprepared({ chords: [ch("G"), { root: "D", kind: "m7", figure: "7" }, { root: "G", kind: "7", figure: "7" }, ch("C")] });
    const p7 = V.unprepared({ chords: [ch("A", "m"), { root: "D", kind: "m7", figure: "7" }, ch("G")] });
    is("voices: a 7th outside the dominant's family whose tone is in no chord before it is said, by its quarter; one prepared, or the V7's, is not",
       u7.length === 1 && u7[0].quarter === 1 && p7.length === 0 && B.rules({}).some((r) => r.id === "bass/seventh-prepared"));
    // what Bach does seldom is a trait, not a fault: the tenor above the alto passes step 4's style, paying for it
    const qn = (ms) => ms.map((m, t) => ({ midi: m, units: 1, strong: [t % 2 === 0], key: "C major" }));
    const judged = (st) => { const ob = fromOuter({ bass: qn([48, 43, 48]), soprano: qn([72, 71, 72]), key: "C major", ...(st ? { style: st } : {}) });
                             const c = (ms) => ms.map((m, t) => ob.code(m, t)); return ob.judge({ soprano: c([72, 71, 72]), alto: c([64, 62, 64]), tenor: c([67, 67, 67]) }); };
    is("voices: bach-4 refuses the tenor above the alto; step 4's style lets it, as a trait", /tenor under the alto/.test(judged() || "") && judged(V.style) === null);
    is("voices: each trait costs −log of how often Bach's voices do it (the tenor above the alto 1.343 % of his quarters)",
       Math.abs(V.trait_cost("tenor-above-alto") + Math.log(0.01343)) < 1e-9 && V.rules.some((r) => r.id === "voices/crossing"));
    // an inverted 7th with a tone left out: the soprano on the bass's octave under a V6/5 leaves no voice for its 5th
    const fig = [[43, "5/3", [7, 11, 2]], [47, "6/5", [7, 11, 2, 5]], [48, "5/3", [0, 4, 7]]]
      .map(([m, f, pcs], t) => ({ midi: m, units: 1, strong: [t % 2 === 0], key: "C major", fig: f, pcs }));
    const under = (st) => fromOuter({ bass: fig, soprano: qn([71, 71, 72]), key: "C major", figuresWeight: 0, ...(st ? { style: st } : {}) });
    const ob65 = under(V.style);
    is("voices: bach-4 asks the whole V6/5; step 4's style leaves its 5th out, paying for it (Bach 0.138 % of his quarters)",
       under().countWithin(2000) === 0n && ob65.countWithin(2000) > 0n && V.rules.some((r) => r.id === "voices/incomplete")
       && Math.abs(V.trait_cost("six-five-without-fifth") + Math.log(0.00138)) < 1e-9);
  }
  return { results, notes };
}

if (typeof window === "undefined" && import.meta.url === `file://${process.argv[1]}`) {
  const { results, notes } = await run();
  for (const [w, ok] of results) console.log((ok ? "  ok   " : "  FAIL ") + w);
  for (const n of notes) console.log("  · " + n);
  const bad = results.filter((r) => !r[1]).length;
  console.log(`${results.length - bad} / ${results.length} passed`);
  process.exit(bad ? 1 : 0);
}

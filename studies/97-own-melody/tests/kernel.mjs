// SPDX-License-Identifier: MPL-2.0
// Study 97 · own melody: the engine's tests, on the compiled engine. In a page (kernel.html) and in Node:
//   node -e 'import("./studies/97-own-melody/tests/kernel.mjs").then(async m => process.exit(m.report(await m.run())))'
import * as K from "../../91-topoi/kairotic/contract.mjs";
import * as W from "../../95-modulation/kairotic/ways.mjs";
import * as S from "../../95-modulation/kairotic/sound.mjs";
import { loadExamples } from "../../95-modulation/kairotic/load.mjs";
import { readText } from "../../75-voice/kairotic/edn.mjs";
import * as H from "../kairotic/harmony.mjs";
import * as L from "../kairotic/line.mjs";
import * as B from "../kairotic/bass.mjs";
import * as M from "../kairotic/motive.mjs";
import * as P from "../kairotic/prelude.mjs";

const tune = (key, midis, upbeat = 0) => ({ id: "own", key, upbeat, notes: midis.map((midi) => ({ midi, quarters: 1 })) });
const pc = (f) => (((7 * f) % 12) + 12) % 12;

// every way under a phrase, written out one by one: a chord that has the note, and what goes from one to the next said
// again in the plainest words. A set, so that none is told twice
function walked(Q) {
  const { chords, key, pcs, last, close, wish, pins, rhythm } = Q, T = pcs.length, steps = H.steps[key.mode], all = new Map();
  const by = Object.fromEntries(chords.map((c, i) => [c.id, { ...c, i, sounds: c.tones.map(pc) }]));
  const may = (c, t) => c.sounds.includes(pcs[t]) && (!pins[t] || pins[t] === c.id) && (t < T - last || c.id === close.last) && (t !== T - last - 1 || c.id === close.before);
  const resolves = (a, b) => {
    if (a.sounds.length < 4) return true;
    const [, third, , seventh] = a.sounds, has = (x) => b.sounds.includes((x + 12) % 12);
    return (has(seventh - 1) || has(seventh - 2)) && (has(third + 1) || has(third - 4));
  };
  const share = (a, b) => { const to = Object.entries(steps.steps[a.id] || {}).filter(([id]) => resolves(a, by[id])), n = to.reduce((s, x) => s + x[1], 0); return ((steps.steps[a.id] || {})[b.id] || 0) / n; };
  const firsts = Object.values(steps.starts).reduce((a, b) => a + b, 0);
  const go = (told, likely) => {
    const t = told.length;
    if (t === T) { all.set(told.map((c) => c.id).join("|"), likely); return; }
    for (const c of Object.values(by)) if (may(c, t)) {
      if (!t) { if (steps.starts[c.id] && (!wish || wish.begins[0][c.i])) go([c], steps.starts[c.id] / firsts); continue; }
      const a = told[t - 1], letter = wish ? wish.needs[t][c.i] : -1, ready = t === T - last ? 1 : rhythm[t];
      if (a === c) { if (!wish || wish.ok[t][c.i]) go([...told, c], likely); continue; }
      if (!ready || (wish && !wish.begins[t][c.i]) || (letter >= 0 && !a.tones.some((f) => H.letter(f) === letter))) continue;
      if (steps.steps[a.id]?.[c.id] && resolves(a, c)) go([...told, c], likely * share(a, c) * ready);
    }
  };
  go([], 1);
  return all;
}

// every bass under a way of chords, written out one by one, the rules said again from the notes
function basses(xs, pcs) {
  const out = [], step = (d) => [0, 1, 2, 10, 11].includes(d), n = xs.length, six4 = (x, i) => x.pcs.length === 3 && i === 2;
  const go = (told) => {
    const k = told.length; if (k === n) { out.push(told.join("")); return; }
    // in a 7th chord, a note of the cantus over it is not the bass's too, but for the root
    const twice = (k, j) => j > 0 && xs[k].pcs.length === 4 && pcs.slice(xs[k].at, xs[k + 1]?.at ?? pcs.length).includes(xs[k].pcs[j]);
    xs[k].pcs.forEach((b, j) => {
      if (k === n - 1 && j) return;
      if (k && twice(k, j)) return;
      if (!k) { if (!six4(xs[0], j) && !twice(0, j)) go([j]); return; }
      const A = xs[k - 1], i = told[k - 1], a = A.pcs[i], d = (b - a + 12) % 12, c = pcs[xs[k].at - 1], e = pcs[xs[k].at], seven = A.pcs.length === 4;
      if (seven && i === 3 && d !== 10 && d !== 11) return;
      // (the leading tone, before another 7th chord: a semitone down to the 7th of the one a 5th below, a tone either way before the rest)
      const more = xs[k].pcs.length !== 4 ? [] : (xs[k].pcs[0] - A.pcs[0] + 12) % 12 === 5 ? [11] : [2, 10];
      if (seven && i === 1 && ![1, 8, ...more].includes(d)) return;
      if ((six4(A, i) || six4(xs[k], j)) && !step(d)) return;
      if (d && c !== e && [0, 7].some((p) => (c - a + 12) % 12 === p && (e - b + 12) % 12 === p)) return;
      go([...told, j]);
    });
  };
  go([]); return out;
}

export async function run() {
  const results = [], notes = [], is = (what, ok) => results.push([what, !!ok]);
  const BH = S.bass_habits(await loadExamples());
  const chorales = P.chorales(JSON.parse(await readText(new URL("../../_shared/chorales/phrases.json", import.meta.url))).phrases);
  const vater = P.phrase(chorales.find((c) => c.id === "chorale-110").phrases[0], null), own = P.source(vater, chorales.find((c) => c.id === "chorale-110").phrases[0]);
  const near = (a, b) => Math.abs(a - b) <= 1e-9 * Math.max(a, b, 1e-300);

  // the harmony, against every way written out
  let ways = 0, same = true, shares = true, best = true, through = true;
  for (const [key, midis] of [["C", [64, 62, 60]], ["G", [71, 69, 67]], ["am", [72, 71, 69]], ["D", [66, 64, 62]]]) {
    const p = tune(key, midis), Ph = P.phrase(p, null), src = P.source(Ph, p);
    // (one place of each quickness, the first and the last)
    const fits = [4, 8, 16].flatMap((rate) => { const cs = P.forms.filter((f) => f.rate === rate).flatMap((f) => P.places(Ph, f, src, [], {}, null)).filter((c) => !c.refused); return cs.length ? [cs[0], cs.at(-1)] : []; }).map((c) => [P.statement(c.id, [src])]);
    for (const placed of [[], ...fits]) for (const pins of [{}, { 2: H.way(H.world(P.question(Ph, placed, {})), 3, true)?.[2] }]) {
      const Q = P.question(Ph, placed, pins), all = walked(Q), w = H.world(Q), s = H.stand(Q, false), sum = [...all.values()].reduce((a, b) => a + b, 0);
      ways += all.size;
      if (w.total !== all.size || s.count !== all.size || H.stand(Q, true).count !== all.size) same = false;
      if (!near(s.mass, sum)) shares = false;
      s.through.forEach((as, t) => as.forEach((a) => { const those = [...all].filter(([k]) => k.split("|")[t] === a.id); if (those.length !== a.count || !near(a.mass, those.reduce((x, y) => x + y[1], 0) / sum)) through = false; }));
      for (const { number, count } of w.numbers) {
        const those = [...all].filter(([k]) => { const c = k.split("|"); return c.filter((x, i) => !i || x !== c[i - 1]).length === number; });
        const way = H.way(w, number, true);
        if (those.length !== count || !all.has(way.join("|")) || !near(all.get(way.join("|")), Math.max(...those.map((x) => x[1])))) best = false;
      }
    }
  }
  is(`every way counted: the same ${ways} as written out one by one, with no line, with one and with a chord fixed`, same && ways > 1000);
  is("…and their shares, whole and by the chord at each quarter", shares && through);
  is("the likeliest way with each number of chords is one of them, and none of them is likelier", best);
  {
    const p = tune("C", [64, 62, 60]), Q = P.question(P.phrase(p, null), [], {}), all = walked(Q), w = H.world(Q), rnd = H.random(5), N = 6000, seen = {};
    const those = [...all].filter(([k]) => { const c = k.split("|"); return c.filter((x, i) => !i || x !== c[i - 1]).length === 4; }), sum = those.reduce((a, x) => a + x[1], 0);
    for (let i = 0; i < N; i++) { const k = H.way(w, 4, false, rnd).join("|"); seen[k] = (seen[k] || 0) + 1; }
    is("a way drawn comes as often as its share", Object.keys(seen).every((k) => all.has(k)) && those.every(([k, v]) => Math.abs((seen[k] || 0) / N - v / sum) < 0.03));
  }
  is("the same seed says the same way", H.way(H.world(P.question(vater, [], {})), 12, false, H.random(9)).join() === H.way(H.world(P.question(vater, [], {})), 12, false, H.random(9)).join());
  is("going back is counted over changes of chord, not over quarters", JSON.stringify(H.going_back(["I", "I", "V", "I", "IV", "IV"])) === '{"back":1,"of":2}');

  // the line, said again from what it is
  is("a statement is read back from its id", P.forms.every((f) => { const st = { ...f, from: 3, at: 6, source: own, "source-id": own.id }; const b = P.statement(L.id_of(st), [own]); return L.id_of(b) === L.id_of(st) && b.source === own; }));
  const cells = P.forms.flatMap((f) => P.places(vater, f, own, [], {}, null)), fit = cells.filter((c) => !c.refused);
  let side = true, shape = true, strong = true, weak = true, ends = true, slow = true, quick = 0;
  const inChord = (chord, midi) => chord.tones.some((f) => pc(f) === midi % 12);
  for (const c of fit) {
    const st = P.statement(c.id, [own]), s = L.sounds(st, own.notes, vater.cantus, vater.key), Wd = H.world(P.question(vater, [st], {}));
    if (Wd.total !== c.count) ends = false;
    s.notes.forEach((n, i) => { const d = i && n.step - s.notes[i - 1].step, e = i && own.notes[i].step - own.notes[i - 1].step; if (d !== (st.turned ? -e : e)) shape = false; });
    const ids = H.way(Wd, Wd.numbers.at(-1).number, false, H.random(3)), ready = P.rhythm(vater, [st], {}), sung = L.sung(s.notes, ids, vater.chords, vater.key), by = Object.fromEntries(vater.chords.map((x) => [x.id, x]));
    // a chord changes halfway through a half note only where the line goes eight times quicker or more
    ids.forEach((id, t) => { if (!t || t % 2 === 0 || id === ids[t - 1]) return; quick++; if (st.rate === 4 || 2 * t < c.at - 2 || 2 * t >= c.end + 2 || !ready[t]) slow = false; });
    sung.forEach((n, i) => {
      const under = vater.cantus[L.cantus_at(vater.cantus, n.at)].step;
      if (st.above ? n.step < under : n.step > under) side = false;
      const t = Math.floor(n.at / 2); if (inChord(by[ids[t]], n.midi)) return;
      const before = sung[i - 1], after = sung[i + 1];
      if (n.at % 4 === 0 || (n.at % 2 === 0 && ids[t] !== ids[t - 1])) { if (!after || n.step - after.step !== 1 || before?.step !== n.step) strong = false; } // a suspension
      else if (!before || !after || Math.abs(before.step - n.step) !== 1 || Math.abs(after.step - n.step) !== 1) weak = false;
    });
  }
  is(`the ${fit.length} places of Vater unser's first phrase that fit, of ${cells.length}: the ways the map says are the ways there are`, ends && fit.length > 50);
  is("…each keeps the melody's shape, or its mirror, and its side of the cantus", shape && side);
  is("…on a half note, and where the chord changes, a note of the chord, or a suspension that falls a step; elsewhere a dissonance comes and goes by step", strong && weak);
  is("…the chord changes halfway through a half note only where the line runs", slow && quick > 20);
  is("each place that does not fit says the rule", cells.every((c) => !c.refused || P.rule_words[c.refused]));
  is("★ only where it fits, with two likenesses or more", P.starred(cells).every((id) => { const c = cells.find((x) => x.id === id); return !c.refused && c.likenesses.length >= 2; }));
  const first = P.statement(P.starred(cells.filter((c) => c.id.startsWith("x4 below")))[0], [own]);
  {
    // the figuration says how many chords: none, or four, eight, sixteen times quicker all through its eight whole notes
    const n = [4, 8, 16].map((rate) => P.usual_number(vater, Array.from({ length: rate }, (_, i) => ({ ...P.forms.find((f) => f.rate === rate), from: 0, at: (64 / rate) * i, source: own, "source-id": own.id }))));
    is(`the quicker the line, the more chords are asked for: ${[P.usual_number(vater, []), ...n].join(", ")}`, P.usual_number(vater, []) === n[0] && n[0] < n[1] && n[1] < n[2] && n[2] === Math.round(7 * 3.23 + 1));
  }
  is("where one is placed no other goes over it", P.places(vater, P.forms[4], own, [first], {}, null).filter((c) => c.at < first.at + 16 && c.end > first.at).every((c) => c.refused === "line/over-another"));
  {
    const r = P.compose(BH, vater, [], {}, 12, false, 1), a = P.places(vater, P.forms[4], own, [], {}, r.ids).filter((c) => !c.refused), b = P.places(vater, P.forms[4], own, [], {}, null).filter((c) => !c.refused);
    is("with the harmony first, only what goes with it as it is: fewer places, one way each", a.length < b.length && a.every((c) => c.count === 1));
  }

  // the bass
  {
    let agree = true, seen = 0, whole = true; const rnd = H.random(4);
    for (const c of chorales.slice(0, 12)) for (const style of B.styles) {
      const Ph = P.phrase(c.phrases[0], null); if (!Ph.close) continue;
      const W2 = H.world(P.question(Ph, [], {})), ids = H.way(W2, W2.numbers[Math.min(2, W2.numbers.length - 1)].number, false, rnd), w = P.basses(Ph, ids, style, {}), all = basses(w.xs, Ph.pcs); seen += all.length;
      if (w.count !== all.length || w.through.some((as, k) => as.some((a) => a.count !== all.filter((t) => t[k] === String(a.note)).length))) agree = false;
      if (w.through.some((as) => as.length && Math.abs(as.reduce((x, y) => x + y.mass, 0) - 1) > 1e-9)) whole = false;
      for (let i = 0; i < 20 && all.length; i++) if (!all.includes(B.draw(w, rnd).join(""))) agree = false;
    }
    is(`every bass counted: the same ${seen} as written out one by one, and each one drawn is one of them`, agree && seen > 1000);
    is("…and the shares of the notes a chord can have are a whole", whole);
    const W3 = H.world(P.question(vater, [], {})), ids = H.way(W3, 12, false, H.random(2)), w = P.basses(vater, ids, "preludes", {}), k = w.through.findIndex((a, i) => a.length > 1 && w.xs[i].pcs.length === 3), N = 5000, came = {};
    for (let i = 0; i < N; i++) { const b = B.draw(w, rnd)[k]; came[b] = (came[b] || 0) + 1; }
    is("…a bass comes as often as its share", w.through[k].every((a) => Math.abs((came[a.note] || 0) / N - a.mass) < 0.03));
    is("a chord's figures say its bass", [0, 1, 2, 3].map((i) => B.figured("V7/V", i)).join(" ") === "V⁷/V V⁶₅/V V⁴₃/V V⁴₂/V" && B.figured("ii", 1) === "ii⁶");
  }

  // the voices
  let tried = 0, voiced = 0, wrong = 0, low = 0, falls = 0, sevens = 0, said = 0, told = 0, warned = 0, full = true;
  const eighths = (m) => [...m.matchAll(/<layer[^>]*>(.*?)<\/layer>/g)].map((x) => [...x[1].matchAll(/dur='(\d+)'( dots)?/g)].reduce((a, y) => a + (8 / y[1]) * (y[2] ? 1.5 : 1), 0));
  const at = (line, e) => line.find((n) => n.at <= e && n.at + n.len > e)?.midi ?? null;
  for (const c of chorales.filter((_, i) => i % 6 === 0)) {
    const p = c.phrases[0], Ph = P.phrase(p, null); if (!Ph.close) continue;
    const src = P.source(Ph, p), some = P.forms.flatMap((f) => P.places(Ph, f, src, [], {}, null)).filter((x) => !x.refused); if (!some.length) continue;
    for (const k of [0, some.length - 1]) {
      const st = P.statement(some[k].id, [src]), r = P.compose(BH, Ph, [st], {}, P.usual_number(Ph, [st]), false, 1);
      tried++; if (!eighths(P.mei(r)).every((x) => x === 8)) full = false;
      const line = r.lines.flat().filter((n) => n.kind); told += line.length === src.notes.length ? 1 : 0; said++;
      if (!r.setting.voices) continue; voiced++;
      // the bass sung is the one chosen, and a 7th in it falls a step
      r.setting.spans.forEach((x, i) => {
        const j = x["chord-number"], y = r.basses.xs[j], v = r.setting.voices[i][3][0], next = r.setting.voices[i + 1]?.[3][0], last = r.setting.spans[i + 1]?.["chord-number"] !== j;
        if (v % 12 !== y.pcs[r.bass[j]]) low++;
        if (last && y.pcs.length === 4 && r.bass[j] === 3) { sevens++; if (![1, 2].includes(v - next)) falls++; }
      });
      if (r.warnings.length) { warned++; continue; }
      const T = 2 * Ph.T, vs = r.lines;
      for (let e = 0; e < T; e++) {
        const now = vs.map((l) => at(l, e)), was = e ? vs.map((l) => at(l, e - 1)) : null;
        if (now[1] < now[2] || now[2] < now[3]) wrong++;
        // where the chord changes, no two voices go from a 5th to a 5th or from an octave to an octave
        if (was && r.chords.some((x) => 2 * x.slot === e)) for (let i = 0; i < vs.length; i++) for (let j = i + 1; j < vs.length; j++) {
          if ([now[i], now[j], was[i], was[j]].includes(null)) continue;
          const x = Math.abs(was[i] - was[j]) % 12, y = Math.abs(now[i] - now[j]) % 12;
          if (x === y && (x === 0 || x === 7) && was[i] !== now[i] && was[j] !== now[j]) wrong++;
        }
      }
    }
  }
  is(`alto, tenor and bass found for ${voiced} of ${tried} phrases with a statement`, voiced / tried > 0.85);
  is(`…the bass is the one chosen, and each of the ${sevens} 7ths it has falls a step`, low === 0 && falls === 0 && sevens > 0);
  is("…no voice over another and no parallel 5ths or octaves where the chord changes, unless the page says so", wrong === 0);
  is("…every note of the statement is there, and every measure of every voice is full", told === said && full);
  notes.push(`${warned} of the ${voiced} with a warning`);

  // the basses the voices can go with
  {
    const rnd = H.random(7); let clean = 0, lost = 0, dead = 0, whole = 0, filled = 0, sung = 0;
    for (const c of chorales.filter((_, i) => i % 12 === 0)) {
      const p = c.phrases[0], Ph = P.phrase(p, null); if (!Ph.close) continue;
      const src = P.source(Ph, p), all = []; let left = P.forms.filter((f) => f.rate === 8).flatMap((f) => P.places(Ph, f, src, [], {}, null)).filter((x) => !x.refused);
      while (left.length && all.length < 6) { all.push(P.statement(left[0].id, [src])); const q = P.question(Ph, all, {}), K = H.counted(q); left = left.map((x) => P.place(Ph, P.statement(x.id, [src]), all, q, K)).filter((x) => !x.refused); }
      if (!all.length) continue;
      const r = P.compose(BH, Ph, all, {}, P.usual_number(Ph, all), false, 1); filled++; if (r.setting.voices) sung++;
      const low = P.sung_basses(BH, Ph, all, r.ids, "preludes", {}); if (low.sung !== "clean") continue; whole++;
      const any = P.basses(Ph, r.ids, "preludes", {});
      for (let i = 0; i < 12; i++) {
        const b = B.draw(any, rnd), x = P.set_voices(BH, Ph, all, r.ids, b), offered = b.every((n, k) => low.low.through[k].some((a) => a.note === n)) && b.every((n, k) => !k || low.low.go[k - 1][b[k - 1]][n] > 0);
        if (x.setting.voices && !x.warnings.length) { clean++; if (!offered) lost++; } else if (!x.setting.voices && !offered) dead++;
      }
    }
    is(`a bass whose voices have no fault is always among those offered: ${clean} of them in ${whole} phrases`, clean > 10 && lost === 0);
    is(`…and ${dead} that no voices can go with are not`, dead > 0);
    is(`voices for a phrase filled eight times quicker: ${sung} of ${filled}`, filled > 4 && sung / filled > 0.9);
  }

  // the motive
  {
    const oj = P.phrase(tune("C", [64, 64, 65, 67, 67, 65, 64, 62, 60, 60, 62, 64, 64, 62, 62]), null), mo = M.motive(oj);
    is("the motive is the phrase's first four moves, a note said again being one", mo.moves.join() === "1,1,-1,-1" && M.kind_of(mo, [2, 1, -1, -3]) === "same" && M.kind_of(mo, [-1, -3, 2, 1]) === "turned" && M.kind_of(mo, [1, 1, 1, -1]) === "near" && M.kind_of(mo, [1, -1, 1, -1]) == null && M.kind_of(mo, [1, 2]) === "same" && M.kind_of(mo, [1, -1]) == null);
    { const ms = M.motives(oj); is("…the others, from the rest of the phrase, each shape once", ms.length > 2 && new Set(ms.map((m) => m.shape.join())).size === ms.length && ms.every((m) => m.moves.every((d, i) => d && d === m.notes[i + 1].step - m.notes[i].step))); }
    is("…and a phrase that never does has none", M.motive(P.phrase(tune("C", [60, 60, 60, 60]), null)) == null);
    let lone = 0, figs = 0, bad = {}, sums = true, still = 0, beats = 0, kept = true, chordsKept = true, held = 0, ties = 0, tied = true, rest = 0, only = true, again = 0, free = 0, shared = true, two = 0, worse = {}, keeps = true, sided = true, told = true, pinned = true, sides = [0, 0], late = true, rests = 0, lands = 0, headless = 0; const feet = {}, rhythms = new Set(), used = new Set(); const no = (w) => { bad[w] = (bad[w] || 0) + 1; }, rnd = H.random(9), mod = (a) => ((a % 12) + 12) % 12;
    for (const c of chorales.filter((_, i) => i % 14 === 0)) {
      const Ph = P.phrase(c.phrases[0], null); if (!Ph.close || !M.motive(Ph)) continue;
      const src = P.source(Ph, c.phrases[0]), cell = P.places(Ph, P.forms[4], src, [], {}, null).find((x) => !x.refused), st = cell ? [P.statement(cell.id, [src])] : [];
      const r = P.compose(BH, Ph, st, {}, P.usual_number(Ph, st), false, 1); if (!r.setting.voices) continue;
      const W = M.world(Ph, r, {}, {}), F = M.draw(W, rnd), f = M.filled(r, F), by = Object.fromEntries(Ph.chords.map((x) => [x.id, x]));
      if (W.through.some((as) => Math.abs(as.reduce((a, x) => a + x.mass, 0) - 1) > 1e-9)) sums = false;
      const last = Ph.T - Ph.last; beats += last; still += F.slice(0, last).filter((x) => x.id === "none").length;
      if (F.slice(last).some((x) => x.id !== "none") || !eighths(P.mei(f)).every((x) => x === 8)) kept = false;
      // on every beat each voice has the note it had
      for (let q = 0; q < Ph.T; q++) r.lines.forEach((l, v) => { if (at(l, 2 * q) !== at(f.lines[v], 2 * q)) { chordsKept = false; } });
      F.forEach((x) => { if (x.id !== "none") { rhythms.add(x.rhythm); if (x.rhythm === "xxx-" && !x.with) lone++; used.add(x.motive); if ([x, x.with].some((y) => y && y.notes.some((n, i) => i && n.midi === y.notes[i - 1].midi))) again++; } });
      // held from a beat where the voice was still: tied, not struck again
      f.lines.forEach((l, v) => { if (v && v < 4) l.forEach((n, i) => { if (n.tie && /^motive/.test(n.kind || "")) { ties++; if (l[i - 1].midi !== n.midi || Math.abs(l[i - 1].at + l[i - 1].len - n.at) > 1e-9 || /^motive/.test(l[i - 1].kind || "")) tied = false; } }); });
      const air = M.draw(M.world(Ph, r, {}, { manner: "airy" }), rnd).slice(0, last), run = M.draw(M.world(Ph, r, {}, { manner: "running", motives: [0] }), rnd).slice(0, last);
      rest += air.filter((x) => x.id === "none").length; if (run.some((x) => x.id !== "none" && (x.rhythm !== "xxxx" || x.motive !== 0))) only = false;
      const pin = W.through[5][Math.min(3, W.through[5].length - 1)].id, W2 = M.world(Ph, r, { 5: pin }, { manner: "running", motives: [] }); if (M.draw(W2, rnd)[5].id === pin) held++; else held = -99;
      // the rules said again, from the pitches, of every figure and not only of those drawn
      const S = M.stock(Ph, r), cs = M.counters(Ph, S, {}), top = cs[0], both = (side) => M.world(Ph, r, {}, { stock: S, counter: top.id, side, links: side ? 0 : undefined }), WC = both(null);
      W.beats.forEach((fs, q) => fs.forEach((x) => {
        if (x.id === "none") return; figs++;
        const pcs = by[r.ids[q]].pcs, to = 2 * q + 2, end = at(r.lines[x.voice], to), ps = [...x.notes.map((n) => n.midi), end], es = [...x.notes.map((n) => n.at), to];
        for (let i = 1; i < ps.length; i++) {
          const d = Math.abs(ps[i] - ps[i - 1]), inner = i < ps.length - 1; if ([6, 10, 11].includes(d) || d > 12) no("leap");
          if (inner && (ps[i] < [0, 53, 46, 36][x.voice] || ps[i] > [0, 77, 69, 62][x.voice])) no("room");
          if (inner && !pcs.includes(mod(ps[i])) && (d > 2 || Math.abs(ps[i + 1] - ps[i]) > 2 || !pcs.includes(mod(ps[i - 1])))) no("passing");
          r.lines.forEach((l, w) => {
            if (w === x.voice) return; const o = at(l, es[i]), b = at(l, es[i] - 0.25); if (o === null) return;
            if (inner && w === 4) for (let t = es[i] + 0.5; t < es[i + 1] - 1e-9; t += 0.5) { const m = l.find((n) => Math.abs(n.at - t) < 1e-9 && n.midi !== null); if (m && !pcs.includes(mod(ps[i])) && [1, 2, 5, 6, 10, 11].includes(mod(Math.abs(m.midi - ps[i]))) && mod(Math.abs(m.midi - ps[i])) !== 5) no("clash"); }
            if (inner && w < 4 && (w < x.voice ? ps[i] >= o : ps[i] <= o)) no("crossing");
            const u = mod(ps[i] - o); if (b !== null && b !== o && ps[i] !== ps[i - 1] && (u === 0 || u === 7) && mod(ps[i - 1] - b) === u) no("perfect");
          });
        }
      }));
      // the pairs, sixteenth by sixteenth: what each voice sounds and what it strikes, and the note after the beat
      const grid = (x, q) => Array.from({ length: 5 }, (_, i) => { const t = 2 * q + i / 2, n = x.notes.find((n) => n.at <= t && n.at + n.len > t); return i === 4 ? [at(r.lines[x.voice], 2 * q + 2), true] : [n.midi, n.at === t && !(x.late && !i)]; });
      WC.beats.forEach((fs, q) => fs.forEach((x) => {
        if (!x.with) return; two++; const y = x.with, pcs = by[r.ids[q]].pcs, [hi, lo] = x.voice < y.voice ? [grid(x, q), grid(y, q)] : [grid(y, q), grid(x, q)], bad = (w) => { worse[w] = (worse[w] || 0) + 1; };
        if (x.late && y.late) late = false; for (const z of [x, y]) if (z.late && (z.rhythm !== "-xxx" || !pcs.includes(mod(z.notes[1].midi)) || (z.voice === 3 && !r.lines[3].some((n) => n.at < 2 * q && n.at + n.len >= 2 * q + 2)))) late = false; if (x.late && x.kind !== "free") { headless++; const M0 = WC.motives[x.motive].shape, s = x.moves.slice(1).map(Math.sign); if (!s.every((d, i) => d === M0[i + 1]) && !s.every((d, i) => d === -M0[i + 1])) late = false; }
        if (x.kind === "free") { free++; if (y.kind !== "free" || x.rhythm === "xxxx" || y.rhythm === "xxxx" || [0, 1, 2, 3].some((i) => hi[i][1] === false && lo[i][1] === false) || [x, y].some((z) => z.moves.some((d) => ![1, 2].includes(Math.abs(d))))) shared = false; }
        else if (x.voice === y.voice || y.rhythm !== top.rhythm || y.moves.slice(y.late ? 1 : 0).map((d) => Math.sign(d) + 0).join() !== top.shape.map((d) => d + 0).join()) keeps = false;
        for (let i = 1; i < 5; i++) {
          const [a, sa] = hi[i], [b, sb] = lo[i], [a0] = hi[i - 1], [b0] = lo[i - 1]; if (i < 4 && a <= b) bad("crossing");
          // as they are, and with the lower one over the other: an interval is then what is left of it to an octave
          for (const [u, u0] of [[mod(a - b), mod(a0 - b0)], [mod(b - a), mod(b0 - a0)]]) {
            if (sa && sb && a !== a0 && b !== b0 && (u === 0 || u === 7) && u === u0) bad("perfect");
            if (i < 4 && (sa || sb) && [1, 2, 6, 10, 11].includes(u)) { const ca = pcs.includes(mod(a)), cb = pcs.includes(mod(b)); if ((sa && !cb) || (sb && !ca) || (sa && sb && !(ca && cb))) bad("clash"); }
          }
        }
        // the voices that are still: nothing crosses them
        r.lines.slice(0, 4).forEach((l, w) => { for (const z of [x, y]) if (w !== x.voice && w !== y.voice) z.notes.slice(1).forEach((n) => { const o = at(l, n.at); if (o !== null && (w < z.voice ? n.midi >= o : n.midi <= o)) bad("crossing"); }); });
      }));
      for (let d = 0; d < 6; d++) {
        const G = M.draw(WC, rnd), g = M.filled(r, G); G.forEach((x) => { if (x.with && x.kind !== "free") sides[x.voice < x.with.voice ? 0 : 1]++; for (const z of [x, x.with]) if (z && z.id !== "none") feet[z.rhythm] = (feet[z.rhythm] || 0) + 1; });
        // a voice has its note on every beat, or comes in a sixteenth after it: then it is held from before, or silent for that sixteenth
        if (!eighths(P.mei(g)).every((x) => x === 8)) kept = false;
        for (let q = 0; q < Ph.T; q++) r.lines.forEach((l, v) => { const z = [G[q], G[q]?.with].find((z) => z?.late && z.voice === v), n = g.lines[v].find((n) => n.at === 2 * q); if (z && n && (n.midi === null || n.midi === undefined)) { rests++; if (n.len !== 0.5) late = false; } else if (z && !n?.tie) { const b = g.lines[v].findLast((n) => n.at < 2 * q); if (b?.midi == null || b.at + b.len !== 2 * q || by[r.ids[q - 1]].pcs.includes(mod(b.midi)) || !by[r.ids[q]].pcs.includes(mod(n.midi)) || b.midi === n.midi) late = false; else lands++; } else if (at(l, 2 * q) !== at(g.lines[v], 2 * q)) chordsKept = false; });
      }
      for (const side of ["under", "over"]) { const w = both(side); if (w.beats.some((fs) => fs.some((x) => x.with && (x.voice < x.with.voice) !== (side === "under")))) sided = false; if (w.beats.filter((fs) => fs.some((x) => x.with)).length !== top[side]) told = false; }
      const q2 = WC.beats.findIndex((fs) => fs.some((x) => x.with)), id2 = WC.beats[q2].find((x) => x.with).id, F2 = M.draw(M.world(Ph, r, { [q2]: id2 }, {}), rnd), f2 = M.filled(r, F2);
      if (F2[q2].id !== id2 || !F2[q2].with || !eighths(P.mei(f2)).every((x) => x === 8) || f2.lines.filter((l) => l.some((n) => (n.kind || "").startsWith("motive") && n.kind.endsWith(` beat-${q2}`))).length !== 2) pinned = false;
    }
    is(`every pair of a motive and its countermotive keeps its rules, as it is and changed over at the octave: ${two} of them, read again from their pitches${Object.keys(worse).length ? " " + JSON.stringify(worse) : ""}`, two > 5000 && !Object.keys(worse).length);
    is(`…${free} of them free links: by step or by 3rd, the four sixteenths shared between the two`, free > 500 && shared);
    is(`…a voice that comes in after the beat is held from before or has a rest there (${rests}), or lands from a note foreign to the chord (${lands}), begins on a note of the chord, and is the bass only where it is held; ${headless} say a motive without its first note`, late && rests > 20 && lands > 5 && headless > 500);
    is(`…more dactyls than anapests, as in Bach: ${feet["x-xx"]} and ${feet["xxx-"]}`, feet["x-xx"] > 1.3 * feet["xxx-"]);
    is("…no figure says a note again", again === 0);
    is("…the countermotive keeps its rhythm and its shape, under the motive or over it, or on the side that is asked for", keeps && sides[0] > 20 && sides[1] > 20 && sided);
    is("…how many beats it can go on each side is told right, and a pair that is fixed stays", told && pinned);
    is(`every figure keeps its rules: ${figs} of them, read again from their pitches${Object.keys(bad).length ? " " + JSON.stringify(bad) : ""}`, figs > 5000 && !Object.keys(bad).length);
    is("…each voice has on every beat the note it had, and every measure is full", chordsKept && kept);
    is(`…something moves on nearly every beat: still in ${still} of ${beats}`, still / beats < 0.05);
    is(`…it is varied: ${rhythms.size} rhythms, ${used.size} motives, and ${ties} notes tied from a beat where their voice was still`, ["xxxx", "x-x-", "x-xx", "x--x"].every((x) => rhythms.has(x)) && used.size > 3 && ties > 0 && tied);
    is(`…and no anapest where the voice moves alone, or hardly ever: ${lone} of ${beats}`, lone / beats < 0.02);
    is(`…with rests where they are asked for (${rest} of ${beats}), and only the rhythm and the motive that are asked for`, rest > 0.15 * beats && rest < 0.45 * beats && only);
    is("…the shares of what a beat can have are a whole, and one fixed stays, whatever is asked for then", sums && held > 0);
  }

  // Study 91's contract
  const sys = P.system(BH, tune("C", [64, 65, 67, 64, 62, 60])), trace = sys.run({});
  is("its moulds are in the common form", K.problems(sys.topoi).length === 0);
  is("its trace is too", K.traceProblems(trace).length === 0);
  for (const p of K.promises(sys)) if (p.kept !== null) is(`the contract: ${p.says}`, p.kept);
  return { results, notes };
}

export function report({ results, notes }) {
  for (const [w, ok] of results) console.log((ok ? "  ok   " : "  FAIL ") + w);
  for (const n of notes) console.log("  · " + n);
  const bad = results.filter((r) => !r[1]).length;
  console.log(`${results.length - bad} / ${results.length} passed`);
  return bad ? 1 : 0;
}

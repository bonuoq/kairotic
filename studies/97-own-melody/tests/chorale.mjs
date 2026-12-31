// SPDX-License-Identifier: MPL-2.0
// Study 97 · the whole chorale: the engine's tests, on the compiled engine. In a page (chorale-kernel.html) and in Node:
//   node -e 'import("./studies/97-own-melody/tests/chorale.mjs").then(async m => process.exit(m.report(await m.run())))'
import * as S from "../../95-modulation/kairotic/sound.mjs";
import { loadExamples } from "../../95-modulation/kairotic/load.mjs";
import { readText } from "../../75-voice/kairotic/edn.mjs";
import * as C from "../kairotic/chorale.mjs";
import * as K from "../kairotic/key.mjs";
import * as F from "../kairotic/figure.mjs";
import * as G from "../kairotic/given.mjs";
import * as H from "../kairotic/harmony.mjs";
import * as L from "../kairotic/line.mjs";
import * as M from "../kairotic/motive.mjs";
import * as N from "../kairotic/nuance.mjs";
import * as A from "../kairotic/passing.mjs";
import * as P from "../kairotic/prelude.mjs";
import * as U from "../kairotic/pulse.mjs";
import * as Whole from "../kairotic/whole.mjs";
import { KIND_INTERVALS } from "../../76-continuo/kairotic/under.mjs";
export { report } from "./kernel.mjs";

const pc = (f) => (((7 * f) % 12) + 12) % 12, same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

// every way of a phrase that goes from one key to another, written out one by one: it stays in the old key, or in the new one, and passes once
function walked(Q) {
  const T = Q.pcs.length, all = new Map(), old = Q.from?.name, name = Q.key.name;
  const of = (key) => Q.chords.filter((c) => c.of === key), sounds = (c) => c.tones.map(pc), notes = (c) => [...c.tones].sort((a, b) => a - b).join();
  const resolves = (a, b) => { if (a.tones.length < 4) return true; const [, t, , s] = sounds(a), has = (x) => sounds(b).includes((x + 12) % 12); return (has(s - 1) || has(s - 2)) && (has(t + 1) || has(t - 4)); };
  const next = (c) => { const to = H.steps[c.mode].steps[c.own] || {}, xs = of(c.of).filter((d) => to[d.own] && resolves(c, d)), n = xs.reduce((s, d) => s + to[d.own], 0); return xs.map((d) => [d, to[d.own] / n]); };
  const row = (c) => Object.values(H.steps[c.mode].steps[c.own] || {}).reduce((a, b) => a + b, 0);
  const twin = (c) => of(name).filter((d) => notes(d) === notes(c) && d.tones[0] === c.tones[0]).sort((a, b) => row(b) - row(a))[0];
  const leans = (c, t) => { const n = Q.inside[t]; if (!n) return null; const has = n.map((x) => sounds(c).includes(x)); return has.every(Boolean) ? "both" : has[0] ? "first" : has.at(-1) ? "second" : "none"; }, weighs = (c, t) => (Q.inside[t] ? H.LEANS[leans(c, t)] : 1);
  const fits = (c, t) => (Q.inside[t] ? leans(c, t) !== "none" && (!Q.leans[t] || Q.leans[t] === leans(c, t)) : sounds(c).includes(Q.pcs[t])) && (!Q.pins[t] || Q.pins[t] === c.id) && (t < T - Q.last || c.id === Q.close.last) && (t !== T - Q.last - 1 || c.id === Q.close.before);
  const go = (told, share) => {
    const t = told.length, a = told[t - 1]; if (t === T) { const k = told.map((c) => c.id).join("|"); all.set(k, (all.get(k) || 0) + share); return; }
    if (fits(a, t)) go([...told, a], share * weighs(a, t));
    const steps = [...next(a), ...(a.of === old && twin(a) ? next(twin(a)) : [])];
    if (a.id === Q.close.before && !steps.some(([d]) => d.id === Q.close.last)) steps.push([Q.chords.find((d) => d.id === Q.close.last), 1]);
    for (const [d, p] of steps) if (fits(d, t)) go([...told, d], share * p * weighs(d, t));
  };
  for (const c of Q.chords) { const st = H.steps[c.mode].starts; if (st[c.own] && fits(c, 0)) go([c], (weighs(c, 0) * (c.of === old ? H.TURN : 1) * st[c.own]) / Object.values(st).reduce((a, b) => a + b, 0)); }
  return all;
}

export async function run() {
  const results = [], notes = [], is = (what, ok) => results.push([what, !!ok]);
  const BH = S.bass_habits(await loadExamples()), corpus = JSON.parse(await readText(new URL("../../_shared/chorales/phrases.json", import.meta.url))).phrases, ms = C.melodies(corpus);
  const vater = ms.find((m) => m.id === "chorale-110"), c = C.chorale(vater, 1), plan = C.plan(c, {}, null), n = plan.length;

  is("the chorales are those kept out of the counts, whole", ms.length > 60 && ms.every((m) => Number(m.id.slice(8)) % 5 === 0));
  is("Vater unser: six phrases one after another, in quarters, the last held to the end of its bar", n === 6 && c.phrases.every((p, i) => p.from === 8 * i) && (c.T - c.meter.upbeat) % 4 === 0 && c.pcs.length === c.T);

  // the plan
  const all = ms.map((m) => C.chorale(m, 1)), offered = all.flatMap((k) => k.phrases.map((_, i) => [k, i, C.closes(k, i)]));
  is("every close offered has the phrase's last two notes, and the shares are a whole", offered.every(([k, i, cs]) => {
    const ph = k.phrases[i], by = (id, key) => H.chords_in(key).find((x) => x.id === id);
    return cs.length && Math.abs(cs.reduce((s, x) => s + x.share, 0) - 1) < 1e-9 && cs.every((x) => by(x.last, x.key).pcs.includes(ph.pcs.at(-1)) && ph.sounding[ph.T - ph.last - 1].some((m) => by(x.before, x.key).pcs.includes(m % 12)));
  }));
  is("the plan takes the most frequent that some way goes to", plan.every((x, i) => x.id === C.closes(c, i)[0].id) && all.every((k) => { const pl = C.plan(k, {}, null); return pl.every((x, i) => H.stand(C.question(k, pl, i, {}), true).count > 0); }));
  const other = C.closes(c, 2)[1], kept = C.plan(c, { 2: other.id }, null);
  is("a close that is fixed stays, and the others are what they were", kept[2].id === other.id && kept.every((x, i) => i === 2 || x.id === plan[i].id) && C.plan(c, { 2: other.id }, 7)[2].id === other.id);
  is("a plan that is drawn is the same with the same seed, and others with others", same(C.plan(c, {}, 3).map((x) => x.id), C.plan(c, {}, 3).map((x) => x.id)) && new Set([1, 2, 3, 4, 5, 6].map((s) => C.plan(c, {}, s).map((x) => x.id).join())).size > 2);

  // the ways of a phrase, counted, against the ways written out
  const short = (Q, from, len) => ({ ...Q, pcs: Q.pcs.slice(from, from + len), inside: Q.inside.slice(from, from + len) });
  let ways = 0, turned = 0, agree = true, shares = true;
  for (const i of [1, 2, 4, 5]) {
    const Q = short(C.question(c, plan, i, {}), c.phrases[i].T - c.phrases[i].last - 4, 4 + c.phrases[i].last), W = walked(Q), st = H.stand(Q, false), mass = [...W.values()].reduce((a, b) => a + b, 0), w = H.world(Q);
    ways += W.size; turned += [...W.keys()].filter((k) => new Set(k.split("|").map((x) => x.split(".")[0])).size === 2).length;
    if (st.count !== W.size || w.total !== W.size) agree = false;
    st.through.forEach((as, x) => as.forEach((a) => { const mine = [...W].filter(([k]) => k.split("|")[x] === a.id); if (mine.length !== a.count || Math.abs(mine.reduce((s, y) => s + y[1], 0) / mass - a.mass) > 1e-9) shares = false; }));
  }
  is(`the ways of a phrase that turns are all there and no other: ${ways} of them written out one by one, ${turned} in two keys`, agree && ways > 500 && turned > 100);
  is("…and what each quarter could have, with its share, is what they say", shares);

  // the melody's notes inside a quarter
  const eighths = (line) => line.reduce((s, x) => s + (x.at % 2 ? 1 : 0), 0), two = c.sounding.map((s, x) => [s, x]).filter(([s]) => s.length > 1).map(([, x]) => x);
  is("the chorales keep every note of their melody: six pairs of eighths in Vater unser", two.length === 6 && ms.every((m, k) => m.phrases.every((ph, i) => { const own = corpus.find((x) => x.id === ph.id); return all[k].phrases[i].size === own.lines.soprano.length && ph.sung.reduce((s, x) => s + x.quarters, 0) === own.satb.length && ph.sung.every((x, j) => x.midi === own.lines.soprano[j][1]); })));

  // the whole
  const seeds = [1, 1, 1, 1, 1, 1], r = C.compose(BH, c, plan, { seeds }), by = Object.fromEntries(plan.flatMap((p, i) => [p.key, i ? plan[i - 1].key : c.home]).flatMap((k) => H.chords_in(k)).map((x) => [x.id, x]));
  const right = (k, pl, x) => x.stuck === undefined && x.ids.length === k.T && k.phrases.every((ph, i) => { const xs = x.ids.slice(ph.from, ph.from + ph.T), keys = xs.map((id) => id.split(".")[0]).filter((a, j, b) => a !== b[j - 1]); return xs.at(-1) === pl[i].last && xs[ph.T - ph.last - 1] === pl[i].before && keys.length <= 2 && keys.at(-1) === pl[i].key.name; });
  is("each phrase closes as the plan says and turns once at most", right(c, plan, r));
  is("each quarter's chord has the chorale's note; where there are more than one, all, the first or the last", r.ids.every((id, x) => { const ns = c.sounding[x].map((m) => by[id].pcs.includes(m % 12)); return ns.length === 1 ? ns[0] && !r.leans[x] : r.leans[x] === (ns.every(Boolean) ? "both" : ns[0] ? "first" : ns.at(-1) ? "second" : "-"); }));
  is("the melody is written with its eighths, and no voice goes over them", eighths(r.lines[0]) === 6 && r.lines[0].filter((x) => x.kind === "inner").length === 6 && r.lines[0].every((x) => r.lines[1].every((y) => y.midi <= x.midi || y.at >= x.at + x.len || y.at + y.len <= x.at)));
  const readings = two.map((x) => ["both", "first", "second"].map((k) => { const i = c.phrases.findLastIndex((ph) => ph.from <= x), ks = C.through(c, plan, i, {}, {}, {})[x - c.phrases[i].from]; if (!ks.some((a) => a.leans === k)) return null; const y = C.compose(BH, c, plan, { seeds, leans: { [x]: k } }); return y.leans[x] === k; }));
  is(`a reading that is fixed stays: ${readings.flat().filter((x) => x !== null).length} of them`, readings.flat().every((x) => x !== false) && readings.every((xs) => xs.filter((x) => x).length >= 2));
  is("where it turns, the chord is in both keys", r.chords.some((x) => x.read) && r.chords.every((x) => !x.read || (same([...by[x.id].tones].sort(), [...by[x.read].tones].sort()) && by[x.read].of === plan[x.phrase].key.name)));
  const spans = r.setting.spans, vs = r.setting.voices;
  is("the voices are found over every join, with the chord's notes, each close on its root", vs && r.sung === "clean" && spans.every((s, k) => vs[k].every((v) => s.tones.some((f) => pc(f) === v[0] % 12))) && r.chords.every((x, k) => !x.close || r.bass[k] === 0));
  is("the score has every bar full, and what sounds lasts as long as the chorale", (P.mei(r).match(/<measure /g) || []).length === 1 + (c.T - 1) / 4 && P.heard(r).filter((x) => x.voice === 0).reduce((s, x) => s + x.len, 0) === c.T);
  const third = C.compose(BH, c, plan, { seeds: [1, 1, 9, 1, 1, 1] }), upTo = (x, i) => [x.ids.slice(0, c.phrases[i].from), x.bass.slice(0, x.chords.filter((k) => k.phrase < i).length)];
  is("the same seeds give the same", same(C.compose(BH, c, plan, { seeds }).lines, r.lines));
  is("another draw of one phrase leaves the chords of those before it, and their bass", !same(third.ids, r.ids) && same(upTo(third, 2), upTo(r, 2)));
  const pin = C.through(c, plan, 3, {}, {})[2].find((a) => a.id !== r.ids[c.phrases[3].from + 2]), held = C.compose(BH, c, plan, { seeds, pins: { [c.phrases[3].from + 2]: pin.id } });
  is("a chord that is fixed stays", held.ids[c.phrases[3].from + 2] === pin.id && right(c, plan, held));
  const at = r.chords.findIndex((x, k) => k > 3 && !x.close && r.basses.through[k].length > 1), note = r.basses.through[at].find((a) => a.note !== r.bass[at]).note, low = C.compose(BH, c, plan, { seeds, bass: { [r.chords[at].slot]: `${r.chords[at].id}:${note}` } });
  is("…and so does a bass, with its chord", low.ids[r.chords[at].slot] === r.chords[at].id && low.bass[low.chords.findIndex((x) => x.slot === r.chords[at].slot)] === note);
  is("a phrase that nothing goes with is said", C.compose(BH, c, plan, { seeds, pins: { [c.phrases[1].from]: "nothing" } }).stuck === 1);
  is("as many chords as are asked for in a phrase", r.phrases[2].numbers.every(({ number }) => { const x = C.compose(BH, c, plan, { seeds, numbers: { 2: number } }); return x.phrases[2].number === number && x.chords.filter((k) => k.phrase === 2).length === number; }));

  // the motives, one stock for the whole
  const T = r.piece, end = c.T - T.last, sign = (m) => m.map(Math.sign).join(), upside = (m) => m.map((x) => -x);
  const times = (m) => {
    let k = 0;
    for (const ph of c.phrases) {
      const ns = L.melody(ph.notes, c.home).map((x) => x.step).filter((x, i, a) => x !== a[i - 1]);
      for (let i = 0; i + 4 < ns.length; i++) { const d = [0, 1, 2, 3].map((j) => ns[i + j + 1] - ns[i + j]); if ([sign(d), sign(upside(d))].includes(sign(m.moves))) k++; }
    }
    return k;
  };
  is("the motives are four moves within a phrase, none there twice or upside down, those said the most first", T.motives.length > 4 && T.motives.every((m, i, a) => m.times === times(m) && (!i || a[i - 1].times >= m.times)) && new Set(T.motives.flatMap((m) => [sign(m.moves), sign(upside(m.moves))])).size === 2 * T.motives.length);
  const stock = M.stock(T, r), parts = c.phrases.map((ph) => M.stock(T, r, ph.from, ph.from + ph.T)), how = { manner: "varied", motives: [0, 1, 2, 3], links: C.LINKS, stock };
  is("what each beat can have, asked for a phrase at a time, is the same", stock.every((fs, q) => same(fs.map((f) => f.id), parts[c.phrases.findLastIndex((ph) => ph.from <= q)][q].map((f) => f.id))));
  const counter = M.counters(T, stock, how)[0], W = M.world(T, r, {}, { ...how, counter: counter.id }), sounding = (line, x) => line.find((n) => n.at <= x && n.at + n.len > x);
  let passing = true, whole = true, ordered = true, one = true, joins = 0, moved = 0;
  for (let d = 1; d <= 6; d++) {
    const F = M.draw(W, H.random(d)), x = M.filled(r, F);
    for (const l of x.lines) if (l.reduce((s, n) => s + n.len, 0) !== 2 * c.T) whole = false;
    F.forEach((f, q) => {
      if (f.id === "none") return;
      if (q >= end) whole = false;
      if (f.with && f.kind !== "free" && `${f.with.rhythm} ${(f.with.late ? f.with.moves.slice(1) : f.with.moves).map(Math.sign).join(" ")}` !== counter.id) one = false;
      for (const g of [f, f.with].filter(Boolean)) {
        const ns = [...g.notes, sounding(r.lines[g.voice], 2 * q + 2)], has = (n) => by[r.ids[q]].pcs.includes(((n.midi % 12) + 12) % 12), near = (a, b) => Math.abs(a.midi - b.midi) <= 2;
        if (g.notes[0].midi !== sounding(r.lines[g.voice], 2 * q).midi) whole = false;
        g.notes.forEach((n, i) => { if (i && !has(n) && !(near(n, ns[i - 1]) && near(n, ns[i + 1]))) passing = false; });
      }
    });
    for (let e = 0; e < 2 * c.T; e += 0.5) { const m = x.lines.map((l) => sounding(l, e)?.midi).filter((n) => n != null); if (m.some((n, i) => i && n > m[i - 1])) ordered = false; }
    c.phrases.slice(0, -1).forEach((ph) => { joins++; if (F[ph.from + ph.T - 1].id !== "none") moved++; });
  }
  // the leaps, asked again in plain words: a 4th or more, and what the voice had or has next on either side of it
  const kinds = {}, step = (n) => L.step_of(n.midi, n.fifths); let told = true, placed = true;
  const drawn = (other) => { const w = M.world(T, r, {}, { ...how, counter: counter.id, ...other }), t = { leaps: 0, loose: 0, land: 0, step: 0, stuck: 0, anapests: 0, beats: 0 };
    for (let d = 1; d <= 12; d++) { const F = M.draw(w, H.random(d)), x = M.filled(r, F);
      F.slice(0, end).forEach((f, q) => { t.beats++; const heard = [0, 1, 2, 3].map((i) => x.lines.some((l) => l.some((n) => n.midi !== null && !n.tie && n.at === 2 * q + i / 2)) ? "x" : "-").join(""); if (heard === "xxx-") t.stuck++;
        for (const g of [f, f.with].filter((y) => y && y.id !== "none")) { t.land++; if (Math.abs(g.moves.at(-1)) <= 1) t.step++; const ls = M.leaps(x, g);
          if (ls.length !== g.moves.filter((m, i) => Math.abs(m) >= 3 && Math.abs(m) !== 7 && (i < g.moves.length - 1 || sounding(x.lines[g.voice], 2 * q + 2).midi !== null)).length) told = false;
          for (const l of ls) { t.leaps++; kinds[l.how] = (kinds[l.how] || 0) + 1; if (l.how === "loose") t.loose++; const a = g.notes[l.at], b = g.notes[l.at + 1] ?? sounding(x.lines[g.voice], 2 * q + 2);
            if (l.how === "line" && Math.min(Math.abs(step(l.with) - step(b)), Math.abs(step(l.with) - step(a))) !== 1) told = false;
            if (l.how === "back" && (Math.abs(step(l.with) - step(b)) !== 1 || Math.sign(step(l.with) - step(b)) === Math.sign(step(b) - step(a)))) told = false;
            if (l.how === "same" && l.with.midi !== b.midi && step(l.with) !== step(b)) told = false; if ((l.how === "loose") !== !l.with) told = false; } } }); }
    return t; };
  const now = drawn({}), free = drawn({ lines: false, together: false });
  is(`each leap says what it goes on with, a step away: ${Object.entries(kinds).map(([k, n]) => `${k} ${n}`).join(", ")}`, told && kinds.line > 50 && kinds.back > 5);
  is(`…more figures land by step than where that is not asked for (${now.step} of ${now.land}, ${free.step} of ${free.land}), and fewer leaps go on with nothing (${now.loose} of ${now.leaps}, ${free.loose} of ${free.leaps})`, now.step / now.land > free.step / free.land && now.loose / now.leaps < free.loose / free.leaps);
  is(`…and the voices together hardly ever make an anapest: ${now.stuck} of ${now.beats} beats (${free.stuck} of ${free.beats})`, now.stuck / now.beats < 0.01 && free.stuck > now.stuck);
  M.placed(M.filled(r, M.draw(W, H.random(1)))).lines.forEach((l, v) => l.forEach((n) => { if (!n.kind.endsWith(`at-${v}-${Math.round(12 * n.at)}`)) placed = false; }));
  is("…and a score can be asked for a voice's note by where it begins", placed);
  is("moved, each voice still has its own note on every beat, every bar is full, and the last chord is still", whole);
  is("…a note that is not of the chord comes and goes by step, whatever the key", passing);
  is("…no voice goes over another", ordered);
  is("…one countermotive from the first phrase to the last", one);
  is(`…and the voices go on under the last note of each phrase: on ${moved} of ${joins}`, moved > 0.9 * joins);

  // the nuances: a note that is late, or stays, over what does not move
  {
  const plainLines = JSON.stringify(r.lines), pcOf = (n) => ((n.midi % 12) + 12) % 12, chordAt = (e) => by[r.ids[Math.min(c.T - 1, Math.floor(e / 2))]].pcs, names = new Set(), said = [];
  let still = true, held = true, goes = true, fair = true, bars = true, late = 0, sevenths = 0, usual = 0, fits = true, near3 = true;
  for (let seed = 1; seed <= 12; seed++) {
    usual += N.nuanced(T, r, { amount: "bach", seed }).nuances.length;
    const x = N.nuanced(T, r, { amount: "more", seed }), v = x.lines;
    if (JSON.stringify([v[0], v[3]]) !== JSON.stringify([r.lines[0], r.lines[3]]) || x.ids !== r.ids || x.chords.some((k, i) => k.slot !== r.chords[i].slot || !k.label.startsWith(r.chords[i].label))) still = false;
    for (const l of v) if (l.reduce((s, n) => s + n.len, 0) !== 2 * c.T || l.some((n, i) => i && n.at !== l[i - 1].at + l[i - 1].len)) bars = false;
    for (const o of x.nuances) {
      const e = 2 * o.beat, at = (t) => sounding(v[o.voice], t), n = at(e), before = at(e - 0.5), next = o.notes[1]; names.add(o.name); said.push(o);
      if (n.midi !== before.midi || !n.tie || e - before.at < 1 || !chordAt(e - 0.5).includes(pcOf(n)) || chordAt(e).includes(pcOf(n))) held = false;
      if (o.kind === "seventh") { sevenths++; const y = at(e + 2); if (L.step_of(y.midi, y.fifths) !== L.step_of(n.midi, n.fifths) - 1 || !chordAt(e + 2).includes(pcOf(y))) goes = false; if (![0, 1, 2, 3].some((w) => w !== o.voice && pcOf(sounding(v[w], e)) === chordAt(e)[1])) near3 = false; }
      else { late++; if (L.step_of(next.midi, next.fifths) !== L.step_of(n.midi, n.fifths) - 1 || !chordAt(e).includes(pcOf(next))) goes = false; }
    }
    for (let e = 0; e < 2 * c.T; e += 0.5) { const m = v.map((l) => sounding(l, e).midi), w = e && v.map((l) => sounding(l, e - 0.5).midi); if (m.some((y, i) => i && y > m[i - 1])) fair = false; for (const i of [1, 2]) for (const j of [0, 1, 2, 3]) if (w && j !== i && x.nuances.some((o) => o.voice === i && e >= 2 * o.beat - 1 && e <= 2 * o.beat + 2) && m[i] !== w[i] && m[j] !== w[j]) { const [a, b] = [m[i] - m[j], w[i] - w[j]].map((d) => ((d % 12) + 12) % 12); if (a === b && (a === 0 || a === 7)) fair = false; } }
  }
  is(`the alto and the tenor can be late, over the same melody, chords and basses: ${late} suspensions and ${sevenths} held 7ths in 12 draws with more than Bach's`, still && late > 15 && sevenths > 5 && JSON.stringify(r.lines) === plainLines);
  is("…each held from a note of the chord before, an eighth or more, into one that does not have it", held);
  is("…a suspension goes down a step to a note of its chord; a 7th is a step below on the next beat, over a chord with its 3rd", goes && near3);
  is("…every bar is full, no voice goes over another, and no 5ths or octaves in a row around them", bars && fair);
  is(`…named by their figures over the bass: ${[...names].join(", ")}`, names.has("7") && names.has("4–3") && names.has("9–8") && said.every((o) => /^The (alto|tenor) /.test(N.why(o))));
  is(`…fewer where as many as Bach's are asked for (${usual})`, usual > 5 && usual < late + sevenths);
  const none = N.nuanced(T, r, { amount: "none", seed: 1 }), q0 = none.could.findIndex((os) => os.length > 3), id0 = none.could[q0][3].id, pinned = N.nuanced(T, r, { amount: "none", seed: 1, pins: { [q0]: id0 } }), some = N.nuanced(T, r, { amount: "more", seed: 3 }), first = some.nuances[0], without = N.nuanced(T, r, { amount: "more", seed: 3, pins: { [first.beat]: "none" } });
  is("…none where none are asked for; one that is fixed is there, and one taken away is not", !none.nuances.length && JSON.stringify(none.lines) === plainLines && pinned.nuances.length === 1 && pinned.nuances[0].id === id0 && pinned.nuances[0].fixed && !without.nuances.some((o) => o.beat === first.beat) && none.could.every((os) => os.reduce((s, o) => s + o.weight, 0) < 1));
  is("…and taking one away leaves those that are not next to it", some.nuances.filter((o) => o.beat > first.beat + 2).every((o) => without.nuances.some((y) => y.id === o.id && y.beat === o.beat)));
  const moreStock = M.stock(T, some), W2 = M.world(T, some, {}, { ...how, stock: moreStock, counter: M.counters(T, moreStock, how)[0].id }), F2 = M.draw(W2, H.random(1)), y2 = M.filled(some, F2);
  for (const o of some.nuances) { const e = 2 * o.beat; if ([F2[o.beat], F2[o.beat].with].some((f) => f && f.id !== "none" && f.voice === o.voice)) fits = false; o.notes.forEach((n) => { if (sounding(y2.lines[o.voice], n.at).midi !== n.midi) fits = false; }); if (sounding(y2.lines[o.voice], e).midi !== sounding(y2.lines[o.voice], e - 0.5).midi || !sounding(y2.lines[o.voice], e).tie) fits = false; }
  is(`…the motives go on in the other voices, on ${some.nuances.filter((o) => F2[o.beat].id !== "none").length} of ${some.nuances.length} of those beats, and leave the held note held`, fits && some.nuances.some((o) => F2[o.beat].id !== "none"));
  }

  // the graces: double neighbours, appoggiaturas and 7ths by leap
  {
    const S = M.stock(T, r, 0, 16, true), had = M.stock(T, r, 0, 16), all = S.flat().filter((f) => f.graces.length), kinds = new Set(all.flatMap((f) => f.graces.map((g) => g.kind))), pc = (n) => ((n.midi % 12) + 12) % 12;
    is("without the graces, the stock is what it was", JSON.stringify(M.plain(S).map((fs) => fs.map((f) => f.id))) === JSON.stringify(had.map((fs) => fs.map((f) => f.id))) && had.flat().every((f) => !f.graces.length));
    is(`a stock with graces: ${[...kinds].sort().join(", ")}`, [...kinds].sort().join() === "lean,seventh,turn");
    const step = (a, b) => Math.abs(a.midi - b.midi) <= 2 && a.midi !== b.midi;
    const right = (f) => {
      const c = by[r.ids[f.beat]].pcs, ns = [...f.notes, M.note_at(r.lines[f.voice], 2 * f.beat + 2)], out = (n) => !c.includes(pc(n));
      return f.graces.every(({ kind, at }) => {
        if (at === 0 || !out(ns[at]) || out(ns[at - 1])) return false;
        const [a, b, d, e] = ns.slice(at - 1);
        if (kind === "turn") return out(d) && e.midi === a.midi && step(a, b) && step(d, e) && Math.sign(b.midi - a.midi) === -Math.sign(d.midi - a.midi);
        return Math.abs(b.midi - a.midi) > 2 && step(b, d) && (at + 1 === f.notes.length || !out(d));
      });
    };
    is("each comes from a note of the chord, never on the beat, and goes on by step: the double neighbour back to its own note", all.every(right));
    const h = { ...how, stock: S }, c0 = M.counters(T, S, h, r)[0].id, W = (graces, pins = {}) => M.world(T, r, pins, { ...h, counter: c0, graces });
    const count = (w) => { let n = 0; for (let d = 1; d <= 20; d++) for (const f of M.draw(w, H.random(d))) for (const g of [f, f.with]) n += g?.graces?.length || 0; return n; }, some = count(W("bach"));
    is("none, as many as in Bach, more", count(W("none")) === 0 && some > 0 && count(W("more")) > 1.5 * some);
    is("none is note for note what it was", JSON.stringify(M.draw(W("none"), H.random(3)).map((f) => f.id)) === JSON.stringify(M.draw(M.world(T, r, {}, { ...h, stock: had, counter: c0 }), H.random(3)).map((f) => f.id)));
    const one = all.find((f) => !f.hits.length && f.kind !== "free"), kept = M.draw(W("none", { [one.beat]: one.id }), H.random(1))[one.beat];
    is("one that is fixed stays, whatever is asked for, and says what it is", kept.id === one.id && /^(a double neighbour round|an appoggiatura on|a 7th by leap on) x$/.test(M.grace_says(one, () => "x")[0]));
    let still = true, order = true;
    for (let d = 1; d <= 8; d++) {
      const F = M.draw(W("more"), H.random(d)), x = M.filled(r, F);
      if (JSON.stringify(x.lines[0]) !== JSON.stringify(r.lines[0]) || x.ids.join() !== r.ids.join()) still = false;
      for (let q = 0; q < c.T; q++) {
        const low = M.note_at(x.lines[3], 2 * q); // (a bass figure that comes in late may have a rest there, and no other note)
        if (low.midi === null ? ![F[q], F[q].with].some((g) => g?.voice === 3 && g.late) : pc(low) !== pc(M.note_at(r.lines[3], 2 * q))) still = false;
        for (let i = 0; i < 4; i++) { const m = x.lines.map((l) => M.note_at(l, 2 * q + i / 2)?.midi).filter((n) => n != null); if (m.some((n, k) => k && n > m[k - 1])) order = false; }
      }
    }
    is("the melody, the chords and their basses do not move, and no voice goes over another", still && order);
  }

  // the figures of the piece, that lead the alto and the tenor
  {
    const x0 = r, P0 = r.piece, midi = (l, q) => M.note_at(l, 2 * q).midi, perfect = (a, b) => [0, 7].includes((((a - b) % 12) + 12) % 12) && (((a - b) % 12) + 12) % 12;
    const read = F.read_figures("xxxx 1 -1 -1 -1, xxxx 1 2; -xxx −1 1 -2, xx 1 1, abc, xxxx 0 1 1 1, xxxx 1 -1 -1 -1", 4);
    is("a figure is read as it is written, once, and what can not be read says why", read.figures.map((f) => f.id).join() === "xxxx 1 -1 -1 -1,-xxx -1 1 -2" && read.wrong.length === 4 && /4 moves, the last to the next beat/.test(read.wrong[0].why));
    const mine = F.own(P0, 4), us = F.usual(P0, x0, true, 4);
    is("the melody's own figures, whole and without their first note, before Bach's", mine[0].id === "xxxx 1 -1 -1 -1" && mine.some((f) => f.id === "-xxx -1 -1 -1") && F.offered(P0, 4).length > mine.length && F.offered(P0, 4).slice(0, mine.length).every((f, i) => f.id === mine[i].id));
    is(`the usual four: ${us.map((f) => f.id).join(", ")}`, us.length === 4 && us.filter((f) => f.pattern === "xxxx").length === 3 && us.every((f) => F.fits(P0, x0, f, true).on >= 0.1 * F.fits(P0, x0, f, true).of));
    let still = true, chords = true, order = true, apart = true, goes = true, landed = true, count = 0, asked = 0;
    for (const figs of [us, F.read_figures("xxxx 1 -2 1 -2, -xxx -1 -1 -1, x-xx -1 1 1", 4).figures]) for (const amount of ["bach", "more"]) for (const seed of [1, 2]) {
      const y = F.led(P0, x0, figs, { amount, seed });
      if (JSON.stringify([y.lines[0], y.lines[3], y.ids]) !== JSON.stringify([x0.lines[0], x0.lines[3], x0.ids])) still = false;
      for (let q = 0; q < c.T; q++) {
        const m = y.lines.map((l) => midi(l, q)), pcs = P0.chords.find((k) => k.id === y.ids[q]).pcs; if (m.some((n) => !pcs.includes(n % 12)) && [1, 2].some((v) => !pcs.includes(m[v] % 12))) chords = false; if (m.some((n, i) => i && n > m[i - 1])) order = false;
        if (q) { const w = y.lines.map((l) => midi(l, q - 1)); for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) if (i + j !== 3 && m[i] !== w[i] && m[j] !== w[j] && perfect(m[i], m[j]) !== false && perfect(m[i], m[j]) === perfect(w[i], w[j])) apart = false; }
      }
      const S = M.stock(P0, y, undefined, undefined, true);
      y.lead.forEach((l, q) => { if (!l) return; if (!l.kin) count++; const f = S[q].find((z) => z.kind === "figure"); if (!f || f.hits.length || (l.moves.slice(-figs[l.figure].moves.length).join() !== figs[l.figure].moves.join()) !== l.kin || (l.kin && !F.kin_of(figs[l.figure]).some((k) => k.moves.join() === l.moves.slice(-k.moves.length).join()))) goes = false; else if (L.step_of(f.notes[0].midi, f.notes[0].fifths) + l.moves.reduce((a, b) => a + b, 0) !== (({ midi, fifths }) => L.step_of(midi, fifths))(M.note_at(y.lines[l.voice], 2 * q + 2))) landed = false; });
      asked += y.told.reduce((a, t) => a + t.asked, 0);
    }
    is("figures lead: the melody, the chords and their basses stand", still);
    is("…the alto and the tenor have a note of the chord on each beat, none over another, and no two 5ths or octaves in a row", chords && order && apart);
    is("…each figure has its own intervals, but for what a phrase may change, lands on the voice's next note and goes with every voice that is still", goes && landed);
    is(`…on about as many beats as is asked: ${count} of ${Math.round(asked)}`, Math.abs(count - asked) < 0.1 * asked);
    const y = F.led(P0, x0, us, { amount: "bach", seed: 1 }), again = F.led(P0, x0, us, { amount: "bach", seed: 1 });
    is("…the main one the most, the same with the same seed, and otherwise with another", y.told[0].on === Math.max(...y.told.map((t) => t.on)) && same(y.lines, again.lines) && !same(y.lines, F.led(P0, x0, us, { amount: "bach", seed: 5 }).lines));
    is("with none, all is as it was", same(F.led(P0, x0, us, { amount: "none" }).lines, x0.lines) && same(F.led(P0, x0, [], {}).lines, x0.lines));
    // the phrases that figures make
    const said = (y) => y.phrased.every((p) => y.order.every((f, i) => { const l = y.lead[p.from + i]; return l && l.figure === f && l.voice === p.voice; }));
    is(`a phrase of four, ${y.order.join(" ")}, that comes ${y.phrased.length} times, each in one voice and in its order`, y.order.length === 4 && y.phrased.length > 1 && said(y) && y.orders[0].order.join() === y.order.join());
    is("…with two figures or more, the first as often as any other, none that comes back to its notes", y.orders.every(({ order: o, on }) => on > 1 && o.includes(0) && new Set(o).size > 1 && [1, 2, 3].every((f) => o.filter((x) => x === f).length <= o.filter((x) => x === 0).length) && !o.some((f, i) => f === o[i + 2] && f !== o[i + 1])));
    const byHand = F.led(P0, x0, us, { amount: "bach", seed: 1, order: y.orders[1].order }), none = F.led(P0, x0, us, { amount: "bach", seed: 1, order: "none" }), wrong = F.led(P0, x0, us, { amount: "bach", seed: 1, order: [0, 9] });
    is("…one written by hand, or none; and none where it names a figure that there is not", byHand.order.join() === y.orders[1].order.join() && byHand.phrased.length > 1 && said(byHand) && !none.order && none.phrased.length === 0 && none.lead.every((l) => !l || !l.kin) && same(none.lines, wrong.lines));
    let lates = 0, keptAll = true;
    for (const seed of [1, 2, 3]) { const z = F.led(P0, x0, us, { amount: "bach", seed }), n = N.nuanced(P0, z, { amount: "more", seed }); lates += n.nuances.length; if (n.nuances.some((o) => [o.beat - 1, o.beat].some((q) => z.lead[q]?.voice === o.voice))) keptAll = false; }
    const n = N.nuanced(P0, y, { amount: "more", seed: 1 }), S = M.stock(P0, n, undefined, undefined, true), h = { manner: "varied", motives: [0, 1, 2, 3], links: C.LINKS, stock: S, graces: "bach" }, W = M.world(P0, n, {}, { ...h, counter: M.counters(P0, S, h, n)[0].id });
    let kept = true, alone = 0; for (let d = 1; d <= 5; d++) M.draw(W, H.random(d)).forEach((f, q) => { if (n.lead[q] && f.kind !== "figure") kept = false; if (f.kind === "figure" && !f.with) alone++; });
    is("the nuances leave them where they are, and the drawing keeps them, most with a second voice", lates > 2 && keptAll && kept && alone < 0.4 * 5 * n.lead.filter(Boolean).length);
    // in a phrase the leaps are of any size, the same way; a step stays one, or, one of them, is a 3rd
    const ks = F.kin_of(F.read_figure("xxxx 1 -2 1 -2", 4)), sizes = new Set(ks.map((k) => k.moves[1]));
    is(`what a phrase may change of a figure: ${ks.length} ways, its leap ${[...sizes].join(" ")}`, sizes.size > 4 && ks.every((k) => k.moves[1] < 0 && [0, 2].filter((i) => k.moves[i] !== 1).length <= 1 && [0, 2].every((i) => [1, 2].includes(k.moves[i])) && k.moves.reduce((a, b) => a + b, 0) !== 0));
    // no voice falls silent on a note foreign to its chord: it lands on the next beat
    const cut = (o) => { let k = 0, rests = 0; const W = M.world(P0, n, {}, { ...h, counter: M.counters(P0, S, h, n)[0].id, ...o }); for (let d = 1; d <= 20; d++) M.filled(n, M.draw(W, H.random(d))).lines.slice(1, 4).forEach((l) => l.forEach((z, i) => { const b = l[i - 1]; if (z.midi != null || b?.midi == null) return; rests++; const pcs = P0.chords.find((x) => x.id === n.ids[Math.floor((z.at - 0.01) / 2)]).pcs; if (!pcs.includes(b.midi % 12)) k++; })); return [k, rests]; }, [cuts, silences] = cut({});
    is(`no motive is cut on a passing note: ${cuts} of ${silences} silences`, cuts === 0 && silences > 20);
    // a voice does not come back to its note so often
    const same_note = (y) => { let k = 0; for (const v of [1, 2]) for (let q = 1; q < c.T; q++) if (midi(y.lines[v], q) === midi(y.lines[v], q - 1)) k++; return k; }, all = (o) => [1, 2, 3, 4].reduce((a, seed) => a + same_note(F.led(P0, x0, us, { amount: "bach", seed, ...o })), 0), [stay, go] = [all({ stays: 0, returns: 0 }), all({})];
    is(`the alto and the tenor have their note again on the next beat less often: ${go} times, and ${stay} where it costs nothing`, go < 0.8 * stay && go > 0);
    const H0 = { ...h, counter: null }, back = (home) => { let k = 0; const W = M.world(P0, n, {}, { ...H0, home }); for (let d = 1; d <= 20; d++) for (const f of M.draw(W, H.random(d))) if (f.id !== "none" && f.moves.reduce((a, b) => a + b, 0) === 0) k++; return k; }, [free, less] = [back(false), back(true)];
    is(`…and so do the figures, where that is asked: ${less} come back, and ${free} where it is not`, less < 0.6 * free && back(undefined) === free);
    // a motive is not said twice running from the same note
    const again2 = (o) => { let k = 0; const W = M.world(P0, x0, {}, { ...H0, stock: M.stock(P0, x0, undefined, undefined, true), ...o }), sh = (f) => f.rhythm + f.moves.slice(0, -1).map(Math.sign); for (let d = 1; d <= 30; d++) { const D = M.draw(W, H.random(d)); D.forEach((f, q) => { const g = D[q + 1]; if (g && f.id !== "none" && g.voice === f.voice && sh(f) === sh(g) && f.notes[0].midi === g.notes[0].midi) k++; }); } return k; }, [was, now] = [again2({ same: false }), again2({})];
    is(`a motive is seldom said twice running from the same note: ${now} times, and ${was} where that weighs nothing`, now < 0.5 * was);
    const q = n.lead.findIndex(Boolean), other = W.through[q].find((f) => f.kind !== "figure" && f.id !== "none"), pinned = M.draw(M.world(P0, n, { [q]: other.id }, { ...h, counter: null }), H.random(1))[q];
    is("…but for a beat where another is fixed", pinned.id === other.id);
    const Q = F.led(P0, U.onto(x0, 3, null), F.usual(P0, U.onto(x0, 3, null), true, 3), { seed: 1 }); is("in three, the same: a figure of three notes", Q.lead.filter(Boolean).length > 10 && Q.lead.every((l) => !l || l.rhythm.length === 3));
  }

  // the chords that pass inside a beat
  {
    const say = (ns) => ns.map(([midi, fifths, at, len]) => ({ midi, fifths, at, len, chord: 0, tie: false }));
    // C major by hand: C E G over C, and on the half of the beat what is said here
    const Ck = { name: "C", tonic: 0, mode: "major" }, CP = { T: 1, last: 0, key: Ck, chords: H.chords_in(Ck) }, by = (alto, tenor, bass) => ({ ids: ["C.I"], setting: { voices: true }, lines: [say([[72, 0, 0, 2]]), say(alto), say(tenor), say(bass)] }), low = [[48, 0, 0, 2]];
    const four = A.told(CP, by([[67, 1, 0, 1], [69, 3, 1, 1]], [[64, 4, 0, 1], [65, -1, 1, 1]], low)), six = A.told(CP, by([[67, 1, 0, 1], [69, 3, 1, 1]], [[64, 4, 0, 2]], low));
    is("a chord that passes: IV⁶₄ over a bass that stays, on the half of the beat", four.length === 1 && four[0].name === "IV⁶₄" && four[0].where === "half" && four[0].which === "4th up" && four[0].at === 0.5 && six[0].name === "vi⁶" && six[0].which === "3rd down");
    is("…and what is not one: a 7th added, or a neighbour over the whole chord", A.told(CP, by([[67, 1, 0, 2]], [[64, 4, 0, 2]], [[48, 0, 0, 1], [47, 5, 1, 0.5], [45, 3, 1.5, 0.5]])).length === 0);
    is("a whole diminished 7th is named from its leading note, and a chord that the key does not have by its notes", A.told(CP, by([[67, 1, 0, 1], [69, 3, 1, 1]], [[64, 4, 0, 1], [63, -3, 1, 1]], [[48, 0, 0, 1], [54, 6, 1, 1]])).map((k) => k.name).join() === "vii°⁷/V" && A.told(CP, by([[67, 1, 0, 1], [68, -4, 1, 1]], [[64, 4, 0, 1], [63, -3, 1, 1]], low))[0].name === "A♭");
    const P0 = r.piece, S = M.stock(P0, r, undefined, undefined, true), h = { manner: "varied", motives: [0, 1, 2, 3], links: C.LINKS, stock: S, graces: "bach" }; h.counter = M.counters(P0, S, h, r)[0].id;
    const TRI = [[0, 4, 7], [0, 3, 7], [0, 3, 6]], worlds = Object.fromEntries([undefined, "none", "bach", "more"].map((a) => [a, M.world(P0, r, {}, { ...h, passing: a })])), n = {}; let right = true, still = true;
    for (const [a, W] of Object.entries(worlds)) for (let d = 1; d <= 6; d++) {
      const x = M.filled(r, M.draw(W, H.random(d))), had = A.told(P0, x); n[a] = (n[a] || 0) + had.length;
      if (!same(x.lines[0], r.lines[0]) || x.ids.join() !== r.ids.join()) still = false;
      // found again from the notes alone: the three notes of another triad, one of the chord's own gone, no more than a 7th added
      for (let q = 0; q < c.T; q++) {
        if (pc(M.note_at(x.lines[3], 2 * q).fifths) !== pc(M.note_at(r.lines[3], 2 * q).fifths)) still = false;
        const tri = P0.chords.find((k) => k.id === x.ids[q]).pcs.slice(0, 3), others = [1, 2, 3].filter((i) => {
          const set = new Set(x.lines.map((l) => M.note_at(l, 2 * q + i / 2)?.midi).filter((m) => m != null).map((m) => m % 12)); if (tri.every((p) => set.has(p)) || [...set].every((p) => tri.includes(p) || [10, 11].includes((p - tri[0] + 12) % 12))) return false;
          return [...Array(12).keys()].some((o) => o !== tri[0] && TRI.some((t, k) => { const mine = t.map((s) => (s + o) % 12), rest = [...set].filter((p) => !mine.includes(p)).map((p) => (p - o + 12) % 12); return mine.every((p) => set.has(p)) && (!rest.length || (rest.length === 1 && (rest[0] === 10 || rest[0] === 11 || (k === 2 && rest[0] === 9)))); }));
        }), told = had.find((k) => k.beat === q), first = others.includes(2) ? 2 : others[0];
        if (told?.part !== first) right = false;
      }
    }
    is("every one there is is found, and no other", right);
    is("the melody, the chords and their basses stand, however many are asked for", still);
    is(`none, as many as in Bach, more: ${n.none}, ${n.bach}, ${n.more} in ${6 * c.T} beats`, n.none < 0.02 * 6 * c.T && n.bach > 0.13 * 6 * c.T && n.bach < 0.35 * 6 * c.T && n.more > n.bach);
    const q = worlds.bach.beats.findIndex((fs, q) => fs.some((f) => f.weight > 0.01 && A.passes(A.ground(P0, r, q), f).length)), f = worlds.bach.beats[q].find((f) => A.passes(A.ground(P0, r, q), f).length);
    is("one that is fixed stays when none is asked for", M.draw(M.world(P0, r, { [q]: f.id }, { ...h, passing: "none" }), H.random(3))[q].id === f.id);
    const x = M.filled(r, M.draw(worlds.more, H.random(1))), told = A.told(P0, x), harms = (y) => (P.mei(y).match(/<harm /g) || []).length;
    is("the score says each in brackets, where it sounds", harms({ ...x, passing: told }) === harms(x) + told.length && told.every((k) => P.mei({ ...x, passing: told }).includes(`>(${k.name})</harm>`)));
  }

  // the beat in three, in four or in six, and patterns written by hand
  {
    is("a pattern says how long each of its notes is", ["x-xx", "-xxx", "--x-", "x--xx-"].map((x) => U.lens(x).join("")).join() === "211,1111,22,312");
    const read = U.read_patterns("x-x 3, xxx; xx, x--, abc, xx- no", 3);
    is("patterns are read as they are written, and what can not be read says why", JSON.stringify(read.patterns) === '{"x-x":3,"xxx":1}' && read.wrong.map((x) => x.text).join() === "xx,x--,abc,xx- no" && /2 parts, and the beat 3/.test(read.wrong[0].why));
    const pc = (n) => ((n.midi % 12) + 12) % 12, four = U.onto(r, 4, null);
    is("in four, all is as it was", JSON.stringify(four.lines) === JSON.stringify(r.lines) && JSON.stringify(M.stock(T, four).map((fs) => fs.map((f) => f.id))) === JSON.stringify(stock.map((fs) => fs.map((f) => f.id))));
    for (const [per, name, text] of [[3, "three", null], [6, "six", "x--xx- 3, x--x-- 1, x-x-x- 1"]]) {
      const own = text ? U.read_patterns(text, per).patterns : null, x = N.nuanced(T, U.onto(r, per, own), { amount: "more", seed: 1 }), end6 = 12;
      // (six, on a phrase and a half: what it can have takes longer)
      const S = M.stock(T, x, 0, per === 6 ? end6 : undefined), h = { ...how, patterns: own, stock: S }, cs = M.counters(T, S, h, x), W = M.world(T, x, {}, { ...h, counter: cs[0].id }), seen = new Set();
      let full = true, on = true, steps = true, order = true, first = true, same = JSON.stringify(x.ids) === JSON.stringify(r.ids);
      for (let d = 1; d <= 6; d++) {
        const F = M.draw(W, H.random(d)), y = M.filled(x, F);
        for (const l of y.lines) { let e = 0; for (const n of l) { if (Math.abs(n.at - e) > 1e-9) full = false; e = n.at + n.len; if (Math.abs(n.at * per / 2 - Math.round(n.at * per / 2)) > 1e-6) on = false; } if (Math.abs(e - 2 * c.T) > 1e-9) full = false; }
        F.forEach((f, q) => { for (const g of [f, f.with].filter((z) => z && z.id !== "none")) { seen.add(g.rhythm); const ns = [...g.notes, M.note_at(x.lines[g.voice], 2 * q + 2)], has = (n) => by[x.ids[q]].pcs.includes(pc(n)); if (g.notes[0].midi !== M.note_at(x.lines[g.voice], 2 * q).midi) first = false; g.notes.forEach((n, i) => { if (i && !has(n) && !(Math.abs(n.midi - ns[i - 1].midi) <= 2 && Math.abs(n.midi - ns[i + 1].midi) <= 2)) steps = false; }); } });
        for (let i = 0; i < c.T * per; i++) { const m = y.lines.map((l) => M.note_at(l, U.part(x, 0, i))?.midi).filter((n) => n != null); if (m.some((n, k) => k && n > m[k - 1])) order = false; }
        if (d === 1) { const mei = P.mei(y), bars = [...mei.matchAll(/<layer[^>]*>(.*?)<\/layer>/gs)].map((k) => [...k[1].matchAll(/dur='(\d+)'( dots='1')?/g)].reduce((s, [, u, dot]) => s + (8 / u) * (dot ? 1.5 : 1), 0)); if (!mei.includes("meter.count='12' meter.unit='8'") || bars.slice(4, -4).some((b) => Math.abs(b - 12) > 1e-9)) full = false; }
      }
      is(`the beat in ${name}: ${[...seen].join(", ")}, over the same chords, each voice with its own note on the beat`, same && first && seen.size >= 3 && [...seen].every((z) => z.length === per));
      is("…every note on a part of the beat, every bar full, and written in 12/8", full && on);
      is("…with the same rules: a note that is not of the chord comes and goes by step, no voice over another", steps && order);
      if (own) is("…and only the patterns that were written", [...seen].every((z) => own[z]));
      else is("…where the melody has two eighths, a long and a short", x.lines[0].filter((n) => n.len < 2).length === 12 && x.lines[0].every((n) => n.len >= 2 || Math.abs(n.len - 4 / 3) < 1e-9 || Math.abs(n.len - 2 / 3) < 1e-9));
    }
  }

  // the keys a melody can be read in, and the relative major at the end of a chorale in minor
  const m345 = ms.find((m) => m.id === "chorale-345"), ks = K.of_chorale(m345), named = (n) => ks.find((k) => k.name === n);
  is(`a melody says its keys, the likeliest first: 345 in ${ks.slice(0, 2).map((k) => `${k.name} ${Math.round(100 * k.share)} %`).join(", ")}`, ks.length === 24 && ks[0].name === "am" && ks[1].name === "C" && Math.abs(ks.reduce((s, k) => s + k.share, 0) - 1) < 1e-9 && ks.every((k, i) => !i || ks[i - 1].share >= k.share));
  is("…each with its why: the degree it ends on, and its notes outside", named("am").last === 7 && named("C").last === 4 && !named("C").outside.length && named("G").outside.length > 0 && K.readings([[{ midi: 60, quarters: 1 }, { midi: 61, quarters: 1 }, { midi: 60, quarters: 2 }]], "chorale", null).find((k) => k.name === "C").outside.join() === "61");
  is("…the one that is given is always among those offered", K.offered(ks, "f#m").some((k) => k.name === "f#m") && K.offered(ks, "am").length === K.OFFERED);
  is("…written with the signature nearest to the one given", K.readings([[{ midi: 63, quarters: 1 }]], "phrase", "cm").some((k) => k.name === "Eb") && K.readings([[{ midi: 63, quarters: 1 }]], "phrase", "B").some((k) => k.name === "D#" || k.name === "d#m"));
  const c345 = C.chorale(m345, 1), ends = C.closes(c345, 5), rel = ends.filter((x) => x.relative), inC = C.chorale({ ...m345, home: "C" }, 1);
  is(`a chorale in minor can end in its relative major, with little weight: ${rel.map((x) => x.id).join(", ")}`, rel.some((x) => x.id === "C V I") && Math.abs(rel.reduce((s, x) => s + x.share, 0) - C.RELATIVE) < 1e-9 && !ends[0].relative && !C.closes(c345, 0).some((x) => x.relative));
  is("…and read in the relative major, it closes there first", C.closes(inC, 5)[0].id === "C V I" && !C.closes(inC, 5).some((x) => x.relative));

  // the same motives in voices that come from elsewhere (cac figuration's other manner): a phrase of a chorale, given as any piece is
  {
    const m = ms.find((x) => x.id === "chorale-110"), c = C.chorale({ ...m, phrases: m.phrases.slice(0, 1) }, 1), pl = C.plan(c, {}, null), x = C.compose(BH, c, pl, { seeds: pl.map(() => 1) }), Q = x.piece;
    const kind = (ch) => Object.keys(KIND_INTERVALS).find((k) => KIND_INTERVALS[k].join() === ch.pcs.map((p) => (p - ch.pcs[0] + 12) % 12).join());
    const voices = x.lines.slice(0, 4).map((l) => l.filter((n) => n.midi != null).map((n) => ({ at: n.at / 2, len: n.len / 2, midi: n.midi })));
    const r = G.ready({ key: Q.key.name, keys: Q.keys.map((k) => k.name), chords: x.ids.map((i) => { const ch = Q.chords.find((z) => z.id === i); return { root: ch.pcs[0], kind: kind(ch) }; }), still: Q.T - Q.last, voices }, KIND_INTERVALS, 4, null);
    const ids = (s) => JSON.stringify(s.map((fs) => fs.map((f) => f.id).sort())), stock = M.stock(r.piece, r, undefined, undefined, true);
    is("voices given from elsewhere: each beat can have the same figures as here", ids(stock) === ids(M.stock(Q, x, undefined, undefined, true)) && stock.flat().length > 100);
    const y = G.moved(r, { stock, seed: 1, asks: { 3: { 1: "holds", 2: "holds", 3: "moves" } } }), at3 = y.filling[3], again = G.moved(r, { stock, seed: 1 }), twice = G.moved(r, { stock, seed: 1 });
    is("…a voice is asked to move, and the others to hold, on a beat", !y.missed.length && [at3, at3.with].filter(Boolean).every((f) => f.voice === 3) && at3.id !== "none", at3.id);
    is("…the same seed, the same drawing", JSON.stringify(again.lines) === JSON.stringify(twice.lines));
  }

  // from any melody to its prelude, all the steps together (cac prelude): the same as asking them one after another, as the page does
  {
    const m = ms.find((x) => x.id === "chorale-110"), two = { ...m, phrases: m.phrases.slice(0, 2) }, c = C.chorale(two, 1), pl = C.plan(c, {}, null), r0 = C.compose(BH, c, pl, { seeds: pl.map(() => 1), style: "preludes", pins: {}, bass: {}, leans: {}, numbers: {} });
    const r1 = U.onto(r0, 4, null), Q = r0.piece, made = F.usual(Q, r1, true, 4), r = N.nuanced(Q, F.led(Q, r1, made, { amount: "bach", graces: true, seed: 1 }), { amount: "bach", pins: {}, seed: 1 }), stock = M.stock(Q, r, undefined, undefined, true);
    const how = { manner: "varied", motives: Q.motives.map((_, i) => i).slice(0, C.USED), links: C.LINKS, graces: "bach", passing: "bach", home: true, stock }, x = M.filled(r, M.draw(M.world(Q, r, {}, { ...how, counter: M.counters(Q, stock, how, r)[0]?.id }), H.random(1)));
    const notes = [], ends = []; let at = 0; for (const ph of two.phrases) { for (const n of ph.sung) { notes.push({ at, len: n.quarters, midi: n.midi }); at += n.quarters; } ends.push(at); }
    const asked = { notes, ends, key: m.home, beats: m.beats, upbeat: two.phrases[0].upbeat }, store = {}, y = Whole.prelude(store, asked), plain = (ls) => JSON.stringify(ls.slice(0, 4).map((l) => l.filter((n) => n.midi != null).map((n) => [n.at / 2, n.len / 2, n.midi].map((v) => +v.toFixed(6)))));
    is("a melody given by its notes has the prelude that the page gives", !y.why && plain(y.voices.map((l) => l.map((n) => ({ at: 2 * n.at, len: 2 * n.len, midi: n.midi })))) === plain(x.lines) && y.figures.map((f) => f.id).join() === made.map((f) => f.id).join(), y.why);
    const had = store.stock.got, z = Whole.prelude(store, { ...asked, draw: 2 });
    is("…another drawing does not find again what each beat can have", store.stock.got === had && JSON.stringify(z.voices) !== JSON.stringify(y.voices) && z.ids.join() === y.ids.join());
    is("…and where it can not be, it says why", /shorter than an eighth/.test(Whole.prelude({}, { ...asked, notes: [{ at: 0, len: 0.25, midi: 60 }, ...notes.slice(1)].map((n, i) => (i === 1 ? { ...n, at: 0.25, len: n.at + n.len - 0.25 } : n)) }).why));
  }

  let good = 0, voiced = 0, tried = 0;
  for (const m of ms.filter((_, i) => i % 6 === 0)) for (const len of [1, 2]) { const k = C.chorale(m, len), pl = C.plan(k, {}, 1), x = C.compose(BH, k, pl, { seeds: pl.map(() => 2) }); tried++; if (right(k, pl, x)) good++; if (x.setting?.voices) voiced++; }
  is(`other chorales, a note a quarter or a half note, with plans that are drawn: ${good} of ${tried} as their plan says`, good === tried);
  notes.push(`${voiced} of ${tried} with voices`);
  is("…nearly all with voices", voiced >= 0.9 * tried);
  return { results, notes };
}

// SPDX-License-Identifier: MPL-2.0
// Study 76 · continuo: the kernel's tests. In the browser (tests/kernel.html) and in Node:
//   node -e 'import("./studies/76-continuo/tests/kernel.mjs").then(async m => process.exit(m.report(await m.run())))'
import * as C from "../kairotic/realize.mjs";
import * as Ln from "../kairotic/line.mjs";
import * as Sc from "../kairotic/screen.mjs";

const json = async (rel) => {
  if (typeof window !== "undefined") return (await fetch(new URL(rel, import.meta.url))).json();
  const { readFileSync } = await import("node:fs");
  return JSON.parse(readFileSync(new URL(rel, import.meta.url), "utf8"));
};
const text = async (rel) => {
  if (typeof window !== "undefined") return (await fetch(new URL(rel, import.meta.url))).text();
  const { readFileSync } = await import("node:fs");
  return readFileSync(new URL(rel, import.meta.url), "utf8");
};

export async function run() {
  const results = [], notes = [];
  const is = (what, ok) => results.push([what, !!ok]);

  // the copies beside the kernel: @kairotic/rules' and Study 63's, as they are
  const pkg = ["rules", "tonal", "soft", "functions", "tension", "bits", "continuo"], s63 = ["under", "under-tables", "outer", "diminish", "diminution-tables"];
  const off = [];
  for (const f of pkg) if ((await text(`../kairotic/${f}.mjs`)) !== (await text(`../../../packages/rules/assets/${f}.mjs`))) off.push(f);
  for (const f of s63) if ((await text(`../kairotic/${f}.mjs`)) !== (await text(`../../63-bridges/kairotic/${f}.mjs`))) off.push(f);
  is(`the copies: ${pkg.join(", ")} as @kairotic/rules has them, ${s63.join(", ")} as Study 63 has them`, off.length === 0);

  // the figures as Bach writes them
  is("abbreviate: a 5/3 nothing, its raised 3rd an accidental alone; a 4/3 6/4/3 with its raised 6; a 4/2 6/4/2; a 6/5 as it is",
     C.abbreviate("5/3", "5/3") === "" && C.abbreviate("5/♯3", "5/3") === "♯" && C.abbreviate("♯6/4/3", "4/3") === "♯6/4/3" &&
     C.abbreviate("4/2", "4/2") === "6/4/2" && C.abbreviate("6/5", "6/5") === "6/5" && C.abbreviate("6/♮3", "6/3") === "6/♮");

  const { phrases } = await json("../../_shared/chorales/phrases.json");
  const { phrases: figures } = await json("../../_shared/chorales/figures.json");
  const held = phrases.filter(C.isHeldOut);
  is(`the phrases kept out of the tables: ${held.length}, every fifth chorale's`, held.length > 400 && held.every((p) => p.chorale % 5 === 0));
  const p = phrases.find((x) => x.id === "chor005-1");
  is("Bach's figures read from his voices, one a quarter", C.bachFigures(p).length === p.satb.length);
  const w = C.writtenFigures(phrases.find((x) => x.id === "chor003-1"), figures);
  is("... and as his continuo part has them (BCFB): Ach Gott, wie manches Herzeleid's first phrase", w && w.join(" ") === "♯  ♯6  ♯6/4/3 6/5  ♯");

  // a realization: the bass and its figures under his soprano, the voices over it
  const R = C.realize(p, { r: C.rng(76) });
  is(`realize: under ${p.title}'s first phrase a bass, its figures and its keys, and four voices — the soprano his`,
     !R.fail && R.bass.length === p.satb.length && R.figures.length === p.satb.length && R.keys.length === p.satb.length &&
     R.satb.length === p.satb.length && R.satb.every((c, t) => c[0] === p.satb[t][0] && c[3] === R.bass[t] && c[1] <= c[0] && c[2] <= c[1] + 0 && c[3] <= c[2]));
  const R2 = C.realize(p, { r: C.rng(76) });
  is("... drawn again with the same seed, the same", JSON.stringify(R2.satb) === JSON.stringify(R.satb) && JSON.stringify(R2.figures) === JSON.stringify(R.figures));
  const c = C.compare(p, R);
  is("compare: shares between 0 and 1; Bach against himself 1", [c.bass, c.bassPc, c.chords, c.inner].every((x) => x >= 0 && x <= 1) &&
     Object.values(C.compare(p, { bass: p.satb.map((x) => x[3]), satb: p.satb })).every((x) => x === 1));
  notes.push(`${p.id}: bass ${R.bass.join(" ")} · figures ${R.figures.map((f) => f || "·").join(" ")} · Bach's ${C.bachFigures(p).map((f) => f || "·").join(" ")}`);

  // a few phrases: how many realized, how near
  const r = C.rng(7), few = held.filter((x) => x.satb.length <= 10).slice(0, 8);
  const reals = few.map((x) => [x, C.realize(x, { r })]), done = reals.filter(([, x]) => x.satb);
  is(`of ${few.length} short phrases kept out, ${done.length} realized in four parts`, done.length >= few.length - 2);
  const mean = (k) => done.reduce((a, [x, y]) => a + C.compare(x, y)[k], 0) / done.length;
  notes.push(`against Bach: bass notes ${(100 * mean("bass")).toFixed(0)}%, pitch classes ${(100 * mean("bassPc")).toFixed(0)}%, chords ${(100 * mean("chords")).toFixed(0)}%, inner notes ${(100 * mean("inner")).toFixed(0)}%`);
  // a figure's accidental played: no voice a semitone off a tone the chord asks (the ♯ of a raised 3rd not taken)
  let accs = 0, offs = 0;
  for (const [, y] of done) y.chords.forEach((ch, t) => {
    const want = C.pcsOf(ch); if (!want || !/[♯♭♮]/.test(y.figures[t])) return; accs++;
    const have = y.satb[t].map((m) => ((m % 12) + 12) % 12);
    if (have.some((c) => !want.includes(c) && want.some((w) => ((w - c + 12) % 12) === 1 || ((c - w + 12) % 12) === 1))) offs++;
  });
  is(`the figures' accidentals played: of ${accs} quarters figured with one, ${offs} with a voice a semitone off the chord asked`, accs > 0 && offs <= 1);
  is("pcsOf: A major's pitch classes, E7's", String(C.pcsOf({ root: "A", kind: "" })) === "9,1,4" && String(C.pcsOf({ root: "E", kind: "7" })) === "4,8,11,2");
  // judging at two levels: Bach's own phrases, read with their eighths
  const some = phrases.filter((x) => x.chorale % 7 === 0);
  const one = some.filter((x) => C.judge(x) === null).length, two = some.filter((x) => C.judge(x, { levels: 2 }) === null).length;
  is(`judge at two levels: of ${some.length} of Bach's phrases bach-4 keeps ${one} read in quarters, ${two} read with their eighths (a dissonance or a parallel his eighths explain let through)`, two > 2 * one);
  const snd = C.soundOf({ satb: [[67, 62, 59, 43], [67, 64, 60, 48]], held: [[false, false, false, false], [true, false, false, false]] }, { unit: 1, fermata: 2 });
  is("soundOf: the soprano held over two quarters, the last a fermata", snd.filter((x) => x.voice === "soprano").length === 1 && snd.find((x) => x.voice === "soprano").dur === 3);
  // the strategies of Study 71's deck: Bach's keys at the ends, left to right, and Bach's own bass under our voices
  {
    const q = phrases.find((x) => x.id === "chor005-1"), r = C.rng(71), n = q.satb.length;
    const e = C.realize(q, { r, ends: "bach" }), l = C.realize(q, { r, ends: "bach", lookahead: false }), b = C.realizeOnBach(q, { r });
    is(`realize's ends "bach": the first and last quarters in Bach's local keys (${q.keys[0]}, ${q.keys[n - 1]}); lookahead false, left to right, the same ends`,
       e.satb && e.keys[0] === q.keys[0] && e.keys[n - 1] === q.keys[n - 1] && l.satb && l.keys[0] === q.keys[0] && l.keys[n - 1] === q.keys[n - 1]);
    is("realizeOnBach: Bach's soprano and bass, his keys, our inner voices between them",
       b.satb && b.satb.every((c, t) => c[0] === q.satb[t][0] && c[3] === q.satb[t][3] && c[0] >= c[1] && c[1] >= c[2] && c[2] >= c[3]) && b.keys.join() === q.keys.join());
  }
  // the judge of lines (line.mjs): Bach's own lines cost a few bits a note; the best of two draws is one of them, costed
  {
    const q = phrases.find((x) => x.id === "chor005-1"), n = q.satb.length;
    const ev = Ln.lineEvents(q.lines.alto, n), bb = Ln.lineBits({ alto: q.lines.alto, tenor: q.lines.tenor, bass: q.lines.bass }, n);
    is(`lineEvents: the alto's moves as "interval|length|beat" (${ev.slice(0, 2).join(", ")}); lineBits: Bach's lines ${bb.bits.toFixed(2)} bits a note`,
       ev.length === q.lines.alto.filter(([on]) => on < n).length - 1 && ev.every((e) => /^-?\d+\|[eql]\|(on|off)$/.test(e)) && bb.bits > 1 && bb.bits < 6);
    const r = C.rng(5), make = (rr) => { const x = C.realize(q, { r: rr, ends: "bach" }); return x.satb ? { ...x, lines: C.eighthsOf(q, x, { r: rr }).lines } : x; };
    const b = C.bestOf(q, make, { draws: 2, r });
    is("bestOf: of two draws with their eighths, the one whose lines cost the fewest bits", b.satb && b.drawn >= 1 && Number.isFinite(b.bits) && Math.abs(b.bits - Ln.lineBits(b.lines, n).bits) < 1e-9);
    // (eighthsOf picks among draws of the eighths over the same quarters: over a few phrases, likelier Bach's than one draw)
    const qs = phrases.filter((x) => x.lines && C.isHeldOut(x) && x.meter !== "3/4" && x.satb.length <= 9).slice(0, 6);
    let one = 0, eight = 0, k = 0;
    for (const p of qs) {
      const rr = C.rng(11), x = C.realize(p, { r: rr });
      if (!x.satb) continue;
      const V = { voices: ["alto", "tenor", "bass"] }, m = p.satb.length;
      one += Ln.lineBits(C.eighthsOf(p, x, { r: C.rng(3), draws: 1 }).lines, m, V).bits;
      eight += Ln.lineBits(C.eighthsOf(p, x, { r: C.rng(3) }).lines, m, V).bits; k++;
    }
    is(`eighthsOf: the best of ${C.EIGHTHS_DRAWS} draws of the eighths by the judge of lines, as many as Bach's — ${(eight / k).toFixed(2)} bits a note against one draw's ${(one / k).toFixed(2)} (${k} phrases)`,
       k >= 3 && eight < one && C.BACH_EIGHTHS_RATE.bass > 0.25);
    // (the screen: Bach's measures against one draw of ours, a pair model fitted on some phrases and asked of the others)
    const cut = (p) => { const n = p.satb.length; return Object.fromEntries(Object.entries(p.lines).map(([v, L]) => [v, L.filter(([on]) => on < n - 1e-6).map(([on, mm, d]) => [on, mm, Math.min(d, n - on)])])); };
    const sp = phrases.filter((x) => x.lines && C.isHeldOut(x) && x.meter !== "3/4" && x.satb.length <= 9).slice(0, 16), D = [];
    sp.forEach((p, i) => { const x = C.realize(p, { r: C.rng(40 + i) }); if (!x.satb) return; const e = C.eighthsOf(p, x, { r: C.rng(50 + i) });
      D.push({ b: Sc.measuresOf({ satb: p.satb, lines: cut(p), key: p.key }), o: Sc.measuresOf({ satb: x.satb, lines: e.lines, key: p.key }) }); });
    const half = Math.floor(D.length / 2), mdl = Sc.fitScreen(D.slice(0, half).map((d) => d.b.map((v, j) => v - d.o[j])), { lambda: 10 });
    const ok = D.slice(half).filter((d) => Sc.screenP(mdl, d.b, d.o) > 0.5).length;
    const tg = C.togetherOf({ soprano: [[0, 72, 1], [1, 74, 0.5], [1.5, 76, 0.5]], alto: [[0, 64, 1], [1, 65, 0.5], [1.5, 67, 0.5]], tenor: [[0, 55, 2]], bass: [[0, 48, 1], [1, 53, 0.5], [1.5, 52, 0.5]] }, 2);
    is(`screen: ${Sc.MEASURES.length} measures a phrase; fitted on ${half} pairs, a probability for each of ${D.length - half} others (it tells Bach's in ${ok} — too few to judge by); togetherOf counts the soprano and alto rising in 3rds (1) and the bass falling against them (2)`,
       D[0].b.length === Sc.MEASURES.length && D.every((d) => d.b.every(Number.isFinite) && d.o.every(Number.isFinite)) && D.slice(half).every((d) => { const q = Sc.screenP(mdl, d.b, d.o); return q > 0 && q < 1; }) && tg.parallel === 1 && tg.contrary === 2);
  }

  // the eighths read at the eighth: in C minor the alto's A♭ going up to B♭, the tenor's F a 4th over the bass passing
  {
    const f = C.eighthFaults({ soprano: [[0, 72, 2]], alto: [[0, 67, 0.5], [0.5, 68, 0.5], [1, 70, 1]], tenor: [[0, 55, 0.5], [0.5, 53, 0.5], [1, 51, 1]], bass: [[0, 48, 2]] }, ["C minor", "C minor"], 2);
    is("eighthFaults: in C minor A♭ up to B♭ breaks the melodic minor; F a 4th over the bass, passing, is dissonant with it but by step",
       f.eighths === 2 && f.minor.length === 1 && f.minor[0].voice === "alto" && f.unprepared === 0 && f.bass === 1);
  }
  // the generator's first value (#353): over seeds 0–999, uniform (each tenth 70–130 of 1000) and unrelated from one seed
  // to the next (it rises about half the time) — a per-phrase seed, rng(seed + i), no longer opens every phrase alike
  { const first = Array.from({ length: 1000 }, (_, s) => C.rng(s)()), tenths = Array(10).fill(0); first.forEach((v) => tenths[Math.floor(v * 10)]++);
    const rises = first.slice(1).filter((v, s) => v > first[s]).length;
    is(`rng: the first value over seeds 0–999 uniform (tenths ${tenths.join(" ")}), rising from one seed to the next ${rises} times of 999`, tenths.every((c) => c >= 70 && c <= 130) && rises > 420 && rises < 580); }
  return { results, notes };
}

export function report({ results, notes }) {
  const bad = results.filter((r) => !r[1]);
  console.log(`${results.length - bad.length} / ${results.length} passed`);
  for (const [w, ok] of results) if (!ok) console.log("  FAIL " + w);
  for (const s of notes) console.log("  · " + s);
  return bad.length;
}

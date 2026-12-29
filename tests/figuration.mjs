// SPDX-License-Identifier: MPL-2.0
// @kairotic/cac · figuration.mjs, in Node: the notes between the principal ones, over voices as the cac boxes write
// them (discussion #323; the box, cac figuration, in tests/cac.mjs). Needs squint-cljs, as the engine's studies do:
//   npm install --no-save squint-cljs@0.16.220
//   node tests/figuration.mjs
import K, { LEVELS, SHARINGS, plainFigure, chordOver } from "../packages/cac/assets/figuration.mjs";
import aside from "../packages/cac/assets/aside.mjs";

let failed = 0;
const is = (label, ok, detail = "") => { if (!ok) failed++; console.log(`${ok ? "✓" : "✗"} ${label}${ok ? "" : " — " + detail}`); };
const STEP = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };
const midi = (p) => STEP[p[0]] + (p.includes("#") ? 1 : 0) - (p.slice(1).includes("b") ? 1 : 0) + 12 * (Number(p.at(-1)) + 1);
// "c4 b3:6 g2:5/3/2" → notes: a name, :a figure, /beats at the end (1); "-" a rest
const voice = (name, s) => { let t = 0; return { name, notes: s.split(" ").flatMap((x) => { const [head, dur] = x.split("*"), [p, fig] = head.split(":"), d = Number(dur || 1), at = t; t += d; return p === "-" ? [] : [{ t: at, dur: d, midi: midi(p), name: p, ...(fig ? { fig } : {}) }]; }) }; };
const spec = (key, vs, more = {}) => ({ key, voices: Object.entries(vs).map(([n, s]) => voice(n.replace(/_/g, " "), s)), level: 2, ...more });

// Twinkle: a continuo as cac partimento writes it, and cac inner's four voices over the same bass
const BASS = "c4:5/3 a3:7 g3:5/3 e3:6/3 f3:5/3 d3:7 g2:5/3*2", TUNE = "c5 c5 g5 g5 a5 a5 g5*2";
const continuo = spec("C major", { melody: TUNE, right_hand_1: "g4 g4 b4 g4 f4*2 g4*2", right_hand_2: "e4 c4 d4 c4 a3 c4 b3*2", bass: BASS }, { hold: ["melody"] });
const chorale = spec("C major", { soprano: TUNE, alto: "g4*2 b4 c5*3 b4*2", tenor: "e4 c4 d4 g4 f4*2 d4*2", bass: BASS }, { hold: ["soprano"] });
const three = spec("C major", { soprano: "c5 d5 f5 g5 b4 c5 f5 e5", alto: "e4 g4 c5 b4 g4*2 b4 c5", bass: "c4:(5)/3 b3:6/3 a3:6/3 g3:(5)/3 f3:4/2 e3:6/3 d3:6/3 c3:(5)/3" });
const two = spec("C major", { soprano: TUNE, bass: BASS }, { hold: ["soprano"] });
const all = { continuo, chorale, three, two };

// the notes written, back to the principal ones: what is added taken away, each principal note as long as it was
const principal = (r) => r.voices.map((v) => v.notes.reduce((a, n) => { n.first ? a.push({ t: n.t, dur: n.dur, midi: n.midi }) : (a.at(-1).dur = n.t + n.dur - a.at(-1).t); return a; }, []));
const given = (s) => s.voices.map((v) => v.notes.map(({ t, dur, midi }) => ({ t, dur, midi })));
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

for (const [name, s] of Object.entries(all)) {
  const rs = LEVELS.map(({ level }) => K.figure({ ...s, level }));
  is(`${name}: at every level the principal notes stay, each as long as it was`, rs.every((r) => same(principal(r), given(s))), JSON.stringify(principal(rs[2])));
  is("... level 0 adds nothing, and each level moves as much as the one before or more", rs[0].voices.every((v) => v.notes.every((n) => n.first)) && rs.every((r, i) => !i || r.moving >= rs[i - 1].moving), JSON.stringify(rs.map((r) => r.moving)));
  is("... no warnings: what the engine writes it does not have to excuse", rs.every((r) => !r.warnings.length), JSON.stringify(rs.map((r) => r.warnings)));
  is("... each note added says its figure and its name; the last note is not moved", rs.every((r) => r.voices.every((v) => v.notes.every((n) => (n.first || !n.name) ? !n.added : n.added && midi(n.name) === n.midi && n.t < r.still))), JSON.stringify(rs[5].voices));
  is("... the levels' rows say the same as each level", same(K.levels(s).map((l) => l.moving), rs.map((r) => r.moving)));
}
const who = (r, v) => r.who[r.names.indexOf(v)];
{
  const r = K.figure({ ...continuo, level: 4 });
  is("a voice held does not move, and the others do", who(r, "melody").every((x) => !x) && who(r, "bass").some((x) => x));
  is("... let go, it may", who(K.figure({ ...continuo, hold: [], level: 5 }), "melody").some((x) => x) || who(K.figure({ ...continuo, hold: [], sharing: "melody", level: 5 }), "melody").some((x) => x));
  const f = K.figure({ ...continuo, level: 0, fixed: { "bass:3": "moves", "bass:0": "moves" } });
  is("a cell fixed to move moves, at any level, and nothing else does", same(who(f, "bass"), [true, false, false, true, false, false, false]) && !who(f, "right hand 1").some((x) => x), JSON.stringify(f.who));
  const h = K.figure({ ...continuo, level: 5, fixed: { "bass:0": "holds" } });
  is("... and one fixed to hold holds", !who(h, "bass")[0]);
  const bars = K.figure({ ...continuo, level: [0, 4] });
  is("a level a measure: the first still, the second not", r.names.every((_, k) => bars.who[k].slice(0, 4).every((x) => !x)) && bars.who.some((w) => w.slice(4).some((x) => x)), JSON.stringify(bars.who));
  const kept = Object.fromEntries(r.names.flatMap((v, k) => [0, 1, 2, 3].map((u) => [`${v}:${u}`, r.chosen[k][u]]))), k0 = K.figure({ ...continuo, level: 0, fixed: kept });
  is("a measure kept by its figures is the same at another level", r.names.every((_, k) => same(k0.chosen[k].slice(0, 4), r.chosen[k].slice(0, 4))) && !k0.who.some((w) => w.slice(4).some((x) => x)));
  is("the sharings are said by name; the inner voices' leaves the bass still", SHARINGS.length === 6 && K.figure({ ...continuo, sharing: "inner" }).who.at(-1).every((x) => !x), JSON.stringify(K.figure({ ...continuo, sharing: "inner" }).who));
}
{
  const c = K.choices(continuo, "bass", 1), no = c.rows.filter((x) => x.no), yes = c.rows.filter((x) => !x.no);
  is("a cell's figures: what can be played first, by cost, then what a rule refuses, with why", yes.length > 2 && no.length > 2 && c.rows.indexOf(no[0]) === yes.length && yes.every((x, i) => !i || x.cost >= yes[i - 1].cost) && no.every((x) => x.no.length > 5));
  is("... the voices named as the tree names them", no.some((x) => /right hand \d/.test(x.no)) && !no.some((x) => /\b(alto|tenor|soprano)\b/.test(x.no)), JSON.stringify(no.map((x) => x.no)));
  is("... what it plays now among them, its rate counted", c.rows.some((x) => x.id === c.now) && c.rate > 0 && c.rate < 1);
  const alone = no.find((x) => /dissonant/.test(x.no)), beside = no.find((x) => /parallel/.test(x.no)), fix = (x) => K.figure({ ...continuo, fixed: { "bass:1": x.id } });
  is("one refused can be fixed too: it is played, and warned of", fix(alone).chosen.at(-1)[1] === alone.id && fix(alone).warnings.some((w) => /dissonant/.test(w.why)), JSON.stringify(fix(alone).warnings));
  is("... or, refused only beside what the others play, the others make way", fix(beside).chosen.at(-1)[1] === beside.id && !fix(beside).warnings.length, JSON.stringify(fix(beside).warnings));
  is("a voice or a quarter there is not: nothing", K.choices(continuo, "oboe", 1) === null && K.choices(continuo, "bass", 40) === null);
}
{
  const eighths = spec("C major", { soprano: "c5*0.5 d5*0.5 e5 - g5 e5*2", bass: "c3:5/3 c4:6/3 g3:5/3 g2:5/3 c3:5/3*2" }, { level: 5, hold: [] });
  // (c4:6/3 is A minor's: the engine is told, and does not mind)
  const r = K.figure(eighths);
  is("the notes a voice already has between units stay, and a silence stays silent", same(principal(r)[0], given(eighths)[0]) && r.given[0][0] && r.given[0][2], JSON.stringify(r.voices[0]));
  const short = spec("C major", { soprano: "c5*0.5 -*0.5 e5 g5 c5", bass: "c3:5/3 c4:5/3 g3:5/3 c3:5/3" }, { level: 5, hold: [] });
  is("... and a silence inside one too", same(principal(K.figure(short))[0], given(short)[0]) && K.figure(short).given[0][0]);
  const says = (s) => { try { K.figure(s); return ""; } catch (e) { return e.message; } };
  is("a bass without figures: said, no chord made up", /the bass has no figures/.test(says(spec("C major", { soprano: "c5 d5", bass: "c3 g3" }))));
  is("... a note without one: which", /g3 at beat 2 has no figure/.test(says(spec("C major", { soprano: "c5 d5", bass: "c3:5/3 g3" }))), says(spec("C major", { soprano: "c5 d5", bass: "c3:5/3 g3" })));
  is("one voice, or five: said", /two voices/.test(says(spec("C major", { bass: "c3:5/3 g3:5/3" }))) && /four at most/.test(says(spec("C major", { a: "c5 d5", b: "c5 d5", c: "c5 d5", d: "c5 d5", e: "c3:5/3 g3:5/3" }))));
  const half = spec("C major", { soprano: "c5*2 e5*2 d5*2 c5*2", bass: "c3:5/3*2 a3:5/3*2 g3:5/3*2 c3:5/3*2" }, { unit: 2, hold: ["soprano"] });
  is("a chord a half ([:unit 2]): its figures in quarters", K.figure({ ...half, level: 4 }).n === 4 && K.figure({ ...half, level: 4 }).voices[1].notes.some((x) => x.added && x.t % 2 === 1), JSON.stringify(K.figure({ ...half, level: 4 }).voices[1]));
}
is("a figure read however it is written", same(["(5)/3", "6", "6/5/3", "4/3", "6/4/2", "#6", "7/#3", "5/4", "3", "9/7"].map(plainFigure), ["5/3", "6/3", "6/5", "6/4/3", "4/2", "6/3", "7", "5/4", "5/3", "7"]), JSON.stringify(["(5)/3", "6", "6/5/3", "4/3", "6/4/2", "#6", "7/#3", "5/4", "3", "9/7"].map(plainFigure)));
{
  const C = { tonic: "C", mode: "major" }, a = { tonic: "A", mode: "minor" };
  is("the chord it asks: the key's, minor's dominant with its leading tone, or the one the voices sound",
     same([chordOver(2, "7", [], C), chordOver(4, "5/3", [], a), chordOver(2, "7", [6], C)].map((x) => x.root + x.kind), ["Dm7", "E", "D7"]), JSON.stringify([chordOver(2, "7", [], C), chordOver(4, "5/3", [], a), chordOver(2, "7", [6], C)]));
}
// by motives (Study 97's engine): the same promises, and the melody's own motives
for (const [name, s] of Object.entries(all)) {
  const by = (more) => K.figure({ ...s, manner: "motive", hold: [s.voices[0].name], ...more }), r = await by({}), r2 = await by({ seed: 2 }), run = await by({ kind: "running" });
  is(`${name}, by motives: the principal notes stay, each as long as it was, and struck on its beat`, [r, r2, run].every((x) => same(principal(x), given(s))), JSON.stringify(principal(r)));
  is("... the melody does not move, some voice under it does, and none after the last chord", [r, r2, run].every((x) => !x.who[0].some(Boolean) && x.who.slice(1).some((w) => w.some(Boolean)) && x.who.every((w) => w.every((y, i) => !y || i < x.still))));
  is("... each note added says its motive and its name", r.voices.every((v) => v.notes.every((n) => (n.added ? /^motive \d|^the countermotive$|^a free link$/.test(n.added) && midi(n.name) === n.midi : n.first || !n.name))), JSON.stringify(r.voices.at(-1)));
  // (between them: two voices of a link share the sixteenths)
  const full = (x, i) => [0, 0.25, 0.5, 0.75].every((d) => x.voices.some((v) => v.notes.some((n) => Math.abs(n.t - i - d) < 1e-6)));
  is("... the same with the same seed; where that is asked, a beat that moves goes all in sixteenths", same((await by({})).voices, r.voices) && run.sets.every((m, i) => !m || full(run, i)), JSON.stringify(run.sets));
}
{
  const s = { ...chorale, manner: "motive", voices: [voice("soprano", "c5 d5 e5 g5 a5 a5 g5*2"), ...chorale.voices.slice(1)] }, r = await K.figure(s), used = r.motives.map((m) => m.used), one = await K.figure({ ...s, motives: [1] });
  is("the melody's motives, by its notes; one alone is all that is said, but for the links", used.some(Boolean) && r.motives.every((m) => m.notes.length === 5 && m.times > 0) && one.motives.every((m, i) => m.used === (i === 1) && (i === 1 || !m.per.some(Boolean))), JSON.stringify(one.motives));
  const c = await K.choices(s, "bass", 1), pick = c.rows.find((x) => !x.rhythm.startsWith("-") && x.id !== c.now), f = await K.figure({ ...s, hold: ["soprano", "tenor"], fixed: { "bass:1": pick.id, "bass:0": "holds", "alto:1": "holds" } });
  is("a cell's figures by their share; one fixed is played, and a voice held holds", c.rows.length > 5 && f.chosen[3][1] === pick.id && !f.who[3][0] && !f.who[2].some(Boolean) && !f.who[1][1] && !f.warnings.length, JSON.stringify([pick, f.chosen[3], f.warnings]));
  const no = await K.figure({ ...s, hold: ["alto", "tenor"], fixed: { "bass:1": "3:xxxx:9 9 9 9" } });
  is("... what can not be done is said, and the rest goes on", no.warnings.some((w) => w.rule === "asked" && w.unit === 1 && /bass/.test(w.why)) && no.who[3].some(Boolean), JSON.stringify(no.warnings));
  // Vater unser, bars 1 and 2 as cac bass and cac inner write them: d f a♮ c in C minor, its accidental in the figure
  const vater = (fig, key) => { const v = spec("C minor", { soprano: "g4 g4 eb4 f4 g4 eb4 d4 c4", alto: "c4 b3 c4*2 d4 c4 d4 g3", tenor: "eb3 g3*2 f3*2 eb3 f3 eb3", bass: `c3:5/3 eb3:5/3 c3:5/3 d3:${fig} b2:6/5/3 c3:(5)/3 b2:5/3 c3:5/3` }, { hold: ["soprano"] });
    if (key) v.voices[3].notes[3].key = key; return v; };
  const added = async (s, more) => { const out = new Set(); for (const x of more) for (const v of (await K.figure({ ...s, ...x })).voices) for (const n of v.notes) if (n.added && n.t > 3 && n.t < 4) out.add(n.name.slice(0, -1)); return out; };
  const motives = Array.from({ length: 40 }, (_, i) => ({ manner: "motive", seed: i + 1 })), levels = [1, 2, 3, 4, 5].flatMap((level) => ["chorales", "unbroken", "in-turn", "in-pairs", "inner", "melody"].map((sharing) => ({ level, sharing })));
  const home = await added(vater("7/♮5"), motives), free = await added(vater("7/♮5"), levels), gone = await added(vater("7", "C major"), motives);
  is("a chord with a note from outside the key: what is added keeps the key the bass says, but for that note", home.has("eb") && ![home, free].some((x) => x.has("e") || x.has("ab")), `${[...home].join(" ")} | ${[...free].join(" ")}`);
  const names = async (x) => (await K.figure({ ...vater("7/♮5"), ...x })).voices.flatMap((v) => v.notes.filter((n) => n.added).map((n) => n.name));
  is("... and a voice's b natural over e flat, no accidental in the bass, leaves no key: nothing is written in sharps", !(await Promise.all(motives.slice(0, 12).concat(levels.slice(6, 12)).map(names))).flat().some((x) => x.includes("#")));
  is("... a key of its own is the bass's to say: its figures take it", gone.has("e") && !gone.has("eb"), [...gone].join(" "));
  // a melody with eighths keeps them, and its motives have them; what only a second voice says is the countermotive, of no motive's row
  const eighths = { ...s, voices: [voice("soprano", "c5 d5 e5*0.5 f5*0.5 g5 a5 a5 g5*2"), ...s.voices.slice(1)] }, e = await K.figure(eighths);
  is("the melody's eighths stay, and are in the motives", same(e.voices[0].notes.map((n) => [n.t, n.dur, n.midi]), eighths.voices[0].notes.map((n) => [n.t, n.dur, n.midi])) && e.motives.some((m) => m.notes.join(" ").includes("e5 f5 g5")), JSON.stringify(e.motives));
  const many = await Promise.all([1, 2, 3, 4, 5, 6].map((seed) => K.figure({ ...s, seed })));
  is("the countermotive is told apart: a motive left out is said nowhere", many.some((x) => x.counter.some(Boolean)) && many.every((x) => x.motives.every((m) => m.used || !m.per.some(Boolean))) && many.every((x) => x.counter.some(Boolean) === x.voices.some((v) => v.notes.some((n) => n.added === "the countermotive"))), JSON.stringify(many.map((x) => x.counter)));
  const flat = await K.figure({ ...spec("C major", { soprano: "c5 c5 c5 c5", bass: "c3:5/3 c3:5/3 c3:5/3 c3:5/3" }), manner: "motive" });
  is("a melody without a motive: said, and nothing moves", flat.warnings.some((w) => w.rule === "motive") && !flat.who.some((w) => w.some(Boolean)));
}
is("asked aside, without a Worker, the same answer here", same(await aside.ask("b1", "figure", [continuo], { from: "figuration.mjs" }), K.figure(continuo)));

console.log(failed ? `${failed} failed` : "all ok");
process.exit(failed ? 1 : 0);

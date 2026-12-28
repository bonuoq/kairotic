// SPDX-License-Identifier: MPL-2.0
// Study 100 · gesture: the tests of the ear, the names, the roles and a whole performance, on the stand-in pianist. In the
// browser (tests/kernel.html) and in Node:
//   node -e 'import("./studies/100-gesture/tests/kernel.mjs").then(async m => process.exit(m.report(await m.run())))'
import { loadEdn } from "../../75-voice/kairotic/edn.mjs";
import * as P from "../../83-plan/kairotic/plan.mjs";
import { rng } from "../../80-answer/kairotic/choose.mjs";
import { ear } from "../kairotic/ear.mjs";
import { gestures, traits, known, check, cut, ranges } from "../kairotic/gesture.mjs";
import * as L from "../kairotic/listen.mjs";
import * as X from "../kairotic/electronics.mjs";
import { gestureOf } from "../kairotic/standin.mjs";

const SR = 24000, J = JSON.stringify;
const join = (...xs) => { const out = new Float32Array(xs.reduce((a, x) => a + x.length, 0)); let i = 0; for (const x of xs) { out.set(x, i); i += x.length; } return out; };
const rest = (s) => new Float32Array(Math.round(s * SR));
const one = (o) => gestureOf(null, SR, null, o);
function hear(samples) {
  const G = gestures(), out = [];
  for (const f of ear(SR).push(join(rest(0.3), samples, rest(0.5)))) for (const e of G.push(f)) if (e.kind === "ends") out.push(e.gesture);
  return out;
}

export async function run() {
  const results = [], notes = [], is = (what, ok) => results.push([what, !!ok]);
  const file = (n) => loadEdn(new URL(`../kairotic/${n}.edn`, import.meta.url));
  const [signs, roles, piece] = await Promise.all(["signs", "roles", "piece"].map(file));

  // ── the ear ──
  {
    const fs = ear(SR).push(one({ notes: [{ at: 0.2, midi: 69, vel: 0.6, held: 1.5 }], seconds: 2 }));
    const at = (t) => fs.reduce((a, f) => (Math.abs(f.t - t) < Math.abs(a.t - t) ? f : a));
    is(`a frame every ${512 / SR * 1000 | 0} ms (${fs.length} in 2 s)`, fs.length === Math.floor(2 * SR / 512));
    is(`silence before the note (${at(0.1).db} dB), and its attack is new sound (${Math.max(...fs.filter((f) => f.t < 0.3).map((f) => f.flux)).toFixed(2)})`, at(0.1).db < -100 && fs.some((f) => f.t > 0.19 && f.t < 0.28 && f.flux > 0.5));
    is(`the middle of an A4's sound is a little over 69, and it is all one note (${at(0.8).height.toFixed(1)}, ${at(0.8).one.toFixed(3)})`, Math.abs(at(0.8).height - 72) < 5 && at(0.8).one > 0.97);
    const c = ear(SR).push(one({ notes: Array.from({ length: 9 }, (_, i) => ({ at: 0.2, midi: 55 + i, vel: 0.6, held: 1.5 })), seconds: 2 }));
    const f = c[Math.floor(0.8 * SR / 512)];
    is(`nine keys side by side are not one note (${f.one.toFixed(3)}), and do not keep being new (${f.flux.toFixed(3)})`, f.one < 0.8 && f.flux < 0.1);
    const whole = one({ notes: [{ at: 0, midi: 60, vel: 0.5, held: 0.5 }] }), A = ear(SR).push(whole), B = ear(SR), parts = [];
    for (let i = 0; i < whole.length; i += 333) parts.push(...B.push(whole.subarray(i, i + 333)));
    is("samples in pieces of any size: the same frames", J(A) === J(parts));
  }

  // ── gestures cut, and their traits ──
  {
    const two = hear(join(one({ notes: [{ at: 0, midi: 60, vel: 0.7, held: 0.1 }] }), one({ notes: [{ at: 0, midi: 72, vel: 0.3, held: 1 }] })));
    is(`two notes with silence between: two gestures (${two.length})`, two.length === 2);
    const [a, b] = two.map(traits);
    is(`the first shorter and louder (${a.length} s ${a.loud} dB; ${b.length} s ${b.loud} dB)`, a.length < 0.5 && b.length > 0.9 && a.loud > b.loud + 6);
    const over = hear(one({ notes: [{ at: 0, midi: 40, vel: 0.5, held: 3 }, { at: 1, midi: 76, vel: 0.9, held: 1 }] }));
    is(`a note struck while another still sounds begins a gesture of its own (${over.length})`, over.length === 2);
    const white = [60, 62, 64, 65, 67, 69, 71, 72, 74, 76, 77, 79, 81, 83, 84], run_ = (ks) => traits(hear(one({ notes: ks.map((midi, i) => ({ at: i * 0.07, midi, vel: 0.5, held: 0.07 })) }))[0]);
    const up = run_(white), down = run_([...white].reverse());
    is(`a glissando is one gesture that goes up, or down (${up.up}, ${down.up} semitones)`, up.up > 8 && down.up < -8);
    const g = hear(one({ notes: [{ at: 0, midi: 60, vel: 0.7, held: 2 }] }))[0];
    is("cut after half a second: what could be known of it then", Math.abs(traits(cut(g, 0.5)).length - 0.5) < 0.01 && cut(g, 9) === g);
  }

  // ── the names ──
  const R = rng(5), sounding = Object.keys(signs).filter((s) => signs[s].takes), takes = [], others = [];
  for (const s of sounding) for (let i = 0; i < 9; i++) { const g = hear(gestureOf(s, SR, R)); if (g[0]) (i < 5 ? takes : others).push({ sign: s, gesture: g[0] }); }
  {
    const K = known(signs, takes), named = others.map((k) => [k.sign, K.name(k.gesture)]), right = named.filter(([s, n]) => n.sign === s).length;
    is(`five takes of each: ${right} of ${others.length} others named right`, right >= 0.8 * others.length);
    is(`the name comes with its why (${named[0][1].why})`, named.every(([, n]) => n.why.length > 10) && J(named[0][1].near.map((x) => x.d)) === J(named[0][1].near.map((x) => x.d).sort((a, b) => a - b)));
    const c = check(signs, takes);
    is(`the takes named by one another: ${c.right} of ${c.of}`, c.of === takes.length && c.right >= 0.75 * c.of);
    const shy = hear(one({ notes: Array.from({ length: 8 }, (_, i) => ({ at: 0, midi: 55 + i, vel: 0.05, held: 1 })) }))[0], wild = hear(one({ notes: Array.from({ length: 8 }, (_, i) => ({ at: 0, midi: 55 + i, vel: 1, held: 1 })) }))[0];
    is(`a shy cluster and a violent one: one sign (:${K.name(shy).sign}, :${K.name(wild).sign}), ${traits(shy).loud} and ${traits(wild).loud} dB`, K.name(shy).sign === "cluster" && K.name(wild).sign === "cluster" && traits(wild).loud > traits(shy).loud + 10);
    is("no takes: no name, and it says so", known(signs, []).name(shy).sign === null && known(signs, []).name(shy).why === "no takes yet");
    const soFar = others.filter((k) => K.name(cut(k.gesture, 0.5), { soFar: 0.5 }).sign === k.sign).length;
    notes.push(`after half a second, ${soFar} of ${others.length} already have their name`);
  }

  // ── the roles ──
  const RG = ranges(takes);
  {
    is(`the roles: no problems (${X.problems(roles).join("; ")})`, X.problems(roles).length === 0);
    is("a role with a number out of 0 … 1 is told", X.problems({ x: { starts: "with", loud: [2, 0], height: [0, 1], grains: [0, 1] } }).length === 1);
    const soft = { loud: RG.loud[0], height: RG.height[1], length: 1, up: 6 }, hard = { loud: RG.loud[1], height: RG.height[0], length: 1, up: 6 };
    const [a, b] = [soft, hard].map((x) => X.response(roles.accompany, x, RG)), [c, d] = [soft, hard].map((x) => X.response(roles.contradict, x, RG));
    is(`accompany goes with you (${a.loud} → ${b.loud}), contradict against (${c.loud} → ${d.loud})`, a.loud < b.loud && c.loud > d.loud && a.height > b.height && c.height < d.height && a.slide > 0 && c.slide < 0);
    is("the points of a curve, and between them", X.curve([[0, 0], [0.5, 1], [1, 0]], 0.25) === 0.5 && X.curve([[0, 0.2], [1, 1]], 2) === 1);
  }

  // ── a performance ──
  {
    const make = (p, more) => L.performance({ piece: p, signs, roles, takes, sr: SR, seed: 3, ...more });
    is(`the piece: no problems (${L.problems(piece, signs, roles).join("; ")})`, L.problems(piece, signs, roles).length === 0);
    is("a role or a sign that does not exist is told", L.problems({ initial: "a", states: { a: { ask: ["wink"], enter: [["send", "@electronics", 0, { role: "sulk" }]] } } }, signs, roles).length === 2);
    for (const t of piece.tests) { const r = P.runTest(piece, t); is(`the piece's own test :${t.id}: ${r.paths.join(" ")}`, r.ok); }
    const play = (p, x) => { const ev = [], gr = []; for (let i = 0; i < x.length; i += 960) { const r = p.push(x.subarray(i, i + 960)); ev.push(...r.events); gr.push(...r.grains); } return { ev, gr }; };
    const cl = (vel, held = 1) => one({ notes: Array.from({ length: 8 }, (_, i) => ({ at: 0, midi: 50 + i, vel, held })) }), n = (midi, vel, held) => one({ notes: [{ at: 0, midi, vel, held }] });
    const chord = one({ notes: [36, 48, 55, 64, 71].map((midi) => ({ at: 0, midi, vel: 0.5, held: 5 })) });
    const p = make(piece);
    let r = play(p, join(rest(0.5), n(60, 0.5, 3), rest(0.5)));
    is(`alone: it listens and plays nothing; the long note ends and the piece goes on (${p.moment})`, r.gr.length === 0 && p.moment === "inside");
    r = play(p, join(chord, rest(3.6)));
    const g0 = r.ev.find((e) => e.kind === "gesture");
    is(`inside: grains while the chord sounds (${r.gr.length}), none ${(3).toFixed(0)} s after it`, r.gr.length > 10 && r.gr.every((g) => g.t < g0.t + 0.2));
    is(`three seconds of silence: against (${p.moment})`, p.moment === "against" && p.current() === "contradict");
    r = play(p, join(cl(1, 1), rest(0.5))); const wild = r.gr;
    r = play(p, join(cl(0.03, 1), rest(0.5))); const shy = r.gr, mean = (gs) => { const f = gs.filter((g) => g.t < gs[0].t + 0.4); return f.reduce((a, g) => a + g.gain, 0) / f.length; };
    is(`against: a violent cluster gets a soft voice as it is struck, a shy one a loud one (${mean(wild).toFixed(3)}, ${mean(shy).toFixed(3)})`, mean(shy) > 2 * mean(wild));
    is("the shy one came before ten seconds: still against", p.moment === "against");
    play(p, rest(8)); r = play(p, join(cl(0.03, 0.8), rest(1)));
    is(`after ten seconds it gives way: led (${p.moment}, :${p.current()})`, p.moment === "led" && p.current() === "lead" && r.ev.some((e) => e.kind === "voice" && e.role === "lead"));
    r = play(p, join(n(70, 0.5, 1), rest(13.5)));
    is(`led: it plays for its fourteen seconds (${r.gr.length} grains), and the record says where in it the player came in (${r.ev.find((e) => e.kind === "begins").into})`, r.gr.length > 80 && r.ev.find((e) => e.kind === "begins").into > 0);
    is(`it ends, and the piece goes on (${p.moment})`, p.moment === "talk");
    r = play(p, join(n(80, 0.8, 0.1), rest(2)));
    const end = r.ev.find((e) => e.kind === "gesture"), v = r.ev.find((e) => e.kind === "voice");
    is(`talk: the answer begins ${(v.t - end.gesture.end).toFixed(2)} s after the question ends, and says what it does (${v.why})`, Math.abs(v.t - end.gesture.end - roles.answer.wait) < 0.01 && r.gr.every((g) => g.t >= v.t) && r.gr.length > 1);
    p.role("contradict"); r = play(p, join(n(80, 0.1, 0.6), rest(1)));
    is(`the role changed by hand: :${p.current()} in :talk`, p.current() === "contradict" && r.ev.some((e) => e.kind === "voice" && e.role === "contradict") && !r.ev.some((e) => e.kind === "voice" && e.role === "answer"));
    p.role("lead"); r = play(p, rest(1));
    is("told to lead where the piece gives it nothing: it plays what the piece has elsewhere, and the piece does not move", r.gr.length > 1 && p.moment === "talk");
    p.role(null); is("…and the piece's again", p.current() === "answer");
    play(p, rest(4));
    is(`nobody asks: as it likes (${p.moment})`, p.moment === "free");
    const chose = []; for (let i = 0; i < 8; i++) { r = play(p, join(cl(i % 2 ? 1 : 0.1, 0.4), rest(0.6))); chose.push(...r.ev.filter((e) => /it chose/.test(e.why || "")).map((e) => e.why.match(/it chose :([\w-]+)/)[1])); }
    is(`it chooses its role after each gesture, and says why (${chose.join(" ")})`, chose.length === 8 && new Set(chose).size > 1);
    play(p, rest(5.5)); is(`last (${p.moment})`, p.moment === "last");
    play(p, join(n(48, 0.1, 2), rest(6.5))); is(`and the end (${p.moment})`, p.moment === "end");
    const rec = p.record();
    is(`the record keeps every gesture with what was played to it (${rec.log.length} rows), as data`, rec.log.filter((e) => e.kind === "gesture").length === 17 && rec.log.every((e) => !e.gesture) && J(rec).length > 1000);
    const q = make(piece), q2 = make(piece), x = join(rest(0.5), n(60, 0.5, 2), rest(0.5), chord);
    is("the same sound gives the same electronics", J(play(q, x).gr) === J(play(q2, x).gr));
    const lone = make({ ...piece, initial: "led" }), y = play(lone, rest(2));
    is("led before anything was heard: it says that it has nothing to play with", y.ev.some((e) => e.kind === "voice-mute") && y.gr.length === 0);
    const left = new Float32Array(SR), right = new Float32Array(SR); X.mix(left, right, n(60, 0.8, 1), SR, { t: 0.1, at: 0.1, dur: 0.2, rate: 1, gain: 0.5, pan: -0.8 });
    const sum = (a) => a.reduce((s, v) => s + v * v, 0);
    is("a grain is heard where it is put", sum(left) > sum(right) && sum(right) > 0 && sum(left.subarray(0, 0.09 * SR)) === 0);
  }
  return { results, notes };
}

export function report({ results, notes }) {
  for (const [w, ok] of results) console.log((ok ? "  ok   " : "  FAIL ") + w);
  for (const n of notes) console.log("  · " + n);
  const bad = results.filter((r) => !r[1]).length; console.log(`${results.length - bad} / ${results.length}`); return bad ? 1 : 0;
}

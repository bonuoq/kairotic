// SPDX-License-Identifier: MPL-2.0
// Kairotic · Study 80 · answer: what was heard (Study 78's ear) → a strategy (choose.mjs) → an engine's notes, played
// after the phrase (discussion #536, point 8). The engines here are small and stay in the scale the ear heard — hold
// the ground, echo, mirror, bring an open phrase home, the next line of a melody (with the words to sing). They are
// places for Kairotic's own engines to come in by the same door: aoidos's imitation, continuo's realize, the voice.

import * as E from "../../78-listen/kairotic/ear.mjs";
import { machine, fromStrategies } from "../../83-plan/kairotic/plan.mjs";

const r3 = (x) => Math.round(x * 1000) / 1000;
const mod = (a, n) => ((a % n) + n) % n;

/** A scale as steps you can count: deg(midi) — the nearest tone of the scale, as a step number (0 the tonic of the
 *  octave of MIDI 0, n a step an octave up), and midi(step) back. */
export function scaleOf(key, scales) {
  const pc = E.NAMES.indexOf(key.tonic), steps = scales[key.scale], n = steps.length;
  if (pc < 0 || !steps) throw new Error(`no scale for ${key.tonic} ${key.scale}`);
  return {
    pc, steps, n,
    deg(m) {
      const b = Math.round(m) - pc, o = Math.floor(b / 12), r = mod(b, 12);
      let best = 0;
      steps.forEach((s, i) => { if (Math.abs(s - r) < Math.abs(steps[best] - r)) best = i; });
      // (the octave's own tonic above counts too: 11 semitones up is nearer the next tonic than the last step)
      if (12 - r < Math.abs(steps[best] - r)) return (o + 1) * n;
      return o * n + best;
    },
    midi: (d) => pc + 12 * Math.floor(d / n) + steps[mod(d, n)],
  };
}

/** The line of a phrase, as one hears it: each onset's top note, with its time from the phrase's start. */
function lineOf(notes) {
  const t0 = notes[0].t;
  return E.onsets(notes).map((o) => ({ t: o.t - t0, dur: o.top.dur, midi: o.top.midi, vel: o.top.vel ?? 64 }));
}
const timed = (pitches, ioi, last, vel = 60) => pitches.map((m, i) => ({ t: r3(i * ioi), dur: r3(i === pitches.length - 1 ? last : ioi * 0.9), midi: m, vel }));

/** The engines: each (phrase {notes, event}, args, scale, ctx) → {notes (times from the answer's start), sing?}. */
export const ENGINES = {
  silence: () => ({ notes: [] }),

  // the tonic under the phrase's lowest note (args.octave more octaves), and its fifth, held args.length × the phrase
  ison(ph, a, S) {
    const low = ph.event.register.low, t = low - mod(low - S.pc, 12) + 12 * (a.octave ?? 0);
    const dur = r3(Math.max(1, (a.length ?? 1) * ph.event.length));
    const fifth = S.steps.includes(7) ? [t + 7] : [];
    return { notes: [t, ...fifth].map((m) => ({ t: 0, dur, midi: m, vel: 50 })) };
  },

  // the last args.notes of the line, args.octave octaves away, args.slower times slower
  echo(ph, a) {
    const line = lineOf(ph.notes).slice(-(a.notes ?? 3)), k = a.slower ?? 1, t0 = line[0].t;
    return { notes: line.map((x) => ({ t: r3((x.t - t0) * k), dur: r3(x.dur * k), midi: x.midi + 12 * (a.octave ?? 0), vel: Math.max(30, x.vel - 15) })) };
  },

  // the line upside down by steps of the scale, around its last note (args.around :first) — the same rhythm
  mirror(ph, a, S) {
    const line = lineOf(ph.notes), k = a.slower ?? 1;
    const axis = S.deg((a.around === "first" ? line[0] : line[line.length - 1]).midi);
    return { notes: line.map((x) => ({ t: r3(x.t * k), dur: r3(x.dur * k), midi: S.midi(2 * axis - S.deg(x.midi)), vel: Math.max(30, x.vel - 10) })) };
  },

  // from the phrase's last note, step by step to the nearest tonic (args.to :fifth: its fifth), held at the end
  close(ph, a, S) {
    const line = lineOf(ph.notes), from = S.deg(line[line.length - 1].midi);
    const goal = a.to === "fifth" ? S.steps.indexOf(7) : 0;
    if (goal < 0) return { notes: [] };
    const below = from - mod(from - goal, S.n), above = below + S.n;
    const to = from - below <= above - from ? below : above;        // (a tie goes down)
    const path = [];
    for (let d = from; d !== to; d += Math.sign(to - from)) path.push(d + Math.sign(to - from));
    if (!path.length) path.push(to);                                  // (already there: the goal again, held)
    const ioi = ph.event.pulse.ioi || 0.45;
    return { notes: timed(path.map(S.midi), ioi, Math.max(1, 3 * ioi)) };
  },

  // the next line of a melody of listen.edn: after the line the player played (its transposition kept), or the next
  // in turn; its words, if given, to be sung
  line(ph, a, S, ctx, listenCfg) {
    const lines = (listenCfg.melodies || {})[a.melody];
    if (!lines || !lines.length) return { notes: [] };
    const m = ph.event.match;
    const played = a.next && m && m.melody === a.melody;
    const i = played ? m.line % lines.length : (ctx.line[a.melody] ?? 0) % lines.length;
    ctx.line[a.melody] = i + 1;
    const tr = played ? m.transpose : 0, ioi = ph.event.pulse.ioi || 0.45;
    const out = { notes: timed(lines[i].map((p) => p + tr), ioi, Math.max(1.2, 3 * ioi), 64) };
    if (a.sing && a.sing[i]) out.sing = { text: a.sing[i], line: i + 1 };
    return out;
  },
};

/** A listener that answers: note(n) and at(t) as for Study 78's listener, each → the answers decided then
 *  [{t (when it begins), heard (the phrase's end), strategy, engine, why, candidates, notes, sing?}]. */
export function answerer(listenCfg, file) {
  // the strategies run as a plan (Study 83, #614): one state, never left, each strategy a transition that does
  // something; the plan's :choose is this study's chooser (choose.mjs), so the answers are the ones it always gave
  const L = E.listener(listenCfg), M = machine(fromStrategies(file)), delay = (file.chooser || {}).delay ?? 0.4;
  const heard = [], ctx = { line: {} };
  function respond(evs) {
    const ph = evs.find((e) => e.event === "ear/phrase-end");
    if (!ph) return [];
    const r = M.step(evs, ph.t), act = r.actions[0];
    if (!act) return [];
    const pick = { strategy: { id: r.taken, do: act }, candidates: r.candidates, why: act.why || "" };
    const engine = pick.strategy.do.engine, f = ENGINES[engine];
    if (!f) throw new Error(`no engine :${engine}`);
    // the phrase's notes: the event's count from its first onset
    const i0 = heard.findIndex((n) => n.t === ph.start);
    const phrase = { notes: heard.slice(i0, i0 + ph.notes), event: ph };
    const out = f(phrase, pick.strategy.do.args || {}, scaleOf(ph["key-recent"], listenCfg.scales), ctx, listenCfg);
    const t = r3(ph.t + delay);
    const a = { t, heard: ph.t, strategy: pick.strategy.id, engine, why: pick.why, candidates: pick.candidates,
                notes: out.notes.map((n) => ({ ...n, t: r3(n.t + t) })) };
    if (out.sing) a.sing = out.sing;
    return [a];
  }
  return {
    note(n) { const evs = L.note(n); heard.push(n); return respond(evs); },
    at(t) { return respond(L.at(t)); },
  };
}

/** All the answers to some notes, heard at once. */
export function duet(notes, listenCfg, file) {
  const A = answerer(listenCfg, file), out = [];
  for (const n of [...notes].sort((a, b) => a.t - b.t || a.midi - b.midi)) out.push(...A.note(n));
  out.push(...A.at(Infinity));
  return out;
}

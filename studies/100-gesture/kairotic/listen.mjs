// SPDX-License-Identifier: MPL-2.0
// Kairotic · Study 100 · gesture: a performance. Samples of the player in, as they come; what was heard, where the piece is
// and the grains the electronics plays out. It joins the parts and adds none: the ear (ear.mjs), the names of the gestures
// (gesture.mjs), the form that governs the piece (Study 90, on Study 83's plan), silence (Study 90's hearing), and the
// electronics (electronics.mjs). No clock and no sound of its own: live, in the tests and in the tools it is the same code.
import * as F from "../../90-form/kairotic/form.mjs";
import { hearing } from "../../90-form/kairotic/hearing.mjs";
import { ear } from "./ear.mjs";
import { gestures, known, ranges, traits, cut } from "./gesture.mjs";
import { response, voice, curve, place, makeup, problems as roleProblems } from "./electronics.mjs";

/** What is wrong with a piece: the form's problems, and signs and roles that do not exist. */
export function problems(piece, signs, roles) {
  const out = [...F.problems(piece), ...roleProblems(roles)];
  const known = (r, at) => { if (r !== undefined && !roles[r]) out.push(`${at}: no role :${r} (${Object.keys(roles).map((x) => ":" + x).join(" ")})`); };
  for (const [n, st] of Object.entries(piece.states || {})) {
    for (const s of [].concat(st.ask || [])) if (!signs[s]) out.push(`state :${n}: no sign :${s}`);
    for (const a of st.enter || []) if (a[0] === "send" && a[1] === "@electronics") {
      const v = a[3] || {}; known(v.role, `state :${n}`);
      if (roles[v.role]?.starts === "alone" && !(v.plays && v.plays.length > 0 && v.plays.loud && v.plays.height)) out.push(`state :${n}: :${v.role} needs :plays {:length s :loud [[x v] …] :height [[x v] …]}`);
    }
    for (const t of st.on || []) if (t.do) known(t.do.role, `state :${n}, :${t.id}`);
  }
  return out;
}

/**
 * A performance of a piece. opts: {piece signs roles takes sr quiet seed}. push(samples) → {events, grains}: the
 * events are what there is to show, {t kind …}: "begins", "seems" (a name while it still sounds), "gesture" (over, with its
 * name and why), "moment" (the piece moved), "voice" (the electronics begins to play), "voice-ends". role(id) puts a role
 * over the piece's (null: the piece's again). go(tr) takes a way out by hand. record() is everything that was heard and done.
 */
export function performance({ piece, signs, roles, takes = [], sr, quiet = -50, seed = 1 }) {
  const E = ear(sr), G = gestures({ quiet }), K = known(signs, takes);
  const H = hearing({ quiet: 10 ** ((quiet + 4) / 20) }), form = F.performance(piece);
  // soft or loud, low or high: among the player's takes of a sign once it has a name, and of the signs the moment asks for
  // while it has none (a shy cluster is louder than most single notes). With fewer than three takes of them, among all
  const ofSigns = new Map(), rangeOf = (ids) => {
    const key = ids.join(" "); if (!ofSigns.has(key)) { const own = takes.filter((k) => ids.includes(k.sign)); ofSigns.set(key, ranges(own.length < 3 ? takes : own)); }
    return ofSigns.get(key);
  };
  let rec = new Float32Array(sr * 60), length = 0, t = 0, hand = null, voices = [], seeds = seed, events = [], sounding = null, asked = -1;
  const done = []; // the record: gestures, what was played to them, moments
  const tell = (e) => { events.push(e); if (e.kind !== "seems") done.push(e); };
  const ofPiece = () => (form.lines()["@electronics"]?.sent[0] || { role: "listen" });
  const firstPlays = () => Object.values(piece.states).flatMap((x) => x.enter || []).map((a) => a[3]?.plays).find(Boolean);
  const current = () => hand ?? ofPiece().role;

  function speak(v, role, why, extra = {}) { const x = { ...v, role, id: ++seeds }; voices.push(x); tell({ t: v.voice.start, kind: "voice", role, why, id: x.id, ...extra }); }
  /** The roles that sound with the player: at every instant what the ear hears now. */
  function along(role, g) {
    const R = rangeOf([].concat(piece.states[form.paths[0]]?.ask || [])); let last = 0;
    const now = () => {
      const f = g.frames[g.frames.length - 1]; if (!f || g.gone || !roles[role]) return null; // (read each time: a role changed while it sounds is heard)
      const x = response(roles[role], { loud: f.db, height: f.height || 60 }, R);
      // against: where the gesture goes, it goes the other way (its height is already the mirror); it comes in little by little
      last += 0.25 * (x.loud - last);
      return { loud: last, height: x.height, grains: x.grains };
    };
    // the last quarter of a second heard
    const source = (at) => { const to = Math.min(at, t) - 0.01, from = Math.max(g.t - 0.02, to - 0.25), f = g.frames[g.frames.length - 1]; return { from, to, height: f.height || 60 }; };
    speak({ voice: voice({ start: g.t + 0.05, now, source, seed: seeds }), with: g }, role, `:${role} sounds while you sound`);
  }
  /** The roles that wait: the whole gesture taken again, in the role's own length, height and strength. */
  function afterwards(role, g, x, why, R = rangeOf([].concat(g.sign || []))) {
    const r = roles[role]; if (r.starts === "never" || r.starts === "alone") return null;
    const y = response(r.starts === "after" ? r : { ...r, length: r.length || [0.2, 0.8], wait: r.wait || 0.3 }, x, R), start = g.end + y.wait;
    const now = (at) => { const p = (at - start) / y.length; return p >= 1 ? null : { loud: y.loud * Math.min(1, p * 12, (1 - p) * 4), height: y.height + y.slide * (p - 0.5), grains: y.grains }; };
    const src = { from: g.t, to: Math.max(g.t + 0.1, Math.min(g.end, g.t + 6)), height: x.height };
    speak({ voice: voice({ start, now, source: (at) => ({ ...src, read: (at - start) / y.length }), seed: seeds }) }, role, `${why ? why + ". " : ""}${y.why}`, { to: g.id, response: y });
    return y;
  }
  /** The electronics alone: what the moment gives it to play, with the last sound the player left. */
  function leads(role, plays, at) {
    const L = plays.length, last = [...done].reverse().find((e) => e.kind === "gesture");
    const src = last ? { from: last.gesture.t, to: Math.min(last.gesture.end, last.gesture.t + 5), height: last.traits.height } : null;
    if (!src) tell({ t: at, kind: "voice-mute", why: "it has heard nothing yet, and it is made of what it hears" });
    const now = (s) => { const p = (s - at) / L; return p >= 1 ? null : { loud: curve(plays.loud, p), height: curve(plays.height, p), grains: curve(plays.grains || [[0, 0.5]], p) }; };
    speak({ voice: voice({ start: at, now, source: () => src, seed: seeds }), lead: { start: at, length: L, plays } }, role, "it plays; follow it", { plays });
  }

  function did(r, g, x) {
    if ((r.entered || []).length) {
      H.reset();
      const a = (r.actions || []).filter((y) => y.verb === "send" && y.line === "@electronics").pop();
      for (const v of voices) if (v.lead) v.voice.stop();
      const step = (r.steps || []).filter((s) => s.to).pop();
      tell({ t, kind: "moment", to: form.paths[0], role: ofPiece().role, why: step ? step.why || step.event?.event || "" : "the beginning" });
      if (a && a.args[1].plays && !hand) leads(a.args[1].role, a.args[1].plays, t + 0.4);
    }
    if (!hand && g) for (const a of r.actions || []) if (a.role && roles[a.role]) afterwards(a.role, g, x, `it chose :${a.role}: ${a.why}`) ?? tell({ t, kind: "lets-be", why: `it chose :${a.role}: ${a.why}` });
  }
  did(form.start());

  function frame(f) {
    for (const e of G.push(f)) {
      if (e.kind === "begins") {
        const role = current(); sounding = G.now; sounding.role = role; sounding.id = ++seeds; asked = 0;
        const lead = voices.find((v) => v.lead && !v.voice.over);
        // where in what the electronics plays the player comes in: how the player follows it
        tell({ t: e.t, kind: "begins", id: sounding.id, role, ...(lead ? { into: Math.round((e.t - lead.lead.start) / lead.lead.length * 1000) / 1000 } : {}) });
        if (roles[role]?.starts === "with") along(role, sounding);
        did(form.step([{ event: "gesture/begins", from: "@mic" }], f.t));
      } else {
        const g = { ...e.gesture, id: sounding?.id, role: sounding?.role }, n = K.name(g), x = n.traits, before = current(), R = rangeOf([].concat(n.sign || []));
        g.sign = n.sign;
        if (sounding) sounding.gone = true;
        tell({ t: e.t, kind: "gesture", id: g.id, role: g.role, sign: n.sign, near: n.near, why: n.why, traits: x, gesture: g });
        if (hand === null ? g.role === before && roles[g.role]?.starts === "after" : roles[hand]?.starts === "after") afterwards(hand ?? g.role, g, x);
        const own = { loud: place(x.loud, R.loud), height: place(x.height, R.height) };
        did(form.step([{ event: "gesture/ends", from: "@mic", sign: n.sign, length: x.length, up: x.up, density: x.density, ...own }], f.t), g, x);
        sounding = G.now;
      }
    }
    if (G.now && takes.length && f.t - G.now.t >= asked + 0.1) {
      asked = f.t - G.now.t; const n = K.name(cut(G.now, asked), { soFar: asked });
      tell({ t: f.t, kind: "seems", id: G.now.id, sign: n.sign, near: n.near, why: n.why });
    }
    const quietly = H.step(10 ** (f.db / 20), f.t); if (quietly.length) did(form.step(quietly, f.t));
    did(form.at(f.t));
  }

  return {
    push(samples) {
      if (length + samples.length > rec.length) { const more = new Float32Array(rec.length * 2); more.set(rec); rec = more; }
      rec.set(samples, length); length += samples.length;
      const frames = E.push(samples);
      for (const f of frames) { t = f.t; frame(f); }
      const grains = [];
      for (const v of voices) {
        for (const g of v.voice.plan(t + 0.05)) grains.push({ ...g, voice: v.id, makeup: makeup(rec.subarray(0, length), sr, g) });
        if (v.voice.over) { tell({ t, kind: "voice-ends", role: v.role, id: v.id }); if (v.lead && !v.cut) did(form.step([{ event: "electronics/ends", from: "@electronics" }], t)); }
      }
      voices = voices.filter((v) => !v.voice.over);
      const out = { events, grains, frames }; events = [];
      return out;
    },
    role(id) {
      hand = id;
      for (const v of voices) if (v.lead || v.with) { v.cut = true; v.voice.stop(); }
      tell({ t, kind: "role", role: current(), why: id ? "by hand" : "the piece's again" });
      const r = roles[current()], p = ofPiece();
      // (told to lead where the piece gives it nothing to play, it plays the first thing the piece has for it)
      if (r.starts === "alone") { const plays = p.plays || firstPlays(); if (plays) leads(current(), plays, t + 0.2); else tell({ t, kind: "voice-mute", why: "the piece gives it nothing to play alone" }); }
      else if (r.starts === "with" && G.now) along(current(), G.now);
    },
    go(tr) { did(form.go(form.paths[0], tr, t)); },
    jump(state) { did(form.jump(state, t)); },
    get t() { return t; }, get recording() { return rec.subarray(0, length); }, get gesture() { return G.now; },
    get moment() { return form.paths[0]; }, get byHand() { return hand; }, get playing() { return voices.map((v) => ({ id: v.id, role: v.role, now: v.voice.start <= t ? v.voice.now(t) : null })); },
    current, form, rangeOf, quiet: (s) => H.state(s),
    record: () => ({ log: done.map(({ gesture, ...e }) => e), form: form.log }),
  };
}
export { traits };

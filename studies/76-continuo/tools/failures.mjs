// SPDX-License-Identifier: MPL-2.0
// Study 76 · the failures (#353): which rule ends a phrase the voices cannot realize, and how often a phrase realizes
// within k draws. The voices' deadEnd() names the reason refusing the most candidates at the dead unit, counted over
// every code of every voice (most of them out of the key or the range anyway) and from one state only: not the rule
// that binds. Here, at the first unit no state reaches, for every state that reached the unit before: if a voice has no
// note of its own left, the reasons its in-key, in-range candidates meet (the soprano: its given note's); else the
// reasons the rules between the voices give the tuples of notes each voice allows. A state's reason is its commonest;
// the phrase's, the commonest over its states.
// node studies/76-continuo/tools/failures.mjs [phrases] [draws] [out.json]
//   env IDS (only these phrases), SEEDS (per-phrase rng(seed + i), one per draw; default 300,1300,2300,3300,4300), SHARED (also one rng(SHARED)
//   through the whole set, as dropped-sevenths.mjs's), WEIGHTS (the bridge's, JSON; default main's)
import fs from "fs";
import { realize, rng, isHeldOut } from "../kairotic/realize.mjs";
const N = +(process.argv[2] || 150), K = +(process.argv[3] || 5), out = process.argv[4];
const W = JSON.parse(process.env.WEIGHTS || "{}");
const SEEDS = (process.env.SEEDS || "300,1300,2300,3300,4300").split(",").map(Number).slice(0, K);
// (env IDS: only these phrases, each still drawn with its index among the held out — the screen's rng(seed + i))
const ALL = JSON.parse(fs.readFileSync(new URL("../../_shared/chorales/phrases.json", import.meta.url), "utf8")).phrases.filter((p) => isHeldOut(p) && p.lines);
ALL.forEach((p, i) => { p.i = i; });
const IDS = process.env.IDS ? process.env.IDS.split(",") : null;
const P = IDS ? ALL.filter((p) => IDS.includes(p.id)) : ALL.slice(0, N);
const PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const tonicPc = (k) => { const m = /^([A-G])([♭#b]*)/.exec(k); return (PC[m[1]] + [...m[2]].reduce((s, a) => s + (a === "#" ? 1 : -1), 0) + 12) % 12; };
const MUTE = /^(not a note of|out of range|the soprano is given)/;

// the probe on a failed voicing: the binding reasons at the dead unit
const probe = (ob, Wd) => {
  if (Wd) return null;
  const P_ = ob.P, own = P_.voices.map((v) => v.solver || v), n = ob.units.length, cap = 4000;
  let states = [own.map(() => [])];
  for (let t = 0; t < n; t++) {
    const seen = new Map();
    for (const S of states) { for (const x of P_.tuples(S)) { const S2 = S.map((U, i) => [...U, x[i]]), key = S2.map((U) => U.slice(-3).join(",")).join("|"); if (!seen.has(key)) seen.set(key, S2); if (seen.size >= cap) break; } if (seen.size >= cap) break; }
    if (seen.size) { states = [...seen.values()]; continue; }
    const tally = {}, voiceless = {};
    for (const S of states) {
      const why = {}, add = (r) => { if (r) why[r] = (why[r] || 0) + 1; };
      // (the soprano: its given note — the voices' own check of it does not pin it; the solver's does, first)
      const ok = own.map((v, i) => v.codes.filter((c) => i === 0 ? P_.check(S, t, [c, own[1].codes[0], own[2].codes[0]]) !== "the soprano is given" : v.check(S[i], t, c) === null));
      const empty = ok.findIndex((o) => !o.length);
      // (the soprano's given note not among the codes its voice can write: in the unit's key — the bridge's — not a note)
      if (empty === 0) { voiceless.soprano = (voiceless.soprano || 0) + 1; add("soprano: its given note is not a note of the unit's key"); }
      else if (empty > 0) {
        voiceless[ob.names[empty]] = (voiceless[ob.names[empty]] || 0) + 1;
        own[empty].codes.forEach((c) => { const e = own[empty].check(S[empty], t, c); if (e && !(empty > 0 && MUTE.test(e))) add(`${ob.names[empty]}: ${e}`); });
      } else {
        let tried = 0; const go = (i, x) => { if (tried > 3000) return; if (i === ok.length) { const e = P_.check(S, t, x); if (e === "the soprano is given") return; tried++; add(e); return; } for (const c of ok[i]) { x.push(c); go(i + 1, x); x.pop(); } };
        go(0, []);
      }
      const top = Object.entries(why).sort((a, b) => b[1] - a[1])[0];
      if (top) tally[top[0]] = (tally[top[0]] || 0) + 1;
    }
    return { unit: t, states: states.length, voiceless, reasons: Object.entries(tally).sort((a, b) => b[1] - a[1]) };
  }
  return { unit: null };
};

const describe = (p, x) => {
  const b = x.probe, t = b && b.unit != null ? b.unit : null;
  const r = { phrase: p.id, fail: x.fail, binding: b && b.reasons ? b.reasons[0] && b.reasons[0][0] : null, reasons: b && b.reasons, voiceless: b && b.voiceless, unit: t };
  if (t != null && x.bass && x.keys) {
    const key = x.keys[t], lt = (tonicPc(key) + 11) % 12, s = p.satb[t][0], bs = x.bass[t];
    Object.assign(r, { key, chorale: `${p.key.tonic} ${p.key.mode}`, bachKey: p.keys && String(p.keys[t] && (p.keys[t].tonic ? `${p.keys[t].tonic} ${p.keys[t].mode}` : p.keys[t])), soprano: p.names ? p.names[t][0] : s, figure: x.figures && x.figures[t], sopLT: s % 12 === lt, bassLT: bs % 12 === lt });
  }
  return r;
};
const res = { phrases: P.length, weights: W, draws: {}, within: null };
const ok = P.map(() => 0);
for (const seed of SEEDS) {
  const f = [];
  P.forEach((p, i) => { const x = realize(p, { r: rng(seed + p.i), weights: W, probe }); if (x.satb) ok[i]++; else f.push(describe(p, x)); });
  res.draws[`rng(${seed}+i)`] = f; console.error(`rng(${seed}+i): ${f.length} fail`);
  res.within = Object.fromEntries([1, 2, 3, 4, 5].filter((k) => k <= Object.keys(res.draws).length).map((k) => [k, null]));
  res.realizedIn = { any: ok.filter((v) => v > 0).length, all: ok.filter((v) => v === Object.keys(res.draws).length).length, none: ok.filter((v) => v === 0).length };
  if (out) fs.writeFileSync(out, JSON.stringify(res, null, 1));
}
if (process.env.SHARED) {
  const r = rng(+process.env.SHARED), f = [];
  P.forEach((p) => { const x = realize(p, { r, weights: W, probe }); if (!x.satb) f.push(describe(p, x)); });
  res.draws[`rng(${process.env.SHARED}) shared`] = f; console.error(`rng(${process.env.SHARED}) shared: ${f.length} fail`);
}
delete res.within;
console.log(JSON.stringify({ realizedIn: res.realizedIn, fails: Object.fromEntries(Object.entries(res.draws).map(([k, v]) => [k, v.length])) }));
if (out) fs.writeFileSync(out, JSON.stringify(res, null, 1));

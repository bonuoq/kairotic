// SPDX-License-Identifier: MPL-2.0
// Kairotic · Study 91 · topoi: Study 80's live answers read through the contract (contract.mjs). Its strategies are
// topoi (a strategy says when it serves, what it does and why), its chooser is used as it is, and what it leaves out
// gets the reason the chooser does not give. Nothing of Study 80 is copied: its file is read and turned into topoi.
import { chooser, holds } from "../../80-answer/kairotic/choose.mjs";
import * as E from "../../78-listen/kairotic/ear.mjs";
import { whyNot } from "./contract.mjs";

const PRE = "answer/";
/** A strategy as a topos. Its weight draws (more is likelier): here it is :odds, since elsewhere a weight pushes away. */
export function toposOf(s) {
  const { id, when, do: act, weight, why, ...rest } = s;
  return { id: PRE + id, family: "answer", holes: Object.keys(act.args || {}), when, do: act, ...(weight === undefined ? {} : { odds: weight }), ...rest,
           source: { hand: "Study 80, strategies.edn" }, why };
}
/** … and back: the strategy the chooser reads. */
export function strategyOf(t) {
  const { id, family, holes, source, odds, when, do: act, why, ...rest } = t;
  return { id: id.slice(PRE.length), when, do: act, ...(odds === undefined ? {} : { weight: odds }), ...rest, why };
}

/** The moments of some notes at which an answer is asked: the events heard together when a phrase ends. */
export function moments(notes, listen) {
  const L = E.listener(listen), out = [];
  const take = (evs) => { if (evs.some((e) => e.event === "ear/phrase-end")) out.push(evs); };
  for (const n of [...notes].sort((a, b) => a.t - b.t || a.midi - b.midi)) take(L.note(n));
  take(L.at(Infinity));
  return out;
}

/** Study 80 as a system: file (strategies.edn, read), listen (Study 78's listen.edn), notes (what is played). */
export function answers({ file, listen, notes }) {
  const topoi = file.strategies.map(toposOf), evs = moments(notes, listen);
  const run = ({ off = [], seed, odds = {} } = {}) => {
    const on = topoi.filter((t) => !off.includes(t.id)).map((t) => (odds[t.id] === undefined ? t : { ...t, odds: odds[t.id] }));
    const C = { ...file.chooser, ...(seed === undefined || seed === null ? {} : { seed }) };
    const ch = chooser({ strategies: on.map(strategyOf), chooser: C });
    let last = null;
    return evs.map((events, i) => {
      const ph = events.find((e) => e.event === "ear/phrase-end"), at = [["t", ph.t]];
      const pick = ch.choose(events);
      const mine = on.filter((t) => events.some((e) => holds(t.when, e)) && !(t.id === last && !(t.repeat ?? C.repeat)));
      const top = Math.max(...mine.map((t) => t.priority ?? 0));
      const alternatives = [], refused = [];
      for (const t of on) {
        const label = t.id.slice(PRE.length), no = (rule, why) => refused.push({ id: t.id, label, topos: t.id, claims: [{ claim: "topos/not-now", rule, by: "engine", at, refused: true, why }] });
        if (!events.some((e) => holds(t.when, e))) {
          // (told of the event it waits for, when that came; else that it did not come)
          const e = events.find((x) => x.event === t.when.event);
          no("answer/when", e ? whyNot(t.when, e).join("; ") : `no ${t.when.event} at this moment`);
        } else if (!mine.includes(t)) no("answer/no-repeat", "it was the last answer, and it may not repeat");
        else if ((t.priority ?? 0) < top) no("answer/priority", `one of a higher priority holds (${top} over ${t.priority ?? 0})`);
        else alternatives.push({ id: t.id, label, topos: t.id, odds: t.odds ?? 1,
                                 claims: [{ claim: "topos/serves", rule: "answer/when", by: "engine", at, odds: t.odds ?? 1, why: t.why }] });
      }
      const otherwise = pick && pick.strategy.id === "otherwise";
      if (otherwise) alternatives.push({ id: PRE + "otherwise", label: "otherwise", topos: null, odds: 1,
                                         claims: [{ claim: "topos/none", rule: "answer/otherwise", by: "engine", at, odds: 1, why: pick.why }] });
      last = pick ? PRE + pick.strategy.id : null;
      return { step: "answer", place: { id: String(i), label: `${ph.start}–${ph.t} s · ${ph.close} · ${ph.density}/s` }, chosen: last, by: "engine",
               why: pick ? pick.why : "nothing holds", remain: alternatives.length, alternatives, refused };
    });
  };
  return { id: "answer", title: "Study 80 · the live answer", given: "what is being played", moment: "the end of each phrase, as the ear tells it",
           pins: false, topoi, run };
}

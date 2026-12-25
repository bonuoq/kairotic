// SPDX-License-Identifier: MPL-2.0
// Kairotic · Study 93 · tetrachord: the choices made, kept in order as Study 89 keeps them (#731): each a change of the
// history as the app classes them (Study 92: i, type, event) and, where it chooses, a decision in the trace's form of
// docs/engines.md. Here each also says from where it was made (from) and what the page was after it (state), so that
// going back and choosing again makes a branch, as in the app's history: nothing is lost.

/** The choices with one more, made from the one at here (null: from the beginning): {choices, here}. */
export function add(choices, here, { type, event, trace = null, state, at = new Date().toISOString() }) {
  const i = choices.length;
  return { choices: [...choices, { i, from: here, at, type, event, ...(trace ? { trace } : {}), state }], here: i };
}
/** The way to a choice: from the first one to it. */
export function wayTo(choices, i) {
  const out = [];
  for (let k = i; k !== null && k !== undefined; k = choices[k].from) out.unshift(k);
  return out;
}
/** A level of the tree with its chosen branch, as a decision in the trace's form (its first alternatives, with their why). */
export function decision(level, by = "musician") {
  const node = level.nodes.find((n) => n.chosen);
  return { step: level.step, place: { id: level.step, label: level.step }, chosen: node ? node.id : null, by, why: by === "musician" ? "fixed by the musician" : "the style's first", remain: level.total,
           alternatives: level.nodes.map((n) => ({ id: n.id, label: n.label, recommended: n.recommended, claims: [] })), refused: [] };
}
/** What was chosen, to keep or to share: the choices in order, and what is there now. */
export const exported = (choices, now) => ({ study: "93-tetrachord", exported: new Date().toISOString(), now, choices });

// SPDX-License-Identifier: MPL-2.0
// Kairotic · Study 90 · form: what a line hears, as events a form can wait for (#284). An attack is told by the
// microphone (lines.mjs); a silence is told here, from the level the line had at each moment: once a sound has been
// heard, every whole second of quiet that follows is an event, {:event :onset/silence :from "@mic" :seconds n}. So
// `:when {:event :onset/silence :seconds [:>= 4]}` waits for four seconds of quiet after somebody played. Before any
// sound there is no silence to tell, and reset() (the page calls it whenever the form moves) forgets the sound heard:
// in a new state, a silence counts only after a sound heard in it. Pure, and on the form's clock (seconds).

/** A hearing for one line. step(level, t) → the events it tells at t (none, or one silence with its whole seconds). */
export function hearing({ from = "@mic", quiet = 0.02 } = {}) {
  let heard = false, since = null, told = 0;
  return {
    step(level, t) {
      if (level > quiet) { heard = true; since = null; told = 0; return []; }
      if (!heard) return [];
      if (since === null) since = t;
      const n = Math.floor(t - since + 1e-9);
      if (n > told) { told = n; return [{ event: "onset/silence", from, seconds: n }]; }
      return [];
    },
    reset() { heard = false; since = null; told = 0; },
    /** (what it knows now, for the page: whether a sound was heard, and for how long it has been quiet) */
    state(t) { return { heard, quiet: since === null ? 0 : t - since }; },
  };
}

/** The level of a line that is only tapped (the attack button, Space): each attack sounds for `ring` seconds. */
export function tapped(ring = 0.5) {
  let last = -Infinity;
  return { tap(t) { last = t; }, level(t) { return t >= last && t - last < ring ? 1 : 0; } };
}

// SPDX-License-Identifier: MPL-2.0
// Kairotic · Study 93 · tetrachord: the two voices as notes to play and as MEI, for the page's score and for the app
// (discussion #319). A unit is an eighth, a bar eight.
import { exportMei, offer } from "../../_shared/export.mjs";
import { N, midi, name } from "./skeleton.mjs";
export { offer };

/** The four given notes: [{name, midi, on, len}]. */
export const given = (sys) => sys.notes;
/** The skeleton as it sounds, a note held across half bars one note. */
export function skeleton(sys, trace) {
  const { K } = sys.g, out = [];
  trace.skeleton.U.forEach((c, t) => {
    const last = out[out.length - 1], len = t === N - 1 ? 8 : 4;
    if (last && last.code === c) last.len += len; else out.push({ code: c, name: name(K, c), midi: midi(K, c), on: 4 * t, len });
  });
  return out;
}
/** The MEI of both voices: {mei, name}; withSkeleton, the skeleton on a staff of its own under them. */
export function score(sys, trace, withSkeleton = false) {
  const { g } = sys, voice = (label, ns) => ({ label, clef: ns.reduce((a, n) => a + n.midi, 0) / ns.length < 57 ? "F" : "G", notes: ns.map((n) => ({ name: n.name, units: n.len })) });
  const theirs = voice("given", given(sys)), ours = voice("made", trace.voice), above = g.place === "above";
  return exportMei({
    title: `Tetrachord, ${g.degrees} in ${g.key.tonic} ${g.mode}`, source: "Kairotic Study 93 · tetrachord", key: g.key, unitDen: 8, unitsPerBar: 8, meter: [4, 4],
    voices: [...(above ? [theirs, ours] : [ours, theirs]), ...(withSkeleton ? [voice("skeleton", skeleton(sys, trace))] : [])],
    root: { study: "93 · tetrachord", mould: trace[0].chosen, skeleton: trace.skeleton.names, figures: trace.filter((e) => e.step === "figures").map((e) => e.chosen || "none") },
  });
}

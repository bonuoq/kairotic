// SPDX-License-Identifier: MPL-2.0
// Study 79 · wavescape: pieces made here, chords a beat or two each, whose wavescapes are known in advance — the
// page opens on them and the tests read them.
import { chords } from "../kairotic/wavescape.mjs";

// four-part chords, bass first (MIDI)
const C = { I: [48, 64, 67, 72], IV: [53, 65, 69, 72], V7: [43, 62, 65, 71], vi: [45, 64, 69, 72], V: [43, 62, 67, 71] };
const G = { I: [43, 62, 67, 71], IV: [48, 64, 67, 72], V7: [50, 60, 66, 69], ii: [45, 64, 69, 72] };
const Em = { i: [40, 64, 67, 71], iv: [45, 60, 64, 69], V7: [47, 63, 66, 69] };
const F = { I: [41, 60, 65, 69], vi: [50, 62, 65, 69], V7: [48, 64, 67, 70] };

/** A tour of keys: a cadence in C, G, E minor, F and C again, two beats a chord (in C and F through the
 *  vi: four chords with a IV in them lean a fifth flat on f5, as the IV pulls them). */
export const TOUR = {
  name: "A tour of keys: C, G, E minor, F, C",
  keys: ["C", "G", "Em", "F", "C"],   // each cadence's key, read on f5
  notes: chords([C.I, C.vi, C.V, C.I, G.I, G.ii, G.V7, G.I, Em.i, Em.iv, Em.V7, Em.i, F.I, F.vi, F.V7, F.I, C.I, C.vi, C.V7, C.I], 2),
};

/** Romantic chromaticism: C major, a chain of diminished sevenths, augmented triads, and E major (a third away). */
export const CHROMATIC = {
  name: "Chromatic: diminished sevenths, augmented triads, a third away",
  notes: chords([
    [48, 64, 67, 72], [48, 64, 67, 72],               // C
    [49, 64, 67, 70], [48, 63, 66, 69], [47, 62, 65, 68], [46, 61, 64, 67],   // °7 on C♯, C, B, B♭: the three, and the first again
    [48, 64, 68, 72], [47, 63, 67, 71], [48, 64, 68, 72],                     // C+, B+ (= E♭+), C+
    [52, 64, 68, 71], [47, 63, 66, 71], [52, 64, 68, 71], [52, 64, 68, 71],   // E, B, E, E
  ], 2),
};

export const MADE = [TOUR, CHROMATIC];

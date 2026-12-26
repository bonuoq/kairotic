<!-- SPDX-License-Identifier: CC-BY-SA-4.0 -->
# Study 94 · Figured bass

*[Leer en castellano](README.es.md)*

A challenge for the engines Kairotic already has: **write a figured bass under a melody**, and give alternatives
(discussion [#731](https://github.com/bonuoq/kairotic/discussions/731), and #353). Each engine answers on its own, with
up to six basses, each with its figures, its why and its cost, as entries of [Study 91](../91-topoi/)'s contract. None
of them is new: the study only asks them the same question.

| engine | where it comes from | whose are its figures |
|---|---|---|
| **The bridge** | Studies 63 and 76: a bass and its chords drawn together, learnt from the chorales | its own |
| **Partimento** | Study 93's skeleton, judged by `partimento-1` (`@kairotic/rules`) | the Rule of the Octave's |
| **Counterpoint** | Study 93's skeleton, judged by `canon-2` | **the bridge's**: the skeleton gives only the notes; the bridge, held to them, chooses the chords |
| **Elaboration** | Study 89 entire, its steps 1 and 2 (cadences, then the bass from all its sources) | the step's: the bridge's, or the mould's |

The melodies are not Bach's (`melodies.edn`): *Ah, vous dirai-je*, Study 53's period in A minor, the Ode to Joy, a
Dorian line and a pentatonic one. The page also offers the chorales held out of Study 89's measurements.

On the page, each engine is a column of basses: one chosen is drawn under the melody with its figures, and heard; with
*alto and tenor*, `bach-4` (`fromOuter`, Study 76) fills the inner voices where they fit, and says where they do not.
**Blind** names the engines A to D, in an order drawn per phrase, and hides their whys, so they can be heard before it
is known whose they are.

**Filled**: a bass can be heard as it is, under the melody; as a chorale (alto and tenor between them, `bach-4`); or
as a continuo, the melody free above a keyboard's right hand, two voices over the bass realized by cac partimento's
engine (`fromNotes` of `@kairotic/rules`) in the styles of `continuo.edn` — partimento's, without the rules for the end
of a work and of dissonance, which the phrases of these basses seldom leave room for (of 108 basses, 1 realized with
them all, 107 without). Where the strict style would object, and what the right hand and the bass do against the
melody (the leading tone doubled, octaves or fifths in a row, the melody's notes outside the chord), is said as
warnings, marked in the roll and listed: the musician decides. The right hand above the melody is no fault of a
continuo under a free melody: it is said, in grey, not warned of. Where a chorale's alto and tenor do not fit under a
bass, the page says so and offers the continuo there, without choosing it.

**The listening deck** (`deck.edn`, read by `engine/deck.cljc`) was fixed before it was heard: ten phrases of the
melodies, in a fixed order; in each, the first figured bass of every engine, the melody and the bass alone; the
question *which is the most convincing?*; the engines as letters, balanced so that each is at each letter two or
three times; and its stopping rule: every trial answered in order, and only then is it shown whose each bass was and
anything counted. The answers are kept in the browser, and can be downloaded as EDN at the end. A new deck is a new
entry in the file: **deck 2** is deck 1 with each trial's letters reversed (its A is deck 1's D), to tell whether
the ear follows the bass or the order of hearing. The page opens the first deck not finished.

`tools/measure.mjs` counts the same for every engine: how many phrases it answers, under how many of its basses alto
and tenor fit (the first, or any), how many end on the tonic in root position, its steps, leaps and range, its time,
and how far apart the first basses of two engines are (the share of quarters whose pitch class differs).

The engine is Clojure (`engine/*.cljc`), compiled to `kairotic/*.mjs` by Squint (`node tools/compile.mjs`). Tests:
`tests/kernel.html` and `tests/page.html`.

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

**The figuration** (`figuration.edn`, `engine/figuration.cljc`) is the last of four layers: the bass's principal notes,
its figures, the filling, and then the notes between them. It changes nothing above it: every quarter still begins on
its principal note, under its own chord. Study 93's thirteen figures of diminution, and the octave, a bass's own, are
played on the way from each note to the next, in eighths and sixteenths. A note added belongs to the chord unless its
figure frees it, and Study 93's surface rules are asked again, against the melody; where the bass is filled, it makes
no parallels with the filling and does not go above it. The page offers one proposal for each of six movements (the
thirds filled, the weak beats, running eighths, dotted, an eighth and two sixteenths, one figure throughout), says how
many the rules leave, and marks with ★ the one the style recommends. The styles are Study 93's three and *Bach's
basses*, in which a figure costs how seldom the chorales' basses take it there (Study 63's tables; they are nearly all
eighths, so of the dotted and sixteenth figures they say little). A quarter clicked shows everything it can carry, and
what a rule refuses, with why: either can be fixed, and a rule broken stays as a warning. What a quarter carries does
not depend on the others, so the count is exact, and fixing one leaves the rest. The movements, and which one each
style recommends, are a first proposal, not counted from any music. The deck is heard without figuration.

**The figuration shared among the voices** (`sharing.edn`, `engine/sharing.cljc`) settles who moves on each quarter
before what is played there: the melody, the two voices that fill it and the bass, or the melody and the bass where
nothing fills them. In Bach's chorales (12,685 quarters, `tools/sharing-tables.mjs`) the voices do not take turns: where
one alone moves on two quarters in a row it is another voice 52 times in 100, and by chance it would be 61. What decides
is a 3rd to the next note (the bass fills it 89 times in 100, the tenor 84, the alto 74, the soprano 61), and then
whether the voice was already moving. *As in the chorales* asks these counts of every voice from the bass up, over the
whole phrase; five other sharings (never still, in turn, in pairs, the inner voices, the melody ornamented) are first
proposals, as is the one each style recommends (★), but for Bach's. Each voice hears the others: two figures that cross,
make parallels or strike a dissonance together do not go together, and a set of voices is offered only where some
figures of theirs do. Any voice can be told to move, to hold, or to play a figure, on any quarter; the others make room,
and a rule broken stays as a warning. The principal notes and the chords are never changed. Its limit,
measured on the 439 phrases left out, over Bach's own principal notes: it takes the likeliest course, so it is calmer
than he is (0.77 voices move on a quarter, his 1.12), and it agrees with him on 85 % of the voices and quarters, as much
as filling every 3rd and nothing else would.

**How much moves is a level** (`sharing.edn`, `:levels`), from 0, the principal notes, to 5: the 3rds filled; as much as
in the chorales; some voice always; two voices or more; the same with sixteenths. Only level 2 is counted: over Bach's
principal notes in the 439 phrases left out 1.12 voices move on a quarter, as in his (at level 1 0.76, at 3 1.60, at 4
2.48). The others are first proposals. A level is one weight added to a sharing, so who moves at one goes on moving at the
next, nearly always; a sharing that already settles how many move (in pairs, in turn) is changed by it mostly in its
rhythm. The engine takes a level for the phrase or one a quarter, hears the notes a voice brings of its own inside a
quarter (`:own`) without changing them, and keeps a voice still where it rests (`:silent`); the page offers the level.

**The listening deck** (`deck.edn`, read by `engine/deck.cljc`) was fixed before it was heard: ten phrases of the
melodies, in a fixed order; in each, the first figured bass of every engine, the melody and the bass alone; the
question *which is the most convincing?*; the engines as letters, balanced so that each is at each letter two or
three times; and its stopping rule: every trial answered in order, and only then is it shown whose each bass was and
anything counted. The answers are kept in the browser, and can be downloaded as EDN at the end. A new deck is a new
entry in the file: **deck 2** is deck 1 with each trial's letters reversed (its A is deck 1's D), to tell whether
the ear follows the bass or the order of hearing. The page opens the first deck not finished.

Study 89 is given each phrase alone, and told it is a passage, not a whole piece (`:passage` in its `:given`): its last
phrase need not close on the tonic. Taken for a whole chorale, every phrase ending on a half cadence had no cadence at
all (19 of 80: 4 of the melodies' and 15 of the held-out chorales'). As passages each of the 19 has a cadence, and alto
and tenor fit under the first bass in all of them. The melodies are passages, so their last phrases may end open too.

`tools/measure.mjs` counts the same for every engine: how many phrases it answers, under how many of its basses alto
and tenor fit (the first, or any), how many end on the tonic in root position, its steps, leaps and range, its time,
and how far apart the first basses of two engines are (the share of quarters whose pitch class differs).

**A bass without alto and tenor is redone** from where they stop (`redo` in `engine/challenge.cljc`): its beginning is
kept up to the quarter where they cannot go on (or the one before), and the rest is taken from a bass of the phrase that
worked, of any engine, whose notes join it within an octave; failing every one, the bridge draws a new end, the kept
quarters held to their bass and its chord's root. The original stays; the redone bass is shown under it, what it keeps
in ink and what is new in violet, saying how many quarters it keeps and whence the rest comes. Over 80 phrases (10 of
the melodies, 70 of the held-out chorales) 648 of 876 basses without voices are redone, keeping a median of 38 % of
the original; the 223 that stop on their first quarter keep nothing, and are not redone (another engine's bass is
already there).

On the page each engine writes in a Worker of its own (`aside.mjs`, the same way as cac's), all four at once: the page is
not held while they search (on one phrase, its longest stall went from 5.3 s to 57 ms, and the four columns from 9.7 s
to 5.2 s), each column shows as its engine is done, and choosing another phrase stops what was being written. Where a
browser has no module Workers, the engines answer on the page's thread, as before.

The engine is Clojure (`engine/*.cljc`), compiled to `kairotic/*.mjs` by Squint (`node tools/compile.mjs`). Tests:
`tests/kernel.html` and `tests/page.html`.

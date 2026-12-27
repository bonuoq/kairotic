<!-- SPDX-License-Identifier: CC-BY-SA-4.0 -->
# Study 97 · Own melody

*[Leer en castellano](README.es.md)*

**A chorale's phrase in whole notes, and its own melody, quicker, among the other voices**: a first step towards chorale
preludes (discussions [#342](https://github.com/bonuoq/kairotic/discussions/342) and
[#353](https://github.com/bonuoq/kairotic/discussions/353)). A system of [Study 91](../91-topoi/)'s contract, over the
chords and voices of [Studies 95](../95-modulation/) and [96](../96-under-a-melody/).

The page is a map. The phrase, in whole notes, runs from left to right; down the side are the seven steps its own melody
can start from. A dashed cell is a place where it fits. Click one and it is placed: the harmony is made again round it,
then the alto, tenor and bass. **★** is where, in each form, it resembles the work most, and says why.

## The seven questions ([Engines that propose](../../docs/engines.md))

1. **Given**: a phrase of a chorale (one of those kept out of the counts, or one of Study 94's melodies).
2. **Ladder**: the close; the line; a chord a half note; the bass; the voices. *What goes first* turns the line and the chords over:
   the line first, and the harmony follows it, or the harmony first, and only the lines that fit it as it is.
3. **Moulds**: the melody four or eight times quicker, as it is or upside down, over the cantus or under it: eight
   forms. Models: Bach's BWV 668, and the canons by augmentation and inversion of BWV 769.
4. **Elaboration**: none yet beside the line itself.
5. **Rules**: on a half note the line has a note of the chord, or a suspension that falls a step; elsewhere a dissonance
   comes and goes by step; the 7th of a dominant falls; no 5ths or octaves in a row with the cantus; no leap of a tritone
   or a 7th; it stays on its side of the cantus. The bass has its own (below). What you place against a rule stays, with ⚠ and its reason.
6. **Moment**: none.
7. **How we know it goes well**: the counts below, and by ear.

## The harmony

Which chord follows which is counted in Bach's chorales (`steps.edn`: every chorale but one in five, a chord a quarter).
Every way of chords that goes with the cantus, the line and what you fixed is counted exactly; the tests write 1,462 of
them out one by one, and the counts and their shares agree.

A way is **drawn**, each as often as Bach takes its steps, or is **the likeliest**. The letter each note of the line has
is fixed; whether it is F or F♯ is the chord's to say. That is how the same line turns the harmony under a held note.

## The bass

Under the chords, which it never changes, each chord takes one of its notes in the bass: root, 3rd, 5th or, in a dominant
7th, the 7th. How often each has each, and how much more often than by chance the bass goes on by a step, a 3rd or a leap,
is counted (`bass.edn`) in two places to choose from: **39 preludes of Bach's Orgelbüchlein** with the melody on top, or his
**chorales**. The rules: the 7th in the bass falls a step; a leading tone in it rises, or falls to the 5th of its tonic; a
6/4 is come to and left by step; no 5ths or octaves in a row with the cantus; the last chord has its root. Every bass that
keeps them is counted, and one is drawn. Click a chord: below the chords it could be are the basses it could have, each with
its share. The one you click stays, with its chord.

Before, no dominant 7th was ever in its 2nd or 3rd inversion. Now, over 436 phrases kept out, one draw each, without a line
(the chord before the last is left out, as a phrase here is short and closes more often than a prelude):

| dominant 7ths, in % | root | 3rd | 5th | 7th |
|---|---|---|---|---|
| as in the preludes (157) | 33 | 35 | 23 | 9 |
| *Bach's preludes (251)* | *25* | *32* | *21* | *22* |
| as in the chorales (146) | 31 | 49 | 3 | 16 |
| *Bach's chorales (560)* | *15* | *46* | *3* | *37* |

**The 7th is still in the bass less than half as often as in Bach.** The counts are not why: on Bach's own chords, without
the rules, they give his figures (28 of 140 dominants in the preludes' major, where he has 31). The chords are drawn first,
without hearing the bass, and in 3 of 10 dominants the 7th has no step to fall to, or another rule refuses it.

## Does the line turn the harmony?

With a melody in whole notes and many chords, Study 96 tends to go round in V–I–V–I. The question was whether a quicker
line would change that. How often the harmony goes back to the chord it has just left, on 429 phrases of the chorales
kept out, with the same number of chords in every row (`node tools/measure.mjs`, 3 minutes; eight draws a phrase):

| | the likeliest way | drawn |
|---|---|---|
| no line | 24.1 % | 14.5 % |
| one statement | 19.3 % | 12.9 % |
| as many as go in | 13.1 % | 11.2 % |
| *Bach, the same phrases, in quarters* | *17.0 %* | |

About 1.5 chords a whole note; with 2, the figures are 22.8, 18.6 and 12.8 %, and 15.2, 13.5 and 11.3 %. So:

- **the line does turn it**, and the more of it there is, the less the harmony goes back;
- a good part of the going round came from always taking the likeliest step. A way that is drawn goes back about as
  often as Bach with no line at all. With the line all through it goes back less than he does;
- Bach's figure is from chorales in quarters. There is no corpus of chorale preludes here to compare with.

## That it fits says little

The phrase's own melody goes in 429 of 439 phrases (98 %), four times quicker in 417 and eight times in 405; with as many
statements as go in, 3.7 a phrase, over 67 % of it. But an earlier count, of two voices alone with simpler rules, found
that **the melody of another chorale fits as often as its own** (88 % both). So fitting is no reason to recommend a place. The likenesses
are, each with its name: it starts on the phrase's own note, it meets a note of the cantus or arrives on one, it is the
right way up, it answers or mirrors a statement already there. They all weigh the same: a proposal, not a count.

## The voices

Study 96's, which now hear the line: under the cantus it takes the alto's place, and over it, it is a fifth voice. If a
way of chords has no voices, or has them with a fault, others are drawn, up to 24. Over the same phrases, with the first
and the last place of each map (855 cases, `node tools/voices.mjs`), voices are found for 818 (96 %), with no fault for
722 (84 %); before the bass had its own step, 776 and 622. The rest say it with ⚠: 5ths or octaves in a row with the line, or the tenor over it.

## Not here yet

The line's invertible countermotive; more than one phrase, and what comes between them; the quick line in the bass;
figures in the voices that have no line; ternary metres; the church modes; a likeness that hears the plan of the keys.

## Files

`engine/harmony.cljc` (the chords, the ways, the draw), `engine/bass.cljc` (the bass), `engine/line.cljc` (the line and its rules), `engine/prelude.cljc`
(the map, the likenesses, the voices, the trace), compiled to `kairotic/*.mjs` by Squint (`node tools/compile.mjs`).
`steps.edn`: the counts, made by `node tools/steps.mjs`; `bass.edn`: the
bass's, by `node tools/bass.mjs`, from the chorales and from a copy of the
[Little Organ Book Dataset](https://github.com/yui-u/little-organ-analyses) (CC BY-NC 3.0), which is not kept here. Tests: `tests/kernel.html` and `tests/page.html`.

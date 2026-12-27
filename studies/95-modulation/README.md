<!-- SPDX-License-Identifier: CC-BY-SA-4.0 -->
# Study 95 · Modulation

*[Leer en castellano](README.es.md)*

**The ways from one key to another**, after Max Reger's *Supplement to the Theory of Modulation* (1904), as a system of
[Study 91](../91-topoi/)'s contract (discussions [#731](https://github.com/bonuoq/kairotic/discussions/731) and
[#353](https://github.com/bonuoq/kairotic/discussions/353)). It is a style of its own: it changes nothing in the
chorales, whose keys Study 89 judges by tables counted in Bach.

Reger modulates by reading a chord twice. G major is the V of C and also the Neapolitan of F♯, so C – G⁶ – C♯ – F♯ is a
whole modulation. Nothing in Reger is enharmonic: C♯ and D♭ are two keys, each with its own ways.

## The seven questions ([Engines that propose](../../docs/engines.md))

1. **Given**: the first key and the last.
2. **Ladder**: the way (its chords and which are read twice), then the bass (root position or 6th chord, the cadence
   with its 6/4 or without), then the voices. None changes what the one before chose.
3. **Moulds**: the 83 rereadings found in Reger's examples (`:major-V=major-N`…), each with its numbers in the book; and
   the 18 of IJzerman's enharmony, asked for apart.
4. **Elaboration**: none yet.
5. **Rules**: only what Reger puts after what. What he never does is refused, but the musician may fix it, and it stays
   with ⚠ and its reason.
6. **Moment**: none.
7. **How we know it goes well**: leaving each number out and seeing where his own way falls (below), and by ear.

## The data

`reger.edn` holds his 100 examples as progressions in our notation: 120 modulations, as 20 numbers close in major or in
minor. There is no page, text or voice leading of the book in it. Every bass was read against the score.

## The order

The ways are not offered from the shortest. A step costs what it is worth in Reger's habits: −log₂ of how often he does
it after that chord, his first tonic having habits of its own. No weight is set by hand. The ways are counted exactly,
up to 9 chords and 5 read twice, and the cheapest are found without listing the rest.

Each number left out of the habits it is judged by (`node tools/measure.mjs`, about a minute), over the 120
modulations:

- the chords of his own way come first in 37, among the first 3 in 53, the first 8 in 69 and the first 20 in 85; in 28
  they are not among the first 100;
- by length alone it would be lost: the median is 2 readings shorter than his and 69 as long;
- in 63, his way read as he reads it uses only what his other numbers do. So he does not repeat himself much, and 100
  examples are few to learn him from.

## The voices

They only let the way be heard: the four-part writing that moves least, with no parallel 5ths or octaves and whole
chords. They are not Reger's. `@kairotic/rules` is not used for them because it writes every note as a degree of one
key: under Reger's own basses its `chorale-4` finds voices in 38 of the 120.

## Through an enharmony

Beside Reger's ways the page offers those that pass through an enharmony, after chapter 9 of Job IJzerman's *Harmony,
Counterpoint, Partimento* (2018): a chord that sounds the same written for another key, and goes on from there. They are
another family of moulds, 18, each of which can be switched off:

| | Read as | Read again as | The key |
|---|---|---|---|
| 9.1 | the dominant 7th | the augmented 6th on the flat 6th | a semitone lower |
| 9.2 | the augmented 6th | the dominant 7th | a semitone higher |
| 9.3 | the diminished 7th | the diminished 7th of another key, or the one on the raised 4th | any of the four it divides the octave in |
| 9.4 | the augmented triad beside the tonic | the one on the flat 6th | major, by thirds |

`ijzerman.edn` holds 20 of its examples (prototypes, and pieces by Beethoven, Schubert, Chopin and Brahms) as
progressions in our notation, with no page, text or voice leading of the book.

- **The order is a convention here, not a count.** Reger's habits still cost his own steps. A chromatic chord costs what
  the chord it stands for would (the 7th and the diminished 7th a V, the augmented 6th a Neapolitan, the augmented triad
  a V, only after the tonic), and each way of reading it again is as likely as the next: the chapter shows them and does
  not say how often. So the two lists are apart, and their bits do not compare.
- Of the 20, the chords of 19 come among the first 8 ways between their keys. They are the shortest there are, so this
  says that the moulds are the book's, not that the order is right.
- The new key is written as near as can be to the last one. The score writes the chord twice, once for each key.
- After the chord the voices go where it asks: the 7th falls, the augmented 6th opens to the octave, the flat 6th falls
  to the dominant, and the 6/4 follows where the book has it.

## Not here yet

The omnibus (IJzerman, 9.5), where one diminished 7th leads to the next round a 6/4; and choosing the bass of a chord that is
written twice. A modulation under a given melody is [Study 96](../96-under-a-melody/).

## Files

`engine/ways.cljc` (readings, habits, count, trace), `engine/sound.cljc` (bass, voices, MEI) and `engine/load.cljc`,
compiled to `kairotic/*.mjs` by Squint (`node tools/compile.mjs`). Tests: `tests/kernel.html` and `tests/page.html`.

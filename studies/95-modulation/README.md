<!-- SPDX-License-Identifier: CC-BY-SA-4.0 -->
# Study 95 · Modulation

*[Leer en castellano](README.es.md)*

**The ways from one key to another**, after Max Reger's *Supplement to the Theory of Modulation* (1904), as a system of
[Study 91](../91-topoi/)'s contract (discussions [#731](https://github.com/bonuoq/kairotic/discussions/731) and
[#353](https://github.com/bonuoq/kairotic/discussions/353)). It is a style of its own: it changes nothing in the
chorales, whose keys Study 89 judges by tables counted in Bach.

Reger modulates by reading a chord twice. G major is the V of C and also the Neapolitan of F♯, so C – G⁶ – C♯ – F♯ is a
whole modulation. Nothing in it is enharmonic: C♯ and D♭ are two keys, each with its own ways.

## The seven questions ([Engines that propose](../../docs/engines.md))

1. **Given**: the first key and the last.
2. **Ladder**: the way (its chords and which are read twice), then the bass (root position or 6th chord, the cadence
   with its 6/4 or without), then the voices. None changes what the one before chose.
3. **Moulds**: the 83 rereadings found in Reger's examples (`:major-V=major-N`…), each with its numbers in the book.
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

## Not here yet

The enharmonic rereadings of IJzerman's chapter 9 (the augmented 6th, the diminished 7th, the augmented triad), as
another family of moulds; and a modulation under a given melody.

## Files

`engine/ways.cljc` (readings, habits, count, trace), `engine/sound.cljc` (bass, voices, MEI) and `engine/load.cljc`,
compiled to `kairotic/*.mjs` by Squint (`node tools/compile.mjs`). Tests: `tests/kernel.html` and `tests/page.html`.

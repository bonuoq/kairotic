<!-- SPDX-License-Identifier: CC-BY-SA-4.0 -->
# Study 96 · Under a melody

*[Leer en castellano](README.es.md)*

**A modulation under a melody that is given**: where the harmony can turn to another key, and with which chord. The
chords and the readings are [Study 95](../95-modulation/)'s (Max Reger's, and the enharmonies of chapter 9 of Job
IJzerman's *Harmony, Counterpoint, Partimento*); what is new is that they have to fit a melody. A system of
[Study 91](../91-topoi/)'s contract (discussions [#731](https://github.com/bonuoq/kairotic/discussions/731) and
[#353](https://github.com/bonuoq/kairotic/discussions/353)). It changes nothing in the chorales of Studies 89 and 94.

The page is a map. The melody runs from left to right; down the side are the keys its last note can close in. A cell
with a chord is a **door**: there that chord is read again, in the key where the phrase ends. Open one, and the chords
before and after it are proposed, to be changed one by one.

## The seven questions ([Engines that propose](../../docs/engines.md))

1. **Given**: the melody and the key it starts in. The melodies are Study 94's, the held-out chorales, or one of your
   own, written as `G4 | C5:2 B4 A4 | G4:4`.
2. **Ladder**: where the chord may change (every quarter, the strong ones, each note, or turned over by hand); the door;
   the chords around it, with as many as you ask for; the bass; the voices. None changes what the one before chose.
3. **Moulds**: Study 95's rereadings, 83 of Reger and 18 of IJzerman; each can be switched off.
4. **Elaboration**: none yet.
5. **Rules**: a chord starts under a note that is its own; a weak quarter come to and left by step may pass over a chord
   that is held; a chord goes where Reger, or the enharmony, takes it; the last tonic comes from its dominant. What you
   fix against a rule stays, with ⚠ and its reason.
6. **Moment**: none.
7. **How we know it goes well**: whether Bach's own doors are among those offered (below), and by ear.

## Several chords under one note

*Each quarter lasts* a half or a whole note: the melody becomes the long notes of a chorale prelude, and the harmony
turns around each of them. One note can be the root of a chord, the third of the next and the fifth of another, and the
door may open in the middle of it.

## The count and the order

Every way is counted exactly, by a graph with a state for each reading reached (over 2⁵³, as many figures as a number in
JavaScript holds). The tests write the ways of seven short melodies out one by one, and the counts agree.

The order is Study 95's: a step costs −log₂ of Reger's share of it. A chord that is held costs nothing, so the cheapest
way of all would be the one that moves least. For that reason no number of chords is better than another: there is the
likeliest way with each, and a slider. The first one shown has about a chord a strong quarter, and no more than one a
note. Among ways as dear as each other, the one shown first has its chords on strong quarters.

## Bach's own doors

`node tools/measure.mjs` (12 seconds), over the 781 phrases of the chorales, of 2272, that start in one key and end in
another. Nothing here was fitted to them. In 593 the last note is of the last key's tonic chord. Of those, where Bach
goes into his last key is compared with the doors, and with a place drawn at random:

| | a way found | a door where Bach has his | at random |
|---|---|---|---|
| Reger's moulds, one rereading | 344 (58 %) | 68 % | 58 % |
| with the enharmonies | 384 (65 %) | 79 % | 65 % |
| with two rereadings | 435 (73 %) | 92 % | 85 % |
| one rereading, chords on strong quarters only | 182 (31 %) | 41 % | 40 % |

The two last columns are over the phrases with a way. So the doors do fall where Bach turns more than chance would, by
ten to fourteen points with a rereading, and it is a small difference: a phrase is short and has few places. The
likeliest door alone is his in 36 % (29 % at random), so the order says little about him, as it is Reger's. On strong
quarters only there is nothing: Bach's chords change on weak ones too. Where no way is found it is mostly because the
phrase does not close from a dominant to a tonic, which is all this study knows how to do.

## The voices

- **A chorale**: the melody is the soprano, and alto, tenor and bass move least under it. A held chord is set again
  where the melody goes to another of its notes. If the habitual bass leaves no room for the voices, one chord or two
  are turned over, and the page says which. Under Study 94's melodies, voices are found for 79 of the 80 ways tried.
- **An accompanied melody**: four voices of their own under the melody, which is left free, as Study 94's continuo
  leaves it. Clashes between the two are not judged.

Study 94's fillings are not used: they write every note as a degree of one key.

## Not here yet

More than one phrase at a time; half and plagal closes; eighths in the melody; figuration in the voices under a long
note; the omnibus.

## Files

`engine/under.cljc` (the graph, the doors, the ways, the trace), `engine/voices.cljc` (bass and voices),
`engine/melody.cljc` (the melodies), `engine/score.cljc` (what is written and what sounds), compiled to
`kairotic/*.mjs` by Squint (`node tools/compile.mjs`). Tests: `tests/kernel.html` and `tests/page.html`.

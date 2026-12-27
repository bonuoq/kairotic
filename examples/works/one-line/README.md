# One line, two ways

*[Leer en castellano](README.es.md)*

One line of sixteen long notes, filled with short ones in two ways: as a lute strain of Dowland's time, plain first and
then broken in its repeat, and as a Central Javanese gamelan, where the line and the parts that fill it sound at once.
The two musics share a way of making much out of little; we found no source that says one came from the other.

[Open it in Kairotic](https://bonuoq.github.io/kairotic/?work=one-line), press ▶ and `:start`. To make it again: `node site/build.mjs`, and then
`node examples/works/make.mjs out one-line`.

## What to listen to

- **The line** (`line`). Each group of four falls four steps, as the first notes of *Flow, my tears* do. Drag a note: the
  two musics and the two scores follow.
- **Lute.** The short notes **leave** from each long one, and go to the next. The plain line is heard before, so the ear
  can look for it inside the broken one.
- **Gamelan.** The short notes **arrive**: they take the long ones in pairs, play both before the second sounds, and the
  peking ends with it. In the score they are written before that beat. A cycle ends, and begins, with the gong.
- **`:per 2`, `4`, `8`** is how many short notes go in a long one. The short notes keep their speed and the line slows
  down, as when a gamelan changes *irama* (its *lancar*, *tanggung* and *dados*). It is not a practice of the lute: here
  it lets the two be compared.
- **`tuning`** takes the bronze from five equal steps to the scale of the lute. With the same notes, what is left is the
  way of filling.

## What it simplifies

This is an exercise, not a transcription of either music. The line was made for this example and is no traditional piece.

**Lute.** The figures are a few written for this example, always in the same order: a player chose them, and those of
Dowland are not copied. The strain stays on the white notes, with none of the raised notes of its cadences. The lower
voice goes in tenths, and to an octave where a group ends. A real pavan has three strains, and more voices.

**Gamelan.** The tuning is five exactly equal steps: real ones only come near, and no two gamelans are the same. There
is no voice, *rebab*, *gendèr*, *gambang* or drum, and it is the drum that leads the changes of *irama*, little by little;
here they are sudden. The two bonangs only pick the notes in pairs, and the peking always doubles in one way. With
`:per 2` the bonangs are our deduction from the denser patterns. The cycle has sixteen notes, as a *ketawang*. The sounds
are rough synthetic ones. The staff shows the nearest notes.

## Files

`line.cljs`, `divisions.cljs` and `gamelan.cljs` are three components: data first, then functions from the line to
patterns and to a tree for the score. `sounds.edn` has the sounds, in Faust. [`../one-line.edn`](../one-line.edn) puts the
patch together in the REPL, each step with its why.

## Sources

- Sumarsam, *Introduction, Theory, and Analysis: Javanese Gamelan* (2023), for the peking, the bonangs and the cycle:
  [sumarsam.faculty.wesleyan.edu](https://sumarsam.faculty.wesleyan.edu/files/2023/01/INTRO_THEORY_ANALYSIS-.pdf).
- R. Vetter, “Formal Aspects of Performance Practice in Central Javanese Gamelan Music”, *Balungan* 13, for *irama*:
  [gamelan.org](https://gamelan.org/wp-content/uploads/2025/08/v13_formalaspects_vetter.pdf).
- The Open University, on Sweelinck's *Pavana Lachrimae*, whose repeats are broken with formulas learned by heart:
  [fass.open.ac.uk](https://fass.open.ac.uk/sites/fass.open.ac.uk/files/files/music/A%20Level%20Music%20Sweelinck%20Pavana.pdf).
- Ornithoparchus, *Micrologus*, translated by Dowland (1609), book IV, for the voices a tenth apart.

Licence: code MPL-2.0; this text CC BY-SA 4.0.

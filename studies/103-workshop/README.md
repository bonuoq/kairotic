<!-- SPDX-License-Identifier: CC-BY-SA-4.0 -->
# Study 103 · Workshop

*[Leer en castellano](README.es.md)*

**A work studied by taking it apart and putting it back.** Nine bars of Beethoven's Sonata op. 5 no. 2 for cello and piano (Allegro, bars 26
to 34) become three exercises, one for each way of studying: read the music, free the hand, decide what the phrase says. Two more come from other
places of the sonata: the end of the Adagio, where what is played is the silence, and the way back to the theme in the Rondo
([#650](https://github.com/bonuoq/kairotic/discussions/650), [#613](https://github.com/bonuoq/kairotic/discussions/613)).

## Try it

1. Say whether you play the cello or the piano, and how the page hears you: the computer's keys, MIDI or the microphone.
2. **The ladder.** Read the frame at sight. *Count me in* gives three beats; then it tells what sounded and where you stopped, without a mark. Climb a
   level when it goes. Below, the page keeps in half light the notes the level leaves out.
3. **The leap.** The figure of bars 28, 30 and 32 by itself, in five leaps and twelve keys. With a fifth, in G minor, it is what the cello plays.
4. **The phrase.** Write first what these bars are like. Then drag the three numbers, or start from one of three readings, and hear it. The weights go
   with you: the tune sounds so on the ladder too.

5. **Playing the silences** (Adagio, bars 39 to 44). Hold the button, or the space bar, and a gesture sounds; let go and it is silent. How long each
   silence lasts is kept, beside how long it is written and who breaks it. Hear it with yours and as it is written, or drag one.
6. **The door home** (Rondo, bars 158 to 168). A figure of four notes looks for the chord on which the theme returns, one note and one semitone at a
   time. Each arrow says how many ways are left. Beethoven's is shown when you ask. Then, improvise it: four and a half bars with nothing but the pulse.

## A recipe makes an exercise

[`recipes.edn`](recipes.edn) says how the bars become each exercise, and can be rewritten at the foot of the page:

| recipe | what it says | what it makes |
|---|---|---|
| `:ladder` | which notes stay at each level, and why | a score for each level |
| `:leap` | which figure to look for, what is kept, what varies | a sequence, in every leap and key |
| `:phrase` | which notes are what in the figure, and three readings | a weight for each note |
| `:silences` | which bars, and what breaks the last silence | the gestures and the silences between them, read from the score |
| `:door` | where the figure is, what may move, which chord opens | every way from one to the other, counted |

A recipe of another movement names its work (`:work`).

The pages are a notebook of [Study 98](../98-notebook/README.md), whose model is used as it is. What is heard is judged by
[Study 81](../81-exercises/)'s rubric, which now takes the bars of a work as its material (`:source :work`). What to do next is offered with its
why, and never taken by itself.

It serves these principles of [#650](https://github.com/bonuoq/kairotic/discussions/650): up and down the ladder of abstraction, show what is
possible, the instrument edits too, and the musician decides.

## Counted: a reduction does not find the levels

The hypothesis was that [Study 61](../61-reduction/)'s reduction, made for chorales, would write the ladder. It does not
([`tools/levels.mjs`](tools/levels.mjs)). Beat by beat, its best level has the note written by hand in 16 of the 23 beats of the second level, as many as
the bars not reduced at all, and in 14 of the 25 of the frame. Reducing further makes it worse. The climb's notes come on the upbeat, and the
reduction prefers what falls on the beat. So the levels are written by hand, and the recipe says so.

## Counted: the ways to the door

With one voice moving a semitone at each half bar, or none, between D4 and D5, the seven steps give 44,247 ways to end with F♯, A and C in the figure.
The shortest has three steps. Beethoven has the chord in four, leaves it in bar 165 moving two notes at once, and comes back: that step is outside what
the recipe lets you do.

## What is missing

- The levels are one reading of these bars, by hand. Another musician may hear another frame: it is written in the recipe.
- It has been tried with simulated notes, not yet with a cello, a piano or a microphone in a room.
- The microphone hears one note at a time, so the pianist needs MIDI. Its sound is plain, two oscillators, enough to compare weights.
- What is judged is which notes and when. How loud they were played is not heard yet, so the page cannot say which reading you made.
- The silences are played with one button by one person. Between two players, who breathes for whom is what matters, and that is not here.
- What is improvised on the way to the door is not heard by the page: it only keeps time.
- Rhythm in both hands, singing, preludes and other places of the sonata are later steps.

## What it is made of

[`works/op5-2-allegro.mei`](works/op5-2-allegro.mei): bars 1 to 39 encoded for this study and read against two printed editions, one of them
Augener's of 1918; slurs and dots are there where both have them. [`op5-2-adagio.mei`](works/op5-2-adagio.mei) (bars 39 to 44)
and [`op5-2-rondo.mei`](works/op5-2-rondo.mei) (bars 158 to 168) are read against one modern printed edition. The music is in the public domain and the encoding is MPL-2.0.
[`score.mjs`](kairotic/score.mjs) reads and writes it, [`workshop.mjs`](kairotic/workshop.mjs) makes the exercises, with [`silences.mjs`](kairotic/silences.mjs) and [`door.mjs`](kairotic/door.mjs), [`sound.mjs`](kairotic/sound.mjs) sounds them,
[`page.cljs`](kairotic/page.cljs) is the page, and the notebook is in [`notebooks/`](notebooks/). Verovio draws the scores.

## Tests

`node tests/studies.mjs <url> 103-workshop` runs the kernel's and the page's. The kernel's alone:
`node -e 'import("./studies/103-workshop/tests/kernel.mjs").then(async m => process.exit(m.report(await m.run())))'`.

# One round, two ways

*[Leer en castellano](README.es.md)*

One round of twelve chords, played as Shona mbira music plays it and as a jazz quartet does, on the same clock. A knob
goes from one to the other without losing the place in the round. The two musics share a way of organizing time; we
found no source that says one came from the other.

After `node site/build.mjs`, `node examples/works/make.mjs out one-round` makes the work and saves it as a `.kairotic`:
open it from ☰ → Sessions → *Open a file…*, press ▶ and `:start`.

## What to listen to

- **The round** (`round`). Its chords are the standard sequence Andrew Tracey describes: each stands a 3rd or a 4th above
  the last, and lasts four pulses of the 48. Click a chord and the round begins there. Is it as easy to notice in the
  mbira as in the jazz?
- **Mbira.** Two parts a pulse apart, each in the silences of the other. Each goes round three notes in six pulses while
  the chord changes every four: the beat can be heard in more than one place.
- **Jazz.** Twelve pulses are a bar of 4/4 with its beats in three, so the same chords come three to a bar of four.
- **`tuning`** takes the mbira from seven equal steps to the scale of the piano; **`swing`** and **`behind`** are how long
  the long note is and how late the soloist comes.

## What it simplifies

This is an exercise, not a transcription of either music.

**Mbira.** The tuning is seven exactly equal steps: real ones only tend to that, and differ from one instrument to
another. The figures were written for this example and are not from a traditional piece. Nothing varies from one round to the
next, though in performance it does; there is no voice and no ceremony. The buzz and the hosho (the rattle) are rough
synthetic sounds. The staff shows the nearest notes, for it has no sign for these steps.

**Jazz.** The solo and the piano's answers are written and repeat: nobody improvises or listens to anybody, which is the
heart of this music. The swing and the delay do not change on their own, and a ride cymbal stands for the drums. The score writes
even eighths under the word *swing*; the delay and the cymbal are not in it.

## Files

`round.cljs`, `mbira.cljs` and `jazz.cljs` are three components: data first, then functions from the round to patterns
and to a tree for the score. `sounds.edn` has the sounds, in Faust. [`../one-round.mjs`](../one-round.mjs) puts the
patch together in the REPL, each step with its why.

## Sources

- Andrew Tracey, “The System of the Mbira”, *African Music*, 128–149 (from a paper of 1988):
  [journal.ru.ac.za](https://journal.ru.ac.za/index.php/africanmusic/article/download/1229/656/658).
- Martin Scherzinger, “Temporal Geometries of an African Music”, *Music Theory Online* 16.4 (2010):
  [mtosmt.org](https://mtosmt.org/issues/mto.10.16.4/mto.10.16.4.scherzinger.html).

Licence: code MPL-2.0; this text CC BY-SA 4.0.

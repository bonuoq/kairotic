# One sound, two ways

*[Leer en castellano](README.es.md)*

One low E and its harmonics, used in two ways: as a throat singer or a jaw harp player does in Mongolia, who draws a melody
from them, and as Gérard Grisey does at the beginning of *Partiels* (1975), who gives each one to an instrument until they
are heard as one sound. **One takes a melody out of a timbre; the other makes a timbre out of many notes.** We found no
source that says Grisey knew throat singing. There is a link nearby: Stockhausen's *Stimmung* uses overtone singing, and it
did influence him.

[Open it in Kairotic](https://bonuoq.github.io/kairotic/?work=one-sound), press ▶ and `:start`. To make it again:
`node site/build.mjs`, and then `node examples/works/make.mjs out one-sound`.

## What to listen to

- **The sound** (`sound`) is drawn as a spectrogram: time goes right and pitch up, a line for each harmonic. The dots are
  the harmonic a mouth brings out in each beat; the bars, how loud each harmonic is. Under it, `spectrogram~` draws what
  sounds, over the same sixteen beats: a melody of harmonics over lines that do not move, or lines that come in one by one.
- **Singer.** The low note does not move. The mouth makes one of its harmonics much louder than the rest, and what was
  colour is heard as a melody. Drag a dot to change it; take it to the bottom, and the singer breathes.
- **`:by :harp`.** The same melody on a jaw harp: a steel reed gives the low note, and the mouth chooses the harmonic. The
  reed is plucked in a rhythm of its own, which changes from beat to beat; the score writes it.
- **Ensemble.** The trombone and the double bass give the low E; then each harmonic comes in, from low to high, on an
  instrument. Up to when do you hear many notes, and from when a single sound? Drag a bar: that instrument plays louder.
- **`drift`** takes the harmonics out of tune with the low note, in the three. Harmonic *n* goes to n^(1 + 0.04 · drift)
  times the low note, so the high ones go further: above 0 the series is stretched, below 0 compressed, and at 1 or −1 each
  octave is a quarter tone wider or narrower, and the sixteenth harmonic a whole tone away. Then the sound of the ensemble
  comes apart, and the melody of the singer or of the jaw harp leaves its drone. The drawing
  shows where each harmonic goes, and in grey where it was. An ensemble can do it; a real voice or a
  real reed cannot, since their harmonics go with their low note.

## What it simplifies

This is an exercise, not a transcription of either music.

**Throat singing.** The melody was written for this example and is not traditional. It keeps to harmonics 6, 8, 9, 10 and
12, as is described of singers of Tuva and Mongolia, who avoid the 7th and the 11th to stay pentatonic; the component lets
you use them. There is one plain way of singing, with none of the styles, ornaments or words, and nothing of the places and
the reasons for which it is sung. The voice is a rough synthetic one: a source and two resonances on the same harmonic.
**The jaw harp** plays the singer's melody, not one of its own, in a rhythm
written for this example; we found no source on how it is played in Mongolia.

***Partiels.*** Only the idea of its opening is here, with none of its score. The clarinet on the third harmonic and the
cello on the fifth are Grisey's; the rest of the sharing out is ours, as are the loudness of the bars, set by a description
of the trombone's analysis and not by its figures. The entries are regular and there are sixteen beats: the piece takes its
time, and repeats and changes the breath. `drift` is a simple formula in place of Grisey's own way out of the harmonic
series. As in the piece, each instrument plays the nearest quarter tone; the voice and the jaw harp
glide, and only their score is rounded.

## Files

`sound.cljs`, `khoomii.cljs` and `partiels.cljs` are three components: data first, then functions from the sound to patterns
and to a tree for the score. `sounds.edn` has the sounds, in Faust. [`../one-sound.edn`](../one-sound.edn) puts the patch
together in the REPL, each step with its why.

## Sources

- UNESCO, [Mongolian traditional art of Khöömei](https://ich.unesco.org/en/RL/mongolian-traditional-art-of-khoomei-00396).
- T. Levin and M. Edgerton, “The Throat Singers of Tuva”, *Scientific American* (1999), for the harmonics used and avoided:
  [gauss.dartmouth.edu](https://gauss.dartmouth.edu/~m5f10/Levin1999SciAm_tuvan_throat_singing.pdf).
- M. Castellengo and N. Henrich Bernardoni (2014), measurements of singers of Mongolia and Tuva; some sing over a low note
  near this E: [lam.jussieu.fr](https://www.lam.jussieu.fr/Membres/Castellengo/publications/2014b-MC-NH%20Isma.pdf).
- C. Bergevin and others, “Overtone focusing in biphonic Tuvan throat singing”, *eLife* (2020), for the two resonances:
  [ncbi.nlm.nih.gov](https://pmc.ncbi.nlm.nih.gov/articles/PMC7064340).
- R. Hasegawa, “Gérard Grisey and the ‘Nature’ of Harmony” (2009), for the opening of *Partiels*:
  [hasegawa.research.mcgill.ca](https://hasegawa.research.mcgill.ca/pdf/Hasegawa-Grisey_and_the_Nature_of_Harmony_2009.pdf).
- “Partiels”, [Wikipedia](https://en.wikipedia.org/wiki/Partiels), for the loudness of the harmonics and the quarter tones.
- J. Anderson, “A Provisional History of Spectral Music”, for *Stimmung*:
  [music.arts.uci.edu](https://music.arts.uci.edu/abauer/5.4/readings/Anderson_provisional_history_spectral.pdf); and
  L. Cagney, in *The Routledge Companion to Modernism in Music*, for its influence on Grisey:
  [music.arts.uci.edu](https://music.arts.uci.edu/abauer/5.4/readings/Cagney_Routledge_Companion_Musical_Modernism.pdf).

Licence: code MPL-2.0; this text CC BY-SA 4.0.

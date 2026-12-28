<!-- SPDX-License-Identifier: CC-BY-SA-4.0 -->
# Study 99 · Mixed score

*[Leer en castellano](README.es.md)*

**Mixed music in a contemporary language, written in one tree.** Thirty-two seconds for cello and electronics, invented
for this study, on three staves over one time:

1. **The notes**, on the continuum: dynamics, hairpins, slurs, cents, a glissando and extended techniques.
2. **The action**: the bow between fingerboard and bridge, a stroke whose height is its place and whose thickness is its
   weight.
3. **The electronics**: sound objects in Hz, over the spectrogram of the sound they make.

It asks what the tree and the continuum lack to write such music (discussion
[#217](https://github.com/bonuoq/kairotic/discussions/217)). Nothing in the core has changed for it.

It serves three principles of [#650](https://github.com/bonuoq/kairotic/discussions/650): immediate connection (a curve
is heard while it is dragged), linked views (the score, its data and its sound), and the musician decides (the signs are
yours to write).

## The data

Everything is in the tree; there is no second document. [`fragment.edn`](kairotic/fragment.edn):

```clojure
[:note {:id "n4" :pitch "bb3" :cents -31 :dur 3 :dyn "p" :text "into the sound" :tech :harmonic :slur "n5"}]

[:param {:name :bow-position :value 0.4 :to 0.75 :dur 4}]     ; 0 the fingerboard, 1 the bridge

[:rest {:dur 2 :id "scratch"
        :object {:kind :complex :dur 7 :like "a bow, crushed" :density 1
                 :hz  [[0 110] [0.35 260] [1 1900]]           ; where it is
                 :lo  [[0 60] [0.5 90] [1 1100]]              ; the edges of its spectrum
                 :hi  [[0 400] [0.4 1500] [1 3600]]
                 :amp [[0 0] [0.2 0.9] [0.6 0.7] [1 0]]
                 :grain {:rate [[0 34] [1 6]] :gap 0.7}}}]
```

- **A sign is an entry of EDN** ([`signs.edn`](kairotic/signs.edn)): its name, what the player does, its strokes as SVG
  paths in staff spaces, and what the stand-in cello does with it. Write one on the page and it is on the palette, in the
  score and in the sound. The strokes are our own; no music font is used.
- **A sound object** begins on a rest and lasts what its `:dur` says, over the barlines and over other objects. Its curves
  are points, as a note's `:gliss` is.
- **The MEI keeps all of it.** The notes, dynamics, hairpins and words are MEI that any program reads. Slurs, techniques, the
  bow and the sound objects go beside them as Kairotic's data, with the signs the piece uses. The page checks, after each
  change, that the MEI reads back as the same tree.

## The electronics' notation

After Mattias Sköld, [*The Visual Representation of Timbre*](https://www.tenor-conference.org/proceedings/2020/14_Skold_tenor20.pdf)
(TENOR 2020), simplified: ● pitched, ◆ inharmonic, ■ noise, on an axis in Hz with the lines of a grand staff at their true
pitch; the width of the spectrum; a standing comb for its density, a lying one for its grains; what it is like, in brackets.
Two things differ. The edges of the spectrum are drawn all along the sound, because here they can be dragged. The extra
strokes that he dashes are solid: in Kairotic, dashed means not written yet.

A notation is not its sound. That is why the spectrogram stays behind the signs, and why the sound is made from the very
curves that are drawn. Three staves for the string, the gesture and the sonogram come from Bihe Wen's work (TENOR 2025).

## What it is made of

- [`kairotic/mixed.cljs`](kairotic/mixed.cljs): reads the tree and draws the staves (pure functions).
- [`kairotic/sound.mjs`](kairotic/sound.mjs): makes the samples and their spectrogram. The electronics are sums of
  partials: up to 96 that wander, for noise. The same data gives the same samples.
- [`kairotic/page.cljs`](kairotic/page.cljs): the page. Each note and each object has a sound of its own, made again only
  when what it depends on changes.

**The cello is a stand-in**, to hear where the player is. It is not an instrument model and does not claim to sound like one.
What it does do is follow the bow: brighter near the bridge, rougher with weight. Untick it to hear the electronics alone.

## What is missing

- The meter is the only time there is: no free sections with cues, and nothing follows a player.
- An object cannot be moved in time or added with the mouse; its rest, its curves and its duration can be written as text.
- The electronics are only what these curves can make. A recorded sound, with its spectrogram, is not in it yet.
- Close notes with signs can collide, as in any notation spaced in proportion to time.

## Tests

`node tests/kernel.mjs` tests the sound: where the energy is, against the curves. `node tests/studies.mjs <url> 99-mixed-score`
also runs the page's tests.

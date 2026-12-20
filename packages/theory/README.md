# @kairotic/theory

*Official package of [Kairotic](https://github.com/bonuoq/kairotic) · [all packages](../README.md)*

Music theory you can see and touch: what sounds, as geometry (the engines that write music, `comes` among
them, are in [`@kairotic/cac`](../cac/); rhythm as geometry in [`@kairotic/rhythm`](../rhythm/)). Each class draws itself in the patch
(with the shapes of the core, in the theme's colours) and its parts can be pressed.

| Class | What it shows and sends |
|---|---|
| `pcclock [notes] [midi]` | a pitch-class set on the clock face (C at the top): its polygon, the sets before it fading behind, its axes of symmetry by inversion; its **prime form** (left), **interval vector** (middle) and the pitch class pressed (right) |
| `fourier [notes] [midi]` | the six **Fourier coefficients** of the distribution of pitch classes — f1 chromatic, f2 dyadic, f3 triadic, f4 octatonic, f5 diatonic, f6 whole-tone — each a point in its circle with its trail; magnitudes (0…1) on the left, phases (degrees) on the right |
| `tonnetz [notes] [midi]` | the **Tonnetz** (fifths across, major and minor thirds up): the nodes that sound, the triads they contain, and the **path of the harmony** — each triad found joined to the ones before, on the copy of the lattice nearest the last; the triad (`:C`, `:am`…) on the left, the pitch class pressed on the right |

The three views take the same messages: a **list of pitches** — Hz, as a `keyboard`, `midiin`, a `player` or `pitch~` send them, or MIDI (or 0…11) with the word `midi` — is the set; a **list of 12
values between 0 and 1** is a chroma (from `chroma~` of `@kairotic/analysis`); a **number** is one
note, and the last `notes` of them are the set (4, or 3 for `tonnetz`); `:clear` empties it.

```clojure
(box :b1 "adc~ 1" 40 30)
(box :b2 "chroma~" 40 90)
(box :b3 "tonnetz" 40 160)
(box :b4 "fourier" 440 160)
(connect :b1 0 :b2 0) (connect :b2 0 :b3 0) (connect :b2 0 :b4 0)
```

Sing or play: the Tonnetz follows the triads and draws their path, the coefficients their trails.
From a score, connect what `mt play` or a `player` plays (Hz) or what a `reader` reads from a canvas hz.

Writing one of its classes in a work brings the package into it. Licence: [MPL-2.0](../../LICENSE).

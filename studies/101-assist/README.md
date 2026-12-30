<!-- SPDX-License-Identifier: CC-BY-SA-4.0 -->
# Study 101 · Assist

*[Leer en castellano](README.es.md)*

**Someone who listens while you write, wired back to the tree.** A melody over a bass, written in a tree's continuum. One wire takes the
tree to a `cac assist`; another brings back what it has to say. On the tree itself it marks what breaks its rules, with the reason, and, when
asked, shows what could come next and how a line could reach the end. Without the wires nobody listens
([#650](https://github.com/bonuoq/kairotic/discussions/650), [#323](https://github.com/bonuoq/kairotic/discussions/323)).

## Try it

1. The D minor bass comes with a melody begun. Its fourth note makes parallel octaves: it has its ⚠, and it stays.
2. The violet notes are what could come next. <kbd>←</kbd> <kbd>→</kbd> go from one to another, <kbd>↵</kbd> keeps one. Or write any other
   with <kbd>a</kbd>…<kbd>g</kbd>: it is written, whatever the assistant thinks. The same letter again repeats the note; the ghost of the same note holds it.
3. <kbd>⌥</kbd><kbd>↵</kbd> shows or hides the ghosts; <kbd>⇧</kbd><kbd>⌥</kbd><kbd>↵</kbd> offers whole lines to the end.
4. Click a note, of the melody or of the bass, and move it with <kbd>↑</kbd> <kbd>↓</kbd>. A note of the melody shows what else could stand there, and
   what the whole voice would then break.
5. Switch a rule off from its warning, or drag what it prefers, and look at the text of its box.
6. Take the wire back away: the warnings are only in the box. Or wire a second assistant, with other rules.

## Two wires

`tree → cac assist → tree` is a loop, and it holds because nothing in it is written by itself. What comes back is of two kinds, neither of them the tree's
data: **marks** on its notes, and **ghosts** of what could be there. The tree changes only when the musician writes a note or keeps a ghost, as one step
of its history; then it goes out again, and it is judged again.

## Warn, go on, reach the end

- **Warnings are always there** while the wires are. The voice is judged unfinished, up to its first silence, and every breach is told, not
  only the first.
- **What comes next is counted, not guessed.** Each note says what it does and how many ways to the end it leaves, exactly; each note refused says
  why. A broken rule does not stop the count: what is written is taken as it is, and the rules choose only what follows.
- **Lines to the end lie along one criterion**, from none of it to all of it: with many leaps or with few, with the bass or against it. No two are nearly
  the same. They are found by a search that keeps the cheapest 120 at each step, so each is good but not proved the best.

## An assistant is a style, as data

Everything done to it is written in its box:

```clojure
cac assist [:style {:extends [:partimento-1 "1.0.0"]
                   :rules   [[:parallels false]]
                   :weights {:leap-size 4 :contrary-after-leap 4.8 :leap-after-leap 2.4}}]
```

The rules, their costs and the count are those of `@kairotic/rules`, unchanged. What this study adds is the three questions it asks them, in
[`assist.mjs`](kairotic/assist.mjs), and answers in the form of [Engines that propose](../../docs/engines.md).

It serves these principles of [#650](https://github.com/bonuoq/kairotic/discussions/650): show what is possible, nothing without its why, and
the musician decides.

## What is missing

- One pulse: the bass's shortest note. It hears the melody where each unit begins, and nothing in between.
- The bass has to be written first, and the melody is the only voice judged. A chorale's four voices are a later step.
- The styles are old ones, tonal or modal. Other music needs its own rules.
- A note repeated and a note held are the same to these rules.
- **The app has no `cac assist` yet.** The way back exists in part: today a tree that comes on a tree box's inlet is a ghost of it, sent on and heard, and
  written when it is kept; its own ghost come back is known for an echo. What is missing is that a tree box take marks that are not written, and several ghosts at one
  place. `cac judge` stays as it is, for a voice that is complete.

## What it is made of

[`assist.mjs`](kairotic/assist.mjs), the page [`page.cljs`](kairotic/page.cljs), and its basses, [`pieces.edn`](kairotic/pieces.edn), written for
this study. The tree is drawn and edited with the app's own continuum.

## Tests

`node tests/studies.mjs <url> 101-assist` runs the kernel's and the page's; `node studies/101-assist/tests/kernel.mjs` runs the kernel's alone.

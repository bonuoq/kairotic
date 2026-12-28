<!-- SPDX-License-Identifier: CC-BY-SA-4.0 -->
# Study 101 · Judge

*[Leer en castellano](README.es.md)*

**A wire to somebody who listens while you write.** A melody over a bass, written in a tree's continuum. The tree is wired to a
`cac judge`, and the judge answers on the tree itself: it marks what breaks its rules, with the reason, and, when asked, shows what
could come next and how a line could reach the end. Without the wire nobody judges
([#650](https://github.com/bonuoq/kairotic/discussions/650), [#323](https://github.com/bonuoq/kairotic/discussions/323)).

## Try it

1. The D minor bass comes with a melody begun. Its fourth note makes parallel octaves: it has its ⚠, and it stays.
2. The violet notes are what could come next. <kbd>←</kbd> <kbd>→</kbd> go from one to another, <kbd>↵</kbd> keeps one. Or write any other
   with <kbd>a</kbd>…<kbd>g</kbd>: it is written, whatever the judge thinks. The same letter again repeats the note; the ghost of the same note holds it.
3. <kbd>⌥</kbd><kbd>↵</kbd> shows or hides the ghosts; <kbd>⇧</kbd><kbd>⌥</kbd><kbd>↵</kbd> offers whole lines to the end.
4. Click a note, of the melody or of the bass, and move it with <kbd>↑</kbd> <kbd>↓</kbd>. A note of the melody shows what else could stand there, and
   what the whole voice would then break.
5. Switch a rule off from its warning, or drag what the judge prefers, and look at the text of its box.
6. Wire a second judge, with other rules, or take the wire away.

## Warn, go on, reach the end

- **Warnings are always there** while the wire is. The voice is judged unfinished, up to its first silence, and every breach is told, not
  only the first.
- **What comes next is counted, not guessed.** Each note says what it does and how many ways to the end it leaves, exactly; each note refused says
  why. A broken rule does not stop the count: what is written is taken as it is, and the rules choose only what follows.
- **Lines to the end lie along one criterion**, from none of it to all of it: with many leaps or with few, with the bass or against it. No two are nearly
  the same. They are found by a search that keeps the cheapest 120 at each step, so each is good but not proved the best.

## A judge is a style, as data

Everything done to the judge is written in its box:

```clojure
cac judge [:style {:extends [:partimento-1 "1.0.0"]
                   :rules   [[:parallels false]]
                   :weights {:leap-size 4 :contrary-after-leap 4.8 :leap-after-leap 2.4}}]
```

The rules, their costs and the count are those of `@kairotic/rules`, unchanged. What this study adds is the three questions it asks them, in
[`judge.mjs`](kairotic/judge.mjs), and answers in the form of [Engines that propose](../../docs/engines.md).

It serves these principles of [#650](https://github.com/bonuoq/kairotic/discussions/650): show what is possible, nothing without its why, and
the musician decides.

## What is missing

- One pulse: the bass's shortest note. The judge hears the melody where each unit begins, and nothing in between.
- The bass has to be written first, and the melody is the only voice judged. A chorale's four voices are a later step.
- The styles are old ones, tonal or modal. Other music needs its own rules.
- A note repeated and a note held are the same to these rules.
- **The box of the app does not do this yet.** Today `cac judge` reads only complete voices, tells the first breach, and cannot mark or suggest on the
  tree wired to it: that needs an addition to the packages' `api`. This study is where to try whether it is worth it.

## What it is made of

[`judge.mjs`](kairotic/judge.mjs), the page [`page.cljs`](kairotic/page.cljs), and its basses, [`pieces.edn`](kairotic/pieces.edn), written for
this study. The tree is drawn and edited with the app's own continuum.

## Tests

`node tests/studies.mjs <url> 101-judge` runs the kernel's and the page's; `node studies/101-judge/tests/kernel.mjs` runs the kernel's alone.

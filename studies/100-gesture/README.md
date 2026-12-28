<!-- SPDX-License-Identifier: CC-BY-SA-4.0 -->
# Study 100 · Gesture

*[Leer en castellano](README.es.md)*

**A piano part written in gestures, and electronics that listens to how they are played.** In a score like those of György
Kurtág's *Játékok*, a sign asks for a gesture and the exact note matters less. Electronics that waits for notes has little to hold on to
there. This one hears where the sound goes, how strong it is, how dense, and when it stops
([#719](https://github.com/bonuoq/kairotic/discussions/719), [#284](https://github.com/bonuoq/kairotic/discussions/284)). The signs and the piece
are our own.

## Try it

1. Put on headphones (through loudspeakers the electronics would hear itself) and turn the microphone on. Leave a second of silence.
2. **Teach them all, one after another.** The page asks for each sign six times, soft, loud, low, high, and goes on by itself: your hands
   stay on the keyboard. It takes about ten minutes.
3. **▶ Perform.** *Seven moments* moves with your gestures and your silences. <kbd>Space</kbd> goes on by hand; <kbd>1</kbd> to
   <kbd>5</kbd> give the electronics another role, <kbd>0</kbd> gives it back to the piece.

Without a piano, *Let the stand-in teach it* and *Stand-in plays it* play for you.

## A sign says three things

[`signs.edn`](kairotic/signs.edn): how it is drawn (as in Study 99), what the player does, and **what it leaves free**. What is free does not count to
name the gesture, and it is what the electronics listens to: a violent cluster and a shy one are one sign and two answers.

Naming has no neural network. A gesture is five numbers that can be read (how long, how much of it is one single note, how much new sound keeps
coming, how far it travels, how wide it is), and its name is the sign whose takes lie nearest, measured in usual differences
between takes. It comes with its why: *how long it lasts: 0.3 s; a :short has about 0.3, a :long about 4*. The page also
names each take by the others, and marks the ones that would be taken for another sign.

## The role is of the moment

[`roles.edn`](kairotic/roles.edn): `listen`, `accompany`, `answer`, `contradict`, and `lead`, where it plays and the player follows. A
role is a few pairs of numbers: what it does for your softest gesture and for your loudest. `:loud [0.2 0.8]` goes with you, `[0.9 0.1]`
against. Drag one and it is heard while it sounds.

[`piece.edn`](kairotic/piece.edn) is a form of Study 90: each moment gives a role and says what it waits for. In one of them the
electronics **chooses its own role** after each gesture, by weight, and says why. No moment has a clock, and none waits for a name: a sign taken for
another does not stop the music.

The electronics has no sound of its own. It is made of grains of what you have just played, moved in height and in time.

## Is it recognised with few takes?

It is a hypothesis, and only a player's takes can answer it. What has been counted is a screening: recorded piano notes put together by made-up hands
(`tools/measure.mjs`). The traits were chosen on four of these made-up pianists and counted on eight others, with 8 gestures of each sign from each
(320 in all):

| takes of each sign | after 0.5 s | after 1 s | at its end |
|---|---|---|---|
| 1 | 75 % | 79 % | 84 % |
| 2 | 78 % | 83 % | 91 % |
| 3 | 77 % | 84 % | 91 % |
| 6 | 81 % | 86 % | 93 % |

By chance it would be 20 %. Real hands, a pedal and a room will be harder.

## The takes are kept whole

A take is its sound with its sign, and everything measured is measured again from it. A performance can be kept too, with what the player did and what the
electronics did, when, and why; when the electronics leads, also where in it the player came in. They stay in the browser until they are downloaded, in
one file. That is what a later step needs, for the electronics to learn from people how to interpret. **It does not learn that yet**: its answers
come from the numbers of `roles.edn`.

It serves these principles of [#650](https://github.com/bonuoq/kairotic/discussions/650): nothing without its why, the musician decides, and
the instrument edits too.

## What it is made of

- [`ear.mjs`](kairotic/ear.mjs): samples to frames. [`gesture.mjs`](kairotic/gesture.mjs): frames to gestures, their traits and names.
- [`electronics.mjs`](kairotic/electronics.mjs): a role and what was heard, to grains. [`listen.mjs`](kairotic/listen.mjs): a performance, the same
  code live and in the tests, over Study 90's form and its hearing of silences.
- [`takes.mjs`](kairotic/takes.mjs), [`sound.mjs`](kairotic/sound.mjs), [`draw.mjs`](kairotic/draw.mjs),
  [`standin.mjs`](kairotic/standin.mjs), and the page, [`page.cljs`](kairotic/page.cljs).
- `tools/fragment.mjs` plays the whole piece with recorded piano notes into a WAV.

## What is missing

- It has not heard a real piano yet.
- Two gestures at once, one in each hand, are heard as one.
- Through loudspeakers it hears itself.
- The pedal is heard only by what it does to the sound.

## Tests

`node tests/studies.mjs <url> 100-gesture` runs the kernels' and the page's.

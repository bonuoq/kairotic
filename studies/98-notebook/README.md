<!-- SPDX-License-Identifier: CC-BY-SA-4.0 -->
# Study 98 · Notebook

*[Leer en castellano](README.es.md)*

**A notebook to learn with, tried on one line of music.** Six pages, for a musician who knows music and is new to
Kairotic, are about the same eight notes: hear them, find by ear which one changed, play them, answer them in code, build
their sound, write your own piece. This study is about the model; the contents are a sample.

It serves three principles of [#650](https://github.com/bonuoq/kairotic/discussions/650): living documents, linked
views, and the musician decides. It builds on Study 83 (plans), Study 90 (`:set`, and changes such as `[:- 1]`),
Study 81 (its judge, its microphone) and the holes of the exercises.

## The model

- **A notebook is a plan** ([Study 83](../83-plan/)) whose states are pages. A page adds three keys to a state: `:title`,
  `:text` and `:lines`.
- **All its pages are about one work**: named lines, in a file of their own. Pages are linked because they name the same
  `@line`. A line may be code, `(map (fn [n] (- 7 n)) @line)`, worked out from another each time.
- **The text is a view of the work.** `{[@line :tempo]}` is a value of a line, `{[@answer 0]}` the first number of its
  code, `{@line}` the line itself. The numbers are dragged where they are read.
- **The ways on are offered.** A transition `:by :hand` is offered when its `:when` holds, with its `:why`. The reader
  takes it, or goes to any other page. It may change the work as it is taken: `:do {:set ["@exercise" :step [:- 1]]}`,
  and the offer says so first (`3 → 2`).
- **What the reader changes is the work's history**; a drag is one point. Holding a line at point 0 brings back the
  author's version, and the reader's is kept.
- **The walk is apart**: the pages read, the answers, what was offered and why. Its inputs run it again, which is how the
  notebook can be edited while it is read.

A page:

```clojure
:play
{:title "Play it"
 :text ["Play {@line} at {[@exercise :tempo]} a minute, without stopping, in any octave."]
 :lines ["@line"]
 :run [:follower]
 :on [{:id :slower :when {:event :rubric/judged :stops [:> 0]} :by :hand :to :play
       :do {:set ["@exercise" :tempo [:* 0.75]]}
       :why "you stopped on the way: the same, slower"}]}
```

The page has no code for any page of the notebook: each of the `:lines` is drawn by what it is (notes, code, a sound),
and `:run` says what is done with it (`:choice`, by ear; `:follower`, playing). Write a state in the *Notebook* panel and
there is one page more. Texts may be `{:en … :es …}`.

No mark is shown: the reader is told what happened (which notes sounded, where they stopped).

## Over a patch

[`patch.html`](patch.html) is the same model over **a patch of Kairotic**. It opens on four pages about a melody, its canon,
the reader playing one of its voices, and the patch that plays them. The app itself is in a frame beside the text, with one work whose lines (`@melody`, `@answer`,
`@sound`, `@main`) the pages name. There is one work and one history: the patch's.

- **A page shows a line**, the first of its `:lines`: only the boxes its author presents (`(present :b2 0 0)`), or all of
  them when the reader asks. No new word was needed for "a part of the patch".
- **A hole names a number of a box**, `{[@answer :b2 0]}`, as a lesson's does, with its line. Dragged, the patch shows and
  plays it at once (the app's ghost); let go, it is one point of that line's history. A box rewritten in the patch
  changes the sentence.
- **What sounds is what the page strikes**: `:hear :b4` is a box of `@main`, a `msg :bang`. The work always plays from
  `@main`, whatever line is on screen. A page turned is silent.
- **What the reader changes goes with them** from page to page, unlike in a lesson, whose steps each start from their own
  patch. The author's version of a line and the reader's can be heard in turn; each turn is written in the history.

- **A page may hold an exercise of [Study 81](../81-exercises/)**: `:exercise "second-voice"` names a file of
  `exercises/`, and the phases it runs as go by inside the page, as states in a state. Its material is a line of the work
  (`{:source :line :line "@answer" :against :b3}`): the notes expected are those of the canon as the reader has left it, and
  the patch plays the first voice against them, at each phase's tempo. Study 81's rubric judges it, unchanged; the reader
  is told what happened, not a mark. With the computer's keys, the keyboard on the page or MIDI.

### A lesson: *From a tune to a prelude*

[`patch.html?notebook=prelude`](patch.html?notebook=prelude) is a whole lesson: *Ah ! vous dirai-je, maman* goes down through
the `cac` boxes, a layer a page: how it ends, a bass, the voices between (or a continuo's right hand), the notes that
run. It starts with the prelude made, a number away from bare chords or from sixteenths, and ends with the reader
changing the tune. It is a notebook and not a lesson of the app because what is chosen on a page has to be there on the
next.

- **All the layers are in one line**, `@main`, for a row pressed in a `cac` box is a state of that box: another instance of
  the line would not have it. So a page names the boxes it shows, `:boxes [:melody :ending]`, and they are put one under
  another. The app's `presentation` takes those places and writes nothing in the patch.
- **What is under a choice is redone**; what is over it is not touched. The first bass and the first voices are kept in the
  work, so it all sounds a second after opening, while `cac bass` looks for others (three to five seconds the first, up to
  forty them all).
- **`:limits`** says what a number of the text may be: `[["@main" :figuration 0] 0 5]`.
- **Stop is silence, not ■**: the players are told to stop and the patch goes on, for ■ starts every box anew and
  what was chosen would be looked for again.

### The next lesson: *A figured chorale, two ways*

[`patch.html?notebook=chorale`](patch.html?notebook=chorale) dresses *Vater unser im Himmelreich* twice (eleven pages). First by
layers, a phrase at a time: how it ends (`cac cadence`), its bass, its alto and tenor, and then its figures, by levels and by
motives (`cac figuration`). Then at once: the same phrase, and the six of them, in `cac prelude`. The two are heard one after
the other, and the text says why they differ and when each serves better.

- **One number chooses the phrase** (`get % 1`), and all the layers under it are written again.
- **By layers it goes phrase by phrase**: `cac inner` finds no alto and tenor for the 48 notes of the tune taken as one phrase.
  `cac prelude` finds the phrases by their breaths and plans their closes.
- **The two hear a key in their own way**: the fifth phrase, which ends on F, closes in D minor by layers and in F major at once.
  The reader can ask `cac cadence` for F major with a message.
- **Each phrase begins with a rest**, for it begins on an upbeat: so its last notes fall where a cadence wants them.

### Acoustics by ear: *Two tones that beat*

[`patch.html?notebook=beating`](patch.html?notebook=beating) starts from two sines almost alike and ends in a tuning made from a
timbre (ten pages): the beat, tuning by stopping it, roughness, the same interval in the bass, partials, where a timbre
rests, the fifth of a piano, partials stretched, and a tune on the rests of the reader's own timbre. The two tones are the
same on every page, so what is done to them goes on.

- **A page can draw a figure over the patch**, worked out from numbers of the work: `:figure {:kind :roughness :freq ["@main"
  :freq 0] …}`. It writes them too: gone along, the curve moves the second tone, and a valley pressed takes it there. The curve is
  Plomp and Levelt's (1965) as Sethares fits it (1993), calculated as the numbers move (`kairotic/beating.mjs`): a model of
  many listeners, as the page says.
- **An exercise with no numbers**: `:tune {:at … :to 1}`. The page puts the second tone 25 to 45 cents away and does not say how
  far; a strip moves it; the reader says when it is there and is told what is left, in cents and in beats.
- **`:sets`** are buttons that give a number a value (a pure fifth, a piano's). A `:puts` can write what the page has worked out:
  `:as "{valleys}"` is the scale of the timbre's rests, `"{piano}"` the nearest keys.
- **A number held by a message is heard while it is dragged**: the page sends the message each time it changes.
- **Its text can link to a work.** Page 3 takes its steps from Andrea Szigetvári's *Timbre Solfége Exercises* (2016). Page 4, seven
  tones so near that their beat is a rhythm, starts from Jung Hee Choi's *Tonecycle Base 30 Hz, 2:3:7*, with other frequencies
  and times, and sends the reader to hear it.

### A tutorial made a notebook: *A pattern of your own*

[`patch.html?notebook=patterns`](patch.html?notebook=patterns) is the app's tutorial *Patterns: play them, draw them* as a
notebook. In the tutorial, a step writes the pattern anew, so what the reader had made of it is left behind. Here there is one
pattern, theirs, and each page adds something to it: lengths, chance, a harmony, another way through time, a canon drawn.
The tutorial stays as it is; it also tells what the notebook does not (`keep!`, the `pattern` box, the REPL).

- **The text holds the code of a box**: `{[@main :pattern]}` is all of a `pbind`'s source, its numbers dragged where they
  are read; `{[@main :pattern :dur 1]}`, one value of it by its keys. A tag (`#pat/shuffle [0 2 4]`) is part of its value.
- **A page can write in the reader's code**, with `:puts`: `{:at ["@main" :pattern :degree] :as "#pat/shuffle {it}" :say
  "shuffle the notes"}` is a button. `{it}` is what the reader has there, so their notes go on inside. Pressed again, it is
  taken out. Two at the same place take each other's. Where one does not fit what is written, it cannot be pressed.
- **The sound goes on over the pages** when the next one strikes the same box (`:hear`); else a page turned is silent.
- **A topic of the app's help can be a page**: `:topic "tresillo"`. Its title, its text, its live values and its patch are
  read from the app's catalogue, `kairotic/tutorials.edn`, and are not copied. Its patch is a line of the work and plays on
  its own, as it does in the help. Only the first step of a topic, the example that sounds, and what is changed in it stays
  in it: it does not reach the reader's pattern.

### Kept in the browser

What the reader makes of each line of `patch.html`, and the pages read, are kept in this browser (`localStorage`) and are
there when it is opened again. The history of each line starts anew: what is kept is how it stood. *Start over* brings back the author's lines and the
first page, and the reader's are still kept, one press away (*Yours*), until the line is changed again. If the author rewrites a line meanwhile, theirs is shown
and the reader's is kept in the same way.

### How it is made

The work is written line by line as code (`notebooks/canon.work.edn`), as the Code tab shows it. The link is one file,
`kairotic/window.cljs`, evaluated in the frame where the REPL is; the app has not been changed but for the places `presentation` takes. The
frame is an embed (`?embed`): the app itself saves nothing.

It needs the app beside it: on Pages it is there; in a clone, `node site/build.mjs` first.

What it showed of the app, to be decided there:

- A note of a score is moved with ↑ and ↓ after a click; there is no dragging it, so it cannot be done on a tablet.
- `score` and `tree` drew a canon as if both voices began together, with a staff too many, when its delay was not a whole
  number of measures (`mt canon 2 7` in 4/4). Fixed in the app.
- Started from another line than main before main has played, ▶ does not send the trees; the window asks for them.
- What is pressed in a `cac` box (a bass, a level, a measure kept) is not written in the patch: ■ loses it, and so does
  rewriting the box's text. Fixed in the app: it is in the box's data, a step of the history a press.
- `cac judge` with four voices says the first rule broken, and no more; its help promises the tree with a why on each note.
  It also asks two rules of a tune that is given (how it leaps, how it ends) that `cac inner` does not: here a style sets
  them aside.
- `score` writes no key signature for a tree without measures, though the tree says its key: the accidentals go by the notes.
- In a frame, a press on the patch does not take the keyboard's focus; the page gives it.

## What it changed elsewhere

- In Study 83's kernel, a transition `:by :hand` with a `:when` moved by itself, against what its header said. Now it is
  only offered. No plan in the repository had both.
- `_shared/live.mjs` reads three kinds of holes with one reader: `{[:phases 1 :tempo]}` (one file), `{[:b2 0]}` (the
  boxes of a patch, as the app's topics write it) and those of a line, or of a box of a line, or of the code it holds. The app does not use it yet.
- A plan's state may say what it `:hear`-s (Study 83's list of keys).

## Not here yet

- The six pages of `index.html` are not saved, and no notebook can be sent to another person or browser.
- The six pages' lines are the study's own; only those of `patch.html` are those of a work in the app.
- A topic as a page is its first step only, and a tutorial cannot be one.
- The exercise is not played with a microphone, which would hear the patch too; its tempos cannot be dragged in the text.

## Tests

```
node site/build.mjs
node -e 'import("./studies/98-notebook/tests/kernel.mjs").then(async m => process.exit(m.report(await m.run())))'
node tests/studies.mjs http://localhost:8000/ 98-notebook
```

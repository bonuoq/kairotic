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

The work is written line by line as code (`notebooks/canon.work.edn`), as the Code tab shows it. The link is one file,
`kairotic/window.cljs`, evaluated in the frame where the REPL is; the app has not been changed but for the places `presentation` takes. Nothing is saved: the
frame is an embed (`?embed`).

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
- In a frame, a press on the patch does not take the keyboard's focus; the page gives it.

## What it changed elsewhere

- In Study 83's kernel, a transition `:by :hand` with a `:when` moved by itself, against what its header said. Now it is
  only offered. No plan in the repository had both.
- `_shared/live.mjs` reads three kinds of holes with one reader: `{[:phases 1 :tempo]}` (one file), `{[:b2 0]}` (the
  boxes of a patch, as the app's topics write it) and those of a line, or of a box of a line. The app does not use it yet.
- A plan's state may say what it `:hear`-s (Study 83's list of keys).

## Not here yet

- The notebook is not saved: reloading the page starts it over.
- The six pages' lines are the study's own; only those of `patch.html` are those of a work in the app.
- No lesson of the app runs inside a page: the prelude's was written as a notebook from the start.
- The exercise is not played with a microphone, which would hear the patch too; its tempos cannot be dragged in the text.

## Tests

```
node site/build.mjs
node -e 'import("./studies/98-notebook/tests/kernel.mjs").then(async m => process.exit(m.report(await m.run())))'
node tests/studies.mjs http://localhost:8000/ 98-notebook
```

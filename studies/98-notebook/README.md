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

## What it changed elsewhere

- In Study 83's kernel, a transition `:by :hand` with a `:when` moved by itself, against what its header said. Now it is
  only offered. No plan in the repository had both.
- `_shared/live.mjs` reads three kinds of holes with one reader: `{[:phases 1 :tempo]}` (one file), `{[:b2 0]}` (the
  boxes of a patch, as the app's topics write it) and those of a line. The app does not use it yet.

## Not here yet

- The notebook is not saved: reloading the page starts it over.
- Its lines are the study's own, not those of a work in the app.
- No exercise of Study 81 nor lesson of the app runs inside a page. The plan takes one (the kernel's tests put one in);
  the page does not draw it.

## Tests

```
node -e 'import("./studies/98-notebook/tests/kernel.mjs").then(async m => process.exit(m.report(await m.run())))'
node tests/studies.mjs http://localhost:8000/ 98-notebook
```

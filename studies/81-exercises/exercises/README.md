# Exercises

*[Leer en castellano](README.es.md)* · Study 81 · discussion [#613](https://github.com/bonuoq/kairotic/discussions/613)

An exercise is one EDN file: what to read, how it is shown, what is expected to sound, how a reading is judged,
and **its own tests**. Anyone can write the premises in words; Claude (or anyone) turns them into the file and its
tests, the way tests are written for the app and the studies, and the CI runs them.

## From premises to an exercise

1. **The premises**, in words, in `:premises`: who it is for (course, level, instrument), what is read, how it is
   shown, how long to look at it and what is asked, the tempo, and **what matters most** when it is judged
   ("continuity before accuracy", "the outer voices first").
2. **The exercise** follows from them, key by key (below). Nothing in it may contradict the premises.
3. **Its tests**, in `:tests`, say what the premises promise:
   - **material tests**: every chorale drawn, with every seed, is what the premises ask for (the keys, the meter,
     the number of phrases, ledger lines that can be read, the instrument's range…);
   - **performances** made from the right reading by a recipe (slower, with stops, with wrong notes in some voices,
     a bar skipped, a microphone's octave slips…), and **how they must rank**: whatever the premises put first must
     weigh more in the rubric, and the tests check it.
4. Add the file's name to `EXERCISES` in `tests/kernel.mjs`; the study's CI runs its tests with the rest.
   When a test fails, the exercise does not keep what its premises say: change the exercise (or, if the test asked
   for more than the premises, the test) — never the judge to make one exercise pass.

## Gestures: practise without the screen (#650)

A gesture on the instrument is not a note played but an event of the plan the exercise runs as:

| Event | What it does |
|---|---|
| `:user/stop` | the phase ends now, as the Stop button ends it (a play phase is judged as it went) |
| `:user/again` | the phase from its start, unjudged (every phase has that transition: `fromExercise`); between runs, a run starts |

Which gestures say so is data: `{:when {:cc 67 :value [:>= 64]} :event :user/again :why "the soft pedal"}`, with
`:when` tested on a key struck (`{:note n :velocity v}`) or a pedal or controller (`{:cc n :value v}`), in Study 80's
syntax. An instrument brings its own (`instruments.edn`: on the piano the soft pedal is *again* and the three keys
below C1 are *stop*; on the organ, the swell pedal fully open and a key below C2); an exercise's `:gestures`
replace them; the computer's Esc (*stop*) and ⌫ (*again*) are always there. A note taken as a gesture is not heard
as played. The page lists the gestures of the exercise.

## Live premises (#650)

The premises are a view of the exercise, not a copy of it. Where they say a value of the file, they name it by its
path in braces, and the exercise fills it in:

```clojure
:premises "… at crotchet = {[:phases 1 :tempo]}, no note shorter than a {[:material :shortest] :note}; if that
           went badly (under {[:phases 2 :on 0 :when :total 1]} of the rubric), once more …"
```

- **Formats:** `{[…] :note}` (0.5 → quaver, 1 → crotchet), `{[…] :words}` (2 → two), `{[…] :interval}` ("M2" → a
  major 2nd); without one, the value as it is (a vector: "4/4 or 3/4"). A value the level gives (`withLevel`) can be
  named too.
- **On the page** the values are coloured: drag one sideways (with ⇧, finer) and it is written anew in the file, in
  place (the rest of the file as it was: `studies/_shared/live.mjs`), the material is drawn again and, on letting go,
  the tests run; click one and the same value is selected in the file.
- **Checked:** a hole the exercise does not have is a problem; a number written in the prose outside a hole is a
  *loose* one, which the exercise does not govern (ordinals, such as *5th year*, are names and do not count). The
  page says it; the study's tests ask every exercise for none.

## The keys

| Key | What it says |
|---|---|
| `:id` `:title` `:premises` | a keyword (`:sight/…`), a title, the premises in words |
| `:level` | one of `levels.edn` (a course of a subject: what it reads, transposes, plays); it gives the material what the exercise does not say, and the exercise may not ask for more (the page and the tests say where it does) |
| `:instrument` | one of `instruments.edn` (its clefs, written range, transposition, whether it plays chords) |
| `:material` | `{:source :chorales :phrases n :meter "4/4" | :meters [...] :accidentals-max n :transposed-accidentals-max n :quarters [fewest most] :shortest 0.5 :written true :chords {:every 2 :families [:triad :dom7]}}` — consecutive phrases of one of Bach's chorales (the corpus is CC BY-NC-SA and stays in `studies/`); `:written true`: the accidentals counted as the player reads them (a clarinet in B♭ reads two sharps more); `:transposed-accidentals-max`: the keys the play phases transpose into; `:chords`: the chords the four voices make, sampled every so many crotchets, as symbols, only runs whose chords are all of these families. Or `{:source :line :line "@answer" :against :b3}`: the notes of a line of a work, whose voices `:answer :play` names (Study 98: played on a page of a notebook, against what box `:b3` of its patch plays) |
| `:views` | `{:score {:voices [...] :clefs [...] :chords true} :substitute {:from :score}}` — named views: the voices shown, one staff each, in these clefs (`"G"`, `"F"`, `"C1"`…`"C4"`, `"F3"`, `"G8"`; by default the instrument's), and the chord symbols above the top staff; a view `:from` another is that one read in the substitute clefs of the transposition of the phase that shows it. The default view is `:score` (or the first) |
| `:answer` | `{:play [...] :chords true}` — the voices expected to sound (a melodic instrument plays one), and the chords of the symbols in any voicing |
| `:structural` | the voices that make the frame: their notes on the beats; `:chords`: the bass of each chord; everything else is the surface |
| `:phases` | `[{:phase :read :seconds 30 :ask [:key :meter :cadence]} {:phase :play :tempo 60 :count-in 4} {:phase :play :show :substitute :tempo 54 :transpose "M2"}]` — in this order; each brings its own data, and `:show` names the view it shows (a second `:play` at another tempo, or transposing, is its own phase); `:id` and `:on` make a branch (see *As a plan*) |
| `:rubric` | `{:pulse :structural :surface}` weights, and `:stop-cost` (0.05 a stop by default) |
| `:tests` | `{:seeds n :material [...] :performances {...} :expect [...]}` |

**Material tests:** `[:voices n]` `[:meter "4/4"]` `[:accidentals-max n]` `[:transposed-accidentals-max n]` `[:phrases n]` `[:ledger-max n]`
`[:quarters fewest most]` `[:shortest 0.5]` (no note shorter than a quaver; the last may be) `[:in-range]` `[:families [:triad :dom7]]` (every chord one
of these) `[:chords-max n]` (chord symbols in a bar) `[:substitutes]` (every staff of a transposing phase has a clef to read it in).

**Recipes:** `{}` (clean) · `{:tempo 0.85}` · `{:jitter 0.04}` (seconds) · `{:stops 3 :beats 2}` ·
`{:wrong {:voices [:alto :tenor] :p 0.3}}` · `{:skip-bars 1}` · `{:octave-slips 0.05}` · `{:octaves {:voices [:chords] :by 12}}`
(another voicing) · `{:drop {:voices [:chords]}}` (not played); they combine. Each is made and judged at the tempo of
each play phase, as that phase expects it (transposed, where it transposes).

**Expectations**, on the means over the seeds: `[:a :> :b]` (totals), `[:a :pulse :< :b]` (a part: `:total`
`:pulse` `:structural` `:surface`), `[:a :total :>= 0.97]`.

## Chord symbols

`kairotic/chords.mjs` reads and writes the cifrado americano (`C`, `Cm`, `Cdim`, `C+`, `C7`, `Cmaj7`/`CΔ7`/`CM7`,
`Cm7`, `Cm7b5`/`Cø`, `C°7`, `C6`, `Csus4`, `C7sus4`, `C9`, `C13`, `C7(b9)`, `C7#11`, `Cadd9`, `C5`, `C/E`…), spelled by
its intervals (C°7 is C E♭ G♭ B𝄫). Both ways to the engines' format: `figures` (a chord → the figures over its bass,
as a continuo player abbreviates them) and `fromFigures` (a figured bass note in a key → its chord); `identify` (notes →
a chord); `harmony` (the chords a chorale's four voices make, sampled). The symbols go into the MEI as `<harm>`.

## Transposing by changing the clef

A play phase may transpose (`:transpose "M2"`, `"-m3"`…): what it expects is moved by that interval. For each staff,
`substitute` finds the clef in which the notes, where they sit, read as the transposed ones, and how many octaves the
reading is off (up a major 2nd: the treble staff in the alto clef, an octave up; the bass staff in the mezzo-soprano
clef, an octave down); `transposeHint` says it with the key to think in, and the page can show the score in those
clefs and that key signature — the same note heads.

## Levels

`levels.edn`: what each course reads (voices at once, key signatures, the keys transposed into, the shortest note,
clefs, transpositions, chord families, tempos), from the syllabi of the Spanish conservatories (Enseñanzas
Profesionales; each region and school adapts them). An exercise names one; `withLevel` gives its material what it
does not say, `beyondLevel` says what it asks beyond it. The tests check that every exercise is within its level.

## How a reading is judged

The cursor does not wait (`kairotic/rubric.mjs`). What is played is matched, chord by chord, with the next moment
of the score when it comes in time for it, right or wrong; a chord much later than foretold is a **stop**; a bar
skipped is a jump. The tempo the player keeps is followed, so a steady slower tempo is not an error.

- **pulse** = continuity (1 − beats lost in stops over all the beats − `:stop-cost` a stop) × steadiness
- **structural** = the frame's notes found (an octave off counts half)
- **surface** = the rest found, less half a note for each note played that is in none of the voices sounding
- **total** = the rubric's weighted mean; and a report bar by bar

## As a plan (#614)

The exercise **runs as a plan** (discussion [#614](https://github.com/bonuoq/kairotic/discussions/614), Study 83's
`plan.mjs`): the page makes it one (`fromExercise`) and asks the plan, not its own code, what comes after each phase.
- **Phases are states.** Each brings its own data, and each one ends with an **event**, a map of keywords —
  `{:event :phase/start :phase :read :index 0}`, `{:event :phase/end :phase :play :index 1}`. The rubric is a judge,
  and its judgement an event too: `{:event :rubric/judged :index 1 :total … :pulse … :structural … :surface …}`. The
  plan is given the events of the moment that ended a phase: a play phase's judgement, a read phase's time over
  (`{:event :time/after :seconds 30}`).
- **A phase may branch.** It may name itself (`:id :again`) and say where it goes (`:on`, transitions as a plan's:
  `{:id … :when … :to … :why …}`, the `:when` with the syntax of Study 80's `strategies.edn`). Its `:on` is tested
  first; then comes the way on every phase has, the next phase in the order. A phase a transition goes `:to` by name
  is out of that order: it is reached only when that `:when` holds, and after it comes the next phase in the order (or
  the end). `:to :done` ends the exercise early. Without `:id` or `:on`, an exercise is the linear plan it always was.

  ```clojure
  {:phase :play :show :substitute :tempo 54 :transpose "M2"
   :on [{:id :again :when {:event :rubric/judged :total [:< 0.6]} :to :again
         :why "the transposition went badly: once more, slower, before going on"}]}
  {:id :again :phase :play :show :substitute :tempo 46 :transpose "M2"}
  ```

  The exercise's `:on` is checked as the plan it runs as (a `:to` that is no phase, an event without a namespace…).
- **A play phase may be played again:** `:replay {:while {:total [:< 0.6]} :max 2}` — while the rubric's judgement is
  what `:while` says, the same phase once more, `:max` times at most (dsim's `wq-replay` with a predicate). It becomes
  a transition back to the phase itself, with `:max`, tested before the way on. For a different phase (slower, say),
  write the branch with `:id` and `:on`.
- **A read phase's time is a flow of the plan** (`:flows {:read {:seconds 30 :from 30 :to 0}}`, made by
  `fromExercise`): the page reads the countdown from it and is told when it is over; Stop ends it early.
- **Views have names, and each phase says which it shows** (`:views {:score {…} :substitute {:from :score}}`,
  `:show :score`): the views of the plan. The substitute clefs of a transposition are a view the transposing phase
  declares, not a choice of the page. Inside each view are the keys `:show` had (`:voices`, `:clefs`, `:chords`) and
  `:from`; later they will be written with the lenses of discussion [#380](https://github.com/bonuoq/kairotic/discussions/380)
  (open score with clefs ↔ grand staff, a reading in other clefs); until then they stay as they are, and no syntax of
  lenses of its own is invented here. `:answer {:play …}` (what is expected to sound) is the other side of the
  same lens, still apart.

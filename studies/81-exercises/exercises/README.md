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

## The keys

| Key | What it says |
|---|---|
| `:id` `:title` `:premises` | a name (`"sight/…"`), a title, the premises in words |
| `:course` | `{:subject … :level …}`, as the syllabus names them |
| `:instrument` | one of `instruments.edn` (its clefs, written range, transposition, whether it plays chords) |
| `:material` | `{:source :chorales :phrases n :meter "4/4" | :meters [...] :accidentals-max n :quarters [fewest most] :shortest 0.5 :written true}` — consecutive phrases of one of Bach's chorales (the corpus is CC BY-NC-SA and stays in `studies/`); `:written true`: the accidentals counted as the player reads them (a clarinet in B♭ reads two sharps more) |
| `:show` | `{:voices [...] :clefs [...]}` — the voices shown, one staff each, in these clefs (`"G"`, `"F"`, `"C1"`…`"C4"`, `"F3"`, `"G8"`); by default the instrument's |
| `:answer` | `{:play [...]}` — the voices expected to sound (a melodic instrument plays one) |
| `:structural` | the voices that make the frame: their notes on the beats; everything else is the surface |
| `:phases` | `[{:phase :read :seconds 30 :ask [:key :meter :cadence]} {:phase :play :tempo 60 :count-in 4}]` — in this order; each brings its own data (a second `:play` at another tempo is its own phase) |
| `:rubric` | `{:pulse :structural :surface}` weights, and `:stop-cost` (0.05 a stop by default) |
| `:tests` | `{:seeds n :material [...] :performances {...} :expect [...]}` |

**Material tests:** `[:voices n]` `[:meter "4/4"]` `[:accidentals-max n]` `[:phrases n]` `[:ledger-max n]`
`[:quarters fewest most]` `[:shortest 0.5]` (no note shorter than a quaver; the last may be) `[:in-range]`.

**Recipes:** `{}` (clean) · `{:tempo 0.85}` · `{:jitter 0.04}` (seconds) · `{:stops 3 :beats 2}` ·
`{:wrong {:voices [:alto :tenor] :p 0.3}}` · `{:skip-bars 1}` · `{:octave-slips 0.05}`; they combine.

**Expectations**, on the means over the seeds: `[:a :> :b]` (totals), `[:a :pulse :< :b]` (a part: `:total`
`:pulse` `:structural` `:surface`), `[:a :total :>= 0.97]`.

## How a reading is judged

The cursor does not wait (`kairotic/rubric.mjs`). What is played is matched, chord by chord, with the next moment
of the score when it comes in time for it, right or wrong; a chord much later than foretold is a **stop**; a bar
skipped is a jump. The tempo the player keeps is followed, so a steady slower tempo is not an error.

- **pulse** = continuity (1 − beats lost in stops over all the beats − `:stop-cost` a stop) × steadiness
- **structural** = the frame's notes found (an octave off counts half)
- **surface** = the rest found, less half a note for each note played that is in none of the voices sounding
- **total** = the rubric's weighted mean; and a report bar by bar

## Toward the plan (#614)

The exercise is the linear case of the **plan** of discussion [#614](https://github.com/bonuoq/kairotic/discussions/614):
- **Phases are states.** The page enters them in the order of `:phases`, each with its own data, and each one ends
  with an **event**, a map of keywords — `{:event :phase/start :phase :read :index 0}`,
  `{:event :phase/end :phase :play :index 1}` — that decides what comes next (today, the next phase). A plan's
  `:when` will test these events with the same syntax as `strategies.edn`'s (Study 80).
- **`:show` and `:answer` are the plan's two views.** `:show {:clefs …}` is what the player reads (an open score, a
  staff a voice, in these clefs) and `:answer {:play …}` what is expected to sound (as a pianist plays it: the grand
  staff). Later they will be written with the lenses of discussion [#380](https://github.com/bonuoq/kairotic/discussions/380)
  (open score with clefs ↔ grand staff); until then they stay as they are, and no syntax of lenses of its own is
  invented here.

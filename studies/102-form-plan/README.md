<!-- SPDX-License-Identifier: CC-BY-SA-4.0 -->
# Study 102 · Form plan

*[Leer en castellano](README.es.md)*

**What a work is made of, said with no clock.** Its sections, which one returns to which, which one contrasts, what each one seeks, and
their order, or that there is none. No seconds, no notes, no lines. The same plan is then realized twice: performed, with the engine of
[Study 90](../90-form/), and laid on the app's `timeline`
([#284](https://github.com/bonuoq/kairotic/discussions/284), [#172](https://github.com/bonuoq/kairotic/discussions/172)).

A form and a `timeline` are two things. A `timeline` puts patches one after another in time; a form is architecture, and can do without time.

## Try it

1. **Drag the top of A.** B, which contrasts with it, goes down as A goes up, and A' follows A. What is violet and dashed is worked out from a
   relation; what is in ink is written.
2. Choose a section to read **why** it has each value, change it, or have it worked out again.
3. Press **A B A': in this order** to open the order. Now there are six ways through the same plan.
4. **▶ Play**, and <kbd>Space</kbd> for an attack. Change the plan while it plays: the performance goes on from where it is.
5. Look at the *timeline* below: the steps each section has, and what a timeline has no place for.

## The plan

```clojure
{:order [:A :B :A']
 :sections
 {:A  {:seeks {:tension 0.3 :density 0.3 :key "dm"}}
  :B  {:contrasts :A, :length [:* 2 :A], :seeks {:key "F"}}
  :A' {:returns :A, :length :A, :seeks {:density [:+ 0.3]}}}}
```

- **`:order`**: a vector is a fixed order, a set is an open one, and each can lie inside the other. A section can hold sections of its own.
- **Relations**: `:returns`, `:contrasts` and `:grows-from`. A section takes from the other what it does not write: the same values, or for a
  contrast the opposite tension and density. A value can be written beside it: `[:+ 0.3]`.
- **`:length`** is a weight, not a duration: `2`, `:A`, `[:* 2 :A]`.
- **In an open order every section comes once**, unless the form decides otherwise:

| Rule | It says |
|---|---|
| `:times [0 1]` | how many times a section may come: this one can be left out |
| `:end {:after 5}`, `:end {:repeat 3}` | the order ends after five sections, or when one comes a third time |
| `:final true` | it ends with this section |
| `:not #{:b}` | never `:b` after it |
| `:near {:tension 0.3}` | after it, only a section of a like tension |

The last four are those of `paths` ([Study 70](../70-open/), [#212](https://github.com/bonuoq/kairotic/discussions/212)), which stays as it
is. The page says how many ways are left, counted exactly, and why a section cannot come now. You can take it all the same: it stays, with its warning.

## The realization is another file

It says what each section does in one medium: the lines it holds, what the players read, what it waits for and for how many seconds. It never
says where to go next, because that is the form's. `[:seeks :tension 0.1 0.9]` in an action is what the plan seeks there, on a scale of its own, so
raising a section in the drawing opens the filter.

On a timeline, a plan in an open order needs one of its ways: the page proposes one, or takes the one you have played.

It serves these principles of [#650](https://github.com/bonuoq/kairotic/discussions/650): immediate connection, showing what is possible,
nothing without its why, and the musician decides.

## What it is made of

- [`form.mjs`](kairotic/form.mjs): a plan read, its values with their why, its ways counted. [`edit.mjs`](kairotic/edit.mjs): what a gesture writes.
- [`realize.mjs`](kairotic/realize.mjs): a plan and a realization, to a form of Study 90 or to the data of a `timeline`.
- [`layout.mjs`](kairotic/layout.mjs): where each thing is drawn; and the page, [`page.cljs`](kairotic/page.cljs).
- [`forms/`](forms/): four plans, each with its realization.

Study 90 is used as it is. Its reader of EDN takes a set for a list, so a plan is read by its own.

## What is missing

- That a contrast is the opposite tension and density is a **hypothesis**, to be judged by ear.
- The two test lines let you hear the tension (a filter), not the density, the key nor what the electronics does.
- Sections one after another only: none at the same time as another.
- No endless cycles, which Study 90 has.
- What a section that holds others seeks is written only in the text.
- Changing a section's name in the plan does not change it in the realization.
- It is not a box of the app yet.

## Tests

`node studies/102-form-plan/tests/kernel.mjs`, or both pages with `node tests/studies.mjs <url> 102-form-plan`. The ways are checked against
Study 70's count.

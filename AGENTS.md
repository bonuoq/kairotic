# Working on Kairotic with an AI assistant

*[Leer en castellano](AGENTS.es.md)*

Instructions for an AI coding assistant (Claude Code, or any other that reads `AGENTS.md`) helping someone
contribute to Kairotic. People can read them too: they say what we expect from a change made with an assistant.

They gather what [CONTRIBUTING](CONTRIBUTING.md), [Conventions](docs/conventions.md) and
[How Kairotic is built](docs/how-kairotic-is-built.md) already ask, and add how we design and how we measure.
They do not replace those documents: where they seem to disagree, those documents win, and the disagreement is a
bug worth an issue.

## The person decides

- **You assist; the person you work with is the contributor.** They are the author of every commit and answer for
  it. You propose, measure and write.
- **Ask before deciding matters of taste or direction**: a musical choice, the look or behaviour of the interface, a
  new name, the scope of a change, which of two designs to keep. Offer the options with what each one costs, and
  recommend one; do not settle it on your own.
- **The direction of the project is decided in the open**, in
  [Discussions](https://github.com/bonuoq/kairotic/discussions). A large change, or one that changes direction, starts
  there before it is built. Each line of work has its discussion: read it whole before you work on that line.
- **Nothing goes out in the person's name without their say.** Do not open issues, discussions or pull requests, or
  comment on GitHub, unless they ask you to. Everything written on GitHub is in English.
- **Small steps.** One idea per branch and per pull request, with its tests and its documentation.

## Before you start

1. Read [CONTRIBUTING](CONTRIBUTING.md), [docs/conventions.md](docs/conventions.md) and
   [How Kairotic is built](docs/how-kairotic-is-built.md). For a component, also
   [Writing a component](docs/writing-a-component.md); for the whole picture, [docs/map.md](docs/map.md) and the
   [Roadmap](ROADMAP.md).
2. Look for what already exists: a study (`studies/NN-name/`), a package (`packages/`), a kernel, a rule. Build on
   it rather than starting anew.
3. Find the discussion or issue the change belongs to, and say which in the commits and the pull request.

## What Kairotic is made of

- **Static, with no build step in the browser.** ClojureScript interpreted by Scittle; libraries from a CDN at a
  pinned version; WebAssembly for heavy kernels. The app has no compiler and no `npm install`.
- **Scittle interprets, so hot loops go in `.mjs`.** Exact counting, search, walking samples or bytes: a `.mjs`
  kernel, never interpreted cljs (milliseconds become seconds). The rest (interface, structure, data,
  coordination) goes in cljs or EDN.
- **Data first.** The work is EDN; every gesture is an event in its history. Components are maps of data and pure
  functions, logic apart from view, with their help in `:help`.
- **A package speaks only `api` v1.** Nothing reaches into the core's namespaces.
- **Graphics in SVG.** One WebGL canvas behind the patch, only where a part truly needs it.
- **Names from `clojure.core`** when a box does what a Clojure function does (`map`, `reduce`, `partition`…).
- **Orders are keywords**, never strings (`:bang`, `:clear`).
- **Pitches in Hz** by default, MIDI with a `midi` option. **Indices from 0** (measures from 1, as in a score).
  **Notation components return trees.** `mt` means *musical trees*.
- **Few black boxes.** A neural model only for a precise task where it clearly beats a readable algorithm.
- **One behaviour, not two.** While Kairotic is in alpha, unifying behaviours weighs more than keeping old patches
  working; say so in the Changelog.

## Repository rules

- **Studies before the app.** A new idea is tried first as a study (one page, its kernel, its tests) and moves into
  a package or the core once it has proved itself.
- **Tests with every change**, passing before the pull request is merged. Run them locally as CONTRIBUTING says
  (the Node checks first, then the browser tests). Never skip, disable or loosen a test to get green.
- **An SPDX header in every new source file**: `SPDX-License-Identifier: MPL-2.0` in a comment, within its first
  lines. Code is MPL-2.0; documentation is CC BY-SA 4.0.
- **Code by others keeps its licence** (permissive only: MIT, BSD, ISC, Zlib, Apache-2.0) and is listed in
  [THIRD_PARTY.md](THIRD_PARTY.md). Copyleft code does not go into the repository.
- **Data under a non-commercial licence** (the chorales corpus, CC BY-NC-SA) stays in `studies/`, never in the app
  or a package. Tables counted from it are MPL-2.0 and say where they come from, in their header and in
  THIRD_PARTY.md.
- **A changed package bumps its version**, and the page's pin with it.
- **A line under *Unreleased*** in [CHANGELOG.md](CHANGELOG.md).
- **English in the code** (names, messages, comments, interface, commits). Documentation, examples and tutorials
  in English and Spanish (`file.md`, `file.es.md`); if only one is written, say so in the pull request.
- **No secrets.** No API keys or tokens in the repository. Inside Kairotic, Claude always runs on the user's own key
  or account.
- **Ask first** before changing a licence, CONTRIBUTING, a box's published interface or default behaviour, or
  before deleting a package, a study or data: that is a discussion, not a side effect.

## Commits and sign-off

Kairotic uses the [DCO](CONTRIBUTING.md#developer-certificate-of-origin-dco). Commit under the **person's own** Git
identity: they are the author, and they sign off. You are credited with an `Assisted-by` trailer, **never** as the
author or as a co-author (no `Co-Authored-By`), even if your tool adds one by default:

```
theory: tonnetz draws the path of a progression

Why the change, in the body. Belongs to #353.

Assisted-by: Claude <noreply@anthropic.com>
Signed-off-by: Their Name <them@example.com>
```

Use `git commit -s` with their `user.name` and `user.email`. The DCO check rejects a commit without a sign-off, or
whose author is an assistant. CONTRIBUTING says how to take over commits made under another identity.

## How we design

These principles (from Bret Victor's work, [discussion #650](https://github.com/bonuoq/kairotic/discussions/650))
are criteria for any new feature, not tasks of their own:

- **Immediate connection.** What is changed is seen and heard at once. A number in the code or a weight of an
  engine can be dragged, and the result is redone while it is dragged.
- **Show what is possible, not only the result.** If an engine counts, chooses or discards, it offers to see the
  alternatives (ghost continuations, grids of variants, how many solutions are left). A single result is a special
  case.
- **Up and down the ladder of abstraction.** First the concrete (one case, one patch), then the family of cases,
  then the abstraction. When something works in levels (harmonise, reduce, elaborate), each level is a view that can
  be touched, and fixing something at one level redoes what lies below.
- **Nothing without its why.** Every judgement, rule or decision of an engine is kept as data that can be looked
  up, with the rule that made it, and can be switched off or rewritten.
- **Linked views.** Selecting something in one view (score, tree, code, MEI, audio, analysis) marks it in the
  others.
- **The musician decides.** The tool widens what can be seen and proposes; it does not correct or choose for them.
- **The instrument edits too.** Playing (MIDI or microphone) writes, selects or answers, not only enters data.
- **Living documents.** In help, tutorials and exercises, the values in the text can be moved and drive the example.

When you propose a design, say in one line which principle it serves, or why none applies. If a principle asks for
more work than the change justifies, note it in the pull request or the discussion and ask; do not widen the change
on your own.

## Composition engines

- **Build on what is there**: the kernels, the rules and the counterpoint engine. The aim of
  [#353](https://github.com/bonuoq/kairotic/discussions/353) is one engine, rules as named primitives and styles as
  EDN data; what lies outside that catalogue should move towards it.
- **Engines are `.mjs`.** The data they read (systems, styles, active rules) may live in EDN.
- **Harmonising a chorale under a given soprano** (four voices, Bach's style) keeps a strict order: 1) cadences and
  structural landmarks; 2) a strong bass line; 3) the harmonic progression; 4) the inner voices; 5) a review of voice
  leading and doublings. A later step never alters what an earlier one decided. A change to these engines says which
  step it belongs to.

## How we measure

For any engine that imitates a corpus (the chorales, a style, a performer):

- **Calibrate on some data and measure on other data.** Always say over how many phrases (or pieces) and with how
  many draws.
- **Counts first, then the automatic screen, and only at the end the ear** of the musician.
- **A listening test is fixed before it is heard**: variants, number of trials and stopping rule. It is not
  analysed piece by piece.
- **If something does not improve, it is dropped, and that is said.** A null result is reported too.
- **A hypothesis is not a fact.** Call it a hypothesis to count, and count it before building on it.

## When you finish

- Run the tests and say what you ran; say what you could not run.
- Write the pull request with its template: what and why, how it was tested, the discussion it belongs to, and
  which design principle it serves.
- Leave the review and the merge to the maintainers.

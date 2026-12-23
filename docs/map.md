# A map of Kairotic

*[Leer en castellano](map.es.md)* · Kairotic 0.3.0-alpha · December 2026

Kairotic is one data core and eight branches that touch each other. This map shows what each branch holds, which
module or package it comes from, how far each topic has got, and where the branches meet. Use it to find your
way around the repository, or to choose where to start if you want to help.

**How far each topic has got**

- ✅ code, help in the app and a tutorial
- 🟡 code and help in the app; no tutorial yet
- 🔴 only in a study: not in the app yet
- 💡 an idea or a proposal, with what has already been started

A topic usually moves from a study (🔴) into a package or the core (🟡) once it has proved itself, and gets a
tutorial (✅) after that. The [studies](studies.md) are where things are tried first.

## Core · the work as data (`core`)

Everything else is built on this: a work is EDN, with its whole history.

- 🟡 The work is EDN — `core` · `.kairotic` files
- ✅ History and branches — DataScript, queried with Datalog [#382](https://github.com/bonuoq/kairotic/discussions/382)
- 🟡 Lines and sub-patches — `patch @line` [#117](https://github.com/bonuoq/kairotic/discussions/117)
- 🟡 Flexible time — `span` · `tempo`
- 🟡 Compose and Perform — snapshots [#5](https://github.com/bonuoq/kairotic/issues/5)
- 🟡 Release and sharing — `release` · `presets`
- 🟡 The component API — `api` v1 · `library` ([writing a component](writing-a-component.md))
- 🟡 Help and tutorials — `help` · [tutorials](tutorials/README.md) (help is being organized by theme, [#545](https://github.com/bonuoq/kairotic/issues/545))
- 🟡 Conventions — [conventions](conventions.md)
- 🔴 Exercises as data — Study 81 [#613](https://github.com/bonuoq/kairotic/discussions/613): named views, levels, figures and branches; it runs as a plan
- 💡 Compacting the history — forgetting what is minor (started: `release`, `excise!`)

## Patcher and code (`app`, `code`, `corefns`)

The patch and its code are one work: change either and the other follows.

- ✅ Patch ↔ Code — `app/page` · `code`
- ✅ Live coding — voices, chains, `:frame` [#407](https://github.com/bonuoq/kairotic/discussions/407); tutorial *Live coding: a patch as data*
- 🟡 clojure.core boxes — `corefns` · transducers [#176](https://github.com/bonuoq/kairotic/pull/176)
- 🟡 Functions through wires — `comp` · `partial` [#177](https://github.com/bonuoq/kairotic/issues/177)
- 🟡 Messages — `dispatch` · `ring` ([data that flows](flow.md))
- ✅ Views and layers — `hiccup` · `shapes`
- ✅ Your own components — `api` v1 · `components`
- 🟡 Controls — `@kairotic/controls`
- 💡 Seeing what sounds [#183](https://github.com/bonuoq/kairotic/discussions/183) — started: probes on wires
- 💡 Abstractions — `patch @line` with arguments (started: `abstract` with `$1`)
- 🔴 The plan of a study — Study 83 [#614](https://github.com/bonuoq/kairotic/discussions/614): states, events, flows, ranges and regions; the drawn plan is a first
  step towards an environment for writing studies. Studies 80 and 81 already run on it

## Collaboration and the world (`net`, `io`, `data`, `relay`)

Rooms where several people play one work, and everything that comes in from outside.

- 🟡 Rooms and relays — `@kairotic/net` · [relay](../relay/README.md) ([Kairotic Pages](pages.md))
- 🟡 Shared tempo — `pulse` · `transport`
- 🟡 Talking in the room — `talk` (WebRTC)
- 🟡 MIDI and MPE — `@kairotic/io`
- 🟡 OSC, sensors, serial — `motion` · `gamepad`
- 🟡 Learn: mapping controllers — for the work, or only for me
- 🟡 Data from outside — `fetch` · `edn`
- 💡 A transactor for the room [#382](https://github.com/bonuoq/kairotic/discussions/382) — not started

## Audio and DSP (`synth`, `spectral`, `spatial`, `faust-units`)

- ✅ `faust~` — Faust in the browser, with polyphony
- 🟡 `lab~ @` — a patch of audio boxes; its wired `faust~` boxes sound as one Faust program
- 🟡 faust-units — Faust ↔ patch [#115](https://github.com/bonuoq/kairotic/discussions/115)
- 🟡 Synthesis — `synth~` · `gendy~`
- 🟡 Spectral — `shift~`
- 🟡 Space — `pan~` · `space~`
- 🟡 Recording and samples — `record` · `sounds`
- 🟡 Rings and heads — `ringaudio` · `reader~`
- 🔴 A singing voice — Study 75 [#467](https://github.com/bonuoq/kairotic/discussions/467), formant synthesis in Faust; it also sings in Japanese (Study 77)
- 💡 Heads and canons — `ring~` ↔ `comes` (started: `mt canon` with `speed`)

## Listening and analysis (`@kairotic/analysis`)

- 🟡 Descriptors — `features~` · `chroma~`
- 🟡 Pitch and onsets — `pitch~` · `onset~`
- 🟡 Transcribing — `transcribe` · Basic Pitch
- 🟡 Following a performer — `follow` [#308](https://github.com/bonuoq/kairotic/discussions/308)
- 🟡 Open form — `paths` [#212](https://github.com/bonuoq/kairotic/discussions/212)
- 🟡 The shape of a sound — `form~` · `monitor`
- 🟡 Takes — real timings [#289](https://github.com/bonuoq/kairotic/discussions/289)
- 🟡 Inverse synthesis — from a sound to a patch [#114](https://github.com/bonuoq/kairotic/discussions/114)
- 🔴 Listening phrase by phrase — Study 78 [#536](https://github.com/bonuoq/kairotic/discussions/536)
- 🔴 Flamenco cante — Study 82 [#617](https://github.com/bonuoq/kairotic/discussions/617): an archive of cantes, each with its own record; thirds, four readings of the
  final, listening to a cante without its recording
- 💡 ONNX models — pitch and pulse [#137](https://github.com/bonuoq/kairotic/discussions/137) (base: `onnx.mjs`)

## Notation (`score`, `mei`, `quantize`, `lens`)

Notation components return musical trees ([musical trees](mt.md)).

- ✅ The tree — `score` · `treecanvas`
- 🟡 canvas hz — frequency × time, for what has no musical form yet
- 🟡 MEI ↔ tree — `mei` · Verovio
- 🟡 Quantizing — `quantize` [#86](https://github.com/bonuoq/kairotic/issues/86)
- 🟡 Spelling — `spell` [#88](https://github.com/bonuoq/kairotic/issues/88)
- 🟡 Lenses — `grand` · `ottava` [#380](https://github.com/bonuoq/kairotic/discussions/380): the staves are a lens of the tree box [#646](https://github.com/bonuoq/kairotic/pull/646)
- 🟡 Ottavas and editions — fixed lenses [#380](https://github.com/bonuoq/kairotic/discussions/380)
- 🔴 Lyrics — syllables in the tree
- 🟡 Hybrid notation — `continuum` [#217](https://github.com/bonuoq/kairotic/discussions/217)
- 🔴 Wavescapes — Study 79 [#554](https://github.com/bonuoq/kairotic/discussions/554)
- 💡 Editing the score — an "edit" view of the same box, with a note cursor (not started)

## Rhythm and patterns (`patterns`, `rhythm`)

- ✅ `pbind` — patterns as EDN
- ✅ `pattern` — lazy sequences
- ✅ `player` — a clock, by step or by position
- 🟡 `render` — pattern → canvas hz
- 🟡 `necklace` — rhythm on the circle
- 🟡 Generators — `euclid` · `chance`
- 🟡 `morph` and `vary` — from one rhythm to another
- 🟡 `phase` — where the performer is
- 💡 pattern ↔ tree — patterns for the composition engines (not started)

## Computer-assisted composition (`cac`, `rules`, `theory`, `mt`)

- 🟡 The rules engine — `@kairotic/rules` [#353](https://github.com/bonuoq/kairotic/discussions/353): each rule defined once, styles in EDN ([rules](rules.md))
- 🟡 `comes` and canons — `@kairotic/cac`
- 🟡 Partimento — schemas, figured bass
- 🔴 Chorales — a cycle closed in December 2026 [#353](https://github.com/bonuoq/kairotic/discussions/353): cadences, sevenths, suspensions, the shape of the bass,
  heard blind against Bach's own. [What the chorale cycle found](chorale-cycle.md)
- 🔴 Futures — the possible branches of a work [#172](https://github.com/bonuoq/kairotic/discussions/172); Study 84 offers the next gestures of a patch from its history
- 🔴 aoidos — from a verse to a melody, in Greek and in Japanese *wasan*, each style with its own rules [#192](https://github.com/bonuoq/kairotic/discussions/192)
- 🔴 Reducing and compressing — `structure` · `compress`
- ✅ Theory and motifs — `mt` · `motif` · `theory`
- 🔴 Languages as data — Study 77 [#536](https://github.com/bonuoq/kairotic/discussions/536): sung and spoken Japanese, the *wasan*
- 💡 Harmonizing a tune — from aoidos to a chorale (started: Study 76)
- 💡 An engine by elaboration — a second chorale engine, from the top down (not started)
- 💡 A composition assistant — it judges and suggests while you write (not started)

## Claude in Kairotic (`assistant`, agents)

Always with each person's own key or account ([how Kairotic is built](how-kairotic-is-built.md)).

- 🟡 The Claude panel — patches and components; the Agents section ([asking Claude](ask.md))
- 🟡 The agent box — a visible sub-patch [#269](https://github.com/bonuoq/kairotic/issues/269)
- 🟡 Help for agents — readable ports and `?` [#275](https://github.com/bonuoq/kairotic/issues/275)
- 🔴 harmonize — Study 53
- 🔴 incipit — Claude elaborates, you choose
- 🟡 Ask — `assistant` · `?ask=` links
- 💡 Agents that listen and answer live (started: Studies 78 and 80)
- 💡 A personal library of Claude's components (not started)

## Where the branches meet

- Patcher ↔ Collaboration: Learn, Perform
- Collaboration ↔ Audio: tempo and voice in the room
- Audio ↔ Listening: `adc~` → descriptors
- Listening ↔ Notation: transcribing → tree
- Rhythm ↔ Notation: `render` → canvas hz
- Composition ↔ Rhythm: `:rtm` and pitches
- Composition ↔ Notation: the engines write trees and MEI; the staves are a lens of the tree box
- Claude ↔ Composition: agents on top of the engines
- Patcher ↔ Claude: Claude writes patches
- Patcher ↔ Audio: one grammar, code ↔ patch
- Audio ↔ Composition: aoidos sings with the voice of `faust~`, in Japanese too
- Listening ↔ Composition: `comes` reacts to what you play; partimento followed live; the cante archive
- Core ↔ Listening ↔ Notation: exercises in sight-reading and accompaniment, with MIDI and a microphone
- Patcher ↔ Core: the plan of a study, on which exercises and answers run
- Core ↔ Composition: futures live next to the history without mixing with it
- Rhythm ↔ Audio: each event's `:amp` reaches `synth~` and `faust~`
- Listening ↔ Rhythm: `onset~` → `phase`; rhythmic repetition in the quantizer
- Core ↔ Collaboration: rooms, Perform and the room's shared time
- Notation ↔ Patcher: lenses in the code too (the Code tab writes in chains)
- Core ↔ every branch: each package uses only `api` v1

## How things are designed

Every new feature is weighed against a few ideas taken from Bret Victor (discussion [#650](https://github.com/bonuoq/kairotic/discussions/650)): what you change is
seen and heard at once; show what is possible, not only the result; move up and down the ladder of abstraction;
nothing without its reason, every judgement of an engine kept as data you can read and switch off; linked views;
the musician decides; the instrument also edits; help and tutorials as living documents.

## Where to go next

- What comes after 0.3.0: the [roadmap](../ROADMAP.md).
- Each branch's design is discussed in its discussion; new ideas go to
  [Discussions → Ideas](https://github.com/bonuoq/kairotic/discussions/categories/ideas).
- To contribute: [CONTRIBUTING](../CONTRIBUTING.md).

# A map of Kairotic

*[Leer en castellano](map.es.md)* · Kairotic 0.3.0-alpha · updated on 27 December 2026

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
- 🟡 Lines and sub-patches — `patch @line` [#117](https://github.com/bonuoq/kairotic/discussions/117). Only the sub-patches of a domain carry @: `patch @` (any), `lab~ @` (signal) and `grove @` (music); inside, their inlet and outlet boxes are the ports, and domains are not mixed
- 🟡 Encapsulating — `(encapsulate)` or ⌘/Ctrl+G puts the selection into a `grove @`, a `lab~ @` or a `patch @`
- 🟡 Kinds of change — each change in the history says what changed (structure, material, a parameter, an annotation, the interface) and how it came; a kept ghost says who proposed it
- 🟡 Timeline — the lines of a work as tracks, with time threads to the lines it plays
- 🟡 Flexible time — `span` · `tempo`
- 🟡 Compose and Perform — snapshots [#5](https://github.com/bonuoq/kairotic/issues/5)
- 🟡 Release and sharing — `release` · `presets`; a help patch or a tutorial can become a work or a line of yours, and a work a line of another
- 🔴 Form — Study 90: states, windows of flexible time and instructions, on the plan of Study 83; open-form micro-works (until a silence, more-less-same, islands)
- 🔴 The plan of a form — Study 102 [#284](https://github.com/bonuoq/kairotic/discussions/284): sections, their relations and their order, with no clock, performed or laid on a `timeline`; next, a `form` box
- 🟡 The component API — `api` v1 · `library` ([writing a component](writing-a-component.md))
- 🟡 Help and tutorials — `help` · [tutorials](tutorials/README.md) (help by topic, one for each branch of this map, with values you can move, [#545](https://github.com/bonuoq/kairotic/issues/545))
- 🟡 Conventions — [conventions](conventions.md); one look, one meaning: [the visual rule of the interface](interface.md)
- 🟡 Example works — `examples/works/`: eleven works made step by step in the app, at least one for each branch; `one-round` plays one round of chords as mbira and as jazz, `one-line` fills one line as a lute strain of Dowland's time and as a gamelan, `one-sound` takes a melody out of a low E as a throat singer does and makes a timbre of its harmonics as *Partiels* does; they are EDN, and `?work=<id>` opens one already made
- 🔴 Exercises as data — Study 81 [#613](https://github.com/bonuoq/kairotic/discussions/613): named views, levels, figures and branches; it runs as a plan
- 🟡 Folding the history — the History is read at several distances (every change, by box, by type, passages from mark to mark) without forgetting anything, and shows the changes of the box selected; Study 92 [#298](https://github.com/bonuoq/kairotic/discussions/298)
- 🔴 A notebook to learn with — Study 98 [#650](https://github.com/bonuoq/kairotic/discussions/650): pages about one line of music: hear it, find by ear what changed, play it, answer it in code, build its sound, write your own piece
- 🔴 A work taken apart to be studied — Study 103 [#650](https://github.com/bonuoq/kairotic/discussions/650): bars of a work as exercises made by recipes: read them level by level, practise one figure alone, weigh the phrase, play its silences, find the way back to a theme

## Patcher and code (`app`, `code`, `corefns`)

The patch and its code are one work: change either and the other follows.

- ✅ Patch ↔ Code — `app/page` · `code`; names in the code are links to their help
- 🟡 One screen — the patch never grows with the work, it scrolls in 2D; History and REPL in a dock; on a phone, one bottom sheet
- 🟡 Gestures — a double-click changes a box's class; ⌘/Ctrl+click opens its inspector; ⌥ drags numbers and shows alternatives; code boxes open with { } or ⌘/Ctrl+↓ ([keys](keys.md))
- 🟡 Inlets — hot by what comes on the left: with material (a tree, a collection) every inlet redoes the result; `^:hot` in any box
- 🟡 `fn` and `script` — a Clojure expression as a step, written in the box's text; a script's function written as code; a `fn` that chains `mt` transformations unfolds into `mt` boxes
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

- ✅ `faust~` — Faust in the browser, with polyphony; variants of a slider (⌥+click) and its keyboard
- 🟡 `lab~ @` — a patch of audio boxes; its wired `faust~` boxes sound as one Faust program, with variants across its boxes; it is played as an instrument, and muted or put in solo as a channel of a mixer (Study 87)
- 🟡 faust-units — Faust ↔ patch [#115](https://github.com/bonuoq/kairotic/discussions/115)
- 🟡 Synthesis — `synth~` · `gendy~`
- 🟡 Spectral — `shift~`
- 🟡 Space — `pan~` · `space~`
- 🟡 Recording and samples — `record` · `sounds`
- 🟡 Rings and heads — `ringaudio` · `reader~`
- 🔴 A singing voice — Study 75 [#467](https://github.com/bonuoq/kairotic/discussions/467), formant synthesis in Faust; it also sings in Japanese (Study 77)
- 🟡 `sing~` — a tree with lyrics, sung by a voice, in German as the stage pronounces it too (`@kairotic/melopoeia`)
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
- 🔴 Gestures — Study 100 [#719](https://github.com/bonuoq/kairotic/discussions/719): signs taught with a few takes and named with their why; electronics that accompanies, answers, contradicts, listens or leads, by the moment
  final, listening to a cante without its recording
- 💡 ONNX models — pitch and pulse [#137](https://github.com/bonuoq/kairotic/discussions/137) (base: `onnx.mjs`)

## Notation (`score`, `mei`, `quantize`, `lens`)

Notation components return musical trees ([musical trees](mt.md)).

- ✅ The tree — `score` · `treecanvas`: seen and edited as its continuum; `score` and `roll` are cameras on it, which change nothing
- 🟡 canvas hz — frequency × time, for what has no musical form yet
- 🟡 MEI ↔ tree — `mei` · Verovio
- 🟡 Quantizing — `quantize` [#86](https://github.com/bonuoq/kairotic/issues/86)
- 🟡 Spelling — `spell` [#88](https://github.com/bonuoq/kairotic/issues/88)
- 🟡 Lenses — `grand` · `ottava` [#380](https://github.com/bonuoq/kairotic/discussions/380): the staves are a lens of the tree box [#646](https://github.com/bonuoq/kairotic/pull/646)
- 🟡 Ottavas and editions — fixed lenses [#380](https://github.com/bonuoq/kairotic/discussions/380)
- 🟡 Lyrics and prosody — `@kairotic/melopoeia`: `text` reads a text into the syllables of a tree (Greek, Japanese, German), `prosody` finds where accent and meter clash, and the score marks each clash in red by its cost [#536](https://github.com/bonuoq/kairotic/discussions/536)
- 🟡 The continuum — hybrid notation [#217](https://github.com/bonuoq/kairotic/discussions/217) and the score's editor: write notes with a cursor and the keys of a score, zoom and pan its time, whole measures, a grid by levels, tuplets inside tuplets, proportional rhythms (`:rtm`) edited where they are written, names spelled by the key
- 🔴 Mixed music in the tree — Study 99 [#217](https://github.com/bonuoq/kairotic/discussions/217): notes with extended techniques, the player's action and the electronics on three staves over one time, all of it kept in the MEI
- 🟡 `grove @` — a workshop where trees are recombined: sources, chains of `mt` transformations, `mt par` and `mt seq`, one checked outlet, linked views (a note marked in its tree and in every camera), what comes out baked into a tree of its own (Study 88)
- 🔴 Wavescapes — Study 79 [#554](https://github.com/bonuoq/kairotic/discussions/554)
- 💡 Parts — exporting each instrument's part

## Rhythm and patterns (`patterns`, `rhythm`)

- ✅ `pbind` — patterns as EDN, with named holes whose values change while it plays
- ✅ `pattern` — lazy sequences
- ✅ `player` — a clock, by step or by position; it goes on when its bpm changes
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
- 🟡 From a melody to a figured bass — `cac cadence` (how the phrase may end) and `cac bass` (the basses that lead there, from several origins), Study 89's engine in a Worker [#323](https://github.com/bonuoq/kairotic/discussions/323)
- 🟡 Figuration in every voice — `cac figuration`: six levels, or the melody's own motives; who moves on each quarter, fixed by hand where you want; Studies 94's and 97's engines in a Worker [#323](https://github.com/bonuoq/kairotic/discussions/323)
- 🟡 A chorale prelude from a melody — `cac prelude`: Study 97's whole engine in a box; the key, the closes and the figures shown, each to be changed [#342](https://github.com/bonuoq/kairotic/discussions/342)
- 🟡 Inner voices — `cac inner`: the alto and the tenor between a melody and a bass, as alternatives with their why [#323](https://github.com/bonuoq/kairotic/discussions/323)
- 🔴 Chorales — a cycle closed in December 2026 [#353](https://github.com/bonuoq/kairotic/discussions/353): cadences, sevenths, suspensions, the shape of the bass,
  heard blind against Bach's own. [What the chorale cycle found](chorale-cycle.md)
- 🟡 Futures — the possible branches of a work [#172](https://github.com/bonuoq/kairotic/discussions/172): ⌥+drag from an outlet (or ⌥+Enter) shows what may follow it as ghosts, each with its why, counted from the tutorials and the help (Study 84)
- 🟡 aoidos — from a verse to a melody, as a box of `@kairotic/melopoeia`: in Greek, in Japanese (Koizumi's scales) and in German in the style of the chorales, each style with its own rules [#192](https://github.com/bonuoq/kairotic/discussions/192)
- 🔴 Reducing and compressing — `structure` · `compress`
- ✅ Theory and motifs — `mt` · `motif` · `theory`
- 🟡 Languages as data — each language with its own weights, in `@kairotic/melopoeia`; first tried in Study 77 [#536](https://github.com/bonuoq/kairotic/discussions/536)
- 💡 Harmonizing a tune — from aoidos to a chorale (started: Study 76)
- 🔴 The engine — one model for problems of composition, compiled from Clojure, each step with its named rules and their reasons [#731](https://github.com/bonuoq/kairotic/discussions/731); a chorale's cadences first (Study 89): one phrase at a time, heard, marked, compared with Bach's; then the plan of the chorale, the whole bass and the inner voices, its tools in Clojure compiled by Squint
- 🔴 One contract for the engines — Study 91: learnt moulds (topoi), judgements and traces as data, the same for any system that proposes; the chorale's cadences, the live answer and a partimento read through it ([engines that propose](engines.md))
- 🔴 A common engine in two voices — Study 93: a mould, a skeleton (rules of counterpoint and of partimento), a rhythm and figures of diminution over a descending tetrachord in six modes; next, nothing given, and both voices moved [#353](https://github.com/bonuoq/kairotic/discussions/353)
- 🔴 A figured bass under any melody — Study 94: four engines answer the same challenge through Study 91's contract, as a chorale or as a continuo, heard blind; how much moves is a level of the figuration
- 🔴 Modulation — Study 95: the ways from one key to another after Max Reger's 100 examples, counted and offered in the order of his habits, and the ways through an enharmony after IJzerman; Study 96 finds the doors under a given melody
- 🔴 Chorale preludes — Study 97 [#342](https://github.com/bonuoq/kairotic/discussions/342): a chorale's phrase in whole notes among its own melody; the bass a step of its own and the harmony by the figuration's beat, counted in Bach's preludes; a whole chorale with its plan of keys and one stock of motives
- 🔴 A composition assistant — Study 101 [#650](https://github.com/bonuoq/kairotic/discussions/650): a tree wired to `cac assist` and back: it marks what you write in its continuum, and shows what could come next; next, in the app, and four voices

## Claude in Kairotic (`assistant`, agents)

Always with each person's own key or account ([how Kairotic is built](how-kairotic-is-built.md)).

- 🟡 The Claude panel — patches and components; the Agents section ([asking Claude](ask.md)). It starts from patches that work and composes inside a `grove @`
- 🟡 Kairotic inside Claude — the app as a claude.ai artifact (`site/shell.html`), where Claude answers with the person's own account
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
- Composition ↔ Notation: the engines write trees and MEI; the staves are a lens of the tree box; a `grove @` holds trees, the steps that transform them and their cameras
- Claude ↔ Composition: agents on top of the engines
- Patcher ↔ Claude: Claude writes patches
- Patcher ↔ Audio: one grammar, code ↔ patch; a `lab~ @` is a patch of audio that sounds as one program
- Audio ↔ Composition: aoidos sings with the voice of `faust~`, in Japanese too; `sing~` sings a tree with its lyrics
- Listening ↔ Composition: `comes` reacts to what you play; partimento followed live; the cante archive
- Core ↔ Listening ↔ Notation: exercises in sight-reading and accompaniment, with MIDI and a microphone
- Patcher ↔ Core: the plan of a study, on which exercises, answers and forms run; one ghost for every preview
- Core ↔ Listening: a form waits for a silence it hears
- Core ↔ Composition: futures live next to the history without mixing with it
- Rhythm ↔ Audio: each event's `:amp` reaches `synth~` and `faust~`
- Listening ↔ Rhythm: `onset~` → `phase`; rhythmic repetition in the quantizer
- Core ↔ Collaboration: rooms, Perform and the room's shared time
- Notation ↔ Patcher: lenses in the code too (the Code tab writes in chains); cameras wired from a tree; the score marks in red what `cac judge` and `prosody` find wrong
- Core ↔ every branch: each package uses only `api` v1; one visual rule for every view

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

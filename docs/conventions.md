# Conventions

*[Leer en castellano](conventions.es.md)*

The rules every part of Kairotic follows, so that a box, a package or a study written by anyone reads like the rest.
Where a test checks one, it is named. When a rule and the code disagree, the code is the bug.

## Values

- **Pitch in Hz.** Boxes of theory, notation and synthesis take and send Hz; MIDI numbers with a `midi` option
  (`necklace 8 midi`). `mtof` and `ftom` go between them.
- **Counting from 0.** Outlets, voices, steps and indices start at 0 (`dispatch` sends to outlet 0, 1…; `nil`
  closes it). Measures are the exception: they count from 1, as a score does (`[:measures 3 5]`).
- **Time.** Seconds in signals and buffers; beats in trees and patterns; milliseconds only in envelopes and
  delays that say so (`adsr~ 10 300 0 400`).
- **A parameter by name** travels as `[:name value]`: what a named `knob` sends, what a `faust~` takes for its
  `hslider("name", …)`.
- **Distance, then speed.** A head on a span of time (a `reader`, a `reader~`, a comes) is given by its distance
  behind the writing head first, then its `speed`: 0.5 twice as slow, −1 backwards. Transposition is not a head's
  business: it goes elsewhere in the patch.

## Names and messages

- **Clojure first.** A box that does what a function of `clojure.core` does is named after it and reads as the
  call (`map inc`, `filter odd?`, `comp`, `juxt`); the message is `%`, or goes last as with `->>`. Max's names
  only where Clojure has none.
- **Orders are keywords**, never strings: `[:start]`, `msg :clear`. A bare word in a `msg` box is a name.
  *Checked by `tests/keywords.mjs`.*
- **`:start` sets going what the box does in time, `:stop` ends it, `:bang` does it once.** There is no `:play`: to
  play is what the engine does (▶, `(play)`). When a box can do two things in time, its text says which
  (`paths` follows, `paths auto` plays), not the order.
- **Hot and cold, by what comes on the left.** The leftmost inlet always sends. The others replace an argument,
  and then:
  - after **material** on the left (a tree, a collection: a list, a vector, a map), they make it again at once:
    `mt transpose`, `mt par`, `concat`, `conj`, `merge`…;
  - after a **loose message** (a number, a note), they wait for the next one: `+ 12` after a number waits, after a
    list of notes it adds the new number at once.

  A clock inlet (`necklace`, `phase`) sends. A reference that is only kept waits (`swap`). `^:hot` before the class
  makes every inlet hot, in any box.
- **Signals carry a ~** (`osc~`, `gain~`). In live code the `~` is written `-` (`[:osc- 220]`), because Clojure
  reads `~` as unquote.
- **`mt` means musical trees.**

## Data

- **The work is EDN**: the patch, the history, a tree, a pattern, a style. What a box keeps is data in the work,
  not state hidden in the page.
- **Notation returns trees.** A box that writes music sends a tree, for a `tree` box; help patches wire it so.
  `canvas hz` is for what has no musical form yet (frequency × time).
- **One event per change.** Whatever changes the work changes it as one point of the history: a gesture, a
  chain evaluated again, a box's edits.

## Code

- **Language.** Code, classes, commits, issues and the interface in English; documentation, examples and
  tutorials in English and Spanish.
- **ClojureScript and EDN by default.** Scittle interprets the page, so hot loops (exact counting, search,
  sample-by-sample audio) live in `.mjs` kernels; the rest — structure, interface, data, coordination — in cljs
  or EDN.
- **A package speaks only `api` v1.** Nothing reaches into the core's namespaces.
- **A component keeps logic and view apart**, and its help in its own `:help`.
- **Graphics are SVG.** One WebGL canvas behind the whole patch, only where a visual part truly needs it.
- **Few black boxes.** A neural model only for a precise task where it clearly wins over a readable algorithm.
- **While in alpha**, one coherent behaviour across boxes weighs more than keeping old patches working.

## Licences and files

- Code under MPL-2.0, documentation under CC BY-SA 4.0; works belong to their authors.
- Code from others keeps its own licence and is listed in `THIRD_PARTY.md`.
- Data under a non-commercial licence (the chorales corpus) stays in `studies/`, never in the app or a package.
